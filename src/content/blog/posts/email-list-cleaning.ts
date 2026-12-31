import { guide } from "../types.ts";

export const post = guide({
  slug: "email-list-cleaning",
  keyword: "email list cleaning",
  title: "Email list cleaning: how to clean your email list",
  description: "A safe routine for email list cleaning: what to fix, who to ask, who to remove, a short script for duplicates and a schedule that keeps the list healthy.",
  intro: [
    "Email list cleaning means finding the addresses that no longer work or no longer want your email, and then correcting, pausing or removing them. Done with care, it lowers your bounces and gives you results you can trust. Many email services charge by the number of contacts, so it can lower your bill as well.",
    "The main risk is removing people who would have bought from you next month. This guide therefore sorts the work from the safest changes to the ones that need more thought, and it keeps a backup at every stage. A list of a few thousand people can usually be cleaned in one afternoon, followed by a two-week wait for replies.",
  ],
  sections: [
    {
      id: "signs",
      title: "Signs that your list needs cleaning",
      blocks: [
        { p: "Every list ages. People change jobs, close old mailboxes and lose interest in subjects they once cared about. You don’t have to clean on a fixed date if none of this shows in your results, but these signs suggest that it’s time:" },
        {
          list: [
            "Your hard bounces have risen above 1% or 2% of what you send.",
            "Clicks fall from month to month while the number of subscribers grows.",
            "You’re about to move to another email service, or to write to people you haven’t contacted for six months or more.",
            "The same person appears under several addresses or spellings, and complains about receiving two copies.",
          ],
        },
        { p: "If only one campaign had poor results, look at that campaign first. A weak subject line or an unusual sending day can explain a single dip, and removing contacts wouldn’t help with either." },
      ],
    },
    {
      id: "sort-into-groups",
      title: "Sort your contacts into five groups",
      blocks: [
        { p: "Start by exporting your complete list, with the date each person joined and the last date they clicked, replied or bought something. Save one untouched copy with the date in its name. You’ll be glad of it if a formula goes wrong." },
        { p: "Next, give every contact one of the labels below. When someone fits two groups, use the one that’s higher in the table, because it’s the stricter choice." },
        {
          table: {
            head: ["Group", "How to recognize it", "What to do"],
            rows: [
              ["Left", "Unsubscribed or reported you as spam", "Block for good, and keep the address on your blocked list"],
              ["Dead", "Hard bounced, with a reason such as “user unknown”", "Block, and correct the address only if the person gives you a new one"],
              ["Broken", "Typing errors, missing @, or duplicates", "Correct what’s certain and merge the copies"],
              ["Silent", "No click, reply or purchase for a long time", "Ask once or twice, then stop"],
              ["Active", "Some sign of life within your chosen period", "Keep, and leave alone"],
            ],
          },
        },
        { p: "It may seem tidy to delete the first two groups completely. Please keep those addresses on a blocked list instead, because an old spreadsheet can bring a deleted contact back months later. Someone who unsubscribed and then hears from you again has good reason to be upset, and in many countries the law is on their side." },
      ],
    },
    {
      id: "fix-the-file",
      title: "Correct duplicates and typing errors",
      blocks: [
        { p: "This stage is safe because it changes how addresses are written and removes nobody you could reach. For a small list, a spreadsheet is enough: make a column with the address in lowercase and no spaces around it, then use the built-in command for removing duplicates." },
        { p: "For a larger file, the Python script below does the same work. It expects a file called `contacts.csv` with a column named `email`, keeps the first copy of each address, and puts anything doubtful in a second file for you to read." },
        {
          name: "clean_list.py",
          code: `import csv
import re

LOOKS_VALID = re.compile(r"[^@\\s]+@[^@\\s]+\\.[^@\\s.]+")
TYPOS = {"gmial.com", "gmai.com", "gmail.con", "hotmial.com", "yaho.com", "outlok.com"}

seen = set()
keep, review = [], []

with open("contacts.csv", newline="", encoding="utf-8-sig") as f:
    reader = csv.DictReader(f)
    columns = reader.fieldnames
    for row in reader:
        email = (row["email"] or "").strip().lower()
        row["email"] = email
        if email in seen:
            continue
        seen.add(email)
        domain = email.rpartition("@")[2]
        if not LOOKS_VALID.fullmatch(email) or domain in TYPOS:
            review.append(row)
        else:
            keep.append(row)

for name, rows in (("clean.csv", keep), ("review.csv", review)):
    with open(name, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, columns)
        writer.writeheader()
        writer.writerows(rows)

print(f"{len(keep)} ready, {len(review)} to review")`,
        },
        { p: "One caution applies here. When two copies of a contact differ, the script keeps the first row and drops the other, so sort the file with the newest or most complete rows at the top. If either copy is marked as unsubscribed, treat the person as unsubscribed. You can do that by removing everyone in the “Left” group before you run it." },
        { p: "Read the review file yourself. An address ending in “gmial.com” was very likely meant to be Gmail, but the part before the @ may hold a mistake too. If you have another way to reach the person, such as an order record, confirm the address there before you change it." },
      ],
    },
    {
      id: "define-silent",
      title: "Decide what counts as silent",
      blocks: [
        { p: "This decision deserves the most care, because it affects real people who may still like you. The right period depends on how often you write and how often people normally buy. Someone who ignores a daily email for three months has seen about ninety messages, while a reader of a quarterly letter has seen only one." },
        { p: "A sensible starting point is the time in which a person would have received 20 to 30 of your emails, with a minimum of three months and a maximum of one year. For a weekly newsletter, that works out at roughly six months." },
        { p: "Use clicks, replies, purchases and sign-ins to judge activity. Opens can mislead you in both directions: Apple’s Mail Privacy Protection loads pictures even when nobody reads the message, and some readers block pictures while reading every word. Also set aside customers with an active subscription or a recent order, since they have a relationship with you whether or not they click." },
      ],
    },
    {
      id: "ask-first",
      title: "Ask silent contacts before you remove them",
      blocks: [
        { p: "A short, honest question gives people a fair chance to stay. Send it only to the silent group and spread it over a few days if the group is large, because these addresses are more likely to bounce." },
        {
          email: {
            name: "A question to silent subscribers",
            subject: "Should we keep sending you the Tuesday recipe?",
            text: [
              "Hi {{first_name}},",
              "You signed up for our Tuesday recipe in {{signup_month}}, and it’s been a while since you opened a link. Your tastes may have changed, or our emails may have arrived at a busy time.",
              "If you’d like to keep getting them, please press this button: Keep sending recipes {{keep_link}}",
              "If we don’t hear from you by {{date}}, we’ll stop writing. You can sign up again on our website whenever you like.",
              "Thank you for reading, however long it’s been.",
              "Jonas, Copper Pot Kitchen",
            ],
          },
        },
        { p: "Wait a week and send one reminder to those who didn’t respond, then wait another week. Move everyone who pressed the button back to the active group and stop sending marketing email to the rest. If you’d like to plan several messages, the guide to [re-engagement campaigns](/blog/re-engagement-email-campaign) looks at that in full." },
      ],
    },
    {
      id: "worked-example",
      title: "What a cleanup can look like in numbers",
      blocks: [
        { p: "Suppose that Copper Pot Kitchen has 6,000 contacts and usually gets 150 clicks on an email, which is 2.5%. After sorting, the owner finds 180 people who left, 220 dead addresses, 100 duplicates and 1,500 silent subscribers. Of the silent group, 90 ask to stay." },
        { p: "The list that remains has 4,090 people: 4,000 active contacts and the 90 who came back. If the same 150 people click next time, the click rate becomes about 3.7%. The number of interested readers hasn’t changed, so the higher rate is mostly a clearer picture of what was already there. The practical gains are fewer bounces, fewer unwanted messages and, on many price plans, a smaller bill." },
      ],
    },
    {
      id: "keep-it-clean",
      title: "Keep the list clean from now on",
      blocks: [
        { p: "Small habits spread through the year are easier than one large cleanup, and they stop most bad addresses before they arrive." },
        {
          table: {
            head: ["When", "Task", "Why it helps"],
            rows: [
              ["At sign-up", "Ask people to confirm by clicking a link", "Typing errors and fake addresses never join"],
              ["After each campaign", "Check that hard bounces were blocked", "You avoid trying a dead address twice"],
              ["Every month", "Look at bounces by sign-up source", "One faulty form is easier to spot early"],
              ["Every three to six months", "Ask the silent group", "The group stays small, so the question goes to fewer people"],
              ["Before any import", "Compare the file with your blocked list", "People who left don’t return by accident"],
            ],
          },
        },
        { p: "If you’d like to understand the failures themselves, the article on [hard and soft bounces](/blog/hard-bounce-vs-soft-bounce) explains the codes and which ones call for removal." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Cleaning a list with AgentSendly",
      blocks: [
        { p: "AgentSendly keeps one [contact](/features/contact-lists) for each address, so importing a person twice updates the record you have. When you move from another tool, include its unsubscribed column in your CSV file, and those people are blocked from the start. If you later delete someone who unsubscribed, the block stays in place." },
        { p: "To find silent contacts, make a [segment](/features/segments) of people who were sent something but didn’t click in a period you choose. There’s no address verifier in AgentSendly, so a list with an unknown history needs checking elsewhere first. The price depends on emails sent, which means that removing contacts matters for your reputation more than for your bill." },
      ],
    },
  ],
  faq: [
    ["How often should I clean my email list?", "Twice a year suits many small senders, and every three months is better if you write weekly or gain subscribers quickly. Bounces and unsubscribes should be handled all the time, which most email services do for you. An extra check is wise before a move to a new service or a very large campaign."],
    ["Should I delete inactive subscribers or keep them?", "First ask them whether they’d like to stay. If they don’t answer, stop sending marketing email but keep a record that you did so, along with any customer details you need for orders. Privacy rules may limit how long you can store personal data, so check what applies to you."],
    ["Will cleaning my list improve delivery?", "It can, because fewer bounces and complaints give mailbox providers fewer reasons to distrust you. The effect takes several weeks to show, and it won’t make up for missing domain records or email people didn’t ask for."],
    ["Are email verification services worth paying for?", "They can be useful when you have permission to write to an old list and expect many closed mailboxes. The service checks whether addresses appear to exist, although some mail servers accept everything and give no clear answer. For a list that gets regular email, your own bounce records usually tell you enough."],
  ],
  close: [
    "To begin, export your list today and count how many people have clicked, replied or bought something in the past six months. That one figure shows you the real size of your audience and how much cleaning lies ahead.",
    "It can feel uncomfortable to watch a number go down, but the people who remain are the ones your work is reaching.",
  ],
  related: ["hard-bounce-vs-soft-bounce", "re-engagement-email-campaign", "how-to-build-an-email-list"],
});
