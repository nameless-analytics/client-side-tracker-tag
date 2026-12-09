// --------------------------------------------------------------------------------------------------------------
// NAMELESS ANALYTICS | CLIENT SIDE | TRACKER TAG
// This tag template is used to send requests to the Nameless Analytics Server-Side Client Tag.
// --------------------------------------------------------------------------------------------------------------

const log = require('logToConsole');
const getTimestampMillis = require('getTimestampMillis');
const queryPermission = require('queryPermission');
const injectScript = require('injectScript');
const callInWindow = require('callInWindow');
const getUrl = require('getUrl');
const readTitle = require('readTitle');
const getReferrerUrl = require('getReferrerUrl');
const isConsentGranted = require('isConsentGranted');
const addConsentListener = require('addConsentListener');
const templateStorage = require('templateStorage');
const JSON = require('JSON');
const getQueryParameters = require('getQueryParameters');
const getContainerVersion = require('getContainerVersion');
const copyFromDataLayer = require('copyFromDataLayer');
const copyFromWindow = require('copyFromWindow');
const Object = require('Object');
const generateRandom = require('generateRandom');
const setCookie = require('setCookie');
const getCookieValues = require('getCookieValues');
const makeInteger = require('makeInteger');
const fromBase64 = require('fromBase64');
const getType = require('getType');
const encodeUri = require('encodeUri');


// --------------------------------------------------------------------------------------------------------------
// CONSTANTS
// --------------------------------------------------------------------------------------------------------------

const library_version_number = '1.0.0';
const id_length = 15;
const id_chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

const config = data.config_variable;
const event_name = (data.event_name === 'standard') ? data.standard_event_name : data.custom_event_name;

if (getType(config) !== 'object' || config.is_na_config_variable !== true) {
  log(event_name, '>', 'NAMELESS ANALYTICS');
  log(event_name, '>', 'CHECKING CONFIGURATION VARIABLE');
  log(event_name, '>', '  🔴 Tracker configuration error: event has invalid Nameless Analytics Client-side Tracker Configuration Variable');
  log(event_name, '>', 'REQUEST STATUS');
  log(event_name, '>', '  🔴 Request aborted');
  data.gtmOnSuccess();
  return;
}

const respect_consent_mode = config.respect_consent_mode;


// Logs
let enable_logs = false;
if (config !== undefined && config.enable_logs) {
  if (config.enable_logs_debug_mode_only) {
    enable_logs = getContainerVersion().debugMode === true;
  } else {
    enable_logs = true;
  }
  
  if (enable_logs && data.disable_this_log) {
    enable_logs = false;
  }
} else {
  enable_logs = false;
}


// Page data
const page_snapshot = {
  page_hostname_protocol: getUrl('protocol') || null,
  page_hostname: getUrl('host') || null,
  page_title: readTitle() || null,
  page_url: getUrl() || null,
  page_path: getUrl('path') || null,
  page_fragment: getUrl('fragment') || null,
  page_query: getUrl('query') || null,
  page_extension: getUrl('extension') || null
};

const retrieve_page_status_code_storage_value = templateStorage.getItem('page_status_code') || false;
let retrieve_page_status_code = retrieve_page_status_code_storage_value;

if (config.add_page_status_code && event_name === 'page_view') {
  retrieve_page_status_code = true;
  if (!retrieve_page_status_code_storage_value) {
    templateStorage.setItem('page_status_code', true);
  }
}

const temp_page_referrer = getQueryParameters('na_page_referrer');
var page_referrer = (temp_page_referrer) ? temp_page_referrer : getReferrerUrl();
page_referrer = (page_referrer === '') ? null : page_referrer;

var pv_count = templateStorage.getItem('pv_count_tracker'); // Count page_view events occurred in the same real page
if (!pv_count && event_name === 'page_view') {
  pv_count = 1;
} else if (event_name === 'page_view') {
  pv_count = pv_count + 1;
}
templateStorage.setItem('pv_count_tracker', pv_count);


// Event data
const timestamp = getTimestampMillis();

const hostname = page_snapshot.page_hostname;
const referrer_hostname = getReferrerUrl('host');
const datalayer = copyFromWindow('dataLayer');
const datalayer_event_name = copyFromDataLayer('event', 2);
const datalayer_unique_event_id = copyFromDataLayer('gtm.uniqueEventId', 2);

const alphanumeric_page_id = generate_alphanumeric();
const alphanumeric_event_id = generate_alphanumeric();


// Cross-domain
const encoded_cross_domain_id = getQueryParameters('na_id');
const raw_cross_domain_id = encoded_cross_domain_id ? fromBase64(encoded_cross_domain_id) : null;
const CROSS_DOMAIN_MAX_AGE_MS = 5 * 60 * 1000; // Cross-domain links are valid for 5 minutes

let cross_domain_id = null;


