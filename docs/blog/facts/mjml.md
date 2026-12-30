MJML is an open-source markup language that turns short tags into responsive email HTML. It is for developers and people comfortable with code. Mailjet created it and supports it.

## Plans
- Open source: free, MIT license. No export cap, no seats.
- MJML API: free. You ask for access with an email address and receive credentials.
- No paid plan.

## Features and where they start
- Sections, columns, text, buttons and images: free
- Richer components, such as carousel, accordion and navigation bar: free
- Command line tool with watch mode: free
- Node.js library: free
- Online editor, no installation: free
- Validation with strict, soft or skip levels: free
- Shared files through includes: free, off by default since version 5
- HTML minifying: free
- Custom components: free
- Hosted API: free, on request

## Connects with
- Outputs plain HTML, so it works with any email service that accepts HTML.
- Official Visual Studio Code and Sublime Text plugins. The docs also list community ports to other languages.
- REST API for turning MJML into HTML.
- Can be used inside another product as a library. It has no visual editor of its own to embed, though Topol's builder is based on it and GrapesJS has an MJML plugin.

## Good at
- Much less code than hand-written tables
- Responsive by default, including in Outlook
- Not tied to a frontend framework
- Long-lived and maintained: version 5.4.1 was current in December 2026, with about 18,000 GitHub stars

## Weak spots
- Still code: no official drag-and-drop editor
- No team roles, comments or approvals
- No AI features shown
- Version 5 changed things: the Node function now returns a promise, and includes must be switched on
- Sending and test inboxes are separate

## Not found
- Request limits for the free API
- An official AI or MCP tool
- Paid support

Source: https://mjml.io, https://documentation.mjml.io, https://mjml.io/api, https://github.com/mjmlio/mjml, https://github.com/mjmlio/mjml/releases/tag/v5.0.0, December 2026
