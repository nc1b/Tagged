# Sources

Every rule in `js/rules.js` and number in `js/sim.js`, with a page you've read. Open each link yourself before shipping.

| Rule | Country | What the source says | Link |
| --- | --- | --- | --- |
| familyCanStopRegisteredGift = false | US | Revised UAGA (as adopted in Utah): others are barred from revoking a donor's gift | [Utah Code 26B-8-307](https://le.utah.gov/xcode/Title26B/Chapter8/C26B-8-S307_2023050320230503.html) |
| Reasons anatomy programs decline | US | Autopsy, serious trauma, organ donation elsewhere, over 250 lbs, arrival over 24h after death, quota reached, infectious diseases (hep B/C, HIV, CJD, MRSA, TB) | [UCLA Donated Body Program](https://www.uclahealth.org/programs/donatedbody/getting-started/criteria-non-acceptance) |
| Forensic research path | US | Donors decompose outdoors, skeleton kept in a permanent collection, remains not returned; family can donate unregistered people depending on need; HIV, TB, prions, MRSA disqualify | [UT Knoxville FAC FAQ](https://fac.utk.edu/body-donation/body-donation-frequently-asked-questions/) |
| Consent must be donor's own, written and witnessed; decline if family conflicts | UK | HTA guidance for anatomy | [HTA: acceptance of donor consent](https://www.hta.gov.uk/guidance-professionals/guidance-sector/anatomy/acceptance-donor-consent-anatomical-examination) |
| Written declaration, named trustee, 24h wait, return within 12 months, unclaimed-body rule repealed, centers pay costs | Italy | Law 10/2020 summarized by the Italian College of Anatomists | [Law text (Univ. of Bologna)](https://site.unibo.it/centro-anatomico/en/body-donation/how-to-do-it/legge-10_2020.pdf/@@download/file/Legge%2010_2020.pdf), [College of Anatomists paper](https://cris.unibo.it/retrieve/76549ae5-7d8d-49da-90eb-34fcbae6d4e0/The%20Italian%20law%20on%20body%20donation_postprint.pdf) |
| Unclaimed bodies go to medical colleges | India | Haryana Anatomy Act 1974 s.5; waiting period set by state rules | [Haryana Anatomy Act](https://www.indiacode.nic.in/bitstream/123456789/18366/1/hry_anatomy_act%2c_1974_%2824_of_1974%29_-_health.pdf) |
| Only ~10 state Acts have a donation clause | India | Review of Indian anatomy acts | [PMC7382862](https://pmc.ncbi.nlm.nih.gov/articles/PMC7382862) |

## Still to check
- India: one state Act with a donation clause, and what it says about relatives (`familyCanDonateUnregistered`)
- India: the actual waiting period in that state's rules (the "48 hours" claim isn't confirmed)
- UK: whether any forensic research facility is operating
- Organ donation and family: UK opt-out family role, US first-person authorization, India
- Stage 4 numbers: storage size, students per body, costs

## Ideas for Stage 4 from the sources
UCLA declines bodies that arrive more than 24h after death and once its quota is reached. Both would make good sim rules: far-away donors risk arriving late, and a quota means turning people away even when they're eligible.