// Acquisition
const utm_source = (config.set_custom_utm_parameters_names) ? getQueryParameters(config.custom_source_name) : getQueryParameters('utm_source');
const utm_medium = (config.set_custom_utm_parameters_names && config.custom_medium_name) ? getQueryParameters(config.custom_medium_name) : getQueryParameters('utm_medium');
const utm_campaign = (config.set_custom_utm_parameters_names) ? getQueryParameters(config.custom_campaign_name) : getQueryParameters('utm_campaign');
const utm_id = (config.set_custom_utm_parameters_names) ? getQueryParameters(config.custom_campaign_id) : getQueryParameters('utm_id');
const utm_term = (config.set_custom_utm_parameters_names) ? getQueryParameters(config.custom_term_name) : getQueryParameters('utm_term');
const utm_content = (config.set_custom_utm_parameters_names) ? getQueryParameters(config.custom_content_name) : getQueryParameters('utm_content');

const gclid = getQueryParameters('gclid'); // Google Ads
const wbraid = getQueryParameters('wbraid'); // Google Ads
const gbraid = getQueryParameters('gbraid'); // Google Ads
const dclid = getQueryParameters('dclid'); // Google Floodlight
const msclkid = getQueryParameters('msclkid'); // Bing
const fbclid = getQueryParameters('fbclid'); // Facebook 
const ttclid = getQueryParameters('ttclid'); // TikTok 
const twclid = getQueryParameters('twclid'); // X
const li_fat_id = getQueryParameters('li_fat_id'); // Linkedin
const epik = getQueryParameters('epik'); // Pinterest
const scclid = getQueryParameters('scclid'); // SnapChat

const temp_source = getQueryParameters('na_source'); // Cross-domain source parameter when respect consent mode is enabled and consent is denied
const temp_medium = getQueryParameters('na_medium'); // Cross-domain medium parameter when respect consent mode is enabled and consent is denied
const temp_campaign = getQueryParameters('na_campaign'); // Cross-domain campaign parameter when respect consent mode is enabled and consent is denied
const temp_campaign_id = getQueryParameters('na_campaign_id'); // Cross-domain campaign ID parameter when respect consent mode is enabled and consent is denied
const temp_campaign_click_id = getQueryParameters('na_campaign_click_id'); // Cross-domain campaign click ID parameter when respect consent mode is enabled and consent is denied
const temp_campaign_click_id_type = getQueryParameters('na_campaign_click_id_type'); // Cross-domain campaign click ID type parameter when respect consent mode is enabled and consent is denied
const temp_campaign_term = getQueryParameters('na_campaign_term'); // Cross-domain campaign term parameter when respect consent mode is enabled and consent is denied
const temp_campaign_content = getQueryParameters('na_campaign_content'); // Cross-domain campaign content parameter when respect consent mode is enabled and consent is denied

var source = (temp_source) ? temp_source : ((referrer_hostname === hostname) ? null : ((utm_source) ? utm_source : ((referrer_hostname === '') ? 'direct' : referrer_hostname)));
var medium = (temp_medium) ? temp_medium : (utm_medium || null);
var campaign = (temp_campaign) ? temp_campaign : (utm_campaign || null);
var campaign_id = (temp_campaign_id) ? temp_campaign_id : (utm_id || null);
const click_ids = [['gclid', gclid], ['dclid', dclid], ['wbraid', wbraid], ['gbraid', gbraid], ['msclkid', msclkid], ['fbclid', fbclid], ['ttclid', ttclid], ['twclid', twclid], ['epik', epik], ['li_fat_id', li_fat_id], ['scclid', scclid]];
const found_click_id = click_ids.filter(item => item[1])[0];
var campaign_click_id = (temp_campaign_click_id) ? temp_campaign_click_id : (found_click_id ? found_click_id[1] : null);
var campaign_click_id_type = (temp_campaign_click_id) ? (temp_campaign_click_id_type || null) : (found_click_id ? found_click_id[0] : null);
var campaign_term = (temp_campaign_term) ? temp_campaign_term : (utm_term || null);
var campaign_content = (temp_campaign_content) ? temp_campaign_content : (utm_content || null);


// Default script paths
const default_na_url = 'https://cdn.jsdelivr.net/gh/nameless-analytics/client-side-tracker-tag@main/lib/nameless-analytics_v'+ library_version_number + '.min.js'; // Minified
//const default_na_url = 'https://cdn.jsdelivr.net/gh/nameless-analytics/client-side-tracker-tag@main/lib/nameless-analytics_v'+ library_version_number + '.js'; // Non-minified
const default_ua_parser_url = 'https://cdn.jsdelivr.net/npm/ua-parser-js@1.0.40/dist/ua-parser.pack.min.js';

