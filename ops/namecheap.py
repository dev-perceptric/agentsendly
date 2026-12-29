#!/usr/bin/env python3
"""Points a domain at the server, at Namecheap: A records for @, www, db and smtp. Or adds the records you give it.

  python3 ops/namecheap.py agentsendly.com <Namecheap username> <server IP>
  python3 ops/namecheap.py agentsendly.com <Namecheap username> "MX reply.agentsendly.com 10 mail.example.com" "TXT ..."

Run it anywhere: Namecheap only answers computers whose IP you've allowed, and it says which one to allow. It asks for the
API key without showing it and keeps it nowhere. Namecheap replaces all of a domain's records at once, so this reads
them first, keeps every other one, saves a copy, shows the change and waits for your yes.
"""
import getpass, ipaddress, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

API = os.environ.get("NAMECHEAP_API", "https://api.namecheap.com/xml.response")
HOSTS = ["@", "www", "db", "smtp"]
# What can't sit beside our A record on the same name. MX, TXT and CAA records stay.
CLASH = {"A", "AAAA", "CNAME", "ALIAS", "URL", "URL301", "FRAME"}


def stop(why):
    sys.exit(f"\nStopped: {why}")


def ask(q):
    try:
        return input(q).strip()
    except EOFError:
        return ""


def own_ip():
    try:
        with urllib.request.urlopen(os.environ.get("IP_API", "https://api.ipify.org"), timeout=15) as r:
            return str(ipaddress.IPv4Address(r.read().decode().strip()))
    except (OSError, ValueError):
        stop("couldn't find this computer's IPv4 address. Nothing was changed.")


def call(auth, command, **more):
    # POST, so the key is never part of an address that gets logged.
    data = urllib.parse.urlencode({**auth, "Command": command, **more}).encode()
    try:
        with urllib.request.urlopen(API, data, timeout=40) as r:
            root = ET.fromstring(r.read())
    except (OSError, ET.ParseError) as e:
        stop(f"Namecheap didn't answer properly ({type(e).__name__}). Run this again: it's safe to repeat.")
    for e in root.iter():
        e.tag = e.tag.split("}")[-1]
    if root.get("Status") != "OK":
        said = "; ".join(f"{e.text} ({e.get('Number')})" for e in root.iter("Error")) or "no reason given"
        stop(f"Namecheap said: {said}\nIf it's about the IP or the key: Profile, Tools, Namecheap API Access. "
             f"API access has to be on, and {auth['ClientIp']} in the allowed IPs.")
    return root


def read(auth, name):
    result = next(call(auth, "namecheap.domains.dns.getHosts", **name).iter("DomainDNSGetHostsResult"), None)
    if result is None or result.get("IsUsingOurDNS", "").lower() != "true":
        stop("this domain's DNS isn't at Namecheap. Nothing was changed.")
    return result.get("EmailType", ""), [dict(h.attrib) for h in result.iter() if h.tag.lower() == "host"]


def show(h):
    return f"{h['Type']:<7} {h['Name']:<20} {h['Address']}"


def key_of(h):
    # Namecheap may hand a name back with a closing dot.
    return (h["Type"], h["Name"].lower(), h["Address"].rstrip("."))


def parse(text, domain):
    """A record as ops/emails.sh shows it: type, full name, value."""
    m = re.fullmatch(r"(MX|TXT|CNAME) (\S+) (.+)", text.strip())
    if not m or not m[2].lower().endswith("." + domain):
        stop(f"can't read this record: {text}\nNothing was changed.")
    h = {"Name": m[2].lower()[: -len(domain) - 1], "Type": m[1], "Address": m[3], "TTL": "300"}
    if h["Type"] == "MX":
        mx = re.fullmatch(r"(\d+) (\S+)", m[3])
        if not mx:
            stop(f"an MX record needs a number and a server: {text}\nNothing was changed.")
        h["MXPref"], h["Address"] = mx[1], mx[2]
    return h


