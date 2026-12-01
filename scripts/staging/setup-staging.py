#!/usr/bin/env python3
"""
Andhra Hospitals Dental Care on the ClinicFlow STAGING API -- run by a SUPER_ADMIN.
RUN ONLY AFTER THE ACCOUNT OWNER'S EXPLICIT YES, and after checking nobody else is deploying ClinicFlow to staging:
it writes to the shared staging API.

Needs credentials/tenant-logins.local.json (git-ignored) with real login e-mails:
    {"owner": "...", "doctors": {"mounika": "...", "rajasatish": "...", "jyothsna": "...", "sushmitha": "..."}}

Each step is safe to re-run:
  1. Onboards the clinic from tenant/andhra-dental.json with ClinicFlow's importer (used read-only).
  2. Sets the clinic ACTIVE, assigns the CLINIC_COMPLETE bundle, switches the dental suite on.
  3. Uploads the logo and favicon.
  4. Each doctor: slot length and a weekly schedule from content/clinic.json hours (Sunday gets none).
  5. Google review link, only when content/clinic.json has an approved one.

The password is asked for at the prompt and never written anywhere. The importer takes it as a command-line argument
(its own interface), so it is briefly visible to other processes on this machine while step 1 runs.

    python scripts/staging/setup-staging.py --base-url <staging api>/api/v1 --importer <path to onboard_tenant.py> \
        --admin-email <super admin email>
"""
import argparse
import getpass
import json
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "qa" / "staging"
TENANT = ROOT / "tenant" / "andhra-dental.json"
LOGINS = ROOT / "credentials" / "tenant-logins.local.json"
SLUG = "andhra-hospitals-dental-care"
ISO_DAY = {"monday": 1, "tuesday": 2, "wednesday": 3, "thursday": 4, "friday": 5, "saturday": 6, "sunday": 7}


def content(name):
    return json.loads((ROOT / "content" / name).read_text(encoding="utf-8"))


def call(base, method, path, token=None, body=None, data=None, content_type="application/json"):
    req = urllib.request.Request(base + path, method=method,
                                 data=data if data is not None else (json.dumps(body).encode() if body is not None else None),
                                 headers={"Content-Type": content_type, **({"Authorization": "Bearer " + token} if token else {})})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read().decode()
            parsed = json.loads(raw) if raw else None
            return r.status, (parsed.get("data", parsed) if isinstance(parsed, dict) and "success" in parsed else parsed)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:300]