// Custom script paths
const custom_libraries_path = encodeUri(config.custom_libraries_path || '');
const custom_na_url = 'https://' + config.custom_libraries_domain + custom_libraries_path + '/nameless-analytics_v'+ library_version_number + '.min.js'; // Minified
// const custom_na_url = 'https://' + config.custom_libraries_domain + custom_libraries_path + '/nameless-analytics_v'+ library_version_number + '.js'; // Non-minified
const custom_ua_parser_url = 'https://' + config.custom_libraries_domain + custom_libraries_path + '/ua-parser.pack.min.js'; //download the library from here: https://cdn.jsdelivr.net/npm/ua-parser-js@1.0.40/dist/ua-parser.pack.min.js

// Script paths
const na_url = (config.load_libraries_from_custom_location) ? custom_na_url : default_na_url;
const ua_parser_url = (config.load_libraries_from_custom_location) ? custom_ua_parser_url : default_ua_parser_url;

// Server side path
const endpoint_domain_name = config.endpoint_domain_name;
const endpoint_path = encodeUri(config.endpoint_path || '');
const full_endpoint = 'https://' + endpoint_domain_name + endpoint_path;


if (enable_logs) { log(event_name, '>', 'NAMELESS ANALYTICS'); }

// --------------------------------------------------------------------------------------------------------------
// CHECK CROSS DOMAIN ID
// --------------------------------------------------------------------------------------------------------------

if (config.enable_cross_domain_tracking && event_name === 'page_view' && pv_count === 1 && encoded_cross_domain_id) {
  if (enable_logs) {log(event_name, '>', 'CHECKING CROSS-DOMAIN ID');}

  if (!raw_cross_domain_id) {
    if (enable_logs) {log(event_name, '>', '  🔴 Invalid cross-domain ID: unable to decode na_id');}

  } else {
    const separator_index = raw_cross_domain_id.lastIndexOf('.');

    if (separator_index <= 0 || separator_index >= raw_cross_domain_id.length - 1) {
      if (enable_logs) {log(event_name, '>', '  🔴 Invalid cross-domain ID: invalid format');}
    } else {
      const session_id = raw_cross_domain_id.substring(0, separator_index);
      const decoration_timestamp = makeInteger(raw_cross_domain_id.substring(separator_index + 1));
      const elapsed_time = timestamp - decoration_timestamp;

      const is_valid_format = is_valid_session_id(session_id);
      const is_valid = is_valid_format && decoration_timestamp > 0 && elapsed_time >= 0 && elapsed_time <= CROSS_DOMAIN_MAX_AGE_MS;
      const is_expired = is_valid_format && decoration_timestamp > 0 && elapsed_time > CROSS_DOMAIN_MAX_AGE_MS;

      if (is_valid) {
        cross_domain_id = session_id;
        if (enable_logs) { log(event_name, '>', '  🟢 Valid cross-domain ID'); }
      } else if (is_expired) {
        if (enable_logs) { log(event_name, '>', '  🟠 Expired cross-domain ID'); }
      } else if (!is_valid_format) {
        if (enable_logs) { log(event_name, '>', '  🔴 Invalid cross-domain ID: invalid session_id format'); }
      } else {
        if (enable_logs) { log(event_name, '>', '  🔴 Invalid cross-domain ID'); }
      }

    }
  }
}


// --------------------------------------------------------------------------------------------------------------
// CHECK CONFIGURATION VARIABLE
// --------------------------------------------------------------------------------------------------------------


if (enable_logs) { log(event_name, '>', 'CHECKING CONFIGURATION VARIABLE'); }
if (enable_logs) { log(event_name, '>', '  🟢 Valid Nameless Analytics Client-side Tracker Configuration Variable'); }


// --------------------------------------------------------------------------------------------------------------
// CHECK SERVER-SIDE ENDPOINT
// --------------------------------------------------------------------------------------------------------------

if (enable_logs) { log(event_name, '>', 'CHECKING SERVER-SIDE ENDPOINT'); }

// No endpoint domain: the configuration has no endpoint for the current hostname
if (!endpoint_domain_name) {
  if (enable_logs) { log(event_name, '>', '  🔴 Unable to send request. Unauthorized domain:', (hostname) ? hostname : '(no hostname)'); }
  if (enable_logs) { log(event_name, '>', '  👉 No endpoint configured for this hostname. Computed endpoint:', full_endpoint); }

  if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
  if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
  data.gtmOnSuccess();
  return;

  // Endpoint domain present but malformed
} else if (!is_valid_endpoint_domain(endpoint_domain_name)) {
  if (enable_logs) { log(event_name, '>', '  🔴 Invalid server-side endpoint domain:', endpoint_domain_name); }
  if (enable_logs) { log(event_name, '>', '  👉 The domain must not contain the protocol or a path. Computed endpoint:', full_endpoint); }

  if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
  if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
  data.gtmOnSuccess();
  return;
} else {
  if (enable_logs) { log(event_name, '>', '  🟢 Valid server-side endpoint'); }
}

if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', 'TRACKER TAG CONFIGURATION'); }
if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  👉 Server-side requests endpoint path:', full_endpoint); }
if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  👉 Load libraries in first-party mode:', (config.load_libraries_from_custom_location) ? 'Yes' : 'No'); }
if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  👉 Enable cross-domain tracking?', (config.enable_cross_domain_tracking) ? 'Yes' : 'No'); }
if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  👉 Respect Google Consent Mode?', (respect_consent_mode) ? 'Yes' : 'No'); }


