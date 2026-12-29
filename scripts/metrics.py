"""Update the portfolio's local snapshot via an authenticated GitHub CLI."""
import argparse
import base64
import concurrent.futures
import json
import os
from datetime import datetime, timezone, date
from pathlib import Path
import re
from statistics import median
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OWNER = "Geovannisz"
FILE = ROOT / "metrics.js"
PREFIX = "window.portfolioMetrics = "
QUERY = """query {
 user(login:"Geovannisz"){
   repositories(privacy:PUBLIC, ownerAffiliations:OWNER){totalCount}
   %s
   contributionsCollection {
     totalCommitContributions totalIssueContributions totalPullRequestContributions
     totalPullRequestReviewContributions
     contributionCalendar {totalContributions weeks {contributionDays {date contributionCount}}}
   }
 }
 %s
}"""


def api(*args, traffic=False):
    env = os.environ.copy()
    if traffic and env.get("TRAFFIC_TOKEN"):
        env["GH_TOKEN"] = env["TRAFFIC_TOKEN"]
    result = subprocess.run(["gh", "api", *args], env=env, capture_output=True,
                            encoding="utf-8", timeout=60)
    if result.returncode:
        raise RuntimeError(result.stderr.strip()[:200])
    return json.loads(result.stdout)


def merge(previous, rows, created, today):
    days = dict(previous)
    for row in rows:
        day = date.fromisoformat(row["timestamp"][:10])
        count = row["count"]
        if type(count) is not int or count < 0:
            raise ValueError("Invalid daily count")
        if created <= day < today:
            days[day.isoformat()] = count
    return dict(sorted(days.items()))


def summary(activity):
    cal = activity["contributionCalendar"]
    return {
        "commits": activity["totalCommitContributions"],
        "prs": activity["totalPullRequestContributions"],
        "issues": activity["totalIssueContributions"],
        "reviews": activity["totalPullRequestReviewContributions"],
        "total": cal["totalContributions"],
        "calendar": {d["date"]: d["contributionCount"] for w in cal["weeks"] for d in w["contributionDays"]},
    }


def seed_science(repos):
    group = ("LayoutGeneratorBINGO", "SN_Ia", "BINGO-Telescope-site", "COF",
             "spiral-arrangement-of-tiles", "SimuladorDeMercado")
    peers = [repos[name] for name in group if repos.get(name, {}).get("days")]
    if not peers:
        return
    def rate(r):
        days = r["days"]
        keys = sorted(days)[:14]
        return sum(days[k] for k in keys) / len(keys)
    base = median(map(rate, peers))
    for record in peers:
        if record.get("inferredDays") and record.get("dailyBase") == 0 and base > 0:
            record["dailyBase"] = base
            lifetime(record)


def lifetime(record):
    days = record.get("days", {})
    if not days:
        return
    keys = sorted(days)
    sample = keys[:14]
    record.setdefault("dailyBase", sum(days[k] for k in sample) / len(sample))
    span = (date.fromisoformat(keys[-1]) - date.fromisoformat(record["created"])).days + 1
    missing = max(0, span - len(days))
    record["inferredDays"] = missing
    record["views"] = sum(days.values()) + int(record["dailyBase"] * missing + .5)


ENDPOINT = f"repos/{OWNER}/{OWNER}.github.io/contents/metrics.js"


def publish(snapshot):
    remote = api(ENDPOINT + "?ref=main")
    source = base64.b64decode(remote["content"]).decode("utf-8")
    prior = json.loads(source.strip().removeprefix(PREFIX).removesuffix(";"))
    if prior["updated"] > snapshot["updated"]:
        raise RuntimeError("Remote snapshot is newer. Refresh before publishing.")
    if prior["repos"].keys() != snapshot["repos"].keys():
        raise RuntimeError("Project list changed. Update the local clone first.")
    for name, record in snapshot["repos"].items():
        previous = prior["repos"][name]
        if previous["id"] != record["id"]:
            raise RuntimeError("Repository identity changed")
        record["days"] = {**previous.get("days", {}), **record.get("days", {})}
        lifetime(record)
    payload = {"message": "Refresh project statistics", "branch": "main",
               "sha": remote["sha"], "content": base64.b64encode(serialize(snapshot)).decode("ascii")}
    subprocess.run(["gh", "api", "-X", "PUT", ENDPOINT, "--input", "-", "--silent"],
                   input=json.dumps(payload).encode("utf-8"), timeout=60, check=True)


