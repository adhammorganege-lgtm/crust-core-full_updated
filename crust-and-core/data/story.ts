/**
 * The story, chapter by chapter. Edit the text here.
 * Photos: drop two images per chapter into public/images/story/ named  1-a.jpg  1-b.jpg  2-a.jpg ... 5-b.jpg
 * (jpg, jpeg, png, webp or avif). `hint` is the brief for the photo (shown only while developing); `alt` is the text read by screen readers.
 */
export type Para = { text: string; kind?: "lead" | "quote" | "accent" | "closing" };
export type Chapter = { n: number; title: string; paras: Para[]; photos: [{ alt: string; hint: string }, { alt: string; hint: string }] };

export const CHAPTERS: Chapter[] = [
  { n: 1, title: "A Jar of Jam", paras: [
    { text: "Before there was a brand, there was my grandfather. He loved making sweets simply for the joy of it, and his jam was something special. My father watched him and learned. Without knowing it, he had picked up something that would stay with him for life." }],
    photos: [{ alt: "A jar of homemade jam on a wooden table with a spoon beside it, in window light", hint: "برطمان مربى بيتي على ترابيزة خشب، وجنبه معلقة، في نور شباك." },
             { alt: "An old photo of our grandfather, or hands stirring a pot of jam", hint: "صورة قديمة لجدك، ولو مفيش، إيدين بتقلب حلة مربى." }] },
  { n: 2, title: "The Quiet Craft", paras: [
    { text: "Dad never had to bake. For more than 25 years, he simply chose to. Konafa, basbousa, cakes, and then brownies. He tested, adjusted and started again, until he had a recipe that was truly his." },
    { text: "Yet one dream stayed on the shelf: a business of his own. Every time he got close, the same question pulled him back." },
    { text: "What if it goes wrong?", kind: "accent" }],
    photos: [{ alt: "Close-up of Dad's hands pouring batter into the baking tray", hint: "إيدين والدك وهو بيصب العجينة في الصينية، لقطة قريبة." },
             { alt: "Dad standing in front of the oven, waiting for the tray, seen from the side", hint: "والدك واقف قدام الفرن مستني الصينية، ووشه جانبي." }] },
  { n: 3, title: "The Search", paras: [
    { text: "We went looking for the brownie we had in mind: a thin, crackly top, a rich middle, and a bite that still feels like a brownie, not a slice of fudge cake. We enjoyed some of what we tried, but none was quite it." },
    { text: "The one we were looking for had been at home all along.", kind: "accent" }],
    photos: [{ alt: "Three plates with brownie pieces, no logos or shop names", hint: "3 أطباق فيها قطع براونيز من غير أي لوجو أو اسم محل." },
             { alt: "A brownie being broken by hand to show the centre", hint: "قطعة والدك وهي بتتقسم بالإيد ويبان القلب من جوه." }] },
  { n: 4, title: "The Family Table", paras: [
    { text: "“Dad, what if this is the business?”", kind: "quote" },
    { text: "This time he wouldn’t face it alone. He took charge of the recipe. I took the website, the research and the story. My brother picked up the camera." },
    { text: "Then we set ourselves a harder test. A flavoured brownie couldn’t be a chocolate brownie wearing a sauce. The flavour had to live inside it. So we went back to the recipe." }],
    photos: [{ alt: "The family around a table with tasting pieces and notes", hint: "العيلة حوالين ترابيزة، قدامكم قطع للتذوق وورق ملاحظات." },
             { alt: "Behind the scenes: laptop, camera and a tray of brownies in one frame", hint: "كواليس: اللابتوب والكاميرا وصينية البراونيز في كادر واحد." }] },
  { n: 5, title: "Crust & Core", paras: [
    { text: "A crisp crust on the outside. A core full of character inside.", kind: "lead" },
    { text: "Crust & Core is our family’s brownie, made in six flavours: Original, Pistachio, Coffee, Lotus, Caramel, and Cookies & Cream. The Original is Dad’s signature. The other five carry their flavour all the way to the centre." },
    { text: "It started with a jar of my grandfather’s jam. This box is what our family did next." },
    { text: "Crunch outside. Chaos inside.", kind: "closing" }],
    photos: [{ alt: "The box open from above, showing all six flavours", hint: "البوكس مفتوح من فوق بالست نكهات." },
             { alt: "Six pieces cut in half in a single row, showing the centre of each", hint: "الست قطع مقسومين من النص في صف واحد ويبان قلب كل واحدة." }] },
];