// --------------------------------------------------------------------------------------------------------------
// LOADING LIBRARIES
// --------------------------------------------------------------------------------------------------------------

if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', 'LOADING LIBRARIES'); }

// Load UA parser library
if (queryPermission('inject_script', ua_parser_url)) {
  injectScript(
    ua_parser_url,
    () => { // UA parser library loaded
      if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  🟢 UA parser library loaded from:', ua_parser_url); }

      // Load Main library
      if (queryPermission('inject_script', na_url)) {
        injectScript(
          na_url,
          () => { // Main library loaded  
            if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  🟢 Main library loaded from:', na_url); }

            // Check that the loaded files expose the expected functions (e.g. a wrong file served from a custom location)
            const missing_functions = ['UAParser', 'send_queued_requests', 'get_last_consent_values'].filter(function_name => getType(copyFromWindow(function_name)) !== 'function');
            if (missing_functions.length > 0) {
              if (enable_logs) { log(event_name, '>', '  🔴 Invalid library content. Missing functions:', missing_functions.join(', ')); }

              if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
              if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
              data.gtmOnFailure();
              return;
            }

            send_request(full_endpoint);
          },
          () => { // Main library not loaded
            if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  🔴 Main library not loaded from:', na_url); }

            if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
            if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
            data.gtmOnFailure();
          }, na_url // cached Main library
        );
      } else {
        if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  🔴 Permission denied: unable to load Main library from', na_url); }

        if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
        if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
        data.gtmOnFailure();
      }

    },
    () => { // UA parser library not loaded
      if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  🔴 UA parser library not loaded from:', ua_parser_url); }

      if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
      if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
      data.gtmOnFailure();
    }, ua_parser_url // cached UA parser library
  );
} else {
  if (enable_logs && event_name === 'page_view' && pv_count === 1) { log(event_name, '>', '  🔴 Permission denied: unable to load UA parser library from', ua_parser_url); }

  if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
  if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
  data.gtmOnFailure();
}


// --------------------------------------------------------------------------------------------------------------
// SEND REQUESTS
// --------------------------------------------------------------------------------------------------------------

