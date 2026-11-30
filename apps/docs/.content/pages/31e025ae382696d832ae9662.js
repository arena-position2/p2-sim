import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    p: "p",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Read the ", _jsx(_components.a, {
        href: "/introduction",
        children: "Introduction"
      }), " to learn how Sim works, or follow ", _jsx(_components.a, {
        href: "/getting-started",
        children: "Getting started"
      }), " to build and test your first agent."]
    }), "\n", _jsx(_components.p, {
      children: "This URL redirects to the Introduction in the documentation site."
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
