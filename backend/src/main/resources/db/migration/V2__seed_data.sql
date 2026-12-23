-- Ingenium Drives — Seed Data (Flyway V2)
-- Note: Company identity & product families are verified from ingeniumdrives.in.
-- Pricing, stock counts, and indicative specs marked is_demo_data = TRUE are demonstration values
-- and should be updated by Ingenium Drives administrators via the Admin Dashboard.

INSERT INTO roles (name, description) VALUES
('CUSTOMER', 'Authenticated customer able to shop, submit RFQs, and view quotations'),
('SALES', 'Sales engineer able to manage RFQs, quotations, and orders'),
('ADMIN', 'Administrator able to manage catalogue, content, orders, and RFQs'),
('SUPER_ADMIN', 'Full platform administrator including user & role management');

-- Product Categories (verified families from ingeniumdrives.in)
INSERT INTO product_categories (name, slug, description, display_order, filter_attributes, image_url) VALUES
('Planetary Gearboxes', 'planetary-gearboxes', 'Precision high-torque S38, S44, and S58 series planetary gearboxes engineered for robotics, AGVs, and industrial automation.', 1, 'series,gear_ratio,shaft_config,torque_rating', '/images/cat-gearbox.svg'),
('BLDC Motors', 'bldc-motors', 'Brushless DC inrunner and outrunner motors delivering high efficiency and power density for dynamic motion systems.', 2, 'motor_type,voltage_v,rpm_range,power_rating', '/images/cat-bldc.svg'),
('DC Motors', 'dc-motors', 'Reliable brushed DC motors compatible with standard planetary and custom mounting interfaces.', 3, 'motor_type,voltage_v,rpm_range,power_rating', '/images/cat-dc.svg'),
('Geared Motors', 'geared-motors', 'Integrated brushed and brushless planetary geared motor assemblies built for high-load drive trains.', 4, 'series,motor_type,voltage_v,torque_rating,gear_ratio', '/images/cat-geared.svg'),
('Gearbox Accessories', 'gearbox-accessories', 'Precision mounting flanges, couplers, dummy shafts, hubs, and hardware for S38, S44, and S58 drives.', 5, 'series,shaft_config', '/images/cat-accessories.svg'),
('Mobile Robot Kits', 'mobile-robot-kits', 'Pre-engineered mobile robotic drive kits, belt-driven chassis, and AGV/AMR prototyping platforms.', 6, 'voltage_v,torque_rating', '/images/cat-robot.svg'),
('Batteries', 'batteries', 'High-discharge battery packs and power solutions sized for mobile robotics and industrial drive prototypes.', 7, 'voltage_v,power_rating', '/images/cat-battery.svg'),
('Electronics', 'electronics', 'Electronic speed controllers (ESCs), motor drivers, and control accessories for automation builds.', 8, 'voltage_v,power_rating', '/images/cat-electronics.svg');

-- Products (using real Ingenium Drives series names; indicative pricing/stock marked is_demo_data = TRUE)
INSERT INTO products (category_id, name, slug, sku, short_description, description, base_price, series, motor_type, voltage_v, rpm_range, torque_rating, power_rating, gear_ratio, shaft_config, featured, published, is_demo_data, seo_title, seo_description) VALUES
(1, 'S38 Planetary Gearbox — 23:1', 's38-planetary-gearbox-23-1', 'ID-GB-S38-23',
 'Compact S38 series planetary gearbox engineered for brushed and brushless robotics motors.',
 'The S38 series planetary gearbox is designed for compact space constraints in autonomous robotics, competitive builds, and light automation. Features high-strength steel alloy gears with optional high-tensile (H.T.) steel or Grade 5 Titanium output shaft configurations. Indicative specifications and pricing shown for demonstration; confirm final build specs with our Pune engineering team.',
 3490.00, 'S38', 'Universal Mount', NULL, NULL, 'Up to 120 kg-cm (series ref.)', NULL, '23:1', 'D-Shaft / Keyed (H.T. Steel or Ti)', TRUE, TRUE, TRUE,
 'S38 Planetary Gearbox 23:1 | Ingenium Drives', 'Compact high-torque S38 planetary gearbox for robotics and automation.'),

