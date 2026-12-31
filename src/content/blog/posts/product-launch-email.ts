import { guide } from "../types.ts";

export const post = guide({
  slug: "product-launch-email",
  keyword: "product launch email",
  title: "Product launch email: how to plan and write yours",
  description: "Plan a product launch email sequence from first hint to follow-up, with a two-week schedule, four samples to copy and a checklist for the day you send.",
  intro: [
    "A launch is one of the few times when your whole audience may want to hear from you. They signed up because they’re interested in your work, and now there’s something new to see. A well-planned set of emails helps the right people understand what it is, decide whether it suits them, and act while the news is fresh.",
    "This guide takes you through that plan, from deciding what the message is to reading the results. It contains four emails, a two-week schedule and a list of checks for launch day. The approach works for a physical product as well as for software, a course or a new service.",
  ],
  sections: [
    {
      id: "message",
      title: "Settle the message before the schedule",
      blocks: [
        { p: "Launch emails become long and vague when the team hasn’t agreed on what is most important. Before anyone writes, answer four questions in one sentence each and share the answers with everybody who’s involved." },
        {
          steps: [
            "**Who is it for?** “Freelance photographers who send galleries to clients” gives you a reader to write to, while “creative professionals” is too broad to picture.",
            "**What can they do now that they couldn’t do before?** Describe the change in their day. This sentence will probably become the first line of your announcement.",
            "**What does it cost, and when can they get it?** People who are interested look for these facts, and leaving them out creates questions for your support team.",
            "**What should they do after reading?** Choose one action, such as ordering, starting a trial or watching a short demonstration.",
          ],
        },
        { p: "Here’s how that might look for an example company, a maker of bicycle bags. The reader is a commuter who carries a laptop. The bag can be taken off the bike and worn as a backpack in a few seconds. It costs $140 and ships from 3 September. The action is to order one from the first batch of 500." },
        { p: "If your team can’t agree on the second answer, try describing the product to a customer in conversation and note which part makes them ask a question. That part is usually worth leading with." },
      ],
    },
    {
      id: "timeline",
      title: "Build a two-week timeline",
      blocks: [
        { p: "Four emails over about two weeks is a comfortable plan for most small companies. It gives people a chance to notice the news without filling their inbox, and you can remove a step if your product is modest or your list is new." },
        {
          table: {
            head: ["Day", "Email", "Who receives it", "Purpose"],
            rows: [
              ["7 days before", "Preview", "Everyone who’s interested in this kind of product", "Prepare people and invite questions"],
              ["1 day before", "Early access", "Regular customers or a waiting list", "Thank them, and find problems on a small scale"],
              ["Launch day", "Announcement", "Your full audience for this product", "Explain what it is and how to get it"],
              ["5 days after", "Follow-up", "People who clicked and didn’t buy", "Answer the common questions"],
            ],
          },
        },
        { p: "The early access step is helpful even if you have only 50 loyal customers. A broken checkout or a confusing size chart will come to light with them, and you’ll have a day to correct it before the main announcement. Tell them that their comments are welcome." },
        { p: "Keep other emails out of this period where you can. If your weekly newsletter falls between the preview and the launch, either move it or use it for the preview. Your subscribers experience all your messages as one stream, whichever team sent them." },
      ],
    },
    {
      id: "samples",
      title: "Four product launch emails to adapt",
      blocks: [
        { p: "The preview gives a real piece of information and a date. Readers tend to lose patience with a teaser that says only that something big is coming, so explain the problem you’ve been working on and invite them to respond." },
        {
          email: {
            name: "The preview, a week before",
            subject: "What we’ve been working on since spring",
            text: [
              "Hi {{first_name}},",
              "Last year, we asked commuters what annoyed them most about their bike bag. The answer we heard again and again was carrying it once they’d got off the bike.",
              "On {{launch_date}} we’re releasing a bag that solves this. It clips to a rear rack like any other, and the straps fold out from the back so you can wear it into the office.",
              "I’ll send you the photos, the price and the full measurements that morning.",
              "In the meantime, is there anything you’d want to know before you’d consider one? Reply and tell me, and I’ll make sure the answer is on the page.",
              "If you’d rather not hear about this launch, you can opt out of these emails here and keep your newsletter: {{preferences_link}}.",
              "{{founder_name}}, {{company_name}}",
            ],
          },
        },
        { p: "The option to leave only this series is a courtesy that keeps some people from leaving your list altogether. Include that line only if you can honor it, for example by adding those contacts to a list that you exclude from the other launch emails." },
        {
          email: {
            name: "Early access for regular customers",
            subject: "You can order the {{product_name}} a day early",
            text: [
              "Hello {{first_name}},",
              "You’ve bought from us before, so we’d like you to have the first chance at the {{product_name}}. We announce it to everyone tomorrow at {{launch_time}}, and your link is open now: {{early_access_link}}.",
              "It costs {{price}}, and the first batch has {{batch_size}} pieces. Orders placed today ship on {{ship_date}}.",
              "If you already own our {{previous_product}}, you may be wondering whether you need this one. If you mostly ride at weekends, the bag you have will serve you well. The new model is meant for people who carry a laptop every day.",
              "You’ll be among the first to use the page, so please reply if anything looks wrong or is hard to understand.",
              "Thank you for your support over the years,",
              "{{founder_name}}",
            ],
          },
        },
        { p: "Being open about who doesn’t need the product may seem like it would cost sales. It gives your recommendation more weight, though, and it reduces returns from people who would have been disappointed." },
        { p: "The announcement has to work for a reader who missed the earlier emails. Give the main benefit first, support it with a few facts, and show the price before the button." },
        {
          email: {
            name: "The announcement on launch day",
            subject: "Meet the {{product_name}}: from bike rack to backpack",
            text: [
              "Hi {{first_name}},",
              "The {{product_name}} is available from today. It’s a waterproof bike bag that turns into a backpack in a few seconds, so you can ride to work and walk in with your hands free.",
              "It holds a 16-inch laptop in a padded sleeve, along with a change of clothes and lunch. The outside is made from recycled sailcloth, and every seam is welded to keep the rain out.",
              "The price is {{price}}, with free shipping in {{shipping_region}}. It comes with a five-year repair promise, and you can return it within {{return_days}} days if it doesn’t suit your bike.",
              "See photos and order yours: {{product_link}}",
              "Several of you asked if it fits electric bikes. It fits racks with tubes up to {{rack_size}} thick, and there’s a drawing on the page that shows how to measure yours.",
              "Do you have another question? Reply to this email, and one of the four of us will answer.",
              "{{founder_name}} and the team at {{company_name}}",
            ],
          },
        },
        { p: "The follow-up is for people who looked at the page and didn’t order. They’re interested and something held them back, so answer the most likely concerns with information. If the first batch really is running low, you can mention the number, but never invent a shortage." },
        {
          email: {
            name: "The follow-up, several days later",
            subject: "Three questions people ask about the {{product_name}}",
            text: [
              "Hi {{first_name}},",
              "Since {{launch_day}}, we’ve received a lot of good questions about the {{product_name}}. These three came up most, so the answers may help you too.",
              "Is it comfortable as a backpack? For walks of up to half an hour, yes. For a full day of hiking, we’d recommend a bag with a hip belt.",
              "Does it hurt your heels while pedaling? The hooks slide along the rail, so you can move the bag back. The page has a video for bikes with a short frame.",
              "When will it arrive? Orders placed by {{order_deadline}} leave us on {{ship_date}}. After that, the next batch is planned for {{next_batch_date}}.",
              "You’ll find everything else here: {{product_link}}. If it isn’t right for you, that’s fine, and we’ll go back to our usual monthly letter from here.",
              "{{sender_name}}, {{company_name}}",
            ],
          },
        },
      ],
    },
    {
      id: "software",
      title: "Adjust the approach for software and services",
      blocks: [
        { p: "When you launch a feature or a new service, much of your audience already uses what you offer. They want to know whether the change affects them, so divide the announcement by what each group can do with it." },
        {
          list: [
            "**Customers who have the feature now:** show where to find it, suggest a first task and mention anything that has moved or been renamed.",
            "**Customers on a plan without it:** explain what it does and which plan includes it, and state clearly that their current plan stays as it is.",
            "**People who tried you before and left:** write only if the launch fixes something they were missing, and say so in the first line.",
            "**Newsletter readers who aren’t customers:** begin with the problem, since they may not know your product well enough to care about one feature.",
          ],
        },
        { p: "You can keep most of the text the same and change the opening and the button. The guide to [segmenting an email list](/blog/email-segmentation) shows how to set up groups like these from what you already know about your contacts." },
      ],
    },
    {
      id: "launch-day",
      title: "Check everything on launch day",
      blocks: [
        { p: "Allow at least an hour between the final check and the sending time, so that you can fix what you find. Ask someone who hasn’t worked on the launch to go through these steps, because they’ll notice what the rest of you no longer see." },
        {
          steps: [
            "Send a test to a phone and a computer, and read the whole email aloud.",
            "Follow each link and complete a real order, including the confirmation email.",
            "Compare the price, dates and shipping terms in the email with those on the page.",
            "Check that the audience is correct and that early customers who already ordered are left out.",
            "Tell the support team when the email goes out, and give them answers to the questions you expect.",
            "Make sure your website can handle the visitors, or send in several groups an hour apart.",
          ],
        },
        { p: "If your list has more people than you usually write to, a sudden large send can worry mailbox providers. Begin with the people who opened or clicked recently and send to the rest over the following days. The article on [warming up a domain](/blog/ip-warming) explains how to increase your numbers gradually." },
        { p: "Marketing emails need permission in many countries, and in the United States they must carry a postal address and a working way to opt out. These are general points and aren’t legal advice, so confirm the rules for the places where your readers live." },
      ],
    },
    {
      id: "results",
      title: "Read the results and write down what you learned",
      blocks: [
        { p: "Wait two or three days before you judge the announcement. Then look at the path from email to order. For example, if 5,000 emails were delivered, 250 people clicked and 20 ordered, 5% clicked and 8% of those bought. A low first figure points to the message or the audience, while a low second one points to the page, the price or the product’s fit." },
        { p: "Replies are especially valuable after a launch. Collect them in one document and mark the questions that came up more than twice, because each of those is a sentence missing from your product page. Record the unsubscribes for each email as well, so you’ll know next time whether four messages were too many for your readers." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending launch emails with AgentSendly",
      blocks: [
        { p: "In AgentSendly, each launch email can be a [campaign](/features/campaigns) scheduled up to 30 days ahead. You choose the lists and segments that receive it and those to leave out, and each address gets one copy even if a person is on several lists. Campaigns need a paid plan, a verified domain and a postal address." },
        { p: "For the follow-up, you can build a [segment](/features/segments) from people who clicked, although you’ll want to keep a field or list for buyers so you can exclude them. New workspaces start at 1,000 emails a day, with a limit that doubles each week for six weeks, so set yours up well before launch day if your list is large." },
      ],
    },
  ],
  faq: [
    ["How many emails should I send for a product launch?", "Three or four over about two weeks is a sensible plan for most companies. A small feature may need only one announcement. If you send more, make sure each email has new information and that buyers stop receiving them."],
    ["What should a product launch email include?", "Say what the product is, whom it helps, what it costs and how to get it. Add one or two facts that support your main claim, and a clear picture if appearance matters. Finish with one button and an address where people can ask questions."],
    ["What is a good subject line for a product launch?", "Name the product and its main benefit, for example “The Tern 2 is here: a tent one person can pitch.” Try it on someone who doesn’t know the product and ask what they expect to find inside. If they guess wrong, make it more literal."],
    ["Should I offer a discount at launch?", "It isn’t necessary, and it can lead customers to wait for the next offer. Early access, a small extra or free shipping can thank loyal customers without lowering the price. If you do offer a launch price, state when it ends and keep to that date."],
  ],
  close: [
    "A helpful place to begin is the list of four questions at the top of this guide. Answer them with your team this week, and you’ll find that the emails, the product page and the conversations with customers all become easier to prepare.",
    "You’ve put a great deal of care into what you’re releasing, and a clear, honest introduction gives people a fair chance to discover it.",
  ],
  related: ["product-update-email-software", "email-segmentation", "email-subject-line-best-practices"],
});
