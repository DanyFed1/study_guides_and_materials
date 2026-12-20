# The Data Warehouse Toolkit — Technical Knowledge Playbook

Ralph Kimball and Margy Ross, *The Data Warehouse Toolkit*, second edition, Wiley, 2002. References use printed page numbers. Add 26 to locate those pages in the supplied PDF. Worked examples and assessments are original applications of the cited material.

## CH01 | Dimensional Modeling Primer
**Mental model.** Operational systems record business activity. A dimensional presentation layer gives people consistent ways to filter and aggregate that activity across business processes.

### CH01-C01 | Facts, dimensions, and grain
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 16–23
**Knowledge.** Grain states what one fact row represents in business terms. Facts are measurements at that grain. Dimensions supply descriptive context and query labels. In a relational star, each ordinary dimension foreign key resolves to one dimension row, and many fact rows can share that key. The grain and dimension foreign keys serve different purposes. An essential event that has no numeric measure can still be counted as a row (CH12-C01).

![Date, Store, Product and Promotion each link to the sales line fact by a key. Quantity and net amount are on the central fact.](figures/star-schema.svg)

**Figure caption.** A star puts business context around one fact grain. Each key supplies one dimension row for the observed sale line.
**Figure source.** Original star-schema redraw based on Kimball and Ross, Fig. 1.4, printed p. 22. Promotion and line grain follow Fig. 2.3, p. 37.

### CH01-C02 | Additivity lives on each axis
**Priority.** Must know
**Topic.** Measurement
**Source.** pp. 16–18
**Knowledge.** An additive measure can be summed across all applicable dimensions. A semi-additive measure can be summed across some axes. End-of-day units on hand can be summed across locations for the same product and day, but summing successive days produces unit-days rather than ending stock. Ratios are generally nonadditive. Compute an aggregate ratio from summed components when the components have compatible definitions and units.

### CH01-P01 | Publish process data through a dimensional presentation layer
**Priority.** Must know
**Topic.** Warehouse architecture
**Source.** pp. 6–16, 24–27
**Rule type.** Recommended practice
**When applicable.** Reporting requires integrated analysis alongside operational workloads.
**Recommended action.** Separate source capture, staging and quality work, dimensional presentation, and user-facing access. Organize presentation around measurable business processes and publish reusable dimensions.
**Rationale.** Operational transaction paths and analytic queries have different needs. Cleansing and integration before publication yield consistent labels and measures while preserving a stable user-facing model.
**Exceptions.** Layers describe responsibilities. Relational stars and dimensional OLAP presentations can coexist. Physical deployment is a separate choice.
**Verification.** Reconcile representative measures back to inputs. Confirm user reports read supported presentation objects and use shared definitions.

![Operational events flow through staging and conformance into published process facts and then reports.](figures/warehouse-publication.svg)

**Figure caption.** Follow an observation from capture to analysis. Staging and publication are distinct data responsibilities.
**Figure source.** Original redraw based on Kimball and Ross, Fig. 1.1, printed p. 7.

### CH01-A01 | Averaging subgroup ratios
**Priority.** Must know
**Topic.** Measurement
**Source.** pp. 17–18
**Failure.** An unweighted average gives a small subgroup the same influence as a large subgroup, distorting the aggregate rate.
**Correction.** Store or derive the additive numerator and denominator, then divide their totals at the requested grain. Define how a zero denominator is reported.

### CH01-E01 | Roll up a fulfillment rate
**Priority.** Must know
**Topic.** Measurement
**Source.** pp. 16–18
**Scenario.** Region A shipped 9 of 10 orders on time. Region B shipped 45 of 90 on time. Find the overall rate.
**Step 1.** Align the on-time rule and reporting period before pooling the observations.
**Step 2.** Sum 54 on-time orders and 100 total orders. The combined rate is 54%. The arithmetic mean of the regional rates is 70% because it weights the two regions equally.
**Transfer.** Try recomputing the chainwide return rate in CH01-Q02.

### CH01-Q01 | Explain the star without drawing it
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 16–23
**Type.** Foundational concepts
**Difficulty.** Foundational
**Related.** CH01-C01
**Prompt.** What does a grain declaration tell you that a list of foreign keys cannot? Give an example.
**Answer.** It identifies the unit of observation. Product, location, and date keys can appear on both a sales-event fact and a closing inventory fact. One captures a sale line and can repeat that key combination. The other captures a product-location-day and should appear once per covered combination.

### CH01-Q02 | Diagnose a return rate
**Priority.** Must know
**Topic.** Measurement
**Source.** pp. 16–18
**Type.** Debugging and failure diagnosis
**Difficulty.** Intermediate
**Related.** CH01-C02, CH01-E01, CH01-A01
**Prompt.** One site has 4 returns per 20 orders and another has 18 per 180. An analyst reports 15% for the chain. Diagnose the result.
**Answer.** The analyst averaged the site rates. With compatible definitions and time windows the chain rate is (4 + 18) / (20 + 180) = 11%.
**Expected reasoning.** Identify both additive inputs and use chain totals as the numerator and denominator.
**Common mistakes.** Weighting by the number of sites or pooling periods with different refund windows.

## CH02 | Retail Sales
**Mental model.** Design from a measurable event outward. A checkout line is detailed enough to support store, product, calendar, and promotion questions that a daily total cannot answer.

### CH02-C01 | The checkout star
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 32–38, 50–53
**Knowledge.** One row represents one product line scanned at checkout. Quantity and extended monetary amounts are generally additive within compatible units and currencies. For a sales-weighted unit price, use total extended amount / total quantity when units and the denominator are meaningful. A receipt number is a degenerate dimension when its descriptive attributes already live in other dimensions. It remains on the fact to group lines into baskets.

![Receipt R102 has two lines, coffee 10 and tea 3. Receipt R103 has one coffee line, 5. R102 totals 13.](figures/checkout-grain.svg)

**Figure caption.** The same SKU can appear in several baskets. Receipt and line preserve both sales and let an analyst rebuild the basket.
**Figure source.** Original example based on Kimball and Ross, Fig. 2.3, printed p. 37, and degenerate transaction identifiers on pp. 50–51.

### CH02-C02 | Dimensions carry business language
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 38–46, 54–62
**Knowledge.** A day dimension exposes holidays, fiscal periods, and other calendar semantics. Flatten natural hierarchies such as SKU, brand, and category into a dimension so users can filter and group through one join. A warehouse-assigned surrogate identifies a dimension row independently of operational identifiers and their reuse. Retain the natural identifier to resolve incoming rows and distinguish it from the version key (CH04-P01).

### CH02-P01 | Decide process, grain, dimensions, and facts in order
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 30–38, 52–53
**Rule type.** Invariant
**When applicable.** Designing a dimensional fact for a measurable business process.
**Recommended action.** Name the process, state one row in business terms, select dimensions valid at that grain, and admit only measurements true of the same row. Design from the atomic source grain where available and in scope.
**Rationale.** Grain supplies the test for every proposed column. Atomic detail allows unanticipated rollups.
**Exceptions.** Explicitly document where source data is already summarized. Publish supplemental summaries as separate grains.
**Verification.** Challenge the row with two repeated scans of one SKU, returns if in scope, and an order-level charge. Check a source event can be traced and that rollups reconcile.

![The design starts with checkout sales, sets one scan line per row, selects date, store, product and promotion, then chooses quantity and extended amount.](figures/design-sequence.svg)

**Figure caption.** Each step narrows the next decision. Once the grain is a scan line, a measure has to make sense on that same row.
**Figure source.** Original redraw and retail example based on Kimball and Ross, Fig. 2.1, printed p. 32.

### CH02-D01 | Choose how to report promotion effectiveness
**Priority.** Should know
**Topic.** Coverage and causality
**Source.** pp. 46–50
**Decision.** Use applied promotion context to describe sales under promotional conditions. For eligible products that never sold, model the promotion coverage separately and compare against sales. For incremental lift, define a defensible estimate of what would have sold without the promotion.
**Trade-off.** Eligibility and observed sales support coverage analysis. Estimating causality additionally requires baseline assumptions and care about substitution, timing, and concurrent promotions.

### CH02-C03 | An explicit value for unknown or inapplicable context
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 39–41, 46–50, 58–62
**Knowledge.** Use defined dimension members for cases such as no promotion, an unknown product, or an inapplicable date role. This preserves a resolvable key and lets analysts recognize the subgroup in inner-join reports. Separate these meanings when they imply different data quality or business conditions.

### CH02-A01 | Separate dimension for each hierarchy level
**Priority.** Should know
**Topic.** Dimensional foundations
**Source.** pp. 54–58
**Failure.** An SKU, brand, and category key on the same retail fact can admit contradictory classifications and complicate queries. Snowflaked chains similarly add navigation and joins.
**Correction.** Store coherent descriptive levels together when they are properties of the same business entity at the dimension grain.

