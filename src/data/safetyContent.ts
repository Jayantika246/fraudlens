import { SafetyTopic } from "../types/fraudlens";

export const SECURITY_INSIGHTS: Array<{ title: string; body: string }> = [
  {
    title: "Never share your OTP with anyone",
    body: "One-time passcodes authorize outgoing transfers or account changes. No legitimate bank agent or merchant needs your OTP over a call or message.",
  },
  {
    title: "Receiving money never requires PIN approval",
    body: "You do not need to scan a QR code, approve a collect prompt, or enter your UPI PIN to receive funds into your bank account.",
  },
  {
    title: "Verify urgent account-block warnings independently",
    body: "Scammers rely on 2-hour deadlines to rush you. Always open your official banking app directly instead of tapping SMS links.",
  },
  {
    title: "Refuse remote screen-sharing apps",
    body: "Never install AnyDesk, TeamViewer, or unknown APK files when asked by a stranger claiming to help with a refund or KYC update.",
  },
  {
    title: "Verify payment requests before approving",
    body: "Read the payee name, amount, and 'Pay' vs 'Receive' wording carefully before entering any PIN.",
  },
];

export const SCAM_MESSAGE_PRESETS: Array<{ label: string; text: string }> = [
  {
    label: "Fake bank alert",
    text: "URGENT: Your bank account KYC has expired today. Your debit card & netbanking will be blocked in 2 hours. Update PAN immediately at http://verify-bank-kyc-portal.co/login to avoid penalty.",
  },
  {
    label: "UPI refund scam",
    text: "Hello Sir, your order #48291 refund of Rs. 2,499 is ready. Open your UPI app, accept the collect request from Merchant-Refund-Desk, and enter your UPI PIN to receive the amount instantly.",
  },
  {
    label: "OTP request",
    text: "Hi, I accidentally sent Rs. 5,000 to your number by mistake. Please share the 6-digit OTP you just received so my bank can reverse the entry.",
  },
  {
    label: "Fake job offer",
    text: "Congratulations! You are shortlisted for a remote data-review role paying Rs. 3,500/day. Pay a refundable Rs. 1,250 security & kit registration fee today via UPI to confirm your slot.",
  },
  {
    label: "Suspicious investment offer",
    text: "VIP Trading Circle: Turn Rs. 10,000 into Rs. 45,000 in 48 hours with 100% guaranteed zero-loss institutional signals! Join our private Telegram group before spots close tonight.",
  },
];

export const DETECTIVE_EXAMPLE_PROMPTS: string[] = [
  "Someone called me claiming to be from my bank.",
  "Someone asked me to share my OTP.",
  "I received a QR code to receive money.",
  "I was offered a job that requires an upfront payment.",
  "Someone asked me to install an app to access my bank.",
  "I received a suspicious investment offer.",
  "A stranger is asking me to approve a UPI request.",
  "I received a refund link from an unknown person.",
];

