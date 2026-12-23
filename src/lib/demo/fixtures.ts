/**
 * Fictional sample data. Every person, publisher, place and event here is invented.
 * Citations point to local example pages, never to made-up live URLs.
 * Photos in public/demo are CC0, from Wikimedia Commons, rawpixel and StockSnap.
 * Bangla text is in ./bn.ts.
 */
import type { InputType, JobStatus, Report } from '../types'

export interface Sample {
  id: string
  label: string
  inputType: InputType
  status: JobStatus
  /** Minutes before the start of the session. */
  ageMinutes: number
  thumbnail?: string
  thumbnailAlt?: string
  /** Which extra stages apply to this input. */
  hasMedia: boolean
  failure?: string
  input: Report['input']
  report?: Omit<Report, 'checkedAt' | 'saved'>
}

const evidence = (reportId: string, sourceId: string) => `/demo/evidence/${reportId}/${sourceId}`

export const TRAM_CLAIM = 'Tram rides are free starting this Friday.'

export const SAMPLES: Sample[] = [
  {
    id: 'tram',
    label: 'Video with an old announcement',
    inputType: 'video',
    status: 'completed',
    ageMinutes: 8,
    thumbnail: '/demo/tram.webp',
    thumbnailAlt: 'Orange wooden tram on a sunny street',
    hasMedia: true,
    input: { type: 'video', value: 'tram-announcement.mp4', context: TRAM_CLAIM },
    report: {
      id: 'tram',
      claim: 'Free tram rides start this Friday',
      input: { type: 'video', value: 'tram-announcement.mp4', context: TRAM_CLAIM },
      verdict: 'misleading',
      found: 'It was one day, in June 2024',
      summary: 'The offer was real, but it lasted one day in 2024. Nothing we found supports free rides this Friday.',
      correction: [
        { text: 'City Transit ran free trams for one day in June 2024 to mark the network’s centenary.', cites: [2] },
        { text: 'Its current fare page lists standard fares for this Friday.', cites: [1] },
        { text: 'The clip was posted again without its original date.', cites: [3] },
      ],
      findings: [
        {
          id: 'a',
          claim: 'City Transit offered free tram rides.',
          verdict: 'verified',
          explanation: { text: 'True for a single day in June 2024.', cites: [2] },
        },
        {
          id: 'b',
          claim: 'Rides are free starting this Friday.',
          verdict: 'false',
          explanation: { text: 'The current fare page lists standard fares.', cites: [1] },
        },
      ],
      media: {
        kind: 'video',
        src: '/demo/tram-announcement.mp4',
        poster: '/demo/tram-large.webp',
        alt: 'Orange wooden tram on a sunny street',
        filename: 'tram-announcement.mp4',
      },
      mediaAssessment: {
        result: 'inconclusive',
        summary: 'The clip is heavily compressed, so we can’t say whether it was edited. This doesn’t change the finding about the claim.',
        signals: [
          { label: 'AI generation', finding: 'No clear result at this quality' },
          { label: 'Edits or splices', finding: 'Too compressed to assess' },
          { label: 'Content Credentials', finding: 'None attached, which is common and proves nothing' },
        ],
      },
      sources: [
        {
          id: 'fares',
          title: 'Current tram fares',
          publisher: 'City Transit',
          publishedAt: '2026-12-14',
          url: evidence('tram', 'fares'),
          stance: 'disputes',
          note: 'Lists standard fares for every day this week, including Friday.',
        },
        {
          id: 'centenary',
          title: 'Free tram day for the centenary',
          publisher: 'Metro Gazette',
          publishedAt: '2024-06-08',
          url: evidence('tram', 'centenary'),
          stance: 'context',
          note: 'Reports the original one-day offer, using the same footage.',
        },
        {
          id: 'post',
          title: 'Original centenary post',
          publisher: 'City Transit social account',
          publishedAt: '2024-06-07',
          stance: 'context',
          note: 'The post the clip was taken from. It has since been removed.',
        },
      ],
      method: {
        steps: [
          'Extracted the speech and on-screen text from the clip.',
          'Identified one checkable claim about fares and one about timing.',
          'Compared the claim with the operator’s fare page and dated news coverage.',
          'Looked for signs of AI generation and editing.',
        ],
        limitations: [
          'The original post is no longer online, so we relied on coverage of it.',
          'Compression limits what the media check can show.',
        ],
      },
      isPublic: true,
    },
  },
  {
    id: 'eclipse',
    label: 'Article link',
    inputType: 'link',
    status: 'completed',
    ageMinutes: 130,
    thumbnail: '/demo/moon.webp',
    thumbnailAlt: 'Full moon in a teal sky',
    hasMedia: false,
    input: { type: 'link', value: 'https://northfield-observer.example/lunar-eclipse' },
    report: {
      id: 'eclipse',
      claim: 'A lunar eclipse is visible this weekend',
      input: { type: 'link', value: 'https://northfield-observer.example/lunar-eclipse' },
      verdict: 'verified',
      found: 'True, two observatories agree',
      summary: 'Two independent observatories list the eclipse for this weekend, and the times in the article match.',
      correction: [
        { text: 'The eclipse peaks late on Saturday night and can be seen without equipment.', cites: [1] },
        { text: 'Cloud cover will decide how much is visible from the coast.', cites: [2] },
      ],
      findings: [],
      sources: [
        {
          id: 'calendar',
          title: 'Sky calendar: December',
          publisher: 'Northfield Observatory',
          publishedAt: '2026-12-01',
          url: evidence('eclipse', 'calendar'),
          stance: 'supports',
          note: 'Lists the eclipse with the same start and peak times.',
        },
        {
          id: 'guide',
          title: 'How to watch the weekend eclipse',
          publisher: 'Harbor Astronomy Society',
          publishedAt: '2026-12-18',
          url: evidence('eclipse', 'guide'),
          stance: 'supports',
          note: 'Confirms the date separately and adds local viewing advice.',
        },
      ],
      method: {
        steps: ['Read the article and extracted its main claim.', 'Compared the date and times with two observatories.'],
        limitations: ['Weather forecasts can change, so local visibility isn’t guaranteed.'],
      },
      isPublic: true,
    },
  },
  {
    id: 'waterfall',
    label: 'Photo with a false caption',
    inputType: 'image',
    status: 'completed',
    ageMinutes: 1500,
    thumbnail: '/demo/waterfall.webp',
    thumbnailAlt: 'Waterfall running down a green hillside',
    hasMedia: true,
    input: { type: 'image', value: 'waterfall.webp', context: 'This waterfall flows uphill.' },
    report: {
      id: 'waterfall',
      claim: 'This waterfall flows uphill',
      input: { type: 'image', value: 'waterfall.webp', context: 'This waterfall flows uphill.' },
      verdict: 'false',
      found: 'It’s wind lifting the spray',
      summary: 'The water falls normally. Strong wind sometimes blows spray back over the cliff, which can look like it is rising.',
      correction: [
        { text: 'Rangers describe a wind effect that lifts spray on stormy days.', cites: [1] },
        { text: 'The river itself always runs down the cliff.', cites: [1, 2] },
      ],
      findings: [],
      media: { kind: 'image', src: '/demo/waterfall-large.webp', alt: 'Waterfall running down a green hillside', filename: 'waterfall.webp' },
      mediaAssessment: {
        result: 'no_strong_signs',
        summary: 'We found no strong signs of AI generation or editing. That isn’t proof the photo is authentic, and the caption is still false.',
        signals: [
          { label: 'AI generation', finding: 'No strong signs' },
          { label: 'Edits', finding: 'No strong signs' },
          { label: 'Content Credentials', finding: 'None attached, which is common and proves nothing' },
        ],
      },
      sources: [
        {
          id: 'rangers',
          title: 'Why the falls seem to rise in a storm',
          publisher: 'Greenridge Park Service',
          publishedAt: '2025-03-22',
          url: evidence('waterfall', 'rangers'),
          stance: 'disputes',
          note: 'Explains the wind effect and says the river never reverses.',
        },
        {
          id: 'survey',
          title: 'Greenridge river survey',
          publisher: 'Valley Hydrology Office',
          url: evidence('waterfall', 'survey'),
          stance: 'disputes',
          note: 'Flow readings show the river running downhill all year.',
        },
      ],
      method: {
        steps: ['Read the caption and identified the claim.', 'Compared it with park and river records.', 'Checked the photo for signs of AI generation and editing.'],
        limitations: ['We couldn’t confirm the exact day the photo was taken.'],
      },
      isPublic: true,
    },
  },
  {
    id: 'concert',
    label: 'Leaked voice clip',
    inputType: 'audio',
    status: 'completed',
    ageMinutes: 1720,
    hasMedia: true,
    input: { type: 'audio', value: 'leaked-announcement.mp3', context: 'The band is announcing a surprise stadium show.' },
    report: {
      id: 'concert',
      claim: 'A band’s leaked message announces a surprise stadium show',
      input: { type: 'audio', value: 'leaked-announcement.mp3', context: 'The band is announcing a surprise stadium show.' },
      verdict: 'unverified',
      found: 'Nothing confirms it or rules it out',
      summary: 'We found nothing that confirms or rules out the show. The voice in the clip has signs of AI generation.',
      notEstablished:
        'Neither the band nor the venue has published anything about a show on this date. That isn’t enough to call the claim false, so treat it as unconfirmed.',
      findings: [],
      media: {
        kind: 'audio',
        alt: 'Voice recording',
        filename: 'leaked-announcement.mp3',
        transcript: '“Keep this one quiet for now. We’re playing the stadium next month, and tickets go up on Monday.”',
      },
      mediaAssessment: {
        result: 'signs_of_ai',
        summary: 'Parts of the voice sound synthetic. A synthetic voice doesn’t settle whether the show is real.',
        signals: [
          { label: 'Voice', finding: 'Signs of AI generation in the second sentence' },
          { label: 'Edits or splices', finding: 'One possible cut near the middle' },
        ],
      },
      sources: [
        {
          id: 'venue',
          title: 'Upcoming events',
          publisher: 'Riverside Stadium',
          publishedAt: '2026-12-20',
          url: evidence('concert', 'venue'),
          stance: 'context',
          note: 'Shows no event on the date mentioned, but the list isn’t final.',
        },
      ],
      method: {
        steps: ['Transcribed the clip.', 'Searched the venue’s calendar and the band’s channels.', 'Checked the voice for signs of AI generation.'],
        limitations: ['Only one relevant source was available.', 'Short clips give less reliable voice results.'],
      },
      isPublic: false,
    },
  },
  {
    id: 'schools',
    label: 'Bangla message',
    inputType: 'text',
    status: 'completed',
    ageMinutes: 2900,
    thumbnail: '/demo/classroom.webp',
    thumbnailAlt: 'Row of empty school desks',
    hasMedia: false,
    input: { type: 'text', value: 'আগামী রবিবার থেকে শহরের সব স্কুল এক মাসের জন্য বন্ধ থাকবে। সবাইকে জানিয়ে দিন।' },
    report: {
      id: 'schools',
      claim: 'আগামী রবিবার থেকে শহরের সব স্কুল এক মাসের জন্য বন্ধ থাকবে',
      input: { type: 'text', value: 'আগামী রবিবার থেকে শহরের সব স্কুল এক মাসের জন্য বন্ধ থাকবে। সবাইকে জানিয়ে দিন।' },
      verdict: 'false',
      found: 'Classes continue as normal',
      summary: 'The message says all city schools will close for a month from Sunday. The education office says classes continue as normal.',
      correction: [
        { text: 'The education office published a notice saying no closure is planned.', cites: [1] },
        { text: 'Two schools will close for one day for repairs, which may be where the rumor began.', cites: [2] },
      ],
      findings: [],
      sources: [
        {
          id: 'notice',
          title: 'বিদ্যালয় খোলা থাকবে: জরুরি বিজ্ঞপ্তি',
          publisher: 'City Education Office',
          publishedAt: '2026-12-19',
          url: evidence('schools', 'notice'),
          stance: 'disputes',
          note: 'Says classes continue as normal and asks people not to forward the message.',
        },
        {
          id: 'repairs',
          title: 'Two schools to close for a day of repairs',
          publisher: 'Metro Gazette',
          publishedAt: '2026-12-17',
          url: evidence('schools', 'repairs'),
          stance: 'context',
          note: 'Covers the one-day closure of two schools.',
        },
      ],
      method: {
        steps: ['Detected Bangla and identified the claim.', 'Compared it with official notices and local news.'],
        limitations: ['We couldn’t trace who first sent the message.'],
      },
      isPublic: false,
    },
  },
  {
    id: 'bridge',
    label: 'Post with two claims',
    inputType: 'text',
    status: 'completed',
    ageMinutes: 5900,
    thumbnail: '/demo/bridge.webp',
    thumbnailAlt: 'Footbridge high above a city river',
    hasMedia: false,
    input: { type: 'text', value: 'The new river bridge opened in March and cut commute times in half!' },
    report: {
      id: 'bridge',
      claim: 'The new river bridge opened in March and cut commutes in half',
      input: { type: 'text', value: 'The new river bridge opened in March and cut commute times in half!' },
      verdict: 'misleading',
      found: 'Commutes are about 12% shorter',
      summary: 'The opening date is right. The effect on commutes is much smaller than claimed.',
      correction: [
        { text: 'The bridge opened to traffic in March 2026.', cites: [1] },
        { text: 'A city traffic study measured commutes about 12% shorter, not 50%.', cites: [2] },
      ],
      findings: [
        { id: 'a', claim: 'The bridge opened in March.', verdict: 'verified', explanation: { text: 'Confirmed by the opening notice.', cites: [1] } },
        { id: 'b', claim: 'It cut commute times in half.', verdict: 'false', explanation: { text: 'The study found a drop of about 12%.', cites: [2] } },
      ],
      sources: [
        {
          id: 'opening',
          title: 'River bridge opens to traffic',
          publisher: 'City Works Department',
          publishedAt: '2026-03-16',
          url: evidence('bridge', 'opening'),
          stance: 'supports',
          note: 'Confirms the opening date.',
        },
        {
          id: 'study',
          title: 'Six-month traffic study',
          publisher: 'City Works Department',
          publishedAt: '2026-10-02',
          url: evidence('bridge', 'study'),
          stance: 'disputes',
          note: 'Measured commutes about 12% shorter on average.',
        },
      ],
      method: {
        steps: ['Split the post into two claims.', 'Compared each one with city records.'],
        limitations: ['The study covers weekday mornings only.'],
      },
      isPublic: true,
    },
  },
  {
    id: 'library',
    label: 'PDF notice',
    inputType: 'pdf',
    status: 'completed',
    ageMinutes: 11600,
    thumbnail: '/demo/library.webp',
    thumbnailAlt: 'Library aisle between tall bookshelves',
    hasMedia: false,
    input: { type: 'pdf', value: 'library-notice.pdf' },
    report: {
      id: 'library',
      claim: 'The city library is scrapping late fees',
      input: { type: 'pdf', value: 'library-notice.pdf' },
      verdict: 'verified',
      found: 'True, late fees end in January',
      summary: 'The notice matches the library’s own announcement, including the start date.',
      correction: [{ text: 'Late fees end in January 2027. Charges for lost books stay in place.', cites: [1] }],
      findings: [],
      media: { kind: 'pdf', alt: 'PDF document', filename: 'library-notice.pdf' },
      mediaAssessment: { result: 'not_checked', summary: 'Media authenticity wasn’t part of this check.', signals: [] },
      sources: [
        {
          id: 'announcement',
          title: 'Late fees end in January',
          publisher: 'City Library',
          publishedAt: '2026-12-10',
          url: evidence('library', 'announcement'),
          stance: 'supports',
          note: 'The library’s own announcement of the change.',
        },
      ],
      method: {
        steps: ['Extracted the text of the notice.', 'Compared it with the library’s website.'],
        limitations: ['We relied on one primary source.'],
      },
      isPublic: false,
    },
  },
  {
    id: 'blocked',
    label: 'Link that can’t be read',
    inputType: 'link',
    status: 'failed',
    ageMinutes: 13200,
    hasMedia: false,
    failure: 'The site didn’t let us read this page. Paste the text of the article instead, or try again later.',
    input: { type: 'link', value: 'https://members-only.example/story' },
  },
]

export const findSample = (id: string) => SAMPLES.find((sample) => sample.id === id)