### CH02-E01 | Price and revenue across baskets
**Priority.** Must know
**Topic.** Grain and reconciliation
**Source.** pp. 34–38, 50–52
**Scenario.** One basket sells two items at 5 each and another sells three at 4 each, in the same currency.
**Step 1.** Keep basket identifiers with the two sale lines. Store extended amounts of 10 and 12 and quantities of 2 and 3.
**Step 2.** The realized price across the five items is (10 + 12) / (2 + 3) = 4.40. Group by receipt to recover basket totals.
**Transfer.** Decide how to handle an order-level charge in CH05-Q01.

### CH02-Q01 | Reject a misleading grain declaration
**Priority.** Must know
**Topic.** Dimensional foundations
**Source.** pp. 30–38
**Type.** Architecture and design
**Difficulty.** Intermediate
**Related.** CH02-C01, CH02-P01
**Prompt.** A proposed fact grain is “store, date, SKU”. The retailer wants both basket contents and daily sales. How would you redesign it?
**Answer.** Declare a scanned receipt line as the atomic grain. Preserve receipt ID and the means to distinguish lines, with product, store, day, and promotional context. Daily totals can be aggregated or exposed as a separate summary.
**Expected reasoning.** Recognize that many receipt lines share store, date, and SKU and that basket membership is unrecoverable from a daily total.
**Common mistakes.** Using receipt ID as a product attribute or adding basket counts directly across SKU groups.

### CH02-Q02 | Diagnose a missing promotion
**Priority.** Should know
**Topic.** Coverage and causality
**Source.** pp. 46–50
**Type.** Explain why
**Difficulty.** Intermediate
**Related.** CH02-D01, CH12-P01
**Prompt.** A promotion report lists only products with sales. How would you identify promoted products with zero sales?
**Answer.** Start from the eligible product-store-period set and compare with sales aggregated at compatible keys. Retain unmatched eligible combinations.
**Expected reasoning.** State the coverage grain and align promotion, store, product, and date scope before testing absence.
**Common mistakes.** Treating absence of transactions as evidence of ineligibility or using the promotion dimension alone as evidence that a specific store ran the promotion.

### CH02-Q03 | Keep history when an operational identifier is reused
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 58–62
**Type.** Cross-chapter problem-solving
**Difficulty.** Intermediate
**Related.** CH02-C02, CH02-C03, CH04-P01
**Prompt.** Two source systems both use product code 481. One system later reassigns that code to a different product. What is required to resolve facts consistently?
**Answer.** Track source and time-qualified identifiers to resolve a durable identity and appropriate dimension version. Keep surrogate keys on published facts. Use a defined exception for unresolved references and repair them once the cross-reference is known.
**Expected reasoning.** Distinguish identifier reuse from an attribute change on one entity. Test both a late event and a same-code collision across sources.
**Common mistakes.** Assuming a surrogate fixes unresolved identity mapping or using the currently assigned product for past events.

## CH03 | Inventory
**Mental model.** Movement, point-in-time state, and lifecycle progress are different observations. Coordinate their dimensions through a warehouse bus so analysts can compare them without changing what each row means.

### CH03-C01 | Three complementary fact grains
**Priority.** Must know
**Topic.** Fact table patterns
**Source.** pp. 69–76
**Knowledge.** Inventory transactions record movements and their reasons. Periodic snapshots record measures such as quantity on hand for a product and location at regular intervals, including covered periods with no movement. An accumulating snapshot follows a finite inventory lot or pipeline entity through predictable milestones and is updated as those milestones occur. See CH05-C01 for order fulfillment.

![One stock example shows irregular movement events, daily closing balances, and one lot record spanning multiple milestone dates.](figures/inventory-fact-grains.svg)

**Figure caption.** Use transactions for change, periodic snapshots for regular state, and an accumulating snapshot for the progress of a finite workflow.
**Figure source.** Original comparison of Kimball and Ross, Figs. 3.2, 3.4 and 3.5, printed pp. 70, 74 and 76.

### CH03-C02 | Bus matrix and conformance
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 76–87
**Knowledge.** A bus matrix maps business processes in rows to dimensions in columns. A common dimension has compatible keys, attribute definitions, and values. A rollup such as Brand can conform to finer Product when its shared members and attributes are a strict subset at the common level. Agree on the meaning, unit, and applicable grain of facts before comparing or combining them. Give incompatible facts distinguishable names.

### CH03-P01 | Drill across at a common row-header grain
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 82–87
**Rule type.** Invariant
**When applicable.** One answer combines measures from independently repeating fact sets.
**Recommended action.** Summarize each fact to the same conformed row headers separately, then align those answer sets by the common headers. Decide explicitly what missing rows mean.
**Rationale.** A raw join at a coarser dimensional key pairs multiple rows on each side and repeats measures.
**Exceptions.** The pattern needs shared compatible headers. A metric using only a process-specific attribute stays within that process or requires a separately defined mapping.
**Verification.** Reconcile each measure to its independent aggregation. Check headers are unique per input and test unmatched categories.

![Sales lines and inventory snapshots each aggregate to day and category before being aligned. The result has one row per common header.](figures/drill-across.svg)

**Figure caption.** Reduce each process to unique shared headers before the match. Day and Category must mean the same thing on both sides.
**Figure source.** Original example based on Kimball and Ross, Fig. 3.6, printed p. 77, and the conformance discussion on pp. 82–87.

### CH03-D01 | Select the inventory observation pattern
**Priority.** Must know
**Topic.** Fact table patterns
**Source.** pp. 69–76
**Decision.** Choose periodic snapshots for recurring state, transactions for discrete changes and causes, and an accumulating snapshot for a finite traceable flow with meaningful milestones.
**Trade-off.** Snapshot state is convenient and dense but obscures within-period history. Movements preserve causality and require reconstructing balances from a known opening state. Accumulating rows expose current status and lag while collapsing repeated events.

### CH03-E02 | Read a small bus matrix
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 78–87
**Scenario.** A retailer wants to compare store sales, store inventory, and warehouse receipts.
**Matrix.** Store sales = Day, Product, Store, Promotion | Store inventory = Day, Product, Store | Warehouse receipts = Day, Product, Warehouse, Vendor
**Step 1.** Put processes on rows and conformed dimensions on columns. Compare Store sales and Store inventory using Day, Product, and Store.
**Step 2.** Store sales and Warehouse receipts share Day and Product. Comparing by Store or Warehouse additionally needs an explicit shared location mapping and a compatible business meaning.
**Transfer.** Compare expected and observed activity by compatible keys in CH12-Q01.

### CH03-E01 | Compare inventory and sales at a consistent grain
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 70–74, 82–87
**Scenario.** A manager needs daily units sold and ending units on hand by category across stores.
**Step 1.** Group sales lines by day and conformed category, summing units within compatible measurement units.
**Step 2.** Group ending stock at the same headers and units. Match the two results. Multiple sale lines for a SKU no longer replicate its ending stock.
**Transfer.** Apply the same alignment to monthly plan and actual data in CH07-Q01.

### CH03-Q01 | Explain a multiplied inventory balance
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 82–87
**Type.** Debugging and failure diagnosis
**Difficulty.** Intermediate
**Related.** CH03-C02, CH03-P01, CH03-E01
**Prompt.** Joining inventory and checkout lines by SKU and day makes stock rise when sales are busy. Trace the mechanism and propose a fix.
**Answer.** Every matching checkout line repeats the inventory row. Store is also missing from the match and may add fanout. Aggregate each input at the requested conformed headers and join only the resulting unique rows.
**Expected reasoning.** Diagnose cardinality using each input grain. Reconcile both stock and sales independently.
**Common mistakes.** Using SUM(DISTINCT quantity), which merges unrelated rows that happen to have equal quantities.

### CH03-Q02 | Choose a grain for restocked inventory
**Priority.** Must know
**Topic.** Fact table patterns
**Source.** pp. 69–76
**Type.** Compare alternatives
**Difficulty.** Intermediate
**Related.** CH03-C01, CH03-D01, CH05-C01
**Prompt.** Stock is replenished indefinitely. The business wants weekly balances and a record of every adjustment. Which two observations are needed?
**Answer.** Use a regular week-end product-location snapshot and a movement fact with one row per adjustment event. Peak stock within a week needs finer state observations or replayable events and an opening balance.
**Expected reasoning.** Separate recurring state from events and state what temporal questions each supports.
**Common mistakes.** Summing week-end balances across weeks or treating indefinite replenishment as one finite workflow.

## CH04 | Procurement
**Mental model.** Purchases, receipts, and payments may have independent grains. A dimension history policy separately controls which descriptive version each process can report.

### CH04-C01 | Procurement transaction boundaries
**Priority.** Should know
**Topic.** Fact table patterns
**Source.** pp. 89–94
**Knowledge.** A common transactional fact is workable when event types have compatible dimensions and a clear shared row definition, with the type discriminating the event. Separate facts when orders, receipts, and payments have substantially different dimensions and measurements. Add an accumulating snapshot when process-level elapsed time needs a stable tracked entity and standard milestones.