function send_request(full_endpoint) {
  // Enable cross-domain
  if (config.enable_cross_domain_tracking) {
    set_cross_domain_listener(full_endpoint);
  }

  // Respect consent mode
  if (respect_consent_mode) {
    if (enable_logs) { log(event_name, '>', 'CHECKING GOOGLE CONSENT MODE'); }

    const consent_values = callInWindow('get_last_consent_values');
    const consent_type = consent_values.consent_type;
    const analytics_storage = consent_values.analytics_storage;

    // Check if consent mode is present
    if (consent_type === 'Consent mode not present') {
      if (enable_logs) { log(event_name, '>', '  🔴 Google Consent Mode not found'); }

      if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
      if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
      data.gtmOnSuccess();
      return;
    } else if (analytics_storage === null || analytics_storage === undefined) {
      if (enable_logs) { log(event_name, '>', '  🔴 analytics_storage not configured'); }

      if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
      if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
      data.gtmOnSuccess();
      return;
    } else if (consent_type === 'Default' || consent_type === 'Update') {
      // Consent denied
      if (!isConsentGranted("analytics_storage")) {
        if (enable_logs) { log(event_name, '>', '  🔴 analytics_storage denied'); }

        // Save temp cookie
        if (event_name === 'page_view' && pv_count === 1) {
          // if (enable_logs) { log(event_name, '>', 'CHECKING TEMP COOKIE'); }
          const temp_cookie_value = get_cookie('na_temp');

          if (get_cookie('na_temp') === null || get_cookie('na_temp') === undefined) {
            const temp_cookie_value = {
              source: source,
              medium: medium,
              campaign: campaign,
              campaign_id: campaign_id,
              campaign_click_id: campaign_click_id,
              campaign_click_id_type: campaign_click_id_type,
              campaign_term: campaign_term,
              campaign_content: campaign_content,
              page_referrer: page_referrer
            };

            set_cookie('na_temp', JSON.stringify(temp_cookie_value));
            if (enable_logs) { log(event_name, '>', '  🟢 Temp cookie saved:', temp_cookie_value); }
          } else {
            if (enable_logs) { log(event_name, '>', '  🟢 Temp cookie found:', temp_cookie_value); }
          }
        }

        var consent_listener_called = false;

        // Add consent listener
        addConsentListener("analytics_storage", (consent_type, consent_status) => {
          // When consent is denied  
          if (consent_listener_called || !consent_status) {
            return;
          }

          // When consent is granted
          consent_listener_called = true;
          if (enable_logs) { log(event_name, '>', '  🟢 analytics_storage granted'); }

          // if (enable_logs && event_name === 'page_view') {log(event_name, '>', 'CHECKING TEMP COOKIE');}
          const temp_cookie_value = get_cookie('na_temp');
          if (temp_cookie_value !== null && temp_cookie_value !== undefined && pv_count === 1) {
            source = temp_cookie_value.source;
            medium = temp_cookie_value.medium;
            campaign = temp_cookie_value.campaign;
            campaign_id = temp_cookie_value.campaign_id;
            campaign_click_id = temp_cookie_value.campaign_click_id;
            campaign_click_id_type = temp_cookie_value.campaign_click_id_type || null;
            campaign_term = temp_cookie_value.campaign_term;
            campaign_content = temp_cookie_value.campaign_content;
            page_referrer = temp_cookie_value.page_referrer;
          }

          // Build payload
          const payload = build_payload();
          if (!payload) {
            return;
          }

          // Send pending requests when consent is granted (GTM callbacks already called when the tag ran: call_gtm_callbacks = false)
          if (queryPermission('access_globals', 'execute', 'send_queued_requests')) {
            callInWindow('send_queued_requests', full_endpoint, payload, data, enable_logs, retrieve_page_status_code, false);
          } else {
            if (enable_logs) { log(event_name, '>', '  🔴 Permission denied: unable to call send_queued_requests'); }
            if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
            if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
          }
        });

        // The tag has done its job: the request is on hold until analytics_storage is granted
        if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
        if (enable_logs) { log(event_name, '>', '  🟡 Request on hold until analytics_storage is granted'); }
        data.gtmOnSuccess();

        // Consent granted  
      } else if (isConsentGranted("analytics_storage")) {
        if (enable_logs) { log(event_name, '>', '  🟢 analytics_storage granted'); }

        var temp_cookie_value = get_cookie('na_temp');

        // Delete temp cookie          
        if (event_name === 'page_view') {
          if (temp_cookie_value !== null && temp_cookie_value !== undefined) {
            if (enable_logs) { log(event_name, '>', '  🟢 Temp cookie found:', temp_cookie_value); }
            delete_cookie('na_temp', JSON.stringify({}));
            if (enable_logs) { log(event_name, '>', '  🟢 Temp cookie deleted'); }
          }
        }

        temp_cookie_value = get_cookie('na_temp');

        if (temp_cookie_value !== null && temp_cookie_value !== undefined && pv_count === 1) {
          source = temp_cookie_value.source;
          medium = temp_cookie_value.medium;
          campaign = temp_cookie_value.campaign;
          campaign_id = temp_cookie_value.campaign_id;
          campaign_click_id = temp_cookie_value.campaign_click_id;
          campaign_click_id_type = temp_cookie_value.campaign_click_id_type || null;
          campaign_term = temp_cookie_value.campaign_term;
          campaign_content = temp_cookie_value.campaign_content;
          page_referrer = temp_cookie_value.page_referrer;
        }

        // Build payload
        const payload = build_payload();
        if (!payload) {
          return;
        }

        // Send requests
        if (queryPermission('access_globals', 'execute', 'send_queued_requests')) {
          callInWindow('send_queued_requests', full_endpoint, payload, data, enable_logs, retrieve_page_status_code);
        } else {
          if (enable_logs) { log(event_name, '>', '  🔴 Permission denied: unable to call send_queued_requests'); }
          if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
          if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
          data.gtmOnFailure();
        }
      }
    } else {
      if (enable_logs) { log(event_name, '>', '  🔴 Unexpected consent type:', consent_type); }

      if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
      if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
      data.gtmOnFailure();
    }

    // Do not respect consent mode
  } else {
    // Build payload
    const payload = build_payload();
    if (!payload) {
      return;
    }

    // Send requests
    if (queryPermission('access_globals', 'execute', 'send_queued_requests')) {
      callInWindow('send_queued_requests', full_endpoint, payload, data, enable_logs, retrieve_page_status_code);
    } else {
      if (enable_logs) { log(event_name, '>', '  🔴 Permission denied: unable to call send_queued_requests'); }
      if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
      if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }
      data.gtmOnFailure();
    }
  }
}
// Set cross-domain listener
function set_cross_domain_listener(full_endpoint) {

  var set_cross_domain_listener_storage_value = templateStorage.getItem('set_cross_domain_listener') || false;
  const domains = config.cross_domain_domains.map(obj => obj.domain);

  if (!set_cross_domain_listener_storage_value) {
    if (enable_logs && event_name === 'page_view') { log(event_name, '>', 'ENABLING CROSS-DOMAIN TRACKING'); }

    if (queryPermission('access_globals', 'execute', 'set_cross_domain_listener')) {
      callInWindow('set_cross_domain_listener', full_endpoint, domains, respect_consent_mode, enable_logs);
      templateStorage.setItem('set_cross_domain_listener', true);

      if (enable_logs && event_name === 'page_view') { log(event_name, '>', '  👉 Cross-domain enabled for:', domains.join(', ')); }
    }
  }
}


