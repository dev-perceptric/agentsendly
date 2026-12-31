import { guide } from "../types.ts";

export const post = guide({
  slug: "password-reset-email-template",
  keyword: "password reset email template",
  title: "Password reset email template: what to write and why",
  description: "Password reset email templates for four situations, with safe wording, link rules and a short test plan, so locked-out people can get back in with confidence.",
  intro: [
    "Someone who asks for a password reset is usually in the middle of something else. They want to get back into their account, and they’re waiting with the inbox open. A good email gets them there in under a minute, and it also protects them if the request came from another person.",
    "This guide gives you four complete emails: the reset itself, a reply for addresses with no account, a confirmation after the change, and a reset that your own team requires. Alongside the wording, you’ll find the security rules that the link behind the button should follow and a list of things to test before release.",
  ],
  sections: [
    {
      id: "how-the-flow-works",
      title: "How a safe reset works from start to finish",
      blocks: [
        { p: "The email is one part of a longer process, and its wording depends on what the rest of the process does. The steps below follow the [OWASP guidance on forgotten passwords](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html), which is a widely used reference for this feature." },
        {
          steps: [
            "**The person enters their email address.** The page answers with the same message whether or not an account exists, and it takes the same amount of time. Otherwise, a stranger could use the form to find out who your customers are.",
            "**Your app creates a token.** A token is a long random value that stands in for the person’s identity for a short while. Store it as safely as you’d store a password, and give it an expiry.",
            "**The email carries the token inside a link.** The link should use HTTPS and point to your own domain, built from a fixed address in your settings.",
            "**The person chooses a new password.** The token stops working as soon as it’s used, so an old email can’t be used to change the password again.",
            "**A second email confirms the change.** The person then signs in with the new password in the usual way, because OWASP advises against signing them in automatically.",
          ],
        },
        { p: "It’s also worth limiting how many resets one account can request in a given period. Without a limit, someone could fill a customer’s inbox with reset emails, which is unpleasant for them and bad for your sending reputation." },
      ],
    },
    {
      id: "what-to-write",
      title: "What the email needs to say",
      blocks: [
        { p: "Keep the message to one task. The reader should see which account it concerns, one clear button, how long the link lasts and what to do if they never asked for it. Each of those answers a question that would otherwise go to your support team." },
        {
          table: {
            head: ["Part of the email", "Suggested wording", "The reason"],
            rows: [
              ["Subject", "Reset your {{product_name}} password", "Easy to spot among other emails, and easy to search for"],
              ["Account", "The account for {{email}}", "Helps people who have more than one address"],
              ["Button", "Choose a new password", "Describes what happens after the click"],
              ["Expiry", "This link works once, until {{expiry_time}}", "Explains a link that fails later"],
              ["If it wasn’t them", "You can ignore this email. Your password hasn’t changed.", "Reassures someone who is worried"],
              ["Plain link", "The full address below the button", "Helps when the button doesn’t load"],
            ],
          },
        },
        { p: "Use your product’s name as the sender, and send from an address that people can recognize. A reset email is a favorite subject for phishing, which is when a criminal copies a company’s email to steal a password. The more consistent your real emails are, the easier it is for customers to notice a fake." },
        { p: "Leave out promotions, social media icons and product news. They distract from the button, and they can make a security message look like marketing to both the reader and the spam filter." },
      ],
    },
    {
      id: "templates",
      title: "Password reset email templates to copy",
      blocks: [
        { p: "This is the main email, sent when the address belongs to an account. It repeats very little, since the person is expecting it and wants to reach the button." },
        {
          email: {
            name: "The reset request",
            subject: "Reset your {{product_name}} password",
            text: [
              "Hi {{first_name}},",
              "We received a request to reset the password for the {{product_name}} account that uses {{email}}.",
              "Choose a new password: {{reset_link}}",
              "The link works once and expires in {{expiry_minutes}} minutes. If it has expired by the time you read this, you can request a new one from the sign-in page.",
              "If you didn’t ask for this, you can safely ignore the email. Your current password still works, and nobody can change it without the link above.",
              "If you keep receiving these emails without asking for them, please tell us at {{support_email}} so we can look into it.",
              "The {{product_name}} team",
            ],
          },
        },
        { p: "The second email solves a common puzzle. Because your page shows the same message to everyone, a person who typed the wrong address will wait for an email that never comes. Writing to the address they entered tells the owner of that inbox what happened, while the page itself still gives nothing away." },
        {
          email: {
            name: "No account uses this address",
            subject: "About your {{product_name}} password request",
            text: [
              "Hello,",
              "Someone entered this email address on the {{product_name}} password reset page. We don’t have an account under {{email}}, so there’s no password to reset.",
              "If that was you, you may have signed up with a different address, such as one from work or school. You can try another one here: {{forgot_password_page}}.",
              "If you’d like to open an account instead, you can do that at {{signup_page}}.",
              "If you don’t recognize this request, no action is needed. We haven’t created an account or added you to any list.",
              "The {{product_name}} team",
            ],
          },
        },
        { p: "Consider a strict limit for this email in particular, because it goes to people who may have no relationship with you. One message per address per day is a reasonable place to start. If your sign-up form attracts bots, you may prefer to explain the situation on the page and leave this email out." },
        { p: "The confirmation below goes out right after the password changes. Its reader is either satisfied and will delete it, or alarmed because they changed nothing. Write it with the second person in mind." },
        {
          email: {
            name: "The password was changed",
            subject: "Your {{product_name}} password was changed",
            text: [
              "Hi {{first_name}},",
              "The password for your {{product_name}} account was changed on {{change_date}} at {{change_time}} ({{time_zone}}).",
              "If you made this change, everything is in order and you can sign in with your new password.",
              "If you didn’t, please secure your account now: go to {{recovery_page}}, or reply to this email and our support team will lock the account while we check what happened.",
              "For your safety, we signed the account out on all other devices.",
              "The {{product_name}} team",
            ],
          },
        },
        { p: "Include the line about other devices only if your app really does that. Ending the old sessions is good practice after a reset, because an intruder who was already signed in would otherwise stay there." },
        { p: "The last template is for a reset that you start yourself, perhaps because a customer’s password appeared in a leak from another website. People are often suspicious of an email like this, so it explains the reason and offers a route that doesn’t depend on trusting the link." },
        {
          email: {
            name: "A reset your team requires",
            subject: "Please choose a new {{product_name}} password",
            text: [
              "Hi {{first_name}},",
              "We’ve asked you to set a new password for your {{product_name}} account as a precaution. During a routine check, we found that your current one matches a password that was exposed in a breach at another company.",
              "We have seen no sign that anyone has entered your account. Your old password no longer works, so you’ll need a new one the next time you sign in.",
              "To set it, open {{product_domain}} in your browser, select “Forgot password” and follow the steps. We haven’t put a link here, so you can be sure you’re on the real site.",
              "If you used the same password elsewhere, it’s wise to change it there as well.",
              "Our support team is available at {{support_email}} if you’d like help.",
              "{{security_contact}}, {{company_name}}",
            ],
          },
        },
      ],
    },
    {
      id: "link-rules",
      title: "Set sensible rules for the link",
      blocks: [
        { p: "OWASP asks for a token that expires but doesn’t name a number of minutes. Many teams choose between 15 and 60 minutes. A shorter period reduces the time in which a stolen link is useful, while a longer one helps people whose email arrives late or who switch from phone to laptop. Thirty minutes is a workable starting point for an ordinary app, and a service that holds money or health records may prefer less." },
        {
          list: [
            "**Turn off click tracking for this link.** Tracking sends the reader through another address first, which exposes the token to one more system and makes the link look unfamiliar.",
            "**Don’t change anything when the page opens.** Some company mail filters visit each link to check it. If opening the page used up the token, the real reader would find an expired link, so use it only when the new password is submitted.",
            "**Decide what happens to older links.** When someone presses the button three times, it’s clearest if only the newest email works. Say so on the page that an old link leads to.",
            "**Never send a password by email.** That applies to temporary ones as well, because emails are often kept for years.",
          ],
        },
        { p: "The page for an expired link deserves some attention too. A sentence such as “This link has expired. Enter your email and we’ll send a new one” with the form right there saves the person from starting over." },
      ],
    },
    {
      id: "test-the-email",
      title: "Test the whole path before release",
      blocks: [
        { p: "Resets are used rarely by any one person, so a broken one can go unnoticed for days. Go through the path yourself with a test account, and repeat it whenever the template or sign-in code changes." },
        {
          steps: [
            "Request a reset for a real test account, then follow the link on a phone and on a computer.",
            "Use the same link a second time, and check that the page explains why it no longer works.",
            "Wait until a link has expired and confirm that you can ask for a new one from that page.",
            "Enter an address with no account, and compare the message and the waiting time with the first test.",
            "Read the email with pictures turned off, since the reset link has to be usable without them.",
          ],
        },
        { p: "If people report that the email never arrives, look up a few of their addresses in your sending log first. A delivered message is probably in the spam folder, and the steps in [how to stop emails going to spam](/blog/how-to-stop-emails-going-to-spam) will help. When there’s no record of a send at all, the problem lies in your app, or the person used another address." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending reset emails with AgentSendly",
      blocks: [
        { p: "With [transactional email](/features/transactional-email) in AgentSendly, you design the reset email in the editor and your app sends the address and the link in one request. A private link passed this way goes out untouched, with no click tracking on it. Your app still creates and checks the token, because AgentSendly handles only the message." },
        { p: "These sends go ahead of campaigns, so a large newsletter won’t hold up someone who is locked out. A test key lets your automated tests check a request without emailing customers, and the [API guide](/docs) shows the code. If you’re comparing providers for this job, there’s also a review of [password reset email services](/blog/password-reset-email-service)." },
      ],
    },
  ],
  faq: [
    ["How long should a password reset link last?", "There’s no single official number. Between 15 and 60 minutes suits many apps, and services with sensitive data often choose the lower end. Whatever you pick, state it in the email and make it easy to request another link."],
    ["Should I send a code or a link?", "Both can be safe when they expire, work once and have a limit on attempts. A link is quicker for someone reading on the same device, while a code helps a person who reads email on a phone and signs in on a computer. Codes are shorter and easier to guess, so the limit on attempts matters even more."],
    ["Should the email include the IP address or location of the request?", "It can help a careful reader judge whether the request was theirs. Location based on an IP address is often wrong by a city or more, though, and that can worry people for no reason. If you include it, describe it as approximate."],
    ["Why do people receive reset emails they didn’t ask for?", "Most often someone mistyped their own address or forgot which one they used. It can also be a person trying to get in, although the email alone doesn’t give them access. A line that says the password hasn’t changed answers the main worry."],
  ],
  close: [
    "To get started, compare your current reset email with the table above and add whatever is missing. The expiry time and the advice for people who didn’t make the request are the two parts that are easiest to forget.",
    "Being locked out is a small, stressful moment, and a clear message at the right time helps people feel that their account is in careful hands.",
  ],
  related: ["password-reset-email-service", "email-verification-code", "magic-link-authentication"],
});