### CH04-D01 | Pick an attribute history policy
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 95–105
**Decision.** Type 1 overwrites an attribute for corrections or intentionally current-only analysis. Type 2 adds a row and key for a changed historical state. Type 3 adds a column for a limited alternate interpretation. A version overlay or a hybrid can support both historical and recast views when the business defines both.
**Trade-off.** Type 1 is simple and can invalidate dependent aggregates. Type 2 preserves versions and complicates temporal loading and entity counts. Type 3 makes alternate classification convenient but does not scale into unrestricted history.

![A Type 1 change overwrites the category, Type 2 inserts a version keyed by effective time, and Type 3 adds an alternate category field.](figures/scd-options.svg)

**Figure caption.** Decide whether old sales should use the current category, their event-time category, or one of a limited set of named views.
**Figure source.** Original comparison based on Kimball and Ross, printed pp. 95–103.

### CH04-P01 | Resolve each historical fact to the appropriate version
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 97–100
**Rule type.** Invariant
**When applicable.** Users require transaction history grouped by the attributes effective when the event occurred.
**Recommended action.** Create a surrogate row key per Type 2 version. Use a stable entity identifier for tying versions together. Record version boundaries and look up the event-time version when loading facts, including late arrivals (CH13-P01).
**Rationale.** A key with a fixed version meaning lets facts retain historical context under the chosen timeline.
**Exceptions.** For arbitrary current-state recasting, provide a separately labeled lookup or hybrid policy. Define the boundary convention and effective timestamp before coding.
**Verification.** Load facts just before and at a change boundary and a backdated fact. Confirm exactly one version resolves for each event and that old facts retain their original version.

### CH04-C02 | Two views of the same event history
**Priority.** Should know
**Topic.** Dimension history
**Source.** pp. 100–105
**Knowledge.** A Type 3 alternate attribute or version overlay supports alternate labels for a defined reporting basis. A hybrid can retain the historical Type 2 row while exposing a separately maintained current interpretation. Label the axes as effective-at-event and recast so grouped history can be reproduced under both policies. When volatile attributes dominate version growth, consider a mini-dimension (CH06-P01).

### CH04-A01 | Count dimension versions as entities
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 97–100
**Failure.** A Type 2 dimension has multiple rows for one entity. A count of row keys overstates entity counts across versions.
**Correction.** Count by durable identity when the observation is an entity. Restrict to a point-in-time set or a current-version slice when the report requires it.

### CH04-E01 | Keep sales under the old and new categories
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 97–104
**Scenario.** SKU C17 moves from Pantry to Snacks on June 1. May and June events must reproduce historical classifications.
**Step 1.** Give the Pantry row key 410 and the Snacks row key 583. Resolve May facts to 410 and June facts to 583 under the agreed effective boundary.
**Step 2.** A late May event still resolves to 410. If current-category reporting is also required, expose a current mapping by the stable SKU and label that reporting basis.
**Transfer.** Classify the two different changes in CH04-Q01.

![Pantry key 410 ends at June 1, exclusive. Snacks key 583 starts June 1, inclusive. May facts use 410 and June facts use 583.](figures/type-two-timeline.svg)

**Figure caption.** A late May event uses the version valid in May. The date the fact reaches the warehouse does not control classification.
**Figure source.** Original example based on the Type 2 discussion in Kimball and Ross, printed pp. 97–100.

### CH04-Q01 | Separate corrections and historical changes
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 95–104
**Type.** Real-world case studies
**Difficulty.** Intermediate
**Related.** CH04-D01, CH04-P01, CH04-E01
**Prompt.** A supplier’s name contains a typo and its assigned procurement segment changes next quarter. Reports must retain prior segments. What do you change?
**Answer.** Correct the spelling with Type 1 where the correction applies across the supplier’s versions. Open a Type 2 row for the segment change, and use effective dates to associate each fact with its segment version.
**Expected reasoning.** Explicitly separate correction semantics from history semantics. Check historical output and dependent aggregates after the overwrite.
**Common mistakes.** Treating the correction as a real segment change or pointing every old receipt at the newest row.

### CH04-Q02 | Report the same sales under two classification bases
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 95–105
**Type.** Compare alternatives
**Difficulty.** Intermediate
**Related.** CH04-D01, CH04-C02, CH04-P01
**Prompt.** Finance wants historical sales by the category effective at sale time. Merchandising wants those sales rolled up by the current category. Why is overwriting a single category insufficient?
**Answer.** A Type 1 overwrite loses prior assignments. Keep a Type 2 historical relationship, plus an explicitly current mapping or a suitable hybrid. Allow users to choose the classification basis for each report.
**Expected reasoning.** Separate historical attribution from recasting. Explain when limited Type 3 alternate labels can satisfy a simpler problem.
**Common mistakes.** Treating the largest surrogate as the current row or requiring facts to move to the current key for recast reporting.

## CH05 | Order Management
**Mental model.** Order, invoice, and fulfillment facts answer different questions. Establish whether the reader needs ordered demand, shipped economics, or movement through a finite pipeline.

### CH05-C01 | Milestones and elapsed time
**Priority.** Must know
**Topic.** Fact table patterns
**Source.** pp. 110–111, 128–135
**Knowledge.** Use a single logical date dimension in distinct roles such as ordered, shipped, and delivered, each with its own foreign key and labels. An accumulating snapshot can hold one row per fulfillment line, with predictable milestones updated as events arrive. Compute a lag such as delivered date minus ordered date for completed milestones under the agreed day convention. If one line ships repeatedly, model the events separately and define whether the milestone is first shipment, final shipment, or belongs to a more detailed tracked entity.

![The same order line moves from ordered on May 7 to shipped on May 9 and delivered on May 11. The delivery lag is four days.](figures/fulfillment-snapshot.svg)

**Figure caption.** Read the table as three states of one accumulating fact row. Repeated parcel events can still live in an event fact.
**Figure source.** Original redraw and illustrative data based on Kimball and Ross, Figs. 5.9–5.10, printed pp. 128–129.

### CH05-C02 | Multiple currencies and units
**Priority.** Should know
**Topic.** Measurement
**Source.** pp. 119–121, 130–132
**Knowledge.** Preserve transaction currency amounts and a comparable standard-currency amount under an explicit conversion rule. Add a currency dimension to interpret the transaction amount. For quantities reported in equivalent units, retain a base measure and the applicable conversion factors when those factors vary by fact context. Sum only compatible amounts and quantities.

### CH05-P01 | Allocate an order charge before analyzing by line
**Priority.** Must know
**Topic.** Grain and reconciliation
**Source.** pp. 121–122, 124–127
**Rule type.** Conditional decision
**When applicable.** Analysts need to roll up header-level freight, discounts, or attributed costs by line-level attributes.
**Recommended action.** Agree a defensible allocation driver with the business. Allocate each header amount once across its lines and preserve the original header value at header grain when needed for audit.
**Rationale.** Copying the full amount to each line increases the total every time an order has multiple lines.
**Exceptions.** If the allocation has no valid interpretation, keep the measure at header grain and restrict its grouping dimensions. Cost attribution is policy-dependent.
**Verification.** Check allocated amounts add to the header, including rounding residuals, zero-driver cases, returns, and credits. Explain how profitability reconciles to control totals.

![Freight of 12 is split into 9 for a line worth 30 and 3 for a line worth 10. The allocated total is 12.](figures/freight-allocation.svg)

**Figure caption.** Credit each line with its share of header freight only when the business has approved the allocation basis.
**Figure source.** Original example based on Kimball and Ross, Fig. 5.7, printed p. 121.

### CH05-D01 | Model low-cardinality flags and reference numbers
**Priority.** Should know
**Topic.** Dimensional foundations
**Source.** pp. 116–119
**Decision.** Use a junk dimension for related or incidental low-cardinality flags with useful decoded combinations. Keep a high-cardinality order identifier directly on the fact as a degenerate dimension if it carries no remaining descriptive attributes.
**Trade-off.** Combining flags reduces fact keys and preserves labels. A large cross product of combinations is expensive, so populate observed combinations where appropriate. Operational identifiers can span multiple line rows.

### CH05-P02 | Give near-real-time data a defined publication boundary
**Priority.** Should know
**Topic.** Delivery and operations
**Source.** pp. 135–139
**Rule type.** Conditional decision
**When applicable.** A low-latency slice must coexist with validated historical facts.
**Recommended action.** Define which observations belong to the live slice, when historical processing takes responsibility, and how the combined view applies dimensional keys and fact semantics.
**Rationale.** A handoff with overlap or gaps returns doubled or missing business activity. Independently updated accumulating snapshots need a way to select the applicable row version.
**Exceptions.** The chapter recommends separate real-time partitions under its database assumptions. The deployment choice depends on workload and publication consistency.
**Verification.** Reconcile queries immediately before and after the boundary. Test retried publication, late events, and an in-flight workflow crossing the boundary.

