import { language } from '../i18n'

/** The fictional samples in Bangla, keyed by their English text. */
export const sampleBn: Record<string, string> = {
  // Stages
  'Read the content': 'বিষয়বস্তু পড়া',
  'Separating speech, on-screen text and frames.': 'কথা, পর্দার লেখা ও দৃশ্য আলাদা করা হচ্ছে।',
  'Turning speech into text.': 'কথাকে লেখায় রূপ দেওয়া হচ্ছে।',
  'Reading the image and any text in it.': 'ছবি ও তার ভেতরের লেখা পড়া হচ্ছে।',
  'Reading the text of the document.': 'ফাইলের লেখা পড়া হচ্ছে।',
  'Opening the page and reading its text.': 'পাতাটি খুলে লেখা পড়া হচ্ছে।',
  'Preparing the text you entered.': 'আপনার দেওয়া লেখা প্রস্তুত করা হচ্ছে।',
  'Identify the claim': 'দাবিটি চিহ্নিত করা',
  'Finding the statement that can be checked.': 'যাচাই করা যায় এমন কথাটি খোঁজা হচ্ছে।',
  'Compare sources': 'সূত্র মিলিয়ে দেখা',
  'Looking at official pages and dated news coverage.': 'সরকারি পাতা ও তারিখসহ খবর দেখা হচ্ছে।',
  'Check the media': 'ফাইলটি যাচাই করা',
  'Looking for signs of editing or AI generation.': 'সম্পাদনা বা এআই দিয়ে তৈরির লক্ষণ খোঁজা হচ্ছে।',
  'Prepare the report': 'প্রতিবেদন তৈরি করা',
  'Writing up the findings with their sources.': 'সূত্রসহ ফলাফল লেখা হচ্ছে।',

  // Shared by several samples
  'City Transit': 'সিটি ট্রানজিট',
  'Metro Gazette': 'মেট্রো গেজেট',
  'AI generation': 'এআই দিয়ে তৈরি',
  Edits: 'সম্পাদনা',
  'Edits or splices': 'সম্পাদনা বা জোড়া',
  'Content Credentials': 'কনটেন্ট ক্রেডেনশিয়াল',
  'No strong signs': 'জোরালো লক্ষণ নেই',
  'None attached, which is common and proves nothing': 'যুক্ত নেই। এটি সাধারণ ব্যাপার, এতে কিছু প্রমাণ হয় না',

  // Tram
  'Video with an old announcement': 'পুরোনো ঘোষণার ভিডিও',
  'Orange wooden tram on a sunny street': 'রোদেলা রাস্তায় কমলা রঙের কাঠের ট্রাম',
  'Tram rides are free starting this Friday.': 'এই শুক্রবার থেকে ট্রামে চড়া ফ্রি।',
  'Free tram rides start this Friday': 'এই শুক্রবার থেকে ট্রামে চড়া ফ্রি',
  'It was one day, in June 2024': 'সেটি ছিল ২০২৪ সালের জুনে, মাত্র এক দিন',
  'The offer was real, but it lasted one day in 2024. Nothing we found supports free rides this Friday.':
    'সুযোগটি সত্যিই ছিল, তবে ২০২৪ সালে মাত্র এক দিনের জন্য। এই শুক্রবার ফ্রি চড়ার পক্ষে কোনো প্রমাণ পাইনি।',
  'City Transit ran free trams for one day in June 2024 to mark the network’s centenary.':
    'শতবর্ষ উপলক্ষে সিটি ট্রানজিট ২০২৪ সালের জুনে এক দিন ট্রাম ফ্রি চালিয়েছিল।',
  'Its current fare page lists standard fares for this Friday.': 'তাদের বর্তমান ভাড়ার পাতায় এই শুক্রবার সাধারণ ভাড়াই দেওয়া আছে।',
  'The clip was posted again without its original date.': 'মূল তারিখ বাদ দিয়ে ভিডিওটি আবার পোস্ট করা হয়েছে।',
  'City Transit offered free tram rides.': 'সিটি ট্রানজিট ফ্রি ট্রামের সুযোগ দিয়েছিল।',
  'True for a single day in June 2024.': '২০২৪ সালের জুনে মাত্র এক দিনের জন্য সত্য।',
  'Rides are free starting this Friday.': 'এই শুক্রবার থেকে চড়া ফ্রি।',
  'The current fare page lists standard fares.': 'বর্তমান ভাড়ার পাতায় সাধারণ ভাড়া দেওয়া আছে।',
  'The clip is heavily compressed, so we can’t say whether it was edited. This doesn’t change the finding about the claim.':
    'ভিডিওটি অনেক সংকুচিত, তাই সম্পাদিত কি না বলা যাচ্ছে না। এতে দাবির ফলাফল বদলায় না।',
  'No clear result at this quality': 'এই মানের ভিডিওতে স্পষ্ট ফল মেলেনি',
  'Too compressed to assess': 'বেশি সংকুচিত, তাই বোঝা যায়নি',
  'Current tram fares': 'ট্রামের বর্তমান ভাড়া',
  'Lists standard fares for every day this week, including Friday.': 'শুক্রবারসহ এই সপ্তাহের প্রতিদিনের সাধারণ ভাড়া দেওয়া আছে।',
  'Free tram day for the centenary': 'শতবর্ষে এক দিনের ফ্রি ট্রাম',
  'Reports the original one-day offer, using the same footage.': 'একই ভিডিওসহ এক দিনের মূল সুযোগটির খবর।',
  'Original centenary post': 'শতবর্ষের মূল পোস্ট',
  'City Transit social account': 'সিটি ট্রানজিটের সামাজিক মাধ্যম',
  'The post the clip was taken from. It has since been removed.': 'ভিডিওটি এই পোস্ট থেকে নেওয়া। পোস্টটি পরে সরানো হয়েছে।',
  'Extracted the speech and on-screen text from the clip.': 'ভিডিওর কথা ও পর্দার লেখা বের করা হয়েছে।',
  'Identified one checkable claim about fares and one about timing.': 'ভাড়া নিয়ে একটি ও সময় নিয়ে একটি যাচাইযোগ্য দাবি পাওয়া গেছে।',
  'Compared the claim with the operator’s fare page and dated news coverage.': 'পরিচালকের ভাড়ার পাতা ও তারিখসহ খবরের সঙ্গে মেলানো হয়েছে।',
  'Looked for signs of AI generation and editing.': 'এআই ও সম্পাদনার লক্ষণ খোঁজা হয়েছে।',
  'The original post is no longer online, so we relied on coverage of it.': 'মূল পোস্টটি আর অনলাইনে নেই, তাই সেটির খবরের ওপর নির্ভর করেছি।',
  'Compression limits what the media check can show.': 'ভিডিও সংকুচিত হওয়ায় ফাইল যাচাইয়ে সব ধরা পড়ে না।',

  // Eclipse
  'Article link': 'খবরের লিংক',
  'Full moon in a teal sky': 'সবুজাভ নীল আকাশে পূর্ণিমার চাঁদ',
  'A lunar eclipse is visible this weekend': 'এই সপ্তাহান্তে চন্দ্রগ্রহণ দেখা যাবে',
  'True, two observatories agree': 'সত্য, দুটি মানমন্দির একমত',
  'Two independent observatories list the eclipse for this weekend, and the times in the article match.':
    'দুটি আলাদা মানমন্দিরের তালিকায় এই সপ্তাহান্তের গ্রহণটি আছে, আর খবরে দেওয়া সময়ও মিলে গেছে।',
  'The eclipse peaks late on Saturday night and can be seen without equipment.': 'শনিবার গভীর রাতে গ্রহণটি চূড়ায় পৌঁছাবে এবং খালি চোখেই দেখা যাবে।',
  'Cloud cover will decide how much is visible from the coast.': 'উপকূল থেকে কতটা দেখা যাবে, তা মেঘের ওপর নির্ভর করবে।',
  'Sky calendar: December': 'আকাশপঞ্জি: ডিসেম্বর',
  'Northfield Observatory': 'নর্থফিল্ড মানমন্দির',
  'Lists the eclipse with the same start and peak times.': 'গ্রহণ শুরু ও চূড়ার একই সময় দেওয়া আছে।',
  'How to watch the weekend eclipse': 'সপ্তাহান্তের গ্রহণ যেভাবে দেখবেন',
  'Harbor Astronomy Society': 'হারবার জ্যোতির্বিজ্ঞান সমিতি',
  'Confirms the date separately and adds local viewing advice.': 'আলাদাভাবে তারিখটি নিশ্চিত করে এবং কোথা থেকে দেখবেন তা জানায়।',
  'Read the article and extracted its main claim.': 'খবরটি পড়ে মূল দাবি বের করা হয়েছে।',
  'Compared the date and times with two observatories.': 'তারিখ ও সময় দুটি মানমন্দিরের সঙ্গে মেলানো হয়েছে।',
  'Weather forecasts can change, so local visibility isn’t guaranteed.': 'আবহাওয়া বদলাতে পারে, তাই সব জায়গা থেকে দেখা যাবেই এমন নয়।',

  // Waterfall
  'Photo with a false caption': 'মিথ্যা বর্ণনার ছবি',
  'Waterfall running down a green hillside': 'সবুজ পাহাড়ের গা বেয়ে নামা ঝরনা',
  'This waterfall flows uphill.': 'এই ঝরনার পানি ওপরের দিকে ওঠে।',
  'This waterfall flows uphill': 'এই ঝরনার পানি ওপরের দিকে ওঠে',
  'It’s wind lifting the spray': 'আসলে বাতাস পানির ছিটা ওপরে তোলে',
  'The water falls normally. Strong wind sometimes blows spray back over the cliff, which can look like it is rising.':
    'পানি স্বাভাবিকভাবেই নিচে পড়ে। কখনো জোরালো বাতাস ছিটা উড়িয়ে পাহাড়ের ওপরে নেয়, তখন মনে হয় পানি ওপরে উঠছে।',
  'Rangers describe a wind effect that lifts spray on stormy days.': 'বনরক্ষীরা জানান, ঝড়ের দিনে বাতাস পানির ছিটা ওপরে তোলে।',
  'The river itself always runs down the cliff.': 'নদীর পানি সব সময় পাহাড় বেয়ে নিচেই নামে।',
  'We found no strong signs of AI generation or editing. That isn’t proof the photo is authentic, and the caption is still false.':
    'এআই বা সম্পাদনার জোরালো লক্ষণ পাইনি। এতে ছবিটি আসল প্রমাণিত হয় না, আর বর্ণনাটি তবু মিথ্যা।',
  'Why the falls seem to rise in a storm': 'ঝড়ে ঝরনা কেন ওপরে উঠছে মনে হয়',
  'Greenridge Park Service': 'গ্রিনরিজ পার্ক সেবা',
  'Explains the wind effect and says the river never reverses.': 'বাতাসের প্রভাব ব্যাখ্যা করে এবং জানায় নদী কখনো উল্টো দিকে বয় না।',
  'Greenridge river survey': 'গ্রিনরিজ নদী জরিপ',
  'Valley Hydrology Office': 'ভ্যালি পানিবিজ্ঞান দপ্তর',
  'Flow readings show the river running downhill all year.': 'মাপজোখে দেখা যায়, নদী সারা বছর নিচের দিকেই বয়।',
  'Read the caption and identified the claim.': 'বর্ণনা পড়ে দাবিটি চিহ্নিত করা হয়েছে।',
  'Compared it with park and river records.': 'পার্ক ও নদীর তথ্যের সঙ্গে মেলানো হয়েছে।',
  'Checked the photo for signs of AI generation and editing.': 'ছবিতে এআই ও সম্পাদনার লক্ষণ খোঁজা হয়েছে।',
  'We couldn’t confirm the exact day the photo was taken.': 'ছবিটি ঠিক কোন দিন তোলা, তা নিশ্চিত করা যায়নি।',

  // Concert
  'Leaked voice clip': 'ফাঁস হওয়া অডিও',
  'The band is announcing a surprise stadium show.': 'ব্যান্ডটি স্টেডিয়ামে হঠাৎ কনসার্টের ঘোষণা দিচ্ছে।',
  'A band’s leaked message announces a surprise stadium show': 'ব্যান্ডের ফাঁস হওয়া বার্তায় স্টেডিয়ামে হঠাৎ কনসার্টের ঘোষণা',
  'Nothing confirms it or rules it out': 'পক্ষে বা বিপক্ষে কোনো প্রমাণ নেই',
  'We found nothing that confirms or rules out the show. The voice in the clip has signs of AI generation.':
    'কনসার্টটি হবে কি না, তার কোনো প্রমাণ পাইনি। অডিওর কণ্ঠে এআই দিয়ে তৈরির লক্ষণ আছে।',
  'Neither the band nor the venue has published anything about a show on this date. That isn’t enough to call the claim false, so treat it as unconfirmed.':
    'এই তারিখের কনসার্ট নিয়ে ব্যান্ড বা স্টেডিয়াম কেউ কিছু প্রকাশ করেনি। দাবিটি মিথ্যা বলার জন্য এটুকু যথেষ্ট নয়, তাই একে অনিশ্চিত ধরে নিন।',
  'Voice recording': 'কণ্ঠের রেকর্ডিং',
  '“Keep this one quiet for now. We’re playing the stadium next month, and tickets go up on Monday.”':
    '“এখন কাউকে বোলো না। আগামী মাসে আমরা স্টেডিয়ামে বাজাচ্ছি, টিকিট ছাড়া হবে সোমবার।”',
  'Parts of the voice sound synthetic. A synthetic voice doesn’t settle whether the show is real.':
    'কণ্ঠের কিছু অংশ কৃত্রিম মনে হয়। তবে এতে কনসার্টটি সত্য কি না, তা ঠিক হয় না।',
  Voice: 'কণ্ঠ',
  'Signs of AI generation in the second sentence': 'দ্বিতীয় বাক্যে এআই দিয়ে তৈরির লক্ষণ',
  'One possible cut near the middle': 'মাঝামাঝি একটি জায়গায় সম্ভবত কাটা হয়েছে',
  'Upcoming events': 'আসন্ন অনুষ্ঠান',
  'Riverside Stadium': 'রিভারসাইড স্টেডিয়াম',
  'Shows no event on the date mentioned, but the list isn’t final.': 'উল্লেখ করা তারিখে কোনো অনুষ্ঠান নেই, তবে তালিকাটি চূড়ান্ত নয়।',
  'Transcribed the clip.': 'অডিওর কথা লেখায় রূপ দেওয়া হয়েছে।',
  'Searched the venue’s calendar and the band’s channels.': 'স্টেডিয়ামের অনুষ্ঠানসূচি ও ব্যান্ডের চ্যানেল দেখা হয়েছে।',
  'Checked the voice for signs of AI generation.': 'কণ্ঠে এআই দিয়ে তৈরির লক্ষণ খোঁজা হয়েছে।',
  'Only one relevant source was available.': 'প্রাসঙ্গিক সূত্র মাত্র একটি পাওয়া গেছে।',
  'Short clips give less reliable voice results.': 'ছোট অডিওতে কণ্ঠের ফলাফল কম নির্ভরযোগ্য হয়।',

  // Schools
  'Bangla message': 'বাংলা বার্তা',
  'Row of empty school desks': 'স্কুলের ফাঁকা বেঞ্চের সারি',
  'Classes continue as normal': 'ক্লাস স্বাভাবিকভাবেই চলবে',
  'The message says all city schools will close for a month from Sunday. The education office says classes continue as normal.':
    'বার্তায় বলা হয়েছে, রবিবার থেকে শহরের সব স্কুল এক মাস বন্ধ থাকবে। শিক্ষা অফিস জানিয়েছে, ক্লাস স্বাভাবিকভাবেই চলবে।',
  'The education office published a notice saying no closure is planned.': 'শিক্ষা অফিস বিজ্ঞপ্তিতে জানিয়েছে, স্কুল বন্ধের কোনো পরিকল্পনা নেই।',
  'Two schools will close for one day for repairs, which may be where the rumor began.':
    'মেরামতের জন্য দুটি স্কুল এক দিন বন্ধ থাকবে। গুজবটি হয়তো সেখান থেকেই ছড়িয়েছে।',
  'City Education Office': 'নগর শিক্ষা অফিস',
  'Says classes continue as normal and asks people not to forward the message.': 'জানায় ক্লাস স্বাভাবিকভাবে চলবে এবং বার্তাটি না ছড়াতে অনুরোধ করে।',
  'Two schools to close for a day of repairs': 'মেরামতের জন্য দুটি স্কুল এক দিন বন্ধ',
  'Covers the one-day closure of two schools.': 'দুটি স্কুল এক দিন বন্ধ থাকার খবর।',
  'Detected Bangla and identified the claim.': 'বাংলা ভাষা শনাক্ত করে দাবিটি চিহ্নিত করা হয়েছে।',
  'Compared it with official notices and local news.': 'সরকারি বিজ্ঞপ্তি ও স্থানীয় খবরের সঙ্গে মেলানো হয়েছে।',
  'We couldn’t trace who first sent the message.': 'বার্তাটি প্রথম কে পাঠিয়েছে, তা জানা যায়নি।',

  // Bridge
  'Post with two claims': 'দুটি দাবির পোস্ট',
  'Footbridge high above a city river': 'শহরের নদীর ওপর উঁচু পায়ে হাঁটার সেতু',
  'The new river bridge opened in March and cut commute times in half!': 'মার্চে নতুন নদীর সেতু চালু হয়ে যাতায়াতের সময় অর্ধেক হয়ে গেছে!',
  'The new river bridge opened in March and cut commutes in half': 'মার্চে নতুন নদীর সেতু চালু হয়ে যাতায়াতের সময় অর্ধেক হয়ে গেছে',
  'Commutes are about 12% shorter': 'যাতায়াতের সময় কমেছে প্রায় ১২%',
  'The opening date is right. The effect on commutes is much smaller than claimed.': 'চালুর তারিখ ঠিক আছে। তবে যাতায়াতে প্রভাব দাবির চেয়ে অনেক কম।',
  'The bridge opened to traffic in March 2026.': 'সেতুটি ২০২৬ সালের মার্চে যান চলাচলের জন্য খোলা হয়।',
  'A city traffic study measured commutes about 12% shorter, not 50%.': 'নগরের যানবাহন জরিপে সময় কমেছে প্রায় ১২%, ৫০% নয়।',
  'The bridge opened in March.': 'সেতুটি মার্চে চালু হয়েছে।',
  'Confirmed by the opening notice.': 'উদ্বোধনের বিজ্ঞপ্তিতে নিশ্চিত করা হয়েছে।',
  'It cut commute times in half.': 'এতে যাতায়াতের সময় অর্ধেক হয়েছে।',
  'The study found a drop of about 12%.': 'জরিপে প্রায় ১২% কমার কথা জানা গেছে।',
  'River bridge opens to traffic': 'নদীর সেতু যান চলাচলের জন্য খুলল',
  'City Works Department': 'নগর পূর্ত বিভাগ',
  'Confirms the opening date.': 'চালুর তারিখ নিশ্চিত করে।',
  'Six-month traffic study': 'ছয় মাসের যানবাহন জরিপ',
  'Measured commutes about 12% shorter on average.': 'গড়ে যাতায়াতের সময় প্রায় ১২% কম পাওয়া গেছে।',
  'Split the post into two claims.': 'পোস্টটি দুটি দাবিতে ভাগ করা হয়েছে।',
  'Compared each one with city records.': 'প্রতিটি দাবি নগরের তথ্যের সঙ্গে মেলানো হয়েছে।',
  'The study covers weekday mornings only.': 'জরিপটি শুধু কর্মদিবসের সকালের।',

  // Library
  'PDF notice': 'পিডিএফ বিজ্ঞপ্তি',
  'Library aisle between tall bookshelves': 'উঁচু বইয়ের তাকের মাঝে লাইব্রেরির পথ',
  'The city library is scrapping late fees': 'নগর লাইব্রেরি দেরির জরিমানা তুলে দিচ্ছে',
  'True, late fees end in January': 'সত্য, জানুয়ারি থেকে জরিমানা থাকছে না',
  'The notice matches the library’s own announcement, including the start date.': 'শুরুর তারিখসহ বিজ্ঞপ্তিটি লাইব্রেরির নিজের ঘোষণার সঙ্গে মেলে।',
  'Late fees end in January 2027. Charges for lost books stay in place.': '২০২৭ সালের জানুয়ারিতে দেরির জরিমানা উঠে যাচ্ছে। বই হারালে দাম দিতে হবে আগের মতোই।',
  'PDF document': 'পিডিএফ ফাইল',
  'Media authenticity wasn’t part of this check.': 'ফাইলটি আসল কি না, এই যাচাইয়ে তা দেখা হয়নি।',
  'Late fees end in January': 'জানুয়ারিতে উঠে যাচ্ছে দেরির জরিমানা',
  'City Library': 'নগর লাইব্রেরি',
  'The library’s own announcement of the change.': 'পরিবর্তনটি নিয়ে লাইব্রেরির নিজের ঘোষণা।',
  'Extracted the text of the notice.': 'বিজ্ঞপ্তির লেখা বের করা হয়েছে।',
  'Compared it with the library’s website.': 'লাইব্রেরির ওয়েবসাইটের সঙ্গে মেলানো হয়েছে।',
  'We relied on one primary source.': 'একটি মূল সূত্রের ওপর নির্ভর করা হয়েছে।',

  // Blocked page
  'Link that can’t be read': 'পড়া যায় না এমন লিংক',
  'The site didn’t let us read this page. Paste the text of the article instead, or try again later.':
    'সাইটটি পাতাটি পড়তে দেয়নি। খবরের লেখাটি সরাসরি দিন, অথবা পরে আবার চেষ্টা করুন।',
}

/** Copies sample data with its text in the current language. */
export function localize<T>(value: T): T {
  if (language() === 'en') return value
  if (typeof value === 'string') return (Object.hasOwn(sampleBn, value) ? sampleBn[value] : value) as T
  if (Array.isArray(value)) return value.map(localize) as T
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item)])) as T
  return value
}