(1, 'S44 Planetary Gearbox — 19:1', 's44-planetary-gearbox-19-1', 'ID-GB-S44-19',
 'Versatile mid-range heavy-duty S44 series planetary gearbox for RS775/Johnson brushed and BLDC motors.',
 'Our flagship S44 mid-range planetary gearbox balances compact packaging with heavy load capacity. Compatible with standard brushed motors (such as Johnson, RS550, RS775, RZ735) and brushless inrunner/outrunner motors. Ideal for mobile robots, combat platforms, and medium-scale automation drives. Prices and stock are indicative demonstration entries.',
 4290.00, 'S44', 'Universal Mount', NULL, NULL, 'Heavy-duty mid-range', NULL, '19:1', 'Hardened H.T. Steel Shaft', TRUE, TRUE, TRUE,
 'S44 Planetary Gearbox 19:1 | Ingenium Drives', 'Mid-range heavy-duty S44 planetary gearbox compatible with brushed and BLDC motors.'),

(1, 'S58 Planetary Gearbox — 10:1', 's58-planetary-gearbox-10-1', 'ID-GB-S58-10',
 'High-torque S58 series precision planetary gearbox built for demanding industrial and AMR drive applications.',
 'Engineered for high-torque, high-precision industrial and autonomous mobile robot drive trains, the S58 series pairs seamlessly with high-power outrunner BLDC motors. Features precision steel alloy gearing for substantial load capacities. Contact sales@ingeniumdrives.in for formal datasheet confirmation and OEM volume pricing.',
 7890.00, 'S58', 'BLDC Outrunner Mount', NULL, NULL, 'Up to 210–240 kg-cm (ref.)', NULL, '10:1', 'Keyed High-Tensile Steel', TRUE, TRUE, TRUE,
 'S58 Planetary Gearbox 10:1 | Ingenium Drives', 'High-torque S58 planetary gearbox for industrial automation and AMR drives.'),

(4, 'S38 P223 Brushless Planetary Geared Motor', 's38-p223-bldc-geared-motor', 'ID-GM-S38-P223',
 'Integrated S38 planetary gearbox paired with a compact brushless DC motor for agile high-torque drives.',
 'Factory-coupled S38 P223 brushless planetary geared motor combining precision reduction gearing with high-efficiency BLDC performance. Built for demanding mobile robot drive trains where power-to-weight ratio matters. Indicative pricing/stock shown — request an RFQ for exact winding and shaft customization.',
 8950.00, 'S38', 'BLDC', '24V', '500–1250 RPM (ref.)', '120–135 kg-cm (ref.)', 'Demo — verify with sales', '23:1', 'H.T. Steel / Titanium option', TRUE, TRUE, TRUE,
 'S38 P223 Brushless Planetary Geared Motor | Ingenium Drives', 'Compact high-torque brushless planetary geared motor by Ingenium Drives.'),

(4, 'S58 P210 Brushless Planetary Geared Motor', 's58-p210-bldc-geared-motor', 'ID-GM-S58-P210',
 'High-power S58 planetary gearbox integrated with a C5055-class outrunner BLDC motor.',
 'Top-tier S58 P210 brushless planetary geared motor assembly engineered for heavy AGV/AMR prototypes, material handling rigs, and high-torque industrial motion. Features alloy steel planetary gears and robust mounting geometry. Indicative pricing shown for demo platform.',
 16490.00, 'S58', 'BLDC Outrunner', '24V–48V', 'Confirm via RFQ', '210–240 kg-cm (ref.)', 'Demo — verify with sales', '10:1', 'Hardened H.T. Steel Keyed', TRUE, TRUE, TRUE,
 'S58 P210 Brushless Planetary Geared Motor | Ingenium Drives', 'Heavy-duty S58 P210 brushless planetary geared motor for AGV/AMR applications.'),

