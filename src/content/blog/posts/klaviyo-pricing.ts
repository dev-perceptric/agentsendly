import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "klaviyo-pricing",
  keyword: "klaviyo pricing",
  title: "Klaviyo pricing in 2027: plans, limits and cheaper options",
  description: "Klaviyo’s prices from 500 to 100,000 profiles, what counts as active, how overages and texts are billed, and three store examples with the sums.",
  category: "Pricing",
  intro: [
    "Every order your store takes can make Klaviyo a little more expensive. A new customer becomes an active profile whether or not they asked for your newsletter, and enough of them will move you to the next plan.",
    "That’s a reasonable way to price a tool that earns more as you grow, provided you can see it coming. Klaviyo’s prices are public, which helps, but the parts that decide your real bill are spread over a pricing page and several help articles.",
    "Here they are together: the cost at each size, what’s included, how going over works, and three sample stores with the arithmetic shown. If the sums don’t suit you, four cheaper options are reviewed on what they’d charge for the same shoppers.",
  ],
  before: [
    {
      id: "cost-by-profiles",
      title: "What Klaviyo costs by number of profiles",
      blocks: [
        { p: "Most stores choose between two plans. **Email** starts at $20 a month and **Marketing** at $25, both for 500 active profiles. Billing is month to month in US dollars, with no yearly option on these plans." },
        {
          table: {
            head: ["Active profiles", "Emails a month", "Email plan", "Marketing plan"],
            rows: [
              ["250", "500", "Free", "Not applicable"],
              ["500", "5,000", "$20", "$25"],
              ["1,000", "10,000", "$30", "$40"],
              ["2,500", "25,000", "$60", "$80"],
              ["5,000", "50,000", "$100", "$130"],
              ["10,000", "100,000", "$150", "$195"],
              ["25,000", "250,000", "$400", "$505"],
              ["50,000", "500,000", "$720", "$885"],
              ["100,000", "1,000,000", "$1,380", "$1,610"],
            ],
          },
        },
        { p: "The cost per profile falls until about 10,000, then stops falling. You pay 4 cents a profile at 500, 2 cents at 5,000 and 1.5 cents at 10,000. At 25,000 it’s 1.6 cents, and it stays near 1.4 from there. In other words, going from 10,000 to 25,000 adds $250 a month, so that’s the stretch to plan for." },
        { p: "Above 150,000 profiles, or if you run several brands, the Custom plan needs a talk with sales. New customers may see an offer of the first month of Marketing for $1, up to 5,000 profiles." },
      ],
    },
    {
      id: "what-you-get",
      title: "What each plan includes",
      blocks: [
        {
          list: [
            "**Free** gives you 250 profiles, 500 emails and $5 of texts a month, with Klaviyo’s logo in the footer. Email support lasts 60 days. It’s for connecting your store and learning, and a shop with real traffic will outgrow it in weeks.",
            "**Email** is what most stores need. The logo goes, support by email and chat is included, and small allowances come with it: $5 of texts, $10 of the Composer AI tool, reviews for 50 orders and 10 helpdesk tickets a month.",
            "**Marketing** has the same email limits. It adds social marketing and Customer Hub for all your profiles and removes the order limit on reviews. At 5,000 profiles that’s $30 a month more, so choose it if you’d otherwise pay for a reviews app.",
            "**Custom** adds data warehouse sync and yearly billing, among other things for large companies.",
          ],
        },
        { p: "If you only want campaigns and flows, take Email. You can move up later, and upgrades are charged only for the rest of the cycle." },
      ],
    },
    {
      id: "limits-and-extras",
      title: "The rules that change your bill",
      blocks: [
        {
          list: [
            "**“Active” means reachable.** Any profile with an email address that isn’t suppressed counts, even if that person bought once in 2023 and never opened anything.",
            "**Growing is automatic.** When you pass your profile limit, sending continues and you’re moved to a bigger plan at the next cycle.",
            "**Shrinking is up to you.** The plan stays high after a clean-up unless you lower it, or switch on auto-downgrade, which needs flexible sending.",
            "**You pick what happens at the email limit.** Flexible overages add emails at about your current rate. Automatic upgrade moves you to a bigger plan and leaves you there. The third choice stops sending.",
            "**Bounced emails use up your allowance.** Another good reason to keep the list clean.",
            "**Add-ons are monthly too.** Personalization starts at $100 and Customer Agent at $50. Helpdesk is extra, and texts are paid by the message, about $11 for 1,000 US toll-free texts.",
            "**Downgrades aren’t refunded.** They begin with the next cycle, so make the change before it renews.",
          ],
        },
      ],
    },
  ],
  listTitle: "Four cheaper or simpler options than Klaviyo",
  listIntro: "These are judged on cost first, with the same store in mind. Prices were checked in December 2026 and are month to month.",
  items: [
    {
      tool: "omnisend",
      best: "The nearest like-for-like saving",
      like: "At 10,000 contacts, its $150 plan allows six times the emails",
      body: [
        "Omnisend is built for the same stores and charges in nearly the same way, so the comparison is simple. You keep store automations, segments, popups and texts, and the bill comes down a little.",
        "Standard is $20 at 1,000 contacts against Klaviyo’s $30, $44 at 2,500 against $60, $81 at 5,000 against $100 and $132 at 10,000 against $150. That’s between $10 and $19 a month. It also includes 12 emails per contact where Klaviyo gives ten.",
        "The bigger win is for stores that send a lot. Pro is $90 at 5,000 contacts and $150 at 10,000, with a fair use limit of 60 emails per contact. A store sending 200,000 emails a month to 10,000 people would pay $150 there. On Klaviyo it would need twice its allowance, and at the same rate per email that would come to roughly $300.",
        "Two costs don’t improve. Shoppers who never opted in are counted by both. And texts require Pro plus a message subscription, while Klaviyo lets you send a few from any plan. Omnisend does lower your tier by itself when your list shrinks.",
      ],
      features: [
        ["Store automations for 250 contacts", "Free"],
        ["Support at any hour", "Free"],
        ["12 emails per contact and custom workflows", "Standard, $16 a month"],
        ["Unlimited emails under a fair use limit", "Pro, $59 a month"],
        ["Texts, from $0.007 each", "Pro, $59 a month"],
      ],
      good: ["A bit cheaper at every size on Standard", "Heavy senders save the most", "Mid-month increases need your approval"],
      improve: ["The saving is under $20 a month for many stores", "Texts call for the larger plan", "Standard stops campaigns at its limit"],
      pick: "you send more than ten emails a month to each contact, or you want automatic downgrades.",
      skip: "you’re hoping to cut the bill in half. Shopify Messaging or Brevo has a better chance of that.",
      wrap: "A modest saving for a light sender and a big one for a busy sender, with very little to give up.",
    },
    {
      tool: "brevo",
      best: "Stores with many old customers and few campaigns",
      like: "50,000 emails cost $56, whoever they go to",
      body: [
        "Brevo prices emails and mostly ignores how many people you store. For a shop with a long tail of one-time buyers, that takes away the main reason a Klaviyo bill grows.",
        "Say you have 10,000 profiles and send each four or five emails a month. Klaviyo charges $150. Brevo’s 50,000 tier is $97 on Standard, which has the automation a store needs, or $56 on Starter without it. At 25,000 profiles with two emails each, Klaviyo is $400 and Brevo is still $97.",
        "Send often and it evens out. 10,000 profiles at ten emails each is 100,000 emails, or $139 on Standard, only $11 under Klaviyo. Order emails use the same allowance, and there’s no approval step for them, so add those to your count.",
        "What the lower price leaves out is store intelligence. Reports by product, predictions and reviews are Klaviyo’s ground. If your flows depend on them, a cheaper bill could cost you sales. If you run a cart reminder and a monthly campaign, it won’t.",
      ],
      features: [
        ["300 emails a day, order emails included", "Free"],
        ["Segments and forms", "Starter, $9 a month"],
        ["Automation and A/B tests", "Standard, $18 a month"],
        ["500,000 contacts", "Tiers above 15,000 emails"],
        ["AI segments and phone support", "Professional, $499 a month"],
      ],
      good: ["New customers don’t raise the price by themselves", "Campaigns and order emails share one bill", "Unused credit packs don’t expire"],
      improve: ["Tiers up to 15,000 emails cap your contacts", "Weaker store data and reports", "Starter has no automation for cart emails"],
      pick: "you have at least twice as many past customers as engaged subscribers, and you write to them a few times a month.",
      skip: "you earn a lot from finely tuned flows. The saving wouldn’t cover what you’d lose.",
      wrap: "The larger and quieter your customer list, the better it compares.",
    },
    {
      tool: "mailchimp",
      best: "Stores with over 10,000 contacts and an audience beyond shoppers",
      like: "Similar money, with more than store email in the box",
      body: [
        "Mailchimp usually isn’t a way to save, and it’s useful to see why. Its Standard plan, the one with branching flows, is $45 at 1,000 contacts against Klaviyo’s $30, and exactly level at $60 for 2,500 and $100 for 5,000.",
        "The order changes at 10,000, where Standard is $135 against $150, and new plans at that size get 15% off for a year, so $114.75. At 50,000 it’s $450 against $720, a difference of $270 a month. Larger lists with simple needs could save a good deal.",
        "Essentials is cheaper still, at $75 for 5,000 and $110 for 10,000, with flows of up to 4 steps. A shop that sends campaigns and one short cart reminder could manage with that.",
        "Be careful with the count. Klaviyo stops charging once you suppress someone. Mailchimp charges for unsubscribed people until you archive them, on top of shoppers who never signed up. The same store can show more billable contacts there, and that can eat the difference.",
      ],
      features: [
        ["250 contacts, no automation", "Free"],
        ["Short flows and 24/7 support", "Essentials, $13 a month"],
        ["Branching flows, 12 emails per contact", "Standard, $20 a month"],
        ["Predictive segments", "Standard, $20 a month"],
        ["Phone support", "Premium, $350 a month"],
      ],
      good: ["Much cheaper than Klaviyo at 50,000 contacts", "Ads, landing pages and forms for more than the store", "Chat support day and night"],
      improve: ["Dearer than Klaviyo for the smallest stores", "Archiving is a chore you can’t skip", "It uses store data less deeply"],
      pick: "you have a large list, simple automations and an audience that goes beyond shoppers.",
      skip: "you have under 5,000 contacts. You’d pay the same or more for weaker store tools.",
      wrap: "Look at it from 10,000 contacts up, and pass it by below that if price is your reason.",
    },
    {
      tool: "shopifyemail",
      best: "Shopify stores that want the smallest possible bill",
      like: "Profiles are free, and so are the first 10,000 emails",
      body: [
        "Shopify Messaging, formerly Shopify Email, is included with Basic, Grow, Advanced and Plus store plans. You pay for emails after the first 10,000 each month, at $1 per 1,000, and there’s no fee for contacts of any kind.",
        "The comparison is almost unfair. 5,000 customers with four emails each means 20,000 emails, so $10 a month against $100. For 10,000 customers it’s $30 against $150. Even using Klaviyo’s full 100,000 emails at that size, you’d pay $90. Abandoned checkout emails never count.",
        "That could save a small store over $1,000 a year, which might be better spent on photography or stock. Automations for welcome, win-back and upsell are included, along with custom workflows and segments.",
        "The price reflects a simpler product. Reports show opens and sales, no A/B testing was found, and there’s no reviews tool or customer database to grow into. The spending setting sends an alert and no hard cap is described, so check the estimate before you send to everyone.",
      ],
      features: [
        ["10,000 emails a month", "Any Shopify plan"],
        ["Abandoned checkout emails", "Free without limit"],
        ["Automations and custom workflows", "Any Shopify plan"],
        ["More emails", "$1 per 1,000"],
        ["Emails after 300,000 a month", "$0.65 per 1,000"],
      ],
      good: ["Up to 90% cheaper in the examples here", "One-time buyers cost nothing until you write to them", "It’s on the bill you already get"],
      improve: ["Only for Shopify stores", "Light reports and no tests found", "A spending alert, with no firm cap described"],
      pick: "you’re on Shopify and your Klaviyo account is a weekly campaign and three standard flows.",
      skip: "you use WooCommerce, or you rely on detailed segments and testing. Omnisend is the better saving for you.",
      wrap: "Run it beside Klaviyo for one campaign and compare the sales. The answer may save you a lot.",
    },
  ],
  afterList: [
    {
      id: "three-stores",
      title: "Three stores, worked out",
      blocks: [
        { p: "**1. A new candle shop.** It has 550 newsletter subscribers and 430 buyers who didn’t sign up, so 550 + 430 = 980 profiles. That fits the 1,000 tier at $30 a month on Email, or $360 a year. It sends eight emails a month to each: 980 x 8 = 7,840, inside the 10,000 allowance. If only subscribers counted, the shop would be far closer to the $20 tier than to its limit now." },
        { p: "**2. A clothing brand with a busy month.** It has 5,000 profiles on Email at $100, with 50,000 emails included. In November it sends 55,000. With flexible overages, the extra 5,000 are charged at its current rate: $100 / 50,000 = $0.002 each, so $10. It also sends 2,000 US toll-free texts at about $11 per 1,000, which is $22, less the $5 allowance. The month comes to about $100 + $10 + $17 = $127." },
        { p: "**3. A home goods store with extras.** It has 10,000 profiles on Marketing at $195. It adds Personalization from $100 and Customer Agent from $50. The total is at least $195 + $100 + $50 = $345 a month, or $4,140 a year. The same store on the Email plan with no add-ons would pay $150 a month, or $1,800." },
        { p: "In the second example, choosing automatic upgrade could have cost more, because the brand would have stayed on the larger plan in December. In the third, more than half of the bill is made up of things the owner can switch off." },
      ],
    },
    {
      id: "pay-less",
      title: "How to pay less without leaving",
      blocks: [
        {
          steps: [
            "**Find the silent profiles.** Build a segment of people who haven’t opened, clicked, visited or ordered in 180 days, or 365 if you sell things people buy once a year.",
            "**Say goodbye nicely.** Send two short emails a week apart, asking whether they’d like to stay. Keep anyone who clicks.",
            "**Suppress the rest.** They stop counting, and you keep their order history.",
            "**Lower your plan.** Klaviyo won’t always do it for you. Change it before the next cycle, or turn on auto-downgrade with flexible sending.",
            "**Choose flexible overages before the holidays.** One busy month then costs a few dollars and doesn’t become a permanent upgrade.",
            "**Review add-ons every quarter.** Look at what each one brought in, and pause those you can’t explain.",
          ],
        },
        { p: "Here’s what the clean-up can be worth. If a store with 10,000 profiles can suppress half of them, Email drops from $150 to $100 a month. That’s $600 a year for an afternoon’s work, and fewer unopened emails usually helps the rest reach the inbox." },
      ],
    },
    {
      id: "is-it-worth-it",
      title: "Is Klaviyo worth it?",
      blocks: [
        { p: "Work it out with profit, and leave revenue aside. Suppose Klaviyo costs $100 a month and your margin is 40%. You’d need $250 of extra sales a month to break even. “Extra” is the important word, since some of the people who clicked a cart email would have come back anyway." },
        {
          list: [
            "**It’s usually worth it** when you have steady traffic, several flows running and someone who improves them. The deeper data then pays its way.",
            "**It’s often too much** when you send one campaign a week to everyone. Most of what you’re paying for sits unused.",
            "**It’s the wrong tool** for password resets and app email. Each template needs approval, and there’s no SMTP. The guide to an [email service for ecommerce stores](/blog/email-service-for-ecommerce-stores) covers that side.",
          ],
        },
        { p: "If you decide to compare further, the list of [Klaviyo alternatives](/blog/klaviyo-alternatives) reviews nine tools for stores of different sizes." },
      ],
    },
  ],
  faq: [
    ["How much does Klaviyo cost per month?", "The Email plan is $20 for 500 active profiles, $30 for 1,000, $100 for 5,000 and $150 for 10,000. Marketing costs a little more at each size, starting at $25. Texts and add-ons are extra."],
    ["Is Klaviyo free for small stores?", "There’s a free plan with 250 active profiles, 500 emails and $5 of texts a month. If you pass 250 profiles, no emails go out until you’re under the limit again or you upgrade."],
    ["What is an active profile in Klaviyo?", "Anyone with an email address in your account who isn’t suppressed. It doesn’t mean they’re engaged or subscribed. People with only a phone number don’t count."],
    ["Does Klaviyo offer a discount for paying yearly?", "Not on the plans you can buy online, which are monthly only. Yearly billing is possible on Custom, for stores with over 150,000 profiles or several brands."],
    ["How much are Klaviyo SMS messages?", "They’re billed by the message, and rates depend on the country and type of number. 1,000 US toll-free texts cost about $11. The Free and Email plans each include $5 a month to start with."],
    ["Will Klaviyo charge me automatically if I go over?", "For profiles, yes: you’re moved to a larger plan at the next cycle. For emails, it depends on your setting. You can allow extra emails, upgrade automatically or stop sending at the limit."],
  ],
  close: [
    "Take five minutes today to check two settings in your account: what happens at the email limit, and whether auto-downgrade is on. They cost nothing to change, and they decide whether one good month makes the following ones more expensive.",
    "After that, clean the list, look at the new number and see how you feel about it. A fair price is one you understand and get something back for, and now you have what you need to judge that for your own store.",
  ],
};
