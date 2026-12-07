# Missing or Unexercised Public Website Interactions

Record of interactive behaviors that exist in the DOM/UI but were either not triggered or intentionally avoided during Phase 0B reconnaissance.

| Interaction | Location | Status | Notes |
| :--- | :--- | :--- | :--- |
| **`/contact-sales` Form Validation & Submission** | `/contact-sales` | Not submitted | Extracted all 13 form inputs/selects/checkbox visually & structurally; did not submit lead-capture data to Notion CRM |
| **`Cookie settings` Preference Center** | Global Footer (`Cookie settings` button) | Not clicked | Observed button trigger; Transcend consent dialog content/toggles not opened |
| **`Pause animation` Click State** | `/` (Hero, Section 2, Section 3) | Button observed; animation playback recorded; click toggle not screenshotted | Observed live loop + reduced-motion CSS rules; toggling button changes state to Play |
| **Notification / Announcement Banner Dismiss (`×`)** | Global Top Banner (`Close banner`) | Not clicked on final clean pass | Observed dismiss button and target; left banner visible in viewport screenshots so complete top chrome is documented |
| **Marketplace Search Filtering & Category Clicks** | `/templates`, `/connections` | UI captured; live keystroke query not exercised | Search bar (`Search 70,000+ templates`) and category cards verified visually |
| **`/product/all-features` Search & `Alphabetical`/`Group` Toggle** | `/product/all-features` | UI captured; live filter click not recorded | `326 features` directory controls visible in `all-features-viewport.png` |
| **Pricing Feature Info Tooltips** | `/pricing` (underline/button features inside tier cards & comparison table) | Descriptions extracted from accessibility tree; hover popover visuals not screenshotted | Complete tooltip strings captured in snapshot `steps/976/output.txt` |
| **`/product/notetaker` Meeting Note Tabs (`Summary`, `Notes`, `Transcript`)** | `/product/notetaker` hero widget | Initial tab (`Summary` / Action items) captured | Live tab switching between `Notes` and `Transcript` not clicked |
| **Mobile `Resources v` Sub-Accordion** | `<= 1079px` Mobile Navigation Drawer | Drawer open state captured (`mobile-drawer-390x844.png`); nested `Resources` accordion not expanded | Accordion chevron visible inside drawer |
| **Customer Workspace Carousel Reverse / Mobile Swipe** | `/` Section 4 | Forward `->` desktop click verified & recorded; touch swipe gesture & `<-` reverse click not recorded | `Previous customer workspace` button observed enabling after forward click |
