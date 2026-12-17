import random
from database import calculate_risk_flag, get_connection, init_db

# Realistic baseline budget ranges and vendor prefixes per category
CATEGORIES = {
    "Cloud Infrastructure": {
        "baseline_range": (120000, 320000),
        "vendors": [
            "Nimbus Cloud Corp", "Apex Infra Systems", "Skyline Compute",
            "Stratos Hosting", "Vertex Cloud Labs", "BluePeak Systems",
            "Vanguard Cloud Co", "CoreGrid Technologies", "Horizon DataOps",
            "Aether Cloudworks", "Ironclad Servers", "PulseCloud Solutions",
        ],
        "notes_normal": [
            "Includes 99.95% SLA and automated multi-region failover.",
            "Standard 3-year reserved instance pricing with migration support.",
            "Compliant with SOC 2 Type II and ISO 27001 hosting controls.",
        ],
        "notes_under": [
            "Quote excludes data egress fees and disaster recovery replication.",
            "Aggressive introductory pricing; year-2 renewal rates unstated.",
            "Staffing plan assumes offshore L1/L2 support only.",
        ],
        "notes_over": [
            "Includes dedicated bare-metal clusters beyond tender requirements.",
            "Premium 24/7 on-site TAM bundled into base infrastructure cost.",
            "High hardware markup compared to regional cloud benchmarks.",
        ],
    },
    "Campus Networking": {
        "baseline_range": (65000, 180000),
        "vendors": [
            "MetroFiber Networks", "LinkWave Telecom", "SwitchCraft IT",
            "SignalBridge Corp", "OmniNet Cabling", "ClearPath Wireless",
            "Beacon Fiber Group", "Nexus Routing Inc", "CopperLine Systems",
            "LanCore Engineering", "Broadband Forge", "TerraLink Networks",
        ],
        "notes_normal": [
            "Covers Wi-Fi 6E access points and Cat6A structured cabling.",
            "Includes 5-year hardware replacement warranty and site survey.",
            "Phased weekend cutover to avoid campus downtime.",
        ],
        "notes_under": [
            "Omits fiber trenching permits and core switch redundancy.",
            "Uses refurbished distribution switches without OEM support.",
            "No post-installation RF heatmap validation included.",
        ],
        "notes_over": [
            "Proposes enterprise core routers sized for 3x current campus load.",
            "Includes 24/7 NOC monitoring add-on not requested in RFP.",
            "Above-market labor rates for weekend installation.",
        ],
    },
    "Software Licensing": {
        "baseline_range": (40000, 150000),
        "vendors": [
            "BrightSeat Licensing", "SoftVault Partners", "Keystone Enterprise",
            "LicenseFlow Inc", "StackWise Resellers", "OptiSuite Global",
            "ClearTerm Software", "TrueUp Solutions", "ModularApps Co",
            "EnterpriseHub Ltd", "CloudSeat Direct", "Accord Software",
        ],
        "notes_normal": [
            "Volume academic/enterprise discount applied for 500 seats.",
            "Annual true-up flexibility with SSO and SAML 2.0 included.",
            "Standard 12-month enterprise agreement with training credits.",
        ],
        "notes_under": [
            "Covers base tier only; SSO and audit logs require paid upgrade.",
            "Seat count quoted for 350 users instead of 500 requested.",
            "1-year promotional discount with steep auto-renewal clause.",
        ],
        "notes_over": [
            "Bundles unused analytics add-on modules into mandatory tier.",
            "List-price quote without standard volume discount applied.",
            "Includes mandatory professional services onboarding package.",
        ],
    },
    "Security Audit": {
        "baseline_range": (30000, 110000),
        "vendors": [
            "ZeroTrust Advisors", "RedTeam Dynamics", "ShieldPoint Cyber",
            "CipherGuard Audit", "SentinelSec Group", "Aegis Compliance",
            "Bastion Risk Labs", "Vigilant InfoSec", "HexaShield Partners",
            "DeepScan Assurance", "LockLine Security", "FortressVerify",
        ],
        "notes_normal": [
            "Full penetration test, code review, and executive readout.",
            "CREST-certified testers with remediation re-testing included.",
            "Covers external perimeter, APIs, and IAM configuration.",
        ],
        "notes_under": [
            "Automated vulnerability scan only; no manual pen-testing.",
            "Excludes cloud IAM review and post-fix verification.",
            "Junior analyst team with limited production-hours window.",
        ],
        "notes_over": [
            "Includes continuous 6-month managed SIEM retainer.",
            "Rates reflect boutique incident-response tier pricing.",
            "Adds redundant compliance workshops outside audit scope.",
        ],
    },
}


def seed_database(target_count: int = 90) -> None:
    """Reset the bids table and insert realistic sample bids."""
    random.seed(42)  # Keep seeded data reproducible
    init_db()

    conn = get_connection()
    conn.execute("DELETE FROM bids")

    category_names = list(CATEGORIES.keys())
    rows = []

    for i in range(target_count):
        category = category_names[i % len(category_names)]
        cfg = CATEGORIES[category]

        vendor_base = cfg["vendors"][i % len(cfg["vendors"])]
        batch_num = (i // len(cfg["vendors"])) + 1
        vendor_name = vendor_base if batch_num == 1 else f"{vendor_base} #{batch_num}"

        low, high = cfg["baseline_range"]
        baseline = round(random.randint(low, high), -2)

        # Mix normal bids (~65%), underpriced (~18%), and overpriced (~17%)
        roll = random.random()
        if roll < 0.18:
            multiplier = random.uniform(0.55, 0.73)
            note = random.choice(cfg["notes_under"])
            tech_score = random.randint(50, 76)
            is_compliant = random.random() > 0.45
        elif roll < 0.35:
            multiplier = random.uniform(1.27, 1.55)
            note = random.choice(cfg["notes_over"])
            tech_score = random.randint(72, 98)
            is_compliant = random.random() > 0.15
        else:
            multiplier = random.uniform(0.82, 1.18)
            note = random.choice(cfg["notes_normal"])
            tech_score = random.randint(68, 96)
            is_compliant = random.random() > 0.12

        quoted_price = round(baseline * multiplier, -2)
        delivery_days = random.randint(14, 120)
        risk_flag = calculate_risk_flag(quoted_price, baseline)

        rows.append(
            (
                vendor_name,
                category,
                int(baseline),
                int(quoted_price),
                tech_score,
                delivery_days,
                is_compliant,
                risk_flag,
                note,
            )
        )

    conn.executemany(
        """
        INSERT INTO bids (
            vendor_name, tender_category, baseline_estimate, quoted_price,
            tech_score, delivery_days, is_compliant, risk_flag, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        rows,
    )
    conn.commit()
    conn.close()
    print(f"Seeded {len(rows)} vendor bids into bids.db")


if __name__ == "__main__":
    seed_database(90)
