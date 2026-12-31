import { guide } from "../types.ts";

export const post = guide({
  slug: "email-image-size",
  keyword: "email image size",
  title: "Email image size: how to size pictures for email",
  description: "Find the right email image size for headers, products, logos and GIFs, with a width table, file weight targets, a resize script and HTML to copy.",
  intro: [
    "A picture that looks right on your website can cause trouble in an email. It may load slowly on a phone, turn blurry on a sharp screen, or stretch far past the edge of the message in some versions of Outlook. Nearly all of this can be prevented by choosing two numbers before you export: how wide the picture is shown, and how many pixels the file holds.",
    "This guide gives you those numbers for the common kinds of pictures, explains how to work them out for your own layout, and shows how to keep the files light. There’s a small script for resizing a whole folder, along with the HTML that makes pictures behave in different mail apps.",
  ],
  sections: [
    {
      id: "sizes-at-a-glance",
      title: "Email image sizes at a glance",
      blocks: [
        { p: "Most email designs are 600 pixels wide, because that fits comfortably in the reading pane of a desktop mail app and scales down well on a phone. The table assumes that width. “Shown at” is the space the picture takes up on screen, and “Export at” is the size of the file you save." },
        {
          table: {
            head: ["Picture", "Shown at", "Export at", "Aim for a file under"],
            rows: [
              ["Header across the full width", "600 × 300", "1200 × 600", "200 KB"],
              ["Picture inside 24-pixel margins", "552 × 310", "1104 × 620", "150 KB"],
              ["Two products side by side", "268 × 268 each", "536 × 536 each", "80 KB each"],
              ["Three products in a row", "173 × 173 each", "346 × 346 each", "50 KB each"],
              ["Logo", "150 × 50", "300 × 100", "20 KB"],
              ["Portrait beside a signature", "64 × 64", "128 × 128", "15 KB"],
              ["Social media icon", "24 × 24", "48 × 48", "5 KB"],
            ],
          },
        },
        { p: "The file weights are targets to work towards, and nothing breaks if you go slightly over. For a whole email, keeping all the pictures together under about 800 KB is a reasonable goal. Someone opening your message on a train will notice the difference between that and several megabytes." },
      ],
    },
    {
      id: "work-out-your-own",
      title: "How to work out the size for your layout",
      blocks: [
        { p: "If your design has different margins or columns, you can find the numbers with a little arithmetic. Take the width of the email, subtract the margins on both sides and the gaps between columns, and divide by the number of columns." },
        { p: "Here’s the sum for two products side by side. The email is 600 pixels wide with a 24-pixel margin on each side, which leaves 552. A gap of 16 between the columns leaves 536, and half of that is 268 for each picture. Doubling it for export gives a file that’s 536 pixels wide." },
        { p: "The doubling is there because modern phones and many laptops pack two or more screen dots into the space of one ordinary pixel. A file with only as many pixels as its space looks soft on those screens, and text inside a picture suffers most. Twice the size is a good balance. Three times the size adds a lot of weight for a difference that few people can see." },
        { p: "One layout deserves a second look. On a phone, columns often stack, so a product picture that was 268 pixels wide may grow to fill the screen at around 340. At 536 pixels it still looks fine. A picture from the row of three, exported at 346, may look a little soft when it’s stretched that far, so you could export those at 600 if your columns stack." },
      ],
    },
    {
      id: "choose-a-format",
      title: "Choose the right file format",
      blocks: [
        {
          table: {
            head: ["Format", "Best for", "What to know"],
            rows: [
              ["JPG", "Photos", "Small files at a quality setting of about 75 to 85, with no transparency"],
              ["PNG", "Logos, icons and screenshots", "Crisp edges and transparency, but heavy for photos"],
              ["GIF", "Short, simple animation", "Few colors, and the files grow quickly"],
              ["WebP", "Smaller files where support is certain", "Widely supported, though some older mail apps don’t show it"],
              ["SVG", "Web pages", "Many mail apps don’t display it, so export logos as PNG"],
            ],
          },
        },
        { p: "JPG and PNG are the safe choices, since they work everywhere. If you’re curious about support for a particular format, [Can I email](https://www.caniemail.com/) keeps a list by mail app." },
        { p: "Animation needs some extra planning. Older versions of Outlook for Windows show only the first frame of a GIF, so make sure that frame carries the message. If your animation reveals “Free shipping until Sunday” at the end, those readers would see an empty background. Starting with the finished frame solves this, and short loops with few colors keep the file manageable." },
      ],
    },
    {
      id: "resize-a-folder",
      title: "Resize a folder of pictures at once",
      blocks: [
        { p: "Any image editor can do this work, and a free website such as Squoosh is fine for a single file. If you prepare pictures every week, a script saves time. This one uses Python with Pillow, which you can install with `python -m pip install Pillow`. It reads every JPG and PNG in a folder, makes them no wider than the width you give, and leaves the originals untouched." },
        {
          name: "resize.py",
          code: `import sys
from pathlib import Path

from PIL import Image, ImageOps

source, width = Path(sys.argv[1]), int(sys.argv[2])
target = source / f"email-{width}"
target.mkdir(exist_ok=True)

for file in sorted(source.iterdir()):
    if file.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
        continue
    with Image.open(file) as original:
        picture = ImageOps.exif_transpose(original)  # keep phone photos upright
        if picture.mode == "P":
            picture = picture.convert("RGBA")  # smoother edges on simple PNGs
        if picture.width > width:
            height = round(picture.height * width / picture.width)
            picture = picture.resize((width, height), Image.Resampling.LANCZOS)
        saved = target / file.name
        if file.suffix.lower() == ".png":
            picture.save(saved, optimize=True)
        else:
            picture.convert("RGB").save(saved, quality=80, optimize=True, progressive=True)
    print(f"{file.name}: {picture.width} x {picture.height}, {saved.stat().st_size // 1024} KB")`,
        },
        { p: "Run it with the folder and the export width, for example `python resize.py photos 1200`. The new files appear in `photos/email-1200`, and the script prints the size of each one so you can spot any that are still heavy. It never enlarges a small picture, because that would add weight without adding detail." },
        { p: "If a photo remains too large, try a quality of 70 in place of 80 and compare the two side by side. A PNG that’s still heavy is often a photo in the wrong format, and saving it as JPG can shrink it a great deal." },
      ],
    },
    {
      id: "html-for-images",
      title: "The HTML that keeps pictures in place",
      blocks: [
        { p: "If you use a visual editor, it writes this part for you. When you write your own HTML, the point to remember is that some versions of Outlook for Windows ignore widths set in CSS. They read the `width` attribute, and without it they show the file at its full export size. The code below handles both kinds of mail app:" },
        {
          name: "A full-width header picture",
          code: `<a href="https://example.com/spring">
  <img src="https://example.com/email/spring-header.jpg"
       width="600"
       alt="New spring teas, from $9 a tin"
       style="display:block; width:100%; max-width:600px; height:auto; border:0;">
</a>`,
        },
        {
          list: [
            "**The width is the size on screen.** Write 600 in the `width` attribute, even though the file holds 1200 pixels.",
            "**The style lets it shrink.** On a phone, the picture fills the space available, and `height:auto` keeps its proportions.",
            "**The block setting removes a gap.** Without `display:block`, some mail apps leave a thin line of space under each picture.",
            "**The address is complete.** Pictures in email need a full address that starts with `https://`, on a server that anyone can reach. Keep the files there for good, since people open old emails months later.",
          ],
        },
        { p: "You may come across advice to place pictures directly inside the HTML as text, known as base64. It’s better avoided. Several mail apps don’t show them, and the text counts towards the size of the message. Gmail cuts off emails at around 102 KB of HTML, and one small photo stored this way can use all of that. Linked pictures don’t count towards it." },
      ],
    },
    {
      id: "without-pictures",
      title: "Plan for readers who don’t see the picture",
      blocks: [
        { p: "Some mail apps wait for permission before they load pictures, and some people listen to their email with a screen reader. Both groups depend on the **alt text**, which is the short description you write in the `alt` attribute. A good one says what the picture tells the reader." },
        {
          table: {
            head: ["Picture", "Alt text that helps", "Alt text to avoid"],
            rows: [
              ["A sale banner with words in it", "“Spring sale: 20% off all teapots until May 4”", "“banner-final-2.jpg”"],
              ["A product photo", "“Blue ceramic teapot with a bamboo handle”", "“Product”"],
              ["A logo", "“Juniper Tea”", "“Company logo image”"],
              ["A decorative line or pattern", "Leave it empty with `alt=\"\"`", "“Decorative line”"],
            ],
          },
        },
        { p: "Try to keep important words out of pictures altogether. Dates, prices and buttons are safer as real text, because text stays readable at every size and can be copied or translated. An email made of one large picture is empty for anyone whose mail app doesn’t load it." },
        { p: "Dark mode is worth a check too. A black logo on a transparent background can disappear when the mail app turns the background dark. Adding a thin light outline to the logo, or saving it with a solid background, keeps it visible in both." },
      ],
    },
    {
      id: "fix-common-problems",
      title: "How to fix common picture problems",
      blocks: [
        {
          list: [
            "**It looks blurry on a phone.** Check the pixel width of the file. If it’s the same as the size on screen, export it again at double.",
            "**It’s enormous in Outlook.** Add the `width` attribute with the size you want on screen.",
            "**It’s squashed or stretched.** A fixed height is usually fighting with a flexible width. Use `height:auto` in the style, and make sure every picture in a row was cropped to the same shape.",
            "**It doesn’t appear at all.** Open its address in a private browser window. If you’re asked to sign in or see an error, your readers can’t load it either.",
            "**The colors look different.** Some photos use a wide color range made for print or for particular cameras. Export them as sRGB, which is the standard for screens.",
          ],
        },
        { p: "After any change, send a test to yourself and open it on a phone and on a computer. A real mail app shows you things that a preview on the page can miss, and our list of [email preview tools](/blog/email-preview-tools) can help if you need to check many of them." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Working with pictures in AgentSendly",
      blocks: [
        { p: "In AgentSendly’s [email editor](/features/email-editor), pictures are blocks that you drag into the design, and you can place them in columns with text and buttons. You can check the result on desktop, on a phone and in dark mode before you send yourself a test. Your logo can be saved in a brand kit, so each new email begins with the right one." },
        { p: "If your app sends finished HTML, the message goes out exactly as you wrote it, so the advice above on widths and alt text applies in full. When you send over SMTP, link to your pictures, since messages with embedded ones are refused." },
      ],
    },
  ],
  faq: [
    ["What is the best size for an email header image?", "Export it at 1200 pixels wide and show it at 600. The height is up to you, but around 600 pixels in the file, or 300 on screen, leaves room for the first lines of text to be seen without scrolling. Try to keep the file under 200 KB."],
    ["What is the maximum image size for email?", "There’s no single limit for linked pictures, because they’re loaded from your server when the email is opened. The practical limit is your reader’s patience and their connection. Attached pictures are different, since they count towards the size limits of the mail service on each side."],
    ["Does image size affect whether an email goes to spam?", "Large linked files mostly affect loading time. What can count against you is an email with almost no text, since spammers have long used pictures to hide their words. Your domain records and how readers respond carry much more weight than either."],
    ["Should I use one large image for the whole email?", "It’s better to combine text and pictures. A single image can’t adapt to a phone, it’s hard to read for people who use a screen reader, and it shows nothing until it loads. If a designer gives you a finished picture, rebuild the headline, the body and the button as text around the main photo."],
  ],
  close: [
    "A good place to begin is your next newsletter. Check the header picture first, since it’s usually the heaviest, and export it at 1200 pixels wide with a quality of about 80. Then add the width and the alt text, and you’ll have covered the three things that make the biggest difference.",
    "Once these sizes are part of your template, you can stop thinking about them and give your attention to choosing pictures your readers will enjoy.",
  ],
  related: ["how-to-create-an-html-email", "email-preview-tools", "drag-and-drop-email-editor"],
});