export const SAFETY_TOPICS: SafetyTopic[] = [
  {
    id: "upi-scams",
    title: "UPI Scams",
    shortIntro: "Tricks that exploit collect requests, fake payment screenshots, or rushed approvals on instant payment apps.",
    howItWorks:
      "Fraudsters send a 'Collect Request' disguised as a refund, prize, or marketplace payout, or send edited payment confirmation screenshots hoping you ship goods or transfer money back without checking your bank balance.",
    warningSigns: [
      "Receiving a payment approval prompt when you expected to be paid",
      "Urgent pressure to approve before a 'session expires'",
      "Payee handle looks generic or unrelated to the company",
    ],
    suspiciousExample:
      "A buyer says they sent extra money by mistake and asks you to approve a UPI collect prompt to return the difference.",
    whatToDo: [
      "Decline any unexpected collect request immediately.",
      "Check your actual bank balance inside your bank or UPI app, not SMS or screenshots.",
    ],
    howToPrevent: [
      "Remember that receiving money is passive—only sending money requires your PIN.",
      "Disable auto-accept or verify merchant names every time.",
    ],
  },
  {
    id: "otp-scams",
    title: "OTP Scams",
    shortIntro: "Social engineering aimed at tricking you into reading aloud or forwarding a one-time passcode.",
    howItWorks:
      "An attacker initiates a login, card payment, or SIM/wallet transfer using your phone number, then calls pretending to be a courier, customer care agent, or acquaintance who sent an SMS by mistake.",
    warningSigns: [
      "Someone asks for a 4-to-6 digit code 'just to cancel an order' or 'verify delivery'",
      "The SMS itself states 'Do not share this OTP with anyone'",
      "Caller rushes you while staying on the line",
    ],
    suspiciousExample:
      "A caller claims your parcel cannot be delivered unless you read back the verification code sent to your phone.",
    whatToDo: [
      "Hang up immediately and never read any SMS code aloud.",
      "Check recent account logins or card alerts in your official banking app.",
    ],
    howToPrevent: [
      "Treat OTPs like your ATM PIN—never share them with anyone, including support staff.",
    ],
  },
  {
    id: "qr-scams",
    title: "QR Code Scams",
    shortIntro: "Using outgoing payment QR codes under the false claim that scanning one deposits money.",
    howItWorks:
      "Scammers send an image of a QR code over WhatsApp or chat—often labeled with an amount like '₹5,000 Cashback'—claiming scanning it will credit your account. In reality, scanning initiates a debit from your wallet.",
    warningSigns: [
      "Someone asks you to scan a QR code to receive a refund, rent deposit, or prize",
      "Your UPI app shows a 'Pay' screen and asks for your PIN",
    ],
    suspiciousExample:
      "An online marketplace buyer sends a QR code saying, 'Scan this to receive your ₹12,000 advance.'",
    whatToDo: [
      "Stop before entering your PIN and close the payment screen.",
      "Tell the other party to pay using your own static receive QR or bank details.",
    ],
    howToPrevent: [
      "Never scan a third party's QR code when you are supposed to be the recipient.",
    ],
  },
  {
    id: "phishing",
    title: "Phishing Links & Lookalike Sites",
    shortIntro: "Deceptive SMS, WhatsApp, or email links leading to fake banking or KYC portals.",
    howItWorks:
      "Attackers buy domains that mimic real banks (using extra hyphens or unfamiliar endings) and send urgent alerts about rewards, electricity disconnections, or KYC blocks to steal net-banking logins and card numbers.",
    warningSigns: [
      "Shortened URLs (bit.ly, tinyurl) or misspelled bank domains",
      "Requests for full card number, CVV, ATM PIN, and net-banking password together",
      "Urgent threats of service disconnection tonight",
    ],
    suspiciousExample:
      "'Your electricity connection will be disconnected at 9 PM. Update bill via bit.ly/bill-pay-now.'",
    whatToDo: [
      "Do not tap the link or submit any details.",
      "Verify bills or KYC directly in your official provider app.",
    ],
    howToPrevent: [
      "Bookmark official banking URLs and inspect domain names carefully.",
    ],
  },
  {
    id: "fake-bank-support",
    title: "Fake Bank Customer Support",
    shortIntro: "Impersonators posing as fraud-prevention or relationship managers using spoofed numbers.",
    howItWorks:
      "Scammers often seed fake helpline numbers into search results or social media replies. When you call—or when they call you—they sound polished and claim your account has suspicious activity that needs 'remote verification'.",
    warningSigns: [
      "Helpline number found via random web search ads or social media comments",
      "Caller asks you to move funds to a 'safe account' or share credentials",
      "Caller gets defensive if you offer to call back via the number on your card",
    ],
    suspiciousExample:
      "A caller says ₹49,000 is about to be debited and asks for your card expiry and OTP to block it.",
    whatToDo: [
      "Disconnect and call the official helpline printed on the back of your debit/credit card or inside your official banking app.",
    ],
    howToPrevent: [
      "Only save customer care numbers from your bank's verified website or physical card.",
    ],
  },
  {
    id: "fake-refund-scams",
    title: "Fake Refund Scams",
    shortIntro: "Fraudulent refund promises for canceled tickets, e-commerce orders, or failed transactions.",
    howItWorks:
      "When you search online for a refund helpline or receive a fake 'refund ready' message, scammers send a link or screen-sharing request claiming they need to verify your account to credit the refund.",
    warningSigns: [
      "Asked to pay a small 'verification' ₹1 or ₹10 transaction first",
      "Asked to enter your PIN to claim a refund",
      "Unverified WhatsApp accounts claiming to represent airlines or stores",
    ],
    suspiciousExample:
      "A support agent on WhatsApp sends a form asking for card details so your ₹1,800 flight refund can be processed.",
    whatToDo: [
      "Track refunds strictly inside the official merchant app where you placed the order.",
    ],
    howToPrevent: [
      "Legitimate refunds return automatically to the original payment method without extra links or PIN entry.",
    ],
  },
  {
    id: "investment-scams",
    title: "Investment & Guaranteed-Return Scams",
    shortIntro: "Fake trading groups, crypto doubling schemes, and task-based profit traps.",
    howItWorks:
      "Victims are added to Telegram or WhatsApp groups showing fabricated profit screenshots. Small initial withdrawals may succeed to build trust before large deposits are locked behind fake 'tax' or 'unlock' fees.",
    warningSigns: [
      "Promises of guaranteed, risk-free, or unusually high daily/weekly returns",
      "Pressure to deposit quickly into personal bank accounts or unknown apps",
      "Requests to pay extra fees just to withdraw your own balance",
    ],
    suspiciousExample:
      "A group admin offers 'VIP institutional signals' promising 4x returns in 72 hours with zero risk.",
    whatToDo: [
      "Stop sending additional funds—paying 'withdrawal taxes' does not unlock trapped money.",
      "Preserve chat logs and bank receipts and report promptly.",
    ],
    howToPrevent: [
      "Use regulated, registered brokers and never trust unsolicited profit screenshots.",
    ],
  },
  {
    id: "fake-job-scams",
    title: "Fake Job & Task Scams",
    shortIntro: "Remote work or review-task offers that demand registration fees or prepaid 'merchants' deposits.",
    howItWorks:
      "Attackers offer easy part-time income (liking videos, reviewing hotels, data entry). After a small initial payout, they require escalating 'security deposits' or 'task recharge' payments to unlock higher earnings.",
    warningSigns: [
      "Upfront payment required for training, kits, ID cards, or 'task levels'",
      "High daily pay promised with no interview or formal employment contract",
      "Communication strictly over WhatsApp or Telegram",
    ],
    suspiciousExample:
      "An HR message promises ₹4,000/day for simple rating tasks after a refundable ₹1,500 activation transfer.",
    whatToDo: [
      "Do not pay any deposit or fee to secure employment.",
      "Verify job openings on the company's official careers page.",
    ],
    howToPrevent: [
      "Legitimate employers pay employees—they never ask candidates to transfer funds to start working.",
    ],
  },
  {
    id: "identity-theft",
    title: "Identity Theft & Document Misuse",
    shortIntro: "Unauthorized use of PAN, Aadhaar, selfies, or leaked credentials to open accounts or loans.",
    howItWorks:
      "Scammers collect identity documents via fake loan apps, rental listings, or job forms, then use them to apply for instant credit or SIM swaps.",
    warningSigns: [
      "Unrecognized credit inquiries or loan alerts on your credit report",
      "Sudden loss of mobile network signal (possible SIM swap)",
      "Requests for clear photos of ID cards over unverified chat apps",
    ],
    suspiciousExample:
      "An unverified loan website asks for PAN, bank statements, and contact permissions before showing terms.",
    whatToDo: [
      "Check your credit report periodically and contact your telecom provider immediately if your SIM unexpectedly loses signal.",
    ],
    howToPrevent: [
      "Share masked identity documents where permitted and avoid sideloading unverified loan apps.",
    ],
  },
  {
    id: "remote-access-scams",
    title: "Remote-Access App Scams",
    shortIntro: "Tricking victims into installing screen-sharing software so attackers can view or control banking apps.",
    howItWorks:
      "Pretending to fix a KYC error, SIM issue, or refund failure, the caller guides you to install AnyDesk, TeamViewer, QuickSupport, or a malicious APK, then watches you log into your bank or reads incoming OTP notifications.",
    warningSigns: [
      "Any stranger instructing you to download a screen-sharing app or APK file",
      "Requesting a 9-digit remote access code",
      "Asking you to open your banking app while screen sharing is active",
    ],
    suspiciousExample:
      "A caller asks you to install a 'Bank Support Assist' app from the Play Store and read out the session ID.",
    whatToDo: [
      "Disconnect Wi-Fi/mobile data immediately, uninstall the remote-access app, and contact your bank from another device if needed.",
    ],
    howToPrevent: [
      "Never grant remote screen control to anyone outside trusted, verified IT support you initiated.",
    ],
  },
];
