import { guide } from "../types.ts";

export const post = guide({
  slug: "supabase-smtp",
  keyword: "supabase smtp",
  title: "How to set up Supabase SMTP with your own email service",
  description: "Connect Supabase Auth to your own SMTP server: each setting explained, a login check, rate limits, templates to copy and fixes for common errors.",
  intro: [
    "Supabase Auth sends the emails that let people confirm an address, reset a password or sign in with a link. A new project uses Supabase’s built-in email service for this, which is handy while you’re building. It isn’t intended for production, though, and many teams find out when the first real visitor signs up and no email arrives.",
    "Connecting your own SMTP server fixes that. In this guide you’ll gather the right settings, check them before you touch Supabase, enter them, raise the sending limit to suit your traffic and improve the default emails. If your domain is already verified with an email service, you can do most of it in one sitting.",
  ],
  sections: [
    {
      id: "why-switch",
      title: "Why the built-in email service isn’t enough",
      blocks: [
        { p: "**SMTP** is the standard way for one system to hand an email to another. Supabase can use any server that speaks it, so you’re free to choose who delivers your messages. Here’s what changes when you connect your own, based on [Supabase’s documentation](https://supabase.com/docs/guides/auth/auth-smtp):" },
        {
          table: {
            head: ["", "Built-in service", "Your own SMTP server"],
            rows: [
              ["Who can receive email", "Addresses that belong to your Supabase team", "Anyone who signs up"],
              ["Emails an hour", "2", "30 at first, and you can raise it"],
              ["Sender", "Supabase’s own address", "An address on your domain"],
              ["Where you look when an email is missing", "Limited information", "Your email service’s log"],
              ["Suitable for", "Trying things out", "A live app"],
            ],
          },
        },
        { p: "The first row explains a puzzling situation. Sign-up works perfectly for you and your colleagues, because your addresses are in the team, while everyone else waits for a message that was never sent. If that’s what brought you here, your app’s code is probably fine." },
      ],
    },
    {
      id: "gather-settings",
      title: "Gather your settings first",
      blocks: [
        { p: "You’ll need an email service that offers SMTP and a domain you can add DNS records to. Verify the domain with the email service before anything else, because most services refuse to send from an address on a domain they haven’t checked. A subdomain such as `auth.fernwell.app` works well and keeps sign-in mail separate from newsletters. Our guide to [setting up a subdomain for email](/blog/email-subdomain) explains the choice." },
        { p: "Supabase asks for six values. This is how they might look for a made-up app called Fernwell:" },
        {
          table: {
            head: ["Supabase field", "Example", "What to know"],
            rows: [
              ["Sender email", "`hello@auth.fernwell.app`", "It has to be on the domain you verified"],
              ["Sender name", "`Fernwell`", "People see this first, so use the name they know"],
              ["Host", "`smtp.your-provider.com`", "Only the server name, without `https://` in front"],
              ["Port", "`465`", "465 is encrypted from the start, and 587 switches to encryption after connecting"],
              ["Username", "From your email service", "It’s often a fixed word or an ID, and it may not be an email address"],
              ["Password", "An SMTP password or API key", "Create a separate one for Supabase that can only send"],
            ],
          },
        },
        { p: "A separate password is worth the extra minute. If it ever leaks, you can replace it without interrupting the rest of your email, and you’ll be able to see which messages it was used for." },
      ],
    },
    {
      id: "check-the-login",
      title: "Check the login before you use it",
      blocks: [
        { p: "When a wrong password is saved in Supabase, the error your visitors see is short and doesn’t say much. Testing the settings from your own computer first separates a problem with the email service from a problem with Supabase. This Python script connects and signs in without sending anything, and it hides the password as you type." },
        {
          name: "check_smtp.py",
          code: `import getpass
import smtplib
import ssl

host = input("Host: ").strip()
port = int(input("Port: "))
user = input("Username: ").strip()
password = getpass.getpass("Password: ").strip()

context = ssl.create_default_context()
if port == 465:
    server = smtplib.SMTP_SSL(host, port, timeout=15, context=context)
else:
    server = smtplib.SMTP(host, port, timeout=15)
    server.starttls(context=context)

with server:
    server.login(user, password)
    print("The host, port, username and password all work.")`,
        },
        { p: "If the script stops at the login, copy the username and password again, since a missing character is the usual reason. If it waits and then times out, your own network may be blocking the port. Try from another connection before you change anything." },
      ],
    },
    {
      id: "enter-settings",
      title: "Enter the settings in Supabase",
      blocks: [
        {
          steps: [
            "Open your project in the Supabase dashboard, go to the Authentication area and find the SMTP settings among the email options. Menu names change from time to time, so the search in the dashboard may be quicker.",
            "Turn on custom SMTP and fill in the six values from your table.",
            "Save, and then check that your site address and allowed redirect addresses are right in the URL settings. A perfect email with a link to `localhost` is a common surprise on launch day.",
            "Sign up in your app with an address that isn’t in your Supabase team. That is the test that matters, because team addresses worked before as well.",
            "Open the message, follow the link, and look up the same email in your email service’s log so you know where to find it later.",
          ],
        },
        { p: "If you run Supabase on your own computer with its command-line tool, the same settings live in `supabase/config.toml`. Local projects normally catch every email in a test mailbox, which is what you want most of the time. Turn on real sending only when you need to see a message in a real inbox." },
        {
          name: "supabase/config.toml",
          code: `[auth.email.smtp]
enabled = true
host = "smtp.your-provider.com"
port = 465
user = "your-username"
pass = "env(SMTP_PASSWORD)"
admin_email = "hello@auth.fernwell.app"
sender_name = "Fernwell"

[auth.rate_limit]
email_sent = 30`,
        },
        { p: "The `env(...)` part reads the password from an environment variable, so it never ends up in your repository." },
      ],
    },
    {
      id: "raise-the-limit",
      title: "Set a sending limit that fits your traffic",
      blocks: [
        { p: "After you connect your own server, Supabase still allows only 30 emails an hour until you change it in the rate limit settings. The limit is there to slow down abuse, so it’s better to choose a number on purpose than to pick the largest one available." },
        { p: "Start with your busiest hour. Suppose you expect 120 sign-ups in the hour after an announcement. Each new person gets one confirmation, and perhaps one in four asks for a second email, which makes 150. Doubling that for safety gives you a limit of 300 an hour. Then confirm that your email service allows that many as well, because the lower of the two limits is the one your visitors will feel." },
        { p: "A higher limit also gives bots more room. Forms that send email attract people who enter thousands of addresses that aren’t theirs, and the resulting bounces harm your domain. Supabase supports a CAPTCHA, which is a check that a visitor is human, on its sign-up and sign-in forms. Turning it on before a public launch is a sensible precaution." },
      ],
    },
    {
      id: "better-templates",
      title: "Improve the emails people receive",
      blocks: [
        { p: "Supabase’s default messages work, but they don’t mention your app or explain themselves. You can edit each one in the dashboard. Words in double braces with a dot, such as `{{ .ConfirmationURL }}`, are filled in by Supabase, so keep them exactly as they are. This version suits new sign-ups, because it reminds people what they joined:" },
        {
          email: {
            name: "Confirm sign-up",
            subject: "Confirm your email for Fernwell",
            text: [
              "Hello,",
              "You’re one step away from your Fernwell account. Please confirm that {{ .Email }} belongs to you:",
              "{{ .ConfirmationURL }}",
              "Once that’s done, you can start your first plant diary. If you didn’t sign up, you can ignore this email and the account won’t be opened.",
              "The Fernwell team",
            ],
          },
        },
        { p: "Someone resetting a password may be worried, so the next message states clearly that nothing has changed yet:" },
        {
          email: {
            name: "Reset password",
            subject: "Choose a new Fernwell password",
            text: [
              "Hello,",
              "We received a request for a new password for your Fernwell account. You can choose one here:",
              "{{ .ConfirmationURL }}",
              "Your current password keeps working until you do. If this wasn’t you, no action is needed, and it’s a good moment to check that nobody else can open your email.",
              "The Fernwell team",
            ],
          },
        },
        { p: "Some companies run scanners that open every link in incoming mail, and these can use up a confirmation before the reader sees it. If people report links that are “already expired,” you can send them to a page of your own instead. Point the link in the template at that page:" },
        {
          name: "Link for the confirm sign-up template",
          code: `<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">
  Confirm my email
</a>`,
        },
        { p: "Then put a button on the page and confirm only when someone presses it. In this example, `supabase` is the client your app already has, and `showMessage` stands for however you display text:" },
        {
          name: "On the /auth/confirm page",
          code: `const params = new URLSearchParams(window.location.search);

document.querySelector("#confirm").addEventListener("click", async () => {
  const { error } = await supabase.auth.verifyOtp({
    token_hash: params.get("token_hash"),
    type: params.get("type"),
  });
  showMessage(error ? "This link has expired. Please ask for a new one." : "Thank you, you’re confirmed.");
});`,
        },
      ],
    },
    {
      id: "fix-problems",
      title: "What to do when emails don’t arrive",
      blocks: [
        { p: "Start with your email service’s log and search for the address. If the message isn’t there, the problem lies between Supabase and the email service. If it is there, Supabase has done its part and the log will tell you what happened next." },
        {
          table: {
            head: ["What you see", "Likely cause", "What to try"],
            rows: [
              ["“Error sending confirmation email”", "Wrong login, blocked port or a sender on an unverified domain", "Run the login script, then compare the sender with your verified domain"],
              ["“Email rate limit exceeded”", "The hourly limit in Supabase was reached", "Raise it, and check whether bots are using the form"],
              ["Your team gets emails and customers don’t", "Custom SMTP is off or wasn’t saved", "Open the settings again and test with an outside address"],
              ["Sent, but found in spam", "Missing or failing domain records", "Check SPF, DKIM and DMARC for the sending domain"],
              ["The link leads to a strange address or fails", "Click tracking rewrote it", "Turn off tracking for these emails in your email service"],
            ],
          },
        },
        { p: "For the row about spam, our walkthrough on [SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) covers each record. New domains also need some time to earn trust, so results often improve after the first weeks of normal use." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Settings for AgentSendly",
      blocks: [
        { p: "To use AgentSendly’s [SMTP relay](/features/smtp), add your domain and create an API key that can only send. In Supabase, enter `smtp.agentsendly.com` as the host, `465` as the port and the key as the password. Port 587 isn’t available. The username is a short name of your choice, such as `supabase-auth`, and you can filter Logs by it later to see whether each email was delivered or bounced." },
        { p: "Pictures inside a message are refused, so link to your logo in the template. A new workspace can send 1,000 emails a day at first, and that amount doubles each week until the limit ends after six weeks. If you’re still choosing a service, we compare several in our article on [email for Supabase](/blog/email-service-for-supabase)." },
      ],
    },
  ],
  faq: [
    ["Is Supabase’s email service free to use in production?", "The built-in service is meant for trying things out, and it only writes to people in your Supabase team at two emails an hour. For a live app you need your own SMTP server. Several email services have a free plan that can cover a small project, so it needn’t add a cost at first."],
    ["Can I use Gmail as my Supabase SMTP server?", "It can work for a small private project, using an app password from your Google account. Gmail accounts have daily sending limits, and the messages come from a personal mailbox. A service made for sending from your own domain is a better long-term choice."],
    ["Does custom SMTP also send my app’s other emails?", "No, these settings cover only the messages Supabase Auth sends, such as confirmations and password resets. Receipts, reminders and newsletters need to be sent from your own code or email service. You can usually use the same service and domain for both."],
    ["Can I use an email API in place of SMTP?", "Yes. Supabase Auth has a hook that calls a function of yours whenever an email should go out, and that function can use any API. It gives you more control over design and language, and it’s also one more piece of code to look after. SMTP is the simpler place to start."],
  ],
  close: [
    "If you’re about to launch, do the outside-address test today, even if everything seems to be working. It takes a few minutes, and it checks the settings, the domain and the link in one go.",
    "With that in place, the first email from your app will arrive under your own name, and new users can get started without waiting.",
  ],
  related: ["email-service-for-supabase", "how-to-set-up-smtp-server", "email-subdomain"],
});
