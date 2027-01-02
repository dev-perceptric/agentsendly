---
name: design-email
description: Create or change a transactional email design in AgentSendly, such as a receipt, a welcome or a password reset, and see how it comes out. Use when someone asks to design, write, edit or preview an email their app sends with AgentSendly, or to add the domain it's sent from.
---

# Design an email

Uses the AgentSendly MCP server. Making a design sends nothing.

## Steps

1. **See what's there.** Call `list_emails`. To change one, read it with `get_email` first.
2. **Write it.** Call `create_email` with a `name`, a `subject` and the `html`. Keep to headings, paragraphs, buttons, pictures with an https address, lists and simple tables. What an email can't hold is left out, and `notes` says so.
3. **Mark what changes.** Use `{{order}}` for a value each send brings, and `{{name | "there"}}` when it may be missing.
4. **Look at it.** Call `preview_email` with realistic data. Fix what `problems` lists, because those stop a send.
5. **Report back.** Give the email's ID, its fields and how to send it. It opens in the editor too, where the person can change it by hand.

## The address it's sent from

`list_senders` shows the domains that are ready. If there's none, ask the person for a domain they own, call `add_domain`, wait about a minute, then give them the records from `get_domain`. After they've added those, call `check_domain`.

## Rules

- Before you change an email an app already sends, tell the person: its next sends use the new design. The old one stays in its versions.
- Don't make up facts, prices or links. Ask, or leave a field for the data.
- No tool for designing in your list? The connection was made without setup. Ask the person to connect again and pick “Full access and setup.”
