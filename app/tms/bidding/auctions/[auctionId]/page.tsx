"use client";

import { use } from "react";

import BiddingAuctionDetailSection from "../../../../bidding-auction-detail-section";

type PageProps = {
  params: Promise<{ auctionId: string }>;
};

export default function TmsAuctionDetailPage({ params }: PageProps) {
  const { auctionId } = use(params);
  return <BiddingAuctionDetailSection auctionId={auctionId} />;
}
