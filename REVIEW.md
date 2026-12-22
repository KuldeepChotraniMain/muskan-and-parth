# Muskan and Parth • Family review

Edit the wording and names in [invitation.js](invitation.js). This review stays outside the published invitation.

## Schedule

The family selected the English timings. All times below are local to Udaipur.

| Day | Celebration | Time |
| --- | --- | --- |
| Wednesday, 3 March 2027 | Carnival | 12:30 PM onwards |
| Wednesday, 3 March 2027 | Cocktail & Sangeet, including the Ring Ceremony | 8:30 PM onwards |
| Thursday, 4 March 2027 | Baraat Swagat | 1:00 PM |
| Thursday, 4 March 2027 | Wedding and pheras | 3:00 PM |
| Thursday, 4 March 2027 | Reception | 8:00 PM onwards |

The English notes label 4 March as Friday. The calendar places it on Thursday. The Hindi page gives 1 PM for Carnival, 2 PM for the Baraat, 4 PM for pheras and 7 PM for the reception. The 8:30 PM Ring Ceremony on the Hindi sheet has been grouped with Cocktail & Sangeet. Please check that grouping.

**Unresolved entry** — The Hindi sheet also has a separate 12:30 PM entry before the Baraat on 4 March. Its name is unclear, so it is omitted from the invitation and calendar. Check whether it belongs in the programme.

## Dress codes

| Event | Guest colours | Illustrated outfits |
| --- | --- | --- |
| Carnival | White and lavender | Parth in white and Muskan in lavender |
| Cocktail & Sangeet | Grey, black and navy blue | Parth in navy with black lapels and Muskan in silver grey |
| Wedding | Beige and maroon | Parth in beige and Muskan in maroon |
| Reception | Black, gold and brown | Parth in black and Muskan in a brown lehenga with gold embroidery |

The Baraat portrait uses Parth’s wedding colours. No separate guest dress code was given for the Baraat.

## Spellings to verify before sharing

The list below identifies working readings. Crossed-out entries have been left out. Only Muskan’s relatives are listed. The formal wording uses the bride’s parents and grandparents, and the closing page groups her family acknowledgements under four headings. The name fields and groups are in [invitation.js](invitation.js).

| Photograph | Please check |
| --- | --- |
| English opening page, 10.50.33 PM | Mangaram Ji and Laxmi Devi. The couple’s page spells the surname Tulsija in capitals. Some other handwritten lines look like Tulsiya. The site consistently uses Tulsija. |
| English acknowledgements, 10.50.34 PM (2) | Jaypal Das, Bharti Devi, Madhuri Devi, Aastha, Dheeraj, Aarti, Suresh Chhabra, Poonam and Chandra Prakash Taluja. Several given names have corrections written over them. |
| English maternal page, 10.50.35 PM (1) | Lavisha, Akshara and the cropped name after Riddhi and Saksham, currently rendered as Siddharth. |
| English continuation, 10.50.35 PM | Late Prem (Pinky), Swaroop, Anup, Sabhya, Mehar Chhabra, Sahil Wadhwani and Puneet. Check the family grouping around the break between photos. |

## Guest replies

No host number was supplied. Guests can copy a reply or choose their host in WhatsApp and send the message themselves. No replies are collected on a server. To route replies directly to a host, set `whatsappNumber` in [invitation.js](invitation.js) to the authorised number with its country code, using digits only. This number will be visible in the public site files.

## Preview and release

- Open [index.html](index.html) directly or run `npm run dev` and open [the local preview](http://127.0.0.1:5173).
- Use `npm run build` after edits. Only the contents of `dist/` are needed on a static host. The review notes, generation prompts, reference videos and handwritten pages are excluded.
- To run the checks again, use Node 20 or newer and Google Chrome, then run `npm ci` and `npm test`. The tests use a local server and intercept the WhatsApp handoff.
- The [Google Maps directions](https://www.google.com/maps/dir/?api=1&destination=Seasons%20Park%20Resort%2C%20Ahmedabad%20Highway%2C%20opposite%20IIM%2C%20Udaipur%2C%20Sethji%20Ki%20Kundal%2C%20Rajasthan%20313002%2C%20India) were checked for Seasons Park Resort. The calendar files include the destination coordinates and the event start times. The notes did not provide end times.
- The [artwork record](ARTWORK.md) lists the illustration paths and prompts.

## Soundtrack

The supplied WhatsApp audio is bundled as `assets/audio/wedding-music.mp3`. It starts with the invitation opening, loops throughout the page, and uses the music button to pause or resume. Playback starts from a guest interaction to support browser audio permissions. Replaying the opening preserves a guest’s pause choice.
