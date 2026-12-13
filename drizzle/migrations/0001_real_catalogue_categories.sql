UPDATE "categories" SET "slug" = 'industrial-machinery', "name" = 'Industrial Machinery', "description" = 'Sample category for machinery imports. Models, specifications, origin and availability to be confirmed.' WHERE "id" = 'cat1';
--> statement-breakpoint
UPDATE "categories" SET "slug" = 'vehicles', "name" = 'Vehicles', "description" = 'Sample category for passenger and commercial vehicle imports. Models, specifications, origin and availability to be confirmed.' WHERE "id" = 'cat2';
--> statement-breakpoint
UPDATE "categories" SET "slug" = 'construction-equipment', "name" = 'Construction Equipment', "description" = 'Sample category for construction machinery imports. Models, specifications, origin and availability to be confirmed.' WHERE "id" = 'cat3';
--> statement-breakpoint
UPDATE "categories" SET "slug" = 'power-electrical', "name" = 'Power & Electrical', "description" = 'Sample category for power generation and electrical equipment imports. Models, specifications, origin and availability to be confirmed.' WHERE "id" = 'cat4';
--> statement-breakpoint
UPDATE "products" SET "slug" = 'industrial-processing-machine', "name" = 'Industrial Processing Machine', "reference" = 'SAMPLE-MCH-001', "product_type" = 'Machinery', "description" = 'Sample listing for an industrial processing machine. Specifications, origin and availability to be confirmed.' WHERE "id" = 'p1';
--> statement-breakpoint
UPDATE "products" SET "slug" = 'workshop-machine-tool', "name" = 'Workshop Machine Tool', "reference" = 'SAMPLE-MCH-002', "product_type" = 'Machinery', "description" = 'Sample listing for a workshop machine tool. Specifications, origin and availability to be confirmed.' WHERE "id" = 'p2';
--> statement-breakpoint
UPDATE "products" SET "slug" = 'passenger-car', "name" = 'Passenger Car', "reference" = 'SAMPLE-VEH-001', "product_type" = 'Passenger vehicle', "description" = 'Sample listing for a passenger car. Models, specifications, origin and availability to be confirmed.' WHERE "id" = 'p3';
--> statement-breakpoint
UPDATE "products" SET "slug" = 'light-commercial-truck', "name" = 'Light Commercial Truck', "reference" = 'SAMPLE-VEH-002', "product_type" = 'Commercial vehicle', "description" = 'Sample listing for a light commercial truck. Models, specifications, origin and availability to be confirmed.' WHERE "id" = 'p4';
--> statement-breakpoint
UPDATE "products" SET "slug" = 'compact-excavator', "name" = 'Compact Excavator', "reference" = 'SAMPLE-CON-001', "product_type" = 'Construction machinery', "description" = 'Sample listing for a compact excavator. Specifications, origin and availability to be confirmed.' WHERE "id" = 'p5';
--> statement-breakpoint
UPDATE "products" SET "slug" = 'diesel-generator-set', "name" = 'Diesel Generator Set', "reference" = 'SAMPLE-PWR-001', "product_type" = 'Power equipment', "description" = 'Sample listing for a diesel generator set. Specifications, origin and availability to be confirmed.' WHERE "id" = 'p6';