def replaces(new, old):
    """A CNAME sits alone on its name; a name has one set of MX records and one SPF."""
    if new["Name"] != old["Name"].lower():
        return False
    types = {new["Type"], old["Type"].upper()}
    spf = all(h["Address"].lower().startswith("v=spf1") for h in (new, old))
    return "CNAME" in types or types == {"MX"} or (types == {"TXT"} and spf)


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    domain, user = sys.argv[1].lower(), sys.argv[2]
    if not re.fullmatch(r"[a-z0-9-]+\.[a-z]+", domain):
        stop("give the domain itself, like example.com.")
    sld, tld = domain.split(".")
    name = {"SLD": sld, "TLD": tld}
    me = own_ip()
    print(f"In Namecheap: Profile, Tools, Namecheap API Access. Turn it on and allow this IP: {me}")
    added = [parse(t, domain) for t in sys.argv[3:]] if " " in sys.argv[3] else None
    if added is None:
        ip = sys.argv[3]
        print(f"{domain} will point to: {ip}")
        try:
            if len(sys.argv) != 4 or not ipaddress.IPv4Address(ip).is_global:
                raise ValueError
        except ValueError:
            stop("that isn't a public IPv4 address. Nothing was changed.")
    key = getpass.getpass("Namecheap API key (nothing shows): ").strip()
    if not key:
        stop("no key. Nothing was changed.")
    auth = {"ApiUser": user, "ApiKey": key, "UserName": user, "ClientIp": me}

    email, now = read(auth, name)
    if added is None:
        new = [{"Name": n, "Type": "A", "Address": ip, "TTL": "300"} for n in HOSTS]
        gone = [h for h in now if h["Name"].lower() in HOSTS and h["Type"].upper() in CLASH]
    else:
        there = set(map(key_of, now))
        new = [h for h in added if key_of(h) not in there]
        gone = [h for h in now if any(replaces(n, h) for n in new)]
        if any(h["Type"] == "MX" for h in new) and email != "MX":
            # Namecheap only keeps MX records in its "Custom MX" mode, and switching to it ends its own email forwarding.
            if email not in ("", "NONE"):
                stop(f"this domain's mail is set to {email} at Namecheap, and these records would turn that off. Nothing was changed.")
            email = "MX"
    keep = [h for h in now if h not in gone]
    if sorted(map(key_of, gone)) == sorted(map(key_of, new)):
        print("\nNothing to do: the records are there already.")
        return

    print(f"\n{domain}")
    for title, rows in (("Keeps", keep), ("Removes", gone), ("Adds", new)):
        print(f"\n{title}:")
        print("\n".join("  " + show(h) for h in rows) or "  nothing")
    # A pasted key can bring extra Enters along: an empty answer is asked again, never taken as a no.
    print()
    for _ in range(20):
        answer = ask("Make this change? Type yes or no, then Enter: ").lower()
        if answer:
            break
    if answer not in ("y", "yes"):
        stop("nothing was changed.")

    copy = os.path.abspath(f"dns-{domain}-{time.strftime('%Y%m%d-%H%M%S')}.json")
    with open(copy, "w") as f:
        json.dump({"EmailType": email, "hosts": now}, f, indent=2)
    print(f"The old records are saved in {copy}")

    fields = {"EmailType": email} if email else {}
    for i, h in enumerate(keep + new, 1):
        fields.update({f"HostName{i}": h["Name"], f"RecordType{i}": h["Type"], f"Address{i}": h["Address"], f"TTL{i}": h.get("TTL") or "1800"})
        if h["Type"].upper() in ("MX", "MXE"):
            fields[f"MXPref{i}"] = h.get("MXPref") or "10"
    done = next(call(auth, "namecheap.domains.dns.setHosts", **name, **fields).iter("DomainDNSSetHostsResult"), None)
    if done is None or done.get("IsSuccess", "").lower() != "true":
        stop(f"Namecheap didn't take the change. The old records are in {copy}")

    # Read back, so a record that got lost is noticed now.
    have = {key_of(h) for h in read(auth, name)[1]}
    lost = [h for h in keep + new if key_of(h) not in have]
    if lost:
        stop("these records aren't there after the change:\n" + "\n".join("  " + show(h) for h in lost) + f"\nThe old ones are in {copy}")
    print(f"\nDone: {len(new)} records added. It can take up to half an hour to show everywhere.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        stop("you pressed Ctrl+C. Run it again to see where the records stand.")