(4, 'S44 Brushed Planetary Geared Motor (RS775)', 's44-rs775-brushed-geared-motor', 'ID-GM-S44-775',
 'Reliable S44 planetary gearbox coupled with an RS775-class brushed DC motor.',
 'Cost-effective high-torque geared motor combining the versatile S44 planetary gearbox with an RS775-series brushed DC motor. Suitable for rapid prototyping, educational robotics, and light-duty automation fixtures. Indicative demo data — confirm exact voltage/ratio before ordering.',
 5490.00, 'S44', 'Brushed DC', '12V–24V', 'Confirm via RFQ', 'Indicative (demo)', 'Demo — verify with sales', '19:1', 'Hardened H.T. Steel', TRUE, TRUE, TRUE,
 'S44 RS775 Brushed Geared Motor | Ingenium Drives', 'Brushed DC planetary geared motor combining S44 gearbox and RS775 motor.'),

(2, 'Industrial BLDC Outrunner Motor (5055 Class)', 'bldc-outrunner-5055-class', 'ID-BLDC-5055',
 'High-torque outrunner brushless DC motor designed for S58 planetary gearbox integration.',
 'Brushless DC outrunner motor selected for pairing with Ingenium Drives S58 planetary gearboxes and custom drive assemblies. Demonstration catalog entry — contact our engineering team for exact KV, voltage, and thermal curves.',
 5990.00, 'S58', 'BLDC Outrunner', '24V', 'Confirm KV via RFQ', 'Confirm via RFQ', 'Demo — verify with sales', NULL, 'Smooth / Keyed', FALSE, TRUE, TRUE,
 'BLDC Outrunner Motor 5055 Class | Ingenium Drives', 'High-torque brushless DC outrunner motor for custom drive solutions.'),

(3, 'Brushed DC Motor (Johnson / RS775 Class)', 'brushed-dc-motor-rs775-class', 'ID-DC-775',
 'Dependable brushed DC base motor for S38 and S44 planetary gearbox assemblies.',
 'Compact brushed DC motor compatible with Ingenium Drives planetary gearbox adapter plates. Ideal for mobile robot builds, actuators, and bench testing. Demonstration catalog entry.',
 1190.00, 'S44', 'Brushed DC', '12V', 'Confirm via RFQ', 'Confirm via RFQ', 'Demo — verify with sales', NULL, '5mm Round Shaft', FALSE, TRUE, TRUE,
 'Brushed DC Motor RS775 Class | Ingenium Drives', 'Reliable brushed DC motor compatible with S38/S44 planetary gearboxes.'),

(5, 'S38/S44/S58 Mounting Flange & Coupling Kit', 'planetary-mounting-flange-kit', 'ID-ACC-FLG-01',
 'Precision-machined adapter flange, shaft coupling, and dummy shaft hardware kit.',
 'Modular mounting flange and hardware kit engineered to simplify motor-to-gearbox alignment and wheel hub attachment for S38, S44, and S58 series assemblies. Demo entry.',
 1250.00, 'S44', 'Accessory', NULL, NULL, NULL, NULL, NULL, 'Modular Bolt Circle', FALSE, TRUE, TRUE,
 'Planetary Gearbox Mounting Flange Kit | Ingenium Drives', 'Adapter flanges, couplers, and dummy shafts for Ingenium Drives gearboxes.'),

(6, 'Modular Mobile Robot Drive Kit (4WD)', 'modular-mobile-robot-drive-kit', 'ID-KIT-MR-4WD',
 'Complete mobile robotics drive platform kit for prototyping AGV, AMR, and competition builds.',
 'Demonstration entry representing Ingenium Drives mobile robot kits (chain-drive / belt-drive / wheeled configurations). Contact sales@ingeniumdrives.in to tailor payload, ground clearance, and motor series.',
 28500.00, 'S44', 'Configurable', '24V', 'Configurable', 'Application-specific', 'Configurable', 'Configurable', 'Hub Mount', TRUE, TRUE, TRUE,
 'Modular Mobile Robot Drive Kit | Ingenium Drives', 'Mobile robotics drive kit for AGV, AMR, and autonomous prototyping.'),

