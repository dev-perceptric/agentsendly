import { guide } from "../types.ts";

export const post = guide({
  slug: "email-marketing-for-ecommerce",
  keyword: "email marketing for ecommerce",
  title: "Email marketing for ecommerce: how to plan it for your store",
  description: "Plan email marketing for ecommerce in a sensible order: the emails to set up first, a monthly calendar, simple customer groups and three samples to copy.",
  intro: [
    "An online store has more reasons to write to people than most businesses do. Someone joins the list, leaves a full cart, places an order, waits for a parcel and, with luck, comes back for more. Each of those moments calls for a different email, and trying to set up all of them at once is a common reason why stores give up halfway.",
    "This guide puts the work in order. You’ll see which emails to build first, how to plan the regular newsletters around them, and how to group customers in a way that a small team can maintain. There are three sample emails for the moments that stores often overlook, and a method for judging whether the effort pays.",
  ],
  sections: [
    {
      id: "foundations",
      title: "Prepare the foundations",
      blocks: [
        { p: "A few things need to be in place before the first campaign. They take an afternoon or two, and they affect whether your emails arrive and whether you’re allowed to send them." },
        {
          list: [
            "**Permission.** Add a clear choice at checkout and on your site for people who want news and offers. In many countries, buying something doesn’t by itself mean that a person agreed to marketing. The rules differ, so check those for the places you sell to, since this guide isn’t legal advice.",
            "**An authenticated domain.** SPF, DKIM and DMARC are records that prove your emails come from you, and large mailbox providers ask bulk senders for all of them. The steps are in [how to set up SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc).",
            "**Order data beside each contact.** At a minimum, keep the date of the last order, the number of orders and the category bought. Almost every useful group of customers can be built from those details.",
            "**A way to leave.** Every marketing email needs a working unsubscribe link, and a person who uses it should still receive receipts and shipping news.",
          ],
        },
        { p: "If you have an old customer list, resist the wish to write to all of it on the first day. Start with people who bought in the last few months, and add older groups gradually while you watch for bounces and complaints." },
      ],
    },
    {
      id: "order-of-work",
      title: "Build the automatic emails in this order",
      blocks: [
        { p: "Automatic emails are sent because of something a customer did, so they reach people at a relevant time and keep working while you do other things. The order below begins with emails that customers expect and moves on to those that bring in extra sales." },
        {
          table: {
            head: ["Step", "Email", "Starts when", "Why it’s in this position"],
            rows: [
              ["1", "Order and shipping emails", "An order is paid or sent", "Customers need them, and they build trust"],
              ["2", "Welcome series", "Someone joins the list", "New subscribers are paying attention"],
              ["3", "Abandoned cart", "A cart is left for a few hours", "The person was close to buying"],
              ["4", "After the purchase", "A parcel is delivered", "It reduces returns and leads to reviews"],
              ["5", "Time to reorder", "A product is about to run out", "It’s useful for goods that get used up"],
              ["6", "Win back", "A regular customer stops buying", "It needs a history of orders to work well"],
            ],
          },
        },
        { p: "Finish one step before you begin the next, and let it run for a couple of weeks. You’ll catch mistakes while they’re small, and each finished step continues to help even if the following one has to wait until after the holidays." },
        { p: "The third step tends to get the most attention. Baymard Institute puts the average rate of [abandoned carts](https://baymard.com/lists/cart-abandonment-rate) at 70.22%, based on 50 studies. Many of those visitors were only comparing prices, so no email will bring all of them back, but some were interrupted or had a question. The guide to writing an [abandoned cart email](/blog/abandoned-cart-email) covers the timing and wording in detail, and the one on the [welcome email series](/blog/welcome-email-series) does the same for step two." },
      ],
    },
    {
      id: "samples",
      title: "Three emails that stores often overlook",
      blocks: [
        { p: "Carts and welcome offers are well known. The three emails below receive less attention, although they reach people who have already paid you once. The first arrives a few days after delivery and helps the customer enjoy what they bought. It sells nothing, and it often prevents a return." },
        {
          email: {
            name: "Care advice after delivery",
            subject: "Getting the best from your new {{product_name}}",
            text: [
              "Hi {{first_name}},",
              "Your {{product_name}} should be with you by now. Cast iron takes a little getting used to, so here are the points that new owners ask us about most.",
              "Heat it slowly for five minutes on a medium setting before you add food. A pan that heats too quickly is the usual cause of sticking.",
              "Wash it with hot water and a brush, dry it straight away and rub in a few drops of oil. A little soap is fine, and the dishwasher is best avoided.",
              "If the surface looks patchy after the first few meals, don’t worry. The color evens out with use, and this short video shows what to expect: {{care_video_link}}.",
              "Is something not as you expected? Reply with a photo, and we’ll help you or arrange an exchange until {{return_deadline}}.",
              "Happy cooking,",
              "{{sender_name}} at {{shop_name}}",
            ],
          },
        },
        { p: "The second suits products that run out, such as coffee, pet food or contact lenses. Work out the typical number of days between two orders from your own data, then send the email about a week before that point, so there’s time for delivery." },
        {
          email: {
            name: "Time to reorder",
            subject: "Running low on {{product_name}}?",
            text: [
              "Hello {{first_name}},",
              "You ordered {{quantity}} of {{product_name}} on {{last_order_date}}. For most of our customers, that lasts around {{typical_days}} days, so you may be getting close to the end of the bag.",
              "You can order the same again here: {{reorder_link}}. If you order by {{cutoff_day}}, it will be with you by {{arrival_day}}.",
              "Would you like to try something different? People who enjoy this roast often like {{alternative_product}}, which is a little lighter.",
              "If you still have plenty left, ignore this note, or tell us how many weeks to wait next time: {{timing_link}}.",
              "{{shop_name}}",
            ],
          },
        },
        { p: "The option to change the timing needs a small form and a field on the contact, so leave out that line until you have them. It’s worth adding later, because a household of one and a family of five empty the same bag at very different speeds." },
        { p: "The third goes to a customer who used to buy regularly and has stopped. Mention what has changed at the store since their last order, because a real reason to return is more persuasive than saying that you miss them." },
        {
          email: {
            name: "A customer who hasn’t ordered in a while",
            subject: "What’s new at {{shop_name}} since your last order",
            text: [
              "Hi {{first_name}},",
              "It’s been a while since you ordered from us in {{last_order_month}}, and a few things have changed that you may like to know about.",
              "We now deliver in two days, returns are free, and the {{category_name}} range has grown from six pieces to fifteen. The {{popular_product}}, which was sold out for most of last year, is back as well.",
              "You can see the new range here: {{category_link}}.",
              "Was there a problem with your last order? I’d like to hear about it, and a reply to this email comes straight to me.",
              "If you’d prefer not to receive our news any longer, you can unsubscribe below. Your order history will stay in your account.",
              "Best wishes,",
              "{{owner_name}}, {{shop_name}}",
            ],
          },
        },
      ],
    },
    {
      id: "calendar",
      title: "Plan a monthly calendar around them",
      blocks: [
        { p: "Campaigns are the emails you send to many people on a chosen day, and they work best with a plan. A small store can begin with two a month and move to one a week once there’s enough to say. Here is an example for a shop that sells kitchen goods, set in October." },
        {
          table: {
            head: ["Week", "Topic", "Audience", "Main link"],
            rows: [
              ["First", "Three soups for one pot", "Everyone on the newsletter", "Recipes, with the pot shown in use"],
              ["Second", "New colors of a popular pan", "People who bought or viewed pans", "Product page"],
              ["Third", "How to sharpen a knife at home", "Everyone, apart from this week’s buyers", "Guide with a video"],
              ["Fourth", "Order dates for holiday gifts", "Everyone, with a note for buyers abroad", "Shipping table"],
            ],
          },
        },
        { p: "Two of these emails teach something and two are about products. A mix like this gives people a reason to open your messages even when they don’t need a pan, and it makes the sales emails more welcome when they come. If every email contains a discount, customers learn to wait for the next one, and your usual price stops looking like the real price." },
        { p: "Mark the busy periods for your store well in advance. Before a holiday season, prepare the emails early, confirm the last shipping dates with your carrier and avoid raising your sending volume suddenly. You could also ask readers beforehand if they’d like to skip a certain occasion, such as Mother’s Day, which can be painful for some." },
      ],
    },
    {
      id: "groups",
      title: "Start with four customer groups",
      blocks: [
        { p: "Dividing your list helps you send people what is relevant to them, but every group you create also needs its own content. These four are manageable for one person and cover most decisions." },
        {
          list: [
            "**Subscribers who haven’t bought.** Help them choose, with size advice, comparisons and answers to common doubts.",
            "**First-time buyers.** Support them with the product and invite a review before you suggest a second purchase.",
            "**Regular customers.** Give them early access and ask for their opinion on new items. They often need fewer discounts than anyone else.",
            "**Customers who have gone silent.** Write less often, try the win-back email, and stop if there’s no response.",
          ],
        },
        { p: "Define each group with a number so that nobody has to guess. A store whose customers buy every two months might say that a regular customer has placed three orders in a year, and that someone has gone silent after five months. A furniture shop would choose much longer periods, because even a delighted customer doesn’t need a new sofa every spring." },
        { p: "Make sure the groups and the automatic emails don’t collide. A person who ordered an hour ago shouldn’t receive a reminder about the same cart, and someone in the middle of the welcome series may not need this week’s campaign too." },
      ],
    },
    {
      id: "measure",
      title: "Judge the results in terms of orders",
      blocks: [
        { p: "Orders per email tell you more than opens, which are inflated by mail apps that load pictures automatically. Add tracking labels to your links, known as UTM tags, and your web analytics tool can show which orders followed a click. Then compare emails by the revenue for each thousand delivered." },
        { p: "As an example, suppose a campaign reaches 8,000 people and leads to 32 orders worth $1,920. That is $240 for each thousand delivered. A reorder email that reaches 300 people and brings in 12 orders worth $480 earns $1,600 for each thousand. The campaign made more money in total, but the reorder email used its audience far better, so extending it to another product is likely to be worthwhile." },
        { p: "Keep an eye on costs to your reputation as well. Look at unsubscribes and spam reports for every email, and take a rise as a request to write less often or to a narrower group. Google asks senders to keep the spam rate shown in its Postmaster Tools below 0.3%, and [recommends staying under 0.1%](https://support.google.com/a/answer/81126)." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Running store email with AgentSendly",
      blocks: [
        { p: "AgentSendly covers the emails in this plan through [automations](/features/automations), campaigns and transactional email. Your store sends an event such as an order or an abandoned cart, and the matching automation starts for that customer. [Segments](/features/segments) can use fields that your app keeps up to date, for example the last product bought. Campaigns and automations need a paid plan." },
        { p: "It takes some technical work, because the store has to send those events and fields through the API. Once it does, an order can be a campaign’s goal, and the results add up what people spent. If you’d prefer a ready-made connection to your shop system with sales figures included, a dedicated tool such as Klaviyo or Omnisend may suit you better. The comparison of [email services for ecommerce stores](/blog/email-service-for-ecommerce-stores) describes the choices." },
      ],
    },
  ],
  faq: [
    ["What emails should an online store send first?", "Start with clear order and shipping emails, because every customer receives them. Add a short welcome series next, followed by a reminder for abandoned carts. Those cover the moments when people are paying the most attention to your store."],
    ["How often should an ecommerce store send marketing emails?", "One to four campaigns a month is a comfortable range for many small stores. Go higher only if you have something worthwhile to say and the number of unsubscribes stays steady. Automatic emails come on top, so consider the total that one person might receive in a week."],
    ["Do I need a discount in every email?", "No, and leaving them out most of the time protects your prices. Advice, new products and useful dates are good reasons to write. Keep discounts for occasions with a clear explanation, such as the end of a season."],
    ["Can I email customers who bought from me but didn’t subscribe?", "You can send them emails about their order. For marketing, the answer depends on the country: some allow messages about similar products under certain conditions, while others require consent first. Check the rules or ask an adviser, and offer an easy way to opt out in every case."],
  ],
  close: [
    "This week, place an order in your own store and collect every email you receive over the following days. Compare them with the six steps above, and choose the first one that’s missing or out of date as your next task.",
    "A store’s email program grows best one careful piece at a time, and the customers you look after today are the ones most likely to return.",
  ],
  related: ["abandoned-cart-email", "email-service-for-ecommerce-stores", "how-to-build-an-email-list"],
});