### CH05-Q01 | Reconcile allocated freight
**Priority.** Must know
**Topic.** Grain and reconciliation
**Source.** pp. 121–122
**Type.** Real-world case studies
**Difficulty.** Intermediate
**Related.** CH05-P01, CH02-E01
**Prompt.** A 12-unit currency freight charge belongs to an order with two lines worth 30 and 10. The business chooses net line value as driver. What is stored and how is it tested?
**Answer.** Allocate 12 × 30/40 = 9 and 12 × 10/40 = 3. Record both amounts at line grain and confirm the sum equals the one header charge.
**Expected reasoning.** Use a business-approved basis. Define treatment for zero totals, currency precision, rounding, and credits.
**Common mistakes.** Repeating 12 per line or combining source header totals and their allocated equivalents in one sum.

### CH05-Q02 | Track orders and shipments without losing history
**Priority.** Must know
**Topic.** Fact table patterns
**Source.** pp. 128–135
**Type.** Cross-chapter problem-solving
**Difficulty.** Advanced
**Related.** CH05-C01, CH03-C01, CH03-P01
**Prompt.** A line ships in several parcels. Operations needs each shipment and outstanding days since order. What facts and dates do you expose?
**Answer.** Keep a shipment event fact with a distinguishable shipment-line grain. Maintain a fulfillment-line accumulating snapshot with order date, defined first and final shipment milestones, and final delivery where applicable. Open age uses the reporting date and order date. Historical backlog needs a periodic snapshot or sufficient event history to reconstruct past state.
**Expected reasoning.** Define the finite pipeline entity and completion rule. Apply role-specific dates and preserve repeats in the event fact.
**Common mistakes.** Treating the latest parcel as proof of completion or joining parcel rows directly to a line snapshot and summing line facts.

### CH05-Q03 | Check quantities and currency before aggregation
**Priority.** Should know
**Topic.** Measurement
**Source.** pp. 119–121, 130–132
**Type.** Compare alternatives
**Difficulty.** Intermediate
**Related.** CH05-C02, CH03-C02
**Prompt.** An order feed stores sales in several currencies and quantities in cases of different sizes. What can be summed across regions and when?
**Answer.** Sum standardized currency amounts computed under a consistent conversion policy. Preserve transaction amounts with their currency. Convert cases to the required equivalent unit using the applicable factor for each line before aggregation.
**Expected reasoning.** Distinguish measurement units from the grouping dimension. Validate conversion timing, product packaging, and reconciliation to source totals by original currency.
**Common mistakes.** Adding local currency values as if they shared a unit or using an unversioned package size for historical transactions.

## CH06 | Customer Relationship Management
**Mental model.** Cross-channel customer analysis depends on stable identity, interpretable customer attributes, and an explicit model for changes to profiles and commercial hierarchies.

### CH06-C01 | Match identity before comparing channels
**Priority.** Should know
**Topic.** Customer modeling
**Source.** pp. 142–150, 168–170
**Knowledge.** Operational CRM supports interactions. Analytical CRM integrates activity across processes. Parse and standardize fields such as name and address to help match and validate records. A shared customer dimension gives activity, sales, and service facts a common basis for drill across. Define identity at the requested level, such as individual, account, or business.

### CH06-P01 | Split fast-moving profiles when Type 2 versions proliferate
**Priority.** Should know
**Topic.** Dimension history
**Source.** pp. 153–159
**Rule type.** Conditional decision
**When applicable.** A large base dimension contains frequently changing or heavily queried profile attributes with a manageable set of useful combinations.
**Recommended action.** Create a mini-dimension for profile combinations and put both base-entity and profile keys on relevant facts. Use meaningful bands when raw values would explode the profile count.
**Rationale.** Attribute changes can be observed through fact-linked profiles without reproducing the entire customer row for every change.
**Exceptions.** Infrequent attributes can remain Type 2. A profile seen only through transactions omits changes between observations. Model a separately dated relationship if the requirement is complete profile history.
**Verification.** Load a customer with two profile changes and verify that each fact keeps its observed profile. Test coverage for customers with no activity.

![Two activities use customer key 501. The May activity points to profile P1 and June points to P2, so the profile varies independently of identity.](figures/customer-mini-dimension.svg)

**Figure caption.** A fact can preserve the customer profile observed at the event while reusing the customer identity key.
**Figure source.** Original redraw based on Kimball and Ross, Fig. 6.4, printed p. 156.

### CH06-D01 | Flatten a fixed hierarchy or bridge an irregular one
**Priority.** Should know
**Topic.** Hierarchies and bridges
**Source.** pp. 161–168
**Decision.** Use dimension attributes for predictable levels. For variable-depth commercial hierarchies, the book materializes ancestor–descendant pairs with distance and useful endpoint flags. Include self-pairs when direct activity belongs in a subtree total.
**Trade-off.** A bridge simplifies retrieval across arbitrary depth but consumes rows and needs maintenance when relationships change. Filtering to one ancestor or deduplicating descendant membership is essential for totals across overlapping roots.

![A is parent of B and C. Bridge rows record A to itself at distance zero, A to B and C at one, and B to itself at zero.](figures/customer-hierarchy-bridge.svg)

**Figure caption.** Selecting both A and B as roots overlaps on B. Deduplicate descendants for the union total.
**Figure source.** Original simplified example based on Kimball and Ross, Fig. 6.8 and Table 6.4, printed pp. 163–165.

### CH06-Q01 | Diagnose inflated revenue in a customer tree
**Priority.** Should know
**Topic.** Hierarchies and bridges
**Source.** pp. 163–168
**Type.** Debugging and failure diagnosis
**Difficulty.** Intermediate
**Related.** CH06-D01, CH03-P01
**Prompt.** A commercial report selects a parent and its subsidiary as roots, then sums revenue for both trees. Why can its grand total be wrong?
**Answer.** Descendants under the subsidiary appear in both root sets. Get the distinct included descendant keys before summing a union-wide total. Separate per-root totals may legitimately overlap.
**Expected reasoning.** Check bridge direction, allowed paths or hierarchy version, self-pairs, and the intended total scope.
**Common mistakes.** Dropping direct parent revenue by excluding self-pairs or deduplicating equal revenue values instead of member keys.

## CH07 | Accounting
**Mental model.** Journal entries show movements and periodic ledger snapshots show balances. Budget comparison also requires a common grain, fiscal calendar, basis of measure, and currency.

### CH07-C01 | Balances, movement and budget revisions
**Priority.** Must know
**Topic.** Measurement
**Source.** pp. 175–184
**Knowledge.** Journal-line events support posting-level analysis. Period snapshots collect ledger amounts at a stable recurring grain such as account and organizational unit by fiscal period. Ending balances are semi-additive across time. Period activity is a flow. Budget change transactions can record approved net changes, from which a budget can be derived under a selected revision cutoff and version.

### CH07-C02 | Financial presentation and to-date amounts
**Priority.** Should know
**Topic.** Measurement
**Source.** pp. 175–180, 184–186
**Knowledge.** Define fiscal periods, chart-of-accounts structure, sign and currency conventions before publishing statement measures. Period movements roll up across periods. A year-to-date value is cumulative for one reporting cutoff and cannot be summed over cutoffs. Where possible, calculate it from period movements within the chosen fiscal year or use a correctly scoped single cutoff.

### CH07-P01 | Bring actual and plan to a common basis
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 180–185
**Rule type.** Invariant
**When applicable.** Reports compare budget, forecast, and actual measures.
**Recommended action.** Group them by compatible account, fiscal period, organization, and currency definitions. Use drill across or publish a consolidated comparison fact at the shared grain when the comparison is common.
**Rationale.** Detail present on only one side cannot legitimately break down the other side without a business-defined allocation.
**Exceptions.** Preserve lower-grain actuals separately. If planning is quarterly, compare at quarter grain unless a sanctioned monthly allocation exists.
**Verification.** Tie actuals to the ledger, tie plans to the chosen revision, and test unbudgeted actuals and budget-only lines.

![Daily actual entries roll up to department and fiscal quarter to match the budget. A 12,000 actual compared with 10,000 budget gives a 2,000 difference.](figures/plan-versus-actual.svg)

**Figure caption.** Map the cost center and currency basis before comparing actual and plan at their common grain.
**Figure source.** Original example based on Kimball and Ross, Fig. 7.4, printed p. 185.

### CH07-Q01 | Compare at a planning grain
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 175–185
**Type.** Cross-chapter problem-solving
**Difficulty.** Advanced
**Related.** CH07-C01, CH07-P01, CH03-E01
**Prompt.** The budget is quarterly by department. Actuals are daily by account and cost center, with several currencies. How do you show useful variance?
**Answer.** Define a fiscal calendar and cost-center-to-department mapping, pick comparable measures and a currency convention, and aggregate actuals to department and quarter. Align to the approved plan. Define variance orientation and preserve missing plan or actual separately.
**Expected reasoning.** Reconcile each side before combining. Use period flows for expense variance and chosen ending values for balance comparisons.
**Common mistakes.** Repeating a quarterly plan for each day, subtracting different currencies, or burying unbudgeted activity in an inner join.