// --------------------------------------------------------------------------------------------------------------
// HANDLE TEMPORARY ACQUISITION COOKIE (only if respect_consent_mode is enabled and analytics_storage is denied)
// --------------------------------------------------------------------------------------------------------------

// Set cookie
function set_cookie(cookie_name, cookie_value) {
  const cookie_domain = 'auto';
  const cookie_path = '/';
  const cookie_secure = true;
  const sameSite = "Strict";

  const cookie_options = {
    domain: cookie_domain,
    path: cookie_path,
    secure: cookie_secure,
    sameSite: sameSite
  };

  setCookie(cookie_name, cookie_value, cookie_options);
}

// Get cookie
function get_cookie(cookie_name) {
  const cookie_value = getCookieValues(cookie_name)[0];
  if (!cookie_value) return null;
  return JSON.parse(cookie_value);
}

// Delete cookie
function delete_cookie(cookie_name, cookie_value) {
  const cookie_domain = 'auto';
  const cookie_path = '/';
  const cookie_secure = true;
  const sameSite = "Strict";
  const max_age = 0;

  const cookie_options = {
    domain: cookie_domain,
    path: cookie_path,
    secure: cookie_secure,
    sameSite: sameSite,
    'max-age': max_age,
  };

  setCookie(cookie_name, cookie_value, cookie_options);
}


// --------------------------------------------------------------------------------------------------------------
// BUILD PAYLOAD
// --------------------------------------------------------------------------------------------------------------

