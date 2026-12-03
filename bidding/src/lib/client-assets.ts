import { withBasePath } from "@/lib/env";

function clientAsset(file: string) {
  return withBasePath(`/client/${file}`);
}

function loginBackgroundSet(prefix: string) {
  return {
    webp: withBasePath(`/auth/${prefix}.webp`),
    webp1920: withBasePath(`/auth/${prefix}-1920.webp`),
    webp2560: withBasePath(`/auth/${prefix}-2560.webp`),
    avif: withBasePath(`/auth/${prefix}.avif`),
  } as const;
}

export const clientAssets = {
  logoDark: withBasePath("/brand/logo-dark.webp"),
  logoLight: withBasePath("/brand/logo-light.webp"),
  loginBackgroundVideo: withBasePath("/auth/login-background.webm"),
  loginBackgroundVendor: loginBackgroundSet("login-background"),
  loginBackgroundClient: loginBackgroundSet("login-background-client"),
  bannerTruck: clientAsset("10_banner_shunlink_truck.webp"),
  assignedTripsHighway: clientAsset("23_assigned_trips_highway.webp"),
  fleetTruckHero: clientAsset("22_fleet_truck_cutout.webp"),
  fleetTruckThumb: clientAsset("22_fleet_truck_thumb.webp"),
  sidebarGlowWave: clientAsset("21_sidebar_glow_wave.webp"),
  iconDocumentBlue: clientAsset("20_icon_document_filled_blue.webp"),
  kpiTotalInvoices: clientAsset("06_3d_total_invoices_cubes.webp"),
  kpiPaidInvoices: clientAsset("07_3d_paid_cards.webp"),
  kpiOutstandingInvoices: clientAsset("08_3d_outstanding_coins.webp"),
  kpiAmountOutstanding: clientAsset("09_3d_amount_outstanding_wallet.webp"),
  kpiDashboardTotalLoads: clientAsset("06_3d_total_invoices_cubes.webp"),
  kpiDashboardPaid: clientAsset("07_3d_paid_cards.webp"),
  kpiDashboardReadyToAward: clientAsset("08_3d_outstanding_coins.webp"),
  kpiDashboardUpcoming: clientAsset("09_3d_amount_outstanding_wallet.webp"),
  badgeAllInvoices: clientAsset("01_badge_invoice_pending.webp"),
  badgePaid: clientAsset("02_badge_paid_check.webp"),
  badgeOutstanding: clientAsset("03_badge_outstanding_hourglass.webp"),
  badgeRupee: clientAsset("04_badge_rupee_amount.webp"),
  badgeSettings: clientAsset("05_badge_invoice_settings.webp"),
} as const;