(7, '24V Industrial Drive Battery Pack (Demo)', '24v-industrial-drive-battery-pack', 'ID-BAT-24V-DEMO',
 'High-discharge 24V rechargeable battery pack template for mobile robot drive systems.',
 'Demonstration catalog item representing Ingenium Drives battery solutions for automation and mobile robotics. Exact chemistry, BMS rating, and Ah capacity confirmed on formal quotation.',
 11900.00, 'Power', 'Battery Pack', '24V', NULL, NULL, 'Confirm Ah via RFQ', NULL, 'XT90 / Anderson', FALSE, TRUE, TRUE,
 '24V Drive Battery Pack | Ingenium Drives', 'Power solutions for mobile robotics and automation drives.'),

(8, 'Industrial Brushless ESC Controller (Demo)', 'industrial-bldc-esc-controller', 'ID-ELC-ESC-DEMO',
 'Electronic speed controller (ESC) sized for high-current BLDC robotics and drive motors.',
 'Demonstration catalog item representing ESC and motor driver electronics offered by Ingenium Drives. Specify peak current, input voltage, and control interface (PWM/CAN/UART) via RFQ.',
 3250.00, 'Electronics', 'BLDC Controller', '24V–48V', NULL, NULL, 'Confirm A rating via RFQ', NULL, 'Terminal / Harness', FALSE, TRUE, TRUE,
 'Brushless ESC Controller | Ingenium Drives', 'Electronic speed controllers for BLDC drive systems.');

-- Product Images (clean local industrial SVG artwork)
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, '/images/cat-gearbox.svg', 'S38 Planetary Gearbox', TRUE, 1),
(2, '/images/cat-gearbox.svg', 'S44 Planetary Gearbox', TRUE, 1),
(3, '/images/cat-gearbox.svg', 'S58 Planetary Gearbox', TRUE, 1),
(4, '/images/cat-geared.svg', 'S38 P223 BLDC Geared Motor', TRUE, 1),
(5, '/images/cat-geared.svg', 'S58 P210 BLDC Geared Motor', TRUE, 1),
(6, '/images/cat-geared.svg', 'S44 RS775 Brushed Geared Motor', TRUE, 1),
(7, '/images/cat-bldc.svg', 'BLDC Outrunner Motor', TRUE, 1),
(8, '/images/cat-dc.svg', 'Brushed DC Motor', TRUE, 1),
(9, '/images/cat-accessories.svg', 'Mounting Flange Kit', TRUE, 1),
(10, '/images/cat-robot.svg', 'Mobile Robot Kit', TRUE, 1),
(11, '/images/cat-battery.svg', '24V Battery Pack', TRUE, 1),
(12, '/images/cat-electronics.svg', 'BLDC ESC Controller', TRUE, 1);

-- Product Variants
INSERT INTO product_variants (product_id, variant_name, sku, price_delta, stock_quantity, attribute_json) VALUES
(1, 'H.T. Steel Alloy Shaft', 'ID-GB-S38-23-HT', 0.00, 18, '{"shaft":"H.T. Steel Alloy"}'),
(1, 'Grade 5 Titanium Shaft', 'ID-GB-S38-23-TI', 1600.00, 6, '{"shaft":"Grade 5 Titanium"}'),
(2, 'Ratio 19:1 — Standard H.T. Shaft', 'ID-GB-S44-19-STD', 0.00, 22, '{"ratio":"19:1"}'),
(2, 'Ratio 4:1 — High Speed', 'ID-GB-S44-04-HS', -200.00, 10, '{"ratio":"4:1"}'),
(2, 'Ratio 85:1 — Ultra High Torque', 'ID-GB-S44-85-HT', 900.00, 8, '{"ratio":"85:1"}'),
(3, 'Ratio 10:1 — Keyed Steel Shaft', 'ID-GB-S58-10-KEY', 0.00, 12, '{"ratio":"10:1"}');

