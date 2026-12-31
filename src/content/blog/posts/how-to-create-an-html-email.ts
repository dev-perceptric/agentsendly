import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-create-an-html-email",
  keyword: "how to create an html email",
  title: "How to create an HTML email that works everywhere",
  description: "Learn how to create an HTML email step by step, with a structure to copy, a button that works in Outlook, plain text and a sending checklist.",
  intro: [
    "An HTML email is a small web page that has to work inside dozens of different mail apps. Some of them support modern web design well, and others follow rules from many years ago. Once you know which techniques all of them understand, building one becomes a calm and repeatable job.",
    "In this guide you’ll put together a complete email from four parts: the frame, the content, a button and a plain text version. You can copy each part, change the words and colors, and end up with a template to reuse. Some experience with HTML helps, and there’s also a section on ways to do this without code.",
  ],
  sections: [
    {
      id: "choose-your-way",
      title: "Three ways to create an HTML email",
      blocks: [
        { p: "Writing the code by hand gives you full control, and it’s worth learning even if you later use something quicker. It isn’t the only sensible choice, though, so here’s how the options compare:" },
        {
          table: {
            head: ["Way", "Good for", "Something to consider"],
            rows: [
              ["By hand", "Simple emails, and learning how email works", "You test and repair each layout yourself"],
              ["A markup language such as MJML", "Developers who send many designs", "You write short tags, and it produces the long HTML for you"],
              ["A visual editor", "Teams where marketing or support edits emails", "You arrange blocks on screen, with less control over fine details"],
            ],
          },
        },
        { p: "If a visual editor sounds right, our article on [HTML email builders](/blog/html-email-builder) compares several. The rest of this page builds an email by hand, and what you learn here also helps you judge the output of any builder." },
      ],
    },
    {
      id: "how-email-differs",
      title: "How email HTML differs from a web page",
      blocks: [
        { p: "Older versions of Outlook for Windows use Microsoft Word to display email, which explains many of the unusual habits below. Other apps remove parts of your code for safety. These substitutions cover most of what you’ll need:" },
        {
          table: {
            head: ["On a web page you’d use", "In an email, use", "Reason"],
            rows: [
              ["Flexbox or grid for layout", "Tables", "Every mail app understands them"],
              ["A separate stylesheet", "Styles written on each element", "Linked stylesheets are ignored or removed"],
              ["Custom web fonts", "Arial, Georgia, Verdana or similar", "Web fonts load in only some apps"],
              ["Margin for space", "Padding on table cells", "Outlook handles padding on cells more predictably"],
              ["JavaScript and forms", "A link to a page on your website", "Scripts are blocked, and forms often don’t work"],
              ["Background video", "A still picture that links to the video", "Few mail apps play video"],
            ],
          },
        },
      ],
    },
    {
      id: "build-the-frame",
      title: "Step 1: build the frame",
      blocks: [
        { p: "The frame sets the language, the width and the colors around your content. The outer table fills the window with a background color, and the inner table holds the email at a width of up to 600 pixels. This version is for a made-up bicycle workshop called Cobble Lane." },
        {
          name: "email.html",
          code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Your bike is ready to collect</title>
  <style>
    @media (max-width: 480px) {
      .content { padding: 24px 20px !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background-color:#f3f1ec;">
  <div style="display:none; max-height:0; overflow:hidden;">
    We’re open until 6 pm today, and your total is {{total}}.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
               style="max-width:600px; background-color:#ffffff;">
          <tr>
            <td class="content" style="padding:32px 40px; font-family:Arial, sans-serif;
                font-size:16px; line-height:24px; color:#2b2b2b;">

              <!-- Your content goes here -->

            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`,
        },
        {
          list: [
            "**The hidden text at the top is the preheader.** Many inboxes show it beside the subject line. Without one, they show the first words they find, which may be “View in browser.”",
            "**The role on each table is for screen readers.** With `role=\"presentation\"`, they read the content in order and don’t announce rows and columns.",
            "**The comments with “mso” are for Outlook.** Versions that ignore `max-width` get a fixed table of 600 pixels, and every other app skips those lines.",
            "**The style block is an extra.** It gives phones narrower margins. If an app removes it, the email still reads well, because everything important is written on the elements themselves.",
          ],
        },
      ],
    },
    {
      id: "add-content",
      title: "Step 2: add your content",
      blocks: [
        { p: "Put the content in place of the comment inside the frame. Use real headings and paragraphs, so that screen readers can find their way, and set the margins on each one because mail apps have different defaults. A text size of 16 pixels is comfortable on a phone." },
        {
          name: "The content",
          code: `<img src="https://example.com/email/cobble-lane.png" width="140" height="40"
     alt="Cobble Lane Cycles" style="display:block; border:0;">
<h1 style="margin:28px 0 12px; font-size:26px; line-height:32px;">
  Your bike is ready, {{first_name}}
</h1>
<p style="margin:0 0 16px;">
  We’ve replaced the chain and both brake pads, and it’s riding well again.
  The total is {{total}}, which you can pay when you collect it.
</p>
<p style="margin:0 0 24px;">
  We’re at 14 Cobble Lane, open until 6 pm on weekdays and 4 pm on Saturdays.
</p>`,
        },
        { p: "The words in double braces are placeholders that your email service fills in for each reader. If your own code fills them in, convert special characters first, which is known as escaping. Otherwise a customer who types HTML into a name field could change how your email looks. In Python, for instance, `html.escape(name)` does this." },
        { p: "For pictures, always write the `width` attribute and the alt text, and export files at twice the size they’re shown. Our guide to [email image sizes](/blog/email-image-size) has a table for the common cases." },
      ],
    },
    {
      id: "add-a-button",
      title: "Step 3: add a button that works in Outlook",
      blocks: [
        { p: "A picture of a button disappears when pictures are blocked, and a link with padding can lose its shape in Outlook. A table cell with a background color holds up in both situations:" },
        {
          name: "The button",
          code: `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td bgcolor="#1f5c4a" style="border-radius:6px; padding:14px 26px;">
      <a href="https://example.com/repairs/{{repair_id}}"
         style="font-family:Arial, sans-serif; font-size:16px; line-height:20px;
                font-weight:bold; color:#ffffff; text-decoration:none;">
        See the repair details
      </a>
    </td>
  </tr>
</table>`,
        },
        { p: "Only the words are clickable in this version, which is the price of it looking right everywhere. The space around them makes the target easy to see, and a label that says what happens next, such as “See the repair details,” gives people a reason to press it. In older versions of Outlook the corners will be square, and that’s a difference few readers would mind." },
        { p: "Check that the text and background colors contrast well. White on this dark green is easy to read, while white on a pale yellow wouldn’t be. If one action matters most, one button is usually enough, and other links can sit in the text." },
      ],
    },
    {
      id: "plain-text",
      title: "Step 4: write the plain text version",
      blocks: [
        { p: "Each HTML email should travel with a plain text version. Some people prefer it, some watches and older devices depend on it, and an email that has only HTML can look careless to spam filters. Write it as a short letter with the same facts and the full address of each link:" },
        {
          email: {
            name: "The same email in plain text",
            subject: "Your bike is ready to collect",
            text: [
              "Hi {{first_name}},",
              "Your bike is ready. We’ve replaced the chain and both brake pads, and it’s riding well again. The total is {{total}}, which you can pay when you collect it.",
              "We’re at 14 Cobble Lane, open until 6 pm on weekdays and 4 pm on Saturdays.",
              "See the repair details: https://example.com/repairs/{{repair_id}}",
              "Cobble Lane Cycles",
            ],
          },
        },
        { p: "This is a service message about a repair the customer asked for. If you’re sending news or offers, both versions also need a visible unsubscribe link and your postal address. Rules differ between countries, and this isn’t legal advice, but those two are widely expected." },
      ],
    },
    {
      id: "test-and-send",
      title: "Test it before you send",
      blocks: [
        { p: "Opening the file in your browser is a helpful first look, and it can’t show you what a mail app will do. Send real tests, and check them in the places your readers use." },
        {
          steps: [
            "Send the email to accounts at Gmail and Outlook, and open it on a phone as well as on a computer.",
            "Turn on dark mode. Some apps change your colors, so check that the logo and button are still easy to see.",
            "Turn off pictures and read it again. The message should still make sense.",
            "Press every link, and make sure that no placeholder is left unfilled.",
            "Check the size of the HTML. Gmail hides the end of messages larger than around 102 KB, and that’s often where the unsubscribe link is.",
          ],
        },
        { p: "If something looks wrong in one app, remove parts of the email until the problem goes away, and you’ll have found the element that causes it. [Email preview tools](/blog/email-preview-tools) show many apps side by side, which is helpful when a design will be used for a long time." },
        { p: "To send it, don’t paste the code into a normal message in Gmail or Outlook, because the compose window shows it as text. Use an email service, or a script such as the ones in our guide to [sending email with Python](/blog/how-to-send-email-with-python)." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Creating HTML emails with AgentSendly",
      blocks: [
        { p: "AgentSendly’s [email editor](/features/email-editor) lets you arrange text, pictures, columns and buttons as blocks, and your team can comment on the design. There are 96 templates to start from, and an HTML block for any part you’d like to write yourself. You can see the email on desktop, on a phone and in dark mode before you send a test." },
        { p: "If you’ve built the file by hand, you can send it through the API with `html` and `subject`, and it goes out exactly as you wrote it. In that case your own code fills in names and totals first, because the placeholders are only filled in designs made in the editor. The editor doesn’t turn finished HTML into blocks today." },
      ],
    },
  ],
  faq: [
    ["Can I create an HTML email without coding?", "Yes. A visual editor writes the HTML while you arrange blocks on the screen, and most email services include one. You’ll still benefit from sending a test to a phone and a computer, because even good editors can’t foresee every mail app."],
    ["Can I use CSS in an email?", "You can, with some care. Colors, fonts, padding and borders written on each element work nearly everywhere. A style block in the head is useful for phone layouts, and some apps ignore it, so treat it as an improvement and keep the essentials on the elements."],
    ["What width should an HTML email be?", "Around 600 pixels is the usual choice, because it fits the reading pane of desktop mail apps. Set it as a maximum width, as in the frame above, so the email narrows by itself on a phone. A single column is the easiest layout to keep readable at every size."],
    ["Why does my email look different in Outlook?", "Older versions of Outlook for Windows display email with the engine from Microsoft Word, which doesn’t support several web features. Tables, padding on cells and a `width` on each picture solve most differences. Small ones, such as square corners on a button, are usually fine to leave."],
  ],
  close: [
    "Save the frame, the button and a plain text version together as your starting template. The next time you need an email, you’ll only be changing the words and a picture or two, and the parts that are hard to get right will already be done.",
    "It’s a skill that grows with each email, and a clear message in a simple layout will serve your readers well from the very first one.",
  ],
  related: ["email-image-size", "html-email-builder", "mjml-alternatives"],
});