function build_payload() {
  // Save event info in template storage
  const storage_name = 'data_storage';

  const storage_value = JSON.parse(templateStorage.getItem(storage_name));
  const res = set_event_data_in_template_storage(storage_name, storage_value);

  if (!res) { return; }

  const updated_storage_value = JSON.parse(templateStorage.getItem(storage_name));

  const updated_event_storage_value = updated_storage_value[0];
  const updated_page_storage_value = updated_storage_value[1];

  const payload = {};

  const user_info = {};
  const session_info = {};
  const event_info = updated_event_storage_value;
  const page_info = updated_page_storage_value;

  payload.event_id = event_info.event_id;
  payload.event_name = event_name;
  payload.event_timestamp = timestamp;
  payload.event_origin = 'Website';

  payload.page_id = page_info.page_id;

  Object.delete(event_info, 'event_id');
  Object.delete(page_info, 'page_id');


  // DATALAYER DATA
  // Add current dataLayer state (configuration variable)
  if (config.add_current_datalayer_state) {
    let datalayer_def = [];
    let found = false;

    for (let item of datalayer) {
      if (found) break;
      if (typeof item === "object" && item["gtm.uniqueEventId"] === datalayer_unique_event_id) {
        found = true;
      }
      datalayer_def.push(item);
    }
    payload.datalayer = datalayer_def;
  }


  // ECOMMERCE DATA
  // Add ecommerce data from dataLayer
  if (data.add_ecommerce) {
    payload.ecommerce = copyFromDataLayer('ecommerce', 2) || {};
  }


  // USER DATA
  // Add user parameters (configuration variable)
  if (config.add_user_params) {
    const config_user_params = config.user_params;

    if (config_user_params !== undefined) {
      for (let i = 0; i < config_user_params.length; i++) {
        const param_name = config_user_params[i].param_name;
        const param_value = config_user_params[i].param_value;

        user_info[param_name] = param_value;
      }
    }
  }

  // Add user info to payload
  payload.user_data = user_info;


  // SESSION DATA
  // Add user id (configuration variable)
  if (config.add_user_id) { session_info.user_id = config.user_id; }

  // Add session parameters (configuration variable)
  if (config.add_session_params) {
    const config_session_params = config.session_params;

    if (config_session_params !== undefined) {
      for (let i = 0; i < config_session_params.length; i++) {
        const param_name = config_session_params[i].param_name;
        const param_value = config_session_params[i].param_value;

        session_info[param_name] = param_value;
      }
    }
  }

  // Add session info to payload
  payload.session_data = session_info;


  // PAGE DATA  
  // Add page info to payload
  payload.page_data = page_info;


  // EVENT DATA
  // Add event parameters from dataLayer (tag fields)
  if (data.add_parameters_from_dataLayer) {
    const current_event_pushes = datalayer.filter(item => item.event === datalayer_event_name);
    const last_current_event_push = current_event_pushes.length > 0 ? current_event_pushes[current_event_pushes.length - 1] : {};

    for (var key of Object.keys(last_current_event_push)) {
      if (
        key !== 'event' &&
        key !== 'gtm.start' &&
        key !== 'gtm.uniqueEventId' &&
        key !== 'ecommerce' &&
        key !== 'event_type' &&
        key !== 'channel_grouping' &&
        key !== 'channel_paid' &&
        key !== 'source' &&
        key !== 'tld_source' &&
        key !== 'medium' &&
        key !== 'campaign' &&
        key !== 'campaign_id' &&
        key !== 'campaign_click_id' &&
        key !== 'campaign_click_id_type' &&
        key !== 'campaign_term' &&
        key !== 'campaign_content' &&
        key !== 'user_agent' &&
        key !== 'browser_name' &&
        key !== 'browser_language' &&
        key !== 'browser_version' &&
        key !== 'device_type' &&
        key !== 'device_vendor' &&
        key !== 'device_model' &&
        key !== 'os_name' &&
        key !== 'os_version' &&
        key !== 'screen_size' &&
        key !== 'viewport_size' &&
        key !== 'city' &&
        key !== 'country' &&
        key !== 'cross_domain_id') {
        event_info[key] = last_current_event_push[key];
      }
    }
  }

  // Add common event parameters (configuration variable)
  if (config.add_common_event_params) {
    const config_event_params = config.common_event_params;

    if (config_event_params !== undefined) {
      for (let i = 0; i < config_event_params.length; i++) {
        const param_name = config_event_params[i].param_name;
        const param_value = config_event_params[i].param_value;

        event_info[param_name] = param_value;
      }
    }
  }

  // Add event parameters (tag fields)
  if (data.add_parameters) {
    const event_params = data.add_event_params;

    if (event_params !== undefined) {
      for (let i = 0; i < event_params.length; i++) {
        const param_name = event_params[i].param_name;
        const param_value = event_params[i].param_value;

        event_info[param_name] = param_value;
      }
    }
  }

  // Remove event data (tag fields)
  if (data.remove_parameters) {
    const event_params = data.remove_event_params;

    if (event_params !== undefined) {
      for (let i = 0; i < event_params.length; i++) {
        const param_name = event_params[i].param_name;

        Object.delete(event_info, param_name);
      }
    }
  }

  // Add event info to payload
  payload.event_data = event_info;


  // CONSENT DATA
  // Add consent data
  const consents = callInWindow('get_last_consent_values');

  const consent_info = {
    consent_type: consents.consent_type,
    respect_consent_mode: (respect_consent_mode) ? 'Yes' : 'No',
    ad_user_data: (consents.ad_user_data) ? 'Granted' : ((consents.ad_user_data === null || consents.ad_user_data === undefined) ? null : 'Denied'),
    ad_personalization: (consents.ad_personalization) ? 'Granted' : ((consents.ad_personalization === null || consents.ad_personalization === undefined) ? null : 'Denied'),
    ad_storage: (consents.ad_storage) ? 'Granted' : ((consents.ad_storage === null || consents.ad_storage === undefined) ? null : 'Denied'),
    analytics_storage: (consents.analytics_storage) ? 'Granted' : ((consents.analytics_storage === null || consents.analytics_storage === undefined) ? null : 'Denied'),
    functionality_storage: (consents.functionality_storage) ? 'Granted' : ((consents.functionality_storage === null || consents.functionality_storage === undefined) ? null : 'Denied'),
    personalization_storage: (consents.personalization_storage) ? 'Granted' : ((consents.personalization_storage === null || consents.personalization_storage === undefined) ? null : 'Denied'),
    security_storage: (consents.security_storage) ? 'Granted' : ((consents.security_storage === null || consents.security_storage === undefined) ? null : 'Denied')
  };

  // Add consent info to payload
  payload.consent_data = consent_info;


  // REQUEST DATA
  const gtm_data = {
    cs_hostname: hostname,
    cs_container_id: getContainerVersion().containerId,
    cs_tag_name: null,
    cs_tag_id: data.gtmTagId
  };

  // Add request info to payload
  payload.gtm_data = gtm_data;

  return payload;
}


// --------------------------------------------------------------------------------------------------------------
// HANDLE PAGE AND EVENTS INFO IN TEMPLATE STORAGE
// --------------------------------------------------------------------------------------------------------------

