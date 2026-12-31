import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-set-up-smtp-server",
  keyword: "how to set up smtp server",
  title: "How to set up an SMTP server for sending email",
  description: "Learn how to set up an SMTP server for sending: choose between a relay and your own, configure Postfix, add DNS records, and test it step by step.",
  intro: [
    "An SMTP server accepts email from your app or website and passes it on to the servers where your readers have their mailboxes. Installing one takes a few commands. Getting Gmail and Outlook to trust what it sends takes longer, and that second part decides which kind of setup is right for you.",
    "This guide helps you make that choice and then walks through it. You’ll see how to connect a tool to an SMTP relay, how to set up Postfix on a Linux server so that everything on the machine can send, and what else is needed if you’d like to deliver mail entirely by yourself.",
  ],
  sections: [
    {
      id: "choose-a-setup",
      title: "Choose the setup that fits",
      blocks: [
        { p: "**SMTP** stands for Simple Mail Transfer Protocol, the common language that mail servers use with each other. When people talk about setting up an SMTP server for sending, they usually mean one of three things:" },
        {
          table: {
            head: ["Setup", "How it works", "A good fit when", "Your ongoing work"],
            rows: [
              ["SMTP relay", "Your app signs in to an email service, which delivers for you", "You have one app or website that sends email", "Very little"],
              ["Postfix with a relay", "A small mail server on your machine collects email and hands it to the service", "Several programs or scheduled jobs on one server send email", "System updates and a look at the queue"],
              ["Your own delivering server", "Your machine delivers straight to Gmail, Outlook and the rest", "You have experience with mail servers and a reason to keep everything in-house", "Reputation, blocklists, bounces, security and monitoring"],
            ],
          },
        },
        { p: "For most businesses, one of the first two is the better choice. A new server has no history, so mailbox providers treat its mail with caution, and many hosting companies close the port it would need. A relay gives you the same result for your app, because the app still speaks ordinary SMTP. The rest of this guide takes the setups in order, and you can stop at the one you need." },
      ],
    },
    {
      id: "ports-and-encryption",
      title: "Ports and encryption in plain terms",
      blocks: [
        { p: "A port is a numbered door on a server. Email uses three of them, and mixing them up is behind a good share of connection errors." },
        {
          table: {
            head: ["Port", "Used for", "Encryption"],
            rows: [
              ["465", "An app or mail server signing in to send", "On from the first moment, which is the [preferred way](https://www.rfc-editor.org/rfc/rfc8314)"],
              ["587", "The same purpose, on services that prefer it", "Starts plain, then upgrades with a command called STARTTLS"],
              ["25", "One mail server delivering to another", "Upgrades when both sides support it, and hosts often close it"],
            ],
          },
        },
        { p: "In a tool’s settings, “SSL/TLS” normally goes with 465 and “STARTTLS” with 587. If you choose the wrong pair, the connection tends to hang until it times out. Avoid any setting called “none,” because it would send your password across the network in readable form." },
      ],
    },
    {
      id: "connect-a-relay",
      title: "Setup one: connect your app to a relay",
      blocks: [
        {
          steps: [
            "**Pick an email service that offers SMTP.** Our comparison of [SMTP relay services](/blog/smtp-relay-service) covers prices and limits.",
            "**Verify your domain.** The service gives you a few DNS records to add where your domain is managed. They show that you allow it to send for you.",
            "**Create a username and password for this one app.** If you ever have to replace them, nothing else is interrupted.",
            "**Enter the host, port, username and password** in your app, website or device. The From address should be on the domain you verified.",
            "**Send a test to a mailbox outside your company.** Then find the same message in the service’s log, so you’ll know where to look when somebody asks about a missing email.",
          ],
        },
        { p: "If a single website or app is all you have, your SMTP server is ready at this point. The next section is for a server where several programs need to send." },
      ],
    },
    {
      id: "install-postfix",
      title: "Setup two: Postfix with a relay",
      blocks: [
        { p: "Postfix is a free and widely used mail server for Linux. In this arrangement it accepts mail only from programs on the same machine, keeps it in a queue, and passes it to your email service. If the service can’t be reached for ten minutes, Postfix holds the messages and tries again, which a small script wouldn’t do by itself." },
        { p: "The commands here are for Ubuntu and Debian. When the installer asks for a type of configuration, choose “Internet Site” and enter your domain, because the settings below replace the parts that matter." },
        { name: "Install Postfix", code: `sudo apt update
sudo apt install postfix libsasl2-modules ca-certificates` },
        { p: "Next, open `/etc/postfix/main.cf` as an administrator. If any of these settings are already in the file, change the existing line, since Postfix uses the last one it finds and warns about duplicates. Replace the example host with the one from your email service." },
        {
          name: "/etc/postfix/main.cf",
          code: `# Accept mail only from programs on this machine
inet_interfaces = loopback-only
mydestination =
mynetworks = 127.0.0.0/8 [::1]/128

# Hand everything to the relay, encrypted from the start
relayhost = [smtp.your-provider.com]:465
smtp_tls_wrappermode = yes
smtp_tls_security_level = secure
smtp_tls_CAfile = /etc/ssl/certs/ca-certificates.crt

# Sign in to the relay
smtp_sasl_auth_enable = yes
smtp_sasl_password_maps = hash:/etc/postfix/sasl_passwd
smtp_sasl_security_options = noanonymous`,
        },
        { p: "The square brackets tell Postfix to use that exact server name. The `secure` level makes it check the server’s certificate, so your password isn’t handed to an impostor. If your service only offers port 587, change the port here and in the password file below, and set `smtp_tls_wrappermode` to `no`." },
        { p: "The password goes in a separate file that only the administrator can read. Create `/etc/postfix/sasl_passwd` with `sudo nano /etc/postfix/sasl_passwd` and give it one line, using the same host and port as above:" },
        { name: "/etc/postfix/sasl_passwd", code: "[smtp.your-provider.com]:465 your-username:your-password" },
        { p: "Then protect the file, turn it into the format Postfix reads, check the configuration and restart:" },
        {
          name: "Apply the settings",
          code: `sudo chmod 600 /etc/postfix/sasl_passwd
sudo postmap /etc/postfix/sasl_passwd
sudo chmod 600 /etc/postfix/sasl_passwd.db
sudo postfix check
sudo systemctl restart postfix`,
        },
        { p: "The first two settings in the main file are the ones to protect. A mail server that accepts messages from anyone on the internet is called an open relay. Spammers search for them constantly, and a machine can end up on blocklists within a short time." },
      ],
    },
    {
      id: "test-the-server",
      title: "Send a test and read the log",
      blocks: [
        { p: "Send yourself a message from the command line. Use a From address on your verified domain, because system programs otherwise send as something like `root@web-1`, and your email service will refuse that." },
        {
          name: "Send a test email",
          code: `/usr/sbin/sendmail -f reports@example.com you@example.net <<'END'
From: Reports <reports@example.com>
To: you@example.net
Subject: Test from web-1

If you can read this, the mail server works.
END

mailq
sudo journalctl -t postfix/smtp --since "5 minutes ago"`,
        },
        { p: "The `mailq` command lists messages that are still waiting, and an empty list is what you’re hoping for. In the log, look for `status=sent` with a reply that starts with 250. It means that the relay accepted the message, and what happened after that is in the relay’s own log." },
        {
          table: {
            head: ["What the log says", "What it usually means", "What to do"],
            rows: [
              ["Connection timed out", "The port is closed by your host or a firewall", "Try the other port, or ask your host"],
              ["Authentication failed", "Wrong username or password, or an old copy of the file", "Correct it and run `postmap` again"],
              ["No mechanism available", "The sign-in modules are missing", "Install `libsasl2-modules` and restart"],
              ["Server certificate not verified", "The host name doesn’t match the certificate", "Use the exact host your service gives you"],
              ["Sender address rejected", "The From address isn’t on your verified domain", "Set the sender in the program that sends"],
            ],
          },
        },
        { p: "Once the cause is fixed, `sudo postqueue -f` asks Postfix to try the waiting messages again right away." },
      ],
    },
    {
      id: "deliver-yourself",
      title: "Setup three: deliver the mail yourself",
      blocks: [
        { p: "Running a server that delivers directly can be rewarding if you like this kind of work, and it gives you full control. It helps to have each of these in place before the first message goes out:" },
        {
          list: [
            "**An open port 25 and a fixed IP address.** Ask your hosting company before you rent the machine, since some never open this port. You can check with `nc -vz gmail-smtp-in.l.google.com 25`.",
            "**Matching forward and reverse DNS.** The name of your server, such as `mail.example.com`, should lead to its IP address, and the address should lead back to that name. The second half is set at your host. Gmail [asks for both](https://support.google.com/a/answer/81126).",
            "**SPF, DKIM and DMARC.** These records and signatures prove that your mail is genuine. Postfix doesn’t sign with DKIM by itself, so you’ll add a program such as OpenDKIM or Rspamd.",
            "**A slow start.** Begin with a small number of messages to people who know you, and increase over several weeks. Our guide to [warming up a domain or IP](/blog/ip-warming) has a schedule.",
            "**A plan for bounces and complaints.** You’ll need to read returned messages, stop writing to dead addresses, and check blocklists regularly.",
          ],
        },
        { p: "It’s wise to consider who will look after the server when you’re on holiday. Mail problems rarely wait, and a full disk or a block by one large provider can stop invoices and password resets for everyone. If that thought is uncomfortable, you can keep Postfix and send through a relay." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Using AgentSendly as your SMTP server",
      blocks: [
        { p: "AgentSendly’s [SMTP relay](/features/smtp) works with the first two setups. The host is `smtp.agentsendly.com`, the port is 465 with encryption from the start, and the password is an API key, ideally one that can only send. You choose the username yourself, for example `web-1-reports`, and it becomes the name you filter by in Logs. Port 587 isn’t offered, so the Postfix file above fits as it stands once you put in the host." },
        { p: "A message can have up to 50 recipients, each of whom gets their own copy, and attachments can total 10 MB. The relay is meant for email to one person at a time, such as alerts and receipts. For a newsletter, [Campaigns](/features/campaigns) adds the unsubscribe link and leaves out people who have opted out." },
      ],
    },
  ],
  faq: [
    ["Can I set up an SMTP server for free?", "Yes. Postfix costs nothing, and several email services have a free plan with SMTP that suits low volumes. Our list of [free SMTP services](/blog/free-smtp-service) shows what each one includes. If you host a delivering server yourself, count the machine and your own time as part of the price."],
    ["Can I run an SMTP server at home?", "You can run one for learning or for programs on your own network that send through a relay. Delivering directly from home rarely works well, because internet providers often close port 25 and many mail servers refuse messages from home connections."],
    ["Which port should I use for SMTP?", "Try 465 first, since the connection is encrypted from the beginning. Use 587 with STARTTLS if your service or tool asks for it. Port 25 is meant for mail servers talking to each other, so an app shouldn’t need it."],
    ["Does an SMTP server also receive email?", "It can, but the setups in this guide only send. Receiving mail for your domain needs an MX record that points to a server, along with mailboxes and spam filtering. Most companies use Google Workspace, Microsoft 365 or a similar service for that and keep it separate from sending."],
  ],
  close: [
    "If you’re not sure which setup to choose, start with the relay and one app. It’s the quickest to finish, and nothing is wasted if you later put Postfix in front of it, because the account, the domain records and the password carry over.",
    "Once your test message arrives and you know where the logs are, you have a dependable base for every email your systems need to send.",
  ],
  related: ["smtp-relay-service", "self-hosted-email-sending", "how-to-set-up-spf-dkim-and-dmarc"],
});