-- Product Specifications (configurable EAV rows)
INSERT INTO product_specifications (product_id, spec_group, spec_key, spec_value, unit, filterable, display_order) VALUES
(1, 'Mechanical', 'Series', 'S38', '', TRUE, 1),
(1, 'Mechanical', 'Gear Ratio', '23:1', '', TRUE, 2),
(1, 'Mechanical', 'Gear Material', 'High-Strength Steel Alloy', '', FALSE, 3),
(1, 'Mechanical', 'Shaft Options', 'H.T. Steel / Grade 5 Titanium', '', TRUE, 4),
(2, 'Mechanical', 'Series', 'S44', '', TRUE, 1),
(2, 'Mechanical', 'Gear Ratio Options', '4:1, 19:1, 85:1', '', TRUE, 2),
(2, 'Mechanical', 'Motor Compatibility', 'Johnson, RS550, RS775, RZ735, BLDC', '', FALSE, 3),
(3, 'Mechanical', 'Series', 'S58', '', TRUE, 1),
(3, 'Mechanical', 'Gear Ratio', '10:1', '', TRUE, 2),
(3, 'Mechanical', 'Typical Pairing', 'High-power outrunner BLDC (e.g. C5055)', '', FALSE, 3),
(4, 'Performance', 'Torque Rating (ref.)', '120–135', 'kg-cm', TRUE, 1),
(4, 'Performance', 'Speed Range (ref.)', '500–1250', 'RPM', TRUE, 2),
(5, 'Performance', 'Torque Rating (ref.)', '210–240', 'kg-cm', TRUE, 1),
(5, 'Mechanical', 'Series', 'S58', '', TRUE, 2);

-- Inventory (indicative demo stock)
INSERT INTO inventory (product_id, quantity_available, quantity_reserved, low_stock_threshold, lead_time_days, availability_status) VALUES
(1, 24, 2, 5, 5, 'IN_STOCK'),
(2, 40, 4, 8, 5, 'IN_STOCK'),
(3, 12, 1, 4, 7, 'IN_STOCK'),
(4, 9, 1, 3, 7, 'IN_STOCK'),
(5, 6, 0, 2, 10, 'LOW_STOCK'),
(6, 15, 0, 4, 5, 'IN_STOCK'),
(7, 20, 0, 5, 7, 'IN_STOCK'),
(8, 50, 0, 10, 3, 'IN_STOCK'),
(9, 30, 0, 5, 4, 'IN_STOCK'),
(10, 4, 0, 2, 14, 'MADE_TO_ORDER'),
(11, 8, 0, 3, 7, 'IN_STOCK'),
(12, 16, 0, 4, 5, 'IN_STOCK');

