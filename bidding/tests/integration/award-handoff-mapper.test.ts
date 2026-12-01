import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildAwardHandoffBody } from "../../src/lib/integration/award-handoff-mapper";

describe("award handoff mapper", () => {
  it("maps routeDetails to TMS lane points", () => {
    const body = buildAwardHandoffBody({
      idempotencyKey: "tms-handoff:lr1:bid1",
      clientCompany: { id: "client-co", tmsClientId: "tms-client-1" },
      requirement: {
        id: "lr1",
        clientCompanyId: "client-co",
        status: "AWARDED",
        title: "Steel run",
        originSummary: "Pune",
        destinationSummary: "Mumbai",
        routeDetails: {
          pickup: {
            label: "Plant gate",
            city: "Pune",
            state: "MH",
            pincode: "411001",
          },
          destination: {
            label: "Warehouse 7",
            city: "Mumbai",
            state: "MH",
            pincode: "400001",
          },
        },
        timing: { pickupAt: "2026-10-12T06:00:00+05:30", deliveryBy: "" },
        materialDescription: "Steel coils",
        quantity: "18.000" as never,
        quantityUnit: "MT",
        vehicleType: "OPEN_BODY",
        vehicleRequirements: "Tarpaulin",
        additionalInstructions: null,
        clientBudgetAmount: "72000.00" as never,
        singleTruck: true,
        pricingPolicyVersionId: null,
        publishedAt: new Date(),
        cancelledAt: null,
        awardedBidId: "bid1",
        awardedAt: new Date(),
        awardedByUserId: "u1",
        version: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdByUserId: null,
      },
      bid: {
        id: "bid1",
        loadRequirementId: "lr1",
        vendorCompanyId: "vendor-co",
        status: "ACCEPTED",
        createdAt: new Date(),
        updatedAt: new Date(),
        vendorCompany: {
          id: "vendor-co",
          legalName: "Carrier LLP",
          tradeName: null,
          pan: null,
          gstin: null,
          isGstRegistered: false,
          contactEmail: null,
          contactPhone: null,
          registeredAddress: null,
          city: null,
          state: null,
          pincode: null,
          status: "ACTIVE",
          tmsClientId: null,
          tmsVendorId: "tms-vendor-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      acceptance: {
        id: "acc1",
        bidId: "bid1",
        acceptedOfferId: "offer1",
        acceptedByUserId: "u1",
        acceptedAt: new Date(),
      },
      acceptedOffer: {
        id: "offer1",
        bidId: "bid1",
        sequenceNumber: 1,
        side: "VENDOR",
        vendorPriceAmount: "38000.00" as never,
        clientPriceAmount: "45000.00" as never,
        currencyCode: "INR",
        pricingPolicyVersionId: "pol1",
        createdByUserId: "u2",
        priorOfferId: null,
        idempotencyKey: null,
        createdAt: new Date(),
      },
    });

    assert.equal(body.lane.from.city, "Pune");
    assert.equal(body.lane.from.addressLine1, "Plant gate");
    assert.equal(body.lane.to.pincode, "400001");
    assert.equal(body.cargo.weightValue, 18);
    assert.equal(body.cargo.weightUnit, "MT");
    assert.equal(body.clientPriceInr, 72000);
    assert.equal(body.vendorPriceInr, 38000);
    assert.equal(body.cargo.vehicleTypeCode, "TRUCK_32FT_SINGLE");
  });

  it("rejects handoff when client budget is missing", () => {
    assert.throws(
      () =>
        buildAwardHandoffBody({
          idempotencyKey: "tms-handoff:lr1:bid1",
          clientCompany: { id: "client-co", tmsClientId: "tms-client-1" },
          requirement: {
            id: "lr1",
            clientCompanyId: "client-co",
            status: "AWARDED",
            title: "Steel run",
            originSummary: "Pune",
            destinationSummary: "Mumbai",
            routeDetails: {
              pickup: { label: "Plant", city: "Pune", state: "MH", pincode: "411001" },
              destination: { label: "WH", city: "Mumbai", state: "MH", pincode: "400001" },
            },
            timing: { pickupAt: "2026-10-12T06:00:00+05:30", deliveryBy: "" },
            materialDescription: "Steel coils",
            quantity: "18.000" as never,
            quantityUnit: "MT",
            vehicleType: "OPEN_BODY",
            vehicleRequirements: "Tarpaulin",
            additionalInstructions: null,
            clientBudgetAmount: null,
            singleTruck: true,
            pricingPolicyVersionId: null,
            publishedAt: new Date(),
            cancelledAt: null,
            awardedBidId: "bid1",
            awardedAt: new Date(),
            awardedByUserId: "u1",
            version: 2,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdByUserId: null,
          },
          bid: {
            id: "bid1",
            loadRequirementId: "lr1",
            vendorCompanyId: "vendor-co",
            status: "ACCEPTED",
            createdAt: new Date(),
            updatedAt: new Date(),
            vendorCompany: {
              id: "vendor-co",
              legalName: "Carrier LLP",
              tradeName: null,
              pan: null,
              gstin: null,
              isGstRegistered: false,
              contactEmail: null,
              contactPhone: null,
              registeredAddress: null,
              city: null,
              state: null,
              pincode: null,
              status: "ACTIVE",
              tmsClientId: null,
              tmsVendorId: "tms-vendor-1",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
          acceptance: {
            id: "acc1",
            bidId: "bid1",
            acceptedOfferId: "offer1",
            acceptedByUserId: "u1",
            acceptedAt: new Date(),
          },
          acceptedOffer: {
            id: "offer1",
            bidId: "bid1",
            sequenceNumber: 1,
            side: "VENDOR",
            vendorPriceAmount: "38000.00" as never,
            clientPriceAmount: "45000.00" as never,
            currencyCode: "INR",
            pricingPolicyVersionId: "pol1",
            createdByUserId: "u2",
            priorOfferId: null,
            idempotencyKey: null,
            createdAt: new Date(),
          },
        }),
      /CLIENT_BUDGET_REQUIRED|client budget/i,
    );
  });
});