## CH08 | Human Resources Management
**Mental model.** Employee history can answer state and transition questions. Add load provenance and multivalued context at their proper grains to make those answers auditable.

### CH08-C01 | Employee version history and periodic workforce measures
**Priority.** Should know
**Topic.** Dimension history
**Source.** pp. 188–193
**Knowledge.** A time-stamped employee version can capture effective dates and the transaction reason for a meaningful profile change. It supports point-in-time state and transition counts under explicit rules. A monthly employee fact can capture recurring measures under the employee version applicable to that period. Summing monthly headcounts produces employee-months.

### CH08-P01 | Attach audit context to sensitive-to-quality facts
**Priority.** Should know
**Topic.** Data quality
**Source.** pp. 193–194
**Rule type.** Recommended practice
**When applicable.** Fact users need to separate verified, corrected, or suspect inputs or trace an ETL version.
**Recommended action.** Attach an audit dimension with useful quality flags and processing metadata at the fact row grain.
**Rationale.** Provenance and quality criteria remain available when users filter or reconcile facts.
**Exceptions.** High-cardinality execution diagnostics can live in operational logs with a supported trace path. Expose analytical status at a useful grain.
**Verification.** Load a flagged and clean observation, verify they can be separated, and trace the flagged observation to its recorded load context.

![An employee-month fact carries audit key A7, which resolves to batch B42, a corrected-source flag and a process version.](figures/audit-dimension.svg)

**Figure caption.** The audit dimension makes quality and lineage filterable at the original fact grain.
**Figure source.** Original redraw based on Kimball and Ross, Fig. 8.4, printed p. 194.

### CH08-D01 | Represent survey responses and keyword sets
**Priority.** Nice to know
**Topic.** Multivalued dimensions
**Source.** pp. 194–198
**Decision.** A set-valued employee attribute such as skills needs membership semantics for AND and OR filters. A survey response fact can use one response per respondent and question when comparing responses across questions.
**Trade-off.** Delimited keyword groups from the book require exact token matching and can be hard to query. An explicit membership bridge expresses set operations directly. Question-specific coding and unanswered questions still require clear treatment.

### CH08-Q01 | Count employees after a midmonth transfer
**Priority.** Should know
**Topic.** Dimension history
**Source.** pp. 188–193
**Type.** Foundational concepts
**Difficulty.** Foundational
**Related.** CH08-C01, CH04-P01
**Prompt.** An employee transfers from A to B midmonth. How do you count month-end headcount and transfers?
**Answer.** Evaluate active employee versions as of month end, counting the person in B once. Count the transfer as a qualifying transition during the month, using a reliable change reason or event.

## CH09 | Financial Services
**Mental model.** One relationship can have several parties, one portfolio can have several product schemas, and a balance has meaning only at its observation time.

### CH09-C01 | Core and product-specific facts and dimensions
**Priority.** Should know
**Topic.** Cross-process integration
**Source.** pp. 210–215
**Knowledge.** Model common facts and descriptive attributes for compatible products in a core schema. Publish complementary custom schemas for metrics and descriptors meaningful only to one line of business. Conform shared context and expose a unified measure only when its semantics and grain really match.

### CH09-C02 | Query-time bands and point-in-time balances
**Priority.** Should know
**Topic.** Measurement
**Source.** pp. 207–210
**Knowledge.** A band definition table can select a named range set and match values by lower ≤ value < upper, with a policy for open-ended ranges. To recover an end-of-day account balance from transactions with recorded post-event balances, choose the last event on or before that date per account. Use a deterministic ordering and a known opening position for accounts lacking earlier events.

### CH09-P01 | Model joint ownership as explicit membership
**Priority.** Must know
**Topic.** Multivalued dimensions
**Source.** pp. 200–205
**Rule type.** Invariant
**When applicable.** An account can belong to multiple customers and reports need access to those relationships.
**Recommended action.** Preserve account-grain measures and connect owners through a bridge. For account totals deduplicate account identities. For attributed totals, use a separately defined allocation when the business has a valid basis for it.
**Rationale.** A membership match copies a measure once per matched owner. Full exposure by owner and additive attributed exposure answer different questions.
**Exceptions.** A designated primary owner is enough for a primary-owner-only report when that limitation is explicit. Time-dependent ownership requires the applicable relationship version.
**Verification.** Test an account with two owners. Confirm portfolio totals count it once and any supported allocation fractions sum to one per account and applicable time.

![Account A10 has a balance of 200 and two owners. Each has full exposure of 200 or an allocated balance of 100 at an agreed 50 percent weight.](figures/joint-account-bridge.svg)

**Figure caption.** The balance exists once at account grain. Exposure by owner can overlap. Approved weighted attribution gives a separate additive view.
**Figure source.** Original example based on Kimball and Ross, Fig. 9.3, printed p. 205.

### CH09-E01 | Read a historical balance from event rows
**Priority.** Should know
**Topic.** Measurement
**Source.** pp. 208–210
**Scenario.** Account B has a recorded post-event balance of 20 after its last transaction on June 2 and 15 after its next transaction on June 7. Find its closing balance for June 5.
**Step 1.** Limit events to the end of June 5 under the reporting calendar. Order the qualifying events for B using time and a unique business sequence.
**Step 2.** Take the latest qualifying balance, 20. A missing June 5 event does not imply zero balance. Require a known opening observation if the available history starts too late.
**Transfer.** Explain why adding daily closing balances gives a different quantity in CH03-Q02.

![The balance is 20 after a June 2 event and 15 after a June 7 event. The report cutoff June 5 looks back to June 2.](figures/point-in-time-balance.svg)

**Figure caption.** Choose the latest event no later than the cutoff. The account’s balance did not become zero just because June 5 had no event.
**Figure source.** Original example based on Kimball and Ross, pp. 208–210 and Fig. 9.5, printed p. 210.

### CH09-Q01 | Explain two correct balances for a joint account
**Priority.** Must know
**Topic.** Multivalued dimensions
**Source.** pp. 204–205
**Type.** Compare alternatives
**Difficulty.** Intermediate
**Related.** CH09-P01, CH13-P02
**Prompt.** Two owners share one account with a closing balance of 200. When might an owner report show 200 for each owner versus 100 for each?
**Answer.** With full exposure each owner is associated with 200 and owner rows cannot be added into a portfolio total. An agreed 50/50 allocation creates additive attributed owner balances of 100 each. The actual account balance remains 200.
**Expected reasoning.** Distinguish exposure, attribution, and unique account totals.
**Common mistakes.** Assuming equal ownership from membership alone or summing the full owner exposure rows.

### CH09-Q02 | Resolve overlapping balance bands
**Priority.** Should know
**Topic.** Measurement
**Source.** pp. 207–208
**Type.** Debugging and failure diagnosis
**Difficulty.** Intermediate
**Related.** CH09-C02, CH01-C02
**Prompt.** Exactly 1,000 matches two adjacent reporting bands. What is the correction?
**Answer.** Define half-open bands, for example [0, 1000) and [1000, 2000), and restrict the join to one band set. Check completeness against the actual value domain.
**Expected reasoning.** Make boundary precision explicit and consider negative, missing, and out-of-range values.
**Common mistakes.** Using inclusive comparisons on both ends or using rounded display labels as authoritative boundaries.

### CH09-Q03 | Design a portfolio view without losing product detail
**Priority.** Should know
**Topic.** Cross-process integration
**Source.** pp. 210–215
**Type.** Architecture and design
**Difficulty.** Advanced
**Related.** CH09-C01, CH03-C02, CH15-P01
**Prompt.** A bank wants a monthly portfolio view, while product teams require loan delinquency and deposit transaction details. How can one model support both?
**Answer.** Publish a common portfolio view with agreed account-period measures and shared product attributes. Keep custom facts and descriptors for each business line at its own grain, linked by compatible dimensions where appropriate.
**Expected reasoning.** Identify genuinely comparable metrics. Keep loans and deposits distinguishable and tell users what aggregation means.
**Common mistakes.** Coercing specialized measures into one shared label, or treating balance snapshots and deposit transactions as the same grain.

## CH10 | Telecommunications and Utilities
**Mental model.** Design review is a row-by-row test of semantics. Examine how fact granularity, dimension keys, and descriptive attributes support the intended analysis.

### CH10-C01 | Service location and usable descriptions
**Priority.** Should know
**Topic.** Service and location
**Source.** pp. 218–227
**Knowledge.** Telephone service can be described at a detailed service or line grain, with facts captured at grains that fit their processes. Keep user-readable labels alongside codes. Reusable location descriptions can be useful as an outrigger in the book’s scenario. Geocoding quality depends on completeness and standardization of source addresses.

