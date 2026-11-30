/*MANUAL-CONTENT-START:intro*/
/*MANUAL-CONTENT-END*/
import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {ReferenceDetails} from "@/components/ui/reference-details";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
    p: "p",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: ["\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.a, {
        href: "https://tailscale.com",
        children: "Tailscale"
      }), " to manage devices, users, device posture, DNS, policy files, keys, and tailnet settings."]
    }), "\n", _jsx(_components.h2, {
      id: "authentication",
      children: "Authentication"
    }), "\n", _jsxs(_components.p, {
      children: ["Save a Tailscale ", _jsx(_components.strong, {
        children: "API access token"
      }), " as a Tailscale credential and select it in the block; Sim sends it using Bearer authentication. Create a personal token in the ", _jsx(_components.a, {
        href: "https://login.tailscale.com/admin/settings/keys",
        children: "Keys page of the admin console"
      }), "; personal tokens expire after 1–90 days and inherit the user's permissions. Replace the credential's token before it expires."]
    }), "\n", _jsxs(_components.p, {
      children: ["Don't save an access token minted by a Tailscale OAuth client: it expires after about an hour, and Sim does not refresh it. Device enrollment keys (", _jsx(_components.code, {
        children: "tskey-auth-"
      }), ") and OAuth client secrets (", _jsx(_components.code, {
        children: "tskey-client-"
      }), ") cannot authenticate these API requests."]
    }), "\n", _jsx(_components.h2, {
      id: "tailnet-identifier",
      children: "Tailnet identifier"
    }), "\n", _jsxs(_components.p, {
      children: ["Tailnet-scoped operations require a ", _jsx(_components.strong, {
        children: "Tailnet"
      }), ": use ", _jsx(_components.code, {
        children: "-"
      }), " for the access token's default tailnet, the tailnet ID from General Settings, or a supported legacy tailnet name. Device- and user-scoped operations use their resource IDs directly."]
    }), "\n", _jsx(_components.h2, {
      id: "device-fields-filters-and-keys",
      children: "Device fields, filters, and keys"
    }), "\n", _jsxs(_components.p, {
      children: ["In advanced mode, select ", _jsx(_components.strong, {
        children: "All"
      }), " device fields to include route, connectivity, SSH, and posture details. ", _jsx(_components.strong, {
        children: "Device Filters"
      }), " accepts URL query syntax such as ", _jsx(_components.code, {
        children: "isEphemeral=true&tags=tag:server"
      }), ". Repeating a tag filter requires all specified tags. User lists can be filtered by relationship type and role."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "List Keys"
      }), " returns active enrollment keys, API access tokens, and trust credentials. Use ", _jsx(_components.code, {
        children: "keyType"
      }), " and ", _jsx(_components.code, {
        children: "userId"
      }), " to identify the intended credentials before revoking them. ", _jsx(_components.strong, {
        children: "Include All Tailnet Keys"
      }), " defaults to enabled; disable it to use the API's token-owner visibility rules."]
    }), "\n", _jsx(_components.h2, {
      id: "policy-and-network-changes",
      children: "Policy and network changes"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Validate ACL"
      }), " to validate JSON or HuJSON policy files, or run a JSON array of ACL tests, without changing the policy. Inspect ", _jsx(_components.code, {
        children: "valid"
      }), ", ", _jsx(_components.code, {
        children: "message"
      }), ", and ", _jsx(_components.code, {
        children: "results"
      }), ", since validation errors can be returned with HTTP 200. Pass the ETag from ", _jsx(_components.strong, {
        children: "Get ACL"
      }), " to ", _jsx(_components.strong, {
        children: "Set ACL"
      }), " to protect against concurrent edits."]
    }), "\n", _jsxs(_components.p, {
      children: ["List inputs accept comma-separated values or a JSON array of strings. Use ", _jsx(_components.code, {
        children: "[]"
      }), " to clear tags, enabled routes, nameservers, or search paths. ", _jsx(_components.strong, {
        children: "Set Split DNS"
      }), " replaces every split DNS entry; ", _jsx(_components.strong, {
        children: "Update Split DNS"
      }), " changes only specified entries and accepts ", _jsx(_components.code, {
        children: "null"
      }), " to remove a domain. ", _jsx(_components.strong, {
        children: "Set DNS Configuration"
      }), " replaces the complete DNS configuration, including resolver options and preferences. ", _jsx(_components.strong, {
        children: "Update Tailnet Settings"
      }), " updates only supplied settings; do not specify both ", _jsx(_components.code, {
        children: "routeSelection"
      }), " and ", _jsx(_components.code, {
        children: "regionalRoutingOn"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "List endpoints return a single API response and do not support pagination. Sim applies its shared response byte limit before transforming the result."
    }), "\n", "\n", _jsx(_components.h2, {
      id: "usage-instructions",
      children: "Use the block"
    }), "\n", _jsx(_components.p, {
      children: "Manage Tailscale devices, user access, posture attributes, DNS configuration, policy files, keys, subnet routes, and tailnet settings."
    }), "\n", _jsx(_components.h2, {
      id: "actions",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-list-devices",
      children: "Tailscale List Devices"
    }), "\n", _jsx(_components.p, {
      children: "List devices in the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "fields"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Device fields to return: default or all"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filters"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "URL query filters for top-level device fields, e.g. isEphemeral=true&tags=tag:server"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "devices"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Devices in the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "addresses"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tailscale IP addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nodeId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Preferred device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "user"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who registered the device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Device MagicDNS name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostname"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Device machine name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "clientVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailscale client version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updateAvailable"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a client update is available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "os"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "created"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "connectedToControl"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is connected to the control server"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastSeen"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last seen timestamp; a connected device may omit it"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "keyExpiryDisabled"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether device key expiry is disabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expires"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "authorized"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is authorized"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isExternal"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is shared from another tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "multipleConnections"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether multiple devices are using the same node key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "machineKey"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Machine public key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nodeKey"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Node public key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "blocksIncomingConnections"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether incoming connections are blocked"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "enabledRoutes"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Approved subnet routes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "advertisedRoutes"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Advertised subnet routes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "clientConnectivity"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Connectivity report"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endpoints"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Client's magicsock UDP IP:port endpoints (IPv4 or IPv6)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mappingVariesByDestIP"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if the host's NAT mappings vary based on the destination IP"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latency"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of DERP server locations and their current latency"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "clientSupports"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Identifies features supported by the client"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hairPinning"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "This information is no longer tracked and will always be null"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipv6"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if the device OS supports IPv6, regardless of whether IPv6 internet connectivity is available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "pcp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if PCP port-mapping service exists on your router"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "pmp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if NAT-PMP port-mapping service exists on your router"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "udp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if UDP traffic is enabled on the current network; if 'false', Tailscale may be unable to make direct connections, and will rely on our DERP servers"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "upnp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if UPnP port-mapping service exists on your router"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tailnetLockError"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailnet lock signature error"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tailnetLockKey"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailnet lock public key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "sshEnabled"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether Tailscale SSH is enabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "postureIdentity"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device posture identity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "serialNumbers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Serial numbers"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "disabled"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Disabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "postureStatus"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device posture status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passing"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Reports whether the device is passing this posture"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "impacting"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the status of this posture affects the connectivity of the device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "failingAssertions"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "List of posture assertions the device is failing"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isEphemeral"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is ephemeral"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "distro"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Operating system distribution"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system distribution name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The operating system distribution version that the device is running"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "codeName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The operating system distribution code name that the device is running"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of returned items"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-device",
      children: "Tailscale Get Device"
    }), "\n", _jsx(_components.p, {
      children: "Get details of a specific device"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-1",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "fields"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Device fields to return: default or all"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-1",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "addresses"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tailscale IP addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "id"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "nodeId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Preferred device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "user"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who registered the device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "name"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Device MagicDNS name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "hostname"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Device machine name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientVersion"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailscale client version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "updateAvailable"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a client update is available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "os"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "created"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "connectedToControl"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is connected to the control server"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "lastSeen"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last seen timestamp; a connected device may omit it"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyExpiryDisabled"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether device key expiry is disabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expires"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "authorized"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is authorized"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isExternal"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is shared from another tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "multipleConnections"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether multiple devices are using the same node key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "machineKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Machine public key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "nodeKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Node public key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "blocksIncomingConnections"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether incoming connections are blocked"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "enabledRoutes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Approved subnet routes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "advertisedRoutes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Advertised subnet routes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientConnectivity"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Connectivity report"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endpoints"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Client's magicsock UDP IP:port endpoints (IPv4 or IPv6)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mappingVariesByDestIP"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if the host's NAT mappings vary based on the destination IP"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latency"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of DERP server locations and their current latency"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "clientSupports"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Identifies features supported by the client"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hairPinning"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "This information is no longer tracked and will always be null"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipv6"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if the device OS supports IPv6, regardless of whether IPv6 internet connectivity is available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "pcp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if PCP port-mapping service exists on your router"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "pmp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if NAT-PMP port-mapping service exists on your router"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "udp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if UDP traffic is enabled on the current network; if 'false', Tailscale may be unable to make direct connections, and will rely on our DERP servers"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "upnp"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "'true' if UPnP port-mapping service exists on your router"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tags"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnetLockError"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailnet lock signature error"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnetLockKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailnet lock public key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sshEnabled"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether Tailscale SSH is enabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "postureIdentity"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device posture identity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "serialNumbers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Serial numbers"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "disabled"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Disabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "postureStatus"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device posture status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passing"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Reports whether the device is passing this posture"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "impacting"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the status of this posture affects the connectivity of the device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "failingAssertions"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "List of posture assertions the device is failing"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isEphemeral"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the device is ephemeral"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "distro"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Operating system distribution"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system distribution name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The operating system distribution version that the device is running"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "codeName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The operating system distribution code name that the device is running"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-device-name",
      children: "Tailscale Set Device Name"
    }), "\n", _jsx(_components.p, {
      children: "Rename a device or reset its name to the OS hostname"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-2",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "name"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "New device name or FQDN; empty resets it to the OS hostname"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-2",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "name"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Submitted device name; empty resets the name"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-delete-device",
      children: "Tailscale Delete Device"
    }), "\n", _jsx(_components.p, {
      children: "Remove a device from the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-3",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-3",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-authorize-device",
      children: "Tailscale Authorize Device"
    }), "\n", _jsx(_components.p, {
      children: "Authorize or deauthorize a device on the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-4",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "authorized"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Whether to authorize or deauthorize the device"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-4",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "authorized"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Requested device authorization state"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-device-tags",
      children: "Tailscale Set Device Tags"
    }), "\n", _jsx(_components.p, {
      children: "Replace the tags assigned to a device"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-5",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tags"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Comma-separated device tags; use [] to clear tags"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-5",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tags"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags submitted for the device"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-device-routes",
      children: "Tailscale Get Device Routes"
    }), "\n", _jsx(_components.p, {
      children: "Get the advertised and approved subnet routes for a device"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-6",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-6",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "advertisedRoutes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Subnet CIDR routes advertised by the device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "enabledRoutes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Approved subnet CIDR routes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-device-routes",
      children: "Tailscale Set Device Routes"
    }), "\n", _jsx(_components.p, {
      children: "Replace the enabled subnet routes for a device"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-7",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "routes"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Comma-separated enabled CIDR routes; use [] to disable all routes"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-7",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "advertisedRoutes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Subnet CIDR routes advertised by the device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "enabledRoutes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Approved subnet CIDR routes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-update-device-key",
      children: "Tailscale Update Device Key"
    }), "\n", _jsx(_components.p, {
      children: "Enable or disable device key expiry"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-8",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyExpiryDisabled"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Whether to disable device key expiry"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-8",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyExpiryDisabled"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Requested device key expiry setting"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-expire-device-key",
      children: "Tailscale Expire Device Key"
    }), "\n", _jsx(_components.p, {
      children: "Immediately expire a device node key so the device must reauthenticate"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-9",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-9",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-device-attributes",
      children: "Tailscale Get Device Attributes"
    }), "\n", _jsx(_components.p, {
      children: "Get device posture attributes and their expiry times"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-10",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-10",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "attributes"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of posture attribute names to string, number, or boolean values"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expiries"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of posture attribute names to RFC 3339 expiry timestamps"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-device-attribute",
      children: "Tailscale Set Device Attribute"
    }), "\n", _jsx(_components.p, {
      children: "Create or update a custom device posture attribute with an optional expiry"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-11",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "attributeKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Custom posture attribute name, prefixed with custom:"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "attributeValue"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON scalar attribute value: a quoted string, integer, or boolean"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expiry"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Attribute expiry as an RFC 3339 timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "comment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Reason for setting the posture attribute, up to 200 characters"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-11",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "attributes"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of posture attribute names to string, number, or boolean values"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expiries"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of posture attribute names to RFC 3339 expiry timestamps"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-delete-device-attribute",
      children: "Tailscale Delete Device Attribute"
    }), "\n", _jsx(_components.p, {
      children: "Remove a custom posture attribute from a device"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-12",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Device nodeId (preferred) or legacy device ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "attributeKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Custom posture attribute name, prefixed with custom:"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-12",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "attributeKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Deleted custom posture attribute key"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-list-dns-nameservers",
      children: "Tailscale List DNS Nameservers"
    }), "\n", _jsx(_components.p, {
      children: "Get the global DNS nameservers configured for the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-13",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-13",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "dns"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "DNS nameserver IP addresses"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-dns-nameservers",
      children: "Tailscale Set DNS Nameservers"
    }), "\n", _jsx(_components.p, {
      children: "Replace the global DNS nameservers for the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-14",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "dns"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Comma-separated DNS nameserver IP addresses; [] clears the nameservers"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-14",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "dns"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "DNS nameserver IP addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "magicDNS"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether MagicDNS is enabled"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-dns-preferences",
      children: "Tailscale Get DNS Preferences"
    }), "\n", _jsx(_components.p, {
      children: "Get the MagicDNS preference for the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-15",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-15",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "magicDNS"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether MagicDNS is enabled"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-dns-preferences",
      children: "Tailscale Set DNS Preferences"
    }), "\n", _jsx(_components.p, {
      children: "Enable or disable MagicDNS for the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-16",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "magicDNS"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Whether MagicDNS is enabled"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-16",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "magicDNS"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether MagicDNS is enabled"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-dns-search-paths",
      children: "Tailscale Get DNS Search Paths"
    }), "\n", _jsx(_components.p, {
      children: "Get the DNS search domains configured for the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-17",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-17",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "searchPaths"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "DNS search domain names"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-dns-search-paths",
      children: "Tailscale Set DNS Search Paths"
    }), "\n", _jsx(_components.p, {
      children: "Replace the DNS search domains for the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-18",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "searchPaths"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Comma-separated DNS search domains; [] clears the search paths"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-18",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "searchPaths"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "DNS search domain names"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-split-dns",
      children: "Tailscale Get Split DNS"
    }), "\n", _jsx(_components.p, {
      children: "Get split DNS resolvers"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-19",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-19",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "splitDns"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of domain names to DNS resolver arrays or null"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-update-split-dns",
      children: "Tailscale Update Split DNS"
    }), "\n", _jsx(_components.p, {
      children: "Update selected split DNS resolvers"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-20",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "splitDns"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON map of domains to nameserver arrays; null deletes a domain when updating"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-20",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "splitDns"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of domain names to DNS resolver arrays or null"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-split-dns",
      children: "Tailscale Set Split DNS"
    }), "\n", _jsx(_components.p, {
      children: "Replace all split DNS resolvers"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-21",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "splitDns"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON map of domains to nameserver arrays; null deletes a domain when updating"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-21",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "splitDns"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of domain names to DNS resolver arrays or null"
            })]
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-dns-configuration",
      children: "Tailscale Get DNS Configuration"
    }), "\n", _jsx(_components.p, {
      children: "Get tailnet DNS configuration"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-22",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-22",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "dnsConfiguration"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Dns configuration"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nameservers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Global DNS resolvers to use"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "address"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "IPv4 or IPv6 address of the DNS resolver"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "useWithExitNode"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "If true, this resolver should still be used when a device is configured to use a Tailscale exit node"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "splitDNS"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of DNS name suffixes (domains) to lists of resolvers for Split DNS and advanced routing overlays"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "searchPaths"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Search domain paths to apply"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "preferences"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Preferences"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "overrideLocalDNS"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsxs(_components.td, {
              children: ["If true, resolvers in ", _jsx(_components.code, {
                children: "nameservers"
              }), " override the local OS DNS configuration; if false, local resolvers are used"]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "magicDNS"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether MagicDNS is enabled for this tailnet"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-dns-configuration",
      children: "Tailscale Set DNS Configuration"
    }), "\n", _jsx(_components.p, {
      children: "Replace the full tailnet DNS configuration"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-23",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "dnsConfiguration"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Complete DNS configuration JSON: nameservers, splitDNS, searchPaths, preferences"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-23",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "dnsConfiguration"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Dns configuration"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nameservers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Global DNS resolvers to use"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "address"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "IPv4 or IPv6 address of the DNS resolver"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "useWithExitNode"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "If true, this resolver should still be used when a device is configured to use a Tailscale exit node"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "splitDNS"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of DNS name suffixes (domains) to lists of resolvers for Split DNS and advanced routing overlays"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "searchPaths"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Search domain paths to apply"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "preferences"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Preferences"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "overrideLocalDNS"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsxs(_components.td, {
              children: ["If true, resolvers in ", _jsx(_components.code, {
                children: "nameservers"
              }), " override the local OS DNS configuration; if false, local resolvers are used"]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "magicDNS"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether MagicDNS is enabled for this tailnet"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-list-users",
      children: "Tailscale List Users"
    }), "\n", _jsx(_components.p, {
      children: "List users in the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-24",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "User relationship: member (default), shared, or all"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "role"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "User role: owner, member, admin, it-admin, network-admin, billing-admin, or auditor"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-24",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "users"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Users in the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "loginName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User login name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tailnetId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Owning tailnet ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "created"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User relationship: member or shared"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "role"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User role"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deviceCount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of devices owned by the user"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastSeen"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last time a user device connected or the user authenticated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "currentlyConnected"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the user has a device connected to the control server"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "profilePicURL"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User profile picture URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of returned items"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-user",
      children: "Tailscale Get User"
    }), "\n", _jsx(_components.p, {
      children: "Get details of a specific user"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-25",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale user ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-25",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "id"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "displayName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "loginName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User login name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnetId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Owning tailnet ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "created"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "type"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User relationship: member or shared"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "role"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User role"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "status"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceCount"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of devices owned by the user"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "lastSeen"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last time a user device connected or the user authenticated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "currentlyConnected"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the user has a device connected to the control server"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "profilePicURL"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User profile picture URL"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-user-role",
      children: "Tailscale Set User Role"
    }), "\n", _jsx(_components.p, {
      children: "Change a tailnet user’s role"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-26",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "role"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "User role: owner, member, admin, it-admin, network-admin, billing-admin, or auditor"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-26",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected user"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "role"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requested user role"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-approve-user",
      children: "Tailscale Approve User"
    }), "\n", _jsx(_components.p, {
      children: "Approve a pending user to join the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-27",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale user ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-27",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected user"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-suspend-user",
      children: "Tailscale Suspend User"
    }), "\n", _jsx(_components.p, {
      children: "Suspend a user’s access to the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-28",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale user ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-28",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected user"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-restore-user",
      children: "Tailscale Restore User"
    }), "\n", _jsx(_components.p, {
      children: "Restore a suspended user’s access to the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-29",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale user ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-29",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected user"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-delete-user",
      children: "Tailscale Delete User"
    }), "\n", _jsx(_components.p, {
      children: "Delete a user from the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-30",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale user ID"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-30",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the affected user"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-create-auth-key",
      children: "Tailscale Create Auth Key"
    }), "\n", _jsx(_components.p, {
      children: "Create a device enrollment auth key"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-31",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "reusable"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether the auth key can register multiple devices (default false)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ephemeral"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether devices registered with the key are ephemeral (default false)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "preauthorized"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether devices skip manual approval (default true)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tags"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated tags; required when creating a tailnet-owned key using OAuth"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "description"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Auth key description, up to 50 alphanumeric characters, spaces, or hyphens"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expirySeconds"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Auth key lifetime in seconds (default 7776000, 90 days)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-31",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "id"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Credential type: auth, api, client, or federated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expirySeconds"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Auth key lifetime in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "created"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "updated"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last update timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expires"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "revoked"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Revocation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "capabilities"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device enrollment capabilities"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reusable"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "reusable for auth keys only; reusable auth keys can be used multiple times to register different devices"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ephemeral"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "ephemeral for auth keys only; ephemeral keys are used to connect and then clean up short-lived devices"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "preauthorized"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "preauthorized for auth keys only; these are also referred to as \"pre-approved\" keys"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "scopes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Granted API scopes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tags"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "description"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "invalid"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the key is expired or revoked"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creating user ID; empty for a tailnet-owned key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "audience"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity audience"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "issuer"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity issuer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "subject"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity subject pattern"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "customClaimRules"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of custom OIDC claims to matching patterns"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "key"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Auth key secret, returned only at creation"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-list-keys",
      children: "Tailscale List Keys"
    }), "\n", _jsx(_components.p, {
      children: "List active auth keys, API access tokens, and trust credentials in the tailnet"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-32",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "all"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include all tailnet keys (default true); false restricts keys according to the access token owner"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-32",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keys"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Keys in the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "keyType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Credential type: auth, api, client, or federated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expirySeconds"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Auth key lifetime in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "created"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updated"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last update timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expires"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "revoked"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Revocation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "capabilities"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device enrollment capabilities"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reusable"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "reusable for auth keys only; reusable auth keys can be used multiple times to register different devices"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ephemeral"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "ephemeral for auth keys only; ephemeral keys are used to connect and then clean up short-lived devices"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "preauthorized"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "preauthorized for auth keys only; these are also referred to as \"pre-approved\" keys"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "scopes"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Granted API scopes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "invalid"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the key is expired or revoked"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "userId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creating user ID; empty for a tailnet-owned key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "audience"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity audience"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "issuer"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity issuer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "subject"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity subject pattern"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customClaimRules"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of custom OIDC claims to matching patterns"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of returned items"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-auth-key",
      children: "Tailscale Get Auth Key"
    }), "\n", _jsx(_components.p, {
      children: "Get a key’s type, owner, scopes, expiry, and device enrollment capabilities"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-33",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale key ID"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-33",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "id"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Credential type: auth, api, client, or federated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expirySeconds"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Auth key lifetime in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "created"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "updated"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last update timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expires"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "revoked"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Revocation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "capabilities"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Device enrollment capabilities"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reusable"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "reusable for auth keys only; reusable auth keys can be used multiple times to register different devices"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ephemeral"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "ephemeral for auth keys only; ephemeral keys are used to connect and then clean up short-lived devices"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "preauthorized"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "preauthorized for auth keys only; these are also referred to as \"pre-approved\" keys"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "scopes"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Granted API scopes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tags"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Assigned tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "description"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Key description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "invalid"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the key is expired or revoked"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creating user ID; empty for a tailnet-owned key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "audience"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity audience"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "issuer"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity issuer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "subject"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Federated identity subject pattern"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "customClaimRules"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Map of custom OIDC claims to matching patterns"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-delete-auth-key",
      children: "Tailscale Delete Auth Key"
    }), "\n", _jsx(_components.p, {
      children: "Revoke an auth key, API access token, or trust credential"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-34",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailscale key ID"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-34",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "success"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the operation succeeded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "keyId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the revoked key"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-acl",
      children: "Tailscale Get ACL"
    }), "\n", _jsx(_components.p, {
      children: "Get the tailnet policy file"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-35",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "details"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include the original HuJSON policy and its warnings and parsing errors"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-35",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "warnings"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Policy warnings"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Policy parsing errors"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "acl"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailnet policy as JSON, or the original HuJSON when diagnostics are enabled"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "etag"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Policy ETag for conditional updates"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-validate-acl",
      children: "Tailscale Validate ACL"
    }), "\n", _jsx(_components.p, {
      children: "Validate a policy file or run ACL tests without changing the tailnet policy"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-36",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "acl"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Policy file in JSON or HuJSON, or a JSON array of ACL tests for validation"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-36",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "valid"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether validation and tests passed without warnings"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Validation summary"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "results"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Validation and test diagnostics"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "user"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Test identity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "errors"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Test failures"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "warnings"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Policy warnings"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-set-acl",
      children: "Tailscale Set ACL"
    }), "\n", _jsx(_components.p, {
      children: "Replace the tailnet policy file"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-37",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "acl"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Complete tailnet policy file in JSON or HuJSON"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ifMatch"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ETag from Get ACL, or ts-default to replace only an untouched default policy"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-37",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "acl"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tailnet policy file as a JSON string"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "etag"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Policy ETag for conditional updates"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-get-tailnet-settings",
      children: "Tailscale Get Tailnet Settings"
    }), "\n", _jsx(_components.p, {
      children: "Get tailnet settings"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-38",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-38",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "settings"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Settings for a tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "aclsExternallyManagedOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Prevents users from editing policies in the admin console to avoid conflicts with external management workflows like GitOps or Terraform"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "aclsExternalLink"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Link to the external tailnet policy definition or management solution for this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "adminConsoleSessionTimeoutMinutes"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "The [admin console session timeout](/docs/account/admin-console-session-timeout) for members of this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "devicesApprovalOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [device approval](/docs/features/access-control/device-management/device-approval) is enabled for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "devicesAutoUpdatesOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [auto updates](/docs/features/client/update#auto-updates) are enabled for devices that belong to this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "devicesKeyDurationDays"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "The [key expiry](/docs/features/access-control/key-expiry) duration for devices on this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "usersApprovalOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [user approval](/docs/features/access-control/user-approval) is enabled for this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "usersRoleAllowedToJoinExternalTailnets"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Which user roles are allowed to [join external tailnets](/docs/features/sharing/how-to/invite-any-user)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "networkFlowLoggingOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [network flow logs](/docs/features/logging/network-flow-logs) are enabled for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "regionalRoutingOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [regional routing](/docs/features/route-selection#regional-routing) is enabled for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "routeSelection"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsxs(_components.td, {
              children: ["The [route selection](/docs/features/route-selection) algorithm used by the tailnet: * ", _jsx(_components.code, {
                children: "active-passive-failover"
              }), " - Active-passive failover (formerly known as \"Failover\") * ", _jsx(_components.code, {
                children: "regional-routing"
              }), " - Regional routing * ", _jsx(_components.code, {
                children: "regional-routing-failover"
              }), " - Regional routing with in-region failover * ", _jsx(_components.code, {
                children: "magicroute"
              }), " - MagicRoute A PATCH request must not specify both the ", _jsx(_components.code, {
                children: "regionalRoutingOn"
              }), " and ", _jsx(_components.code, {
                children: "routeSelection"
              }), " fields"]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "postureIdentityCollectionOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [identity collection](/docs/features/access-control/device-management/how-to/manage-identity) is enabled for [device posture](/docs/features/device-posture) integrations for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "httpsEnabled"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether provisioning of [HTTPS certificates](/docs/how-to/set-up-https-certificates) is enabled for this tailnet"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "tailscale-update-tailnet-settings",
      children: "Tailscale Update Tailnet Settings"
    }), "\n", _jsx(_components.p, {
      children: "Update selected tailnet settings"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-39",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tailnet"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Tailnet ID, legacy name, or \"-\" for the token’s default tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "settings"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON object of settings to update; omitted settings remain unchanged"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-39",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "settings"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Settings for a tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "aclsExternallyManagedOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Prevents users from editing policies in the admin console to avoid conflicts with external management workflows like GitOps or Terraform"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "aclsExternalLink"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Link to the external tailnet policy definition or management solution for this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "adminConsoleSessionTimeoutMinutes"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "The [admin console session timeout](/docs/account/admin-console-session-timeout) for members of this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "devicesApprovalOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [device approval](/docs/features/access-control/device-management/device-approval) is enabled for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "devicesAutoUpdatesOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [auto updates](/docs/features/client/update#auto-updates) are enabled for devices that belong to this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "devicesKeyDurationDays"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "The [key expiry](/docs/features/access-control/key-expiry) duration for devices on this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "usersApprovalOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [user approval](/docs/features/access-control/user-approval) is enabled for this tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "usersRoleAllowedToJoinExternalTailnets"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Which user roles are allowed to [join external tailnets](/docs/features/sharing/how-to/invite-any-user)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "networkFlowLoggingOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [network flow logs](/docs/features/logging/network-flow-logs) are enabled for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "regionalRoutingOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [regional routing](/docs/features/route-selection#regional-routing) is enabled for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "routeSelection"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsxs(_components.td, {
              children: ["The [route selection](/docs/features/route-selection) algorithm used by the tailnet: * ", _jsx(_components.code, {
                children: "active-passive-failover"
              }), " - Active-passive failover (formerly known as \"Failover\") * ", _jsx(_components.code, {
                children: "regional-routing"
              }), " - Regional routing * ", _jsx(_components.code, {
                children: "regional-routing-failover"
              }), " - Regional routing with in-region failover * ", _jsx(_components.code, {
                children: "magicroute"
              }), " - MagicRoute A PATCH request must not specify both the ", _jsx(_components.code, {
                children: "regionalRoutingOn"
              }), " and ", _jsx(_components.code, {
                children: "routeSelection"
              }), " fields"]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "postureIdentityCollectionOn"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether [identity collection](/docs/features/access-control/device-management/how-to/manage-identity) is enabled for [device posture](/docs/features/device-posture) integrations for the tailnet"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "httpsEnabled"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether provisioning of [HTTPS certificates](/docs/how-to/set-up-https-certificates) is enabled for this tailnet"
            })]
          })]
        })]
      })]
    })]
  });
}
export default function MDXContent(props = {}) {
  const {wrapper: MDXLayout} = props.components || ({});
  return MDXLayout ? _jsx(MDXLayout, {
    ...props,
    children: _jsx(_createMdxContent, {
      ...props
    })
  }) : _createMdxContent(props);
}
