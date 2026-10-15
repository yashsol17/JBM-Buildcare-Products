/**
 * One-time content pass: the ~32 products below had single-sentence
 * placeholder-quality descriptions (vs. the richer TDS-backed copy already
 * on Tile Adhesive, Block Jointing Mortar, HackAid Plast and Wall Texture).
 * None of these have a datasheetUrl on file, so this is written from
 * standard construction-material knowledge (IS/MORTH conventions for
 * aggregates, typical application steps for paints/putties/grouts) rather
 * than a specific TDS. Run with: npx tsx src/scripts/enrichDescriptions.ts
 */
import { prisma } from "../database/prisma.js";

const DESCRIPTIONS: Record<string, string> = {
  "AAC Blocks":
    "Autoclaved aerated concrete (AAC) blocks manufactured from fly ash, cement, lime and an aerating agent, then cured under high-pressure steam for uniform cellular density. Typical dry density of 550-650 kg/m3 — roughly a third the weight of conventional clay bricks — with compressive strength of 3-4.5 N/mm2 (IS 2185 Part 3) and significantly better thermal insulation than clay brick. The precise block dimensions and smooth faces allow laying with thin-bed Block Jointing Mortar (2-3 mm joint) instead of 10-12 mm cement-sand mortar, cutting both material use and construction time. Lightweight handling reduces dead load on the structure, and the cellular structure gives good fire resistance and sound insulation. Sold by the cubic metre; common block sizes are 600 x 200 x 100/150/200/230 mm.",
  "Red Bricks":
    "Traditional fired-clay bricks, moulded and kiln-fired for strength and durability — the standard masonry unit for load-bearing and partition walls across most of India. Typical compressive strength of 3.5-7 N/mm2 depending on class/grade, with good thermal mass and fire resistance. Sold per piece; standard size is approximately 230 x 110 x 75 mm, though exact dimensions and strength grade vary by batch and source. Rate depends on grade and order quantity — request a quote and we will confirm pricing and delivery lead time for your order.",
  Ace:
    "Dolphin Ace is an acrylic-based exterior emulsion formulated for everyday outdoor wall painting on plaster, concrete and masonry. Weather and UV resistant with a smooth matt-to-low-sheen finish, it resists fading and provides a protective film against monsoon moisture. Apply 2 coats over a primed surface with a brush, roller or spray, diluting up to 15-20% with clean water for the first coat and less for subsequent coats; allow 4-6 hours drying between coats. Typical coverage is 100-120 sq. ft per litre per coat on a properly primed wall, varying with surface porosity.",
  Apex:
    "Dolphin Apex is a premium acrylic exterior emulsion with a higher resin content than standard grades, giving longer-lasting weather protection, better colour retention under UV exposure and improved resistance to algae and fungal growth in humid conditions. Suitable for plaster, concrete, brick and previously painted exterior surfaces. Apply 2 coats by brush, roller or spray after priming, thinning the first coat up to 20% with water and subsequent coats up to 10%; allow 4-6 hours between coats. Coverage is typically 110-130 sq. ft per litre per coat depending on surface texture and porosity.",
  Luster:
    "Dolphin Luster is an interior emulsion with a soft sheen finish, giving a brighter, more reflective look than a flat matt emulsion while remaining easier to wipe clean — suited to living areas, bedrooms and other interior spaces where a subtle gloss is preferred. Apply 2 coats by brush or roller over a primed and puttied surface, diluting as specified on the pack and allowing 4-6 hours drying between coats.",
  "Oil Bond Distemper":
    "Oil-bound distemper for interior walls — a traditional, economical water-thinnable coating with a flat matt finish, suitable for bedrooms, living areas and other low-moisture interior spaces. Offers reasonable washability for day-to-day cleaning, though it is less durable and less water-resistant than an acrylic emulsion, making it best suited to budget-conscious interior work rather than high-traffic or damp areas. Dilute with water as specified on the pack, apply 2 coats by brush or roller over a primed and puttied surface, allowing 4-6 hours drying between coats.",
  "Tractor Emulsion":
    "Dolphin Tractor Emulsion is an acrylic-based interior wall paint offering a smooth matt finish with good hiding power and coverage for everyday residential and commercial interiors. It dries low-odour and is washable enough for routine cleaning, striking a balance between the economy of distemper and the durability of a premium emulsion. Dilute with water as specified on the pack and apply 2 coats by brush, roller or spray over a primed and puttied wall, allowing 4-6 hours drying between coats; typical coverage is around 120-140 sq. ft per litre per coat on a smooth, primed surface.",
  "Damp Proof":
    "Dolphin Damp Proof is an elastomeric waterproof coating for roofs, terraces and exterior walls affected by rising or penetrating moisture, applied before the decorative finish. Its flexible film bridges hairline surface cracks and resists UV and weathering, blocking water ingress while remaining breathable enough not to trap vapour behind the coating. Apply on a clean, dry, structurally sound surface in 2-3 coats by brush or roller, allowing each coat to dry fully (typically 4-6 hours) before the next; crack-bridging ability and total film thickness depend on the number of coats applied.",
  "Water Primer":
    "Water-based acrylic primer applied to interior and exterior walls before the finish coat of paint, sealing the porous plaster or putty surface, improving paint adhesion and reducing the amount of finish coat needed to achieve even coverage and colour. It also helps even out surface alkalinity on fresh plaster, reducing the risk of blistering or peeling in the top coat. Apply one coat by brush or roller after diluting as specified on the pack, and allow to dry fully (typically 2-4 hours) before applying the finish coat.",
  "Acrylic Putty":
    "Dolphin Acrylic Putty is a ready-mixed, water-based acrylic wall putty used to fill hairline cracks and level minor surface irregularities before painting, mainly on interior walls and ceilings. Its flexible polymer binder resists cracking on minor substrate movement, unlike rigid cement-based putties, and bonds well to plaster, POP and painted surfaces. Apply with a putty knife in a thin coat (1-2 mm), sand smooth once touch-dry (typically 2-4 hours), and finish with a primer coat before painting. Best used for localised filling and touch-ups rather than as a full-wall skim coat.",
  "Asipex Wall Putty":
    "Dolphin Asipex Wall Putty is a white cement-based polymer-modified putty used to create a smooth, pinhole-free surface on plastered walls and ceilings ahead of painting. It bonds strongly to both cement plaster and POP, resists efflorescence, and is suitable for interior and exterior use. Mix with clean water to a lump-free paste and apply in two thin coats (1-1.5 mm each) with a putty blade, sanding lightly between coats once dry (typically 4-5 hours per coat); total dry film should not exceed 2-3 mm. Coverage is roughly 16-18 sq. ft per kg for a two-coat application.",
  "Cement Paint":
    "Dolphin Cement Paint is a water-based, cement-bound coating for exterior masonry — brick, block and plastered walls — offering a breathable, economical alternative to acrylic emulsions for large surface areas such as boundary walls and industrial buildings. It allows trapped wall moisture to escape rather than blister the film, and resists algae growth in damp conditions. Mix with clean water to a smooth, lump-free paste and apply within the working time stated on the pack (typically 2-3 hours); apply 2 coats by brush on a dampened (not wet) masonry surface, curing each coat lightly with water for better bond.",
  "Dry Wall Putty (Coarse)":
    "Coarse-grade white cement-based dry wall putty used as the first application coat to level uneven or rough plaster before the fine finishing coat. Its larger particle size fills deeper surface irregularities and hairline cracks more effectively than fine putty in a single pass, reducing the number of coats needed to achieve a flat surface. Mix with clean water to a workable paste, apply with a putty blade in a coat up to 2-3 mm thick, and allow to dry fully (typically 4-6 hours) before sanding and applying the fine coat.",
  "Dry Wall Putty (Fine)":
    "Fine-grade white cement-based dry wall putty used as the final smoothing coat to give a uniform, paint-ready finish after a coarse levelling coat (or directly on reasonably flat plaster). Its finer particle size produces a smoother, more polished surface with minimal sanding required. Mix with clean water to a lump-free paste and apply in a thin coat (1-1.5 mm) with a putty blade; allow to dry fully before light sanding and priming. Not intended to fill deep surface defects — use the coarse grade first on heavily uneven plaster.",
  "Epoxy Putty":
    "Two-part epoxy putty (resin and hardener) for structural filling and repair where high mechanical strength, chemical resistance and water-tightness are required — patching concrete and metal, bedding fixtures, and repairs in damp or wet areas where cement-based fillers would fail. Knead equal parts resin and hardener by hand until the colour is uniform, then apply and shape within the stated working time (typically 15-30 minutes at room temperature); it cures hard enough for light use within a few hours and reaches full strength within 24 hours. Adheres to concrete, metal, wood and most masonry substrates without a separate primer in most applications.",
  "Polymer Modified Putty":
    "Polymer-modified white cement putty with an added acrylic polymer that improves adhesion, flexibility and water resistance compared with standard cement putty, reducing the risk of cracking and flaking on surfaces exposed to minor movement or dampness. Suitable for both interior and exterior walls, and for application over slightly damp (not wet) plaster where standard putty might otherwise fail to bond. Mix with clean water to a smooth paste and apply in two thin coats, sanding lightly between coats once dry, before priming and painting.",
  "White Cement Paint":
    "White cement-based paint used as an economical, breathable coating for exterior and interior masonry, giving a bright white base finish or serving as an undercoat before a tinted cement paint top coat. Its cement binder allows trapped wall moisture to escape rather than blister the film, making it well suited to new or slightly damp masonry. Mix with clean water to a smooth paste and apply within the working time stated on the pack; apply 2 coats by brush on a lightly dampened surface for best bond and curing.",
  "Burnt Silica Sand":
    "Burnt (calcined) silica sand is natural silica sand heat-treated at high temperature to remove moisture and organic impurities, giving a bone-dry, free-flowing filler with consistent particle size. Used as a functional filler in dry-mix mortars, tile adhesives, grouts and epoxy compounds where moisture-free raw material is essential for shelf life and consistent mixing. Chemically inert and does not react with cement or polymer binders. Sold by weight; grading and silica content can be confirmed on request for specific formulation needs.",
  GP2:
    "GP2 is a high-strength, non-shrink, cementitious precision grout formulated for structural grouting applications — machine base plates, anchor bolts, bearing pads and column pockets — where positive contact and load transfer are critical. Its controlled expansion compensates for plastic and drying shrinkage, giving full, void-free contact under the baseplate, and it reaches high early strength to allow faster equipment commissioning. Flowable consistency allows pouring or pumping into confined gaps; typical pour thickness ranges from 10 mm to 50 mm in a single lift, with thicker sections requiring aggregate extension. Sold by the bag; rate depends on grade and order size.",
  "Grout (Cement)":
    "Cement-based grout for filling tile joints after installation, available in standard and polymer-modified formulations for improved water and stain resistance. Mix with clean water to a smooth, lump-free paste and apply diagonally across joints with a rubber float, cleaning excess grout from the tile surface with a damp sponge before it fully sets (typically within 15-20 minutes of application). Suitable for floor and wall tile joints from 2 mm up to around 10 mm wide; for wider joints or high-movement areas, an epoxy grout is recommended. Rate depends on grade and pack size.",
  "Grout (Epoxy)":
    "Two-part epoxy grout combining an epoxy resin base with a hardener for joints that need high stain, chemical and water resistance — kitchens, bathrooms, swimming pools, and industrial or commercial floors subject to frequent cleaning or chemical exposure. Unlike cement-based grout, it is virtually non-porous once cured, resists mould and mildew growth, and holds colour consistently without efflorescence. Mix only the quantity usable within the stated pot life (typically 30-45 minutes), apply with a rubber float, and clean the tile surface with a damp sponge in a diagonal motion before the epoxy skins over. Rate depends on grade and pack size.",
  "River Sand":
    "Naturally occurring river sand, dredged and washed to reduce silt and clay content, used as a fine aggregate in masonry mortar, plaster and concrete mixes. Its rounded particle shape gives good workability and finish, particularly favoured for plastering where a smooth surface is needed. Silt content and gradation can vary by source and season; request a sample or test certificate for projects with strict IS 383 gradation requirements. Rate depends on grade and volume ordered.",
  "Silica Sand":
    "Washed and graded silica (quartz) sand used as a functional filler and aggregate in putties, plasters, grouts, epoxy flooring and dry-mix mortars. High silica content gives chemical inertness, hardness and consistent particle size across batches, improving the strength and finish of the end product compared with unwashed natural sand. Available in multiple mesh gradations to suit different formulations — finer grades for putties and skim coats, coarser grades for mortars and grouts. Rate depends on grade and volume ordered.",
  "Gypsum Powder":
    "Fine gypsum plaster powder for smooth internal wall and ceiling finishing, applied directly over brick, block or concrete without a separate sand-cement base coat in most cases. Sets significantly faster than cement plaster (typically within 45-90 minutes of mixing) and, unlike cement plaster, needs no water curing after application, saving both time and water on site. The finished surface is naturally smooth and level, reducing or eliminating the need for a putty coat before painting. Mix only the quantity usable within the working time, apply in a single coat up to around 12-15 mm, and avoid re-tempering set material with extra water, which weakens the final surface.",
  "Lime Plaster":
    "Lime-based plaster made from hydraulic lime and selected aggregates, used for traditional construction, heritage restoration and conservation work. Its breathable, vapour-permeable nature allows moisture to pass through and evaporate rather than becoming trapped behind an impermeable cement layer — important on older masonry, which was typically built without a damp-proof course. The lower stiffness compared with cement plaster also makes it more tolerant of minor building movement without cracking. Apply in thinner coats than cement plaster and allow a longer, slower cure, keeping the surface protected from rapid drying and frost in the first few days.",
  "Crush Sand":
    "Manufactured sand produced by crushing hard stone and screening it to a fine gradation (typically IS 383 Zone II), used as a substitute for natural river sand in plaster, masonry mortar and concrete where river sand supply is restricted or quality is inconsistent. Its angular particle shape and controlled silt content give more predictable strength and workability than variable natural sand. Supplied by the cubic metre; delivered loose to site. Contact us to confirm lead time for large volumes.",
  "Grit Sand":
    "Coarse, sharp-edged crushed aggregate used in concrete mixes and cement screeds where higher mechanical interlock and strength are needed than fine sand alone provides. The angular grit particles bind well with cement paste, improving compressive strength and reducing segregation in concrete. Supplied by the cubic metre in 6 aggregate grades — 10 mm, 20 mm, 40 mm, 60 mm, 80 mm, 100 mm — delivered loose to site; contact us to confirm lead time for large volumes.",
  "GSB Sand":
    "Granular Sub-Base (GSB) material — well-graded crushed aggregate used as the foundation sub-base layer under roads, pavements and hardstanding areas, per standard MORTH/IRC road construction specification. Its graded particle sizes interlock and compact to form a strong, free-draining load-bearing layer beneath the road surface, distributing traffic loads and preventing moisture accumulation under the pavement. Supplied by the cubic metre in a range of grades to suit project specification; delivered loose to site.",
  "M-Sand":
    "Fine manufactured sand (M-Sand), crushed and graded to IS 383 Zone II specification (150 micron to 2.36 mm) with controlled, near-zero silt content — produced as a consistent, quality-controlled alternative to natural river sand for plastering, masonry mortar and concrete work. Its finer, more uniform gradation compared with coarser crushed aggregates makes it specifically suited to plaster and brick/block-laying mortar where a smooth, workable mix is needed. Supplied by the cubic metre; delivered loose to site.",
  "Metal Sand":
    "Crushed stone aggregate (commonly known as 'metal' in Indian construction) used as coarse aggregate in concrete, road base work and general filling. Produced by mechanically crushing quarried stone and screening to the required size, giving angular, mechanically strong particles that bond well with cement paste in concrete mixes. Supplied by the cubic metre in 6 grades — 10 mm, 20 mm, 40 mm, 60 mm, 80 mm, 100 mm — delivered loose to site; contact us to confirm lead time for large volumes.",
  "Murum Sand":
    "Murum — a naturally occurring lateritic/weathered rock material common across the Deccan plateau — used for road sub-grade preparation, site filling, levelling and backfilling behind retaining structures. Its mix of fine and coarse particles compacts well under rolling, making it a cost-effective fill material for building up ground levels before foundation or road-base work. Supplied by the cubic metre; delivered loose to site; contact us to confirm lead time for large volumes.",
  "Rubble Sand":
    "Crushed stone rubble aggregate used for foundation filling, plain cement concrete (PCC) sub-base work and general site filling where bulk, compactable fill material is needed rather than a fine-graded aggregate. Supplied by the cubic metre in a range of grades; delivered loose to site; contact us to confirm lead time for large volumes.",
  "WMM Sand":
    "Wet Mix Macadam (WMM) — a graded crushed aggregate mixed to an optimum moisture content and compacted in layers — used as a base or sub-base course in road construction per MORTH specification. The graded mix of aggregate sizes, when compacted at the correct moisture content, forms a dense, stable layer capable of carrying the load of the road surface above it. Supplied by the cubic metre; delivered loose to site; contact us to confirm lead time for large volumes.",
};

const main = async () => {
  let updated = 0;
  let missing: string[] = [];

  for (const [name, description] of Object.entries(DESCRIPTIONS)) {
    const result = await prisma.product.updateMany({
      where: { name, deletedAt: null },
      data: { description },
    });
    if (result.count === 0) missing.push(name);
    else updated += result.count;
  }

  console.log(`Updated ${updated} products.`);
  if (missing.length > 0) console.log(`No matching product found for: ${missing.join(", ")}`);
};

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