### CH10-P01 | Review dimensions against business roles and fact grain
**Priority.** Should know
**Topic.** Data quality
**Source.** pp. 220–226
**Rule type.** Recommended practice
**When applicable.** Reviewing a telecommunications or utility star before publishing.
**Recommended action.** State the business meaning of each row. Audit date semantics, surrogate keys, degenerate identifiers, descriptive labels, and dimensions placed at the wrong level.
**Rationale.** A diagram can look coherent while reports still lose detail or interpret a number incorrectly.
**Exceptions.** An outrigger has a real query or management purpose when grouping related reusable attributes.
**Verification.** Trace one service instance with multiple records and verify that user-readable filters return precisely the desired observations.

![A draft billing model hides bill date and service line behind bill ID and uses a terse rate-plan code. The revised model uses explicit date and line roles and a described rate plan.](figures/telecom-design-review.svg)

**Figure caption.** Review what each key lets the analyst do. The revised service-line key supports grouping a bill observation by its associated line.
**Figure source.** Original comparison based on Kimball and Ross, Figs. 10.2–10.3, printed pp. 220 and 225.

### CH10-Q01 | Review a subscriber-level usage proposal
**Priority.** Should know
**Topic.** Grain and reconciliation
**Source.** pp. 220–226
**Type.** Architecture and design
**Difficulty.** Intermediate
**Related.** CH10-P01, CH02-P01
**Prompt.** Monthly subscriber totals are proposed for reports that must identify usage by service line and day. What flaw do you raise first?
**Answer.** The fact’s grain discards both service-line and daily detail. Capture actual usage at a source-supported event or line-day grain and give date and line meaningful attributes. A subscriber-month summary can complement it.
**Expected reasoning.** Tie grain to the most detailed required slice and distinguish service lines from their owners.
**Common mistakes.** Adding a service-line key to a total spanning multiple lines.

## CH11 | Transportation
**Mental model.** Segment, itinerary, and journey facts express different units of travel. Calendar fields must distinguish local reporting periods from the actual order and duration of events.

### CH11-C01 | Journey grain and time semantics
**Priority.** Should know
**Topic.** Time and calendars
**Source.** pp. 230–234, 239–241
**Knowledge.** A flown segment can hold mileage for a leg. A journey can hold origin-to-destination outcomes and span multiple legs. Use distinct departure and arrival time roles. Retain a common time basis for chronology and elapsed duration. Preserve local dates and times where operating calendars, holidays, or reports depend on them.

![A Seattle-to-Boston trip is represented by Seattle-to-Denver and Denver-to-Boston segments. Local and absolute times serve different reporting needs.](figures/flight-grains.svg)

**Figure caption.** Trip endpoints provide the whole journey, while segment endpoints describe individual legs. Compute elapsed time on a common time basis.
**Figure source.** Original example based on Kimball and Ross, Figs. 11.2 and 11.9, printed pp. 233 and 241.

### CH11-P01 | Reconcile only at a valid travel grain
**Priority.** Should know
**Topic.** Grain and reconciliation
**Source.** pp. 230–236
**Rule type.** Invariant
**When applicable.** Analysts need both per-segment and trip-level measurements.
**Recommended action.** Keep facts at their natural grains and use a trip identifier or a defined mapping to associate legs. Aggregate compatible leg measures to trip before comparing with trip facts.
**Rationale.** A trip-level count or payment repeated on every leg inflates totals, and endpoints of individual legs differ from trip endpoints.
**Exceptions.** A business-approved allocation can make selected trip measures usable at leg grain.
**Verification.** Test a multi-leg journey, checking that the journey counts once and leg-level measures remain independently accessible.

### CH11-Q01 | Explain a negative flight duration
**Priority.** Should know
**Topic.** Time and calendars
**Source.** pp. 239–241
**Type.** Debugging and failure diagnosis
**Difficulty.** Intermediate
**Related.** CH11-C01, CH05-C01
**Prompt.** A flight lands at an earlier wall-clock time than its departure. What should the warehouse retain and compare?
**Answer.** Retain ordered instants on an absolute time basis for elapsed time, and retain separate local date/time roles with the locations or conversion context for reporting.
**Expected reasoning.** Distinguish calendar grouping from duration. Account for date rollover and offset changes at the event.
**Common mistakes.** Subtracting local clock values or assuming an airport’s offset never changes.

## CH12 | Education
**Mental model.** An event can be worth counting even without a numeric fact. To measure something that did not occur, record the population that could have produced it.

### CH12-C01 | Events, coverage, and admissions milestones
**Priority.** Must know
**Topic.** Coverage and causality
**Source.** pp. 244–252
**Knowledge.** Registration or attendance can be represented as a row per defined combination of event dimensions, without numeric measures. Counting rows counts the defined events. A separate factless coverage table enumerates feasible combinations, such as available facility slots. Admissions has a finite process and may use a per-application accumulating snapshot for standardized milestones.

### CH12-P01 | Derive non-events from explicit coverage
**Priority.** Must know
**Topic.** Coverage and causality
**Source.** pp. 246–252
**Rule type.** Invariant
**When applicable.** The business asks for eligible cases with no corresponding event.
**Recommended action.** Define the coverage grain and qualify it by date and relevant dimensions. Map events to compatible keys, then use an anti-match or set difference against coverage.
**Rationale.** Missing events alone cannot distinguish eligible inactivity from ineligible or unobserved cases.
**Exceptions.** If the coverage or event feed is incomplete, report that constraint. An unmatched row indicates no matching recorded activity under the chosen rules.
**Verification.** Hand-check known matched, unmatched, cancelled, and out-of-scope cases. Confirm multiples on the event side cannot duplicate the coverage count.

### CH12-E01 | Find unused classroom slots
**Priority.** Must know
**Topic.** Coverage and causality
**Source.** pp. 249–250
**Scenario.** Room R is available Tuesday in slots 1, 2, and 3. Uses are recorded twice for slot 1 and once for slot 3.
**Step 1.** Align on room, day, and slot, then reduce usage to distinct observed keys.
**Step 2.** Subtract observed keys from available keys. Slot 2 is the only unused slot; unavailable slots are outside the denominator.
**Transfer.** Define the comparable coverage keys for missed attendance in CH12-Q01.

![Room R slots 1, 2 and 3 are covered. Slots 1 and 3 have uses, slot 2 is unused, and unavailable slot 4 is out of scope.](figures/coverage-anti-join.svg)

**Figure caption.** Take the set difference at the room, day and slot grain. Repeated use rows do not turn one eligible slot into several.
**Figure source.** Original example based on the facility-coverage pattern in Kimball and Ross, Fig. 12.3, printed p. 250.

### CH12-E02 | Anti-match events to coverage in SQL
**Priority.** Should know
**Topic.** Coverage and causality
**Source.** pp. 249–252
**Scenario.** The inputs have aligned time slots. Each row of available_slot represents one unique room, day, and slot, with non-null keys. Held_use can contain repeat events.
**Step 1.** Identify the coverage population before checking attendance or use. In this example the coverage table already includes only available slots.
**Step 2.** Test existence at aligned keys so repeated use does not change the result.
**Code.**
```sql
SELECT available.room_id, available.day_id, available.slot_id
FROM available_slot AS available
WHERE NOT EXISTS (
    SELECT 1
    FROM held_use AS used
    WHERE used.room_id = available.room_id
      AND used.day_id = available.day_id
      AND used.slot_id = available.slot_id
);
```
**Transfer.** Change the observation and coverage grains for CH12-Q01.

### CH12-Q01 | Identify absences for scheduled teaching
**Priority.** Must know
**Topic.** Coverage and causality
**Source.** pp. 247–252
**Type.** Real-world case studies
**Difficulty.** Intermediate
**Related.** CH12-C01, CH12-P01, CH12-E01
**Prompt.** Attendance events arrive per student and lesson. How would you identify absences without penalizing students who were never scheduled?
**Answer.** Form the coverage set of students expected at each held lesson using enrollment effective at lesson time. Match qualified attendance on student and lesson. Interpret unmatched expected students only after handling cancelled lessons, excused absences, and feed completeness.
**Expected reasoning.** Define expected population and distinguish missing evidence from confirmed absence.
**Common mistakes.** Beginning with attendance, using end-of-term enrollment, or counting cancelled classes as absences.

## CH13 | Health Care
**Mental model.** Billing is a finite workflow with several date roles and potentially several diagnoses per line. A reliable model makes attribution and historical restatement explicit.

### CH13-C01 | Billing lines and sparse observations
**Priority.** Should know
**Topic.** Fact table patterns
**Source.** pp. 256–261, 265–271
**Knowledge.** A bill-line accumulating snapshot follows charges and payments through standard milestones. Distinguish the service date from billing and payment dates. For an enormous heterogeneous measurement catalog, a fact dimension can identify observation type and interpretation in a sparse observation design. Preserve units and value types. Use ordinary fact columns when a stable group of measurements is routinely observed together.

