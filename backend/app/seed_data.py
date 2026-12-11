"""Built-in training scenarios.

All organisations, people and domains are fictional. The trainee works at
"Brightwave Technologies", whose real domain in this world is brightwave.tech.
Elements carrying data-flag="<id>" are highlighted when the answer is revealed.
"""

SCENARIOS = [
    # 1 ------------------------------------------------------------------
    dict(
        title="Mailbox deactivation threat", category="Credential Harvesting", difficulty=1, is_phishing=True,
        sender_name="IT Helpdesk", sender_email="it-support@brightwave-helpdesk.net",
        subject="ACTION REQUIRED: Your mailbox will be deactivated in 24 hours",
        preview="Our system detected that your mailbox has exceeded the storage limit. Verify now to avoid losing your emails…",
        received_at="9:41 AM",
        body_html="""<p><span data-flag="greet">Dear User,</span></p>
<p>Our system detected that your mailbox has exceeded the storage limit. <strong data-flag="urgency">Your account will be permanently deactivated within 24 hours</strong> unless you verify your credentials.</p>
<p class="cta-row"><a class="cta" style="background:#0f62fe" href="http://brightwave-helpdesk.net/owa/verify-login.php" data-flag="link">Verify My Account</a></p>
<p>Failure to comply will result in the loss of all emails and files.</p>
<p>Regards,<br>IT Helpdesk Team<br><span class="muted" data-flag="sig">© 2026 Mail Administrator. All rights reserved.</span></p>""",
        red_flags=[
            dict(id="sender", target="sender", title="External look-alike domain",
                 detail="'brightwave-helpdesk.net' is not our domain. Internal IT always emails from @brightwave.tech."),
            dict(id="greet", title="Generic greeting",
                 detail="'Dear User' - real internal systems know your name."),
            dict(id="urgency", title="Threat + 24-hour deadline",
                 detail="Fear and time pressure are designed to make you act before you think."),
            dict(id="link", title="Login link to a non-company site over http",
                 detail="Hovering shows http://brightwave-helpdesk.net/owa/verify-login.php - unencrypted and not our domain."),
            dict(id="sig", title="Vague signature",
                 detail="'Mail Administrator' with no name, ticket number or contact details."),
        ],
        explanation="Classic credential-harvesting lure. IT will never ask you to 'verify' your password through a link. If you're unsure about mailbox quota, check it in your mail client or call the service desk.",
        landing_type="credential", landing_brand="Brightwave Mail", landing_color="#0f62fe",
    ),
    # 2 ------------------------------------------------------------------
    dict(
        title="VPN maintenance notice", category="IT Notice", difficulty=1, is_phishing=False,
        sender_name="IT Service Desk", sender_email="servicedesk@brightwave.tech",
        subject="Scheduled maintenance: VPN upgrade this Saturday (10 PM – 1 AM IST)",
        preview="We're upgrading the VPN gateways this weekend. No action is needed from you…",
        received_at="8:15 AM",
        body_html="""<p>Hi team,</p>
<p>We're upgrading our VPN gateways this <strong>Saturday, 13 December, from 10:00 PM to 1:00 AM IST</strong>. During this window remote access may drop for a few minutes at a time.</p>
<p data-flag="noaction"><strong>No action is needed from you.</strong> Your existing VPN client will reconnect automatically after the upgrade.</p>
<p>You can follow live progress on the <a href="https://status.brightwave.tech/maintenance/vpn-2026-12" data-flag="link">IT status page</a>.</p>
<p>Change reference: <span data-flag="ref">CHG-20481</span>. Questions? Reply here or call ext. 1200.</p>
<p>Thanks,<br>Karan Mehta<br>IT Service Desk · Brightwave Technologies</p>""",
        red_flags=[
            dict(id="sender", target="sender", kind="green", title="Genuine internal sender",
                 detail="Sent from @brightwave.tech - the organisation's real domain."),
            dict(id="noaction", kind="green", title="Asks for nothing sensitive",
                 detail="No password, no login, no payment - purely informational."),
            dict(id="link", kind="green", title="Link to a known internal site",
                 detail="https://status.brightwave.tech is on our real domain and only shows status."),
            dict(id="ref", kind="green", title="Specific, verifiable details",
                 detail="A real change number, a named person and a phone extension you can check."),
        ],
        explanation="This is a legitimate notice. Being suspicious is good, but over-reporting real emails wastes the security team's time. Look for the combination: correct domain, no sensitive request, and verifiable details.",
    ),
    # 3 ------------------------------------------------------------------
    dict(
        title="Package on hold – redelivery fee", category="Delivery Scam", difficulty=1, is_phishing=True,
        sender_name="ParcelSwift Delivery", sender_email="notify@parcelswift-redelivery.co",
        subject="Your package is on hold – delivery fee unpaid",
        preview="We attempted to deliver your package but it could not be delivered due to an unpaid fee of ₹49.00…",
        received_at="Yesterday",
        body_html="""<div class="brandbar" style="background:#e8590c">ParcelSwift</div>
<p><span data-flag="greet">Dear Customer,</span></p>
<p>We attempted to deliver your package (Tracking #PS-88213-IN) but it could not be delivered due to an <strong data-flag="fee">unpaid customs fee of ₹49.00</strong>.</p>
<p><span data-flag="urgency">Please pay within <strong>12 hours</strong> or the package will be returned to the sender.</span></p>
<p class="cta-row"><a class="cta" style="background:#e8590c" href="https://parcelswift-redelivery.co/pay?id=88213" data-flag="link">Pay &amp; Reschedule</a></p>
<p class="muted">ParcelSwift Logistics · This is an automated message, please do not reply.</p>""",
        red_flags=[
            dict(id="sender", target="sender", title="Not the courier's real domain",
                 detail="'parcelswift-redelivery.co' - extra words and an unusual TLD. Couriers use one main domain."),
            dict(id="greet", title="'Dear Customer'",
                 detail="Couriers you ordered from know your name and order number."),
            dict(id="fee", title="Tiny fee as bait",
                 detail="A small amount lowers your guard - the real goal is your card details."),
            dict(id="urgency", title="12-hour deadline",
                 detail="Artificial urgency to stop you from checking with the retailer."),
            dict(id="link", title="Payment link to a look-alike site",
                 detail="Never pay delivery fees through email links. Open the courier's app or type its address yourself."),
        ],
        explanation="Delivery scams work because almost everyone is expecting a package. Check the tracking number on the retailer's own website or app instead of following the link.",
        landing_type="payment", landing_brand="ParcelSwift", landing_color="#e8590c",
    ),
    # 4 ------------------------------------------------------------------
    dict(
        title="CEO gift-card request", category="CEO Fraud / BEC", difficulty=3, is_phishing=True,
        sender_name="Rajiv Menon", sender_email="rajiv.menon.office@gmail.com",
        subject="Quick favour – confidential",
        preview="Are you at your desk? I need you to handle a task for me discreetly…",
        received_at="11:02 AM",
        body_html="""<p>Hi,</p>
<p>Are you at your desk? I need you to handle a task for me <strong data-flag="secret">discreetly</strong>.</p>
<p><span data-flag="nocall">I'm in back-to-back board meetings and can't take calls right now.</span> I need <strong data-flag="giftcards">10 gift cards of ₹5,000 each</strong> for a client appreciation programme. Please purchase them <span data-flag="urgency">in the next hour</span> and email me the card codes.</p>
<p data-flag="secret2">Keep this between us for now - I want it to be a surprise. I'll get it reimbursed today.</p>
<p>Rajiv<br><span class="muted">Sent from my mobile</span></p>""",
        red_flags=[
            dict(id="sender", target="sender", title="CEO using a personal Gmail address",
                 detail="Executives send company requests from @brightwave.tech, not free webmail."),
            dict(id="secret", title="Secrecy requested",
                 detail="'Discreetly' and 'keep this between us' are designed to stop you from checking with anyone."),
            dict(id="nocall", title="Blocks verification",
                 detail="'Can't take calls' prevents you from confirming by phone - the one thing that would expose the scam."),
            dict(id="giftcards", title="Gift cards = untraceable money",
                 detail="No legitimate business process pays clients with gift-card codes sent by email."),
            dict(id="urgency", title="One-hour deadline", detail="Pressure to act before thinking."),
            dict(id="secret2", title="Authority + urgency combo",
                 detail="Impersonating a senior leader makes people reluctant to question the request."),
        ],
        explanation="Business Email Compromise (BEC) has no links or attachments, so filters often miss it. Always verify unusual payment requests from leaders through a separate channel you already trust - call their known number or ask their assistant.",
    ),
    # 5 ------------------------------------------------------------------
    dict(
        title="Benefits enrolment reminder", category="HR", difficulty=2, is_phishing=False,
        sender_name="Brightwave People Team", sender_email="people@brightwave.tech",
        subject="Reminder: Open enrolment for 2027 health benefits closes Dec 20",
        preview="Open enrolment closes next Saturday. Review your plan in the HR portal you normally use…",
        received_at="Mon",
        body_html="""<p>Hi everyone,</p>
<p>A friendly reminder that <strong data-flag="deadline">open enrolment for 2027 health benefits closes on Saturday, 20 December</strong>, as announced at the November all-hands.</p>
<p>If you'd like to change your plan or add dependants, sign in through the HR portal you already use: <a href="https://hr.brightwave.tech/benefits" data-flag="link">hr.brightwave.tech/benefits</a>. If you're happy with your current plan, you don't need to do anything.</p>
<p data-flag="channels">Questions? Ask us in <strong>#ask-people</strong> on Slack, drop by the 3rd-floor People desk, or call ext. 4410.</p>
<p>Warmly,<br>Neha Kapoor<br>People Team · Brightwave Technologies</p>""",
        red_flags=[
            dict(id="sender", target="sender", kind="green", title="Correct internal domain",
                 detail="people@brightwave.tech matches the organisation's domain."),
            dict(id="deadline", kind="green", title="Deadline that matches an announced process",
                 detail="Deadlines alone aren't a red flag - this one was announced earlier and isn't threatening."),
            dict(id="link", kind="green", title="Link to the usual HR portal",
                 detail="The visible text and the real destination match, on our own domain, over https."),
            dict(id="channels", kind="green", title="Offers several ways to verify",
                 detail="Slack channel, physical desk and phone extension - phishers want you to use only their link."),
        ],
        explanation="Legitimate emails can have deadlines and links. What matters is whether the sender, the link destination and the request all line up with processes you already know.",
    ),
    # 6 ------------------------------------------------------------------
    dict(
        title="Vendor bank-detail change", category="Invoice Fraud", difficulty=2, is_phishing=True,
        sender_name="Corvane Supplies – Accounts", sender_email="accounts@corvane-supplies.com",
        reply_to="payments@corvane-billing.co",
        subject="Updated bank details for invoice INV-8841",
        preview="Please note that our bank account has changed. Kindly update your records and remit the outstanding payment…",
        received_at="10:27 AM",
        body_html="""<p>Hello,</p>
<p>Please note that <strong data-flag="bank">our bank account has changed</strong> due to an internal audit. Kindly update your records and remit the outstanding payment of <strong>₹3,48,500</strong> for invoice INV-8841 to the new account in the attached document.</p>
<p><span data-flag="urgency">This payment is now overdue - please process it today to avoid interruption of supply.</span></p>
<p data-flag="frozen">Do not use the previous account details as they have been frozen.</p>
<p>Best regards,<br>Accounts Receivable<br>Corvane Supplies Pvt. Ltd.</p>""",
        attachments=[dict(name="New_Bank_Details_INV-8841.html", size="14 KB", malicious=True)],
        red_flags=[
            dict(id="replyto", target="reply_to", title="Reply-To goes to a different domain",
                 detail="Replies would go to corvane-billing.co, not corvane-supplies.com. Attackers use this to keep the conversation."),
            dict(id="bank", title="Bank details changed by email",
                 detail="Any change of payment details must be verified by phone using a number already on file."),
            dict(id="urgency", title="Overdue + threat of supply interruption",
                 detail="Pressure on finance teams to skip their verification steps."),
            dict(id="frozen", title="Pre-emptive excuse",
                 detail="'Old account is frozen' tries to stop you paying the real vendor."),
            dict(id="attach", target="attachment", title="HTML attachment",
                 detail="Bank details in an .html file? HTML attachments often open fake login pages or run scripts."),
        ],
        explanation="Invoice fraud costs organisations more than almost any other scam. Never change vendor bank details based on an email - call the vendor using contact details from your existing records, not from the email.",
    ),
    # 7 ------------------------------------------------------------------
    dict(
        title="Shared salary spreadsheet", category="Credential Harvesting", difficulty=3, is_phishing=True,
        sender_name="Priya Sharma (via DocuVault)", sender_email="no-reply@docuvault-share.com",
        subject="Priya Sharma shared “Q4 Salary Revision 2026.xlsx” with you",
        preview="Priya Sharma has shared a file with you. “Please review before Friday – confidential”…",
        received_at="12:48 PM",
        body_html="""<div class="sharecard">
<div class="sharecard-head" style="background:#7048e8">DocuVault</div>
<p><strong>Priya Sharma</strong> has shared a file with you</p>
<div class="filebox" data-flag="bait">📊 Q4 Salary Revision 2026.xlsx</div>
<p class="quote" data-flag="confidential">“Please review before Friday – confidential, don't forward.”</p>
<p class="cta-row"><a class="cta" style="background:#7048e8" href="https://docuvault.com.secure-share.io/auth/login?file=q4-salary-revision" data-flag="link">Open in DocuVault</a></p>
<p class="muted">You received this email because Priya Sharma shared a file with you.</p>
</div>""",
        red_flags=[
            dict(id="sender", target="sender", title="Not DocuVault's real domain",
                 detail="'docuvault-share.com' adds a word to the brand. File-sharing services send from their main domain."),
            dict(id="link", title="Brand hidden in a sub-domain",
                 detail="The link is docuvault.com.secure-share.io - read right-to-left: the real domain is secure-share.io."),
            dict(id="bait", title="Irresistible curiosity bait",
                 detail="Salary files trigger curiosity - exactly why attackers choose that file name."),
            dict(id="confidential", title="'Don't forward'",
                 detail="Discourages you from asking colleagues or IT whether it's real."),
        ],
        explanation="This one is hard because the email looks polished and the link even contains 'docuvault.com'. Always identify the real domain: the part just before the first single '/', read from the right.",
        landing_type="credential", landing_brand="DocuVault", landing_color="#7048e8",
    ),
    # 8 ------------------------------------------------------------------
    dict(
        title="Expense reimbursement approved", category="Finance", difficulty=2, is_phishing=False,
        sender_name="Finance Operations", sender_email="finance@brightwave.tech",
        subject="Expense report EXP-30217 approved – reimbursement scheduled",
        preview="Your expense report EXP-30217 has been approved and will be included in the December 28 payroll…",
        received_at="Tue",
        body_html="""<p>Hi,</p>
<p>Your expense report <strong data-flag="ref">EXP-30217</strong> (Client visit – Pune, ₹6,240) has been approved by your manager and will be reimbursed with the <strong>28 December</strong> payroll.</p>
<p data-flag="noaction">No action is required. You can view the details any time in the Expenses app on the intranet.</p>
<p>Regards,<br>Finance Operations<br>Brightwave Technologies</p>""",
        red_flags=[
            dict(id="sender", target="sender", kind="green", title="Internal finance address",
                 detail="Sent from finance@brightwave.tech."),
            dict(id="ref", kind="green", title="Matches something you actually did",
                 detail="A specific report number, trip and amount you'd recognise from your own submission."),
            dict(id="noaction", kind="green", title="No link, no attachment, no request",
                 detail="It tells you where to look yourself rather than pushing you to click."),
        ],
        explanation="Legitimate. A good habit: legitimate notifications usually let you navigate to the information yourself instead of insisting you click.",
    ),
    # 9 ------------------------------------------------------------------
    dict(
        title="Voicemail attachment", category="Malware Attachment", difficulty=2, is_phishing=True,
        sender_name="Voicemail Service", sender_email="voicemail@brightwave-tech.com",
        subject="New voicemail from +91 98XXX XX210 (0:47)",
        preview="You have received a new voicemail. Please download the attached audio file to listen…",
        received_at="2:05 PM",
        body_html="""<p>You have received a new voicemail.</p>
<table class="kv"><tr><td>From</td><td>+91 98XXX XX210</td></tr><tr><td>Duration</td><td>0:47</td></tr><tr><td>Received</td><td>Today, 1:58 PM</td></tr></table>
<p data-flag="process">Please download the attached audio file to listen to your message.</p>
<p class="muted">Unified Communications · <span data-flag="vague">Do not reply to this automated message.</span></p>""",
        attachments=[dict(name="VM_Message_0047.wav.html", size="9 KB", malicious=True)],
        red_flags=[
            dict(id="sender", target="sender", title="Hyphenated look-alike domain",
                 detail="'brightwave-tech.com' imitates our real domain 'brightwave.tech'."),
            dict(id="attach", target="attachment", title="Double file extension",
                 detail="'.wav.html' - the real type is the LAST extension. This is a web page pretending to be audio."),
            dict(id="process", title="Doesn't match how our phone system works",
                 detail="Our voicemail plays inside the softphone app - it doesn't email attachments."),
            dict(id="vague", title="No way to verify",
                 detail="Generic sender, no named system, and replies discouraged."),
        ],
        explanation="Attachment-based phishing often uses double extensions (invoice.pdf.exe, message.wav.html). Windows hides known extensions by default - turn on 'File name extensions' in File Explorer.",
    ),
    # 10 -----------------------------------------------------------------
    dict(
        title="Employee reward voucher", category="Prize / Reward Scam", difficulty=1, is_phishing=True,
        sender_name="Brightwave Perks", sender_email="rewards@brightwave-perks.win",
        subject="🎉 Congratulations! You've been selected for a ₹10,000 shopping voucher",
        preview="Dear Valued Employee, you have been randomly selected to receive a ₹10,000 voucher…",
        received_at="Sun",
        body_html="""<div class="brandbar" style="background:#d6336c">🎁 Brightwave Perks</div>
<p><span data-flag="greet">Dear Valued Employee,</span></p>
<p>As part of our year-end celebration, <strong data-flag="toogood">you have been randomly selected to receive a ₹10,000 shopping voucher!</strong></p>
<p>Simply complete a 2-minute survey and <span data-flag="card">enter your card details to cover the ₹19 processing fee</span>.</p>
<p data-flag="urgency"><strong>⏰ This offer expires in 2 hours!</strong></p>
<p class="cta-row"><a class="cta" style="background:#d6336c" href="https://brightwave-perks.win/claim?ref=emp" data-flag="link">Claim My Voucher</a></p>""",
        red_flags=[
            dict(id="sender", target="sender", title="Suspicious domain and TLD",
                 detail="'brightwave-perks.win' - '.win' is a cheap TLD frequently used for scams."),
            dict(id="greet", title="'Dear Valued Employee'", detail="Generic and flattering."),
            dict(id="toogood", title="Too good to be true", detail="Unexpected prizes you never entered for."),
            dict(id="card", title="Asks for card details for a 'free' gift",
                 detail="Real rewards never need your payment card."),
            dict(id="urgency", title="Two-hour countdown", detail="Pressure to act immediately."),
            dict(id="link", title="Link to the same suspicious domain", detail="Hover to see brightwave-perks.win/claim."),
        ],
        explanation="Reward scams exploit excitement instead of fear. If a perk sounds real, check the official intranet or ask HR - never pay a fee to receive a prize.",
        landing_type="payment", landing_brand="Brightwave Perks", landing_color="#d6336c",
    ),
    # 11 -----------------------------------------------------------------
    dict(
        title="Password changed confirmation", category="Security Alert", difficulty=3, is_phishing=False,
        sender_name="Brightwave Security", sender_email="security@brightwave.tech",
        subject="Your password was changed",
        preview="The password for your Brightwave account was changed on 11 Dec 2026 at 18:32 IST…",
        received_at="Thu",
        body_html="""<p>Hi,</p>
<p>The password for your Brightwave account was changed on <strong data-flag="detail">11 Dec 2026 at 18:32 IST</strong> from Bengaluru, India (Chrome on Windows).</p>
<p>If this was you, no action is needed.</p>
<p data-flag="channel">If you didn't make this change, <strong>don't reply to this email</strong> - contact the IT Service Desk directly at ext. 1200 or through the Service Desk app on your laptop.</p>
<p data-flag="promise">We will never ask you for your password or MFA codes by email, chat or phone.</p>
<p>Brightwave Security Team</p>""",
        red_flags=[
            dict(id="sender", target="sender", kind="green", title="Real security domain",
                 detail="security@brightwave.tech is the organisation's real address."),
            dict(id="detail", kind="green", title="Specific, checkable details",
                 detail="Date, time, location and browser that you can compare with your own activity."),
            dict(id="channel", kind="green", title="Sends you to channels you already trust",
                 detail="No link to click - it points to the known extension and the installed Service Desk app."),
            dict(id="promise", kind="green", title="Reinforces good security policy",
                 detail="States clearly it will never ask for passwords or MFA codes."),
        ],
        explanation="Hard because security alerts are a favourite phishing theme. The giveaway that this one is real: it contains no link and no request - it directs you to channels you already know.",
    ),
    # 12 -----------------------------------------------------------------
    dict(
        title="Sign-in blocked – call to approve MFA", category="Tech Support / Vishing", difficulty=3, is_phishing=True,
        sender_name="Brightwave Security", sender_email="security@brlghtwave.tech",
        subject="Unusual sign-in blocked – verify within 30 minutes",
        preview="We blocked a sign-in attempt to your account from an unrecognised device. Call our security desk…",
        received_at="3:36 PM",
        body_html="""<p>Hello,</p>
<p>We blocked a sign-in attempt to your Brightwave account from an unrecognised device (Linux · Firefox).</p>
<p>To secure your account, <strong data-flag="phone">call our 24/7 security desk at +1 (888) 555-0142</strong> and <strong data-flag="mfa">approve the MFA request you will receive</strong>. Our agent will guide you through the verification.</p>
<p data-flag="urgency"><strong>If not verified within 30 minutes, your account will be locked.</strong></p>
<p>Brightwave Security Team</p>""",
        red_flags=[
            dict(id="sender", target="sender", title="Homoglyph domain: brlghtwave",
                 detail="An 'l' replaces the 'i' - 'brlghtwave.tech' vs 'brightwave.tech'. Zoom in on sender addresses."),
            dict(id="phone", title="Unknown external phone number",
                 detail="An international toll-free number that isn't our service desk (ext. 1200)."),
            dict(id="mfa", title="Asks you to APPROVE an MFA prompt",
                 detail="Never approve an MFA request you didn't start - that's how attackers get past MFA."),
            dict(id="urgency", title="30-minute lock threat", detail="Urgency to prevent you from checking."),
        ],
        explanation="Callback phishing (vishing) moves the attack to a phone call, and MFA-fatigue attacks trick you into approving the attacker's login. Deny unexpected MFA prompts and report them.",
    ),
    # 13 -----------------------------------------------------------------
    dict(
        title="Sprint planning notes", category="Collaboration", difficulty=1, is_phishing=False,
        sender_name="Ananya Rao", sender_email="ananya.rao@brightwave.tech",
        subject="Notes from today's sprint planning",
        preview="Thanks for a productive session! I've put the notes and action items on the wiki…",
        received_at="4:52 PM",
        body_html="""<p>Hi all,</p>
<p>Thanks for a productive session today! I've put the notes and action items on the wiki: <a href="https://wiki.brightwave.tech/eng/sprint-48-planning" data-flag="link">Sprint 48 – Planning notes</a>.</p>
<p data-flag="context">Main points: we're prioritising the search latency fix, Rohan owns the API pagination story, and demo day moves to Thursday.</p>
<p>Let me know if I missed anything.</p>
<p>Cheers,<br>Ananya</p>""",
        red_flags=[
            dict(id="sender", target="sender", kind="green", title="Colleague on the real domain",
                 detail="ananya.rao@brightwave.tech, someone you just met with."),
            dict(id="context", kind="green", title="Expected and in context",
                 detail="It follows a meeting you attended and references specific discussion points."),
            dict(id="link", kind="green", title="Internal wiki link",
                 detail="https://wiki.brightwave.tech - our domain, and no login prompt beyond normal SSO."),
        ],
        explanation="Legitimate. Context is a strong signal: an email you expected, from someone you know, about something that just happened.",
    ),
    # 14 -----------------------------------------------------------------
    dict(
        title="Payslip – confirm direct deposit", category="Credential Harvesting", difficulty=2, is_phishing=True,
        sender_name="HR Payroll", sender_email="payroll@brightwave-hr.com",
        subject="Your December payslip is ready – confirm direct deposit details",
        preview="Due to a system migration, all employees must confirm their direct-deposit details before payroll runs…",
        received_at="Fri",
        body_html="""<p>Dear Employee,</p>
<p>Your December payslip is now available. <span data-flag="migration">Due to a payroll system migration, all employees must re-confirm their login and direct-deposit details</span> before the next payroll run.</p>
<p data-flag="threat">Employees who do not confirm by end of day may experience a delay in salary payment.</p>
<p class="cta-row"><a class="cta" style="background:#2b8a3e" href="https://brightwave-hr.com/payroll/sso-confirm" data-flag="link">View Payslip &amp; Confirm</a></p>
<p>HR Payroll Department</p>""",
        red_flags=[
            dict(id="sender", target="sender", title="Company name inside an external domain",
                 detail="'brightwave-hr.com' is not 'brightwave.tech'. Anyone can register a domain with our name in it."),
            dict(id="migration", title="'System migration' pretext",
                 detail="A believable reason to ask for credentials you'd never normally re-enter."),
            dict(id="threat", title="Salary-delay threat", detail="Money worries make people act fast."),
            dict(id="link", title="Login link off-domain", detail="Payslips live on hr.brightwave.tech, not brightwave-hr.com."),
        ],
        explanation="Payroll lures spike around pay day. Open the HR portal from your bookmarks rather than through an email link.",
        landing_type="credential", landing_brand="Brightwave HR Portal", landing_color="#2b8a3e",
    ),
]

DEMO_USERS = [
    ("Aarav Shah", "Engineering", 0.85), ("Meera Iyer", "Finance", 0.7), ("Rohan Gupta", "Engineering", 0.9),
    ("Sara Thomas", "Sales", 0.55), ("Vikram Nair", "Operations", 0.6), ("Ishita Bose", "HR", 0.75),
    ("Kabir Malhotra", "Sales", 0.45), ("Diya Reddy", "Marketing", 0.8),
]