def serialize(snapshot):
    return (PREFIX + json.dumps(snapshot, separators=(",", ":")) + ";\n").encode("utf-8")


def collect(skip_traffic, push=False):
    now = datetime.now(timezone.utc)
    old = {}
    if FILE.exists():
        old = json.loads(FILE.read_text(encoding="utf-8").strip().removeprefix(PREFIX).removesuffix(";"))["repos"]
    names = re.findall(r"^ \['[^']+','([\w.-]+)',", (ROOT / "site.js").read_text(encoding="utf-8").split("const projects = [")[1].split("];")[0], re.M)
    if not names or len(set(names)) != len(names):
        raise ValueError("Invalid project list")
    fields = [f'r{i}:repository(owner:"{OWNER}",name:"{name}"){{id isPrivate createdAt stargazerCount forkCount}}'
              for i, name in enumerate(names)]
    years = range(2021, now.year + 1)
    history = []
    for year in years:
        end = min(now.strftime("%Y-%m-%dT%H:%M:%SZ"), f"{year}-12-31T23:59:59Z")
        history.append(f'y{year}:contributionsCollection(from:"{year}-01-01T00:00:00Z",to:"{end}")' + """{
            totalCommitContributions totalIssueContributions totalPullRequestContributions
            totalPullRequestReviewContributions
            contributionCalendar {totalContributions weeks {contributionDays {date contributionCount}}}
        }""")
    query = QUERY % ("\n".join(history), "\n".join(fields))
    data = api("graphql", "-f", "query=" + query)["data"]
    user = data["user"]
    snapshot = {
        "updated": now.strftime("%Y-%m-%dT%H:%MZ"),
        "publicRepos": user["repositories"]["totalCount"],
        "years": {str(year): summary(user[f"y{year}"]) for year in years},
        **summary(user["contributionsCollection"]),
        "repos": {}
    }
    failed = []
    def project(item):
        i, name = item
        repo = data[f"r{i}"]
        if repo["isPrivate"]:
            raise ValueError("Only public projects are supported")
        prev = old.get(name, {})
        if prev.get("id") != repo["id"]:
            prev = {}
        record = dict(prev, id=repo["id"], created=repo["createdAt"][:10],
                      stars=repo["stargazerCount"], forks=repo["forkCount"])
        base = f"repos/{OWNER}/{name}"
        if not skip_traffic:
            try:
                rows = api(base+"/traffic/views?per=day", traffic=True)["views"]
                if not rows:
                    raise ValueError("Empty traffic response")
                record["days"] = merge(prev.get("days", {}), rows, date.fromisoformat(record["created"]), now.date())
            except (RuntimeError, ValueError, KeyError, subprocess.TimeoutExpired) as exc:
                failed.append(f"{name} traffic: {exc}")
        if name in ("leonida-exchange", "Spotify-Radio-Bridge"):
            try:
                pages = api(base+"/releases?per_page=100", "--paginate", "--slurp")
                record["downloads"] = sum(asset["download_count"] for page in pages
                    for release in page if not release["draft"] for asset in release["assets"])
            except (RuntimeError, ValueError, KeyError, subprocess.TimeoutExpired) as exc:
                failed.append(f"{name} releases: {exc}")
        lifetime(record)
        return name, record

    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        snapshot["repos"] = dict(pool.map(project, enumerate(names)))
    seed_science(snapshot["repos"])
    if push:
        publish(snapshot)
    temp = FILE.with_suffix(".tmp")
    temp.write_bytes(serialize(snapshot))
    temp.replace(FILE)
    print(snapshot["updated"], len(names), "projects,", snapshot["total"], "contributions")
    for msg in failed:
        print(msg, file=sys.stderr)
    return 2 if failed else 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skip-traffic", action="store_true", help="Keep previously saved daily view counts")
    parser.add_argument("--publish", action="store_true", help="Publish only metrics.js on the portfolio main branch")
    args = parser.parse_args()
    sys.exit(collect(args.skip_traffic, args.publish))