### CH13-P01 | Correct historical context for late-arriving rows
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 271–274
**Rule type.** Invariant
**When applicable.** A new fact or dimension change arrives after its effective event time and history must be reported as effective.
**Recommended action.** For a late fact, look up each applicable version at event time and update affected aggregates. For a retroactive Type 2 change, repair validity intervals, propagate the attribute through subsequent applicable versions, and rekey facts in the affected interval if restating history is allowed.
**Rationale.** Load date and the effective date describe different events. A current-key lookup can assign a prior service to a later customer, provider, or payer context.
**Exceptions.** Closed accounting periods can require a booking date separate from occurrence date. Obtain the reporting policy for finalized periods and version corrections.
**Verification.** Reprocess a backdated fact and a retroactive correction. Check deterministic one-version resolution, boundaries, affected aggregates, and published accounting totals.

### CH13-P02 | Distinguish diagnosis impact from allocation
**Priority.** Must know
**Topic.** Multivalued dimensions
**Source.** pp. 262–265, 267–268
**Rule type.** Invariant
**When applicable.** A bill line or encounter is associated with multiple diagnoses.
**Recommended action.** Keep one measure at its event grain. Use a group-to-diagnosis bridge for membership. Label full amounts by diagnosis as overlapping impact. If approved allocation weights exist, compute weighted amounts for additive reporting.
**Rationale.** A join can count the same line several times. Weighting changes the question to how much is attributed to each diagnosis.
**Exceptions.** Multiple independent bridges can multiply memberships, and combining their weights requires defensible joint allocation semantics. A designated primary diagnosis only supports primary-diagnosis analysis.
**Verification.** Test an event with two diagnoses and validate weighted and unweighted totals separately.

![A bill line of 200 reaches two diagnoses through group G3. With weights 60 and 40 percent, the allocated amounts are 120 and 80, while each diagnosis has full impact of 200.](figures/diagnosis-group-bridge.svg)

**Figure caption.** Keep the bill amount at line grain. Label overlapping impact separately from weighted allocation.
**Figure source.** Original example based on Kimball and Ross, Figs. 13.3–13.4, printed pp. 263–264.

### CH13-E01 | Insert a retroactive payer tier
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 271–274
**Scenario.** Payer K was recorded as Basic from January 1. Its name changed March 1. In April, you learn the tier became Plus on February 10 and remained Plus. Historical reports may be restated.
**Step 1.** End the Basic interval at February 10. Add a Plus version with the old name from February 10 up to March 1.
**Step 2.** Correct the tier on the March version and resolve affected February 10–28 facts to the new key. Check both boundary instants and revise affected summaries.
**Transfer.** Compare treatment and accounting timelines in CH13-Q01.

![The January to March Basic interval splits at February 10. Plus starts on February 10 with the old name and carries through the March name change.](figures/late-dimension-history.svg)

**Figure caption.** For permitted restatement, rekey the affected February facts to the new version and propagate the tier change without losing the March name change.
**Figure source.** Original worked example based on Kimball and Ross, printed pp. 271–274.

### CH13-Q01 | Publish a late bill into a closed period
**Priority.** Must know
**Topic.** Dimension history
**Source.** pp. 271–273
**Type.** Cross-chapter problem-solving
**Difficulty.** Advanced
**Related.** CH13-P01, CH13-E01, CH04-P01, CH07-C01
**Prompt.** A May service is billed in July after May accounting is closed. The patient’s plan changed in June. How do you support both operational and accounting reporting?
**Answer.** Store distinct service and booking dates. Apply the history lookup using the agreed effective service context, such as the May plan, and post the accounting effect in July under the close policy. Publish clearly labeled axes for both views.
**Expected reasoning.** Separate reporting basis from dimension version selection and involve finance in the posting and reconciliation policy.
**Common mistakes.** Resolving the current plan at ingestion or modifying closed totals without a restatement policy.

## CH14 | Electronic Commerce
**Mental model.** A clickstream is an incomplete record of observed events. Page events, inferred sessions, and orders are separate analytical grains with different identity guarantees.

### CH14-C01 | Instrumentation and identity ambiguity
**Priority.** Should know
**Topic.** Digital event modeling
**Source.** pp. 278–292
**Knowledge.** Request logs, referral data, and browser identifiers observe parts of a journey. A cookie may help connect requests, but is evidence about a browser context with gaps and possible sharing. Inactivity-based sessions are inferred. Page dimensions benefit from stable semantic attributes or content codes instead of identifiers that change whenever a URL changes. The book’s proxy and cookie prescriptions reflect early web infrastructure.

### CH14-D01 | Choose event, session, and aggregate facts
**Priority.** Should know
**Topic.** Fact table patterns
**Source.** pp. 292–299
**Decision.** Use page events for ordered, detailed behavior and sessions for useful summaries and diagnoses. Use summary facts for defined access paths when detail is too costly to scan frequently.
**Trade-off.** Session summaries cannot reconstruct navigation. Sampling or omission constrains estimates and discoverability of rare paths. Retain the observation and sessionization definitions to support consistent comparisons.

![Session S9 has three separately recorded events: search, product detail, and checkout. Its summary preserves the count and entry page.](figures/clickstream-grains.svg)

**Figure caption.** Keep event rows when sequence matters. The session summary helps with common rollups but cannot recover an omitted step.
**Figure source.** Original examples based on Kimball and Ross, Figs. 14.3–14.4, printed pp. 293 and 295.

### CH14-P01 | Conform commerce dimensions with explicit matching rules
**Priority.** Should know
**Topic.** Cross-process integration
**Source.** pp. 287–300
**Rule type.** Recommended practice
**When applicable.** Comparing web engagement with transaction outcomes across channels.
**Recommended action.** Separate page event, session, and sales grains, and use conformed date, customer where known, and product where applicable. Define when an order is attributable to a session and how unmatched cases are shown.
**Rationale.** Multiple page events can precede one purchase, and some sessions have no reliably identified customer.
**Exceptions.** Anonymous events can support session-level analytics while remaining unmatched to individuals.
**Verification.** Reconcile orders to commerce control totals and test repeated clicks, anonymous sessions, and orders without a matched session.

### CH14-Q01 | Fix an inflated order conversion metric
**Priority.** Should know
**Topic.** Digital event modeling
**Source.** pp. 292–300
**Type.** Debugging and failure diagnosis
**Difficulty.** Intermediate
**Related.** CH14-C01, CH14-D01, CH14-P01
**Prompt.** A team joins every product-page view to an order by browser identifier and reports conversions. A redesign triples page views per session. What can change without any increase in sales?
**Answer.** The join can create more matching rows per order solely from additional views. Choose a denominator and attribution rule such as a converting eligible session. Reduce qualifying orders to the selected session grain before computing the rate, and report unmatched orders separately.
**Expected reasoning.** State the unit of both numerator and denominator and define window, repeated events, and identity uncertainty.
**Common mistakes.** Counting joined rows as orders or treating one browser identifier as one person.

## CH15 | Insurance
**Mental model.** A bus for policies and claims ties together periodic exposure, discrete financial activity, lifecycle milestones, and accidents while preserving each process’s grain.

### CH15-C01 | Policy and claim lifecycle observations
**Priority.** Should know
**Topic.** Fact table patterns
**Source.** pp. 306–325
**Knowledge.** Policy transactions capture changes and related amounts. A periodic policy snapshot captures recurring status or exposure at the declared policy or coverage grain. Claim transactions capture individual activity such as payments. A claim accumulating snapshot tracks processing milestones. An accident factless event can represent who or what was involved without capturing a payment.

### CH15-P01 | Align premium and losses before computing a ratio
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 309–318, 322–326
**Rule type.** Invariant
**When applicable.** Policy and claim measures feed a consolidated insurance comparison.
**Recommended action.** Choose shared headers and period definitions, then summarize compatible premium and loss components independently or materialize an equivalent consolidated fact. Define coverage, earned or written premium, paid or incurred loss, and inclusion of adjustments.
**Rationale.** Selecting different financial bases or joining independent transaction grains changes the meaning or multiplicity of the result.
**Exceptions.** Keep product-specific attributes in custom schemas if they do not have portable semantics. Align only at a grain supported by both facts.
**Verification.** Reconcile both components against their source facts. Test policy periods without claims, claims without matched policy context, and multiple payments per claim.

![Premium from policy snapshots and paid loss from claim payments are summarized separately into a coverage-by-month comparison.](figures/insurance-consolidation.svg)

**Figure caption.** The premium and loss components need independently reconciled inputs and a common period and coverage basis before division.
**Figure source.** Original redraw based on Kimball and Ross, Fig. 15.10, printed p. 325.