-- Industries (verified sectors served)
INSERT INTO industries (name, slug, summary, description, applications, display_order) VALUES
('Robotics', 'robotics', 'High-torque planetary gearboxes, mobile robot kits, and brushless drive assemblies for autonomous and competitive robotics.', 'Ingenium Drives supplies robust steel-alloy planetary gearboxes and modular motor couplings built to withstand high shock loads and continuous duty cycles.', 'Autonomous robots, robotic arms, competition platforms, research prototypes', 1),
('Autonomous Mobile Robots (AMR)', 'autonomous-mobile-robots', 'Compact, high-efficiency BLDC geared drive trains sized for warehouse and factory AMR platforms.', 'Custom-ratio planetary drives paired with brushless motors deliver smooth low-speed control and dependable torque density for differential and omni drive bases.', 'Warehouse AMRs, intra-logistics carts, floor navigation platforms', 2),
('AGV & Material Handling', 'agv-material-handling', 'Heavy-duty S58 series and custom drive solutions for Automated Guided Vehicles and tow-tractors.', 'High-tensile steel shafts and configurable mounting flanges allow rapid integration into material-handling chassis and conveyor transfers.', 'Tugger AGVs, pallet movers, conveyor drive stations, lift modules', 3),
('Industrial Automation', 'industrial-automation', 'Reliable electric motors, geared drives, and control electronics for special-purpose machines (SPMs).', 'From prototype bench builds to small-batch OEM production, our Pune facility supports tailored ratios, shaft geometry, and motor pairings.', 'SPMs, indexing tables, automated feeders, test rigs', 4),
('Manufacturing', 'manufacturing', 'Durable power transmission components engineered for demanding shop-floor environments.', 'We partner with OEMs and machine builders across Pune and India to deliver consistent mechanical interfaces and rapid engineering support.', 'Assembly lines, inspection fixtures, dispensing gantries', 5),
('Logistics & Packaging', 'logistics-packaging', 'Compact geared motor solutions for sorting, conveying, and packaging equipment.', 'Precision planetary reductions help reduce footprint while maintaining reliable torque output across continuous shifts.', 'Parcel sorters, sealing stations, labeling machines', 6);

-- Projects (clearly marked as demonstration case-study templates)
INSERT INTO projects (title, slug, application, overview, challenge, solution, specifications, related_product_skus, is_demo_data, published, display_order) VALUES
('Warehouse AMR Differential Drive Module (Demo)', 'warehouse-amr-drive-module-demo', 'AMR / Material Handling',
 'Demonstration project template illustrating a compact dual-wheel differential drive integration using S58-class planetary gearing and BLDC motors.',
 'Deliver high starting torque within a constrained chassis envelope while maintaining smooth low-speed controllability.',
 'Paired precision planetary reduction gearboxes with matched BLDC outrunner motors and modular mounting flanges for simplified maintenance.',
 'Voltage: 24V–48V (indicative) | Series: S58 | Duty: Configurable via RFQ', 'ID-GB-S58-10,ID-GM-S58-P210', TRUE, TRUE, 1),
('Compact Mobile Robotics Chassis Kit (Demo)', 'compact-mobile-robotics-chassis-demo', 'Robotics',
 'Demonstration project template showcasing S38/S44 planetary geared drives integrated into a rapid-prototyping mobile robot base.',
 'Balance shock-load durability with fast assembly and serviceability for field testing and research teams.',
 'Standardized bolt-circle mounting flanges and interchangeable H.T. steel output shafts allow teams to swap ratios without redesigning the frame.',
 'Series: S38 / S44 | Shaft: H.T. Steel Alloy | Mounting: Modular flange', 'ID-GB-S38-23,ID-GB-S44-19,ID-ACC-FLG-01', TRUE, TRUE, 2),
('Custom SPM Rotary Actuator Drive (Demo)', 'custom-spm-rotary-actuator-demo', 'Industrial Automation',
 'Demonstration template for custom motor-gearbox integration in a special-purpose manufacturing fixture.',
 'Fit an existing mechanical envelope with a non-standard gear ratio and keyed output shaft.',
 'Collected torque, speed, and space constraints via the Smart Drive Configurator and prototyped a custom adapter flange with Pune engineering.',
 'Application: Custom SPM | Review: Engineering team sign-off required', 'ID-GB-S44-19,ID-ACC-FLG-01', TRUE, TRUE, 3);

