import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    pre: "pre",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Connect a Shopify store in one of two ways, both with the store's ", _jsx(_components.code, {
        children: ".myshopify.com"
      }), " domain:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Client credentials (Dev Dashboard app)"
        }), ": the app's client ID and secret. Sim requests a 24-hour Admin API token from Shopify when a workflow needs one and renews it before it expires. Use this for apps created in the Dev Dashboard, which never show an Admin API token."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Admin API access token"
        }), ": a ", _jsx(_components.strong, {
          children: "non-expiring offline"
        }), " ", _jsx(_components.code, {
          children: "shpat_"
        }), " token pasted once. Sim stores the pasted token and does not renew expiring tokens."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["You need store owner or staff permissions that allow managing apps on the store. You'll also need your store's permanent domain (", _jsx(_components.code, {
        children: "your-store.myshopify.com"
      }), ") — Sim asks for it alongside the token."]
    }), "\n", _jsxs(_components.p, {
      children: ["Shopify no longer allows creating new custom apps from the store admin — that path is legacy. New custom apps are created from the ", _jsx(_components.strong, {
        children: "Dev Dashboard"
      }), " (", _jsx(_components.a, {
        href: "https://dev.shopify.com/",
        children: "dev.shopify.com"
      }), ") or the Shopify CLI; connect those with client credentials. If you already have an admin-created custom app, its ", _jsx(_components.code, {
        children: "shpat_"
      }), " token still works and can be pasted into Sim directly."]
    }), "\n", _jsx(_components.h2, {
      id: "client-credentials",
      children: "Connect a Dev Dashboard app with client credentials"
    }), "\n", _jsxs(_components.p, {
      children: ["Shopify's ", _jsx(_components.a, {
        href: "https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/client-credentials-grant",
        children: "client credentials grant"
      }), " only works when the app and the store belong to the ", _jsx(_components.strong, {
        children: "same Shopify organization"
      }), ". If they don't, Shopify refuses the grant (", _jsx(_components.code, {
        children: "shop_not_permitted"
      }), ") and Sim tells you so when you save the connection."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.a, {
            href: "https://dev.shopify.com/",
            children: "Dev Dashboard"
          }), ", create an app, configure the Admin API access scopes listed below, and install it on your store"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the app's ", _jsx(_components.strong, {
            children: "Client ID"
          }), " and ", _jsx(_components.strong, {
            children: "Client secret"
          }), " from its settings"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, open ", _jsx(_components.strong, {
            children: "Integrations"
          }), ", search for \"Shopify\", click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), ", and choose ", _jsx(_components.strong, {
            children: "Add admin API token"
          }), ". Leave ", _jsx(_components.strong, {
            children: "Authentication"
          }), " on ", _jsx(_components.strong, {
            children: "Client credentials (Dev Dashboard app)"
          }), ", then paste the client ID, the client secret, and the store domain"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Save. Sim requests a token from Shopify and runs a scope-free ", _jsx(_components.code, {
            children: "shop"
          }), " query with it before saving. The client ID, client secret, and store domain are encrypted. Sim keeps one encrypted 24-hour token per app and store, separate from the credential, requests a new one before it expires, and replaces it early if Shopify rejects it"]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "Tokens carry every scope the store granted the app; Sim never requests a narrower set. Rotating the client secret in the Dev Dashboard means reconnecting the credential in Sim with the new secret."
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-custom-app",
      children: "Set up the custom app"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-the-app-and-grant-scopes",
      children: "1. Create the app and grant scopes"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the ", _jsx(_components.a, {
            href: "https://dev.shopify.com/",
            children: "Dev Dashboard"
          }), ", create a new app (e.g. ", _jsx(_components.code, {
            children: "sim-workflows"
          }), "), and connect it to your store"]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Configure the app's ", _jsx(_components.strong, {
            children: "Admin API access scopes"
          }), ". The set Sim's Shopify tools use is:"]
        }), _jsx(_components.pre, {
          "data-language": "text",
          "data-code": "write_products\nwrite_orders\nwrite_customers\nwrite_inventory\nread_locations\nwrite_merchant_managed_fulfillment_orders",
          children: _jsx(_components.code, {
            children: "write_products\nwrite_orders\nwrite_customers\nwrite_inventory\nread_locations\nwrite_merchant_managed_fulfillment_orders\n"
          })
        }), _jsxs(_components.p, {
          children: ["In Shopify, ", _jsx(_components.code, {
            children: "write_X"
          }), " includes ", _jsx(_components.code, {
            children: "read_X"
          }), ", so these six cover product, collection, order, fulfillment, customer, inventory, and location operations. Grant fewer if your workflows only read — e.g. ", _jsx(_components.code, {
            children: "read_products"
          }), " alone is enough for product and collection lookups"]
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Install the app on your store, then obtain the ", _jsx(_components.code, {
            children: "shpat_"
          }), " token as described in the next section — the flow differs by app type"]
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "2-get-the-admin-api-access-token",
      children: "2. Get the Admin API access token"
    }), "\n", _jsxs(_components.p, {
      children: ["How you obtain the ", _jsx(_components.code, {
        children: "shpat_"
      }), " token depends on how the app was created:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Legacy admin-created custom apps"
        }), " (created from the store admin before Shopify removed that path) show the ", _jsx(_components.strong, {
          children: "Admin API access token"
        }), " — it starts with ", _jsx(_components.code, {
          children: "shpat_"
        }), " — once on the app's API credentials page. Reveal it, copy it immediately, and paste it into Sim. For legacy admin-created custom apps, Shopify shows the token only once, at creation — if you lose it, you have to reinstall or recreate the app to get a new one."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "New Dev Dashboard apps"
        }), " do ", _jsx(_components.strong, {
          children: "not"
        }), " display a permanent ", _jsx(_components.code, {
          children: "shpat_"
        }), " token in any UI. Connect them with ", _jsx(_components.a, {
          href: "#client-credentials",
          children: "client credentials"
        }), " instead. Don't paste a 24-hour client-credentials token here: it stops working after a day."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Don't confuse the token types: ", _jsx(_components.code, {
          children: "shpat_"
        }), " is the Admin API access token Sim needs. ", _jsx(_components.code, {
          children: "shpss_"
        }), " is the app's client secret and ", _jsx(_components.code, {
          children: "shpca_"
        }), " identifies an older custom-app token format. Use the documented Admin API token for your app and confirm its lifetime; a client secret is not an access token. If your Dev Dashboard app only shows a client ID and secret, that is expected: choose ", _jsx(_components.strong, {
          children: "Client credentials"
        }), " and paste those instead."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "3-find-your-store-domain",
      children: "3. Find your store domain"
    }), "\n", _jsxs(_components.p, {
      children: ["Use the permanent ", _jsx(_components.code, {
        children: ".myshopify.com"
      }), " domain — for example, ", _jsx(_components.code, {
        children: "your-store.myshopify.com"
      }), " — not your custom storefront domain. You can find it in your Shopify admin URL or under ", _jsx(_components.strong, {
        children: "Settings"
      }), " → ", _jsx(_components.strong, {
        children: "Domains"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-admin-api-token-to-sim",
      children: "Add the Admin API token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Shopify\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add admin API token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Set ", _jsx(_components.strong, {
            children: "Authentication"
          }), " to ", _jsx(_components.strong, {
            children: "Admin API access token (shpat_)"
          }), ", paste the token, enter the store domain (e.g. ", _jsx(_components.code, {
            children: "your-store.myshopify.com"
          }), "), and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add admin API token"
          }), ". Sim verifies the token with a scope-free ", _jsx(_components.code, {
            children: "shop"
          }), " query on the store’s GraphQL Admin API — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "The token and store domain are encrypted before being stored."
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Shopify block to your workflow. In the credential dropdown, select the saved Shopify Admin API token. Select it and configure the block as you normally would — the store domain stored with the credential is used automatically."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls your store's Admin API (", _jsx(_components.code, {
        children: "your-store.myshopify.com/admin/api/..."
      }), ") using the token, with exactly the scopes you granted the app."]
    }), "\n", _jsx(_components.h2, {
      id: "token-lifecycle-and-recovery",
      children: "Token lifecycle and recovery"
    }), "\n", _jsxs(_components.p, {
      children: ["A pasted credential must use a non-expiring offline token; Sim does not renew a pasted online, expiring offline, or 24-hour client-credentials token. Connect a Dev Dashboard app with client credentials instead, and Sim renews its tokens itself. A ", _jsx(_components.code, {
        children: "shpat_"
      }), " prefix alone does not establish the token’s lifetime. See ", _jsx(_components.a, {
        href: "https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens",
        children: "Shopify’s access-token reference"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Tokens are scoped to the app’s installation on a store. Add a separate credential for each store. If an operation fails with access denied, review the app’s scopes and the store’s approval for protected data. Apply the scope change and re-authorize as required; update Sim if the procedure issues a replacement token."
    }), "\n", _jsx(_components.p, {
      children: "Legacy admin-created custom apps reveal their token only once. If it is lost, uninstall/reinstall or recreate the app to issue a replacement. These procedures invalidate the old token, so plan the interruption and update Sim immediately. Do not apply that one-time UI recovery procedure to a Dev Dashboard app that obtains its token through OAuth."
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