### CH15-A01 | Design one mart for each report
**Priority.** Should know
**Topic.** Warehouse architecture
**Source.** pp. 326–330
**Failure.** Narrow report schemas produce overlapping copies of the same process, conflicting facts, and limited drill-down.
**Correction.** Establish atomic process facts and conform their shared dimensions and measurements. Add targeted summary or consolidated facts for established query requirements.

### CH15-Q01 | Explain divergent loss ratios
**Priority.** Must know
**Topic.** Cross-process integration
**Source.** pp. 316–318, 322–325
**Type.** Cross-chapter problem-solving
**Difficulty.** Advanced
**Related.** CH15-C01, CH15-P01, CH03-P01, CH01-C02
**Prompt.** Two reports show different loss ratios. One joins monthly policy rows to claim payments. The other combines earned premium and estimates of incurred loss. How would you investigate?
**Answer.** Specify the business ratio and time basis first. Check each numerator and denominator independently at a shared coverage, period, and currency grain. Inspect the first report for repeated premiums after the join and the second for the inclusion of reserves and other adjustments.
**Expected reasoning.** Identify both semantic disagreement and physical fanout. Reconcile additive components before division.
**Common mistakes.** Assuming paid equals incurred, averaging per-policy ratios, or deduplicating by measure value.

## CH16 | Building the Data Warehouse
**Mental model.** The business dimensional lifecycle links requirements to parallel technology, data, and analytics workstreams. Deployment and growth depend on them converging in a useful, validated release.

### CH16-C01 | The lifecycle is driven by business requirements
**Priority.** Must know
**Topic.** Delivery and operations
**Source.** pp. 332–347, 362–369
**Knowledge.** Assess readiness and sponsorship. Prioritize a question with business value, available data, and feasible scope. Architecture and product selection, dimensional modeling and staging, and analytic application work can progress in parallel once requirements are understood. Their outputs meet at deployment, followed by support and iterative growth.

![Requirements branch into technology, data and analytics tracks. They converge at deployment, followed by support and growth.](figures/warehouse-lifecycle.svg)

**Figure caption.** Read the three lanes as connected work. A physical platform, business-ready data, and usable analytics have to meet at deployment.
**Figure source.** Original simplified redraw based on Kimball and Ross, Fig. 16.1, printed p. 332.

### CH16-P01 | Prepare conformed dimensions before publishing facts
**Priority.** Must know
**Topic.** Delivery and operations
**Source.** pp. 358–362
**Rule type.** Recommended practice
**When applicable.** Loading process data into a relational dimensional warehouse with shared dimensions.
**Recommended action.** Assign ownership for dimensions. Extract and standardize source attributes, resolve natural keys and version changes, publish surrogate mappings and dimensional rows, then transform and resolve fact keys and load the facts. Define handling for unresolved references and late arrivals.
**Rationale.** Facts become queryable through known dimension rows, and reused dimensions preserve consistency between process releases.
**Exceptions.** The book discusses placeholder dimension rows where necessary. Use an explicit policy for unknown, pending, and inapplicable values with a documented reconciliation path.
**Verification.** Test key coverage, uniqueness at declared grain, historical version boundaries, and source control totals. Use retry-safe load behavior and validate that facts never become visible without their required dimensional context.

![Dimension loading branches into new entity, Type 1 correction or Type 2 change, with a choice to create, update or version the row.](figures/dimension-load-decisions.svg)

**Figure caption.** Record key assignment and publish conformed dimension mappings before a fact load tries to resolve dependent keys.
**Figure source.** Original simplified redraw based on Kimball and Ross, Fig. 16.4 and its load discussion, printed pp. 360–362.

### CH16-D01 | Deliver a bounded first iteration
**Priority.** Should know
**Topic.** Warehouse architecture
**Source.** pp. 334–346, 364–369
**Decision.** Choose a valuable process with approachable data. Use the bus matrix to factor out shared dimensions early. Scope detailed analytics and data products together with the people who will use them.
**Trade-off.** A consolidated profitability product provides broader insight but requires many sources, conformance, and cost policies. Deferring it can speed usable delivery while preserving the integration roadmap.

### CH16-Q01 | Stage an enterprise profitability roadmap
**Priority.** Must know
**Topic.** Delivery and operations
**Source.** pp. 334–346, 353–364, 367–369
**Type.** Architecture and design
**Difficulty.** Advanced
**Related.** CH16-C01, CH16-D01, CH16-P01, CH03-C02, CH05-P01
**Prompt.** The sponsor requests enterprise customer profitability in the first release. Sales is reliable, cost feeds are inconsistent, and customer matching varies by channel. How do you scope and verify delivery?
**Answer.** Use the bus matrix to identify process facts and shared customer, product, and date definitions. Start with a sales release tied to a specific decision, with quality checks and reconciled metrics. Schedule cost integration and approved allocation as prerequisites for consolidated profitability.
**Expected reasoning.** Make sponsor outcomes and data readiness explicit. Set owner, grain, acceptance checks, and milestones for each dependency.
**Common mistakes.** Publishing unapproved cost allocations as definitive margin or promising full channel conformance without testing identity matching.

### CH16-Q02 | Correct an inferred dimension member safely
**Priority.** Should know
**Topic.** Data quality
**Source.** pp. 360–362
**Type.** Real-world case studies
**Difficulty.** Intermediate
**Related.** CH16-P01, CH08-P01, CH13-P01
**Prompt.** An order arrives before its product master row. Reports need the order amount immediately and must show unresolved products. How would you load and repair it?
**Answer.** Where permitted, create a placeholder product row tied to the scoped source key and use its surrogate on the order. Mark the description as pending. Complete the row when authoritative data arrives, checking history rules before treating the details as an overwrite.
**Expected reasoning.** Preserve fact totals and referential integrity, make pending quality visible, and test that reprocessing does not add duplicate facts or placeholders.
**Common mistakes.** Dropping the order through an unmatched join or assigning every unresolved source entity to one key when they must be reconciled individually.

## CH17 | Present Imperatives and Future Outlook
**Mental model.** The enduring concerns are accountable data use, resilient publishing, and metrics tied to decisions. Vendor and infrastructure forecasts belong to the book’s 2002 context.

### CH17-C01 | Accountability for data access
**Priority.** Should know
**Topic.** Governance and resilience
**Source.** pp. 375–379, 383–387
**Knowledge.** The authors argue for traceable data use and governance over who can see or act on sensitive information. Access monitoring itself creates sensitive records. Keep metric definitions and accountability visible across business processes. The chapter’s specific privacy forecasts and outsourcing recommendations are historical observations.

### CH17-P01 | Plan recovery of the publication service as a whole
**Priority.** Should know
**Topic.** Governance and resilience
**Source.** pp. 379–383
**Rule type.** Recommended practice
**When applicable.** The organization depends on warehouse data and supported analytic applications during disruption.
**Recommended action.** Identify indispensable data, metadata, publishing jobs, applications, and people. Plan independent recoverability and an executable restoration process.
**Rationale.** A copied database provides limited value if definitions, processes, access, or the skills needed to publish are unavailable.
**Exceptions.** Backup media and site arrangements in this edition are period-specific. Select recovery mechanisms to satisfy agreed operating needs.
**Verification.** Rehearse restoring a representative source-to-report path and reconcile published totals after recovery.

![Activation identifies the outage and notifies owners. Recovery restores data and pipelines. Reconstitution runs and reconciles the report before returning to service.](figures/reporting-recovery.svg)

**Figure caption.** Apply the recovery phases to a source-to-report rehearsal, including tests of the published result.
**Figure source.** External supplement. Original warehouse adaptation of NIST SP 800-34 Rev. 1, Fig. 4-1, §4, PDF p. 48 (2010). See also Kimball and Ross, printed pp. 379–383.
**Figure URL.** https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf#page=48

### CH17-D01 | Treat platform sourcing as an operating decision
**Priority.** Nice to know
**Topic.** Governance and resilience
**Source.** pp. 385–387
**Decision.** Evaluate who controls service levels, change schedules, data access, and recovery. Retain the ability to verify outputs when analytics are supplied by a package or external provider.
**Trade-off.** A provider can contribute specialist skills and capacity. The organization still needs to assess continuity and retain practical control over critical business definitions. The book’s ASP predictions are dated.

### CH17-Q01 | Test a claim that the warehouse is recoverable
**Priority.** Should know
**Topic.** Governance and resilience
**Source.** pp. 379–383
**Type.** Explain why
**Difficulty.** Intermediate
**Related.** CH17-P01, CH16-P01
**Prompt.** The warehouse has a database backup. Why might the business still lose reporting after restoring it?
**Answer.** Reports also depend on measure metadata, pipeline and access configuration, source availability, trained operators, and deployed applications. Test producing and verifying the report after restoring the service dependencies.
**Expected reasoning.** Treat a successful query and reconciled output as acceptance criteria for a representative report.
**Common mistakes.** Testing only database startup or assuming a replica covers loss of all copies or operational dependencies.