-- Resources
INSERT INTO resources (title, category, description, file_url, file_type, file_size_label, related_product_sku, is_demo_data, published) VALUES
('S38 Series Planetary Gearbox — Overview Sheet (Placeholder)', 'Datasheets', 'Reference placeholder for S38 series dimensional and ratio datasheet. Replace with official PDF via Admin.', '/resources/placeholder-s38.txt', 'PDF', 'Contact Sales', 'ID-GB-S38-23', TRUE, TRUE),
('S44 Series Planetary Gearbox — Overview Sheet (Placeholder)', 'Datasheets', 'Reference placeholder for S44 series specifications and compatible motors. Replace with official PDF via Admin.', '/resources/placeholder-s44.txt', 'PDF', 'Contact Sales', 'ID-GB-S44-19', TRUE, TRUE),
('S58 Series Planetary Gearbox — CAD / STEP Request', 'CAD/STEP Files', 'Request verified 3D STEP / SolidWorks assemblies for S58, S44, and S38 series through our engineering team.', '/rfq', 'STEP', 'On Request', 'ID-GB-S58-10', TRUE, TRUE),
('Brushed vs Brushless (BLDC) Motors — Selection Primer', 'Technical Articles', 'Practical guide explaining efficiency, maintenance, controller requirements, and torque characteristics when choosing a motor.', '/configurator', 'GUIDE', 'Web Guide', NULL, FALSE, TRUE),
('Planetary Gearbox Mounting & Alignment Guide', 'Installation Guides', 'General best practices for shaft alignment, flange bolting, coupling selection, and thermal checks.', '/contact', 'GUIDE', 'On Request', 'ID-ACC-FLG-01', TRUE, TRUE);

-- FAQs
INSERT INTO faqs (question, answer, category, display_order) VALUES
('What products does Ingenium Drives manufacture and supply?', 'Ingenium Drives specializes in precision planetary gearboxes (S38, S44, and S58 series), brushed DC and brushless DC (BLDC) motors, integrated geared motors, gearbox mounting accessories, mobile robot kits, batteries, ESC electronics, and custom drive solutions.', 'Products', 1),
('Can you customize gear ratios, shafts, or motor mounts for our application?', 'Yes. Submit your load, speed, voltage, mounting, and space envelope requirements via our Request for Quotation (RFQ) page or Smart Drive Configurator. Our engineering team in Bhosari, Pune will review feasibility and prepare a tailored quotation.', 'Custom Solutions', 2),
('How can I request official CAD/STEP files or verified datasheets?', 'Official 3D STEP models and verified dimensional datasheets can be requested from any product page or via the Resources section by contacting sales@ingeniumdrives.in or submitting an RFQ.', 'Documentation', 3),
('Are the prices and stock quantities on this portal final?', 'Entries marked as Demo/Indicative are demonstration data for evaluation purposes. Formal B2B pricing, taxes, lead times, and stock availability are confirmed in your official quotation or order confirmation.', 'Orders & Pricing', 4),
('Where is Ingenium Drives located?', 'Our facility is located at PAP / J / 10/02, opposite Sharp auto, J-Block, MIDC, Bhosari, Pune, Pimpri-Chinchwad, Maharashtra 411026, India. Reach us at +91 77700 48249.', 'Company', 5);

-- Editable Site Content
INSERT INTO site_contents (content_key, title, body, section) VALUES
('about_intro', 'Precision Motion Engineering from Pune, India', 'Ingenium Drives is a technology-driven industrial motion and power transmission company based in MIDC Bhosari, Pune. We design, manufacture, and supply precision planetary gearboxes, brushed and brushless DC motors, mobile robot kits, and custom drive assemblies serving robotics, AGVs, AMRs, and special-purpose industrial automation.', 'about'),
('about_vision', 'Our Vision', 'To make reliable, customizable, and high-torque motion control solutions accessible to robotics innovators, OEM machine builders, and industrial automation teams across India and beyond.', 'about'),
('about_mission', 'Our Mission', 'Deliver dependable planetary gearboxes and integrated drive systems backed by practical engineering support, responsive B2B quoting, and continuous mechanical refinement.', 'about'),
('home_hero_subtitle', 'Hero Subtitle', 'Precision S38, S44, and S58 planetary gearboxes, brushed & BLDC motors, mobile robot kits, and custom drive solutions engineered in Bhosari, Pune.', 'home');
