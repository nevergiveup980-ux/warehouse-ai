// RUNLU stable release loader.
// qrcode.js requests this file with a unique cache-busting query on every page load.
// Keep historical business hotfix files immutable when possible; the release token below
// guarantees that any intentionally revised layer is fetched again for this release.
(() => {
  const RELEASE='127';
  const BUILD145_GUARD_TOKEN='127-build145-replay-guard';
  const SYNC_FIX_TOKEN=BUILD145_GUARD_TOKEN+'-sync231';
  const BUILD146_ADOPTION_GUARD_TOKEN='127-build146-adoption-replay-guard';
  const BUILD147_CONFLICT_REFRESH_TOKEN='127-build147-held-inventory-conflict-refresh-sync231';
  const BUILD112_V8_PRODUCT_LINK_TOKEN='127-v8-product-link-bridge-e304';
  const files=[
    'build062-hotfix.js','build063-hotfix.js','build064-hotfix.js','build065-hotfix.js','build066-hotfix.js','build067-hotfix.js','build068-hotfix.js','build069-hotfix.js','build070-hotfix.js','build070-guard.js','build071-hotfix.js','build072-hotfix.js','build072-adoption.js','build072-carpet-identity.js','build073-hotfix.js','build074-hotfix.js','build075-hotfix.js','build078-hotfix.js','build079-hotfix.js','build080-hotfix.js','build081-hotfix.js','build083-hotfix.js','build084-hotfix.js','build085-hotfix.js','build087-hotfix.js','build088-hotfix.js','build089-cache-coherence.js','build090-conflict-isolated-refresh.js','build147-held-inventory-conflict-refresh.js','build091-carpet-edit-duplicate-guard.js','build092-return-child-idempotency.js','build093-exact-carpet-target.js','build094-supplier-pickup.js','build095-stock-receiving-accounting.js','build096-flooring-return.js','build097-flooring-po-handoff.js','build098-flooring-handoff-after-access.js','build099-job-specific-routing.js','build100-flooring-handoff-routing-authority.js','build101-job-specific-banner-dedupe.js','build102-flooring-po-item-handoff.js','build103-flooring-po-prefill-stability.js','build104-flooring-central-task-authority.js','build105-item-inventory-transfer.js','build106-hide-zero-inventory.js','build107-scan-gateway-stop-snap.js','build108-carpet-sample-checkout.js','build109-carpet-label-original-style.js','build111-sales-followup-workflow.js','build112-product-link-recovery.js','build113-general-sample-checkout.js','build114-transfer-edit-routing.js','build118-command-center-live-record-history.js','build119-history-dedupe-delete-guard.js','build120-carpet-receiving-cloud-identity.js','build120-carpet-receiving-completion-guard.js','build121-quiet-product-recovery-notice.js','build122-cloud-delete-safety.js','build123-cloud-status-ux.js','build124-shared-carpet-physical-identity.js','build125-pending-carpet-placeholder-adoption.js','build126-finalize-pending-carpet-arrival.js','build127-carpet-receiving-guard-authority.js','build128-operation-save-authority.js','build129-transfer-ui-authority.js','build130-product-action-routing-authority.js','build131-shipping-inventory-identity-authority.js','build132-product-shipping-selection-authority.js','build133-product-identity-recovery.js','build148-carpet-return-save-diagnostics.js','build082-version-authority.js','sync-diagnostics.js'
  ];
  document.documentElement.setAttribute('data-runlu-loaded-build',RELEASE);
  window.__RUNLU_LOADED_RELEASE__=RELEASE;
  document.write(files.map(src=>{
    const token=src==='build072-hotfix.js'||src==='build072-carpet-identity.js'||src==='build090-conflict-isolated-refresh.js'?SYNC_FIX_TOKEN:src==='build072-adoption.js'?BUILD146_ADOPTION_GUARD_TOKEN:src==='build112-product-link-recovery.js'?BUILD112_V8_PRODUCT_LINK_TOKEN:src==='build147-held-inventory-conflict-refresh.js'?BUILD147_CONFLICT_REFRESH_TOKEN:RELEASE;
    return `<script src="${src}?r=${token}"><\/script>`;
  }).join(''));
})();