def upload(base, token, clinic_id, kind, file):
    boundary = "----AhdcStagingBoundary"
    body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{file.name}\"\r\n"
            f"Content-Type: image/png\r\n\r\n").encode() + file.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
    return call(base, "POST", f"/clinics/{clinic_id}/upload-image?type={kind}", token, data=body,
                content_type=f"multipart/form-data; boundary={boundary}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", required=True, help="Staging API base URL ending in /api/v1")
    ap.add_argument("--importer", required=True, help="Path to ClinicFlow's onboard_tenant.py")
    ap.add_argument("--admin-email", required=True)
    args = ap.parse_args()
    base = args.base_url.rstrip("/")
    if "staging" not in base and "localhost" not in base:
        sys.exit("This script is for the STAGING (or local) API only.")
    if not LOGINS.exists():
        sys.exit(f"Missing {LOGINS}. Create it with the real login e-mails (see this file's header).")
    logins = json.loads(LOGINS.read_text(encoding="utf-8"))

    config = json.loads(TENANT.read_text(encoding="utf-8"))
    config["owner"]["email"] = logins["owner"]
    for d in config["doctors"]:
        d["email"] = logins["doctors"][d["key"]]
    if "example.invalid" in json.dumps(config):
        sys.exit("Placeholder e-mails remain: fill every login in credentials/tenant-logins.local.json.")

    password = getpass.getpass(f"SUPER_ADMIN password for {args.admin_email}: ")
    status, auth = call(base, "POST", "/auth/login", body={"email": args.admin_email, "password": password})
    role = (auth.get("user") or {}).get("role") if isinstance(auth, dict) else None
    if status != 200 or role not in ("SUPER_ADMIN", "ROLE_SUPER_ADMIN"):
        sys.exit(f"Login failed or not a super admin (HTTP {status}, role {role}).")
    token = auth["accessToken"]
    OUT.mkdir(parents=True, exist_ok=True)

    staged = OUT / "andhra-dental.staging.json"
    staged.write_text(json.dumps(config, indent=2), encoding="utf-8")
    print("1/5 Onboarding Andhra Hospitals Dental Care ...")
    rc = subprocess.call([sys.executable, args.importer, "--base-url", base, "--admin-email", args.admin_email,
                          "--admin-password", password, "--config", str(staged),
                          "--report", str(OUT / "onboard_report_staging.json")])
    if rc != 0:
        sys.exit("onboard_tenant.py failed -- see its output above.")

    status, clinics = call(base, "GET", "/clinics?search=andhra", token)
    clinic = next((c for c in (clinics if status == 200 else []) if c.get("slug") == SLUG), None)
    if not clinic:
        sys.exit(f"Clinic {SLUG} not found after onboarding (HTTP {status}).")
    cid = clinic["id"]
    print(f"   clinic id {cid}")

    plan = content("plan.json")
    if clinic.get("status") != "ACTIVE":
        print("2/5 Activate:", call(base, "PUT", f"/clinics/{cid}", token, {"status": "ACTIVE"})[0])
    else:
        print("2/5 Already ACTIVE")
    print("    bundle CLINIC_COMPLETE:", call(base, "PUT", f"/clinics/{cid}/entitlements", token,
          {"bundle": "CLINIC_COMPLETE", "volumeBand": plan["volumeBand"], "branded": plan["branded"]})[0])
    _, full = call(base, "GET", f"/clinics/{cid}", token)
    overrides = dict((full or {}).get("featureOverrides") or {})
    overrides["dental_suite"] = True
    print("    dental suite ON:", call(base, "PATCH", f"/clinics/{cid}/features", token, {"overrides": overrides})[0])

    print("3/5 Logo:", upload(base, token, cid, "logo", ROOT / "public" / "brand" / "logo-mark.png")[0],
          " Favicon:", upload(base, token, cid, "favicon", ROOT / "src" / "app" / "icon.png")[0])

    slot = content("doctors.json")["consultSlotMinutes"]
    days = content("clinic.json")["hours"]["days"]
    status, doctors = call(base, "GET", f"/clinics/{cid}/doctors", token)
    for d in doctors if status == 200 else []:
        print(f"4/5 Dr. {d.get('firstName')} {d.get('lastName')}: {slot}-min slots",
              call(base, "PUT", f"/clinics/{cid}/doctors/{d['id']}", token, {"appointmentDurationMinutes": slot})[0])
        _, assigned = call(base, "GET", f"/clinics/{cid}/doctors/{d['id']}/branches", token)
        if not assigned:
            print("    WARNING: not assigned to a branch -- no schedule set (Admin > Doctors)")
        for a in assigned or []:
            for day in days:
                for s in day["sessions"]:
                    st, _ = call(base, "POST", f"/clinics/{cid}/doctors/{d['id']}/schedules", token,
                                 {"branchId": a["branchId"], "dayOfWeek": ISO_DAY[day["day"]], "startTime": s["opens"],
                                  "endTime": s["closes"], "isActive": True})
                    print(f"    {day['day']:<9} {s['opens']}-{s['closes']} -> {st}")

    review = content("clinic.json")["googleReview"]
    if review["status"] == "approved":
        print("5/5 googleReviewLink:", call(base, "PUT", f"/clinics/{cid}", token, {"googleReviewLink": review["writeReviewUrl"]})[0])
    else:
        print("5/5 googleReviewLink not set (no approved link yet): the Review Booster stays inactive")

    _, final = call(base, "GET", f"/clinics/{cid}", token)
    summary = {k: (final or {}).get(k) for k in ("id", "slug", "status", "plan", "bundle", "logoUrl", "faviconUrl", "phone", "googleReviewLink")}
    (OUT / "staging-clinic.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("\nDone:", json.dumps(summary, indent=2))
    print("Next: add the website origin to the staging API CORS list (docs/DEPLOYMENT.md).")


if __name__ == "__main__":
    main()