function set_event_data_in_template_storage(storage_name, storage_value) {
  if (enable_logs) { log(event_name, '>', 'CHECKING EVENT'); }

  if (pv_count > 1) {

    // Simulate internal traffic for virtual page views
    if (storage_value !== null && storage_value !== undefined) {
      page_referrer = (event_name === 'page_view') ? storage_value[1].page_url : storage_value[1].page_referrer;
    }

    // Delete temp cookie on the second page view after consent is granted
    if (event_name === 'page_view') {
      delete_cookie('na_temp', JSON.stringify({}));
    }

    // The first page view is always a real one: virtual page views and the events after them are internal traffic, even with campaign parameters still in the URL
    source = null;
    medium = null;
    campaign = null;
    campaign_id = null;
    campaign_click_id = null;
    campaign_click_id_type = null;
    campaign_term = null;
    campaign_content = null;
  }

  // Standard and Virtual Page View
  if (event_name === 'page_view') {
    const page_id = alphanumeric_page_id;
    const event_id = page_id + "_" + alphanumeric_event_id;

    const event_info = [{
      event_id: event_id,
      event_type: 'page_view',
      source: source,
      medium: medium,
      campaign: campaign,
      campaign_id: campaign_id,
      campaign_click_id: campaign_click_id,
      campaign_click_id_type: campaign_click_id_type,
      campaign_term: campaign_term,
      campaign_content: campaign_content,
      cross_domain_id: cross_domain_id,
    }, {
      page_id: page_id,
      page_load_timestamp: timestamp,
      page_hostname_protocol: page_snapshot.page_hostname_protocol,
      page_hostname: page_snapshot.page_hostname,
      page_title: page_snapshot.page_title,
      page_url: page_snapshot.page_url,
      page_path: page_snapshot.page_path,
      page_fragment: page_snapshot.page_fragment,
      page_query: page_snapshot.page_query,
      page_extension: page_snapshot.page_extension,
      page_referrer: (page_referrer === '' || page_referrer === null || page_referrer === undefined) ? null : page_referrer,
    }, {
      pv_count: pv_count
    }];

    // Add page parameters (configuration variable)
    if (config.add_page_params) {
      const config_page_params = config.page_params;

      if (config_page_params !== undefined) {
        for (let i = 0; i < config_page_params.length; i++) {
          const param_name = config_page_params[i].param_name;
          const param_value = config_page_params[i].param_value;

          event_info[1][param_name] = param_value;
        }
      }
    }

    // Override page data for virtual page view
    if (config.override_page_data_params && config.page_title !== undefined && config.page_path !== undefined) {
      event_info[1].page_title = config.page_title || null;
      event_info[1].page_url = config.page_url || null;
      event_info[1].page_path = config.page_path || null;
      event_info[1].page_fragment = config.page_fragment || null;
      event_info[1].page_query = config.page_query || null;
      event_info[1].page_extension = config.page_extension || null;
    }

    templateStorage.setItem(storage_name, JSON.stringify(event_info));

    if (enable_logs) { log(event_name, '>', '  🟢 Valid', event_name, 'event'); }

    return true;

    // Orphan events
  } else if (event_name !== 'page_view' && !storage_value) {
    if (enable_logs) { log(event_name, '>', '  🔴 Event fired before a page view event. The first event on any page must be page_view.'); }

    if (enable_logs) { log(event_name, '>', 'REQUEST STATUS'); }
    if (enable_logs) { log(event_name, '>', '  🔴 Request aborted'); }

    data.gtmOnSuccess();
    return false;

    // Events
  } else {
    const current_page_info = storage_value[1];

    const page_id = current_page_info.page_id;
    const event_id = page_id + "_" + alphanumeric_event_id;

    const event_info = [{
      event_id: event_id,
      event_type: 'event',
      source: source,
      medium: medium,
      campaign: campaign,
      campaign_id: campaign_id,
      campaign_click_id: campaign_click_id,
      campaign_click_id_type: campaign_click_id_type,
      campaign_term: campaign_term,
      campaign_content: campaign_content,
      cross_domain_id: null,
    },
      current_page_info,
    { pv_count: pv_count }
    ];

    templateStorage.setItem(storage_name, JSON.stringify(event_info));

    if (enable_logs) { log(event_name, '>', '  🟢 Valid', event_name, 'event'); }

    return true;
  }
}

// Generate random alphanumeric ID 
function generate_alphanumeric() {
  var alphanumeric_id = '';
  for (var i = 0; i < id_length; i++) {
    alphanumeric_id += id_chars.charAt(generateRandom(0, id_chars.length - 1));
  }
  return alphanumeric_id;
}

// Check endpoint domain format: dot separated labels with an alphabetic TLD of 2 or more characters
function is_valid_endpoint_domain(value) {
  const domain_chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-.';
  const tld_chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const last_dot_index = value.lastIndexOf('.');

  // Must contain a dot followed by a TLD of at least 2 characters. This is what rejects 'undefined'
  if (last_dot_index <= 0 || value.length - last_dot_index < 3) return false;

  // Must not start or end with a separator and must not contain empty labels
  if (value.charAt(0) === '.' || value.charAt(0) === '-') return false;
  if (value.charAt(value.length - 1) === '-') return false;
  if (value.indexOf('..') !== -1) return false;

  // Must contain only letters, digits, hyphens and dots. This is what rejects protocols and paths
  for (var i = 0; i < value.length; i++) {
    if (domain_chars.indexOf(value.charAt(i)) === -1) return false;
  }

  for (var j = last_dot_index + 1; j < value.length; j++) {
    if (tld_chars.indexOf(value.charAt(j)) === -1) return false;
  }

  return true;
}

// Check session_id format: 15 alphanumeric + _ + 15 alphanumeric
function is_valid_session_id(value) {
  if (!value || value.length !== id_length * 2 + 1) return false;
  if (value.charAt(id_length) !== '_') return false;

  for (var i = 0; i < value.length; i++) {
    if (i === id_length) continue;
    if (id_chars.indexOf(value.charAt(i)) === -1) return false;
  }
  return true;
}
