// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	};
	var assign = Object.assign;
	var emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var thenable = (0, payload._result)();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_production();
}));
// node_modules/scheduler/cjs/scheduler.production.js
/**
* @license React
* scheduler.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_scheduler_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	function push(heap, node) {
		var index = heap.length;
		heap.push(node);
		a: for (; 0 < index;) {
			var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
			if (0 < compare(parent, node)) heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
			else break a;
		}
	}
	function peek(heap) {
		return 0 === heap.length ? null : heap[0];
	}
	function pop(heap) {
		if (0 === heap.length) return null;
		var first = heap[0], last = heap.pop();
		if (last !== first) {
			heap[0] = last;
			a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength;) {
				var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
				if (0 > compare(left, last)) rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
				else if (rightIndex < length && 0 > compare(right, last)) heap[index] = right, heap[rightIndex] = last, index = rightIndex;
				else break a;
			}
		}
		return first;
	}
	function compare(a, b) {
		var diff = a.sortIndex - b.sortIndex;
		return 0 !== diff ? diff : a.id - b.id;
	}
	exports.unstable_now = void 0;
	if ("object" === typeof performance && "function" === typeof performance.now) {
		var localPerformance = performance;
		exports.unstable_now = function() {
			return localPerformance.now();
		};
	} else {
		var localDate = Date, initialTime = localDate.now();
		exports.unstable_now = function() {
			return localDate.now() - initialTime;
		};
	}
	var taskQueue = [];
	var timerQueue = [];
	var taskIdCounter = 1;
	var currentTask = null;
	var currentPriorityLevel = 3;
	var isPerformingWork = !1;
	var isHostCallbackScheduled = !1;
	var isHostTimeoutScheduled = !1;
	var needsPaint = !1;
	var localSetTimeout = "function" === typeof setTimeout ? setTimeout : null;
	var localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null;
	var localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
	function advanceTimers(currentTime) {
		for (var timer = peek(timerQueue); null !== timer;) {
			if (null === timer.callback) pop(timerQueue);
			else if (timer.startTime <= currentTime) pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
			else break;
			timer = peek(timerQueue);
		}
	}
	function handleTimeout(currentTime) {
		isHostTimeoutScheduled = !1;
		advanceTimers(currentTime);
		if (!isHostCallbackScheduled) if (null !== peek(taskQueue)) isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
		else {
			var firstTimer = peek(timerQueue);
			null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
		}
	}
	var isMessageLoopRunning = !1;
	var taskTimeoutID = -1;
	var frameInterval = 5;
	var startTime = -1;
	function shouldYieldToHost() {
		return needsPaint ? !0 : exports.unstable_now() - startTime < frameInterval ? !1 : !0;
	}
	function performWorkUntilDeadline() {
		needsPaint = !1;
		if (isMessageLoopRunning) {
			var currentTime = exports.unstable_now();
			startTime = currentTime;
			var hasMoreWork = !0;
			try {
				a: {
					isHostCallbackScheduled = !1;
					isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
					isPerformingWork = !0;
					var previousPriorityLevel = currentPriorityLevel;
					try {
						b: {
							advanceTimers(currentTime);
							for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost());) {
								var callback = currentTask.callback;
								if ("function" === typeof callback) {
									currentTask.callback = null;
									currentPriorityLevel = currentTask.priorityLevel;
									var continuationCallback = callback(currentTask.expirationTime <= currentTime);
									currentTime = exports.unstable_now();
									if ("function" === typeof continuationCallback) {
										currentTask.callback = continuationCallback;
										advanceTimers(currentTime);
										hasMoreWork = !0;
										break b;
									}
									currentTask === peek(taskQueue) && pop(taskQueue);
									advanceTimers(currentTime);
								} else pop(taskQueue);
								currentTask = peek(taskQueue);
							}
							if (null !== currentTask) hasMoreWork = !0;
							else {
								var firstTimer = peek(timerQueue);
								null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
								hasMoreWork = !1;
							}
						}
						break a;
					} finally {
						currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
					}
					hasMoreWork = void 0;
				}
			} finally {
				hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
			}
		}
	}
	var schedulePerformWorkUntilDeadline;
	if ("function" === typeof localSetImmediate) schedulePerformWorkUntilDeadline = function() {
		localSetImmediate(performWorkUntilDeadline);
	};
	else if ("undefined" !== typeof MessageChannel) {
		var channel = new MessageChannel(), port = channel.port2;
		channel.port1.onmessage = performWorkUntilDeadline;
		schedulePerformWorkUntilDeadline = function() {
			port.postMessage(null);
		};
	} else schedulePerformWorkUntilDeadline = function() {
		localSetTimeout(performWorkUntilDeadline, 0);
	};
	function requestHostTimeout(callback, ms) {
		taskTimeoutID = localSetTimeout(function() {
			callback(exports.unstable_now());
		}, ms);
	}
	exports.unstable_IdlePriority = 5;
	exports.unstable_ImmediatePriority = 1;
	exports.unstable_LowPriority = 4;
	exports.unstable_NormalPriority = 3;
	exports.unstable_Profiling = null;
	exports.unstable_UserBlockingPriority = 2;
	exports.unstable_cancelCallback = function(task) {
		task.callback = null;
	};
	exports.unstable_forceFrameRate = function(fps) {
		0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
	};
	exports.unstable_getCurrentPriorityLevel = function() {
		return currentPriorityLevel;
	};
	exports.unstable_next = function(eventHandler) {
		switch (currentPriorityLevel) {
			case 1:
			case 2:
			case 3:
				var priorityLevel = 3;
				break;
			default: priorityLevel = currentPriorityLevel;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_requestPaint = function() {
		needsPaint = !0;
	};
	exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
		switch (priorityLevel) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: priorityLevel = 3;
		}
		var previousPriorityLevel = currentPriorityLevel;
		currentPriorityLevel = priorityLevel;
		try {
			return eventHandler();
		} finally {
			currentPriorityLevel = previousPriorityLevel;
		}
	};
	exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
		var currentTime = exports.unstable_now();
		"object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
		switch (priorityLevel) {
			case 1:
				var timeout = -1;
				break;
			case 2:
				timeout = 250;
				break;
			case 5:
				timeout = 0x3fffffff;
				break;
			case 4:
				timeout = 1e4;
				break;
			default: timeout = 5e3;
		}
		timeout = options + timeout;
		priorityLevel = {
			id: taskIdCounter++,
			callback,
			priorityLevel,
			startTime: options,
			expirationTime: timeout,
			sortIndex: -1
		};
		options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline())));
		return priorityLevel;
	};
	exports.unstable_shouldYield = shouldYieldToHost;
	exports.unstable_wrapCallback = function(callback) {
		var parentPriorityLevel = currentPriorityLevel;
		return function() {
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = parentPriorityLevel;
			try {
				return callback.apply(this, arguments);
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
	};
}));
// node_modules/scheduler/index.js
var require_scheduler = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_scheduler_production();
}));
// node_modules/react-dom/cjs/react-dom.production.js
/**
* @license React
* react-dom.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var React = require_react();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function noop() {}
	var Internals = {
		d: {
			f: noop,
			r: function() {
				throw Error(formatProdErrorMessage(522));
			},
			D: noop,
			C: noop,
			L: noop,
			m: noop,
			X: noop,
			S: noop,
			M: noop
		},
		p: 0,
		findDOMNode: null
	};
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
	var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
	function createPortal$1(children, containerInfo, implementation) {
		var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
		return {
			$$typeof: REACT_PORTAL_TYPE,
			key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
			children,
			containerInfo,
			implementation
		};
	}
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function getCrossOriginStringAs(as, input) {
		if ("font" === as) return "";
		if ("string" === typeof input) return "use-credentials" === input ? input : "";
	}
	exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
	exports.browser = function(reason) {
		return {
			$$typeof: REACT_RECOVERABLE_TYPE,
			_reason: reason
		};
	};
	exports.createPortal = function(children, container) {
		var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
		if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
		return createPortal$1(children, container, null, key);
	};
	exports.flushSync = function(fn) {
		var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
		try {
			if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
		} finally {
			ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
		}
	};
	exports.preconnect = function(href, options) {
		"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
	};
	exports.prefetchDNS = function(href) {
		"string" === typeof href && Internals.d.D(href);
	};
	exports.preinit = function(href, options) {
		if ("string" === typeof href && options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
			"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
				crossOrigin,
				integrity,
				fetchPriority
			}) : "script" === as && Internals.d.X(href, {
				crossOrigin,
				integrity,
				fetchPriority,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0
			});
		}
	};
	exports.preinitModule = function(href, options) {
		if ("string" === typeof href) if ("object" === typeof options && null !== options) {
			if (null == options.as || "script" === options.as) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.M(href, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			}
		} else options ?? Internals.d.M(href);
	};
	exports.preload = function(href, options) {
		if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
			var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
			Internals.d.L(href, as, {
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				type: "string" === typeof options.type ? options.type : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
				referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
				imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
				imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
				media: "string" === typeof options.media ? options.media : void 0
			});
		}
	};
	exports.preloadModule = function(href, options) {
		if ("string" === typeof href) if (options) {
			var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
			Internals.d.m(href, {
				as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
				crossOrigin,
				integrity: "string" === typeof options.integrity ? options.integrity : void 0,
				nonce: "string" === typeof options.nonce ? options.nonce : void 0,
				fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
			});
		} else Internals.d.m(href);
	};
	exports.requestFormReset = function(form) {
		Internals.d.r(form);
	};
	exports.unstable_batchedUpdates = function(fn, a) {
		return fn(a);
	};
	exports.useFormState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useFormState(action, initialState, permalink);
	};
	exports.useFormStatus = function() {
		return ReactSharedInternals.H.useHostTransitionStatus();
	};
	exports.version = "19.3.1";
}));
// node_modules/react-dom/index.js
var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_production();
}));
// node_modules/react-dom/cjs/react-dom-client.production.js
/**
* @license React
* react-dom-client.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_dom_client_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scheduler = require_scheduler();
	var React = require_react();
	var ReactDOM = require_react_dom();
	function formatProdErrorMessage(code) {
		var url = "https://react.dev/errors/" + code;
		if (1 < arguments.length) {
			url += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
		}
		return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function isValidContainer(node) {
		return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
	}
	function getNearestMountedFiber(fiber) {
		for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate;) node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
		for (; node.return;) node = node.return;
		return 3 === node.tag ? fiber : null;
	}
	function getSuspenseInstanceFromFiber(fiber) {
		if (13 === fiber.tag) {
			var suspenseState = fiber.memoizedState;
			null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
			if (null !== suspenseState) return suspenseState.dehydrated;
		}
		return null;
	}
	function getActivityInstanceFromFiber(fiber) {
		if (31 === fiber.tag) {
			var activityState = fiber.memoizedState;
			null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
			if (null !== activityState) return activityState.dehydrated;
		}
		return null;
	}
	function assertIsMounted(fiber) {
		if (getNearestMountedFiber(fiber) !== fiber) throw Error(formatProdErrorMessage(188));
	}
	function findCurrentFiberUsingSlowPath(fiber) {
		var alternate = fiber.alternate;
		if (!alternate) {
			alternate = getNearestMountedFiber(fiber);
			if (null === alternate) throw Error(formatProdErrorMessage(188));
			return alternate !== fiber ? null : fiber;
		}
		for (var a = fiber, b = alternate;;) {
			var parentA = a.return;
			if (null === parentA) break;
			var parentB = parentA.alternate;
			if (null === parentB) {
				b = parentA.return;
				if (null !== b) {
					a = b;
					continue;
				}
				break;
			}
			if (parentA.child === parentB.child) {
				for (parentB = parentA.child; parentB;) {
					if (parentB === a) return assertIsMounted(parentA), fiber;
					if (parentB === b) return assertIsMounted(parentA), alternate;
					parentB = parentB.sibling;
				}
				throw Error(formatProdErrorMessage(188));
			}
			if (a.return !== b.return) a = parentA, b = parentB;
			else {
				for (var didFindChild = !1, child$0 = parentA.child; child$0;) {
					if (child$0 === a) {
						didFindChild = !0;
						a = parentA;
						b = parentB;
						break;
					}
					if (child$0 === b) {
						didFindChild = !0;
						b = parentA;
						a = parentB;
						break;
					}
					child$0 = child$0.sibling;
				}
				if (!didFindChild) {
					for (child$0 = parentB.child; child$0;) {
						if (child$0 === a) {
							didFindChild = !0;
							a = parentB;
							b = parentA;
							break;
						}
						if (child$0 === b) {
							didFindChild = !0;
							b = parentB;
							a = parentA;
							break;
						}
						child$0 = child$0.sibling;
					}
					if (!didFindChild) throw Error(formatProdErrorMessage(189));
				}
			}
			if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
		}
		if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
		return a.stateNode.current === a ? fiber : alternate;
	}
	function findCurrentHostFiberImpl(node) {
		var tag = node.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
		for (node = node.child; null !== node;) {
			tag = findCurrentHostFiberImpl(node);
			if (null !== tag) return tag;
			node = node.sibling;
		}
		return null;
	}
	function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
		for (; null !== child;) {
			if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(child.child, searchWithinHosts, fn, a, b, c)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getFragmentParentInstanceOrContainerFiber(fiber) {
		for (fiber = fiber.return; null !== fiber;) {
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
			fiber = fiber.return;
		}
		return null;
	}
	function fiberIsPortaledIntoHost(fiber) {
		var foundPortalParent = !1;
		for (fiber = fiber.return; null !== fiber;) {
			4 === fiber.tag && (foundPortalParent = !0);
			if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
			fiber = fiber.return;
		}
		return foundPortalParent;
	}
	function getFragmentInstanceOrTextInstanceSiblings(fiber) {
		var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
		if (null === parentHostFiber) return result;
		findFragmentInstanceOrTextInstanceSiblings(result, fiber, parentHostFiber.child, { foundSelf: !1 });
		return result;
	}
	function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
		for (; null !== child;) {
			if (child === self) state.foundSelf = !0;
			else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
				if (state.foundSelf) return result[1] = child, !0;
				result[0] = child;
			} else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(result, self, child.child, state)) return !0;
			child = child.sibling;
		}
		return !1;
	}
	function getInstanceFromHostFiber(fiber) {
		switch (fiber.tag) {
			case 5:
			case 27:
			case 6: return fiber.stateNode;
			case 3: return fiber.stateNode.containerInfo;
			default: throw Error(formatProdErrorMessage(559));
		}
	}
	var searchTarget = null;
	var searchBoundary = null;
	function isFiberPrecedingCheck(child, target, boundary) {
		return child === boundary ? !0 : child === target ? (searchTarget = child, !0) : !1;
	}
	function isFiberFollowingCheck(child, target, boundary) {
		return child === boundary ? (searchBoundary = child, !1) : child === target ? (null !== searchBoundary && (searchTarget = child), !0) : !1;
	}
	function getParentForFragmentAncestors(inst) {
		if (null === inst) return null;
		do
			inst = null === inst ? null : inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
		return inst ? inst : null;
	}
	function getLowestCommonAncestor(instA, instB, getParent) {
		for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
		tempA = 0;
		for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
		for (; 0 < depthA - tempA;) instA = getParent(instA), depthA--;
		for (; 0 < tempA - depthA;) instB = getParent(instB), tempA--;
		for (; depthA--;) {
			if (instA === instB || null !== instB && instA === instB.alternate) return instA;
			instA = getParent(instA);
			instB = getParent(instB);
		}
		return null;
	}
	var assign = Object.assign;
	var REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element");
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
	var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
	function getComponentNameFromType(type) {
		if (null == type) return null;
		if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
		if ("string" === typeof type) return type;
		switch (type) {
			case REACT_FRAGMENT_TYPE: return "Fragment";
			case REACT_PROFILER_TYPE: return "Profiler";
			case REACT_STRICT_MODE_TYPE: return "StrictMode";
			case REACT_SUSPENSE_TYPE: return "Suspense";
			case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
			case REACT_ACTIVITY_TYPE: return "Activity";
			case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
		}
		if ("object" === typeof type) switch (type.$$typeof) {
			case REACT_PORTAL_TYPE: return "Portal";
			case REACT_CONTEXT_TYPE: return type.displayName || "Context";
			case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
			case REACT_FORWARD_REF_TYPE:
				var innerType = type.render;
				type = type.displayName;
				type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
				return type;
			case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
			case REACT_LAZY_TYPE:
				innerType = type._payload;
				type = type._init;
				try {
					return getComponentNameFromType(type(innerType));
				} catch (x) {}
		}
		return null;
	}
	var isArrayImpl = Array.isArray;
	var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	var sharedNotPendingObject = {
		pending: !1,
		data: null,
		method: null,
		action: null
	};
	var valueStack = [];
	var index = -1;
	function createCursor(defaultValue) {
		return { current: defaultValue };
	}
	function pop(cursor) {
		0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
	}
	function push(cursor, value) {
		index++;
		valueStack[index] = cursor.current;
		cursor.current = value;
	}
	var contextStackCursor = createCursor(null);
	var contextFiberStackCursor = createCursor(null);
	var rootInstanceStackCursor = createCursor(null);
	var hostTransitionProviderCursor = createCursor(null);
	function pushHostContainer(fiber, nextRootInstance) {
		push(rootInstanceStackCursor, nextRootInstance);
		push(contextFiberStackCursor, fiber);
		push(contextStackCursor, null);
		switch (nextRootInstance.nodeType) {
			case 9:
			case 11:
				fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
				break;
			default: if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI) nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
			else switch (fiber) {
				case "svg":
					fiber = 1;
					break;
				case "math":
					fiber = 2;
					break;
				default: fiber = 0;
			}
		}
		pop(contextStackCursor);
		push(contextStackCursor, fiber);
	}
	function popHostContainer() {
		pop(contextStackCursor);
		pop(contextFiberStackCursor);
		pop(rootInstanceStackCursor);
	}
	function pushHostContext(fiber) {
		var stateHook = fiber.memoizedState;
		null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
		stateHook = contextStackCursor.current;
		var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
		stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
	}
	function popHostContext(fiber) {
		contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
		hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
	}
	var prefix;
	var suffix;
	function describeBuiltInComponentFrame(name) {
		if (void 0 === prefix) try {
			throw Error();
		} catch (x) {
			var match = x.stack.trim().match(/\n( *(at )?)/);
			prefix = match && match[1] || "";
			suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + prefix + name + suffix;
	}
	var reentry = !1;
	function describeNativeComponentFrame(fn, construct) {
		if (!fn || reentry) return "";
		reentry = !0;
		var previousPrepareStackTrace = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var RunInRootFrame = { DetermineComponentFrameRoot: function() {
				try {
					if (construct) {
						var Fake = function() {
							throw Error();
						};
						Object.defineProperty(Fake.prototype, "props", { set: function() {
							throw Error();
						} });
						if ("object" === typeof Reflect && Reflect.construct) {
							try {
								Reflect.construct(Fake, []);
							} catch (x) {
								var control = x;
							}
							Reflect.construct(fn, [], Fake);
						} else {
							try {
								Fake.call();
							} catch (x$1) {
								control = x$1;
							}
							Fake = !1;
							try {
								var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
								Object.defineProperty(fn.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								});
								Fake = !0;
								new fn();
							} finally {
								Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
							}
						}
					} else {
						try {
							throw Error();
						} catch (x$2) {
							control = x$2;
						}
						(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
					}
				} catch (sample) {
					if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
				}
				return [null, null];
			} };
			RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
			namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
			if (sampleStack && controlStack) {
				var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
				for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
				for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
				if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
				for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
					if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
						if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
							var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
							fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
							return frame;
						}
					while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
					break;
				}
			}
		} finally {
			reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
		}
		return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
	}
	function describeFiber(fiber, childFiber) {
		switch (fiber.tag) {
			case 26:
			case 27:
			case 5: return describeBuiltInComponentFrame(fiber.type);
			case 16: return describeBuiltInComponentFrame("Lazy");
			case 13: return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
			case 19: return describeBuiltInComponentFrame("SuspenseList");
			case 0:
			case 15: return describeNativeComponentFrame(fiber.type, !1);
			case 11: return describeNativeComponentFrame(fiber.type.render, !1);
			case 1: return describeNativeComponentFrame(fiber.type, !0);
			case 31: return describeBuiltInComponentFrame("Activity");
			case 30: return describeBuiltInComponentFrame("ViewTransition");
			default: return "";
		}
	}
	function getStackByFiberInDevAndProd(workInProgress) {
		try {
			var info = "", previous = null;
			do
				info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
			while (workInProgress);
			return info;
		} catch (x) {
			return "\nError generating stack: " + x.message + "\n" + x.stack;
		}
	}
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	var scheduleCallback$3 = Scheduler.unstable_scheduleCallback;
	var cancelCallback$1 = Scheduler.unstable_cancelCallback;
	var shouldYield = Scheduler.unstable_shouldYield;
	var requestPaint = Scheduler.unstable_requestPaint;
	var now = Scheduler.unstable_now;
	var getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel;
	var ImmediatePriority = Scheduler.unstable_ImmediatePriority;
	var UserBlockingPriority = Scheduler.unstable_UserBlockingPriority;
	var NormalPriority$1 = Scheduler.unstable_NormalPriority;
	var LowPriority = Scheduler.unstable_LowPriority;
	var IdlePriority = Scheduler.unstable_IdlePriority;
	var log$1 = Scheduler.log;
	var unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue;
	var rendererID = null;
	var injectedHook = null;
	function setIsStrictModeForDevtools(newIsStrictMode) {
		"function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
		if (injectedHook && "function" === typeof injectedHook.setStrictMode) try {
			injectedHook.setStrictMode(rendererID, newIsStrictMode);
		} catch (err) {}
	}
	var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
	var log = Math.log;
	var LN2 = Math.LN2;
	function clz32Fallback(x) {
		x >>>= 0;
		return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
	}
	var nextTransitionUpdateLane = 256;
	var nextTransitionDeferredLane = 262144;
	var nextRetryLane = 4194304;
	function getHighestPriorityLanes(lanes) {
		var pendingSyncLanes = lanes & 42;
		if (0 !== pendingSyncLanes) return pendingSyncLanes;
		switch (lanes & -lanes) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return lanes & -lanes;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return lanes & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return lanes & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return lanes;
		}
	}
	function getNextLanes(root, wipLanes, rootHasPendingCommit) {
		var pendingLanes = root.pendingLanes;
		if (0 === pendingLanes) return 0;
		var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
		root = root.warmLanes;
		var nonIdlePendingLanes = pendingLanes & 0x7ffffff;
		0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
		return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
	}
	function checkIfRootIsPrerendering(root, renderLanes) {
		return 0 === (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes);
	}
	function getEntangledLanes(root, renderLanes) {
		0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
		var allEntangledLanes = root.entangledLanes;
		if (0 !== allEntangledLanes) for (root = root.entanglements, allEntangledLanes &= renderLanes; 0 < allEntangledLanes;) {
			var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
			renderLanes |= root[index$4];
			allEntangledLanes &= ~lane;
		}
		return renderLanes;
	}
	function computeExpirationTime(lane, currentTime) {
		switch (lane) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return currentTime + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return currentTime + 5e3;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return -1;
			case 67108864:
			case 0x8000000:
			case 268435456:
			case 536870912:
			case 0x40000000: return -1;
			default: return -1;
		}
	}
	function claimNextRetryLane() {
		var lane = nextRetryLane;
		nextRetryLane <<= 1;
		0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
		return lane;
	}
	function createLaneMap(initial) {
		for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
		return laneMap;
	}
	function markRootUpdated$1(root, updateLane) {
		root.pendingLanes |= updateLane;
		268435456 !== updateLane && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
	}
	function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
		var previouslyPendingLanes = root.pendingLanes;
		root.pendingLanes = remainingLanes;
		root.suspendedLanes = 0;
		root.pingedLanes = 0;
		root.warmLanes = 0;
		root.expiredLanes &= remainingLanes;
		root.entangledLanes &= remainingLanes;
		root.errorRecoveryDisabledLanes &= remainingLanes;
		root.shellSuspendCounter = 0;
		var entanglements = root.entanglements, expirationTimes = root.expirationTimes, hiddenUpdates = root.hiddenUpdates;
		for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes;) {
			var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
			entanglements[index$7] = 0;
			expirationTimes[index$7] = -1;
			var hiddenUpdatesForLane = hiddenUpdates[index$7];
			if (null !== hiddenUpdatesForLane) for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
				var update = hiddenUpdatesForLane[index$7];
				null !== update && (update.lane &= -536870913);
			}
			remainingLanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
		0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root.tag && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
	}
	function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
		root.pendingLanes |= spawnedLane;
		root.suspendedLanes &= ~spawnedLane;
		var spawnedLaneIndex = 31 - clz32(spawnedLane);
		root.entangledLanes |= spawnedLane;
		root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 0x40000000 | entangledLanes & 261930;
	}
	function markRootEntangled(root, entangledLanes) {
		var rootEntangledLanes = root.entangledLanes |= entangledLanes;
		for (root = root.entanglements; rootEntangledLanes;) {
			var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
			lane & entangledLanes | root[index$8] & entangledLanes && (root[index$8] |= entangledLanes);
			rootEntangledLanes &= ~lane;
		}
	}
	function getBumpedLaneForHydration(root, renderLanes) {
		var renderLane = renderLanes & -renderLanes;
		renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
		return 0 !== (renderLane & (root.suspendedLanes | renderLanes)) ? 0 : renderLane;
	}
	function getBumpedLaneForHydrationByLane(lane) {
		switch (lane) {
			case 2:
				lane = 1;
				break;
			case 8:
				lane = 4;
				break;
			case 32:
				lane = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				lane = 128;
				break;
			case 268435456:
				lane = 0x8000000;
				break;
			default: lane = 0;
		}
		return lane;
	}
	function lanesToEventPriority(lanes) {
		lanes &= -lanes;
		return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 0x7ffffff) ? 32 : 268435456 : 8 : 2;
	}
	function resolveUpdatePriority() {
		var updatePriority = ReactDOMSharedInternals.p;
		if (0 !== updatePriority) return updatePriority;
		updatePriority = window.event;
		return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
	}
	function runWithPriority(priority, fn) {
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			return ReactDOMSharedInternals.p = priority, fn();
		} finally {
			ReactDOMSharedInternals.p = previousPriority;
		}
	}
	var randomKey = Math.random().toString(36).slice(2);
	var internalInstanceKey = "__reactFiber$" + randomKey;
	var internalPropsKey = "__reactProps$" + randomKey;
	var internalContainerInstanceKey = "__reactContainer$" + randomKey;
	var internalEventHandlersKey = "__reactEvents$" + randomKey;
	var internalEventHandlerListenersKey = "__reactListeners$" + randomKey;
	var internalEventHandlesSetKey = "__reactHandles$" + randomKey;
	var internalRootNodeResourcesKey = "__reactResources$" + randomKey;
	var internalHoistableMarker = "__reactMarker$" + randomKey;
	var internalLoadPendingKey = "__reactLoad$" + randomKey;
	function detachDeletedInstance(node) {
		delete node[internalInstanceKey];
		delete node[internalPropsKey];
		delete node[internalEventHandlerListenersKey];
		delete node[internalEventHandlesSetKey];
	}
	function getClosestInstanceFromNode(targetNode) {
		var targetInst;
		if (targetInst = targetNode[internalInstanceKey]) return targetInst;
		for (var parentNode = targetNode.parentNode; parentNode;) {
			if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
				parentNode = targetInst.alternate;
				if (null !== targetInst.child || null !== parentNode && null !== parentNode.child) for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode;) {
					if (parentNode = targetNode[internalInstanceKey]) return parentNode;
					targetNode = getParentHydrationBoundary(targetNode);
				}
				return targetInst;
			}
			targetNode = parentNode;
			parentNode = targetNode.parentNode;
		}
		return null;
	}
	function getInstanceFromNode(node) {
		if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
			var tag = node.tag;
			if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag) return node;
		}
		return null;
	}
	function getNodeFromInstance(inst) {
		var tag = inst.tag;
		if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
		throw Error(formatProdErrorMessage(33));
	}
	function getResourcesFromRoot(root) {
		var resources = root[internalRootNodeResourcesKey];
		resources || (resources = root[internalRootNodeResourcesKey] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		});
		return resources;
	}
	function markNodeAsHoistable(node) {
		node[internalHoistableMarker] = !0;
	}
	function clearPendingLoadOnNode(node) {
		node[internalLoadPendingKey] = void 0;
	}
	var allNativeEvents = /* @__PURE__ */ new Set();
	var registrationNameDependencies = {};
	function registerTwoPhaseEvent(registrationName, dependencies) {
		registerDirectEvent(registrationName, dependencies);
		registerDirectEvent(registrationName + "Capture", dependencies);
	}
	function registerDirectEvent(registrationName, dependencies) {
		registrationNameDependencies[registrationName] = dependencies;
		for (registrationName = 0; registrationName < dependencies.length; registrationName++) allNativeEvents.add(dependencies[registrationName]);
	}
	var VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$");
	var illegalAttributeNameCache = {};
	var validatedAttributeNameCache = {};
	function isAttributeNameSafe(attributeName) {
		if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
		if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
		illegalAttributeNameCache[attributeName] = !0;
		return !1;
	}
	var viewTransitionMutationContext = !1;
	function pushMutationContext() {
		var prev = viewTransitionMutationContext;
		viewTransitionMutationContext = !1;
		return prev;
	}
	function setValueForAttribute(node, name, value) {
		if (isAttributeNameSafe(name)) if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
					node.removeAttribute(name);
					return;
				case "boolean":
					var prefix$10 = name.toLowerCase().slice(0, 5);
					if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
						node.removeAttribute(name);
						return;
					}
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForKnownAttribute(node, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttribute(name, value);
		}
	}
	function setValueForNamespacedAttribute(node, namespace, name, value) {
		if (null === value) node.removeAttribute(name);
		else {
			switch (typeof value) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					node.removeAttribute(name);
					return;
			}
			node.setAttributeNS(namespace, name, value);
		}
	}
	function getToStringValue(value) {
		switch (typeof value) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined": return value;
			case "object": return value;
			default: return "";
		}
	}
	function isCheckable(elem) {
		var type = elem.type;
		return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
	}
	function trackValueOnNode(node, valueField, currentValue) {
		var descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, valueField);
		if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
			var get = descriptor.get, set = descriptor.set;
			Object.defineProperty(node, valueField, {
				configurable: !0,
				get: function() {
					return get.call(this);
				},
				set: function(value) {
					currentValue = "" + value;
					set.call(this, value);
				}
			});
			Object.defineProperty(node, valueField, { enumerable: descriptor.enumerable });
			return {
				getValue: function() {
					return currentValue;
				},
				setValue: function(value) {
					currentValue = "" + value;
				},
				stopTracking: function() {
					node._valueTracker = null;
					delete node[valueField];
				}
			};
		}
	}
	function track(node) {
		if (!node._valueTracker) {
			var valueField = isCheckable(node) ? "checked" : "value";
			node._valueTracker = trackValueOnNode(node, valueField, "" + node[valueField]);
		}
	}
	function updateValueIfChanged(node) {
		if (!node) return !1;
		var tracker = node._valueTracker;
		if (!tracker) return !0;
		var lastValue = tracker.getValue();
		var value = "";
		node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
		node = value;
		return node !== lastValue ? (tracker.setValue(node), !0) : !1;
	}
	var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
	function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
		return value.replace(escapeSelectorAttributeValueInsideDoubleQuotesRegex, function(ch) {
			return "\\" + ch.charCodeAt(0).toString(16) + " ";
		});
	}
	function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
		element.name = "";
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
		if (null != value) if ("number" === type) {
			if (0 === value && "" === element.value || element.value != value) element.value = "" + getToStringValue(value);
		} else element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
		else "submit" !== type && "reset" !== type || element.removeAttribute("value");
		null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
		null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
		null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
	}
	function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating) {
		null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
		if (null != value || null != defaultValue) {
			if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
				track(element);
				return;
			}
			defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
			value = null != value ? "" + getToStringValue(value) : defaultValue;
			isHydrating || value === element.value || (element.value = value);
			element.defaultValue = value;
		}
		checked = null != checked ? checked : defaultChecked;
		checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
		element.checked = isHydrating ? element.checked : !!checked;
		element.defaultChecked = !!checked;
		null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
		track(element);
	}
	function setDefaultValue(node, value) {
		node.defaultValue !== "" + value && (node.defaultValue = "" + value);
	}
	function updateOptions(node, multiple, propValue, setDefaultSelected) {
		node = node.options;
		if (multiple) {
			multiple = {};
			for (var i = 0; i < propValue.length; i++) multiple["$" + propValue[i]] = !0;
			for (propValue = 0; propValue < node.length; propValue++) i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
		} else {
			propValue = "" + getToStringValue(propValue);
			multiple = null;
			for (i = 0; i < node.length; i++) {
				if (node[i].value === propValue) {
					node[i].selected = !0;
					setDefaultSelected && (node[i].defaultSelected = !0);
					return;
				}
				null !== multiple || node[i].disabled || (multiple = node[i]);
			}
			null !== multiple && (multiple.selected = !0);
		}
	}
	function updateTextarea(element, value, defaultValue) {
		if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
			element.defaultValue !== value && (element.defaultValue = value);
			return;
		}
		element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
	}
	function initTextarea(element, value, defaultValue, children) {
		if (null == value) {
			if (null != children) {
				if (null != defaultValue) throw Error(formatProdErrorMessage(92));
				if (isArrayImpl(children)) {
					if (1 < children.length) throw Error(formatProdErrorMessage(93));
					children = children[0];
				}
				defaultValue = children;
			}
			defaultValue ??= "";
			value = defaultValue;
		}
		defaultValue = getToStringValue(value);
		element.defaultValue = defaultValue;
		children = element.textContent;
		children === defaultValue && "" !== children && null !== children && (element.value = children);
		track(element);
	}
	function setTextContent(node, text) {
		if (text) {
			var firstChild = node.firstChild;
			if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
				firstChild.nodeValue = text;
				return;
			}
		}
		node.textContent = text;
	}
	var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function setValueForStyle(style, styleName, value) {
		var isCustomProperty = 0 === styleName.indexOf("--");
		null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style.setProperty(styleName, "") : "float" === styleName ? style.cssFloat = "" : style[styleName] = "" : isCustomProperty ? style.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style.cssFloat = value : style[styleName] = ("" + value).trim() : style[styleName] = value + "px";
	}
	function setValueForStyles(node, styles, prevStyles) {
		if (null != styles && "object" !== typeof styles) throw Error(formatProdErrorMessage(62));
		node = node.style;
		if (null != prevStyles) {
			for (var styleName in prevStyles) !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = !0);
			for (var styleName$16 in styles) styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = !0);
		} else for (var styleName$17 in styles) styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
	}
	function isCustomElement(tagName) {
		if (-1 === tagName.indexOf("-")) return !1;
		switch (tagName) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var aliases = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]);
	var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function sanitizeURL(url) {
		return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
	}
	function noop$1() {}
	var currentReplayingEvent = null;
	function getEventTarget(nativeEvent) {
		nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
		nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
		return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
	}
	var restoreTarget = null;
	var restoreQueue = null;
	function restoreStateOfTarget(target) {
		var internalInstance = getInstanceFromNode(target);
		if (internalInstance && (target = internalInstance.stateNode)) {
			var props = target[internalPropsKey] || null;
			a: switch (target = internalInstance.stateNode, internalInstance.type) {
				case "input":
					updateInput(target, props.value, props.defaultValue, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name);
					internalInstance = props.name;
					if ("radio" === props.type && null != internalInstance) {
						for (props = target; props.parentNode;) props = props.parentNode;
						props = props.querySelectorAll("input[name=\"" + escapeSelectorAttributeValueInsideDoubleQuotes("" + internalInstance) + "\"][type=\"radio\"]");
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
							var otherNode = props[internalInstance];
							if (otherNode !== target && otherNode.form === target.form) {
								var otherProps = otherNode[internalPropsKey] || null;
								if (!otherProps) throw Error(formatProdErrorMessage(90));
								updateInput(otherNode, otherProps.value, otherProps.defaultValue, otherProps.defaultValue, otherProps.checked, otherProps.defaultChecked, otherProps.type, otherProps.name);
							}
						}
						for (internalInstance = 0; internalInstance < props.length; internalInstance++) otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
					}
					break a;
				case "textarea":
					updateTextarea(target, props.value, props.defaultValue);
					break a;
				case "select": internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, !1);
			}
		}
	}
	var isInsideEventHandler = !1;
	function batchedUpdates$1(fn, a, b) {
		if (isInsideEventHandler) return fn(a, b);
		isInsideEventHandler = !0;
		try {
			return fn(a);
		} finally {
			if (isInsideEventHandler = !1, null !== restoreTarget || null !== restoreQueue) {
				if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)) for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
			}
		}
	}
	function getListener(inst, registrationName) {
		var stateNode = inst.stateNode;
		if (null === stateNode) return null;
		var props = stateNode[internalPropsKey] || null;
		if (null === props) return null;
		stateNode = props[registrationName];
		a: switch (registrationName) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
				inst = !props;
				break a;
			default: inst = !1;
		}
		if (inst) return null;
		if (stateNode && "function" !== typeof stateNode) throw Error(formatProdErrorMessage(231, registrationName, typeof stateNode));
		return stateNode;
	}
	var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
	var passiveBrowserEventsSupported = !1;
	if (canUseDOM) try {
		var options = {};
		Object.defineProperty(options, "passive", { get: function() {
			passiveBrowserEventsSupported = !0;
		} });
		window.addEventListener("test", options, options);
		window.removeEventListener("test", options, options);
	} catch (e) {
		passiveBrowserEventsSupported = !1;
	}
	var root = null;
	var startText = null;
	var fallbackText = null;
	function getData() {
		if (fallbackText) return fallbackText;
		var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
		for (start = 0; start < startLength && startValue[start] === endValue[start]; start++);
		var minEnd = startLength - start;
		for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++);
		return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
	}
	function getEventCharCode(nativeEvent) {
		var keyCode = nativeEvent.keyCode;
		"charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
		10 === nativeEvent && (nativeEvent = 13);
		return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
	}
	function functionThatReturnsTrue() {
		return !0;
	}
	function functionThatReturnsFalse() {
		return !1;
	}
	function createSyntheticEvent(Interface) {
		function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
			this._reactName = reactName;
			this._targetInst = targetInst;
			this.type = reactEventType;
			this.nativeEvent = nativeEvent;
			this.target = nativeEventTarget;
			this.currentTarget = null;
			for (var propName in Interface) Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
			this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : !1 === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
			this.isPropagationStopped = functionThatReturnsFalse;
			return this;
		}
		assign(SyntheticBaseEvent.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var event = this.nativeEvent;
				event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
			},
			stopPropagation: function() {
				var event = this.nativeEvent;
				event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
			},
			persist: function() {},
			isPersistent: functionThatReturnsTrue
		});
		return SyntheticBaseEvent;
	}
	var EventInterface = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(event) {
			return event.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	};
	var SyntheticEvent = createSyntheticEvent(EventInterface);
	var UIEventInterface = assign({}, EventInterface, {
		view: 0,
		detail: 0
	});
	var SyntheticUIEvent = createSyntheticEvent(UIEventInterface);
	var lastMovementX;
	var lastMovementY;
	var lastMouseEvent;
	var MouseEventInterface = assign({}, UIEventInterface, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: getEventModifierState,
		button: 0,
		buttons: 0,
		relatedTarget: function(event) {
			return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
		},
		movementX: function(event) {
			if ("movementX" in event) return event.movementX;
			event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
			return lastMovementX;
		},
		movementY: function(event) {
			return "movementY" in event ? event.movementY : lastMovementY;
		}
	});
	var SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface);
	var SyntheticDragEvent = createSyntheticEvent(assign({}, MouseEventInterface, { dataTransfer: 0 }));
	var SyntheticFocusEvent = createSyntheticEvent(assign({}, UIEventInterface, { relatedTarget: 0 }));
	var SyntheticAnimationEvent = createSyntheticEvent(assign({}, EventInterface, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	}));
	var SyntheticClipboardEvent = createSyntheticEvent(assign({}, EventInterface, { clipboardData: function(event) {
		return "clipboardData" in event ? event.clipboardData : window.clipboardData;
	} }));
	var SyntheticCompositionEvent = createSyntheticEvent(assign({}, EventInterface, { data: 0 }));
	var normalizeKey = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	};
	var translateToKey = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	};
	var modifierKeyToProp = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function modifierStateGetter(keyArg) {
		var nativeEvent = this.nativeEvent;
		return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
	}
	function getEventModifierState() {
		return modifierStateGetter;
	}
	var SyntheticKeyboardEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		key: function(nativeEvent) {
			if (nativeEvent.key) {
				var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
				if ("Unidentified" !== key) return key;
			}
			return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: getEventModifierState,
		charCode: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : 0;
		},
		keyCode: function(event) {
			return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		},
		which: function(event) {
			return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
		}
	}));
	var SyntheticPointerEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	}));
	var SyntheticSubmitEvent = createSyntheticEvent(assign({}, EventInterface, { submitter: 0 }));
	var SyntheticTouchEvent = createSyntheticEvent(assign({}, UIEventInterface, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: getEventModifierState
	}));
	var SyntheticTransitionEvent = createSyntheticEvent(assign({}, EventInterface, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	}));
	var SyntheticWheelEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
		deltaX: function(event) {
			return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
		},
		deltaY: function(event) {
			return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	}));
	var SyntheticToggleEvent = createSyntheticEvent(assign({}, EventInterface, {
		newState: 0,
		oldState: 0,
		source: 0
	}));
	var END_KEYCODES = [
		9,
		13,
		27,
		32
	];
	var canUseCompositionEvent = canUseDOM && "CompositionEvent" in window;
	var documentMode = null;
	canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
	var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode;
	var useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode);
	var SPACEBAR_CHAR = String.fromCharCode(32);
	var hasSpaceKeypress = !1;
	function isFallbackCompositionEnd(domEventName, nativeEvent) {
		switch (domEventName) {
			case "keyup": return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
			case "keydown": return 229 !== nativeEvent.keyCode;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function getDataFromCustomEvent(nativeEvent) {
		nativeEvent = nativeEvent.detail;
		return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
	}
	var isComposing = !1;
	function getNativeBeforeInputChars(domEventName, nativeEvent) {
		switch (domEventName) {
			case "compositionend": return getDataFromCustomEvent(nativeEvent);
			case "keypress":
				if (32 !== nativeEvent.which) return null;
				hasSpaceKeypress = !0;
				return SPACEBAR_CHAR;
			case "textInput": return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
			default: return null;
		}
	}
	function getFallbackBeforeInputChars(domEventName, nativeEvent) {
		if (isComposing) return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
		switch (domEventName) {
			case "paste": return null;
			case "keypress":
				if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
					if (nativeEvent.char && 1 < nativeEvent.char.length) return nativeEvent.char;
					if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
				}
				return null;
			case "compositionend": return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
			default: return null;
		}
	}
	var supportedInputTypes = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function isTextInputElement(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? !0 : !1;
	}
	function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
		restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
		inst = accumulateTwoPhaseListeners(inst, "onChange");
		0 < inst.length && (nativeEvent = new SyntheticEvent("onChange", "change", null, nativeEvent, target), dispatchQueue.push({
			event: nativeEvent,
			listeners: inst
		}));
	}
	var activeElement$1 = null;
	var activeElementInst$1 = null;
	function runEventInBatch(dispatchQueue) {
		processDispatchQueue(dispatchQueue, 0);
	}
	function getInstIfValueChanged(targetInst) {
		if (updateValueIfChanged(getNodeFromInstance(targetInst))) return targetInst;
	}
	function getTargetInstForChangeEvent(domEventName, targetInst) {
		if ("change" === domEventName) return targetInst;
	}
	var isInputEventSupported = !1;
	if (canUseDOM) {
		var JSCompiler_inline_result$jscomp$318;
		if (canUseDOM) {
			var isSupported$jscomp$inline_474 = "oninput" in document;
			if (!isSupported$jscomp$inline_474) {
				var element$jscomp$inline_475 = document.createElement("div");
				element$jscomp$inline_475.setAttribute("oninput", "return;");
				isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
			}
			JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
		} else JSCompiler_inline_result$jscomp$318 = !1;
		isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
	}
	function stopWatchingForValueChange() {
		activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
	}
	function handlePropertyChange(nativeEvent) {
		if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
			var dispatchQueue = [];
			createAndAccumulateChangeEvent(dispatchQueue, activeElementInst$1, nativeEvent, getEventTarget(nativeEvent));
			batchedUpdates$1(runEventInBatch, dispatchQueue);
		}
	}
	function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
		"focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
	}
	function getTargetInstForInputEventPolyfill(domEventName) {
		if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName) return getInstIfValueChanged(activeElementInst$1);
	}
	function getTargetInstForClickEvent(domEventName, targetInst) {
		if ("click" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
		if ("input" === domEventName || "change" === domEventName) return getInstIfValueChanged(targetInst);
	}
	function is(x, y) {
		return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
	}
	var objectIs = "function" === typeof Object.is ? Object.is : is;
	function shallowEqual(objA, objB) {
		if (objectIs(objA, objB)) return !0;
		if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB) return !1;
		var keysA = Object.keys(objA), keysB = Object.keys(objB);
		if (keysA.length !== keysB.length) return !1;
		for (keysB = 0; keysB < keysA.length; keysB++) {
			var currentKey = keysA[keysB];
			if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey])) return !1;
		}
		return !0;
	}
	function getActiveElement(doc) {
		doc = doc || ("undefined" !== typeof document ? document : void 0);
		if ("undefined" === typeof doc) return null;
		try {
			return doc.activeElement || doc.body;
		} catch (e$20) {
			return doc.body;
		}
	}
	function getLeafNode(node) {
		for (; node && node.firstChild;) node = node.firstChild;
		return node;
	}
	function getNodeForCharacterOffset(root, offset) {
		var node = getLeafNode(root);
		root = 0;
		for (var nodeEnd; node;) {
			if (3 === node.nodeType) {
				nodeEnd = root + node.textContent.length;
				if (root <= offset && nodeEnd >= offset) return {
					node,
					offset: offset - root
				};
				root = nodeEnd;
			}
			a: {
				for (; node;) {
					if (node.nextSibling) {
						node = node.nextSibling;
						break a;
					}
					node = node.parentNode;
				}
				node = void 0;
			}
			node = getLeafNode(node);
		}
	}
	function containsNode(outerNode, innerNode) {
		return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && 3 === outerNode.nodeType ? !1 : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
	}
	function getActiveElementDeep(containerInfo) {
		containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
		for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement;) {
			try {
				var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
			} catch (err) {
				JSCompiler_inline_result = !1;
			}
			if (JSCompiler_inline_result) containerInfo = element.contentWindow;
			else break;
			element = getActiveElement(containerInfo.document);
		}
		return element;
	}
	function hasSelectionCapabilities(elem) {
		var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
		return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
	}
	var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode;
	var activeElement = null;
	var activeElementInst = null;
	var lastSelection = null;
	var mouseDown = !1;
	function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
		var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
		mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = {
			start: doc.selectionStart,
			end: doc.selectionEnd
		} : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
			anchorNode: doc.anchorNode,
			anchorOffset: doc.anchorOffset,
			focusNode: doc.focusNode,
			focusOffset: doc.focusOffset
		}), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent("onSelect", "select", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
			event: nativeEvent,
			listeners: doc
		}), nativeEvent.target = activeElement)));
	}
	function makePrefixMap(styleProp, eventName) {
		var prefixes = {};
		prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
		prefixes["Webkit" + styleProp] = "webkit" + eventName;
		prefixes["Moz" + styleProp] = "moz" + eventName;
		return prefixes;
	}
	var vendorPrefixes = {
		animationend: makePrefixMap("Animation", "AnimationEnd"),
		animationiteration: makePrefixMap("Animation", "AnimationIteration"),
		animationstart: makePrefixMap("Animation", "AnimationStart"),
		transitionrun: makePrefixMap("Transition", "TransitionRun"),
		transitionstart: makePrefixMap("Transition", "TransitionStart"),
		transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
		transitionend: makePrefixMap("Transition", "TransitionEnd")
	};
	var prefixedEventNames = {};
	var style = {};
	canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
	function getVendorPrefixedEventName(eventName) {
		if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
		if (!vendorPrefixes[eventName]) return eventName;
		var prefixMap = vendorPrefixes[eventName], styleProp;
		for (styleProp in prefixMap) if (prefixMap.hasOwnProperty(styleProp) && styleProp in style) return prefixedEventNames[eventName] = prefixMap[styleProp];
		return eventName;
	}
	var ANIMATION_END = getVendorPrefixedEventName("animationend");
	var ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration");
	var ANIMATION_START = getVendorPrefixedEventName("animationstart");
	var TRANSITION_RUN = getVendorPrefixedEventName("transitionrun");
	var TRANSITION_START = getVendorPrefixedEventName("transitionstart");
	var TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel");
	var TRANSITION_END = getVendorPrefixedEventName("transitionend");
	var topLevelEventsToReactNames = /* @__PURE__ */ new Map();
	var simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	simpleEventPluginEvents.push("scrollEnd");
	function registerSimpleEvent(domEventName, reactName) {
		topLevelEventsToReactNames.set(domEventName, reactName);
		registerTwoPhaseEvent(reactName, [domEventName]);
	}
	var globalClientIdCounter$1 = 0;
	function getViewTransitionName(props, instance) {
		if (null != props.name && "auto" !== props.name) return props.name;
		if (null !== instance.autoName) return instance.autoName;
		props = pendingEffectsRoot.identifierPrefix;
		var globalClientId = globalClientIdCounter$1++;
		props = "_" + props + "t_" + globalClientId.toString(32) + "_";
		return instance.autoName = props;
	}
	function getClassNameByType(classByType) {
		if (null == classByType || "string" === typeof classByType) return classByType;
		var className = null, activeTypes = pendingTransitionTypes;
		if (null !== activeTypes) for (var i = 0; i < activeTypes.length; i++) {
			var match = classByType[activeTypes[i]];
			if (null != match) {
				if ("none" === match) return "none";
				className = null == className ? match : className + (" " + match);
			}
		}
		return null == className ? classByType.default : className;
	}
	function getViewTransitionClassName(defaultClass, eventClass) {
		defaultClass = getClassNameByType(defaultClass);
		eventClass = getClassNameByType(eventClass);
		return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	var concurrentQueues = [];
	var concurrentQueuesIndex = 0;
	var concurrentlyUpdatedLanes = 0;
	function finishQueueingConcurrentUpdates() {
		for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex;) {
			var fiber = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var queue = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var update = concurrentQueues[i];
			concurrentQueues[i++] = null;
			var lane = concurrentQueues[i];
			concurrentQueues[i++] = null;
			if (null !== queue && null !== update) {
				var pending = queue.pending;
				null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
				queue.pending = update;
			}
			0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
		}
	}
	function enqueueUpdate$1(fiber, queue, update, lane) {
		concurrentQueues[concurrentQueuesIndex++] = fiber;
		concurrentQueues[concurrentQueuesIndex++] = queue;
		concurrentQueues[concurrentQueuesIndex++] = update;
		concurrentQueues[concurrentQueuesIndex++] = lane;
		concurrentlyUpdatedLanes |= lane;
		fiber.lanes |= lane;
		fiber = fiber.alternate;
		null !== fiber && (fiber.lanes |= lane);
	}
	function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
		enqueueUpdate$1(fiber, queue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function enqueueConcurrentRenderForLane(fiber, lane) {
		enqueueUpdate$1(fiber, null, null, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
		sourceFiber.lanes |= lane;
		var alternate = sourceFiber.alternate;
		null !== alternate && (alternate.lanes |= lane);
		for (var isHidden = !1, parent = sourceFiber.return; null !== parent;) parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
		return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
	}
	function getRootForUpdatedFiber(sourceFiber) {
		if (50 < nestedUpdateCount) throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
		for (var parent = sourceFiber.return; null !== parent;) sourceFiber = parent, parent = sourceFiber.return;
		return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
	}
	var emptyContextObject = {};
	function FiberNode(tag, pendingProps, key, mode) {
		this.tag = tag;
		this.key = key;
		this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
		this.index = 0;
		this.refCleanup = this.ref = null;
		this.pendingProps = pendingProps;
		this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
		this.mode = mode;
		this.subtreeFlags = this.flags = 0;
		this.deletions = null;
		this.childLanes = this.lanes = 0;
		this.alternate = null;
	}
	function createFiberImplClass(tag, pendingProps, key, mode) {
		return new FiberNode(tag, pendingProps, key, mode);
	}
	function shouldConstruct(Component) {
		Component = Component.prototype;
		return !(!Component || !Component.isReactComponent);
	}
	function createWorkInProgress(current, pendingProps) {
		var workInProgress = current.alternate;
		null === workInProgress ? (workInProgress = createFiberImplClass(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null);
		workInProgress.flags = current.flags & 0x47f00000;
		workInProgress.childLanes = current.childLanes;
		workInProgress.lanes = current.lanes;
		workInProgress.child = current.child;
		workInProgress.memoizedProps = current.memoizedProps;
		workInProgress.memoizedState = current.memoizedState;
		workInProgress.updateQueue = current.updateQueue;
		pendingProps = current.dependencies;
		workInProgress.dependencies = null === pendingProps ? null : {
			lanes: pendingProps.lanes,
			firstContext: pendingProps.firstContext
		};
		workInProgress.sibling = current.sibling;
		workInProgress.index = current.index;
		workInProgress.ref = current.ref;
		workInProgress.refCleanup = current.refCleanup;
		return workInProgress;
	}
	function resetWorkInProgress(workInProgress, renderLanes) {
		workInProgress.flags &= 0x47f00002;
		var current = workInProgress.alternate;
		null === current ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = null === renderLanes ? null : {
			lanes: renderLanes.lanes,
			firstContext: renderLanes.firstContext
		});
		return workInProgress;
	}
	function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
		var fiberTag = 0;
		owner = type;
		if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
		else if ("string" === typeof owner) fiberTag = isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
		else a: switch (owner) {
			case REACT_ACTIVITY_TYPE: return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
			case REACT_FRAGMENT_TYPE: return createFiberFromFragment(pendingProps.children, mode, lanes, key);
			case REACT_STRICT_MODE_TYPE:
				fiberTag = 8;
				mode |= 24;
				break;
			case REACT_PROFILER_TYPE: return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_TYPE: return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
			case REACT_SUSPENSE_LIST_TYPE: return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
			case REACT_LEGACY_HIDDEN_TYPE:
			case REACT_VIEW_TRANSITION_TYPE: return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, type;
			default:
				if ("object" === typeof owner && null !== owner) switch (owner.$$typeof) {
					case REACT_CONTEXT_TYPE:
						fiberTag = 10;
						break a;
					case REACT_CONSUMER_TYPE:
						fiberTag = 9;
						break a;
					case REACT_FORWARD_REF_TYPE:
						fiberTag = 11;
						break a;
					case REACT_MEMO_TYPE:
						fiberTag = 14;
						break a;
					case REACT_LAZY_TYPE:
						fiberTag = 16;
						owner = null;
						break a;
				}
				fiberTag = 29;
				pendingProps = Error(formatProdErrorMessage(130, null === type ? "null" : typeof type, ""));
				owner = null;
		}
		key = createFiberImplClass(fiberTag, pendingProps, key, mode);
		key.elementType = type;
		key.type = owner;
		key.lanes = lanes;
		return key;
	}
	function createFiberFromFragment(elements, mode, lanes, key) {
		elements = createFiberImplClass(7, elements, key, mode);
		elements.lanes = lanes;
		return elements;
	}
	function createFiberFromText(content, mode, lanes) {
		content = createFiberImplClass(6, content, null, mode);
		content.lanes = lanes;
		return content;
	}
	function createFiberFromDehydratedFragment(dehydratedNode) {
		var fiber = createFiberImplClass(18, null, null, 0);
		fiber.stateNode = dehydratedNode;
		return fiber;
	}
	function createFiberFromPortal(portal, mode, lanes) {
		mode = createFiberImplClass(4, null !== portal.children ? portal.children : [], portal.key, mode);
		mode.lanes = lanes;
		mode.stateNode = {
			containerInfo: portal.containerInfo,
			pendingChildren: null,
			implementation: portal.implementation
		};
		return mode;
	}
	var CapturedStacks = /* @__PURE__ */ new WeakMap();
	function createCapturedValueAtFiber(value, source) {
		if ("object" === typeof value && null !== value) {
			var existing = CapturedStacks.get(value);
			if (void 0 !== existing) return existing;
			source = {
				value,
				source,
				stack: getStackByFiberInDevAndProd(source)
			};
			CapturedStacks.set(value, source);
			return source;
		}
		return {
			value,
			source,
			stack: getStackByFiberInDevAndProd(source)
		};
	}
	var forkStack = [];
	var forkStackIndex = 0;
	var treeForkProvider = null;
	var treeForkCount = 0;
	var idStack = [];
	var idStackIndex = 0;
	var treeContextProvider = null;
	var treeContextId = 1;
	var treeContextOverflow = "";
	function pushTreeFork(workInProgress, totalChildren) {
		forkStack[forkStackIndex++] = treeForkCount;
		forkStack[forkStackIndex++] = treeForkProvider;
		treeForkProvider = workInProgress;
		treeForkCount = totalChildren;
	}
	function pushTreeId(workInProgress, totalChildren, index) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextProvider = workInProgress;
		var baseIdWithLeadingBit = treeContextId;
		workInProgress = treeContextOverflow;
		var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
		baseIdWithLeadingBit &= ~(1 << baseLength);
		index += 1;
		var length = 32 - clz32(totalChildren) + baseLength;
		if (30 < length) {
			var numberOfOverflowBits = baseLength - baseLength % 5;
			length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
			baseIdWithLeadingBit >>= numberOfOverflowBits;
			baseLength -= numberOfOverflowBits;
			treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit;
			treeContextOverflow = length + workInProgress;
		} else treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
	}
	function pushMaterializedTreeId(workInProgress) {
		null !== workInProgress.return && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
	}
	function popTreeContext(workInProgress) {
		for (; workInProgress === treeForkProvider;) treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
		for (; workInProgress === treeContextProvider;) treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
	}
	function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
		idStack[idStackIndex++] = treeContextId;
		idStack[idStackIndex++] = treeContextOverflow;
		idStack[idStackIndex++] = treeContextProvider;
		treeContextId = suspendedContext.id;
		treeContextOverflow = suspendedContext.overflow;
		treeContextProvider = workInProgress;
	}
	var hydrationParentFiber = null;
	var nextHydratableInstance = null;
	var isHydrating = !1;
	var hydrationErrors = null;
	var rootOrSingletonContext = !1;
	var HydrationMismatchException = Error(formatProdErrorMessage(519));
	function throwOnHydrationMismatch(fiber) {
		queueHydrationError(createCapturedValueAtFiber(Error(formatProdErrorMessage(418, 1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML", "")), fiber));
		throw HydrationMismatchException;
	}
	function prepareToHydrateHostInstance(fiber) {
		var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
		instance[internalInstanceKey] = fiber;
		instance[internalPropsKey] = props;
		switch (type) {
			case "dialog":
				listenToNonDelegatedEvent("cancel", instance);
				listenToNonDelegatedEvent("close", instance);
				break;
			case "iframe":
			case "object":
			case "embed":
				listenToNonDelegatedEvent("load", instance);
				break;
			case "video":
			case "audio":
				for (type = 0; type < mediaEventTypes.length; type++) listenToNonDelegatedEvent(mediaEventTypes[type], instance);
				break;
			case "source":
				listenToNonDelegatedEvent("error", instance);
				break;
			case "img":
			case "image":
			case "link":
				listenToNonDelegatedEvent("error", instance);
				listenToNonDelegatedEvent("load", instance);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", instance);
				break;
			case "input":
				listenToNonDelegatedEvent("invalid", instance);
				initInput(instance, props.value, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name, !0);
				break;
			case "select":
				listenToNonDelegatedEvent("invalid", instance);
				break;
			case "textarea": listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
		}
		type = props.children;
		"string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || !0 === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = !0) : instance = !1;
		instance || throwOnHydrationMismatch(fiber, !0);
	}
	function popToNextHostParent(fiber) {
		for (hydrationParentFiber = fiber.return; hydrationParentFiber;) switch (hydrationParentFiber.tag) {
			case 5:
			case 31:
			case 13:
				rootOrSingletonContext = !1;
				return;
			case 27:
			case 3:
				rootOrSingletonContext = !0;
				return;
			default: hydrationParentFiber = hydrationParentFiber.return;
		}
	}
	function popHydrationState(fiber) {
		if (fiber !== hydrationParentFiber) return !1;
		if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
		var tag = fiber.tag, JSCompiler_temp;
		if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
			if (JSCompiler_temp = 5 === tag) JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
			JSCompiler_temp = !JSCompiler_temp;
		}
		JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
		popToNextHostParent(fiber);
		if (13 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else if (31 === tag) {
			fiber = fiber.memoizedState;
			fiber = null !== fiber ? fiber.dehydrated : null;
			if (!fiber) throw Error(formatProdErrorMessage(317));
			nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
		} else 27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
		return !0;
	}
	function resetHydrationState() {
		nextHydratableInstance = hydrationParentFiber = null;
		isHydrating = !1;
	}
	function upgradeHydrationErrorsToRecoverable() {
		var queuedErrors = hydrationErrors;
		null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null);
		return queuedErrors;
	}
	function queueHydrationError(error) {
		null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
	}
	var valueCursor = createCursor(null);
	var currentlyRenderingFiber$1 = null;
	var lastContextDependency = null;
	function pushProvider(providerFiber, context, nextValue) {
		push(valueCursor, context._currentValue);
		context._currentValue = nextValue;
	}
	function popProvider(context) {
		context._currentValue = valueCursor.current;
		pop(valueCursor);
	}
	function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
		for (; null !== parent;) {
			var alternate = parent.alternate;
			(parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, null !== alternate && (alternate.childLanes |= renderLanes)) : null !== alternate && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes);
			if (parent === propagationRoot) break;
			parent = parent.return;
		}
	}
	function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
		var fiber = workInProgress.child;
		null !== fiber && (fiber.return = workInProgress);
		for (; null !== fiber;) {
			var list = fiber.dependencies;
			if (null !== list) {
				var nextFiber = fiber.child;
				list = list.firstContext;
				a: for (; null !== list;) {
					var dependency = list;
					list = fiber;
					for (var i = 0; i < contexts.length; i++) if (dependency.context === contexts[i]) {
						list.lanes |= renderLanes;
						dependency = list.alternate;
						null !== dependency && (dependency.lanes |= renderLanes);
						scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress);
						forcePropagateEntireTree || (nextFiber = null);
						break a;
					}
					list = dependency.next;
				}
			} else if (18 === fiber.tag) {
				nextFiber = fiber.return;
				if (null === nextFiber) throw Error(formatProdErrorMessage(341));
				nextFiber.lanes |= renderLanes;
				list = nextFiber.alternate;
				null !== list && (list.lanes |= renderLanes);
				scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
				nextFiber = null;
			} else 13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
			if (null !== nextFiber) nextFiber.return = fiber;
			else for (nextFiber = fiber; null !== nextFiber;) {
				if (nextFiber === workInProgress) {
					nextFiber = null;
					break;
				}
				fiber = nextFiber.sibling;
				if (null !== fiber) {
					fiber.return = nextFiber.return;
					nextFiber = fiber;
					break;
				}
				nextFiber = nextFiber.return;
			}
			fiber = nextFiber;
		}
	}
	function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
		current = null;
		for (var parent = workInProgress, isInsidePropagationBailout = !1; null !== parent;) {
			if (!isInsidePropagationBailout) {
				if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
				else if (0 !== (parent.flags & 262144)) break;
			}
			if (10 === parent.tag) {
				var currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent = currentParent.memoizedProps;
				if (null !== currentParent) {
					var context = parent.type;
					objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
				}
			} else if (parent === hostTransitionProviderCursor.current) {
				currentParent = parent.alternate;
				if (null === currentParent) throw Error(formatProdErrorMessage(387));
				currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
			}
			parent = parent.return;
		}
		null !== current && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree);
		workInProgress.flags |= 262144;
		return null !== current;
	}
	function checkIfContextChanged(currentDependencies) {
		for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies;) {
			if (!objectIs(currentDependencies.context._currentValue, currentDependencies.memoizedValue)) return !0;
			currentDependencies = currentDependencies.next;
		}
		return !1;
	}
	function prepareToReadContext(workInProgress) {
		currentlyRenderingFiber$1 = workInProgress;
		lastContextDependency = null;
		workInProgress = workInProgress.dependencies;
		null !== workInProgress && (workInProgress.firstContext = null);
	}
	function readContext(context) {
		return readContextForConsumer(currentlyRenderingFiber$1, context);
	}
	function readContextDuringReconciliation(consumer, context) {
		null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
		return readContextForConsumer(consumer, context);
	}
	function readContextForConsumer(consumer, context) {
		var value = context._currentValue;
		context = {
			context,
			memoizedValue: value,
			next: null
		};
		if (null === lastContextDependency) {
			if (null === consumer) throw Error(formatProdErrorMessage(308));
			lastContextDependency = context;
			consumer.dependencies = {
				lanes: 0,
				firstContext: context
			};
			consumer.flags |= 524288;
		} else lastContextDependency = lastContextDependency.next = context;
		return value;
	}
	var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
		var listeners = [], signal = this.signal = {
			aborted: !1,
			addEventListener: function(type, listener) {
				listeners.push(listener);
			}
		};
		this.abort = function() {
			signal.aborted = !0;
			listeners.forEach(function(listener) {
				return listener();
			});
		};
	};
	var scheduleCallback$2 = Scheduler.unstable_scheduleCallback;
	var NormalPriority = Scheduler.unstable_NormalPriority;
	var CacheContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function createCache() {
		return {
			controller: new AbortControllerLocal(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function releaseCache(cache) {
		cache.refCount--;
		0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
			cache.controller.abort();
		});
	}
	function queueTransitionTypes(root, transitionTypes) {
		if (0 !== (root.pendingLanes & 4194048)) {
			var queued = root.transitionTypes;
			null === queued && (queued = root.transitionTypes = []);
			for (root = 0; root < transitionTypes.length; root++) {
				var transitionType = transitionTypes[root];
				-1 === queued.indexOf(transitionType) && queued.push(transitionType);
			}
		}
	}
	var entangledTransitionTypes = null;
	function claimQueuedTransitionTypes(root) {
		var claimed = root.transitionTypes;
		root.transitionTypes = null;
		return claimed;
	}
	var currentEntangledListeners = null;
	var currentEntangledPendingCount = 0;
	var currentEntangledLane = 0;
	var currentEntangledActionThenable = null;
	function entangleAsyncAction(transition, thenable) {
		if (null === currentEntangledListeners) {
			var entangledListeners = currentEntangledListeners = [];
			currentEntangledPendingCount = 0;
			currentEntangledLane = requestTransitionLane();
			currentEntangledActionThenable = {
				status: "pending",
				value: void 0,
				then: function(resolve) {
					entangledListeners.push(resolve);
				}
			};
		}
		currentEntangledPendingCount++;
		thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
		return thenable;
	}
	function pingEngtangledActionScope() {
		if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
			null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
			var listeners = currentEntangledListeners;
			currentEntangledListeners = null;
			currentEntangledLane = 0;
			currentEntangledActionThenable = null;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
		}
	}
	function chainThenableValue(thenable, result) {
		var listeners = [], thenableWithOverride = {
			status: "pending",
			value: null,
			reason: null,
			then: function(resolve) {
				listeners.push(resolve);
			}
		};
		thenable.then(function() {
			thenableWithOverride.status = "fulfilled";
			thenableWithOverride.value = result;
			for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
		}, function(error) {
			thenableWithOverride.status = "rejected";
			thenableWithOverride.reason = error;
			for (error = 0; error < listeners.length; error++) (0, listeners[error])(void 0);
		});
		return thenableWithOverride;
	}
	var prevOnStartTransitionFinish = ReactSharedInternals.S;
	ReactSharedInternals.S = function(transition, returnValue) {
		globalMostRecentTransitionTime = now();
		"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
		if (null !== entangledTransitionTypes) for (var root$28 = firstScheduledRoot; null !== root$28;) queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
		root$28 = transition.types;
		if (null !== root$28) {
			for (var root$29 = firstScheduledRoot; null !== root$29;) queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
			if (0 !== currentEntangledLane) {
				root$29 = entangledTransitionTypes;
				null === root$29 && (root$29 = entangledTransitionTypes = []);
				for (var i = 0; i < root$28.length; i++) {
					var transitionType = root$28[i];
					-1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
				}
			}
		}
		null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
	};
	var resumedCache = createCursor(null);
	function peekCacheFromPool() {
		var cacheResumedFromPreviousRender = resumedCache.current;
		return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
	}
	function pushTransition(offscreenWorkInProgress, prevCachePool) {
		null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
	}
	function getSuspendedCache() {
		var cacheFromPool = peekCacheFromPool();
		return null === cacheFromPool ? null : {
			parent: CacheContext._currentValue,
			pool: cacheFromPool
		};
	}
	var SuspenseException = Error(formatProdErrorMessage(460));
	var SuspenseyCommitException = Error(formatProdErrorMessage(474));
	var SuspenseActionException = Error(formatProdErrorMessage(542));
	var noopSuspenseyCommitThenable = { then: function() {} };
	function isThenableResolved(thenable) {
		thenable = thenable.status;
		return "fulfilled" === thenable || "rejected" === thenable;
	}
	function trackUsedThenable(thenableState, thenable, index) {
		index = thenableState[index];
		void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index);
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected":
				thenableState = thenable.reason;
				checkIfUseWrappedInAsyncCatch(thenableState);
				if (void 0 === thenableState && !("reason" in thenable)) throw Error(formatProdErrorMessage(600));
				throw thenableState;
			default:
				if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
				else {
					thenableState = workInProgressRoot;
					if (null !== thenableState && 100 < thenableState.shellSuspendCounter) throw Error(formatProdErrorMessage(482));
					thenableState = thenable;
					thenableState.status = "pending";
					thenableState.then(function(fulfilledValue) {
						if ("pending" === thenable.status) {
							var fulfilledThenable = thenable;
							fulfilledThenable.status = "fulfilled";
							fulfilledThenable.value = fulfilledValue;
						}
					}, function(error) {
						if ("pending" === thenable.status) {
							var rejectedThenable = thenable;
							rejectedThenable.status = "rejected";
							rejectedThenable.reason = error;
						}
					});
				}
				switch (thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
				}
				suspendedThenable = thenable;
				throw SuspenseException;
		}
	}
	function resolveLazy(lazyType) {
		try {
			return (0, lazyType._init)(lazyType._payload);
		} catch (x) {
			if (null !== x && "object" === typeof x && "function" === typeof x.then) throw suspendedThenable = x, SuspenseException;
			throw x;
		}
	}
	var suspendedThenable = null;
	function getSuspendedThenable() {
		if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
		var thenable = suspendedThenable;
		suspendedThenable = null;
		return thenable;
	}
	function checkIfUseWrappedInAsyncCatch(rejectedReason) {
		if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException) throw Error(formatProdErrorMessage(483));
	}
	var thenableState$1 = null;
	var thenableIndexCounter$1 = 0;
	function unwrapThenable(thenable) {
		var index = thenableIndexCounter$1;
		thenableIndexCounter$1 += 1;
		null === thenableState$1 && (thenableState$1 = []);
		return trackUsedThenable(thenableState$1, thenable, index);
	}
	function coerceRef(workInProgress, element) {
		element = element.props.ref;
		workInProgress.ref = void 0 !== element ? element : null;
	}
	function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
		if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE) throw Error(formatProdErrorMessage(525));
		returnFiber = Object.prototype.toString.call(newChild);
		throw Error(formatProdErrorMessage(31, "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
	}
	function createChildReconciler(shouldTrackSideEffects) {
		function deleteChild(returnFiber, childToDelete) {
			if (shouldTrackSideEffects) {
				var deletions = returnFiber.deletions;
				null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
			}
		}
		function deleteRemainingChildren(returnFiber, currentFirstChild) {
			if (!shouldTrackSideEffects) return null;
			for (; null !== currentFirstChild;) deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return null;
		}
		function mapRemainingChildren(currentFirstChild) {
			for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild;) null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
			return existingChildren;
		}
		function useFiber(fiber, pendingProps) {
			fiber = createWorkInProgress(fiber, pendingProps);
			fiber.index = 0;
			fiber.sibling = null;
			return fiber;
		}
		function placeChild(newFiber, lastPlacedIndex, newIndex) {
			newFiber.index = newIndex;
			if (!shouldTrackSideEffects) return newFiber.flags |= 1048576, lastPlacedIndex;
			newIndex = newFiber.alternate;
			if (null !== newIndex) return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
			newFiber.flags |= 0x8000002;
			return lastPlacedIndex;
		}
		function placeSingleChild(newFiber) {
			shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 0x8000002);
			return newFiber;
		}
		function updateTextNode(returnFiber, current, textContent, lanes) {
			if (null === current || 6 !== current.tag) return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, textContent);
			current.return = returnFiber;
			return current;
		}
		function updateElement(returnFiber, current, element, lanes) {
			var elementType = element.type;
			if (elementType === REACT_FRAGMENT_TYPE) return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
			if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type)) return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
			current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes);
			coerceRef(current, element);
			current.return = returnFiber;
			return current;
		}
		function updatePortal(returnFiber, current, portal, lanes) {
			if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation) return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
			current = useFiber(current, portal.children || []);
			current.return = returnFiber;
			return current;
		}
		function updateFragment(returnFiber, current, fragment, lanes, key) {
			if (null === current || 7 !== current.tag) return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
			current = useFiber(current, fragment);
			current.return = returnFiber;
			return current;
		}
		function createChild(returnFiber, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
					case REACT_PORTAL_TYPE: return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
				if ("function" === typeof newChild.then) return createChild(returnFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateSlot(returnFiber, oldFiber, newChild, lanes) {
			var key = null !== oldFiber ? oldFiber.key : null;
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_PORTAL_TYPE: return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
			if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
					case REACT_PORTAL_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
				}
				if (isArrayImpl(newChild) || getIteratorFn(newChild)) return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
				if ("function" === typeof newChild.then) return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return null;
		}
		function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (newIdx === newChildren.length) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; newIdx < newChildren.length; newIdx++) oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++) nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
			if (null == newChildren) throw Error(formatProdErrorMessage(151));
			for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
				oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
				var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
				if (null === newFiber) {
					null === oldFiber && (oldFiber = nextOldFiber);
					break;
				}
				shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
				currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
				null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
				previousNewFiber = newFiber;
				oldFiber = nextOldFiber;
			}
			if (step.done) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
			if (null === oldFiber) {
				for (; !step.done; newIdx++, step = newChildren.next()) step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next()) step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(null === nextOldFiber.key ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
			shouldTrackSideEffects && oldFiber.forEach(function(child) {
				return deleteChild(returnFiber, child);
			});
			isHydrating && pushTreeFork(returnFiber, newIdx);
			return resultingFirstChild;
		}
		function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
			"object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
			if ("object" === typeof newChild && null !== newChild) {
				switch (newChild.$$typeof) {
					case REACT_ELEMENT_TYPE:
						a: {
							for (var key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) {
									key = newChild.type;
									if (key === REACT_FRAGMENT_TYPE) {
										if (7 === currentFirstChild.tag) {
											deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
											lanes = useFiber(currentFirstChild, newChild.props.children);
											coerceRef(lanes, newChild);
											lanes.return = returnFiber;
											returnFiber = lanes;
											break a;
										}
									} else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
										deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
										lanes = useFiber(currentFirstChild, newChild.props);
										coerceRef(lanes, newChild);
										lanes.return = returnFiber;
										returnFiber = lanes;
										break a;
									}
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								} else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
						}
						return placeSingleChild(returnFiber);
					case REACT_PORTAL_TYPE:
						a: {
							for (key = newChild.key; null !== currentFirstChild;) {
								if (currentFirstChild.key === key) if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
									deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
									lanes = useFiber(currentFirstChild, newChild.children || []);
									lanes.return = returnFiber;
									returnFiber = lanes;
									break a;
								} else {
									deleteRemainingChildren(returnFiber, currentFirstChild);
									break;
								}
								else deleteChild(returnFiber, currentFirstChild);
								currentFirstChild = currentFirstChild.sibling;
							}
							lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
							lanes.return = returnFiber;
							returnFiber = lanes;
						}
						return placeSingleChild(returnFiber);
					case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				}
				if (isArrayImpl(newChild)) return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
				if (getIteratorFn(newChild)) {
					key = getIteratorFn(newChild);
					if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
					newChild = key.call(newChild);
					return reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
				}
				if ("function" === typeof newChild.then) return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
				if (newChild.$$typeof === REACT_CONTEXT_TYPE) return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
				throwOnInvalidObjectTypeImpl(returnFiber, newChild);
			}
			return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
		}
		return function(returnFiber, currentFirstChild, newChild, lanes) {
			try {
				thenableIndexCounter$1 = 0;
				var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
				thenableState$1 = null;
				return firstChildFiber;
			} catch (x) {
				if (x === SuspenseException || x === SuspenseActionException) throw x;
				var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
				fiber.lanes = lanes;
				fiber.return = returnFiber;
				return fiber;
			}
		};
	}
	var reconcileChildFibers = createChildReconciler(!0);
	var mountChildFibers = createChildReconciler(!1);
	var hasForceUpdate = !1;
	function initializeUpdateQueue(fiber) {
		fiber.updateQueue = {
			baseState: fiber.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function cloneUpdateQueue(current, workInProgress) {
		current = current.updateQueue;
		workInProgress.updateQueue === current && (workInProgress.updateQueue = {
			baseState: current.baseState,
			firstBaseUpdate: current.firstBaseUpdate,
			lastBaseUpdate: current.lastBaseUpdate,
			shared: current.shared,
			callbacks: null
		});
	}
	function createUpdate(lane) {
		return {
			lane,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function enqueueUpdate(fiber, update, lane) {
		var updateQueue = fiber.updateQueue;
		if (null === updateQueue) return null;
		updateQueue = updateQueue.shared;
		if (0 !== (executionContext & 2)) {
			var pending = updateQueue.pending;
			null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
			updateQueue.pending = update;
			update = getRootForUpdatedFiber(fiber);
			markUpdateLaneFromFiberToRoot(fiber, null, lane);
			return update;
		}
		enqueueUpdate$1(fiber, updateQueue, update, lane);
		return getRootForUpdatedFiber(fiber);
	}
	function entangleTransitions(root, fiber, lane) {
		fiber = fiber.updateQueue;
		if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
			var queueLanes = fiber.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			fiber.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
		var queue = workInProgress.updateQueue, current = workInProgress.alternate;
		if (null !== current && (current = current.updateQueue, queue === current)) {
			var newFirst = null, newLast = null;
			queue = queue.firstBaseUpdate;
			if (null !== queue) {
				do {
					var clone = {
						lane: queue.lane,
						tag: queue.tag,
						payload: queue.payload,
						callback: null,
						next: null
					};
					null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
					queue = queue.next;
				} while (null !== queue);
				null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
			} else newFirst = newLast = capturedUpdate;
			queue = {
				baseState: current.baseState,
				firstBaseUpdate: newFirst,
				lastBaseUpdate: newLast,
				shared: current.shared,
				callbacks: current.callbacks
			};
			workInProgress.updateQueue = queue;
			return;
		}
		workInProgress = queue.lastBaseUpdate;
		null === workInProgress ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate;
		queue.lastBaseUpdate = capturedUpdate;
	}
	var didReadFromEntangledAsyncAction = !1;
	function suspendIfUpdateReadFromEntangledAsyncAction() {
		if (didReadFromEntangledAsyncAction) {
			var entangledActionThenable = currentEntangledActionThenable;
			if (null !== entangledActionThenable) throw entangledActionThenable;
		}
	}
	function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
		didReadFromEntangledAsyncAction = !1;
		var queue = workInProgress$jscomp$0.updateQueue;
		hasForceUpdate = !1;
		var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
		if (null !== pendingQueue) {
			queue.shared.pending = null;
			var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
			lastPendingUpdate.next = null;
			null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
			lastBaseUpdate = lastPendingUpdate;
			var current = workInProgress$jscomp$0.alternate;
			null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
		}
		if (null !== firstBaseUpdate) {
			var newState = queue.baseState;
			lastBaseUpdate = 0;
			current = firstPendingUpdate = lastPendingUpdate = null;
			pendingQueue = firstBaseUpdate;
			do {
				var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
				if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0);
					null !== current && (current = current.next = {
						lane: 0,
						tag: pendingQueue.tag,
						payload: pendingQueue.payload,
						callback: null,
						next: null
					});
					a: {
						var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
						updateLane = props;
						var instance = instance$jscomp$0;
						switch (update.tag) {
							case 1:
								workInProgress = update.payload;
								if ("function" === typeof workInProgress) {
									newState = workInProgress.call(instance, newState, updateLane);
									break a;
								}
								newState = workInProgress;
								break a;
							case 3: workInProgress.flags = workInProgress.flags & -65537 | 128;
							case 0:
								workInProgress = update.payload;
								updateLane = "function" === typeof workInProgress ? workInProgress.call(instance, newState, updateLane) : workInProgress;
								if (null === updateLane || void 0 === updateLane) break a;
								newState = assign({}, newState, updateLane);
								break a;
							case 2: hasForceUpdate = !0;
						}
					}
					updateLane = pendingQueue.callback;
					null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
				} else isHiddenUpdate = {
					lane: updateLane,
					tag: pendingQueue.tag,
					payload: pendingQueue.payload,
					callback: pendingQueue.callback,
					next: null
				}, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
				pendingQueue = pendingQueue.next;
				if (null === pendingQueue) if (pendingQueue = queue.shared.pending, null === pendingQueue) break;
				else isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
			} while (1);
			null === current && (lastPendingUpdate = newState);
			queue.baseState = lastPendingUpdate;
			queue.firstBaseUpdate = firstPendingUpdate;
			queue.lastBaseUpdate = current;
			null === firstBaseUpdate && (queue.shared.lanes = 0);
			workInProgressRootSkippedLanes |= lastBaseUpdate;
			workInProgress$jscomp$0.lanes = lastBaseUpdate;
			workInProgress$jscomp$0.memoizedState = newState;
		}
	}
	function callCallback(callback, context) {
		if ("function" !== typeof callback) throw Error(formatProdErrorMessage(191, callback));
		callback.call(context);
	}
	function commitCallbacks(updateQueue, context) {
		var callbacks = updateQueue.callbacks;
		if (null !== callbacks) for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++) callCallback(callbacks[updateQueue], context);
	}
	var currentTreeHiddenStackCursor = createCursor(null);
	var prevEntangledRenderLanesCursor = createCursor(0);
	function pushHiddenContext(fiber, context) {
		fiber = entangledRenderLanes;
		push(prevEntangledRenderLanesCursor, fiber);
		push(currentTreeHiddenStackCursor, context);
		entangledRenderLanes = fiber | context.baseLanes;
	}
	function reuseHiddenContextOnStack() {
		push(prevEntangledRenderLanesCursor, entangledRenderLanes);
		push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
	}
	function popHiddenContext() {
		entangledRenderLanes = prevEntangledRenderLanesCursor.current;
		pop(currentTreeHiddenStackCursor);
		pop(prevEntangledRenderLanesCursor);
	}
	var suspenseHandlerStackCursor = createCursor(null);
	var shellBoundary = null;
	function pushPrimaryTreeSuspenseHandler(handler) {
		var current = handler.alternate;
		push(suspenseStackCursor, suspenseStackCursor.current & 1);
		push(suspenseHandlerStackCursor, handler);
		null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
	}
	function pushDehydratedActivitySuspenseHandler(fiber) {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, fiber);
		null === shellBoundary && (shellBoundary = fiber);
	}
	function pushOffscreenSuspenseHandler(fiber) {
		22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
	}
	function reuseSuspenseHandlerOnStack() {
		push(suspenseStackCursor, suspenseStackCursor.current);
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
	}
	function popSuspenseHandler(fiber) {
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
		pop(suspenseStackCursor);
	}
	var suspenseStackCursor = createCursor(0);
	function pushSuspenseListContext(fiber, newContext) {
		push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
		push(suspenseStackCursor, newContext);
	}
	function popSuspenseListContext(fiber) {
		pop(suspenseStackCursor);
		pop(suspenseHandlerStackCursor);
		shellBoundary === fiber && (shellBoundary = null);
	}
	function findFirstSuspended(row) {
		for (var node = row; null !== node;) {
			if (13 === node.tag) {
				var state = node.memoizedState;
				if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state))) return node;
			} else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
				if (0 !== (node.flags & 128)) return node;
			} else if (null !== node.child) {
				node.child.return = node;
				node = node.child;
				continue;
			}
			if (node === row) break;
			for (; null === node.sibling;) {
				if (null === node.return || node.return === row) return null;
				node = node.return;
			}
			node.sibling.return = node.return;
			node = node.sibling;
		}
		return null;
	}
	var renderLanes = 0;
	var currentlyRenderingFiber = null;
	var currentHook = null;
	var workInProgressHook = null;
	var didScheduleRenderPhaseUpdate = !1;
	var didScheduleRenderPhaseUpdateDuringThisPass = !1;
	var shouldDoubleInvokeUserFnsInHooksDEV = !1;
	var localIdCounter = 0;
	var thenableIndexCounter = 0;
	var thenableState = null;
	var globalClientIdCounter = 0;
	function throwInvalidHookError() {
		throw Error(formatProdErrorMessage(321));
	}
	function areHookInputsEqual(nextDeps, prevDeps) {
		if (null === prevDeps) return !1;
		for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++) if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
		return !0;
	}
	function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
		renderLanes = nextRenderLanes;
		currentlyRenderingFiber = workInProgress;
		workInProgress.memoizedState = null;
		workInProgress.updateQueue = null;
		workInProgress.lanes = 0;
		ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		nextRenderLanes = Component(props, secondArg);
		shouldDoubleInvokeUserFnsInHooksDEV = !1;
		didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg));
		finishRenderingHooks(current);
		return nextRenderLanes;
	}
	function finishRenderingHooks(current) {
		ReactSharedInternals.H = ContextOnlyDispatcher;
		var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdate = !1;
		thenableIndexCounter = 0;
		thenableState = null;
		if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
		null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = !0));
	}
	function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
		currentlyRenderingFiber = workInProgress;
		var numberOfReRenders = 0;
		do {
			didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
			thenableIndexCounter = 0;
			didScheduleRenderPhaseUpdateDuringThisPass = !1;
			if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
			numberOfReRenders += 1;
			workInProgressHook = currentHook = null;
			if (null != workInProgress.updateQueue) {
				var children = workInProgress.updateQueue;
				children.lastEffect = null;
				children.events = null;
				children.stores = null;
				null != children.memoCache && (children.memoCache.index = 0);
			}
			ReactSharedInternals.H = HooksDispatcherOnRerender;
			children = Component(props, secondArg);
		} while (didScheduleRenderPhaseUpdateDuringThisPass);
		return children;
	}
	function TransitionAwareHostComponent() {
		var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
		maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
		dispatcher = dispatcher.useState()[0];
		(null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
		return maybeThenable;
	}
	function checkDidRenderIdHook() {
		var didRenderIdHook = 0 !== localIdCounter;
		localIdCounter = 0;
		return didRenderIdHook;
	}
	function bailoutHooks(current, workInProgress, lanes) {
		workInProgress.updateQueue = current.updateQueue;
		workInProgress.flags &= -2053;
		current.lanes &= ~lanes;
	}
	function resetHooksOnUnwind(workInProgress) {
		if (didScheduleRenderPhaseUpdate) {
			for (workInProgress = workInProgress.memoizedState; null !== workInProgress;) {
				var queue = workInProgress.queue;
				null !== queue && (queue.pending = null);
				workInProgress = workInProgress.next;
			}
			didScheduleRenderPhaseUpdate = !1;
		}
		renderLanes = 0;
		workInProgressHook = currentHook = currentlyRenderingFiber = null;
		didScheduleRenderPhaseUpdateDuringThisPass = !1;
		thenableIndexCounter = localIdCounter = 0;
		thenableState = null;
	}
	function mountWorkInProgressHook() {
		var hook = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
		return workInProgressHook;
	}
	function updateWorkInProgressHook() {
		if (null === currentHook) {
			var nextCurrentHook = currentlyRenderingFiber.alternate;
			nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
		} else nextCurrentHook = currentHook.next;
		var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
		if (null !== nextWorkInProgressHook) workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
		else {
			if (null === nextCurrentHook) {
				if (null === currentlyRenderingFiber.alternate) throw Error(formatProdErrorMessage(467));
				throw Error(formatProdErrorMessage(310));
			}
			currentHook = nextCurrentHook;
			nextCurrentHook = {
				memoizedState: currentHook.memoizedState,
				baseState: currentHook.baseState,
				baseQueue: currentHook.baseQueue,
				queue: currentHook.queue,
				next: null
			};
			null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
		}
		return workInProgressHook;
	}
	function createFunctionComponentUpdateQueue() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function useThenable(thenable) {
		var index = thenableIndexCounter;
		thenableIndexCounter += 1;
		null === thenableState && (thenableState = []);
		thenable = trackUsedThenable(thenableState, thenable, index);
		index = currentlyRenderingFiber;
		null === (null === workInProgressHook ? index.memoizedState : workInProgressHook.next) && (index = index.alternate, ReactSharedInternals.H = null === index || null === index.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
		return thenable;
	}
	function use(usable) {
		if (null !== usable && "object" === typeof usable) {
			if ("function" === typeof usable.then) return useThenable(usable);
			if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
			if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
		}
		throw Error(formatProdErrorMessage(438, String(usable)));
	}
	function useMemoCache(size) {
		var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
		null !== updateQueue && (memoCache = updateQueue.memoCache);
		if (null == memoCache) {
			var current = currentlyRenderingFiber.alternate;
			null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
				data: current.data.map(function(array) {
					return array.slice();
				}),
				index: 0
			})));
		}
		memoCache ??= {
			data: [],
			index: 0
		};
		null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
		updateQueue.memoCache = memoCache;
		updateQueue = memoCache.data[memoCache.index];
		if (void 0 === updateQueue) for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++) updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
		memoCache.index++;
		return updateQueue;
	}
	function basicStateReducer(state, action) {
		return "function" === typeof action ? action(state) : action;
	}
	function updateReducer(reducer) {
		return updateReducerImpl(updateWorkInProgressHook(), currentHook, reducer);
	}
	function updateReducerImpl(hook, current, reducer) {
		var queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
		if (null !== pendingQueue) {
			if (null !== baseQueue) {
				var baseFirst = baseQueue.next;
				baseQueue.next = pendingQueue.next;
				pendingQueue.next = baseFirst;
			}
			current.baseQueue = baseQueue = pendingQueue;
			queue.pending = null;
		}
		pendingQueue = hook.baseState;
		if (null === baseQueue) hook.memoizedState = pendingQueue;
		else {
			current = baseQueue.next;
			var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = !1;
			do {
				var updateLane = update.lane & -536870913;
				if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
					var revertLane = update.revertLane;
					if (0 === revertLane) null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
					else if ((renderLanes & revertLane) === revertLane) {
						update = update.next;
						revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
						continue;
					} else updateLane = {
						lane: 0,
						revertLane: update.revertLane,
						gesture: null,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
					updateLane = update.action;
					shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
					pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
				} else revertLane = {
					lane: updateLane,
					revertLane: update.revertLane,
					gesture: update.gesture,
					action: update.action,
					hasEagerState: update.hasEagerState,
					eagerState: update.eagerState,
					next: null
				}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
				update = update.next;
			} while (null !== update && update !== current);
			null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
			if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer))) throw reducer;
			hook.memoizedState = pendingQueue;
			hook.baseState = baseFirst;
			hook.baseQueue = newBaseQueueLast;
			queue.lastRenderedState = pendingQueue;
		}
		null === baseQueue && (queue.lanes = 0);
		return [hook.memoizedState, queue.dispatch];
	}
	function rerenderReducer(reducer) {
		var hook = updateWorkInProgressHook(), queue = hook.queue;
		if (null === queue) throw Error(formatProdErrorMessage(311));
		queue.lastRenderedReducer = reducer;
		var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
		if (null !== lastRenderPhaseUpdate) {
			queue.pending = null;
			var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
			do
				newState = reducer(newState, update.action), update = update.next;
			while (update !== lastRenderPhaseUpdate);
			objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
			hook.memoizedState = newState;
			null === hook.baseQueue && (hook.baseState = newState);
			queue.lastRenderedState = newState;
		}
		return [newState, dispatch];
	}
	function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
		var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
		if (isHydrating$jscomp$0) {
			if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
			getServerSnapshot = getServerSnapshot();
		} else getServerSnapshot = getSnapshot();
		var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
		snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0);
		hook = hook.queue;
		updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [subscribe]);
		subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
		pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null);
		if (subscribe) {
			fiber.flags |= 2048;
			if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
			isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
		}
		return getServerSnapshot;
	}
	function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
		fiber.flags |= 16384;
		fiber = {
			getSnapshot,
			value: renderedSnapshot
		};
		getSnapshot = currentlyRenderingFiber.updateQueue;
		null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
	}
	function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
		inst.value = nextSnapshot;
		inst.getSnapshot = getSnapshot;
		checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
	}
	function subscribeToStore(fiber, inst, subscribe) {
		return subscribe(function() {
			checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
		});
	}
	function checkIfSnapshotChanged(inst) {
		var latestGetSnapshot = inst.getSnapshot;
		inst = inst.value;
		try {
			var nextValue = latestGetSnapshot();
			return !objectIs(inst, nextValue);
		} catch (error) {
			return !0;
		}
	}
	function forceStoreRerender(fiber) {
		var root = enqueueConcurrentRenderForLane(fiber, 2);
		null !== root && scheduleUpdateOnFiber(root, fiber, 2);
	}
	function mountStateImpl(initialState) {
		var hook = mountWorkInProgressHook();
		if ("function" === typeof initialState) {
			var initialStateInitializer = initialState;
			initialState = initialStateInitializer();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					initialStateInitializer();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
		}
		hook.memoizedState = hook.baseState = initialState;
		hook.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: basicStateReducer,
			lastRenderedState: initialState
		};
		return hook;
	}
	function updateOptimisticImpl(hook, current, passthrough, reducer) {
		hook.baseState = passthrough;
		return updateReducerImpl(hook, currentHook, "function" === typeof reducer ? reducer : basicStateReducer);
	}
	function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
		if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
		fiber = actionQueue.action;
		if (null !== fiber) {
			var actionNode = {
				payload,
				action: fiber,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(listener) {
					actionNode.listeners.push(listener);
				}
			};
			null !== ReactSharedInternals.T ? setPendingState(!0) : actionNode.isTransition = !1;
			setState(actionNode);
			setPendingState = actionQueue.pending;
			null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
		}
	}
	function runActionStateAction(actionQueue, node) {
		var action = node.action, payload = node.payload, prevState = actionQueue.state;
		if (node.isTransition) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				handleActionReturnValue(actionQueue, node, returnValue);
			} catch (error) {
				onActionError(actionQueue, node, error);
			} finally {
				null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		} else try {
			prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
		} catch (error$70) {
			onActionError(actionQueue, node, error$70);
		}
	}
	function handleActionReturnValue(actionQueue, node, returnValue) {
		null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(function(nextState) {
			onActionSuccess(actionQueue, node, nextState);
		}, function(error) {
			return onActionError(actionQueue, node, error);
		}) : onActionSuccess(actionQueue, node, returnValue);
	}
	function onActionSuccess(actionQueue, actionNode, nextState) {
		actionNode.status = "fulfilled";
		actionNode.value = nextState;
		notifyActionListeners(actionNode);
		actionQueue.state = nextState;
		actionNode = actionQueue.pending;
		null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
	}
	function onActionError(actionQueue, actionNode, error) {
		var last = actionQueue.pending;
		actionQueue.pending = null;
		if (null !== last) {
			last = last.next;
			do
				actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
			while (actionNode !== last);
		}
		actionQueue.action = null;
	}
	function notifyActionListeners(actionNode) {
		actionNode = actionNode.listeners;
		for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
	}
	function actionStateReducer(oldState, newState) {
		return newState;
	}
	function mountActionState(action, initialStateProp) {
		if (isHydrating) {
			var ssrFormState = workInProgressRoot.formState;
			if (null !== ssrFormState) {
				a: {
					var JSCompiler_inline_result = currentlyRenderingFiber;
					if (isHydrating) {
						if (nextHydratableInstance) {
							b: {
								var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
								for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType;) {
									if (!inRootOrSingleton) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
									JSCompiler_inline_result$jscomp$0 = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
									if (null === JSCompiler_inline_result$jscomp$0) {
										JSCompiler_inline_result$jscomp$0 = null;
										break b;
									}
								}
								inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
								JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
							}
							if (JSCompiler_inline_result$jscomp$0) {
								nextHydratableInstance = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
								JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
								break a;
							}
						}
						throwOnHydrationMismatch(JSCompiler_inline_result);
					}
					JSCompiler_inline_result = !1;
				}
				JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
			}
		}
		ssrFormState = mountWorkInProgressHook();
		ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
		JSCompiler_inline_result = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: actionStateReducer,
			lastRenderedState: initialStateProp
		};
		ssrFormState.queue = JSCompiler_inline_result;
		ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result);
		JSCompiler_inline_result.dispatch = ssrFormState;
		JSCompiler_inline_result = mountStateImpl(!1);
		inRootOrSingleton = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
		JSCompiler_inline_result = mountWorkInProgressHook();
		JSCompiler_inline_result$jscomp$0 = {
			state: initialStateProp,
			dispatch: null,
			action,
			pending: null
		};
		JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
		ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result$jscomp$0, inRootOrSingleton, ssrFormState);
		JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
		JSCompiler_inline_result.memoizedState = action;
		return [
			initialStateProp,
			ssrFormState,
			!1
		];
	}
	function updateActionState(action) {
		return updateActionStateImpl(updateWorkInProgressHook(), currentHook, action);
	}
	function updateActionStateImpl(stateHook, currentStateHook, action) {
		currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0];
		stateHook = updateReducer(basicStateReducer)[0];
		if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then) try {
			var state = useThenable(currentStateHook);
		} catch (x) {
			if (x === SuspenseException) throw SuspenseActionException;
			throw x;
		}
		else state = currentStateHook;
		currentStateHook = updateWorkInProgressHook();
		var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
		action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null));
		return [
			state,
			dispatch,
			stateHook
		];
	}
	function actionStateActionEffect(actionQueue, action) {
		actionQueue.action = action;
	}
	function rerenderActionState(action) {
		var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
		if (null !== currentStateHook) return updateActionStateImpl(stateHook, currentStateHook, action);
		updateWorkInProgressHook();
		stateHook = stateHook.memoizedState;
		currentStateHook = updateWorkInProgressHook();
		var dispatch = currentStateHook.queue.dispatch;
		currentStateHook.memoizedState = action;
		return [
			stateHook,
			dispatch,
			!1
		];
	}
	function pushSimpleEffect(tag, inst, create, deps) {
		tag = {
			tag,
			create,
			deps,
			inst,
			next: null
		};
		inst = currentlyRenderingFiber.updateQueue;
		null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
		create = inst.lastEffect;
		null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
		return tag;
	}
	function updateRef() {
		return updateWorkInProgressHook().memoizedState;
	}
	function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = mountWorkInProgressHook();
		currentlyRenderingFiber.flags |= fiberFlags;
		hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, void 0 === deps ? null : deps);
	}
	function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var inst = hook.memoizedState.inst;
		null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
	}
	function mountEffect(create, deps) {
		mountEffectImpl(8390656, 8, create, deps);
	}
	function updateEffect(create, deps) {
		updateEffectImpl(2048, 8, create, deps);
	}
	function useEffectEventImpl(payload) {
		currentlyRenderingFiber.flags |= 4;
		var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
		if (null === componentUpdateQueue) componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
		else {
			var events = componentUpdateQueue.events;
			null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
		}
	}
	function updateEvent(callback) {
		var ref = updateWorkInProgressHook().memoizedState;
		useEffectEventImpl({
			ref,
			nextImpl: callback
		});
		return function() {
			if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
			return ref.impl.apply(void 0, arguments);
		};
	}
	function updateInsertionEffect(create, deps) {
		return updateEffectImpl(4, 2, create, deps);
	}
	function updateLayoutEffect(create, deps) {
		return updateEffectImpl(4, 4, create, deps);
	}
	function imperativeHandleEffect(create, ref) {
		if ("function" === typeof ref) {
			create = create();
			var refCleanup = ref(create);
			return function() {
				"function" === typeof refCleanup ? refCleanup() : ref(null);
			};
		}
		if (null !== ref && void 0 !== ref) return create = create(), ref.current = create, function() {
			ref.current = null;
		};
	}
	function updateImperativeHandle(ref, create, deps) {
		deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
		updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
	}
	function mountDebugValue() {}
	function updateCallback(callback, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		hook.memoizedState = [callback, deps];
		return callback;
	}
	function updateMemo(nextCreate, deps) {
		var hook = updateWorkInProgressHook();
		deps = void 0 === deps ? null : deps;
		var prevState = hook.memoizedState;
		if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
		prevState = nextCreate();
		if (shouldDoubleInvokeUserFnsInHooksDEV) {
			setIsStrictModeForDevtools(!0);
			try {
				nextCreate();
			} finally {
				setIsStrictModeForDevtools(!1);
			}
		}
		hook.memoizedState = [prevState, deps];
		return prevState;
	}
	function mountDeferredValueImpl(hook, value, initialValue) {
		if (void 0 === initialValue || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return hook.memoizedState = value;
		hook.memoizedState = initialValue;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return initialValue;
	}
	function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
		if (objectIs(value, prevValue)) return value;
		if (null !== currentTreeHiddenStackCursor.current) return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
		if (0 === (renderLanes & 106) || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return didReceiveUpdate = !0, hook.memoizedState = value;
		hook = requestDeferredLane();
		currentlyRenderingFiber.lanes |= hook;
		workInProgressRootSkippedLanes |= hook;
		return prevValue;
	}
	function startTransition(fiber, queue, pendingState, finishedState, callback) {
		var previousPriority = ReactDOMSharedInternals.p;
		ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		dispatchOptimisticSetState(fiber, !1, queue, pendingState);
		try {
			var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) dispatchSetStateInternal(fiber, queue, chainThenableValue(returnValue, finishedState), requestUpdateLane(fiber));
			else dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
		} catch (error) {
			dispatchSetStateInternal(fiber, queue, {
				then: function() {},
				status: "rejected",
				reason: error
			}, requestUpdateLane());
		} finally {
			ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function noop() {}
	function startHostTransition(formFiber, pendingState, action, formData) {
		if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
		startTransition(formFiber, ensureFormComponentIsStateful(formFiber).queue, pendingState, sharedNotPendingObject, null === action ? noop : function() {
			requestFormReset$1(formFiber);
			return action(formData);
		});
	}
	function ensureFormComponentIsStateful(formFiber) {
		var existingStateHook = formFiber.memoizedState;
		if (null !== existingStateHook) return existingStateHook;
		existingStateHook = {
			memoizedState: sharedNotPendingObject,
			baseState: sharedNotPendingObject,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: sharedNotPendingObject
			},
			next: null
		};
		var initialResetState = {};
		existingStateHook.next = {
			memoizedState: initialResetState,
			baseState: initialResetState,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: initialResetState
			},
			next: null
		};
		formFiber.memoizedState = existingStateHook;
		formFiber = formFiber.alternate;
		null !== formFiber && (formFiber.memoizedState = existingStateHook);
		return existingStateHook;
	}
	function requestFormReset$1(formFiber) {
		var stateHook = ensureFormComponentIsStateful(formFiber);
		null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
		dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane());
	}
	function useHostTransitionStatus() {
		return readContext(HostTransitionContext);
	}
	function updateId() {
		return updateWorkInProgressHook().memoizedState;
	}
	function updateRefresh() {
		return updateWorkInProgressHook().memoizedState;
	}
	function refreshCache(fiber) {
		for (var provider = fiber.return; null !== provider;) {
			switch (provider.tag) {
				case 24:
				case 3:
					var lane = requestUpdateLane();
					fiber = createUpdate(lane);
					var root$73 = enqueueUpdate(provider, fiber, lane);
					null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
					provider = { cache: createCache() };
					fiber.payload = provider;
					return;
			}
			provider = provider.return;
		}
	}
	function dispatchReducerAction(fiber, queue, action) {
		var lane = requestUpdateLane();
		action = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
	}
	function dispatchSetState(fiber, queue, action) {
		dispatchSetStateInternal(fiber, queue, action, requestUpdateLane());
	}
	function dispatchSetStateInternal(fiber, queue, action, lane) {
		var update = {
			lane,
			revertLane: 0,
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
		else {
			var alternate = fiber.alternate;
			if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate)) try {
				var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
				update.hasEagerState = !0;
				update.eagerState = eagerState;
				if (objectIs(eagerState, currentState)) return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), !1;
			} catch (error) {}
			action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
			if (null !== action) return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
		}
		return !1;
	}
	function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
		action = {
			lane: 2,
			revertLane: requestTransitionLane(),
			gesture: null,
			action,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (isRenderPhaseUpdate(fiber)) {
			if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
		} else throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
	}
	function isRenderPhaseUpdate(fiber) {
		var alternate = fiber.alternate;
		return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
	}
	function enqueueRenderPhaseUpdate(queue, update) {
		didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
		var pending = queue.pending;
		null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
		queue.pending = update;
	}
	function entangleTransitionUpdate(root, queue, lane) {
		if (0 !== (lane & 4194048)) {
			var queueLanes = queue.lanes;
			queueLanes &= root.pendingLanes;
			lane |= queueLanes;
			queue.lanes = lane;
			markRootEntangled(root, lane);
		}
	}
	var ContextOnlyDispatcher = {
		readContext,
		use,
		useCallback: throwInvalidHookError,
		useContext: throwInvalidHookError,
		useEffect: throwInvalidHookError,
		useImperativeHandle: throwInvalidHookError,
		useLayoutEffect: throwInvalidHookError,
		useInsertionEffect: throwInvalidHookError,
		useMemo: throwInvalidHookError,
		useReducer: throwInvalidHookError,
		useRef: throwInvalidHookError,
		useState: throwInvalidHookError,
		useDebugValue: throwInvalidHookError,
		useDeferredValue: throwInvalidHookError,
		useTransition: throwInvalidHookError,
		useSyncExternalStore: throwInvalidHookError,
		useId: throwInvalidHookError,
		useHostTransitionStatus: throwInvalidHookError,
		useFormState: throwInvalidHookError,
		useActionState: throwInvalidHookError,
		useOptimistic: throwInvalidHookError,
		useMemoCache: throwInvalidHookError,
		useCacheRefresh: throwInvalidHookError,
		useEffectEvent: throwInvalidHookError
	};
	var HooksDispatcherOnMount = {
		readContext,
		use,
		useCallback: function(callback, deps) {
			mountWorkInProgressHook().memoizedState = [callback, void 0 === deps ? null : deps];
			return callback;
		},
		useContext: readContext,
		useEffect: mountEffect,
		useImperativeHandle: function(ref, create, deps) {
			deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
			mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
		},
		useLayoutEffect: function(create, deps) {
			return mountEffectImpl(4194308, 4, create, deps);
		},
		useInsertionEffect: function(create, deps) {
			mountEffectImpl(4, 2, create, deps);
		},
		useMemo: function(nextCreate, deps) {
			var hook = mountWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var nextValue = nextCreate();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					nextCreate();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
			hook.memoizedState = [nextValue, deps];
			return nextValue;
		},
		useReducer: function(reducer, initialArg, init) {
			var hook = mountWorkInProgressHook();
			if (void 0 !== init) {
				var initialState = init(initialArg);
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						init(initialArg);
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
			} else initialState = initialArg;
			hook.memoizedState = hook.baseState = initialState;
			reducer = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: reducer,
				lastRenderedState: initialState
			};
			hook.queue = reducer;
			reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer);
			return [hook.memoizedState, reducer];
		},
		useRef: function(initialValue) {
			var hook = mountWorkInProgressHook();
			initialValue = { current: initialValue };
			return hook.memoizedState = initialValue;
		},
		useState: function(initialState) {
			initialState = mountStateImpl(initialState);
			var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
			queue.dispatch = dispatch;
			return [initialState.memoizedState, dispatch];
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return mountDeferredValueImpl(mountWorkInProgressHook(), value, initialValue);
		},
		useTransition: function() {
			var stateHook = mountStateImpl(!1);
			stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1);
			mountWorkInProgressHook().memoizedState = stateHook;
			return [!1, stateHook];
		},
		useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
			var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
			if (isHydrating) {
				if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
				getServerSnapshot = getServerSnapshot();
			} else {
				getServerSnapshot = getSnapshot();
				if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
				0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
			}
			hook.memoizedState = getServerSnapshot;
			var inst = {
				value: getServerSnapshot,
				getSnapshot
			};
			hook.queue = inst;
			mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [subscribe]);
			fiber.flags |= 2048;
			pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null);
			return getServerSnapshot;
		},
		useId: function() {
			var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
			if (isHydrating) {
				var JSCompiler_inline_result = treeContextOverflow;
				var idWithLeadingBit = treeContextId;
				JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
				identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
				JSCompiler_inline_result = localIdCounter++;
				0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
				identifierPrefix += "_";
			} else JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
			return hook.memoizedState = identifierPrefix;
		},
		useHostTransitionStatus,
		useFormState: mountActionState,
		useActionState: mountActionState,
		useOptimistic: function(passthrough) {
			var hook = mountWorkInProgressHook();
			hook.memoizedState = hook.baseState = passthrough;
			var queue = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			hook.queue = queue;
			hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue);
			queue.dispatch = hook;
			return [passthrough, hook];
		},
		useMemoCache,
		useCacheRefresh: function() {
			return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
		},
		useEffectEvent: function(callback) {
			var hook = mountWorkInProgressHook(), ref = { impl: callback };
			hook.memoizedState = ref;
			return function() {
				if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
				return ref.impl.apply(void 0, arguments);
			};
		}
	};
	var HooksDispatcherOnUpdate = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: updateReducer,
		useRef: updateRef,
		useState: function() {
			return updateReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			return updateDeferredValueImpl(updateWorkInProgressHook(), currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: updateActionState,
		useActionState: updateActionState,
		useOptimistic: function(passthrough, reducer) {
			return updateOptimisticImpl(updateWorkInProgressHook(), currentHook, passthrough, reducer);
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	var HooksDispatcherOnRerender = {
		readContext,
		use,
		useCallback: updateCallback,
		useContext: readContext,
		useEffect: updateEffect,
		useImperativeHandle: updateImperativeHandle,
		useInsertionEffect: updateInsertionEffect,
		useLayoutEffect: updateLayoutEffect,
		useMemo: updateMemo,
		useReducer: rerenderReducer,
		useRef: updateRef,
		useState: function() {
			return rerenderReducer(basicStateReducer);
		},
		useDebugValue: mountDebugValue,
		useDeferredValue: function(value, initialValue) {
			var hook = updateWorkInProgressHook();
			return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
		},
		useTransition: function() {
			var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
			return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
		},
		useSyncExternalStore: updateSyncExternalStore,
		useId: updateId,
		useHostTransitionStatus,
		useFormState: rerenderActionState,
		useActionState: rerenderActionState,
		useOptimistic: function(passthrough, reducer) {
			var hook = updateWorkInProgressHook();
			if (null !== currentHook) return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
			hook.baseState = passthrough;
			return [passthrough, hook.queue.dispatch];
		},
		useMemoCache,
		useCacheRefresh: updateRefresh,
		useEffectEvent: updateEvent
	};
	function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
		ctor = workInProgress.memoizedState;
		getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
		getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
		workInProgress.memoizedState = getDerivedStateFromProps;
		0 === workInProgress.lanes && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
	}
	var classComponentUpdater = {
		enqueueSetState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueReplaceState: function(inst, payload, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 1;
			update.payload = payload;
			void 0 !== callback && null !== callback && (update.callback = callback);
			payload = enqueueUpdate(inst, update, lane);
			null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
		},
		enqueueForceUpdate: function(inst, callback) {
			inst = inst._reactInternals;
			var lane = requestUpdateLane(), update = createUpdate(lane);
			update.tag = 2;
			void 0 !== callback && null !== callback && (update.callback = callback);
			callback = enqueueUpdate(inst, update, lane);
			null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
		}
	};
	function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
		workInProgress = workInProgress.stateNode;
		return "function" === typeof workInProgress.shouldComponentUpdate ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
	}
	function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
		workInProgress = instance.state;
		"function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
		"function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
		instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
	}
	function resolveClassComponentProps(Component, baseProps) {
		var newProps = baseProps;
		if ("ref" in baseProps) {
			newProps = {};
			for (var propName in baseProps) "ref" !== propName && (newProps[propName] = baseProps[propName]);
		}
		if (Component = Component.defaultProps) {
			newProps === baseProps && (newProps = assign({}, newProps));
			for (var propName$77 in Component) void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
		}
		return newProps;
	}
	function defaultOnUncaughtError(error) {
		reportGlobalError(error);
	}
	function defaultOnCaughtError(error) {
		console.error(error);
	}
	function defaultOnRecoverableError(error) {
		reportGlobalError(error);
	}
	function logUncaughtError(root, errorInfo) {
		try {
			(0, root.onUncaughtError)(errorInfo.value, { componentStack: errorInfo.stack });
		} catch (e$78) {
			setTimeout(function() {
				throw e$78;
			});
		}
	}
	function logCaughtError(root, boundary, errorInfo) {
		try {
			(0, root.onCaughtError)(errorInfo.value, {
				componentStack: errorInfo.stack,
				errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
			});
		} catch (e$79) {
			setTimeout(function() {
				throw e$79;
			});
		}
	}
	function createRootErrorUpdate(root, errorInfo, lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		lane.payload = { element: null };
		lane.callback = function() {
			logUncaughtError(root, errorInfo);
		};
		return lane;
	}
	function createClassErrorUpdate(lane) {
		lane = createUpdate(lane);
		lane.tag = 3;
		return lane;
	}
	function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
		var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
		if ("function" === typeof getDerivedStateFromError) {
			var error = errorInfo.value;
			update.payload = function() {
				return getDerivedStateFromError(error);
			};
			update.callback = function() {
				logCaughtError(root, fiber, errorInfo);
			};
		}
		var inst = fiber.stateNode;
		null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
			logCaughtError(root, fiber, errorInfo);
			"function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
			var stack = errorInfo.stack;
			this.componentDidCatch(errorInfo.value, { componentStack: null !== stack ? stack : "" });
		});
	}
	function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
		sourceFiber.flags |= 32768;
		if (null !== value && "object" === typeof value && "function" === typeof value.then) {
			returnFiber = sourceFiber.alternate;
			null !== returnFiber && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0);
			sourceFiber = suspenseHandlerStackCursor.current;
			if (null !== sourceFiber) {
				switch (sourceFiber.tag) {
					case 31:
					case 13:
					case 19: return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
					case 22: return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([value])
					}, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
				}
				throw Error(formatProdErrorMessage(435, sourceFiber.tag));
			}
			attachPingListener(root, value, rootRenderLanes);
			renderDidSuspendDelayIfPossible();
			return !1;
		}
		if (isHydrating) return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), { cause: value }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), !1;
		var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
		wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
		null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
		4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
		if (null === returnFiber) return !0;
		value = createCapturedValueAtFiber(value, sourceFiber);
		sourceFiber = returnFiber;
		do {
			switch (sourceFiber.tag) {
				case 3: return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
				case 1:
					returnFiber = sourceFiber.type;
					wrapperError = sourceFiber.stateNode;
					if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))) return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
					break;
				case 22: if (null !== sourceFiber.memoizedState) return sourceFiber.flags |= 65536, !1;
			}
			sourceFiber = sourceFiber.return;
		} while (null !== sourceFiber);
		return !1;
	}
	var SelectiveHydrationException = Error(formatProdErrorMessage(461));
	var didReceiveUpdate = !1;
	function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
		workInProgress.child = null === current ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
	}
	function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
		Component = Component.render;
		var ref = workInProgress.ref;
		if ("ref" in nextProps) {
			var propsWithoutRef = {};
			for (var key in nextProps) "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
		} else propsWithoutRef = nextProps;
		prepareToReadContext(workInProgress);
		nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes);
		key = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && key && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null === current) {
			var type = Component.type;
			if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare) return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
			current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes);
			current.ref = workInProgress.ref;
			current.return = workInProgress;
			return workInProgress.child = current;
		}
		type = current.child;
		if (!checkScheduledUpdateOrContext(current, renderLanes)) {
			var prevProps = type.memoizedProps;
			Component = Component.compare;
			Component = null !== Component ? Component : shallowEqual;
			if (Component(prevProps, nextProps) && current.ref === workInProgress.ref) return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		workInProgress.flags |= 1;
		current = createWorkInProgress(type, nextProps);
		current.ref = workInProgress.ref;
		current.return = workInProgress;
		return workInProgress.child = current;
	}
	function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
		if (null !== current) {
			var prevProps = current.memoizedProps;
			if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref) if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes)) 0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
			else return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
	}
	function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
		var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
		null === current && null === workInProgress.stateNode && (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		if ("hidden" === nextProps.mode) {
			if (0 !== (workInProgress.flags & 128)) {
				prevState = null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
				if (null !== current) {
					nextProps = workInProgress.child = current.child;
					for (nextChildren = 0; null !== nextProps;) nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
					nextProps = nextChildren & ~prevState;
				} else nextProps = 0, workInProgress.child = null;
				return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
			}
			if (0 !== (renderLanes & 536870912)) workInProgress.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, null !== current && pushTransition(workInProgress, null !== prevState ? prevState.cachePool : null), null !== prevState ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
			else return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, null !== prevState ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
		} else null !== prevState ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (null !== current && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	function bailoutOffscreenComponent(current, workInProgress) {
		null !== current && 22 === current.tag || null !== workInProgress.stateNode || (workInProgress.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		});
		return workInProgress.sibling;
	}
	function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
		var JSCompiler_inline_result = peekCacheFromPool();
		JSCompiler_inline_result = null === JSCompiler_inline_result ? null : {
			parent: CacheContext._currentValue,
			pool: JSCompiler_inline_result
		};
		workInProgress.memoizedState = {
			baseLanes: nextBaseLanes,
			cachePool: JSCompiler_inline_result
		};
		null !== current && pushTransition(workInProgress, null);
		reuseHiddenContextOnStack();
		pushOffscreenSuspenseHandler(workInProgress);
		null !== current && propagateParentContextChanges(current, workInProgress, renderLanes, !0);
		workInProgress.childLanes = remainingChildLanes;
		return null;
	}
	function mountActivityChildren(workInProgress, nextProps) {
		nextProps = mountWorkInProgressOffscreenFiber({
			mode: nextProps.mode,
			children: nextProps.children
		}, workInProgress.mode);
		nextProps.ref = workInProgress.ref;
		workInProgress.child = nextProps;
		nextProps.return = workInProgress;
		return nextProps;
	}
	function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
		current.flags |= 2;
		popSuspenseHandler(workInProgress);
		workInProgress.memoizedState = null;
		return current;
	}
	function updateActivityComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, didSuspend = 0 !== (workInProgress.flags & 128);
		workInProgress.flags &= -129;
		if (null === current) {
			if (isHydrating) {
				if ("hidden" === nextProps.mode) return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, bailoutOffscreenComponent(null, current);
				pushDehydratedActivitySuspenseHandler(workInProgress);
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				workInProgress.lanes = 536870912;
				return null;
			}
			return mountActivityChildren(workInProgress, nextProps);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated = prevState.dehydrated;
			pushDehydratedActivitySuspenseHandler(workInProgress);
			if (didSuspend) if (workInProgress.flags & 256) workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			else if (null !== workInProgress.memoizedState) workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
			else throw Error(formatProdErrorMessage(558));
			else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = 0 !== (renderLanes & current.childLanes), didReceiveUpdate || didSuspend) {
				if (null === currentTreeHiddenStackCursor.current) {
					nextProps = workInProgressRoot;
					if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), 0 !== dehydrated && dehydrated !== prevState.retryLane)) throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
					renderDidSuspendDelayIfPossible();
				}
				workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
			} else current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, null !== current && restoreSuspendedTreeContext(workInProgress, current), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 0x8001000;
			return workInProgress;
		}
		current = createWorkInProgress(current.child, {
			mode: nextProps.mode,
			children: nextProps.children
		});
		current.ref = workInProgress.ref;
		workInProgress.child = current;
		current.return = workInProgress;
		return current;
	}
	function markRef(current, workInProgress) {
		var ref = workInProgress.ref;
		if (null === ref) null !== current && null !== current.ref && (workInProgress.flags |= 4194816);
		else {
			if ("function" !== typeof ref && "object" !== typeof ref) throw Error(formatProdErrorMessage(284));
			if (null === current || current.ref !== ref) workInProgress.flags |= 4194816;
		}
	}
	function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes);
		nextProps = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, Component, renderLanes);
		return workInProgress.child;
	}
	function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
		prepareToReadContext(workInProgress);
		workInProgress.updateQueue = null;
		nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg);
		finishRenderingHooks(current);
		Component = checkDidRenderIdHook();
		if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		isHydrating && Component && pushMaterializedTreeId(workInProgress);
		workInProgress.flags |= 1;
		reconcileChildren(current, workInProgress, nextProps, renderLanes);
		return workInProgress.child;
	}
	function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
		prepareToReadContext(workInProgress);
		if (null === workInProgress.stateNode) {
			var context = emptyContextObject, contextType = Component.contextType;
			"object" === typeof contextType && null !== contextType && (context = readContext(contextType));
			context = new Component(nextProps, context);
			workInProgress.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
			context.updater = classComponentUpdater;
			workInProgress.stateNode = context;
			context._reactInternals = workInProgress;
			context = workInProgress.stateNode;
			context.props = nextProps;
			context.state = workInProgress.memoizedState;
			context.refs = {};
			initializeUpdateQueue(workInProgress);
			contextType = Component.contextType;
			context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
			context.state = workInProgress.memoizedState;
			contextType = Component.getDerivedStateFromProps;
			"function" === typeof contextType && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState);
			"function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState);
			"function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308);
			nextProps = !0;
		} else if (null === current) {
			context = workInProgress.stateNode;
			var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
			context.props = oldProps;
			var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
			contextType = emptyContextObject;
			"object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
			var getDerivedStateFromProps = Component.getDerivedStateFromProps;
			contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
			unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
			contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType);
			hasForceUpdate = !1;
			var oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			oldContext = workInProgress.memoizedState;
			unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), nextProps = !1);
		} else {
			context = workInProgress.stateNode;
			cloneUpdateQueue(current, workInProgress);
			contextType = workInProgress.memoizedProps;
			contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
			context.props = contextType$jscomp$0;
			getDerivedStateFromProps = workInProgress.pendingProps;
			oldState = context.context;
			oldContext = Component.contextType;
			oldProps = emptyContextObject;
			"object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
			unresolvedOldProps = Component.getDerivedStateFromProps;
			(oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps);
			hasForceUpdate = !1;
			oldState = workInProgress.memoizedState;
			context.state = oldState;
			processUpdateQueue(workInProgress, nextProps, context, renderLanes);
			suspendIfUpdateReadFromEntangledAsyncAction();
			var newState = workInProgress.memoizedState;
			contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), "function" === typeof context.componentDidUpdate && (workInProgress.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
		}
		context = nextProps;
		markRef(current, workInProgress);
		nextProps = 0 !== (workInProgress.flags & 128);
		context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress.flags |= 1, null !== current && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		return current;
	}
	function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
		resetHydrationState();
		workInProgress.flags |= 256;
		reconcileChildren(current, workInProgress, nextChildren, renderLanes);
		return workInProgress.child;
	}
	var SUSPENDED_MARKER = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function mountSuspenseOffscreenState(renderLanes) {
		return {
			baseLanes: renderLanes,
			cachePool: getSuspendedCache()
		};
	}
	function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
		current = null !== current ? current.childLanes & ~renderLanes : 0;
		primaryTreeDidDefer && (current |= workInProgressDeferredLane);
		return current;
	}
	function updateSuspenseComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = 0 !== (workInProgress.flags & 128), JSCompiler_temp;
		(JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? !1 : 0 !== (suspenseStackCursor.current & 2));
		JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129);
		JSCompiler_temp = 0 !== (workInProgress.flags & 32);
		workInProgress.flags &= -33;
		if (null === current) {
			if (isHydrating) {
				showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack();
				(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress.memoizedState = {
					dehydrated: current,
					treeContext: null !== treeContextProvider ? {
						id: treeContextId,
						overflow: treeContextOverflow
					} : null,
					retryLane: 536870912,
					hydrationErrors: null
				}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
				if (null === current) throw throwOnHydrationMismatch(workInProgress);
				isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912;
				return null;
			}
			didSuspend = nextProps.children;
			nextProps = nextProps.fallback;
			if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({
				mode: "hidden",
				children: didSuspend
			}, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
			pushPrimaryTreeSuspenseHandler(workInProgress);
			return mountSuspensePrimaryChildren(workInProgress, didSuspend);
		}
		var prevState = current.memoizedState;
		if (null !== prevState) {
			var dehydrated$96 = prevState.dehydrated;
			if (null !== dehydrated$96) return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$96, prevState, renderLanes);
		}
		if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
			mode: "hidden",
			children: nextProps.children
		}), nextProps.subtreeFlags = prevState.subtreeFlags & 0x47f00000, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? {
			parent: prevState,
			pool: prevState
		} : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
			baseLanes: showFallback.baseLanes | renderLanes,
			cachePool: didSuspend
		}), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
		pushPrimaryTreeSuspenseHandler(workInProgress);
		renderLanes = current.child;
		current = renderLanes.sibling;
		renderLanes = createWorkInProgress(renderLanes, {
			mode: "visible",
			children: nextProps.children
		});
		renderLanes.return = workInProgress;
		renderLanes.sibling = null;
		null !== current && (JSCompiler_temp = workInProgress.deletions, null === JSCompiler_temp ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current));
		workInProgress.child = renderLanes;
		workInProgress.memoizedState = null;
		return renderLanes;
	}
	function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
		primaryChildren = mountWorkInProgressOffscreenFiber({
			mode: "visible",
			children: primaryChildren
		}, workInProgress.mode);
		primaryChildren.return = workInProgress;
		return workInProgress.child = primaryChildren;
	}
	function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
		offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
		offscreenProps.lanes = 0;
		return offscreenProps;
	}
	function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
		reconcileChildFibers(workInProgress, current.child, null, renderLanes);
		current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children);
		current.flags |= 2;
		workInProgress.memoizedState = null;
		return current;
	}
	function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
		if (didSuspend) {
			if (workInProgress.flags & 256) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			if (null !== workInProgress.memoizedState) return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
			reuseSuspenseHandlerOnStack();
			suspenseInstance = nextProps.fallback;
			suspenseState = workInProgress.mode;
			nextProps = mountWorkInProgressOffscreenFiber({
				mode: "visible",
				children: nextProps.children
			}, suspenseState);
			suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null);
			suspenseInstance.flags |= 2;
			nextProps.return = workInProgress;
			suspenseInstance.return = workInProgress;
			nextProps.sibling = suspenseInstance;
			workInProgress.child = nextProps;
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			nextProps = workInProgress.child;
			nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
			nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes);
			workInProgress.memoizedState = SUSPENDED_MARKER;
			return bailoutOffscreenComponent(null, nextProps);
		}
		pushPrimaryTreeSuspenseHandler(workInProgress);
		if (isSuspenseInstanceFallback(suspenseInstance)) {
			didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
			if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
			didPrimaryChildrenDefer = digest;
			"" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({
				value: nextProps,
				source: null,
				stack: null
			}));
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1);
		didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
		if (didReceiveUpdate || didPrimaryChildrenDefer) {
			if (null !== currentTreeHiddenStackCursor.current) return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			didPrimaryChildrenDefer = workInProgressRoot;
			if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), 0 !== nextProps && nextProps !== suspenseState.retryLane)) throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
			isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
			return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
		}
		if (isSuspenseInstancePending(suspenseInstance)) return workInProgress.flags |= 192, workInProgress.child = current.child, null;
		current = suspenseState.treeContext;
		nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
		hydrationParentFiber = workInProgress;
		isHydrating = !0;
		hydrationErrors = null;
		rootOrSingletonContext = !1;
		null !== current && restoreSuspendedTreeContext(workInProgress, current);
		workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children);
		workInProgress.flags |= 0x8001000;
		return workInProgress;
	}
	function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
		fiber.lanes |= renderLanes;
		var alternate = fiber.alternate;
		null !== alternate && (alternate.lanes |= renderLanes);
		scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
	}
	function findLastContentRow(firstChild) {
		for (var lastContentRow = null; null !== firstChild;) {
			var currentRow = firstChild.alternate;
			null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
			firstChild = firstChild.sibling;
		}
		return lastContentRow;
	}
	function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
		var renderState = workInProgress.memoizedState;
		null === renderState ? workInProgress.memoizedState = {
			isBackwards,
			rendering: null,
			renderingStartTime: 0,
			last: lastContentRow,
			tail,
			tailMode,
			treeForkCount
		} : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
	}
	function reverseChildren(fiber) {
		var row = fiber.child;
		for (fiber.child = null; null !== row;) {
			var nextRow = row.sibling;
			row.sibling = fiber.child;
			fiber.child = row;
			row = nextRow;
		}
	}
	function updateSuspenseListComponent(current, workInProgress, renderLanes) {
		var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
		nextProps = nextProps.children;
		var suspenseContext = suspenseStackCursor.current;
		if (workInProgress.flags & 128) return pushSuspenseListContext(workInProgress, suspenseContext), null;
		var shouldForceFallback = 0 !== (suspenseContext & 2);
		shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1;
		pushSuspenseListContext(workInProgress, suspenseContext);
		"backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes);
		nextProps = isHydrating ? treeForkCount : 0;
		if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128)) a: for (current = workInProgress.child; null !== current;) {
			if (13 === current.tag) null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (19 === current.tag) scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
			else if (null !== current.child) {
				current.child.return = current;
				current = current.child;
				continue;
			}
			if (current === workInProgress) break a;
			for (; null === current.sibling;) {
				if (null === current.return || current.return === workInProgress) break a;
				current = current.return;
			}
			current.sibling.return = current.return;
			current = current.sibling;
		}
		switch (revealOrder) {
			case "backwards":
				renderLanes = findLastContentRow(workInProgress.child);
				null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress));
				initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
				break;
			case "unstable_legacy-backwards":
				renderLanes = null;
				revealOrder = workInProgress.child;
				for (workInProgress.child = null; null !== revealOrder;) {
					current = revealOrder.alternate;
					if (null !== current && null === findFirstSuspended(current)) {
						workInProgress.child = revealOrder;
						break;
					}
					current = revealOrder.sibling;
					revealOrder.sibling = renderLanes;
					renderLanes = revealOrder;
					revealOrder = current;
				}
				initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
				break;
			case "together":
				initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
				break;
			case "independent":
				workInProgress.memoizedState = null;
				break;
			default: renderLanes = findLastContentRow(workInProgress.child), null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
		}
		return workInProgress.child;
	}
	function updateContextProvider(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		pushProvider(workInProgress, workInProgress.type, newProps.value);
		reconcileChildren(current, workInProgress, newProps.children, renderLanes);
		return workInProgress.child;
	}
	function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
		null !== current && (workInProgress.dependencies = current.dependencies);
		workInProgressRootSkippedLanes |= workInProgress.lanes;
		if (0 === (renderLanes & workInProgress.childLanes)) if (null !== current) {
			if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), 0 === (renderLanes & workInProgress.childLanes)) return null;
		} else return null;
		if (null !== current && workInProgress.child !== current.child) throw Error(formatProdErrorMessage(153));
		if (null !== workInProgress.child) {
			current = workInProgress.child;
			renderLanes = createWorkInProgress(current, current.pendingProps);
			workInProgress.child = renderLanes;
			for (renderLanes.return = workInProgress; null !== current.sibling;) current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
			renderLanes.sibling = null;
		}
		return workInProgress.child;
	}
	function checkScheduledUpdateOrContext(current, renderLanes) {
		if (0 !== (current.lanes & renderLanes)) return !0;
		current = current.dependencies;
		return null !== current && checkIfContextChanged(current) ? !0 : !1;
	}
	function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
		switch (workInProgress.tag) {
			case 3:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
				resetHydrationState();
				break;
			case 27:
			case 5:
				pushHostContext(workInProgress);
				break;
			case 4:
				pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
				break;
			case 10:
				pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
				break;
			case 31:
				if (null !== workInProgress.memoizedState) return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
				break;
			case 13:
				var state$108 = workInProgress.memoizedState;
				if (null !== state$108) {
					if (null !== state$108.dehydrated) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
					state$108 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
					var primaryChildLanes = workInProgress.child.childLanes;
					if (state$108 || 0 !== (renderLanes & primaryChildLanes)) return updateSuspenseComponent(current, workInProgress, renderLanes);
					pushPrimaryTreeSuspenseHandler(workInProgress);
					current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
					return null !== current ? current.sibling : null;
				}
				pushPrimaryTreeSuspenseHandler(workInProgress);
				break;
			case 19:
				if (workInProgress.flags & 128) return updateSuspenseListComponent(current, workInProgress, renderLanes);
				primaryChildLanes = 0 !== (current.flags & 128);
				state$108 = 0 !== (renderLanes & workInProgress.childLanes);
				state$108 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$108 = 0 !== (renderLanes & workInProgress.childLanes));
				if (primaryChildLanes) {
					if (state$108) return updateSuspenseListComponent(current, workInProgress, renderLanes);
					workInProgress.flags |= 128;
				}
				primaryChildLanes = workInProgress.memoizedState;
				null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
				pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
				if (state$108) break;
				else return null;
			case 22: return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
		}
		return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
	}
	function beginWork(current, workInProgress, renderLanes) {
		if (null !== current) if (current.memoizedProps !== workInProgress.pendingProps) didReceiveUpdate = !0;
		else {
			if (!checkScheduledUpdateOrContext(current, renderLanes) && 0 === (workInProgress.flags & 128)) return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
			didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
		}
		else didReceiveUpdate = !1, isHydrating && 0 !== (workInProgress.flags & 1048576) && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
		workInProgress.lanes = 0;
		switch (workInProgress.tag) {
			case 16:
				a: {
					var props = workInProgress.pendingProps;
					current = resolveLazy(workInProgress.elementType);
					workInProgress.type = current;
					if ("function" === typeof current) shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
					else {
						if (void 0 !== current && null !== current) {
							var $$typeof = current.$$typeof;
							if ($$typeof === REACT_FORWARD_REF_TYPE) {
								workInProgress.tag = 11;
								workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_MEMO_TYPE) {
								workInProgress.tag = 14;
								workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
								break a;
							} else if ($$typeof === REACT_CONTEXT_TYPE) {
								workInProgress.tag = 10;
								workInProgress.type = current;
								workInProgress = updateContextProvider(null, workInProgress, renderLanes);
								break a;
							}
						}
						workInProgress = getComponentNameFromType(current) || current;
						throw Error(formatProdErrorMessage(306, workInProgress, ""));
					}
				}
				return workInProgress;
			case 0: return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 1: return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
			case 3:
				a: {
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					if (null === current) throw Error(formatProdErrorMessage(387));
					props = workInProgress.pendingProps;
					var prevState = workInProgress.memoizedState;
					$$typeof = prevState.element;
					cloneUpdateQueue(current, workInProgress);
					processUpdateQueue(workInProgress, props, null, renderLanes);
					var nextState = workInProgress.memoizedState;
					props = nextState.cache;
					pushProvider(workInProgress, CacheContext, props);
					props !== prevState.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0);
					suspendIfUpdateReadFromEntangledAsyncAction();
					props = nextState.element;
					if (prevState.isDehydrated) if (prevState = {
						element: props,
						isDehydrated: !1,
						cache: nextState.cache
					}, workInProgress.updateQueue.baseState = prevState, workInProgress.memoizedState = prevState, workInProgress.flags & 256) {
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else if (props !== $$typeof) {
						$$typeof = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress);
						queueHydrationError($$typeof);
						workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
						break a;
					} else {
						current = workInProgress.stateNode.containerInfo;
						switch (current.nodeType) {
							case 9:
								current = current.body;
								break;
							default: current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
						}
						nextHydratableInstance = getNextHydratable(current.firstChild);
						hydrationParentFiber = workInProgress;
						isHydrating = !0;
						hydrationErrors = null;
						rootOrSingletonContext = !0;
						renderLanes = mountChildFibers(workInProgress, null, props, renderLanes);
						for (workInProgress.child = renderLanes; renderLanes;) renderLanes.flags = renderLanes.flags & -3 | 0x8001000, renderLanes = renderLanes.sibling;
					}
					else {
						resetHydrationState();
						if (props === $$typeof) {
							workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
							break a;
						}
						reconcileChildren(current, workInProgress, props, renderLanes);
					}
					workInProgress = workInProgress.child;
				}
				return workInProgress;
			case 26: return markRef(current, workInProgress), null === current ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
			case 27: return pushHostContext(workInProgress), null === current && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), null === current && (workInProgress.flags |= 4194304), workInProgress.child;
			case 5:
				if (null === current && isHydrating) {
					if ($$typeof = props = nextHydratableInstance) props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), null !== props ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
					$$typeof || throwOnHydrationMismatch(workInProgress);
				}
				pushHostContext(workInProgress);
				$$typeof = workInProgress.type;
				prevState = workInProgress.pendingProps;
				nextState = null !== current ? current.memoizedProps : null;
				props = prevState.children;
				shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32);
				null !== workInProgress.memoizedState && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), HostTransitionContext._currentValue = $$typeof);
				markRef(current, workInProgress);
				reconcileChildren(current, workInProgress, props, renderLanes);
				return workInProgress.child;
			case 6:
				if (null === current && isHydrating) {
					if (current = renderLanes = nextHydratableInstance) renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), null !== renderLanes ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
					current || throwOnHydrationMismatch(workInProgress);
				}
				return null;
			case 13: return updateSuspenseComponent(current, workInProgress, renderLanes);
			case 4: return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, null === current ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 11: return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 7: return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 8: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 12: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 10: return updateContextProvider(current, workInProgress, renderLanes);
			case 9: return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
			case 14: return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 15: return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
			case 19: return updateSuspenseListComponent(current, workInProgress, renderLanes);
			case 31: return updateActivityComponent(current, workInProgress, renderLanes);
			case 22: return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
			case 24: return prepareToReadContext(workInProgress), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = prevState), workInProgress.memoizedState = {
				parent: props,
				cache: $$typeof
			}, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes) && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = {
				parent: props,
				cache: props
			}, workInProgress.memoizedState = $$typeof, 0 === workInProgress.lanes && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
			case 30: return null === workInProgress.stateNode && (workInProgress.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), props = workInProgress.pendingProps, null != props.name && "auto" !== props.name ? workInProgress.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), null !== current && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
			case 29: throw workInProgress.pendingProps;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function markUpdate(workInProgress) {
		workInProgress.flags |= 4;
	}
	function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
		var JSCompiler_temp;
		if (JSCompiler_temp = 0 !== (workInProgress.mode & 32)) JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
		if (JSCompiler_temp) {
			if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes) if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
			else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
			else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
		} else workInProgress.flags &= -16777217;
	}
	function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
		if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4)) workInProgress.flags &= -16777217;
		else if (workInProgress.flags |= 16777216, !preloadResource(resource)) if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
		else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
	}
	function scheduleRetryEffect(workInProgress, retryQueue) {
		null !== retryQueue && (workInProgress.flags |= 4);
		workInProgress.flags & 16384 && (retryQueue = 22 !== workInProgress.tag ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
	}
	function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
		if (!isHydrating) switch (renderState.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode;) null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
				null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
				break;
			default:
				hasRenderedATailFallback = renderState.tail;
				for (tailNode = null; null !== hasRenderedATailFallback;) null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
				null === tailNode ? renderState.tail = null : tailNode.sibling = null;
		}
	}
	function bubbleProperties(completedWork) {
		var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
		if (didBailout) for (var child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 0x47f00000, subtreeFlags |= child$113.flags & 0x47f00000, child$113.return = completedWork, child$113 = child$113.sibling;
		else for (child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
		completedWork.subtreeFlags |= subtreeFlags;
		completedWork.childLanes = newChildLanes;
		return didBailout;
	}
	function completeWork(current, workInProgress, renderLanes) {
		var newProps = workInProgress.pendingProps;
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14: return bubbleProperties(workInProgress), null;
			case 1: return bubbleProperties(workInProgress), null;
			case 3:
				renderLanes = workInProgress.stateNode;
				newProps = null;
				null !== current && (newProps = current.memoizedState.cache);
				workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048);
				popProvider(CacheContext);
				popHostContainer();
				renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null);
				if (null === current || null === current.child) popHydrationState(workInProgress) ? markUpdate(workInProgress) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress.flags & 256) || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
				bubbleProperties(workInProgress);
				return null;
			case 26:
				var type = workInProgress.type, nextResource = workInProgress.memoizedState;
				null === current ? (markUpdate(workInProgress), null !== nextResource ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, current, newProps, renderLanes));
				return null;
			case 27:
				popHostContext(workInProgress);
				renderLanes = rootInstanceStackCursor.current;
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					current = contextStackCursor.current;
					popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes), workInProgress.stateNode = current, markUpdate(workInProgress));
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				return null;
			case 5:
				popHostContext(workInProgress);
				type = workInProgress.type;
				if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if (!newProps) {
						if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						bubbleProperties(workInProgress);
						workInProgress.subtreeFlags &= -33554433;
						return null;
					}
					nextResource = contextStackCursor.current;
					if (popHydrationState(workInProgress)) prepareToHydrateHostInstance(workInProgress, nextResource);
					else {
						var ownerDocument = getOwnerDocumentFromRootContainer(rootInstanceStackCursor.current);
						switch (nextResource) {
							case 1:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
								break;
							case 2:
								nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
								break;
							default: switch (type) {
								case "svg":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
									break;
								case "math":
									nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
									break;
								case "script":
									nextResource = ownerDocument.createElement("div");
									nextResource.innerHTML = "<script><\/script>";
									nextResource = nextResource.removeChild(nextResource.firstChild);
									break;
								case "select":
									nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", { is: newProps.is }) : ownerDocument.createElement("select");
									newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
									break;
								default: nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
							}
						}
						nextResource[internalInstanceKey] = workInProgress;
						nextResource[internalPropsKey] = newProps;
						a: for (ownerDocument = workInProgress.child; null !== ownerDocument;) {
							if (5 === ownerDocument.tag || 6 === ownerDocument.tag) nextResource.appendChild(ownerDocument.stateNode);
							else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
								ownerDocument.child.return = ownerDocument;
								ownerDocument = ownerDocument.child;
								continue;
							}
							if (ownerDocument === workInProgress) break a;
							for (; null === ownerDocument.sibling;) {
								if (null === ownerDocument.return || ownerDocument.return === workInProgress) break a;
								ownerDocument = ownerDocument.return;
							}
							ownerDocument.sibling.return = ownerDocument.return;
							ownerDocument = ownerDocument.sibling;
						}
						workInProgress.stateNode = nextResource;
						a: switch (setInitialProperties(nextResource, type, newProps), type) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								newProps = !!newProps.autoFocus;
								break a;
							case "img":
								newProps = !0;
								break a;
							default: newProps = !1;
						}
						newProps && markUpdate(workInProgress);
					}
				}
				bubbleProperties(workInProgress);
				workInProgress.subtreeFlags &= -33554433;
				preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, null === current ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes);
				return null;
			case 6:
				if (current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
				else {
					if ("string" !== typeof newProps && null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
					current = rootInstanceStackCursor.current;
					if (popHydrationState(workInProgress)) {
						current = workInProgress.stateNode;
						renderLanes = workInProgress.memoizedProps;
						newProps = null;
						type = hydrationParentFiber;
						if (null !== type) switch (type.tag) {
							case 27:
							case 5: newProps = type.memoizedProps;
						}
						current[internalInstanceKey] = workInProgress;
						current = current.nodeValue === renderLanes || null !== newProps && !0 === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes) ? !0 : !1;
						current || throwOnHydrationMismatch(workInProgress, !0);
					} else current = getOwnerDocumentFromRootContainer(current).createTextNode(newProps), current[internalInstanceKey] = workInProgress, workInProgress.stateNode = current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 31:
				renderLanes = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState) {
					newProps = popHydrationState(workInProgress);
					if (null !== renderLanes) {
						if (null === current) {
							if (!newProps) throw Error(formatProdErrorMessage(318));
							current = workInProgress.memoizedState;
							current = null !== current ? current.dehydrated : null;
							if (!current) throw Error(formatProdErrorMessage(557));
							current[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						current = !1;
					} else renderLanes = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
					if (!current) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
					if (0 !== (workInProgress.flags & 128)) throw Error(formatProdErrorMessage(558));
				}
				bubbleProperties(workInProgress);
				return null;
			case 13:
				newProps = workInProgress.memoizedState;
				if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
					type = popHydrationState(workInProgress);
					if (null !== newProps && null !== newProps.dehydrated) {
						if (null === current) {
							if (!type) throw Error(formatProdErrorMessage(318));
							type = workInProgress.memoizedState;
							type = null !== type ? type.dehydrated : null;
							if (!type) throw Error(formatProdErrorMessage(317));
							type[internalInstanceKey] = workInProgress;
						} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
						bubbleProperties(workInProgress);
						type = !1;
					} else type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = !0;
					if (!type) {
						if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
						popSuspenseHandler(workInProgress);
						return null;
					}
				}
				popSuspenseHandler(workInProgress);
				if (0 !== (workInProgress.flags & 128)) return workInProgress.lanes = renderLanes, workInProgress;
				renderLanes = null !== newProps;
				current = null !== current && null !== current.memoizedState;
				renderLanes && (newProps = workInProgress.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
				renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192);
				scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
				bubbleProperties(workInProgress);
				return null;
			case 4: return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
			case 10: return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
			case 19:
				popSuspenseListContext(workInProgress);
				newProps = workInProgress.memoizedState;
				if (null === newProps) return bubbleProperties(workInProgress), null;
				type = 0 !== (workInProgress.flags & 128);
				nextResource = newProps.rendering;
				if (null === nextResource) if (type) cutOffTailIfNeeded(newProps, !1);
				else {
					if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128)) for (current = workInProgress.child; null !== current;) {
						nextResource = findFirstSuspended(current);
						if (null !== nextResource) {
							workInProgress.flags |= 128;
							cutOffTailIfNeeded(newProps, !1);
							current = nextResource.updateQueue;
							workInProgress.updateQueue = current;
							scheduleRetryEffect(workInProgress, current);
							workInProgress.subtreeFlags = 0;
							current = renderLanes;
							for (renderLanes = workInProgress.child; null !== renderLanes;) resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
							pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2);
							isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
							return workInProgress.child;
						}
						current = current.sibling;
					}
					null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
				}
				else {
					if (!type) if (current = findFirstSuspended(nextResource), null !== current) {
						if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating) return bubbleProperties(workInProgress), null;
					} else 2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
					newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
				}
				if (null !== newProps.tail) {
					current = newProps.tail;
					a: {
						for (renderLanes = current; null !== renderLanes;) {
							if (null !== renderLanes.alternate) {
								renderLanes = !1;
								break a;
							}
							renderLanes = renderLanes.sibling;
						}
						renderLanes = !0;
					}
					newProps.rendering = current;
					newProps.tail = current.sibling;
					newProps.renderingStartTime = now();
					current.sibling = null;
					nextResource = suspenseStackCursor.current;
					nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
					"visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), null === shellBoundary && (shellBoundary = workInProgress));
					isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
					return current;
				}
				bubbleProperties(workInProgress);
				return null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = null !== workInProgress.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? 0 !== (renderLanes & 536870912) && 0 === (workInProgress.flags & 128) && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, null !== renderLanes && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress.memoizedState && null !== workInProgress.memoizedState.cachePool && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), null !== current && pop(resumedCache), null;
			case 24: return renderLanes = null, null !== current && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
			case 25: return null;
			case 30: return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
		}
		throw Error(formatProdErrorMessage(156, workInProgress.tag));
	}
	function unwindWork(current, workInProgress) {
		popTreeContext(workInProgress);
		switch (workInProgress.tag) {
			case 1: return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 3: return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 26:
			case 27:
			case 5: return popHostContext(workInProgress), null;
			case 31:
				if (null !== workInProgress.memoizedState) {
					popSuspenseHandler(workInProgress);
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 13:
				popSuspenseHandler(workInProgress);
				current = workInProgress.memoizedState;
				if (null !== current && null !== current.dehydrated) {
					if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
					resetHydrationState();
				}
				current = workInProgress.flags;
				return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 19: return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
			case 4: return popHostContainer(), null;
			case 10: return popProvider(workInProgress.type), null;
			case 22:
			case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
			case 24: return popProvider(CacheContext), null;
			case 25: return null;
			default: return null;
		}
	}
	function unwindInterruptedWork(current, interruptedWork) {
		popTreeContext(interruptedWork);
		switch (interruptedWork.tag) {
			case 3:
				popProvider(CacheContext);
				popHostContainer();
				break;
			case 26:
			case 27:
			case 5:
				popHostContext(interruptedWork);
				break;
			case 4:
				popHostContainer();
				break;
			case 31:
				null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
				break;
			case 13:
				popSuspenseHandler(interruptedWork);
				break;
			case 19:
				popSuspenseListContext(interruptedWork);
				break;
			case 10:
				popProvider(interruptedWork.type);
				break;
			case 22:
			case 23:
				popSuspenseHandler(interruptedWork);
				popHiddenContext();
				null !== current && pop(resumedCache);
				break;
			case 24: popProvider(CacheContext);
		}
	}
	function commitHookEffectListMount(flags, finishedWork) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						lastEffect = void 0;
						var create = updateQueue.create, inst = updateQueue.inst;
						lastEffect = create();
						inst.destroy = lastEffect;
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
		try {
			var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
			if (null !== lastEffect) {
				var firstEffect = lastEffect.next;
				updateQueue = firstEffect;
				do {
					if ((updateQueue.tag & flags) === flags) {
						var inst = updateQueue.inst, destroy = inst.destroy;
						if (void 0 !== destroy) {
							inst.destroy = void 0;
							lastEffect = finishedWork;
							var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
							try {
								destroy_();
							} catch (error) {
								captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
							}
						}
					}
					updateQueue = updateQueue.next;
				} while (updateQueue !== firstEffect);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitClassCallbacks(finishedWork) {
		var updateQueue = finishedWork.updateQueue;
		if (null !== updateQueue) {
			var instance = finishedWork.stateNode;
			try {
				commitCallbacks(updateQueue, instance);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
		instance.props = resolveClassComponentProps(current.type, current.memoizedProps);
		instance.state = current.memoizedState;
		try {
			instance.componentWillUnmount();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyAttachRef(current, nearestMountedAncestor) {
		try {
			var ref = current.ref;
			if (null !== ref) {
				switch (current.tag) {
					case 26:
					case 27:
					case 5:
						var instanceToUse = current.stateNode;
						break;
					case 30:
						var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
						if (null === instance.ref || instance.ref.name !== name) instance.ref = createViewTransitionInstance(name);
						instanceToUse = instance.ref;
						break;
					case 7:
						if (null === current.stateNode) {
							var fragmentInstance = new FragmentInstance(current);
							traverseVisibleInstancesAndTextInstances(current.child, !1, addFragmentHandleToFiber, fragmentInstance, void 0, void 0);
							current.stateNode = fragmentInstance;
						}
						instanceToUse = current.stateNode;
						break;
					default: instanceToUse = current.stateNode;
				}
				"function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
			}
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		}
	}
	function safelyDetachRef(current, nearestMountedAncestor) {
		var ref = current.ref, refCleanup = current.refCleanup;
		if (null !== ref) if ("function" === typeof refCleanup) try {
			refCleanup();
		} catch (error) {
			captureCommitPhaseError(current, nearestMountedAncestor, error);
		} finally {
			current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
		}
		else if ("function" === typeof ref) try {
			ref(null);
		} catch (error$148) {
			captureCommitPhaseError(current, nearestMountedAncestor, error$148);
		}
		else ref.current = null;
	}
	function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
		if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances) for (var i = 0; i < parentFragmentInstances.length; i++) commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
	}
	function commitFragmentInstanceInsertionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function commitFragmentInstanceDeletionEffects(fiber) {
		for (var parent = fiber.return; null !== parent;) {
			isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
			if (isFragmentInstanceHostBoundary(parent)) break;
			parent = parent.return;
		}
	}
	function isFragmentInstanceHostBoundary(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
	}
	function isFragmentInstanceParent(fiber) {
		return fiber && 7 === fiber.tag && null !== fiber.stateNode;
	}
	function commitHostMount(finishedWork) {
		var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
		try {
			a: switch (type) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					props.autoFocus && instance.focus();
					break a;
				case "img": props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
			}
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function commitHostUpdate(finishedWork, newProps, oldProps) {
		try {
			var domElement = finishedWork.stateNode;
			updateProperties(domElement, finishedWork.type, oldProps, newProps);
			domElement[internalPropsKey] = newProps;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function isHostParent(fiber) {
		return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
	}
	function getHostSibling(fiber) {
		a: for (;;) {
			for (; null === fiber.sibling;) {
				if (null === fiber.return || isHostParent(fiber.return)) return null;
				fiber = fiber.return;
			}
			fiber.sibling.return = fiber.return;
			for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;) {
				if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
				if (fiber.flags & 2) continue a;
				if (null === fiber.child || 4 === fiber.tag) continue a;
				else fiber.child.return = fiber, fiber = fiber.child;
			}
			if (!(fiber.flags & 2)) return fiber.stateNode;
		}
	}
	function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node)) for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
		var tag = node.tag;
		if (5 === tag || 6 === tag) tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
		else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node)) for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
	}
	function commitHostSingletonAcquisition(finishedWork) {
		var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
		try {
			for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length;) singleton.removeAttributeNode(attributes[0]);
			setInitialProperties(singleton, type, props);
			singleton[internalInstanceKey] = finishedWork;
			singleton[internalPropsKey] = props;
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	var shouldStartViewTransition = !1;
	var appearingViewTransitions = null;
	function trackEnterViewTransitions(placement) {
		if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432)) shouldStartViewTransition = !0;
	}
	var viewTransitionCancelableChildren = null;
	function pushViewTransitionCancelableScope() {
		var prevChildren = viewTransitionCancelableChildren;
		viewTransitionCancelableChildren = null;
		return prevChildren;
	}
	var viewTransitionHostInstanceIdx = 0;
	function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		viewTransitionHostInstanceIdx = 0;
		return applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
	}
	function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== collectMeasurements) {
					var measurement = measureInstance(instance);
					collectMeasurements.push(measurement);
					measurement.view && (inViewport = !0);
				} else inViewport || measureInstance(instance).view && (inViewport = !0);
				shouldStartViewTransition = !0;
				applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx, className);
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
		for (; null !== child;) {
			if (5 === child.tag) restoreViewTransitionName(child.stateNode, child.memoizedProps);
			else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
			child = child.sibling;
		}
	}
	function commitAppearingPairViewTransitions(placement) {
		if (0 !== (placement.subtreeFlags & 18874368)) for (placement = placement.child; null !== placement;) {
			if (22 !== placement.tag || null === placement.memoizedState) {
				if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
					var props = placement.memoizedProps;
					if (null == props.name || "auto" === props.name) throw Error(formatProdErrorMessage(544));
					var name = props.name;
					props = getViewTransitionClassName(props.default, props.share);
					"none" !== props && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
				}
			}
			placement = placement.sibling;
		}
	}
	function commitEnterViewTransitions(placement, gesture) {
		if (30 === placement.tag) {
			var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
			"none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
		} else if (0 !== (placement.subtreeFlags & 33554432)) for (placement = placement.child; null !== placement;) commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
		else commitAppearingPairViewTransitions(placement);
	}
	function commitDeletedPairViewTransitions(deletion) {
		if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
			var pairs = appearingViewTransitions;
			if (0 !== (deletion.subtreeFlags & 18874368)) for (deletion = deletion.child; null !== deletion;) {
				if (22 !== deletion.tag || null === deletion.memoizedState) {
					if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
						var props = deletion.memoizedProps, name = props.name;
						if (null != name && "auto" !== name) {
							var pair = pairs.get(name);
							if (void 0 !== pair) {
								var className = getViewTransitionClassName(props.default, props.share);
								"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1));
								pairs.delete(name);
								if (0 === pairs.size) break;
							}
						}
					}
					commitDeletedPairViewTransitions(deletion);
				}
				deletion = deletion.sibling;
			}
		}
	}
	function commitExitViewTransitions(deletion) {
		if (30 === deletion.tag) {
			var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, void 0 !== pair ? props.share : props.exit);
			"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1));
			null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
		} else if (0 !== (deletion.subtreeFlags & 33554432)) for (deletion = deletion.child; null !== deletion;) commitExitViewTransitions(deletion), deletion = deletion.sibling;
		else null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
	}
	function commitNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
				props = getViewTransitionClassName(props.default, props.update);
				changedParent.flags &= -5;
				"none" !== props && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
			} else 0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
			changedParent = changedParent.sibling;
		}
	}
	function restorePairedViewTransitions(parent) {
		if (0 !== (parent.subtreeFlags & 18874368)) for (parent = parent.child; null !== parent;) {
			if (22 !== parent.tag || null === parent.memoizedState) {
				if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
					var instance = parent.stateNode;
					null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
				}
				restorePairedViewTransitions(parent);
			}
			parent = parent.sibling;
		}
	}
	function restoreEnterOrExitViewTransitions(fiber) {
		if (30 === fiber.tag) fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
		else if (0 !== (fiber.subtreeFlags & 33554432)) for (fiber = fiber.child; null !== fiber;) restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
		else restorePairedViewTransitions(fiber);
	}
	function restoreNestedViewTransitions(changedParent) {
		for (changedParent = changedParent.child; null !== changedParent;) 30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
	}
	function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
		for (var inViewport = !1; null !== child;) {
			if (5 === child.tag) {
				var instance = child.stateNode;
				if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
					var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
					if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
					var JSCompiler_temp;
					if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4)) if (nextMeasurement.clip) JSCompiler_temp = !0;
					else {
						JSCompiler_temp = previousMeasurement.rect;
						var newRect = nextMeasurement.rect;
						JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
					}
					JSCompiler_temp && (parentViewTransition.flags |= 4);
					nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
					nextMeasurement && (parentViewTransition.flags |= 32);
				} else parentViewTransition.flags |= 32;
				0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx, className);
				inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, 0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps));
				viewTransitionHostInstanceIdx++;
			} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
			child = child.sibling;
		}
		return inViewport;
	}
	function measureNestedViewTransitions(changedParent, gesture) {
		for (changedParent = changedParent.child; null !== changedParent;) {
			if (30 === changedParent.tag) {
				var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
				if (gesture) {
					state = state.clones;
					var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
				} else previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
				state = changedParent;
				var child = changedParent.child;
				viewTransitionHostInstanceIdx = 0;
				name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1);
				0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
			} else 0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
			changedParent = changedParent.sibling;
		}
	}
	var offscreenSubtreeIsHidden = !1;
	var offscreenSubtreeWasHidden = !1;
	var offscreenDirectParentIsHidden = !1;
	var needsFormReset = !1;
	var PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set;
	var nextEffect = null;
	var viewTransitionContextChanged = !1;
	var inUpdateViewTransition = !1;
	var rootViewTransitionAffected = !1;
	var rootViewTransitionNameCanceled = !1;
	function commitBeforeMutationEffects(root, firstChild, committedLanes) {
		root = root.containerInfo;
		eventsEnabled = _enabled;
		root = getActiveElementDeep(root);
		if (hasSelectionCapabilities(root)) {
			if ("selectionStart" in root) var JSCompiler_temp = {
				start: root.selectionStart,
				end: root.selectionEnd
			};
			else a: {
				JSCompiler_temp = (JSCompiler_temp = root.ownerDocument) && JSCompiler_temp.defaultView || window;
				var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
				if (selection && 0 !== selection.rangeCount) {
					JSCompiler_temp = selection.anchorNode;
					var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
					selection = selection.focusOffset;
					try {
						JSCompiler_temp.nodeType, focusNode.nodeType;
					} catch (e$21) {
						JSCompiler_temp = null;
						break a;
					}
					var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root, parentNode = null;
					b: for (;;) {
						for (var next;;) {
							node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
							node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
							3 === node.nodeType && (length += node.nodeValue.length);
							if (null === (next = node.firstChild)) break;
							parentNode = node;
							node = next;
						}
						for (;;) {
							if (node === root) break b;
							parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
							parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
							if (null !== (next = node.nextSibling)) break;
							node = parentNode;
							parentNode = node.parentNode;
						}
						node = next;
					}
					JSCompiler_temp = -1 === start || -1 === end ? null : {
						start,
						end
					};
				} else JSCompiler_temp = null;
			}
			JSCompiler_temp = JSCompiler_temp || {
				start: 0,
				end: 0
			};
		} else JSCompiler_temp = null;
		selectionInformation = {
			focusedElem: root,
			selectionRange: JSCompiler_temp
		};
		_enabled = !1;
		committedLanes = (committedLanes & 335544064) === committedLanes;
		nextEffect = firstChild;
		for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect;) {
			root = nextEffect;
			if (committedLanes && (JSCompiler_temp = root.deletions, null !== JSCompiler_temp)) for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++) committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
			if (null === root.alternate && 0 !== (root.flags & 2)) committedLanes && trackEnterViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes);
			else {
				if (22 === root.tag) {
					if (JSCompiler_temp = root.alternate, null !== root.memoizedState) {
						null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					} else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
						committedLanes && trackEnterViewTransitions(root);
						commitBeforeMutationEffects_complete(committedLanes);
						continue;
					}
				}
				JSCompiler_temp = root.child;
				0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes));
			}
		}
		appearingViewTransitions = null;
	}
	function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (0 !== (flags & 1024) && null !== current) {
						isViewTransitionEligible = void 0;
						flags = current.memoizedProps;
						current = current.memoizedState;
						var instance = fiber.stateNode;
						try {
							var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
							isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current);
							instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
						} catch (error) {
							captureCommitPhaseError(fiber, fiber.return, error);
						}
					}
					break;
				case 3:
					if (0 !== (flags & 1024)) {
						if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible) clearContainerSparingly(current);
						else if (1 === isViewTransitionEligible) switch (current.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								clearContainerSparingly(current);
								break;
							default: current.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
					break;
				default: if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
			}
			current = fiber.sibling;
			if (null !== current) {
				current.return = fiber.return;
				nextEffect = current;
				break;
			}
			nextEffect = fiber.return;
		}
	}
	function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitHookEffectListMount(5, finishedWork);
				break;
			case 1:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 4) if (finishedRoot = finishedWork.stateNode, null === current) try {
					finishedRoot.componentDidMount();
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				else {
					var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
					current = current.memoizedState;
					try {
						finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
					} catch (error$146) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error$146);
					}
				}
				flags & 64 && commitClassCallbacks(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
					current = null;
					if (null !== finishedWork.child) switch (finishedWork.child.tag) {
						case 27:
						case 5:
							current = finishedWork.child.stateNode;
							break;
						case 1: current = finishedWork.child.stateNode;
					}
					try {
						commitCallbacks(finishedRoot, current);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 27: null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
			case 26:
			case 5:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				null === current && flags & 4 && commitHostMount(finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 12:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				break;
			case 31:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
				break;
			case 13:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
				flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
				break;
			case 22:
				flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
				if (!flags) {
					var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
					current = offscreenSubtreeIsHidden;
					prevProps = offscreenSubtreeWasHidden;
					offscreenSubtreeIsHidden = flags;
					(offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					offscreenSubtreeIsHidden = current;
					offscreenSubtreeWasHidden = prevProps;
				}
				break;
			case 30:
				recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
				flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				break;
			case 7: flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
			default: recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
		}
	}
	function hideOrUnhideAllChildren(parentFiber, isHidden) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
	}
	function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
		switch (fiber.tag) {
			case 5:
			case 26:
				try {
					var instance = fiber.stateNode;
					if (isHidden) {
						var style = instance.style;
						"function" === typeof style.setProperty ? style.setProperty("display", "none", "important") : style.display = "none";
					} else {
						var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
						instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
					}
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				hideOrUnhideNearestPortals(fiber, isHidden);
				break;
			case 6:
				try {
					fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 18:
				try {
					var instance$jscomp$1 = fiber.stateNode;
					isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0) : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
				} catch (error) {
					captureCommitPhaseError(fiber, fiber.return, error);
				}
				break;
			case 22:
			case 23:
				null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
				break;
			default: hideOrUnhideAllChildren(fiber, isHidden);
		}
	}
	function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
		if (parentFiber.subtreeFlags & 67108864) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			a: {
				var fiber = parentFiber, isHidden = isHidden$jscomp$0;
				switch (fiber.tag) {
					case 4:
						hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
						break a;
					case 22:
						null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
						break a;
					default: hideOrUnhideNearestPortals(fiber, isHidden);
				}
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function detachFiberAfterEffects(fiber) {
		var alternate = fiber.alternate;
		null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
		fiber.child = null;
		fiber.deletions = null;
		fiber.sibling = null;
		5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
		fiber.stateNode = null;
		fiber.return = null;
		fiber.dependencies = null;
		fiber.memoizedProps = null;
		fiber.memoizedState = null;
		fiber.pendingProps = null;
		fiber.stateNode = null;
		fiber.updateQueue = null;
	}
	var hostParent = null;
	var hostParentIsContainer = !1;
	function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
		for (parent = parent.child; null !== parent;) commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
	}
	function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
		if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount) try {
			injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
		} catch (err) {}
		switch (deletedFiber.tag) {
			case 26:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
				break;
			case 27:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				commitFragmentInstanceDeletionEffects(deletedFiber);
				var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
				isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 5: offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
			case 6:
				6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = null;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				if (null !== hostParent) if (hostParentIsContainer) try {
					(9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				else try {
					hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
				} catch (error) {
					captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
				}
				break;
			case 18:
				null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, deletedFiber.stateNode), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
				break;
			case 4:
				prevHostParent = hostParent;
				prevHostParentIsContainer = hostParentIsContainer;
				hostParent = deletedFiber.stateNode.containerInfo;
				hostParentIsContainer = !0;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				hostParent = prevHostParent;
				hostParentIsContainer = prevHostParentIsContainer;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
				offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 1:
				offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent));
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 21:
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 22:
				offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				offscreenSubtreeWasHidden = prevHostParent;
				break;
			case 30:
				safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			case 7:
				offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
				recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
				break;
			default: recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
		}
	}
	function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
			finishedRoot = finishedRoot.dehydrated;
			try {
				retryIfBlockedOn(finishedRoot);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
	}
	function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
		if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot)))) try {
			retryIfBlockedOn(finishedRoot);
		} catch (error) {
			captureCommitPhaseError(finishedWork, finishedWork.return, error);
		}
	}
	function getRetryCache(finishedWork) {
		switch (finishedWork.tag) {
			case 31:
			case 13:
			case 19:
				var retryCache = finishedWork.stateNode;
				null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
				return retryCache;
			case 22: return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
			default: throw Error(formatProdErrorMessage(435, finishedWork.tag));
		}
	}
	function attachSuspenseRetryListeners(finishedWork, wakeables) {
		var retryCache = getRetryCache(finishedWork);
		wakeables.forEach(function(wakeable) {
			if (!retryCache.has(wakeable)) {
				retryCache.add(wakeable);
				var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
				wakeable.then(retry, retry);
			}
		});
	}
	function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
		var deletions = parentFiber.deletions;
		if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
			var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
			a: for (; null !== parent;) {
				switch (parent.tag) {
					case 27:
						if (isSingletonScope(parent.type)) {
							hostParent = parent.stateNode;
							hostParentIsContainer = !1;
							break a;
						}
						break;
					case 5:
						hostParent = parent.stateNode;
						hostParentIsContainer = !1;
						break a;
					case 3:
					case 4:
						hostParent = parent.stateNode.containerInfo;
						hostParentIsContainer = !0;
						break a;
				}
				parent = parent.return;
			}
			if (null === hostParent) throw Error(formatProdErrorMessage(160));
			commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
			hostParent = null;
			hostParentIsContainer = !1;
			root = childToDelete.alternate;
			null !== root && (root.return = null);
			childToDelete.return = null;
		}
		if (parentFiber.subtreeFlags & 13886) for (parentFiber = parentFiber.child; null !== parentFiber;) commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
	}
	var currentHoistableRoot = null;
	function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
		var current = finishedWork.alternate, flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current)) for (var ii = 0; ii < current.length; ii++) {
					var _eventPayloads$ii2 = current[ii];
					_eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
				}
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
				break;
			case 1:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root = finishedWork.callbacks, null !== root && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root : lanes.concat(root))));
				break;
			case 26:
				ii = currentHoistableRoot;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (flags & 4) if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current) if (null === lanes) if (null === finishedWork.stateNode) if (offscreenSubtreeIsHidden) finishedWork.stateNode = createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork);
				else {
					a: {
						root = finishedWork.type;
						lanes = finishedWork.memoizedProps;
						flags = ii.ownerDocument || ii;
						b: switch (root) {
							case "title":
								current = flags.getElementsByTagName("title")[0];
								if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop")) current = flags.createElement(root), flags.head.insertBefore(current, flags.querySelector("head > title"));
								setInitialProperties(current, root, lanes);
								current[internalInstanceKey] = finishedWork;
								markNodeAsHoistable(current);
								root = current;
								break a;
							case "link":
								if (ii = getHydratableHoistableCache("link", "href", flags).get(root + (lanes.href || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							case "meta":
								if (ii = getHydratableHoistableCache("meta", "content", flags).get(root + (lanes.content || ""))) {
									for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
										ii.splice(_eventPayloads$ii2, 1);
										break b;
									}
								}
								current = flags.createElement(root);
								setInitialProperties(current, root, lanes);
								flags.head.appendChild(current);
								break;
							default: throw Error(formatProdErrorMessage(468, root));
						}
						current[internalInstanceKey] = finishedWork;
						markNodeAsHoistable(current);
						root = current;
					}
					finishedWork.stateNode = root;
				}
				else offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
				else finishedWork.stateNode = acquireResource(ii, lanes, finishedWork.memoizedProps);
				else flags !== lanes ? (null === flags ? (root = current.stateNode, null === root || offscreenSubtreeWasHidden || root.parentNode.removeChild(root)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 27:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				null !== current && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
				break;
			case 5:
				ii = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = !1;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenDirectParentIsHidden = ii;
				commitReconciliationEffects(finishedWork);
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				if (finishedWork.flags & 32) {
					root = finishedWork.stateNode;
					try {
						setTextContent(root, ""), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				flags & 4 && null != finishedWork.stateNode && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, null !== current ? current.memoizedProps : root));
				flags & 1024 && (needsFormReset = !0);
				break;
			case 6:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				if (flags & 4) {
					if (null === finishedWork.stateNode) throw Error(formatProdErrorMessage(162));
					root = finishedWork.memoizedProps;
					lanes = finishedWork.stateNode;
					try {
						lanes.nodeValue = root, viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				}
				break;
			case 3:
				viewTransitionMutationContext = !1;
				tagCaches = null;
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(root.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				currentHoistableRoot = ii;
				commitReconciliationEffects(finishedWork);
				if (flags & 4 && null !== current && current.memoizedState.isDehydrated) try {
					retryIfBlockedOn(root.containerInfo);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
				viewTransitionMutationContext = !1;
				break;
			case 4:
				flags = offscreenDirectParentIsHidden;
				offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
				current = pushMutationContext();
				ii = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				currentHoistableRoot = ii;
				viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0);
				viewTransitionMutationContext = current;
				offscreenDirectParentIsHidden = flags;
				break;
			case 12:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				break;
			case 31:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 13:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 22:
				ii = null !== finishedWork.memoizedState;
				_eventPayloads$ii2 = null !== current && null !== current.memoizedState;
				var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
				offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
				offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
				commitReconciliationEffects(finishedWork);
				flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (lanes = root.retryQueue, null !== lanes && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
				break;
			case 19:
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
				break;
			case 30:
				flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
				flags = pushMutationContext();
				ii = inUpdateViewTransition;
				_eventPayloads$ii2 = (lanes & 335544064) === lanes;
				prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
				inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update);
				recursivelyTraverseMutationEffects(root, finishedWork, lanes);
				commitReconciliationEffects(finishedWork);
				_eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
				inUpdateViewTransition = ii;
				viewTransitionMutationContext = flags;
				break;
			case 21: break;
			case 7: flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
			default: recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
		}
	}
	function commitReconciliationEffects(finishedWork) {
		var flags = finishedWork.flags;
		if (flags & 2) {
			try {
				for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber;) {
					if (isHostParent(parentFiber)) {
						hostParentFiber = parentFiber;
						break;
					}
					parentFiber = parentFiber.return;
				}
				parentFiber = null;
				for (var parent = finishedWork.return; null !== parent;) {
					if (isFragmentInstanceParent(parent)) {
						var fragmentInstance = parent.stateNode;
						null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
					}
					if (isFragmentInstanceHostBoundary(parent)) break;
					parent = parent.return;
				}
				var JSCompiler_inline_result = parentFiber;
				if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
				switch (hostParentFiber.tag) {
					case 27:
						var parent$jscomp$0 = hostParentFiber.stateNode;
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$jscomp$0, JSCompiler_inline_result);
						break;
					case 5:
						var parent$149 = hostParentFiber.stateNode;
						hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
						insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$149, JSCompiler_inline_result);
						break;
					case 3:
					case 4:
						var parent$151 = hostParentFiber.stateNode.containerInfo;
						insertOrAppendPlacementNodeIntoContainer(finishedWork, getHostSibling(finishedWork), parent$151, JSCompiler_inline_result);
						break;
					default: throw Error(formatProdErrorMessage(161));
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
			finishedWork.flags &= -3;
		}
		flags & 4096 && (finishedWork.flags &= -4097);
	}
	function recursivelyResetForms(parentFiber) {
		if (parentFiber.subtreeFlags & 1024) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var fiber = parentFiber;
			recursivelyResetForms(fiber);
			5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = !0, fiber.reset(), _enabled = !1);
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 9270) for (parentFiber = parentFiber.child; null !== parentFiber;) commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
		else measureNestedViewTransitions(parentFiber, !1);
	}
	function commitAfterMutationEffectsOnFiber(finishedWork, root) {
		var current = finishedWork.alternate;
		if (null === current) commitEnterViewTransitions(finishedWork, !1);
		else switch (finishedWork.tag) {
			case 3:
				rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
				pushViewTransitionCancelableScope();
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
					finishedWork = viewTransitionCancelableChildren;
					if (null !== finishedWork) for (var i = 0; i < finishedWork.length; i += 3) {
						current = finishedWork[i];
						var oldName = finishedWork[i + 1];
						restoreViewTransitionName(current, finishedWork[i + 2]);
						current = current.ownerDocument.documentElement;
						null !== current && current.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + oldName + ")"
						});
					}
					finishedWork = root.containerInfo;
					finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
					null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), finishedWork.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					}));
					rootViewTransitionNameCanceled = !0;
				}
				viewTransitionCancelableChildren = null;
				break;
			case 5:
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				break;
			case 4:
				i = viewTransitionContextChanged;
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (rootViewTransitionAffected = !0);
				viewTransitionContextChanged = i;
				break;
			case 22:
				null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
				break;
			case 30:
				i = viewTransitionContextChanged;
				oldName = pushViewTransitionCancelableScope();
				viewTransitionContextChanged = !1;
				recursivelyTraverseAfterMutationEffects(root, finishedWork);
				viewTransitionContextChanged && (finishedWork.flags |= 4);
				var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
				root = getViewTransitionName(props, state);
				state = getViewTransitionName(current.memoizedProps, state);
				var className = getViewTransitionClassName(props.default, props.update);
				"none" === className ? root = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
				0 !== (finishedWork.flags & 4) && root ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
				viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
				break;
			default: recursivelyTraverseAfterMutationEffects(root, finishedWork);
		}
	}
	function recursivelyTraverseLayoutEffects(root, parentFiber) {
		if (parentFiber.subtreeFlags & 8772) for (parentFiber = parentFiber.child; null !== parentFiber;) commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
	}
	function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 1:
					safelyDetachRef(finishedWork, finishedWork.return);
					var instance = finishedWork.stateNode;
					"function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
				case 5:
					safelyDetachRef(finishedWork, finishedWork.return);
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 6:
					commitFragmentInstanceDeletionEffects(finishedWork);
					break;
				case 26:
					safelyDetachRef(finishedWork, finishedWork.return);
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 30:
					safelyDetachRef(finishedWork, finishedWork.return);
					recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
					break;
				case 7: safelyDetachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
		layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					commitHookEffectListMount(4, finishedWork);
					break;
				case 1:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					current = finishedWork;
					finishedRoot = current.stateNode;
					if ("function" === typeof finishedRoot.componentDidMount) try {
						finishedRoot.componentDidMount();
					} catch (error) {
						captureCommitPhaseError(current, current.return, error);
					}
					current = finishedWork;
					finishedRoot = current.updateQueue;
					if (null !== finishedRoot) {
						var instance = current.stateNode;
						try {
							var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
							if (null !== hiddenCallbacks) for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++) callCallback(hiddenCallbacks[finishedRoot], instance);
						} catch (error) {
							captureCommitPhaseError(current, current.return, error);
						}
					}
					includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 27: 0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
				case 5:
					5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 6:
					commitFragmentInstanceInsertionEffects(finishedWork);
					break;
				case 26:
					instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance);
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 12:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					break;
				case 31:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 13:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 22:
					null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 30:
					recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
					safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 7: safelyAttachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitOffscreenPassiveMountEffects(current, finishedWork) {
		var previousCache = null;
		null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
		current = null;
		null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
		current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
	}
	function commitCachePassiveMountEffect(current, finishedWork) {
		current = null;
		null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
		finishedWork = finishedWork.memoizedState.cache;
		finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
	}
	function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256)) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
		else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
	}
	function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
		var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
		isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
		var flags = finishedWork.flags;
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitHookEffectListMount(9, finishedWork);
				break;
			case 1:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 3:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
				flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
				break;
			case 12:
				if (flags & 2048) {
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags = finishedWork.stateNode;
					try {
						var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
						"function" === typeof onPostCommit && onPostCommit(id, null === finishedWork.alternate ? "mount" : "update", flags.passiveEffectDuration, -0);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
				} else recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 31:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 13:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			case 23: break;
			case 22:
				_finishedWork$memoize2 = finishedWork.stateNode;
				id = finishedWork.alternate;
				null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, 0 !== (finishedWork.subtreeFlags & 10256) || !1)));
				flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
				break;
			case 24:
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
				break;
			case 30:
				isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
				recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
				break;
			default: recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
		}
	}
	function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
		includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || !1);
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					commitHookEffectListMount(8, finishedWork);
					break;
				case 23: break;
				case 22:
					var instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects));
					includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
					includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) {
			var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 22:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
					break;
				case 24:
					recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
					flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				default: recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	var suspenseyCommitFlag = 8192;
	function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
		if (parentFiber.subtreeFlags & suspenseyCommitFlag) for (parentFiber = parentFiber.child; null !== parentFiber;) accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
	}
	function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
		switch (fiber.tag) {
			case 26:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
				break;
			case 5:
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
				break;
			case 3:
			case 4:
				var previousHoistableRoot = currentHoistableRoot;
				currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				currentHoistableRoot = previousHoistableRoot;
				break;
			case 22:
				null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
				break;
			case 30:
				if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
					var state = fiber.stateNode;
					state.paired = null;
					null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
					appearingViewTransitions.set(previousHoistableRoot, state);
				}
				recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
				break;
			default: recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
		}
	}
	function detachAlternateSiblings(parentFiber) {
		var previousFiber = parentFiber.alternate;
		if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
			previousFiber.child = null;
			do
				previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
			while (null !== parentFiber);
		}
	}
	function recursivelyTraversePassiveUnmountEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
	}
	function commitPassiveUnmountOnFiber(finishedWork) {
		switch (finishedWork.tag) {
			case 0:
			case 11:
			case 15:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
				break;
			case 3:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 12:
				recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			case 22:
				var instance = finishedWork.stateNode;
				null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
				break;
			default: recursivelyTraversePassiveUnmountEffects(finishedWork);
		}
	}
	function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
		var deletions = parentFiber.deletions;
		if (0 !== (parentFiber.flags & 16)) {
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i];
				nextEffect = childToDelete;
				commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
			}
			detachAlternateSiblings(parentFiber);
		}
		for (parentFiber = parentFiber.child; null !== parentFiber;) {
			deletions = parentFiber;
			switch (deletions.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, deletions, deletions.return);
					recursivelyTraverseDisconnectPassiveEffects(deletions);
					break;
				case 22:
					i = deletions.stateNode;
					i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
					break;
				default: recursivelyTraverseDisconnectPassiveEffects(deletions);
			}
			parentFiber = parentFiber.sibling;
		}
	}
	function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
		for (; null !== nextEffect;) {
			var fiber = nextEffect;
			switch (fiber.tag) {
				case 0:
				case 11:
				case 15:
					commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
					break;
				case 23:
				case 22:
					if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
						var cache = fiber.memoizedState.cachePool.pool;
						null != cache && cache.refCount++;
					}
					break;
				case 24: releaseCache(fiber.memoizedState.cache);
			}
			cache = fiber.child;
			if (null !== cache) cache.return = fiber, nextEffect = cache;
			else a: for (fiber = deletedSubtreeRoot; null !== nextEffect;) {
				cache = nextEffect;
				var sibling = cache.sibling, returnFiber = cache.return;
				detachFiberAfterEffects(cache);
				if (cache === fiber) {
					nextEffect = null;
					break a;
				}
				if (null !== sibling) {
					sibling.return = returnFiber;
					nextEffect = sibling;
					break a;
				}
				nextEffect = returnFiber;
			}
		}
	}
	var DefaultAsyncDispatcher = {
		getCacheForType: function(resourceType) {
			var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
			void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
			return cacheForType;
		},
		cacheSignal: function() {
			return readContext(CacheContext).controller.signal;
		}
	};
	var PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map;
	var executionContext = 0;
	var workInProgressRoot = null;
	var workInProgress = null;
	var workInProgressRootRenderLanes = 0;
	var workInProgressSuspendedReason = 0;
	var workInProgressThrownValue = null;
	var workInProgressRootDidSkipSuspendedSiblings = !1;
	var workInProgressRootIsPrerendering = !1;
	var workInProgressRootDidAttachPingListener = !1;
	var entangledRenderLanes = 0;
	var workInProgressRootExitStatus = 0;
	var workInProgressRootSkippedLanes = 0;
	var workInProgressRootInterleavedUpdatedLanes = 0;
	var workInProgressRootPingedLanes = 0;
	var workInProgressDeferredLane = 0;
	var workInProgressSuspendedRetryLanes = 0;
	var workInProgressRootConcurrentErrors = null;
	var workInProgressRootRecoverableErrors = null;
	var workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
	var globalMostRecentFallbackTime = 0;
	var globalMostRecentTransitionTime = 0;
	var workInProgressRootRenderTargetTime = 1e400;
	var workInProgressTransitions = null;
	var legacyErrorBoundariesThatAlreadyFailed = null;
	var pendingEffectsStatus = 0;
	var pendingEffectsRoot = null;
	var pendingFinishedWork = null;
	var pendingEffectsLanes = 0;
	var pendingEffectsRemainingLanes = 0;
	var pendingPassiveTransitions = null;
	var pendingRecoverableErrors = null;
	var pendingViewTransition = null;
	var pendingViewTransitionEvents = null;
	var pendingTransitionTypes = null;
	var nestedUpdateCount = 0;
	var rootWithNestedUpdates = null;
	function requestUpdateLane() {
		return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
	}
	function requestDeferredLane() {
		if (0 === workInProgressDeferredLane) if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
			var lane = nextTransitionDeferredLane;
			nextTransitionDeferredLane <<= 1;
			0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
			workInProgressDeferredLane = lane;
		} else workInProgressDeferredLane = 536870912;
		lane = suspenseHandlerStackCursor.current;
		null !== lane && (lane.flags |= 32);
		return workInProgressDeferredLane;
	}
	function scheduleViewTransitionEvent(fiber, callback) {
		if (null != callback) {
			var state = fiber.stateNode, instance = state.ref;
			null === instance && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state)));
			null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
			pendingViewTransitionEvents.push(callback.bind(null, instance));
		}
	}
	function scheduleUpdateOnFiber(root, fiber, lane) {
		if (root === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
		markRootUpdated$1(root, lane);
		if (0 === (executionContext & 2) || root !== workInProgressRoot) root === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
	}
	function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
		do {
			if (0 === exitStatus) {
				workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
				break;
			} else {
				forceSync = root$jscomp$0.current.alternate;
				if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
					exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
					renderWasConcurrent = !1;
					continue;
				}
				if (2 === exitStatus) {
					renderWasConcurrent = lanes;
					if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent) var JSCompiler_inline_result = 0;
					else JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
					if (0 !== JSCompiler_inline_result) {
						lanes = JSCompiler_inline_result;
						a: {
							var root = root$jscomp$0;
							exitStatus = workInProgressRootConcurrentErrors;
							var wasRootDehydrated = root.current.memoizedState.isDehydrated;
							wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
							JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1);
							if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
								if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
									root.errorRecoveryDisabledLanes |= renderWasConcurrent;
									workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
									exitStatus = 4;
									break a;
								}
								renderWasConcurrent = workInProgressRootRecoverableErrors;
								workInProgressRootRecoverableErrors = exitStatus;
								null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
							}
							exitStatus = JSCompiler_inline_result;
						}
						renderWasConcurrent = !1;
						if (2 !== exitStatus) continue;
					}
				}
				if (1 === exitStatus) {
					prepareFreshStack(root$jscomp$0, 0);
					markRootSuspended(root$jscomp$0, lanes, 0, !0);
					break;
				}
				a: {
					shouldTimeSlice = root$jscomp$0;
					renderWasConcurrent = exitStatus;
					switch (renderWasConcurrent) {
						case 0:
						case 1: throw Error(formatProdErrorMessage(345));
						case 4: if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes) break;
						case 6:
							markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
							break a;
						case 2:
							workInProgressRootRecoverableErrors = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(formatProdErrorMessage(329));
					}
					if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
						markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
						if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
						pendingEffectsLanes = lanes;
						shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
						break a;
					}
					completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
				}
			}
			break;
		} while (1);
		ensureRootIsScheduled(root$jscomp$0);
	}
	function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
		root.timeoutHandle = -1;
		var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
		suspendedCommitReason = null;
		if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
			if (suspendedCommitReason = {
				stylesheets: null,
				count: 0,
				imgCount: 0,
				imgBytes: 0,
				suspenseyImages: [],
				waitingForImages: !0,
				waitingForViewTransition: !1,
				unsuspend: noop$1
			}, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = !0, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), null !== subtreeFlags) {
				pendingEffectsLanes = lanes;
				root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime));
				markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
				return;
			}
		}
		completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
	}
	function isRenderConsistentWithExternalStores(finishedWork) {
		for (var node = finishedWork;;) {
			var tag = node.tag;
			if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag))) for (var i = 0; i < tag.length; i++) {
				var check = tag[i], getSnapshot = check.getSnapshot;
				check = check.value;
				try {
					if (!objectIs(getSnapshot(), check)) return !1;
				} catch (error) {
					return !1;
				}
			}
			tag = node.child;
			if (node.subtreeFlags & 16384 && null !== tag) tag.return = node, node = tag;
			else {
				if (node === finishedWork) break;
				for (; null === node.sibling;) {
					if (null === node.return || node.return === finishedWork) return !0;
					node = node.return;
				}
				node.sibling.return = node.return;
				node = node.sibling;
			}
		}
		return !0;
	}
	function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
		suspendedLanes = getEntangledLanes(root, suspendedLanes);
		suspendedLanes &= ~workInProgressRootPingedLanes;
		suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
		root.suspendedLanes |= suspendedLanes;
		root.pingedLanes &= ~suspendedLanes;
		didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
		didAttemptEntireTree = root.expirationTimes;
		for (var lanes = suspendedLanes; 0 < lanes;) {
			var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
			didAttemptEntireTree[index$6] = -1;
			lanes &= ~lane;
		}
		0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
	}
	function flushSyncWork$1() {
		return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
	}
	function resetWorkInProgressStack() {
		if (null !== workInProgress) {
			if (0 === workInProgressSuspendedReason) var interruptedWork = workInProgress.return;
			else interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
			for (; null !== interruptedWork;) unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
			workInProgress = null;
		}
	}
	function prepareFreshStack(root, lanes) {
		var timeoutHandle = root.timeoutHandle;
		-1 !== timeoutHandle && (root.timeoutHandle = -1, cancelTimeout(timeoutHandle));
		timeoutHandle = root.cancelPendingCommit;
		null !== timeoutHandle && (root.cancelPendingCommit = null, timeoutHandle());
		pendingEffectsLanes = 0;
		resetWorkInProgressStack();
		workInProgressRoot = root;
		workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
		workInProgressRootRenderLanes = lanes;
		workInProgressSuspendedReason = 0;
		workInProgressThrownValue = null;
		workInProgressRootDidSkipSuspendedSiblings = !1;
		workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		workInProgressRootDidAttachPingListener = !1;
		workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
		workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
		workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
		entangledRenderLanes = getEntangledLanes(root, lanes);
		finishQueueingConcurrentUpdates();
		return timeoutHandle;
	}
	function handleThrow(root, thrownValue) {
		currentlyRenderingFiber = null;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
		workInProgressThrownValue = thrownValue;
		null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
	}
	function shouldRemainOnPreviousScreen() {
		var handler = suspenseHandlerStackCursor.current;
		return null === handler ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : !1;
	}
	function pushDispatcher() {
		var prevDispatcher = ReactSharedInternals.H;
		ReactSharedInternals.H = ContextOnlyDispatcher;
		return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
	}
	function pushAsyncDispatcher() {
		var prevAsyncDispatcher = ReactSharedInternals.A;
		ReactSharedInternals.A = DefaultAsyncDispatcher;
		return prevAsyncDispatcher;
	}
	function renderDidSuspendDelayIfPossible() {
		workInProgressRootExitStatus = 4;
		workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = !0);
		0 === (workInProgressRootSkippedLanes & 0x7ffffff) && 0 === (workInProgressRootInterleavedUpdatedLanes & 0x7ffffff) || null === workInProgressRoot || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
	}
	function renderRootSync(root, lanes, shouldYieldForPrerendering) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes) workInProgressTransitions = null, prepareFreshStack(root, lanes);
		lanes = !1;
		var exitStatus = workInProgressRootExitStatus;
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
					switch (workInProgressSuspendedReason) {
						case 8:
							resetWorkInProgressStack();
							exitStatus = 6;
							break a;
						case 3:
						case 2:
						case 9:
						case 6:
							null === suspenseHandlerStackCursor.current && (lanes = !0);
							var reason = workInProgressSuspendedReason;
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
							if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
								exitStatus = 0;
								break a;
							}
							break;
						default: reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
					}
				}
				workLoopSync();
				exitStatus = workInProgressRootExitStatus;
				break;
			} catch (thrownValue$184) {
				handleThrow(root, thrownValue$184);
			}
		while (1);
		lanes && root.shellSuspendCounter++;
		lastContextDependency = currentlyRenderingFiber$1 = null;
		executionContext = prevExecutionContext;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
		return exitStatus;
	}
	function workLoopSync() {
		for (; null !== workInProgress;) performUnitOfWork(workInProgress);
	}
	function renderRootConcurrent(root, lanes) {
		var prevExecutionContext = executionContext;
		executionContext |= 2;
		var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
		workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
		a: do
			try {
				if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
					lanes = workInProgress;
					var thrownValue = workInProgressThrownValue;
					b: switch (workInProgressSuspendedReason) {
						case 1:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
							break;
						case 2:
						case 9:
							if (isThenableResolved(thrownValue)) {
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								replaySuspendedUnitOfWork(lanes);
								break;
							}
							lanes = function() {
								2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root || (workInProgressSuspendedReason = 7);
								ensureRootIsScheduled(root);
							};
							thrownValue.then(lanes, lanes);
							break a;
						case 3:
							workInProgressSuspendedReason = 7;
							break a;
						case 4:
							workInProgressSuspendedReason = 5;
							break a;
						case 7:
							isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
							break;
						case 5:
							var resource = null;
							switch (workInProgress.tag) {
								case 26: resource = workInProgress.memoizedState;
								case 5:
								case 27:
									var hostFiber = workInProgress;
									if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
										workInProgressSuspendedReason = 0;
										workInProgressThrownValue = null;
										var sibling = hostFiber.sibling;
										if (null !== sibling) workInProgress = sibling;
										else {
											var returnFiber = hostFiber.return;
											null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
										}
										break b;
									}
							}
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
							break;
						case 6:
							workInProgressSuspendedReason = 0;
							workInProgressThrownValue = null;
							throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
							break;
						case 8:
							resetWorkInProgressStack();
							workInProgressRootExitStatus = 6;
							break a;
						default: throw Error(formatProdErrorMessage(462));
					}
				}
				workLoopConcurrentByScheduler();
				break;
			} catch (thrownValue$186) {
				handleThrow(root, thrownValue$186);
			}
		while (1);
		lastContextDependency = currentlyRenderingFiber$1 = null;
		ReactSharedInternals.H = prevDispatcher;
		ReactSharedInternals.A = prevAsyncDispatcher;
		executionContext = prevExecutionContext;
		if (null !== workInProgress) return 0;
		workInProgressRoot = null;
		workInProgressRootRenderLanes = 0;
		finishQueueingConcurrentUpdates();
		return workInProgressRootExitStatus;
	}
	function workLoopConcurrentByScheduler() {
		for (; null !== workInProgress && !shouldYield();) performUnitOfWork(workInProgress);
	}
	function performUnitOfWork(unitOfWork) {
		var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function replaySuspendedUnitOfWork(unitOfWork) {
		var next = unitOfWork;
		var current = next.alternate;
		switch (next.tag) {
			case 15:
			case 0:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
				break;
			case 11:
				next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
				break;
			case 5:
				resetHooksOnUnwind(next);
				var fiber = next;
				fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
			default: unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
		}
		unitOfWork.memoizedProps = unitOfWork.pendingProps;
		null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
	}
	function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
		lastContextDependency = currentlyRenderingFiber$1 = null;
		resetHooksOnUnwind(unitOfWork);
		thenableState$1 = null;
		thenableIndexCounter$1 = 0;
		var returnFiber = unitOfWork.return;
		try {
			if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
				workInProgressRootExitStatus = 1;
				logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
				workInProgress = null;
				return;
			}
		} catch (error) {
			if (null !== returnFiber) throw workInProgress = returnFiber, error;
			workInProgressRootExitStatus = 1;
			logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
			workInProgress = null;
			return;
		}
		if (unitOfWork.flags & 32768) {
			if (isHydrating || 1 === suspendedReason) root = !0;
			else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912)) root = !1;
			else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason) suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
			unwindUnitOfWork(unitOfWork, root);
		} else completeUnitOfWork(unitOfWork);
	}
	function completeUnitOfWork(unitOfWork) {
		var completedWork = unitOfWork;
		do {
			if (0 !== (completedWork.flags & 32768)) {
				unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
				return;
			}
			unitOfWork = completedWork.return;
			var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
			if (null !== next) {
				workInProgress = next;
				return;
			}
			completedWork = completedWork.sibling;
			if (null !== completedWork) {
				workInProgress = completedWork;
				return;
			}
			workInProgress = completedWork = unitOfWork;
		} while (null !== completedWork);
		0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
	}
	function unwindUnitOfWork(unitOfWork, skipSiblings) {
		do {
			var next = unwindWork(unitOfWork.alternate, unitOfWork);
			if (null !== next) {
				next.flags &= 32767;
				workInProgress = next;
				return;
			}
			next = unitOfWork.return;
			null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
			if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
				workInProgress = unitOfWork;
				return;
			}
			workInProgress = unitOfWork = next;
		} while (null !== unitOfWork);
		workInProgressRootExitStatus = 6;
		workInProgress = null;
	}
	function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
		root.cancelPendingCommit = null;
		do
			flushPendingEffects();
		while (0 !== pendingEffectsStatus);
		if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
		if (null !== finishedWork) {
			if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
			root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
			pendingFinishedWork = finishedWork;
			pendingEffectsRoot = root;
			pendingEffectsLanes = lanes;
			pendingPassiveTransitions = transitions;
			pendingRecoverableErrors = recoverableErrors;
			commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
		}
	}
	function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
		var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
		pendingEffectsRemainingLanes = remainingLanes;
		remainingLanes |= concurrentlyUpdatedLanes;
		markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes);
		pendingViewTransitionEvents = null;
		(lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
		0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
			flushPassiveEffects();
			return null;
		})) : (root.callbackNode = null, root.callbackPriority = 0);
		shouldStartViewTransition = !1;
		spawnedLane = 0 !== (finishedWork.flags & 13878);
		if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
			spawnedLane = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			updatedLanes = ReactDOMSharedInternals.p;
			ReactDOMSharedInternals.p = 2;
			suspendedRetryLanes = executionContext;
			executionContext |= 4;
			try {
				commitBeforeMutationEffects(root, finishedWork, lanes);
			} finally {
				executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
			}
		}
		pendingEffectsStatus = 1;
		shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
	}
	function reportViewTransitionError(error) {
		if (0 !== pendingEffectsStatus) (0, pendingEffectsRoot.onRecoverableError)(error, { componentStack: null });
	}
	function flushAfterMutationEffects() {
		3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
	}
	function flushMutationEffects() {
		if (1 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
			if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
				rootMutationHasEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					inUpdateViewTransition = rootViewTransitionAffected = !1;
					commitMutationEffectsOnFiber(finishedWork, root, lanes);
					lanes = selectionInformation;
					var curFocusedElem = getActiveElementDeep(root.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
					if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(priorFocusedElem.ownerDocument.documentElement, priorFocusedElem)) {
						if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
							var start = priorSelectionRange.start, end = priorSelectionRange.end;
							void 0 === end && (end = start);
							if ("selectionStart" in priorFocusedElem) priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(end, priorFocusedElem.value.length);
							else {
								var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
								if (win.getSelection) {
									var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
									!selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
									var startMarker = getNodeForCharacterOffset(priorFocusedElem, start$jscomp$0), endMarker = getNodeForCharacterOffset(priorFocusedElem, end$jscomp$0);
									if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
										var range = doc.createRange();
										range.setStart(startMarker.node, startMarker.offset);
										selection.removeAllRanges();
										start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
									}
								}
							}
						}
						doc = [];
						for (selection = priorFocusedElem; selection = selection.parentNode;) 1 === selection.nodeType && doc.push({
							element: selection,
							left: selection.scrollLeft,
							top: selection.scrollTop
						});
						"function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
						for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
							var info = doc[priorFocusedElem];
							info.element.scrollLeft = info.left;
							info.element.scrollTop = info.top;
						}
					}
					_enabled = !!eventsEnabled;
					selectionInformation = eventsEnabled = null;
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
				}
			}
			root.current = finishedWork;
			pendingEffectsStatus = 2;
		}
	}
	function flushLayoutEffects() {
		if (2 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
			if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
				rootHasLayoutEffect = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				var previousPriority = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				try {
					commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
				} finally {
					executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
				}
			}
			pendingEffectsStatus = 3;
		}
	}
	function flushSpawnedWork() {
		if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
			pendingEffectsStatus = 0;
			var committedViewTransition = pendingViewTransition;
			pendingViewTransition = null;
			requestPaint();
			var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
			0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes));
			passiveSubtreeMask = root.pendingLanes;
			0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
			lanesToEventPriority(lanes);
			finishedWork = finishedWork.stateNode;
			if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot) try {
				injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, 128 === (finishedWork.current.flags & 128));
			} catch (err) {}
			if (null !== recoverableErrors) {
				finishedWork = ReactSharedInternals.T;
				passiveSubtreeMask = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				ReactSharedInternals.T = null;
				try {
					for (var onRecoverableError = root.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
						var recoverableError = recoverableErrors[i];
						onRecoverableError(recoverableError.value, { componentStack: recoverableError.stack });
					}
				} finally {
					ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
				}
			}
			recoverableErrors = pendingViewTransitionEvents;
			onRecoverableError = pendingTransitionTypes;
			pendingTransitionTypes = null;
			if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition)) for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++) finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
			0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
			ensureRootIsScheduled(root);
			passiveSubtreeMask = root.pendingLanes;
			0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
			flushSyncWorkAcrossRoots_impl(0, !1);
		}
	}
	function releaseRootPooledCache(root, remainingLanes) {
		0 === (root.pooledCacheLanes &= remainingLanes) && (remainingLanes = root.pooledCache, null != remainingLanes && (root.pooledCache = null, releaseCache(remainingLanes)));
	}
	function flushPendingEffects() {
		null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
		flushMutationEffects();
		flushLayoutEffects();
		flushSpawnedWork();
		return flushPassiveEffects();
	}
	function flushPassiveEffects() {
		if (5 !== pendingEffectsStatus) return !1;
		var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
		pendingEffectsRemainingLanes = 0;
		var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
			ReactSharedInternals.T = null;
			renderPriority = pendingPassiveTransitions;
			pendingPassiveTransitions = null;
			var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
			pendingEffectsStatus = 0;
			pendingFinishedWork = pendingEffectsRoot = null;
			pendingEffectsLanes = 0;
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
			var prevExecutionContext = executionContext;
			executionContext |= 4;
			commitPassiveUnmountOnFiber(root$jscomp$0.current);
			commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, renderPriority);
			executionContext = prevExecutionContext;
			flushSyncWorkAcrossRoots_impl(0, !1);
			if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot) try {
				injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
			} catch (err) {}
			return !0;
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root, remainingLanes);
		}
	}
	function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
		sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
		sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
		rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
		null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
	}
	function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
		if (3 === sourceFiber.tag) captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
		else for (; null !== nearestMountedAncestor;) {
			if (3 === nearestMountedAncestor.tag) {
				captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
				break;
			} else if (1 === nearestMountedAncestor.tag) {
				var instance = nearestMountedAncestor.stateNode;
				if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
					sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
					error = createClassErrorUpdate(2);
					instance = enqueueUpdate(nearestMountedAncestor, error, 2);
					null !== instance && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
					break;
				}
			}
			nearestMountedAncestor = nearestMountedAncestor.return;
		}
	}
	function attachPingListener(root, wakeable, lanes) {
		var pingCache = root.pingCache;
		if (null === pingCache) {
			pingCache = root.pingCache = new PossiblyWeakMap();
			var threadIDs = /* @__PURE__ */ new Set();
			pingCache.set(wakeable, threadIDs);
		} else threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
		threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
	}
	function pingSuspendedRoot(root, wakeable, pingedLanes) {
		var pingCache = root.pingCache;
		null !== pingCache && pingCache.delete(wakeable);
		root.pingedLanes |= root.suspendedLanes & pingedLanes;
		root.warmLanes &= ~pingedLanes;
		workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
		ensureRootIsScheduled(root);
	}
	function retryTimedOutBoundary(boundaryFiber, retryLane) {
		0 === retryLane && (retryLane = claimNextRetryLane());
		boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
		null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
	}
	function retryDehydratedSuspenseBoundary(boundaryFiber) {
		var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
		null !== suspenseState && (retryLane = suspenseState.retryLane);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function resolveRetryWakeable(boundaryFiber, wakeable) {
		var retryLane = 0;
		switch (boundaryFiber.tag) {
			case 31:
			case 13:
				var retryCache = boundaryFiber.stateNode;
				var suspenseState = boundaryFiber.memoizedState;
				null !== suspenseState && (retryLane = suspenseState.retryLane);
				break;
			case 19:
				retryCache = boundaryFiber.stateNode;
				break;
			case 22:
				retryCache = boundaryFiber.stateNode._retryCache;
				break;
			default: throw Error(formatProdErrorMessage(314));
		}
		null !== retryCache && retryCache.delete(wakeable);
		retryTimedOutBoundary(boundaryFiber, retryLane);
	}
	function scheduleCallback$1(priorityLevel, callback) {
		return scheduleCallback$3(priorityLevel, callback);
	}
	var firstScheduledRoot = null;
	var lastScheduledRoot = null;
	var didScheduleMicrotask = !1;
	var mightHavePendingSyncWork = !1;
	var isFlushingWork = !1;
	var currentEventTransitionLane = 0;
	function ensureRootIsScheduled(root) {
		root !== lastScheduledRoot && null === root.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root);
		mightHavePendingSyncWork = !0;
		didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
	}
	function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
		if (!isFlushingWork && mightHavePendingSyncWork) {
			isFlushingWork = !0;
			do {
				var didPerformSomeWork = !1;
				for (var root$190 = firstScheduledRoot; null !== root$190;) {
					if (!onlyLegacy) if (0 !== syncTransitionLanes) {
						var pendingLanes = root$190.pendingLanes;
						if (0 === pendingLanes) var JSCompiler_inline_result = 0;
						else {
							var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
							JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
							JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
							JSCompiler_inline_result = JSCompiler_inline_result & 0xc000095 ? JSCompiler_inline_result & 0xc000095 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
						}
						0 !== JSCompiler_inline_result && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					} else JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root$190, root$190 === workInProgressRoot ? JSCompiler_inline_result : 0, null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
					root$190 = root$190.next;
				}
			} while (didPerformSomeWork);
			isFlushingWork = !1;
		}
	}
	function processRootScheduleInImmediateTask() {
		processRootScheduleInMicrotask();
	}
	function processRootScheduleInMicrotask() {
		mightHavePendingSyncWork = didScheduleMicrotask = !1;
		var syncTransitionLanes = 0;
		0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
		for (var currentTime = now(), prev = null, root = firstScheduledRoot; null !== root;) {
			var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
			if (0 === nextLanes) root.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
			else if (prev = root, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3)) mightHavePendingSyncWork = !0;
			root = next;
		}
		0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
		0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
	}
	function scheduleTaskForRootDuringMicrotask(root, currentTime) {
		for (var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes, expirationTimes = root.expirationTimes, lanes = root.pendingLanes & -62914561; 0 < lanes;) {
			var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
			if (-1 === expirationTime) {
				if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes)) expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
			} else expirationTime <= currentTime && (root.expiredLanes |= lane);
			lanes &= ~lane;
		}
		currentTime = workInProgressRoot;
		suspendedLanes = workInProgressRootRenderLanes;
		suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		pingedLanes = root.callbackNode;
		if (0 === suspendedLanes || root === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
		if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root, suspendedLanes)) {
			currentTime = suspendedLanes & -suspendedLanes;
			if (currentTime === root.callbackPriority) return currentTime;
			null !== pingedLanes && cancelCallback$1(pingedLanes);
			switch (lanesToEventPriority(suspendedLanes)) {
				case 2:
				case 8:
					suspendedLanes = UserBlockingPriority;
					break;
				case 32:
					suspendedLanes = NormalPriority$1;
					break;
				case 268435456:
					suspendedLanes = IdlePriority;
					break;
				default: suspendedLanes = NormalPriority$1;
			}
			pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
			suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
			root.callbackPriority = currentTime;
			root.callbackNode = suspendedLanes;
			return currentTime;
		}
		null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
		root.callbackPriority = 2;
		root.callbackNode = null;
		return 2;
	}
	function performWorkOnRootViaSchedulerTask(root, didTimeout) {
		if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) return root.callbackNode = null, root.callbackPriority = 0, null;
		var originalCallbackNode = root.callbackNode;
		if (flushPendingEffects() && root.callbackNode !== originalCallbackNode) return null;
		var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
		workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
		if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
		performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
		scheduleTaskForRootDuringMicrotask(root, now());
		return null != root.callbackNode && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
	}
	function performSyncWorkOnRoot(root, lanes) {
		if (flushPendingEffects()) return null;
		performWorkOnRoot(root, lanes, !0);
	}
	function scheduleImmediateRootScheduleTask() {
		scheduleMicrotask(function() {
			0 !== (executionContext & 6) ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
		});
	}
	function requestTransitionLane() {
		if (0 === currentEventTransitionLane) {
			var actionScopeLane = currentEntangledLane;
			0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
			currentEventTransitionLane = actionScopeLane;
		}
		return currentEventTransitionLane;
	}
	function coerceFormActionProp(actionProp) {
		return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
	}
	function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
		if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
			var action = coerceFormActionProp((nativeEventTarget[internalPropsKey] || null).action), submitter = nativeEvent.submitter;
			submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
			var event = new SyntheticEvent("action", "action", null, nativeEvent, nativeEventTarget);
			dispatchQueue.push({
				event,
				listeners: [{
					instance: null,
					listener: function() {
						if (nativeEvent.defaultPrevented) {
							if (0 !== currentEventTransitionLane) {
								var formData = new FormData(nativeEventTarget, submitter);
								startHostTransition(maybeTargetInst, {
									pending: !0,
									data: formData,
									method: nativeEventTarget.method,
									action
								}, null, formData);
							}
						} else "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(maybeTargetInst, {
							pending: !0,
							data: formData,
							method: nativeEventTarget.method,
							action
						}, action, formData));
					},
					currentTarget: nativeEventTarget
				}]
			});
		}
	}
	for (var i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
		var eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667];
		registerSimpleEvent(eventName$jscomp$inline_1668.toLowerCase(), "on" + (eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1)));
	}
	registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
	registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
	registerSimpleEvent(ANIMATION_START, "onAnimationStart");
	registerSimpleEvent("dblclick", "onDoubleClick");
	registerSimpleEvent("focusin", "onFocus");
	registerSimpleEvent("focusout", "onBlur");
	registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
	registerSimpleEvent(TRANSITION_START, "onTransitionStart");
	registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
	registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
	registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
	registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
	registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
	registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
	registerTwoPhaseEvent("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
	registerTwoPhaseEvent("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
	registerTwoPhaseEvent("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]);
	registerTwoPhaseEvent("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
	registerTwoPhaseEvent("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" ");
	var nonDelegatedEvents = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes));
	function processDispatchQueue(dispatchQueue, eventSystemFlags) {
		eventSystemFlags = 0 !== (eventSystemFlags & 4);
		for (var i = 0; i < dispatchQueue.length; i++) {
			var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
			_dispatchQueue$i = _dispatchQueue$i.listeners;
			a: {
				var previousInstance = void 0;
				if (eventSystemFlags) for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
					var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
				else for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
					_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
					instance = _dispatchListeners$i.instance;
					currentTarget = _dispatchListeners$i.currentTarget;
					_dispatchListeners$i = _dispatchListeners$i.listener;
					if (instance !== previousInstance && event.isPropagationStopped()) break a;
					previousInstance = _dispatchListeners$i;
					event.currentTarget = currentTarget;
					try {
						previousInstance(event);
					} catch (error) {
						reportGlobalError(error);
					}
					event.currentTarget = null;
					previousInstance = instance;
				}
			}
		}
	}
	function listenToNonDelegatedEvent(domEventName, targetElement) {
		var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
		void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
		var listenerSetKey = domEventName + "__bubble";
		JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
	}
	function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
		var eventSystemFlags = 0;
		isCapturePhaseListener && (eventSystemFlags |= 4);
		addTrappedEventListener(target, domEventName, eventSystemFlags, isCapturePhaseListener);
	}
	var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
	function listenToAllSupportedEvents(rootContainerElement) {
		if (!rootContainerElement[listeningMarker]) {
			rootContainerElement[listeningMarker] = !0;
			allNativeEvents.forEach(function(domEventName) {
				"selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
			});
			var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
			null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
		}
	}
	function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
		switch (getEventPriority(domEventName)) {
			case 2:
				var listenerWrapper = dispatchDiscreteEvent;
				break;
			case 8:
				listenerWrapper = dispatchContinuousEvent;
				break;
			default: listenerWrapper = dispatchEvent;
		}
		eventSystemFlags = listenerWrapper.bind(null, domEventName, eventSystemFlags, targetContainer);
		listenerWrapper = void 0;
		!passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = !0);
		isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
			capture: !0,
			passive: listenerWrapper
		}) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, { passive: listenerWrapper }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
	}
	function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
		var ancestorInst = targetInst$jscomp$0;
		if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0) a: for (;;) {
			if (null === targetInst$jscomp$0) return;
			var nodeTag = targetInst$jscomp$0.tag;
			if (3 === nodeTag || 4 === nodeTag) {
				var container = targetInst$jscomp$0.stateNode.containerInfo;
				if (container === targetContainer) break;
				if (4 === nodeTag) for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag;) {
					var grandTag = nodeTag.tag;
					if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer) return;
					nodeTag = nodeTag.return;
				}
				for (; null !== container;) {
					nodeTag = getClosestInstanceFromNode(container);
					if (null === nodeTag) return;
					grandTag = nodeTag.tag;
					if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
						targetInst$jscomp$0 = ancestorInst = nodeTag;
						continue a;
					}
					container = container.parentNode;
				}
			}
			targetInst$jscomp$0 = targetInst$jscomp$0.return;
		}
		batchedUpdates$1(function() {
			var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
			a: {
				var reactName = topLevelEventsToReactNames.get(domEventName);
				if (void 0 !== reactName) {
					var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
					switch (domEventName) {
						case "keypress": if (0 === getEventCharCode(nativeEvent)) break a;
						case "keydown":
						case "keyup":
							SyntheticEventCtor = SyntheticKeyboardEvent;
							break;
						case "focusin":
							reactEventType = "focus";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "focusout":
							reactEventType = "blur";
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "beforeblur":
						case "afterblur":
							SyntheticEventCtor = SyntheticFocusEvent;
							break;
						case "click": if (2 === nativeEvent.button) break a;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							SyntheticEventCtor = SyntheticMouseEvent;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							SyntheticEventCtor = SyntheticDragEvent;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							SyntheticEventCtor = SyntheticTouchEvent;
							break;
						case ANIMATION_END:
						case ANIMATION_ITERATION:
						case ANIMATION_START:
							SyntheticEventCtor = SyntheticAnimationEvent;
							break;
						case TRANSITION_END:
							SyntheticEventCtor = SyntheticTransitionEvent;
							break;
						case "scroll":
						case "scrollend":
							SyntheticEventCtor = SyntheticUIEvent;
							break;
						case "wheel":
							SyntheticEventCtor = SyntheticWheelEvent;
							break;
						case "copy":
						case "cut":
						case "paste":
							SyntheticEventCtor = SyntheticClipboardEvent;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							SyntheticEventCtor = SyntheticPointerEvent;
							break;
						case "submit":
							SyntheticEventCtor = SyntheticSubmitEvent;
							break;
						case "toggle":
						case "beforetoggle": SyntheticEventCtor = SyntheticToggleEvent;
					}
					var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
					inCapturePhase = [];
					for (var instance = targetInst, lastHostComponent; null !== instance;) {
						var _instance = instance;
						lastHostComponent = _instance.stateNode;
						_instance = _instance.tag;
						5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(createDispatchListener(instance, _instance, lastHostComponent)));
						if (accumulateTargetOnly) break;
						instance = instance.return;
					}
					0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(reactName, reactEventType, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: reactName,
						listeners: inCapturePhase
					}));
				}
			}
			if (0 === (eventSystemFlags & 7)) {
				a: {
					SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
					reactName = "mouseout" === domEventName || "pointerout" === domEventName;
					if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey])) break a;
					if (reactName || SyntheticEventCtor) {
						reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
						if (reactName) {
							if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase)) SyntheticEventCtor = null;
						} else reactName = null, SyntheticEventCtor = targetInst;
						if (reactName !== SyntheticEventCtor) {
							inCapturePhase = SyntheticMouseEvent;
							_instance = "onMouseLeave";
							reactEventName = "onMouseEnter";
							instance = "mouse";
							if ("pointerout" === domEventName || "pointerover" === domEventName) inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
							accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
							lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
							reactEventType = new inCapturePhase(_instance, instance + "leave", reactName, nativeEvent, nativeEventTarget);
							reactEventType.target = accumulateTargetOnly;
							reactEventType.relatedTarget = lastHostComponent;
							_instance = null;
							getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(reactEventName, instance + "enter", SyntheticEventCtor, nativeEvent, nativeEventTarget), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
							accumulateTargetOnly = _instance;
							inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(reactName, SyntheticEventCtor, getParent) : null;
							null !== reactName && accumulateEnterLeaveListenersForEvent(dispatchQueue, reactEventType, reactName, inCapturePhase, !1);
							null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(dispatchQueue, accumulateTargetOnly, SyntheticEventCtor, inCapturePhase, !0);
						}
					}
				}
				a: {
					reactName = targetInst ? getNodeFromInstance(targetInst) : window;
					SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
					if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type) var getTargetInstFunc = getTargetInstForChangeEvent;
					else if (isTextInputElement(reactName)) if (isInputEventSupported) getTargetInstFunc = getTargetInstForInputOrChangeEvent;
					else {
						getTargetInstFunc = getTargetInstForInputEventPolyfill;
						var handleEventFunc = handleEventsForInputEventPolyfill;
					}
					else SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
					if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
						createAndAccumulateChangeEvent(dispatchQueue, getTargetInstFunc, nativeEvent, nativeEventTarget);
						break a;
					}
					handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
				}
				handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
				switch (domEventName) {
					case "focusin":
						if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable) activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
						break;
					case "focusout":
						lastSelection = activeElementInst = activeElement = null;
						break;
					case "mousedown":
						mouseDown = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						mouseDown = !1;
						constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
						break;
					case "selectionchange": if (skipSelectionChangeEvent) break;
					case "keydown":
					case "keyup": constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
				}
				var fallbackData;
				if (canUseCompositionEvent) b: {
					switch (domEventName) {
						case "compositionstart":
							var eventType = "onCompositionStart";
							break b;
						case "compositionend":
							eventType = "onCompositionEnd";
							break b;
						case "compositionupdate":
							eventType = "onCompositionUpdate";
							break b;
					}
					eventType = void 0;
				}
				else isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
				eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(eventType, domEventName, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: eventType,
					listeners: handleEventFunc
				}), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
				if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent("onBeforeInput", "beforeinput", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
					event: handleEventFunc,
					listeners: eventType
				}), handleEventFunc.data = fallbackData);
				extractEvents$1(dispatchQueue, domEventName, targetInst, nativeEvent, nativeEventTarget);
			}
			processDispatchQueue(dispatchQueue, eventSystemFlags);
		});
	}
	function createDispatchListener(instance, listener, currentTarget) {
		return {
			instance,
			listener,
			currentTarget
		};
	}
	function accumulateTwoPhaseListeners(targetFiber, reactName) {
		for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber;) {
			var _instance2 = targetFiber, stateNode = _instance2.stateNode;
			_instance2 = _instance2.tag;
			5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(createDispatchListener(targetFiber, _instance2, stateNode)), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(createDispatchListener(targetFiber, _instance2, stateNode)));
			if (3 === targetFiber.tag) return listeners;
			targetFiber = targetFiber.return;
		}
		return [];
	}
	function getParent(inst) {
		if (null === inst) return null;
		do
			inst = inst.return;
		while (inst && 5 !== inst.tag && 27 !== inst.tag);
		return inst ? inst : null;
	}
	function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
		for (var registrationName = event._reactName, listeners = []; null !== target && target !== common;) {
			var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
			_instance3 = _instance3.tag;
			if (null !== alternate && alternate === common) break;
			5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(createDispatchListener(target, stateNode, alternate))) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(createDispatchListener(target, stateNode, alternate))));
			target = target.return;
		}
		0 !== listeners.length && dispatchQueue.push({
			event,
			listeners
		});
	}
	var NORMALIZE_NEWLINES_REGEX = /\r\n?/g;
	var NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
	function normalizeMarkupForTextOrAttribute(markup) {
		return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
	}
	function checkForUnmatchedText(serverText, clientText) {
		clientText = normalizeMarkupForTextOrAttribute(clientText);
		return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
	}
	function setProp(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "children":
				if ("string" === typeof value) "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) "body" !== tag && setTextContent(domElement, "" + value);
				else return;
				break;
			case "className":
				setValueForKnownAttribute(domElement, "class", value);
				break;
			case "tabIndex":
				setValueForKnownAttribute(domElement, "tabindex", value);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				setValueForKnownAttribute(domElement, key, value);
				break;
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "data": if ("object" !== tag) {
				setValueForKnownAttribute(domElement, "data", value);
				break;
			}
			case "src":
			case "href":
				if ("" === value && ("a" !== tag || "href" !== key)) {
					domElement.removeAttribute(key);
					break;
				}
				if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "action":
			case "formAction":
				if ("function" === typeof value) {
					domElement.setAttribute(key, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				} else "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(domElement, tag, "formEncType", props.formEncType, props, null), setProp(domElement, tag, "formMethod", props.formMethod, props, null), setProp(domElement, tag, "formTarget", props.formTarget, props, null)) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
				if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
					domElement.removeAttribute(key);
					break;
				}
				value = sanitizeURL(value);
				domElement.setAttribute(key, value);
				break;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "multiple":
				domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "muted":
				domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref": break;
			case "autoFocus": break;
			case "xlinkHref":
				if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
					domElement.removeAttribute("xlink:href");
					break;
				}
				key = sanitizeURL(value);
				domElement.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", key);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
				break;
			case "capture":
			case "download":
				!0 === value ? domElement.setAttribute(key, "") : !1 !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
				break;
			case "rowSpan":
			case "start":
				null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
				break;
			case "popover":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				setValueForAttribute(domElement, "popover", value);
				break;
			case "xlinkActuate":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:actuate", value);
				break;
			case "xlinkArcrole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:arcrole", value);
				break;
			case "xlinkRole":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:role", value);
				break;
			case "xlinkShow":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:show", value);
				break;
			case "xlinkTitle":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:title", value);
				break;
			case "xlinkType":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:type", value);
				break;
			case "xmlBase":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:base", value);
				break;
			case "xmlLang":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:lang", value);
				break;
			case "xmlSpace":
				setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:space", value);
				break;
			case "is":
				setValueForAttribute(domElement, "is", value);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1]) key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
			else return;
		}
		viewTransitionMutationContext = !0;
	}
	function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
		switch (key) {
			case "style":
				setValueForStyles(domElement, value, prevValue);
				return;
			case "dangerouslySetInnerHTML":
				if (null != value) {
					if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
					key = value.__html;
					if (null != key) {
						if (null != props.children) throw Error(formatProdErrorMessage(60));
						(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
					}
				}
				break;
			case "children":
				if ("string" === typeof value) setTextContent(domElement, value);
				else if ("number" === typeof value || "bigint" === typeof value) setTextContent(domElement, "" + value);
				else return;
				break;
			case "onScroll":
				null != value && listenToNonDelegatedEvent("scroll", domElement);
				return;
			case "onScrollEnd":
				null != value && listenToNonDelegatedEvent("scrollend", domElement);
				return;
			case "onClick":
				null != value && (domElement.onclick = noop$1);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref": return;
			case "innerText":
			case "textContent": return;
			default:
				if (!registrationNameDependencies.hasOwnProperty(key)) a: {
					if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
						"function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
						domElement.addEventListener(prevValue, value, props);
						break a;
					}
					viewTransitionMutationContext = !0;
					key in domElement ? domElement[key] = value : !0 === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
				}
				return;
		}
		viewTransitionMutationContext = !0;
	}
	function setInitialProperties(domElement, tag, props) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				var hasSrc = !1, hasSrcSet = !1, propKey;
				for (propKey in props) if (props.hasOwnProperty(propKey)) {
					var propValue = props[propKey];
					if (null != propValue) switch (propKey) {
						case "src":
							hasSrc = !0;
							break;
						case "srcSet":
							hasSrcSet = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
						default: setProp(domElement, tag, propKey, propValue, props, null);
					}
				}
				hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
				hasSrc && setProp(domElement, tag, "src", props.src, props, null);
				return;
			case "input":
				listenToNonDelegatedEvent("invalid", domElement);
				var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
				for (hasSrc in props) if (props.hasOwnProperty(hasSrc)) {
					var propValue$204 = props[hasSrc];
					if (null != propValue$204) switch (hasSrc) {
						case "name":
							hasSrcSet = propValue$204;
							break;
						case "type":
							propValue = propValue$204;
							break;
						case "checked":
							checked = propValue$204;
							break;
						case "defaultChecked":
							defaultChecked = propValue$204;
							break;
						case "value":
							propKey = propValue$204;
							break;
						case "defaultValue":
							defaultValue = propValue$204;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propValue$204) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: setProp(domElement, tag, hasSrc, propValue$204, props, null);
					}
				}
				initInput(domElement, propKey, defaultValue, checked, defaultChecked, propValue, hasSrcSet, !1);
				return;
			case "select":
				listenToNonDelegatedEvent("invalid", domElement);
				hasSrc = propValue = propKey = null;
				for (hasSrcSet in props) if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue)) switch (hasSrcSet) {
					case "value":
						propKey = defaultValue;
						break;
					case "defaultValue":
						propValue = defaultValue;
						break;
					case "multiple": hasSrc = defaultValue;
					default: setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
				}
				tag = propKey;
				props = propValue;
				domElement.multiple = !!hasSrc;
				null != tag ? updateOptions(domElement, !!hasSrc, tag, !1) : null != props && updateOptions(domElement, !!hasSrc, props, !0);
				return;
			case "textarea":
				listenToNonDelegatedEvent("invalid", domElement);
				propKey = hasSrcSet = hasSrc = null;
				for (propValue in props) if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue)) switch (propValue) {
					case "value":
						hasSrc = defaultValue;
						break;
					case "defaultValue":
						hasSrcSet = defaultValue;
						break;
					case "children":
						propKey = defaultValue;
						break;
					case "dangerouslySetInnerHTML":
						if (null != defaultValue) throw Error(formatProdErrorMessage(91));
						break;
					default: setProp(domElement, tag, propValue, defaultValue, props, null);
				}
				initTextarea(domElement, hasSrc, hasSrcSet, propKey);
				return;
			case "option":
				for (checked in props) if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc)) switch (checked) {
					case "selected":
						domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
						break;
					default: setProp(domElement, tag, checked, hasSrc, props, null);
				}
				return;
			case "dialog":
				listenToNonDelegatedEvent("beforetoggle", domElement);
				listenToNonDelegatedEvent("toggle", domElement);
				listenToNonDelegatedEvent("cancel", domElement);
				listenToNonDelegatedEvent("close", domElement);
				break;
			case "iframe":
			case "object":
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "video":
			case "audio":
				for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++) listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
				break;
			case "image":
				listenToNonDelegatedEvent("error", domElement);
				listenToNonDelegatedEvent("load", domElement);
				break;
			case "details":
				listenToNonDelegatedEvent("toggle", domElement);
				break;
			case "embed":
			case "source":
			case "link": listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (defaultChecked in props) if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc)) switch (defaultChecked) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
					default: setProp(domElement, tag, defaultChecked, hasSrc, props, null);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (propValue$204 in props) props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(domElement, tag, propValue$204, hasSrc, props, void 0));
				return;
			}
		}
		for (defaultValue in props) props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
	}
	var emptyProps = {};
	function updateProperties(domElement, tag, lastProps, nextProps) {
		switch (tag) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
				for (propKey in lastProps) {
					var lastProp = lastProps[propKey];
					if (lastProps.hasOwnProperty(propKey) && null != lastProp) switch (propKey) {
						case "checked": break;
						case "value": break;
						case "defaultValue": lastDefaultValue = lastProp;
						default: nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
					}
				}
				for (var propKey$221 in nextProps) {
					var propKey = nextProps[propKey$221];
					lastProp = lastProps[propKey$221];
					if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp)) switch (propKey$221) {
						case "type":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							type = propKey;
							break;
						case "name":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							name = propKey;
							break;
						case "checked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							checked = propKey;
							break;
						case "defaultChecked":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultChecked = propKey;
							break;
						case "value":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							value = propKey;
							break;
						case "defaultValue":
							propKey !== lastProp && (viewTransitionMutationContext = !0);
							defaultValue = propKey;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propKey) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: propKey !== lastProp && setProp(domElement, tag, propKey$221, propKey, nextProps, lastProp);
					}
				}
				updateInput(domElement, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name);
				return;
			case "select":
				propKey = value = defaultValue = propKey$221 = null;
				for (type in lastProps) if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue) switch (type) {
					case "value": break;
					case "multiple": propKey = lastDefaultValue;
					default: nextProps.hasOwnProperty(type) || setProp(domElement, tag, type, null, nextProps, lastDefaultValue);
				}
				for (name in nextProps) if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue)) switch (name) {
					case "value":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						propKey$221 = type;
						break;
					case "defaultValue":
						type !== lastDefaultValue && (viewTransitionMutationContext = !0);
						defaultValue = type;
						break;
					case "multiple": type !== lastDefaultValue && (viewTransitionMutationContext = !0), value = type;
					default: type !== lastDefaultValue && setProp(domElement, tag, name, type, nextProps, lastDefaultValue);
				}
				tag = defaultValue;
				lastProps = value;
				nextProps = propKey;
				null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, !1) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
				return;
			case "textarea":
				propKey = propKey$221 = null;
				for (defaultValue in lastProps) if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue)) switch (defaultValue) {
					case "value": break;
					case "children": break;
					default: setProp(domElement, tag, defaultValue, null, nextProps, name);
				}
				for (value in nextProps) if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type)) switch (value) {
					case "value":
						name !== type && (viewTransitionMutationContext = !0);
						propKey$221 = name;
						break;
					case "defaultValue":
						name !== type && (viewTransitionMutationContext = !0);
						propKey = name;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (null != name) throw Error(formatProdErrorMessage(91));
						break;
					default: name !== type && setProp(domElement, tag, value, name, nextProps, type);
				}
				updateTextarea(domElement, propKey$221, propKey);
				return;
			case "option":
				for (var propKey$237 in lastProps) if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237)) switch (propKey$237) {
					case "selected":
						domElement.selected = !1;
						break;
					default: setProp(domElement, tag, propKey$237, null, nextProps, propKey$221);
				}
				for (lastDefaultValue in nextProps) if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (lastDefaultValue) {
					case "selected":
						propKey$221 !== propKey && (viewTransitionMutationContext = !0);
						domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
						break;
					default: setProp(domElement, tag, lastDefaultValue, propKey$221, nextProps, propKey);
				}
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var propKey$242 in lastProps) propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
				for (checked in nextProps) if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (checked) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (null != propKey$221) throw Error(formatProdErrorMessage(137, tag));
						break;
					default: setProp(domElement, tag, checked, propKey$221, nextProps, propKey);
				}
				return;
			default: if (isCustomElement(tag)) {
				for (var propKey$247 in lastProps) propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(domElement, tag, propKey$247, void 0, nextProps, propKey$221);
				for (defaultChecked in nextProps) propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(domElement, tag, defaultChecked, propKey$221, nextProps, propKey);
				return;
			}
		}
		for (var propKey$252 in lastProps) propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
		for (lastProp in nextProps) propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
	}
	function isLikelyStaticResource(initiatorType) {
		switch (initiatorType) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	function estimateBandwidth() {
		if ("function" === typeof performance.getEntriesByType) {
			for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
				var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
				if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
					initiatorType = 0;
					duration = entry.responseEnd;
					for (i += 1; i < resourceEntries.length; i++) {
						var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
						if (overlapStartTime > duration) break;
						var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
						overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
					}
					--i;
					bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
					count++;
					if (10 < count) break;
				}
			}
			if (0 < count) return bits / count / 1e6;
		}
		return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
	}
	var eventsEnabled = null;
	var selectionInformation = null;
	function getOwnerDocumentFromRootContainer(rootContainerElement) {
		return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
	}
	function getOwnHostContext(namespaceURI) {
		switch (namespaceURI) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function getChildHostContextProd(parentNamespace, type) {
		if (0 === parentNamespace) switch (type) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
	}
	function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
		rootContainerInstance = getOwnerDocumentFromRootContainer(rootContainerInstance).createElement(type);
		rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
		rootContainerInstance[internalPropsKey] = props;
		setInitialProperties(rootContainerInstance, type, props);
		markNodeAsHoistable(rootContainerInstance);
		return rootContainerInstance;
	}
	function shouldSetTextContent(type, props) {
		return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
	}
	var currentPopstateTransitionEvent = null;
	function shouldAttemptEagerTransition() {
		var event = window.event;
		if (event && "popstate" === event.type) {
			if (event === currentPopstateTransitionEvent) return !1;
			currentPopstateTransitionEvent = event;
			return !0;
		}
		currentPopstateTransitionEvent = null;
		return !1;
	}
	var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0;
	var cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0;
	var localPromise = "function" === typeof Promise ? Promise : void 0;
	var localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout;
	var scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
		return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
	} : scheduleTimeout;
	function handleErrorInNextTick(error) {
		setTimeout(function() {
			throw error;
		});
	}
	function isSingletonScope(type) {
		return "head" === type;
	}
	function clearHydrationBoundary(parentInstance, hydrationInstance) {
		var node = hydrationInstance, depth = 0;
		do {
			var nextNode = node.nextSibling;
			parentInstance.removeChild(node);
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node || "/&" === node) {
				if (0 === depth) {
					parentInstance.removeChild(nextNode);
					retryIfBlockedOn(hydrationInstance);
					return;
				}
				depth--;
			} else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node) depth++;
			else if ("html" === node) clearSingletonPreambleContribution(parentInstance.ownerDocument.documentElement);
			else if ("head" === node) {
				node = parentInstance.ownerDocument.head;
				clearSingletonPreambleContribution(node);
				for (var node$jscomp$0 = node.firstChild; node$jscomp$0;) {
					var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
					node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
					node$jscomp$0 = nextNode$jscomp$0;
				}
			} else "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
			node = nextNode;
		} while (node);
		retryIfBlockedOn(hydrationInstance);
	}
	function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
		var node = suspenseInstance;
		suspenseInstance = 0;
		do {
			var nextNode = node.nextSibling;
			1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
			if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node) if (0 === suspenseInstance) break;
			else suspenseInstance--;
			else "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
			node = nextNode;
		} while (node);
	}
	function applyViewTransitionName(instance, name, className) {
		name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
		instance.style.viewTransitionName = name;
		null != className && (instance.style.viewTransitionClass = className);
		className = getComputedStyle(instance);
		if ("inline" === className.display) {
			name = instance.getClientRects();
			if (1 === name.length) var JSCompiler_inline_result = 1;
			else for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
				var rect = name[i];
				0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
			}
			1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
		}
	}
	function restoreViewTransitionName(instance, props) {
		instance = instance.style;
		props = props.style;
		var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
		instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
		instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
		"inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
	}
	function createMeasurement(rect, computedStyle, element) {
		element = element.ownerDocument.defaultView;
		return {
			rect,
			abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
			clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
			view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
		};
	}
	function measureInstance(instance) {
		return createMeasurement(instance.getBoundingClientRect(), getComputedStyle(instance), instance);
	}
	function measureClonedInstance(instance) {
		var measuredRect = instance.getBoundingClientRect();
		measuredRect = new DOMRect(measuredRect.x + 2e4, measuredRect.y + 2e4, measuredRect.width, measuredRect.height);
		var computedStyle = getComputedStyle(instance);
		return createMeasurement(measuredRect, computedStyle, instance);
	}
	function forceLayout(ownerDocument) {
		return ownerDocument.documentElement.clientHeight;
	}
	function waitForImageToLoad(resolve) {
		this.addEventListener("load", resolve);
		this.addEventListener("error", resolve);
	}
	function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
		var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
		try {
			var transition = ownerDocument.startViewTransition({
				update: function() {
					var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
					mutationCallback();
					var blockingPromises = [];
					"loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
					previousFontLoadingStatus = blockingPromises.length;
					if (null !== suspendedState) for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
						var suspenseyImage = suspenseyImages[i];
						if (!suspenseyImage.complete) {
							var rect = suspenseyImage.getBoundingClientRect();
							if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
								imgBytes += estimateImageBytes(suspenseyImage);
								if (imgBytes > estimatedBytesWithinLimit) {
									blockingPromises.length = previousFontLoadingStatus;
									break;
								}
								suspenseyImage = new Promise(waitForImageToLoad.bind(suspenseyImage));
								blockingPromises.push(suspenseyImage);
							}
						}
					}
					if (0 < blockingPromises.length) return ownerWindow = Promise.race([Promise.all(blockingPromises), new Promise(function(resolve) {
						return setTimeout(resolve, 500);
					})]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
					layoutCallback();
					if (pendingNavigation) return pendingNavigation.finished.then(afterMutationCallback, afterMutationCallback);
					afterMutationCallback();
				},
				types: transitionTypes
			});
			ownerDocument.__reactViewTransition = transition;
			var viewTransitionAnimations = [];
			transition.ready.then(function() {
				for (var animations = ownerDocument.documentElement.getAnimations({ subtree: !0 }), i = 0; i < animations.length; i++) {
					var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
					if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
						viewTransitionAnimations.push(animation);
						animation = effect.getKeyframes();
						for (var height = pseudoElement = void 0, unchangedDimensions = !0, j = 0; j < animation.length; j++) {
							var keyframe = animation[j], w = keyframe.width;
							if (void 0 === pseudoElement) pseudoElement = w;
							else if (pseudoElement !== w) {
								unchangedDimensions = !1;
								break;
							}
							w = keyframe.height;
							if (void 0 === height) height = w;
							else if (height !== w) {
								unchangedDimensions = !1;
								break;
							}
							delete keyframe.width;
							delete keyframe.height;
							"none" === keyframe.transform && delete keyframe.transform;
						}
						unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(effect.target, effect.pseudoElement), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
					}
				}
				spawnedWorkCallback();
			}, function(error) {
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				try {
					if ("object" === typeof error && null !== error) switch (error.name) {
						case "InvalidStateError": if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message) error = null;
					}
					null !== error && errorCallback(error);
				} finally {
					mutationCallback(), layoutCallback(), spawnedWorkCallback();
				}
			});
			transition.finished.finally(function() {
				for (var i = 0; i < viewTransitionAnimations.length; i++) viewTransitionAnimations[i].cancel();
				ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
				passiveCallback();
			});
			return transition;
		} catch (x) {
			return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
		}
	}
	function ViewTransitionPseudoElement(pseudo, name) {
		this._scope = document.documentElement;
		this._selector = "::view-transition-" + pseudo + "(" + name + ")";
	}
	ViewTransitionPseudoElement.prototype.animate = function(keyframes, options) {
		options = "number" === typeof options ? { duration: options } : assign({}, options);
		options.pseudoElement = this._selector;
		return this._scope.animate(keyframes, options);
	};
	ViewTransitionPseudoElement.prototype.getAnimations = function() {
		for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: !0 }), result = [], i = 0; i < animations.length; i++) {
			var effect = animations[i].effect;
			null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
		}
		return result;
	};
	ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	};
	function createViewTransitionInstance(name) {
		return {
			name,
			group: new ViewTransitionPseudoElement("group", name),
			imagePair: new ViewTransitionPseudoElement("image-pair", name),
			old: new ViewTransitionPseudoElement("old", name),
			new: new ViewTransitionPseudoElement("new", name)
		};
	}
	function FragmentInstance(fragmentFiber) {
		this._fragmentFiber = fragmentFiber;
		this._observers = this._eventListeners = null;
	}
	FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
		var signal = null, cleanup = null;
		if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted)) return;
		null === this._eventListeners && (this._eventListeners = []);
		var listeners = this._eventListeners;
		if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
			var fragmentInstance = this, attachedListener = listener;
			null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && !0 === optionsOrUseCapture.once && (attachedListener = function(event) {
				fragmentInstance.removeEventListener(type, listener, optionsOrUseCapture);
				"function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
			});
			null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(fragmentInstance, type, listener, optionsOrUseCapture), signal.addEventListener("abort", cleanup, { once: !0 }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
			signal = getAttachOptions(optionsOrUseCapture);
			listeners.push({
				type,
				listener,
				optionsOrUseCapture,
				attachedListener,
				cleanup
			});
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, addEventListenerToChild, type, attachedListener, signal);
		}
		this._eventListeners = listeners;
	};
	function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).addEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
		var listeners = this._eventListeners;
		if (null !== listeners && (listener = indexOfEventListener(listeners, type, listener, optionsOrUseCapture), -1 !== listener)) {
			var _listeners$index = listeners[listener];
			optionsOrUseCapture = _listeners$index.attachedListener;
			var cleanup = _listeners$index.cleanup;
			_listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, removeEventListenerFromChild, type, optionsOrUseCapture, _listeners$index);
			listeners.splice(listener, 1);
			null !== cleanup && cleanup();
		}
	};
	function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
		getInstanceFromHostFiber(child).removeEventListener(type, listener, optionsOrUseCapture);
		return !1;
	}
	function getAttachOptions(opts) {
		return null != opts && "boolean" !== typeof opts && (!0 === opts.once || opts.signal instanceof AbortSignal) ? {
			capture: opts.capture,
			passive: opts.passive
		} : opts;
	}
	function normalizeListenerOptions(opts) {
		return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
	}
	function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
		if (0 === eventListeners.length) return -1;
		optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
		for (var i = 0; i < eventListeners.length; i++) {
			var item = eventListeners[i];
			if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture) return i;
		}
		return -1;
	}
	FragmentInstance.prototype.dispatchEvent = function(event) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return !0;
		parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
		var eventListeners = this._eventListeners;
		if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
			var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
			if (eventListeners) for (var i = 0; i < eventListeners.length; i++) {
				var _eventListeners$i = eventListeners[i];
				temp.addEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			}
			parentHostFiber.appendChild(temp);
			event = temp.dispatchEvent(event);
			if (eventListeners) for (i = 0; i < eventListeners.length; i++) _eventListeners$i = eventListeners[i], temp.removeEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
			parentHostFiber.removeChild(temp);
			return event;
		}
		return parentHostFiber.dispatchEvent(event);
	};
	FragmentInstance.prototype.focus = function(focusOptions) {
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, setFocusOnFiberIfFocusable, focusOptions, void 0, void 0);
	};
	function setFocusOnFiberIfFocusable(fiber, focusOptions) {
		if (6 === fiber.tag) return !1;
		fiber = getInstanceFromHostFiber(fiber);
		return setFocusIfFocusable(fiber, focusOptions);
	}
	FragmentInstance.prototype.focusLast = function(focusOptions) {
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, collectChildren, children, void 0, void 0);
		for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--);
	};
	function collectChildren(child, collection) {
		collection.push(child);
		return !1;
	}
	FragmentInstance.prototype.blur = function() {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, blurActiveElementWithinFragment, parentHostFiber, void 0, void 0));
	};
	function blurActiveElementWithinFragment(child, activeElement) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		return child === activeElement || child.contains(activeElement) ? (activeElement.blur(), !0) : !1;
	}
	FragmentInstance.prototype.observeUsing = function(observer) {
		null === this._observers && (this._observers = /* @__PURE__ */ new Set());
		this._observers.add(observer);
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, observeChild, observer, void 0, void 0);
	};
	function observeChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.observe(child);
		return !1;
	}
	FragmentInstance.prototype.unobserveUsing = function(observer) {
		var observers = this._observers;
		if (null !== observers && observers.has(observer)) {
			observers.delete(observer);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, unobserveChild, observer, void 0, void 0);
			for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
			}
			pendingIntersectionUnobserves.length = observers;
		}
	};
	function unobserveChild(child, observer) {
		if (6 === child.tag) return !1;
		child = getInstanceFromHostFiber(child);
		observer.unobserve(child);
		return !1;
	}
	var pendingIntersectionUnobserves = [];
	var intersectionUnobserveScheduled = !1;
	function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
		pendingIntersectionUnobserves.push({
			fragmentInstance,
			observer,
			instance
		});
		intersectionUnobserveScheduled || (intersectionUnobserveScheduled = !0, requestPostPaintCallback(function() {
			intersectionUnobserveScheduled = !1;
			var pending = pendingIntersectionUnobserves;
			pendingIntersectionUnobserves = [];
			for (var i = 0; i < pending.length; i++) {
				var item = pending[i];
				item.observer.unobserve(item.instance);
			}
		}));
	}
	FragmentInstance.prototype.getClientRects = function() {
		var rects = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectClientRects, rects, void 0, void 0);
		return rects;
	};
	function collectClientRects(child, rects) {
		if (6 === child.tag) {
			child = child.stateNode;
			var range = child.ownerDocument.createRange();
			range.selectNodeContents(child);
			rects.push.apply(rects, range.getClientRects());
		} else child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
		return !1;
	}
	FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
	};
	FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
		var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
		if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
		if (0 === children.length) {
			children = parentHostInstance;
			if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
				a: {
					for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber;) {
						if (4 === parentHostFiber.tag) {
							parentHostFiber = parentHostFiber.stateNode.containerInfo;
							break a;
						}
						if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag) break;
						parentHostFiber = parentHostFiber.return;
					}
					parentHostFiber = null;
				}
				null != parentHostFiber && (children = parentHostFiber);
			}
			parentHostFiber = this._fragmentFiber;
			var result = parentHostInstance = children.compareDocumentPosition(otherNode);
			children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(otherNode), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
			return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		parentHostFiber = getInstanceFromHostFiber(children[0]);
		result = getInstanceFromHostFiber(children[children.length - 1]);
		var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
		if (null == parentHostInstanceFromDOM) return Node.DOCUMENT_POSITION_DISCONNECTED;
		parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
		lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
		parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
		return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(parentHostFiber, this._fragmentFiber, children[0], children[children.length - 1], otherNode) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	};
	function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
		var otherFiber = getClosestInstanceFromNode(otherNode);
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
			if (precedingBoundaryFiber = !!otherFiber) a: {
				for (; null !== otherFiber;) {
					if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
						precedingBoundaryFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				precedingBoundaryFiber = !1;
			}
			return precedingBoundaryFiber;
		}
		if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
			if (null === otherFiber) return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
			a: {
				otherFiber = fragmentFiber;
				for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber;) {
					if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
						otherFiber = !0;
						break a;
					}
					otherFiber = otherFiber.return;
				}
				otherFiber = !1;
			}
			return otherFiber;
		}
		return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(precedingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberPrecedingCheck, otherFiber, precedingBoundaryFiber), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(followingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberFollowingCheck, otherFiber, followingBoundaryFiber), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : !1;
	}
	function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
		var range = textNode.ownerDocument.createRange();
		range.selectNodeContents(textNode);
		textNode = range.getBoundingClientRect();
		window.scrollTo(window.scrollX + textNode.left, resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight);
	}
	FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
		if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
		var children = [];
		traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
		var resolvedAlignToTop = !1 !== alignToTop;
		if (0 === children.length) {
			var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(this._fragmentFiber);
			hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
			if (null === hostSiblings) return;
			if (6 === hostSiblings.tag) {
				alignToTop = getInstanceFromHostFiber(hostSiblings);
				scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
				return;
			}
			hostSiblings = getInstanceFromHostFiber(hostSiblings);
			if (9 !== hostSiblings.nodeType) {
				if (11 === hostSiblings.nodeType) {
					resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
					null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
					return;
				}
				hostSiblings.scrollIntoView(alignToTop);
			}
		}
		for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length);) {
			var child = children[hostSiblings];
			6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
			hostSiblings += resolvedAlignToTop ? -1 : 1;
		}
	};
	function addFragmentHandleToFiber(child, fragmentInstance) {
		child = getInstanceFromHostFiber(child);
		addFragmentHandleToInstance(child, fragmentInstance);
		return !1;
	}
	function addFragmentHandleToInstance(instance, fragmentInstance) {
		instance.reactFragments ??= /* @__PURE__ */ new Set();
		instance.reactFragments.add(fragmentInstance);
	}
	function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
			var _eventListeners$i3 = eventListeners[i$jscomp$0];
			childInstance.addEventListener(_eventListeners$i3.type, _eventListeners$i3.attachedListener, getAttachOptions(_eventListeners$i3.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
				var pending = pendingIntersectionUnobserves[i];
				if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance) pendingIntersectionUnobserves[writeIdx++] = pending;
			}
			pendingIntersectionUnobserves.length = writeIdx;
			observer.observe(childInstance);
		}), addFragmentHandleToInstance(childInstance, fragmentInstance));
	}
	function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
		var eventListeners = fragmentInstance._eventListeners;
		if (null !== eventListeners) for (var i = 0; i < eventListeners.length; i++) {
			var _eventListeners$i4 = eventListeners[i];
			childInstance.removeEventListener(_eventListeners$i4.type, _eventListeners$i4.attachedListener, getAttachOptions(_eventListeners$i4.optionsOrUseCapture));
		}
		3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
			"string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(fragmentInstance, observer, childInstance) : observer.unobserve(childInstance);
		}), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
	}
	function clearContainerSparingly(container) {
		var nextNode = container.firstChild;
		nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
		for (; nextNode;) {
			var node = nextNode;
			nextNode = nextNode.nextSibling;
			switch (node.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					clearContainerSparingly(node);
					detachDeletedInstance(node);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if ("stylesheet" === node.rel.toLowerCase()) continue;
			}
			container.removeChild(node);
		}
	}
	function canHydrateInstance(instance, type, props, inRootOrSingleton) {
		for (; 1 === instance.nodeType;) {
			var anyProps = props;
			if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
				if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type)) break;
			} else if (!inRootOrSingleton) if ("input" === type && "hidden" === instance.type) {
				var name = null == anyProps.name ? null : "" + anyProps.name;
				if ("hidden" === anyProps.type && instance.getAttribute("name") === name) return instance;
			} else return instance;
			else if (!instance[internalHoistableMarker]) switch (type) {
				case "meta":
					if (!instance.hasAttribute("itemprop")) break;
					return instance;
				case "link":
					name = instance.getAttribute("rel");
					if ("stylesheet" === name && instance.hasAttribute("data-precedence")) break;
					else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title)) break;
					return instance;
				case "style":
					if (instance.hasAttribute("data-precedence")) break;
					return instance;
				case "script":
					name = instance.getAttribute("src");
					if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop")) break;
					return instance;
				default: return instance;
			}
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) break;
		}
		return null;
	}
	function canHydrateTextInstance(instance, text, inRootOrSingleton) {
		if ("" === text) return null;
		for (; 3 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
		for (; 8 !== instance.nodeType;) {
			if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
			instance = getNextHydratable(instance.nextSibling);
			if (null === instance) return null;
		}
		return instance;
	}
	function isSuspenseInstancePending(instance) {
		return "$?" === instance.data || "$~" === instance.data;
	}
	function isSuspenseInstanceFallback(instance) {
		return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
	}
	function registerSuspenseInstanceRetry(instance, callback) {
		var ownerDocument = instance.ownerDocument;
		if ("$~" === instance.data) instance._reactRetry = callback;
		else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState) callback();
		else {
			var listener = function() {
				callback();
				ownerDocument.removeEventListener("DOMContentLoaded", listener);
			};
			ownerDocument.addEventListener("DOMContentLoaded", listener);
			instance._reactRetry = listener;
		}
	}
	function getNextHydratable(node) {
		for (; null != node; node = node.nextSibling) {
			var nodeType = node.nodeType;
			if (1 === nodeType || 3 === nodeType) break;
			if (8 === nodeType) {
				nodeType = node.data;
				if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType) break;
				if ("/$" === nodeType || "/&" === nodeType) return null;
			}
		}
		return node;
	}
	var previousHydratableOnEnteringScopedSingleton = null;
	function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
		hydrationInstance = hydrationInstance.nextSibling;
		for (var depth = 0; hydrationInstance;) {
			if (8 === hydrationInstance.nodeType) {
				var data = hydrationInstance.data;
				if ("/$" === data || "/&" === data) {
					if (0 === depth) return getNextHydratable(hydrationInstance.nextSibling);
					depth--;
				} else "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
			}
			hydrationInstance = hydrationInstance.nextSibling;
		}
		return null;
	}
	function getParentHydrationBoundary(targetInstance) {
		targetInstance = targetInstance.previousSibling;
		for (var depth = 0; targetInstance;) {
			if (8 === targetInstance.nodeType) {
				var data = targetInstance.data;
				if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
					if (0 === depth) return targetInstance;
					depth--;
				} else "/$" !== data && "/&" !== data || depth++;
			}
			targetInstance = targetInstance.previousSibling;
		}
		return null;
	}
	function setFocusIfFocusable(node, focusOptions) {
		function handleFocus() {
			didFocus = !0;
		}
		if (node.ownerDocument.activeElement === node) return !0;
		var didFocus = !1;
		try {
			node.ownerDocument.addEventListener("focus", handleFocus, !0), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
		} finally {
			node.ownerDocument.removeEventListener("focus", handleFocus, !0);
		}
		return didFocus;
	}
	function requestPostPaintCallback(callback) {
		localRequestAnimationFrame(function() {
			localRequestAnimationFrame(function(time) {
				return callback(time);
			});
		});
	}
	function resolveSingletonInstance(type, props, rootContainerInstance) {
		props = getOwnerDocumentFromRootContainer(rootContainerInstance);
		switch (type) {
			case "html":
				type = props.documentElement;
				if (!type) throw Error(formatProdErrorMessage(452));
				return type;
			case "head":
				type = props.head;
				if (!type) throw Error(formatProdErrorMessage(453));
				return type;
			case "body":
				type = props.body;
				if (!type) throw Error(formatProdErrorMessage(454));
				return type;
			default: throw Error(formatProdErrorMessage(451));
		}
	}
	function releaseSingletonInstance(instance, type, props) {
		for (var propKey in props) {
			var propValue = props[propKey];
			props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
		}
		null != props.dangerouslySetInnerHTML && (instance.textContent = "");
		instance.onclick === noop$1 && (instance.onclick = null);
		detachDeletedInstance(instance);
	}
	function clearSingletonPreambleContribution(instance) {
		for (var attributes = instance.attributes; attributes.length;) instance.removeAttributeNode(attributes[0]);
		detachDeletedInstance(instance);
	}
	var preloadPropsMap = /* @__PURE__ */ new Map();
	var preconnectsSet = /* @__PURE__ */ new Set();
	function getHoistableRoot(container) {
		if ("function" === typeof container.getRootNode) {
			var rootNode = container.getRootNode();
			if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
		}
		return 9 === container.nodeType ? container : container.ownerDocument;
	}
	var previousDispatcher = ReactDOMSharedInternals.d;
	ReactDOMSharedInternals.d = {
		f: flushSyncWork,
		r: requestFormReset,
		D: prefetchDNS,
		C: preconnect,
		L: preload,
		m: preloadModule,
		X: preinitScript,
		S: preinitStyle,
		M: preinitModuleScript
	};
	function flushSyncWork() {
		var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
		return previousWasRendering || wasRendering;
	}
	function requestFormReset(form) {
		var formInst = getInstanceFromNode(form);
		null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
	}
	var globalDocument = "undefined" === typeof document ? null : document;
	function preconnectAs(rel, href, crossOrigin) {
		var ownerDocument = globalDocument;
		if (ownerDocument && "string" === typeof href && href) {
			var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
			limitedEscapedHref = "link[rel=\"" + rel + "\"][href=\"" + limitedEscapedHref + "\"]";
			"string" === typeof crossOrigin && (limitedEscapedHref += "[crossorigin=\"" + crossOrigin + "\"]");
			preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = {
				rel,
				crossOrigin,
				href
			}, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
		}
	}
	function prefetchDNS(href) {
		previousDispatcher.D(href);
		preconnectAs("dns-prefetch", href, null);
	}
	function preconnect(href, crossOrigin) {
		previousDispatcher.C(href, crossOrigin);
		preconnectAs("preconnect", href, crossOrigin);
	}
	function preload(href, as, options) {
		previousDispatcher.L(href, as, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href && as) {
			var preloadSelector = "link[rel=\"preload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"]";
			"image" === as ? options && options.imageSrcSet ? (preloadSelector += "[imagesrcset=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSrcSet) + "\"]", "string" === typeof options.imageSizes && (preloadSelector += "[imagesizes=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSizes) + "\"]")) : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]" : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]";
			var key = preloadSelector;
			switch (as) {
				case "style":
					key = getStyleKey(href);
					break;
				case "script": key = getScriptKey(href);
			}
			if (!(preloadPropsMap.has(key) || (href = assign({
				rel: "preload",
				href: "image" === as && options && options.imageSrcSet ? void 0 : href,
				as
			}, options), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
				var instance = ownerDocument.createElement("link");
				setInitialProperties(instance, "link", href);
				"style" === as && (instance[internalLoadPendingKey] = !0, instance.onload = instance.onerror = function() {
					clearPendingLoadOnNode(instance);
				});
				markNodeAsHoistable(instance);
				ownerDocument.head.appendChild(instance);
			}
		}
	}
	function preloadModule(href, options) {
		previousDispatcher.m(href, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var as = options && "string" === typeof options.as ? options.as : "script", preloadSelector = "link[rel=\"modulepreload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"][href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]", key = preloadSelector;
			switch (as) {
				case "audioworklet":
				case "paintworklet":
				case "serviceworker":
				case "sharedworker":
				case "worker":
				case "script": key = getScriptKey(href);
			}
			if (!preloadPropsMap.has(key) && (href = assign({
				rel: "modulepreload",
				href
			}, options), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
				switch (as) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": if (ownerDocument.querySelector(getScriptSelectorFromKey(key))) return;
				}
				as = ownerDocument.createElement("link");
				setInitialProperties(as, "link", href);
				markNodeAsHoistable(as);
				ownerDocument.head.appendChild(as);
			}
		}
	}
	function preinitStyle(href, precedence, options) {
		previousDispatcher.S(href, precedence, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && href) {
			var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
			precedence = precedence || "default";
			var resource = styles.get(key);
			if (!resource) {
				var state = {
					loading: 0,
					preload: null
				};
				if (resource = ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) state.loading = 5;
				else {
					href = assign({
						rel: "stylesheet",
						href,
						"data-precedence": precedence
					}, options);
					(options = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options);
					var link = resource = ownerDocument.createElement("link");
					markNodeAsHoistable(link);
					setInitialProperties(link, "link", href);
					link._p = new Promise(function(resolve, reject) {
						link.onload = resolve;
						link.onerror = reject;
					});
					link.addEventListener("load", function() {
						state.loading |= 1;
					});
					link.addEventListener("error", function() {
						state.loading |= 2;
					});
					state.loading |= 4;
					insertStylesheet(resource, precedence, ownerDocument);
				}
				resource = {
					type: "stylesheet",
					instance: resource,
					count: 1,
					state
				};
				styles.set(key, resource);
			}
		}
	}
	function preinitScript(src, options) {
		previousDispatcher.X(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function preinitModuleScript(src, options) {
		previousDispatcher.M(src, options);
		var ownerDocument = globalDocument;
		if (ownerDocument && src) {
			var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
			resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
				src,
				async: !0,
				type: "module"
			}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
				type: "script",
				instance: resource,
				count: 1,
				state: null
			}, scripts.set(key, resource));
		}
	}
	function getResource(type, currentProps, pendingProps, currentResource) {
		var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
		if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
		switch (type) {
			case "meta":
			case "title": return null;
			case "style": return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
					type = getStyleKey(pendingProps.href);
					var styles$268 = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, resource$269 = styles$268.get(type);
					resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(getStylesheetSelectorFromKey(type))) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
						rel: "preload",
						as: "style",
						href: pendingProps.href,
						crossOrigin: pendingProps.crossOrigin,
						integrity: pendingProps.integrity,
						media: pendingProps.media,
						hrefLang: pendingProps.hrefLang,
						referrerPolicy: pendingProps.referrerPolicy
					}, preloadPropsMap.set(type, styles$268)), preloadStylesheet(JSCompiler_inline_result, type, styles$268, resource$269.state)));
					if (currentProps && null === currentResource) throw Error(formatProdErrorMessage(528, ""));
					return resource$269;
				}
				if (currentProps && null !== currentResource) throw Error(formatProdErrorMessage(529, ""));
				return null;
			case "script": return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, currentProps.set(pendingProps, currentResource)), currentResource) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(formatProdErrorMessage(444, type));
		}
	}
	function getStyleKey(href) {
		return "href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"";
	}
	function getStylesheetSelectorFromKey(key) {
		return "link[rel=\"stylesheet\"][" + key + "]";
	}
	function stylesheetPropsFromRawProps(rawProps) {
		return assign({}, rawProps, {
			"data-precedence": rawProps.precedence,
			precedence: null
		});
	}
	function preloadStylesheet(ownerDocument, key, preloadProps, state) {
		if (key = ownerDocument.querySelector("link[rel=\"preload\"][as=\"style\"][" + key + "]")) {
			if (!0 !== key[internalLoadPendingKey]) {
				state.loading = 1;
				return;
			}
		} else key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = !0, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
		state.preload = key;
		key.addEventListener("load", function() {
			return state.loading |= 1;
		});
		key.addEventListener("error", function() {
			return state.loading |= 2;
		});
	}
	function getScriptKey(src) {
		return "[src=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(src) + "\"]";
	}
	function getScriptSelectorFromKey(key) {
		return "script[async]" + key;
	}
	function acquireResource(hoistableRoot, resource, props) {
		resource.count++;
		if (null === resource.instance) switch (resource.type) {
			case "style":
				var instance = hoistableRoot.querySelector("style[data-href~=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + "\"]");
				if (instance) return resource.instance = instance, markNodeAsHoistable(instance), instance;
				var styleProps = assign({}, props, {
					"data-href": props.href,
					"data-precedence": props.precedence,
					href: null,
					precedence: null
				});
				instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement("style");
				markNodeAsHoistable(instance);
				setInitialProperties(instance, "style", styleProps);
				insertStylesheet(instance, props.precedence, hoistableRoot);
				return resource.instance = instance;
			case "stylesheet":
				styleProps = getStyleKey(props.href);
				var instance$274 = hoistableRoot.querySelector(getStylesheetSelectorFromKey(styleProps));
				if (instance$274) return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
				instance = stylesheetPropsFromRawProps(props);
				(styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
				instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
				markNodeAsHoistable(instance$274);
				var linkInstance = instance$274;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance$274, "link", instance);
				resource.state.loading |= 4;
				insertStylesheet(instance$274, props.precedence, hoistableRoot);
				return resource.instance = instance$274;
			case "script":
				instance$274 = getScriptKey(props.src);
				if (styleProps = hoistableRoot.querySelector(getScriptSelectorFromKey(instance$274))) return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
				instance = props;
				if (styleProps = preloadPropsMap.get(instance$274)) instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
				hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
				styleProps = hoistableRoot.createElement("script");
				markNodeAsHoistable(styleProps);
				setInitialProperties(styleProps, "link", instance);
				hoistableRoot.head.appendChild(styleProps);
				return resource.instance = styleProps;
			case "void": return null;
			default: throw Error(formatProdErrorMessage(443, resource.type));
		}
		else "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
		return resource.instance;
	}
	function insertStylesheet(instance, precedence, root) {
		for (var nodes = root.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (node.dataset.precedence === precedence) prior = node;
			else if (prior !== last) break;
		}
		prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root.nodeType ? root.head : root, precedence.insertBefore(instance, precedence.firstChild));
	}
	function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
		stylesheetProps.crossOrigin ??= preloadProps.crossOrigin;
		stylesheetProps.referrerPolicy ??= preloadProps.referrerPolicy;
		stylesheetProps.title ??= preloadProps.title;
	}
	function adoptPreloadPropsForScript(scriptProps, preloadProps) {
		scriptProps.crossOrigin ??= preloadProps.crossOrigin;
		scriptProps.referrerPolicy ??= preloadProps.referrerPolicy;
		scriptProps.integrity ??= preloadProps.integrity;
	}
	var tagCaches = null;
	function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
		if (null === tagCaches) {
			var cache = /* @__PURE__ */ new Map();
			var caches = tagCaches = /* @__PURE__ */ new Map();
			caches.set(ownerDocument, cache);
		} else caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
		if (cache.has(type)) return cache;
		cache.set(type, null);
		ownerDocument = ownerDocument.getElementsByTagName(type);
		for (caches = 0; caches < ownerDocument.length; caches++) {
			var node = ownerDocument[caches];
			if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
				var nodeKey = node.getAttribute(keyAttribute) || "";
				nodeKey = type + nodeKey;
				var existing = cache.get(nodeKey);
				existing ? existing.push(node) : cache.set(nodeKey, [node]);
			}
		}
		return cache;
	}
	function mountHoistable(hoistableRoot, type, instance) {
		hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
		hoistableRoot.head.insertBefore(instance, "title" === type ? hoistableRoot.querySelector("head > title") : null);
	}
	function isHostHoistableType(type, props, hostContext) {
		if (1 === hostContext || null != props.itemProp) return !1;
		switch (type) {
			case "meta":
			case "title": return !0;
			case "style":
				if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href) break;
				return !0;
			case "link":
				if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError) break;
				switch (props.rel) {
					case "stylesheet": return type = props.disabled, "string" === typeof props.precedence && null == type;
					default: return !0;
				}
			case "script": if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src) return !0;
		}
		return !1;
	}
	function maySuspendCommit(type, props) {
		return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
	}
	function preloadResource(resource) {
		return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? !1 : !0;
	}
	function estimateImageBytes(instance) {
		return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * .25;
	}
	function suspendInstance(state, instance) {
		"function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
	}
	function suspendResource(state, hoistableRoot, resource, props) {
		if ("stylesheet" === resource.type && ("string" !== typeof props.media || !1 !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
			if (null === resource.instance) {
				var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(getStylesheetSelectorFromKey(key));
				if (instance) {
					hoistableRoot = instance._p;
					null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
					resource.state.loading |= 4;
					resource.instance = instance;
					markNodeAsHoistable(instance);
					return;
				}
				instance = hoistableRoot.ownerDocument || hoistableRoot;
				props = stylesheetPropsFromRawProps(props);
				(key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
				instance = instance.createElement("link");
				markNodeAsHoistable(instance);
				var linkInstance = instance;
				linkInstance._p = new Promise(function(resolve, reject) {
					linkInstance.onload = resolve;
					linkInstance.onerror = reject;
				});
				setInitialProperties(instance, "link", props);
				resource.instance = instance;
			}
			null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
			state.stylesheets.set(resource, hoistableRoot);
			(hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
		}
	}
	var estimatedBytesWithinLimit = 0;
	function waitForCommitToBeReady(state, timeoutOffset) {
		state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
		return 0 < state.count || 0 < state.imgCount ? function(commit) {
			var stylesheetTimer = setTimeout(function() {
				state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
				if (state.unsuspend) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, 6e4 + timeoutOffset);
			0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
			var imgTimer = setTimeout(function() {
				state.waitingForImages = !1;
				if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}, (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset);
			state.unsuspend = commit;
			return function() {
				state.unsuspend = null;
				clearTimeout(stylesheetTimer);
				clearTimeout(imgTimer);
			};
		} : null;
	}
	function checkIfFullyUnsuspended(state) {
		if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
			if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
			else if (state.unsuspend) {
				var unsuspend = state.unsuspend;
				state.unsuspend = null;
				unsuspend();
			}
		}
	}
	function onUnsuspend() {
		this.count--;
		checkIfFullyUnsuspended(this);
	}
	function onUnsuspendImg() {
		this.imgCount--;
		checkIfFullyUnsuspended(this);
	}
	var precedencesByRoot = null;
	function insertSuspendedStylesheets(state, resources) {
		state.stylesheets = null;
		null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
	}
	function insertStylesheetIntoRoot(root, resource) {
		if (!(resource.state.loading & 4)) {
			var precedences = precedencesByRoot.get(root);
			if (precedences) var last = precedences.get(null);
			else {
				precedences = /* @__PURE__ */ new Map();
				precedencesByRoot.set(root, precedences);
				for (var nodes = root.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0; i < nodes.length; i++) {
					var node = nodes[i];
					if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media")) precedences.set(node.dataset.precedence, node), last = node;
				}
				last && precedences.set(null, last);
			}
			nodes = resource.instance;
			node = nodes.getAttribute("data-precedence");
			i = precedences.get(node) || last;
			i === last && precedences.set(null, nodes);
			precedences.set(node, nodes);
			this.count++;
			last = onUnsuspend.bind(this);
			nodes.addEventListener("load", last);
			nodes.addEventListener("error", last);
			i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root = 9 === root.nodeType ? root.head : root, root.insertBefore(nodes, root.firstChild));
			resource.state.loading |= 4;
		}
	}
	var HostTransitionContext = {
		$$typeof: REACT_CONTEXT_TYPE,
		Provider: null,
		Consumer: null,
		_currentValue: sharedNotPendingObject,
		_currentValue2: sharedNotPendingObject,
		_threadCount: 0
	};
	function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
		this.tag = 1;
		this.containerInfo = containerInfo;
		this.pingCache = this.current = this.pendingChildren = null;
		this.timeoutHandle = -1;
		this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
		this.callbackPriority = 0;
		this.expirationTimes = createLaneMap(-1);
		this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
		this.entanglements = createLaneMap(0);
		this.hiddenUpdates = createLaneMap(null);
		this.identifierPrefix = identifierPrefix;
		this.onUncaughtError = onUncaughtError;
		this.onCaughtError = onCaughtError;
		this.onRecoverableError = onRecoverableError;
		this.pooledCache = null;
		this.pooledCacheLanes = 0;
		this.formState = formState;
		this.transitionTypes = null;
		this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
		containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState);
		tag = 1;
		!0 === isStrictMode && (tag |= 24);
		isStrictMode = createFiberImplClass(3, null, null, tag);
		containerInfo.current = isStrictMode;
		isStrictMode.stateNode = containerInfo;
		tag = createCache();
		tag.refCount++;
		containerInfo.pooledCache = tag;
		tag.refCount++;
		isStrictMode.memoizedState = {
			element: initialChildren,
			isDehydrated: hydrate,
			cache: tag
		};
		initializeUpdateQueue(isStrictMode);
		return containerInfo;
	}
	function getContextForSubtree(parentComponent) {
		if (!parentComponent) return emptyContextObject;
		parentComponent = emptyContextObject;
		return parentComponent;
	}
	function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
		parentComponent = getContextForSubtree(parentComponent);
		null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
		container = createUpdate(lane);
		container.payload = { element };
		callback = void 0 === callback ? null : callback;
		null !== callback && (container.callback = callback);
		element = enqueueUpdate(rootFiber, container, lane);
		null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
	}
	function markRetryLaneImpl(fiber, retryLane) {
		fiber = fiber.memoizedState;
		if (null !== fiber && null !== fiber.dehydrated) {
			var a = fiber.retryLane;
			fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
		}
	}
	function markRetryLaneIfNotHydrated(fiber, retryLane) {
		markRetryLaneImpl(fiber, retryLane);
		(fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
	}
	function attemptContinuousHydration(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var root = enqueueConcurrentRenderForLane(fiber, 67108864);
			null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
			markRetryLaneIfNotHydrated(fiber, 67108864);
		}
	}
	function attemptHydrationAtCurrentPriority(fiber) {
		if (13 === fiber.tag || 31 === fiber.tag) {
			var lane = requestUpdateLane();
			lane = getBumpedLaneForHydrationByLane(lane);
			var root = enqueueConcurrentRenderForLane(fiber, lane);
			null !== root && scheduleUpdateOnFiber(root, fiber, lane);
			markRetryLaneIfNotHydrated(fiber, lane);
		}
	}
	var _enabled = !0;
	function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
		var prevTransition = ReactSharedInternals.T;
		ReactSharedInternals.T = null;
		var previousPriority = ReactDOMSharedInternals.p;
		try {
			ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
		} finally {
			ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
		}
	}
	function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (_enabled) {
			var blockedOn = findInstanceBlockingEvent(nativeEvent);
			if (null === blockedOn) dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer), clearIfContinuousEvent(domEventName, nativeEvent);
			else if (queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)) nativeEvent.stopPropagation();
			else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
				for (; null !== blockedOn;) {
					var fiber = getInstanceFromNode(blockedOn);
					if (null !== fiber) switch (fiber.tag) {
						case 3:
							fiber = fiber.stateNode;
							if (fiber.current.memoizedState.isDehydrated) {
								var lanes = getHighestPriorityLanes(fiber.pendingLanes);
								if (0 !== lanes) {
									var root = fiber;
									root.pendingLanes |= 2;
									for (root.entangledLanes |= 2; lanes;) {
										var lane = 1 << 31 - clz32(lanes);
										root.entanglements[1] |= lane;
										lanes &= ~lane;
									}
									ensureRootIsScheduled(fiber);
									0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
								}
							}
							break;
						case 31:
						case 13: root = enqueueConcurrentRenderForLane(fiber, 2), null !== root && scheduleUpdateOnFiber(root, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
					}
					fiber = findInstanceBlockingEvent(nativeEvent);
					null === fiber && dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer);
					if (fiber === blockedOn) break;
					blockedOn = fiber;
				}
				null !== blockedOn && nativeEvent.stopPropagation();
			} else dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, null, targetContainer);
		}
	}
	function findInstanceBlockingEvent(nativeEvent) {
		nativeEvent = getEventTarget(nativeEvent);
		return findInstanceBlockingTarget(nativeEvent);
	}
	var return_targetInst = null;
	function findInstanceBlockingTarget(targetNode) {
		return_targetInst = null;
		targetNode = getClosestInstanceFromNode(targetNode);
		if (null !== targetNode) {
			var nearestMounted = getNearestMountedFiber(targetNode);
			if (null === nearestMounted) targetNode = null;
			else {
				var tag = nearestMounted.tag;
				if (13 === tag) {
					targetNode = getSuspenseInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (31 === tag) {
					targetNode = getActivityInstanceFromFiber(nearestMounted);
					if (null !== targetNode) return targetNode;
					targetNode = null;
				} else if (3 === tag) {
					if (nearestMounted.stateNode.current.memoizedState.isDehydrated) return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					targetNode = null;
				} else nearestMounted !== targetNode && (targetNode = null);
			}
		}
		return_targetInst = targetNode;
		return null;
	}
	function getEventPriority(domEventName) {
		switch (domEventName) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (getCurrentPriorityLevel()) {
				case ImmediatePriority: return 2;
				case UserBlockingPriority: return 8;
				case NormalPriority$1:
				case LowPriority: return 32;
				case IdlePriority: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var hasScheduledReplayAttempt = !1;
	var queuedFocus = null;
	var queuedDrag = null;
	var queuedMouse = null;
	var queuedPointers = /* @__PURE__ */ new Map();
	var queuedPointerCaptures = /* @__PURE__ */ new Map();
	var queuedExplicitHydrationTargets = [];
	var discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function clearIfContinuousEvent(domEventName, nativeEvent) {
		switch (domEventName) {
			case "focusin":
			case "focusout":
				queuedFocus = null;
				break;
			case "dragenter":
			case "dragleave":
				queuedDrag = null;
				break;
			case "mouseover":
			case "mouseout":
				queuedMouse = null;
				break;
			case "pointerover":
			case "pointerout":
				queuedPointers.delete(nativeEvent.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": queuedPointerCaptures.delete(nativeEvent.pointerId);
		}
	}
	function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent) return existingQueuedEvent = {
			blockedOn,
			domEventName,
			eventSystemFlags,
			nativeEvent,
			targetContainers: [targetContainer]
		}, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
		existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
		blockedOn = existingQueuedEvent.targetContainers;
		null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
		return existingQueuedEvent;
	}
	function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
		switch (domEventName) {
			case "focusin": return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(queuedFocus, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "dragenter": return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(queuedDrag, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "mouseover": return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(queuedMouse, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
			case "pointerover":
				var pointerId = nativeEvent.pointerId;
				queuedPointers.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointers.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent));
				return !0;
			case "gotpointercapture": return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointerCaptures.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)), !0;
		}
		return !1;
	}
	function attemptExplicitHydrationTarget(queuedTarget) {
		var targetInst = getClosestInstanceFromNode(queuedTarget.target);
		if (null !== targetInst) {
			var nearestMounted = getNearestMountedFiber(targetInst);
			if (null !== nearestMounted) {
				if (targetInst = nearestMounted.tag, 13 === targetInst) {
					if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (31 === targetInst) {
					if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
						queuedTarget.blockedOn = targetInst;
						runWithPriority(queuedTarget.priority, function() {
							attemptHydrationAtCurrentPriority(nearestMounted);
						});
						return;
					}
				} else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
					queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
					return;
				}
			}
		}
		queuedTarget.blockedOn = null;
	}
	function attemptReplayContinuousQueuedEvent(queuedEvent) {
		if (null !== queuedEvent.blockedOn) return !1;
		for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length;) {
			var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
			if (null === nextBlockedOn) {
				nextBlockedOn = queuedEvent.nativeEvent;
				var nativeEventClone = new nextBlockedOn.constructor(nextBlockedOn.type, nextBlockedOn);
				currentReplayingEvent = nativeEventClone;
				nextBlockedOn.target.dispatchEvent(nativeEventClone);
				currentReplayingEvent = null;
			} else return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
			targetContainers.shift();
		}
		return !0;
	}
	function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
		attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
	}
	function replayUnblockedEvents() {
		hasScheduledReplayAttempt = !1;
		null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
		null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
		null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
		queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
		queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
	}
	function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
		queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, replayUnblockedEvents)));
	}
	var lastScheduledReplayQueue = null;
	function scheduleReplayQueueIfNeeded(formReplayingQueue) {
		lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, function() {
			lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
			for (var i = 0; i < formReplayingQueue.length; i += 3) {
				var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
				if ("function" !== typeof submitterOrAction) if (null === findInstanceBlockingTarget(submitterOrAction || form)) continue;
				else break;
				var formInst = getInstanceFromNode(form);
				null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(formInst, {
					pending: !0,
					data: formData,
					method: form.method,
					action: submitterOrAction
				}, submitterOrAction, formData));
			}
		}));
	}
	function retryIfBlockedOn(unblocked) {
		function unblock(queuedEvent) {
			return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
		}
		null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
		null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
		null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
		queuedPointers.forEach(unblock);
		queuedPointerCaptures.forEach(unblock);
		for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
			var queuedTarget = queuedExplicitHydrationTargets[i];
			queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
		}
		for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn);) attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
		i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
		if (null != i) for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
			var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
			if ("function" === typeof submitterOrAction) formProps || scheduleReplayQueueIfNeeded(i);
			else if (formProps) {
				var action = null;
				if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
					if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null) action = formProps.formAction;
					else if (null !== findInstanceBlockingTarget(form)) continue;
				} else action = formProps.action;
				"function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
				scheduleReplayQueueIfNeeded(i);
			}
		}
	}
	function defaultOnDefaultTransitionIndicator() {
		function handleNavigate(event) {
			event.canIntercept && "react-transition" === event.info && event.intercept({
				handler: function() {
					return new Promise(function(resolve) {
						return pendingResolve = resolve;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function handleNavigateComplete() {
			null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			isCancelled || setTimeout(startFakeNavigation, 20);
		}
		function startFakeNavigation() {
			if (!isCancelled && !navigation.transition) {
				var currentEntry = navigation.currentEntry;
				currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
					state: currentEntry.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if ("object" === typeof navigation) {
			var isCancelled = !1, pendingResolve = null;
			navigation.addEventListener("navigate", handleNavigate);
			navigation.addEventListener("navigatesuccess", handleNavigateComplete);
			navigation.addEventListener("navigateerror", handleNavigateComplete);
			setTimeout(startFakeNavigation, 100);
			return function() {
				isCancelled = !0;
				navigation.removeEventListener("navigate", handleNavigate);
				navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
				navigation.removeEventListener("navigateerror", handleNavigateComplete);
				null !== pendingResolve && (pendingResolve(), pendingResolve = null);
			};
		}
	}
	function ReactDOMRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
		var root = this._internalRoot;
		if (null === root) throw Error(formatProdErrorMessage(409));
		updateContainerImpl(root.current, requestUpdateLane(), children, root, null, null);
	};
	ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
		var root = this._internalRoot;
		if (null !== root) {
			this._internalRoot = null;
			var container = root.containerInfo;
			updateContainerImpl(root.current, 2, null, root, null, null);
			flushSyncWork$1();
			container[internalContainerInstanceKey] = null;
		}
	};
	function ReactDOMHydrationRoot(internalRoot) {
		this._internalRoot = internalRoot;
	}
	ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
		if (target) {
			var updatePriority = resolveUpdatePriority();
			target = {
				blockedOn: null,
				target,
				priority: updatePriority
			};
			for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++);
			queuedExplicitHydrationTargets.splice(i, 0, target);
			0 === i && attemptExplicitHydrationTarget(target);
		}
	};
	var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
	if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043) throw Error(formatProdErrorMessage(527, isomorphicReactPackageVersion$jscomp$inline_2043, "19.3.1"));
	ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
		var fiber = componentOrElement._reactInternals;
		if (void 0 === fiber) {
			if ("function" === typeof componentOrElement.render) throw Error(formatProdErrorMessage(188));
			componentOrElement = Object.keys(componentOrElement).join(",");
			throw Error(formatProdErrorMessage(268, componentOrElement));
		}
		componentOrElement = findCurrentFiberUsingSlowPath(fiber);
		componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
		componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
		return componentOrElement;
	};
	var internals$jscomp$inline_2586 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: ReactSharedInternals,
		reconcilerVersion: "19.3.1"
	};
	if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
		var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber) try {
			rendererID = hook$jscomp$inline_2587.inject(internals$jscomp$inline_2586), injectedHook = hook$jscomp$inline_2587;
		} catch (err) {}
	}
	exports.createRoot = function(container, options) {
		if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
		var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
		null !== options && void 0 !== options && (!0 === options.unstable_strictMode && (isStrictMode = !0), void 0 !== options.identifierPrefix && (identifierPrefix = options.identifierPrefix), void 0 !== options.onUncaughtError && (onUncaughtError = options.onUncaughtError), void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError), void 0 !== options.onRecoverableError && (onRecoverableError = options.onRecoverableError));
		options = createFiberRoot(container, 1, !1, null, null, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, defaultOnDefaultTransitionIndicator);
		container[internalContainerInstanceKey] = options.current;
		listenToAllSupportedEvents(container);
		return new ReactDOMRoot(options);
	};
}));
// node_modules/react-dom/client.js
var require_client = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function checkDCE() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
		try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
		} catch (err) {
			console.error(err);
		}
	}
	checkDCE();
	module.exports = require_react_dom_client_production();
}));
// node_modules/i18next/dist/esm/i18next.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_client = require_client();
var isString$1 = (obj) => typeof obj === "string";
var defer = () => {
	let res;
	let rej;
	const promise = new Promise((resolve, reject) => {
		res = resolve;
		rej = reject;
	});
	promise.resolve = res;
	promise.reject = rej;
	return promise;
};
var makeString = (object) => {
	if (object == null) return "";
	return String(object);
};
var isSafeLanguageCode = (code) => isString$1(code) && /^[A-Za-z0-9_@.-]{1,128}$/.test(code) && !code.includes("..") && ![
	"__proto__",
	"constructor",
	"prototype"
].includes(code);
var callbackApiOf = (plugin) => plugin?.callbackApi ?? plugin?.constructor?.callbackApi;
var copy = (a, s, t) => {
	a.forEach((m) => {
		if (s[m]) t[m] = s[m];
	});
};
var lastOfPathSeparatorRegExp = /###/g;
var cleanKey = (key) => key && key.includes("###") ? key.replace(lastOfPathSeparatorRegExp, ".") : key;
var canNotTraverseDeeper = (object) => !object || typeof object !== "object" && typeof object !== "function";
var getLastOfPath = (object, path, Empty) => {
	const stack = !isString$1(path) ? path : path.split(".");
	let stackIndex = 0;
	while (stackIndex < stack.length - 1) {
		if (canNotTraverseDeeper(object)) return {};
		const key = cleanKey(stack[stackIndex]);
		if (!object[key] && Empty) object[key] = new Empty();
		if (Object.prototype.hasOwnProperty.call(object, key)) object = object[key];
		else object = {};
		++stackIndex;
	}
	if (canNotTraverseDeeper(object)) return {};
	return {
		obj: object,
		k: cleanKey(stack[stackIndex])
	};
};
var setPath = (object, path, newValue) => {
	const { obj, k } = getLastOfPath(object, path, Object);
	if (obj !== void 0 && !(Array.isArray(obj) && k === "length") || path.length === 1) {
		obj[k] = newValue;
		return;
	}
	let e = path[path.length - 1];
	let p = path.slice(0, path.length - 1);
	let last = getLastOfPath(object, p, Object);
	while (last.obj === void 0 && p.length) {
		e = `${p[p.length - 1]}.${e}`;
		p = p.slice(0, p.length - 1);
		last = getLastOfPath(object, p, Object);
		if (last?.obj && typeof last.obj[`${last.k}.${e}`] !== "undefined") last.obj = void 0;
	}
	last.obj[`${last.k}.${e}`] = newValue;
};
var pushPath = (object, path, newValue, concat) => {
	const { obj, k } = getLastOfPath(object, path, Object);
	if (!Object.prototype.hasOwnProperty.call(obj, k) || !obj[k]) obj[k] = [];
	obj[k].push(newValue);
};
var getPath = (object, path) => {
	const { obj, k } = getLastOfPath(object, path);
	if (!obj) return void 0;
	if (!Object.prototype.hasOwnProperty.call(obj, k)) return void 0;
	return obj[k];
};
var getPathWithDefaults = (data, defaultData, key) => {
	const value = getPath(data, key);
	if (value !== void 0) return value;
	return getPath(defaultData, key);
};
var isLeaf = (value) => value === null || typeof value !== "object" || value instanceof String;
var deepExtend = (target, source, overwrite) => {
	for (const prop in source) if (prop !== "__proto__" && prop !== "constructor") {
		if (Object.prototype.hasOwnProperty.call(target, prop)) {
			if (isLeaf(target[prop]) || isLeaf(source[prop])) {
				if (overwrite) target[prop] = source[prop];
			} else deepExtend(target[prop], source[prop], overwrite);
		} else target[prop] = source[prop];
	}
	return target;
};
var regexEscape = (str) => str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
var _entityMap = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
};
var escape = (data) => {
	if (isString$1(data)) return data.replace(/[&<>"']/g, (s) => _entityMap[s]);
	return data;
};
var RegExpCache = class {
	constructor(capacity) {
		this.capacity = capacity;
		this.regExpMap = /* @__PURE__ */ new Map();
		this.regExpQueue = [];
	}
	getRegExp(pattern) {
		const regExpFromCache = this.regExpMap.get(pattern);
		if (regExpFromCache !== void 0) return regExpFromCache;
		const regExpNew = new RegExp(pattern);
		if (this.regExpQueue.length === this.capacity) this.regExpMap.delete(this.regExpQueue.shift());
		this.regExpMap.set(pattern, regExpNew);
		this.regExpQueue.push(pattern);
		return regExpNew;
	}
};
var chars = [
	" ",
	",",
	"?",
	"!",
	";"
];
var looksLikeObjectPathRegExpCache = new RegExpCache(20);
var looksLikeObjectPath = (key, nsSeparator, keySeparator) => {
	nsSeparator = nsSeparator || "";
	keySeparator = keySeparator || "";
	const possibleChars = chars.filter((c) => !nsSeparator.includes(c) && !keySeparator.includes(c));
	if (possibleChars.length === 0) return true;
	const r = looksLikeObjectPathRegExpCache.getRegExp(`(${possibleChars.map((c) => c === "?" ? "\\?" : c).join("|")})`);
	let matched = !r.test(key);
	if (!matched) {
		const ki = key.indexOf(keySeparator);
		if (ki > 0 && !r.test(key.substring(0, ki))) matched = true;
	}
	return matched;
};
var deepFind = (obj, path, keySeparator = ".") => {
	if (!obj) return void 0;
	if (obj[path]) {
		if (!Object.prototype.hasOwnProperty.call(obj, path)) return void 0;
		return obj[path];
	}
	if (!keySeparator) return Object.prototype.hasOwnProperty.call(obj, path) ? obj[path] : void 0;
	const tokens = path.split(keySeparator);
	let current = obj;
	for (let i = 0; i < tokens.length;) {
		if (!current || typeof current !== "object") return;
		let next;
		let nextPath = "";
		for (let j = i; j < tokens.length; ++j) {
			if (j !== i) nextPath += keySeparator;
			nextPath += tokens[j];
			next = current[nextPath];
			if ((typeof next === "function" || nextPath === "__proto__") && !Object.prototype.hasOwnProperty.call(current, nextPath)) next = void 0;
			if (next !== void 0) {
				if ([
					"string",
					"number",
					"boolean"
				].includes(typeof next) && j < tokens.length - 1) continue;
				i += j - i + 1;
				break;
			}
		}
		current = next;
	}
	return current;
};
var getCleanedCode = (code) => code?.replace(/_/g, "-");
var consoleLogger = {
	type: "logger",
	log(args) {
		this.output("log", args);
	},
	warn(args) {
		this.output("warn", args);
	},
	error(args) {
		this.output("error", args);
	},
	output(type, args) {
		console?.[type]?.apply?.(console, args);
	}
};
var Logger = class Logger {
	constructor(concreteLogger, options = {}) {
		this.init(concreteLogger, options);
	}
	init(concreteLogger, options = {}) {
		this.prefix = options.prefix || "i18next:";
		this.logger = concreteLogger || consoleLogger;
		this.options = options;
		this.debug = options.debug;
		this.seen = /* @__PURE__ */ new Set();
	}
	log(...args) {
		return this.forward(args, "log", "", true);
	}
	warn(...args) {
		return this.forward(args, "warn", "", true);
	}
	error(...args) {
		return this.forward(args, "error", "");
	}
	deprecate(...args) {
		return this.forward(args, "warn", "WARNING DEPRECATED: ", true);
	}
	once(key, lvl, ...args) {
		if (!this.debug || this.seen.has(key) || this.seen.size >= 1e3) return null;
		this.seen.add(key);
		return this[lvl](...args);
	}
	forward(args, lvl, prefix, debugOnly) {
		if (debugOnly && !this.debug) return null;
		args = args.map((a) => isString$1(a) ? a.replace(/[\r\n\x00-\x1F\x7F]/g, " ") : a);
		if (isString$1(args[0])) args[0] = `${prefix}${this.prefix} ${args[0]}`;
		return this.logger[lvl](args);
	}
	create(moduleName) {
		return new Logger(this.logger, {
			prefix: `${this.prefix}:${moduleName}:`,
			...this.options
		});
	}
	clone(options) {
		options = options || this.options;
		options.prefix = options.prefix || this.prefix;
		return new Logger(this.logger, options);
	}
};
var baseLogger = new Logger();
var onceListeners = /* @__PURE__ */ new WeakSet();
var EventEmitter = class {
	constructor() {
		this.observers = {};
	}
	on(events, listener) {
		events.split(" ").forEach((event) => {
			if (!this.observers[event]) this.observers[event] = /* @__PURE__ */ new Map();
			const numListeners = this.observers[event].get(listener) || 0;
			this.observers[event].set(listener, numListeners + 1);
		});
		return this;
	}
	off(events, listener) {
		(typeof events === "string" ? events.split(" ") : [events]).forEach((event) => {
			if (!this.observers[event]) return;
			if (!listener) {
				delete this.observers[event];
				return;
			}
			this.observers[event].delete(listener);
			if (onceListeners.has(listener)) this.observers[event].forEach((_, observer) => {
				if (observer.listener === listener) this.observers[event].delete(observer);
			});
		});
	}
	once(event, listener) {
		const wrapper = (...args) => {
			this.off(event, wrapper);
			listener(...args);
		};
		wrapper.listener = listener;
		onceListeners.add(listener);
		this.on(event, wrapper);
		return this;
	}
	emit(event, ...args) {
		if (this.observers[event]) Array.from(this.observers[event].entries()).forEach(([observer, numTimesAdded]) => {
			for (let i = 0; i < numTimesAdded; i++) observer(...args);
		});
		if (this.observers["*"]) Array.from(this.observers["*"].entries()).forEach(([observer, numTimesAdded]) => {
			for (let i = 0; i < numTimesAdded; i++) observer(event, ...args);
		});
	}
};
var nonEmptyBundles = /* @__PURE__ */ new WeakSet();
var assertSeparateArguments = (method, ...args) => {
	if (args.some((a) => !isString$1(a))) throw new TypeError(`${method}: pass language, namespace${method === "addResource" ? " and key" : ""} as separate strings; the dotted form ('en.translation.key') was removed in i18next v27`);
};
var ResourceStore = class extends EventEmitter {
	constructor(data, options = {
		ns: ["translation"],
		defaultNS: "translation"
	}, logger = baseLogger) {
		super();
		this.data = data || {};
		this.options = options;
		this.logger = logger.create("resourceStore");
		if (this.options.keySeparator === void 0) this.options.keySeparator = ".";
		if (this.options.ignoreJSONStructure === void 0) this.options.ignoreJSONStructure = true;
	}
	addNamespaces(ns) {
		if (!this.options.ns.includes(ns)) this.options.ns.push(ns);
	}
	removeNamespaces(ns) {
		const index = this.options.ns.indexOf(ns);
		if (index > -1) this.options.ns.splice(index, 1);
	}
	getResource(lng, ns, key, options = {}) {
		const keySeparator = options.keySeparator !== void 0 ? options.keySeparator : this.options.keySeparator;
		const ignoreJSONStructure = options.ignoreJSONStructure !== void 0 ? options.ignoreJSONStructure : this.options.ignoreJSONStructure;
		const path = [lng, ns];
		if (key) {
			if (Array.isArray(key)) path.push(...key);
			else if (isString$1(key) && keySeparator) path.push(...key.split(keySeparator));
			else path.push(key);
		}
		const result = getPath(this.data, path);
		if (result != null || !ignoreJSONStructure || !isString$1(key)) return result;
		return deepFind(this.data?.[lng]?.[ns], key, keySeparator);
	}
	addResource(lng, ns, key, value, options = { silent: false }) {
		assertSeparateArguments("addResource", lng, ns, key);
		const keySeparator = options.keySeparator !== void 0 ? options.keySeparator : this.options.keySeparator;
		let path = [lng, ns];
		if (key) path = path.concat(keySeparator ? key.split(keySeparator) : key);
		this.addNamespaces(ns);
		setPath(this.data, path, value);
		if (!options.silent) this.emit("added", lng, ns, key, value);
	}
	addResources(lng, ns, resources, options = { silent: false }) {
		assertSeparateArguments("addResources", lng, ns);
		Object.keys(resources || {}).forEach((m) => {
			if (m === "__proto__" || m === "constructor") return;
			this.addResource(lng, ns, m, resources[m], { silent: true });
		});
		if (!options.silent) this.emit("added", lng, ns, resources);
	}
	addResourceBundle(lng, ns, resources, deep, overwrite, options = {
		silent: false,
		skipCopy: false
	}) {
		assertSeparateArguments("addResourceBundle", lng, ns);
		const path = [lng, ns];
		this.addNamespaces(ns);
		let pack = getPath(this.data, path) || {};
		if (!options.skipCopy) resources = JSON.parse(JSON.stringify(resources));
		if (deep) deepExtend(pack, resources, overwrite);
		else pack = {
			...pack,
			...resources
		};
		setPath(this.data, path, pack);
		if (!options.silent) this.emit("added", lng, ns, resources);
	}
	removeResourceBundle(lng, ns) {
		if (this.hasResourceBundle(lng, ns)) delete this.data[lng][ns];
		this.removeNamespaces(ns);
		this.emit("removed", lng, ns);
	}
	hasResourceBundle(lng, ns) {
		return this.getResource(lng, ns) !== void 0;
	}
	getResourceBundle(lng, ns) {
		if (!ns) ns = this.options.defaultNS;
		return this.getResource(lng, ns);
	}
	getDataByLanguage(lng) {
		return this.data[lng];
	}
	hasLanguageSomeTranslations(lng) {
		const data = this.getDataByLanguage(lng);
		return !!(data && Object.keys(data) || []).find((v) => {
			const bundle = data[v];
			if (nonEmptyBundles.has(bundle)) return true;
			if (!bundle || Object.keys(bundle).length === 0) return false;
			if (typeof bundle === "object") nonEmptyBundles.add(bundle);
			return true;
		});
	}
	toJSON() {
		return this.data;
	}
};
var PATH_KEY = Symbol("i18next/PATH_KEY");
function createProxy() {
	const state = [];
	const handler = Object.create(null);
	let proxy;
	handler.get = (target, key) => {
		proxy?.revoke?.();
		if (key === PATH_KEY) return state;
		state.push(key);
		proxy = Proxy.revocable(target, handler);
		return proxy.proxy;
	};
	return Proxy.revocable(Object.create(null), handler).proxy;
}
function keysFromSelector(selector, opts) {
	const { [PATH_KEY]: path } = selector(createProxy());
	const keySeparator = opts?.keySeparator || ".";
	const nsSeparator = opts?.nsSeparator ?? ":";
	const strict = opts?.enableSelector === "strict";
	if (path.length > 1 && nsSeparator) {
		const ns = opts?.ns;
		const nsList = strict ? Array.isArray(ns) ? ns : ns ? [ns] : null : Array.isArray(ns) ? ns : null;
		if (nsList) {
			if ((strict ? nsList : nsList.length > 1 ? nsList.slice(1) : []).includes(path[0])) return `${path[0]}${nsSeparator}${path.slice(1).join(keySeparator)}`;
		}
	}
	return path.join(keySeparator);
}
var isZeroCount = (count) => count === 0 || typeof count === "bigint" && !count;
var shouldHandleAsObject = (res) => !isString$1(res) && typeof res !== "boolean" && typeof res !== "number";
var Translator = class Translator extends EventEmitter {
	constructor(services, options = {}) {
		super();
		copy([
			"resourceStore",
			"languageUtils",
			"pluralResolver",
			"interpolator",
			"backendConnector",
			"i18nFormat",
			"utils",
			"postProcessors"
		], services, this);
		this.options = options;
		if (this.options.keySeparator === void 0) this.options.keySeparator = ".";
		this.logger = (services.logger || baseLogger).create("translator");
		this.checkedLoadedFor = {};
	}
	changeLanguage(lng) {
		if (lng) this.language = lng;
	}
	exists(key, o = { interpolation: {} }) {
		const opt = { ...o };
		if (key == null) return false;
		const resolved = this.resolve(key, opt);
		if (resolved?.res === void 0) return false;
		const isObject = shouldHandleAsObject(resolved.res);
		if (opt.returnObjects === false && isObject) return false;
		return true;
	}
	extractFromKey(key, opt) {
		let nsSeparator = opt.nsSeparator !== void 0 ? opt.nsSeparator : this.options.nsSeparator;
		if (nsSeparator === void 0) nsSeparator = ":";
		const keySeparator = opt.keySeparator !== void 0 ? opt.keySeparator : this.options.keySeparator;
		let namespaces = opt.ns || this.options.defaultNS || [];
		const wouldCheckForNsInKey = nsSeparator && key.includes(nsSeparator);
		const seemsNaturalLanguage = wouldCheckForNsInKey && !this.options.userDefinedKeySeparator && !opt.keySeparator && !this.options.userDefinedNsSeparator && !opt.nsSeparator && !looksLikeObjectPath(key, nsSeparator, keySeparator);
		if (wouldCheckForNsInKey && !seemsNaturalLanguage) {
			const m = key.match(this.interpolator.nestingRegexp);
			if (m && m.length > 0) return {
				key,
				namespaces: isString$1(namespaces) ? [namespaces] : namespaces
			};
			const parts = key.split(nsSeparator);
			if (nsSeparator !== keySeparator || nsSeparator === keySeparator && this.options.ns.includes(parts[0])) namespaces = parts.shift();
			key = parts.join(keySeparator === false ? nsSeparator : keySeparator);
		}
		return {
			key,
			namespaces: isString$1(namespaces) ? [namespaces] : namespaces
		};
	}
	translate(keys, o, lastKey) {
		let opt = typeof o === "object" ? { ...o } : o;
		if (typeof opt !== "object" && this.options.overloadTranslationOptionHandler) opt = this.options.overloadTranslationOptionHandler(arguments);
		if (typeof opt === "object") opt = { ...opt };
		if (!opt) opt = {};
		if (keys == null) return "";
		if (typeof keys === "function") keys = keysFromSelector(keys, {
			...this.options,
			...opt
		});
		if (!Array.isArray(keys)) keys = [String(keys)];
		keys = keys.map((k) => typeof k === "function" ? keysFromSelector(k, {
			...this.options,
			...opt
		}) : String(k));
		const returnDetails = opt.returnDetails !== void 0 ? opt.returnDetails : this.options.returnDetails;
		const keySeparator = opt.keySeparator !== void 0 ? opt.keySeparator : this.options.keySeparator;
		const { key, namespaces } = this.extractFromKey(keys[keys.length - 1], opt);
		const namespace = namespaces[namespaces.length - 1];
		let nsSeparator = opt.nsSeparator !== void 0 ? opt.nsSeparator : this.options.nsSeparator;
		if (nsSeparator === void 0) nsSeparator = ":";
		const lng = opt.lng || this.language;
		const appendNamespaceToCIMode = opt.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
		if (lng?.toLowerCase() === "cimode") {
			if (appendNamespaceToCIMode) {
				if (returnDetails) return {
					res: `${namespace}${nsSeparator}${key}`,
					usedKey: key,
					exactUsedKey: key,
					usedLng: lng,
					usedNS: namespace,
					usedParams: this.getUsedParamsDetails(opt)
				};
				return `${namespace}${nsSeparator}${key}`;
			}
			if (returnDetails) return {
				res: key,
				usedKey: key,
				exactUsedKey: key,
				usedLng: lng,
				usedNS: namespace,
				usedParams: this.getUsedParamsDetails(opt)
			};
			return key;
		}
		const resolved = this.resolve(keys, opt);
		let res = resolved?.res;
		const resUsedKey = resolved?.usedKey || key;
		const resExactUsedKey = resolved?.exactUsedKey || key;
		const noObject = [
			"[object Number]",
			"[object Function]",
			"[object RegExp]"
		];
		const joinArrays = opt.joinArrays !== void 0 ? opt.joinArrays : this.options.joinArrays;
		const handleAsObjectInI18nFormat = !this.i18nFormat || this.i18nFormat.handleAsObject;
		const needsPluralHandling = opt.count !== void 0 && !isString$1(opt.count);
		const hasDefaultValue = Translator.hasDefaultValue(opt);
		const defaultValueSuffix = needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, opt) : "";
		const defaultValueSuffixOrdinalFallback = opt.ordinal && needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, { ordinal: false }) : "";
		const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && isZeroCount(opt.count);
		const sep = this.options.pluralSeparator;
		const otherDefaultValue = opt.defaultValue ?? (needsPluralHandling ? opt[`defaultValue${opt.ordinal ? `${sep}ordinal${sep}` : sep}other`] : void 0);
		const countDefaultValue = opt[`defaultValue${defaultValueSuffix}`] ?? opt[`defaultValue${defaultValueSuffixOrdinalFallback}`] ?? otherDefaultValue;
		const defaultValue = (needsZeroSuffixLookup ? opt[`defaultValue${sep}zero`] : void 0) ?? countDefaultValue;
		let resForObjHndl = res;
		if (handleAsObjectInI18nFormat && !res && hasDefaultValue) resForObjHndl = defaultValue;
		const handleAsObject = shouldHandleAsObject(resForObjHndl);
		const resType = Object.prototype.toString.apply(resForObjHndl);
		const isObjectHit = handleAsObjectInI18nFormat && resForObjHndl && handleAsObject && !noObject.includes(resType) && !(isString$1(joinArrays) && Array.isArray(resForObjHndl));
		const objectNotReturned = isObjectHit && !opt.returnObjects && !this.options.returnObjects;
		if (objectNotReturned && this.options.returnedObjectHandler) {
			const r = this.options.returnedObjectHandler(resUsedKey, resForObjHndl, {
				...opt,
				ns: namespaces
			});
			if (returnDetails) {
				resolved.res = r;
				resolved.usedParams = this.getUsedParamsDetails(opt);
				return resolved;
			}
			return r;
		}
		if (objectNotReturned) this.logger.warn("accessing an object - but returnObjects options is not enabled!");
		if (isObjectHit && !objectNotReturned) {
			if (keySeparator) {
				const resTypeIsArray = Array.isArray(resForObjHndl);
				const copy = resTypeIsArray ? [] : {};
				const newKeyToUse = resTypeIsArray ? resExactUsedKey : resUsedKey;
				for (const m in resForObjHndl) if (Object.prototype.hasOwnProperty.call(resForObjHndl, m)) {
					const deepKey = `${newKeyToUse}${keySeparator}${m}`;
					if (hasDefaultValue && !res) copy[m] = this.translate(deepKey, {
						...opt,
						defaultValue: shouldHandleAsObject(defaultValue) ? defaultValue[m] : void 0,
						joinArrays: false,
						ns: namespaces
					});
					else copy[m] = this.translate(deepKey, {
						...opt,
						joinArrays: false,
						ns: namespaces
					});
					if (copy[m] === deepKey) copy[m] = resForObjHndl[m];
				}
				res = copy;
			}
		} else if (handleAsObjectInI18nFormat && isString$1(joinArrays) && Array.isArray(res)) {
			res = res.join(joinArrays);
			if (res) res = this.extendTranslation(res, keys, opt, resolved, lastKey);
		} else {
			let usedDefault = false;
			let usedKey = false;
			if (objectNotReturned) res = void 0;
			if (!this.isValidLookup(res) && hasDefaultValue && !(objectNotReturned && shouldHandleAsObject(defaultValue))) {
				usedDefault = true;
				res = defaultValue;
			}
			if (!this.isValidLookup(res) && !(usedDefault && res === "")) {
				usedKey = true;
				res = key;
			}
			const resForMissing = (opt.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey) && usedKey ? void 0 : res;
			const updateMissing = hasDefaultValue && defaultValue !== res && this.options.updateMissing;
			if (!objectNotReturned && (usedKey || usedDefault || updateMissing)) {
				this.logger.log(updateMissing ? "updateKey" : "missingKey", lng, namespace, needsPluralHandling && !updateMissing ? `${key}${this.pluralResolver.getSuffix(lng, opt.count, opt)}` : key, updateMissing ? defaultValue : res);
				if (keySeparator && this.logger.debug) {
					const fk = this.resolve(key, {
						...opt,
						keySeparator: false
					});
					if (fk && fk.res) this.logger.warn("Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.");
				}
				let lngs = [];
				const fallbackLngs = this.languageUtils.getFallbackCodes(this.options.fallbackLng, opt.lng || this.language);
				if (this.options.saveMissingTo === "fallback" && fallbackLngs && fallbackLngs[0]) for (let i = 0; i < fallbackLngs.length; i++) lngs.push(fallbackLngs[i]);
				else if (this.options.saveMissingTo === "all") lngs = this.languageUtils.toResolveHierarchy(opt.lng || this.language);
				else lngs.push(opt.lng || this.language);
				const send = (l, k, specificDefaultValue) => {
					const defaultForMissing = hasDefaultValue && specificDefaultValue !== res ? specificDefaultValue : resForMissing;
					if (this.options.missingKeyHandler) this.options.missingKeyHandler(l, namespace, k, defaultForMissing, updateMissing, opt);
					else if (this.backendConnector?.saveMissing) this.backendConnector.saveMissing(l, namespace, k, defaultForMissing, updateMissing, opt, void 0, this.utils?.hasLoadedNamespace);
					this.emit("missingKey", l, namespace, k, res);
				};
				if (this.options.saveMissing) {
					if (this.options.saveMissingPlurals && needsPluralHandling) lngs.forEach((language) => {
						const suffixes = this.pluralResolver.getSuffixes(language, opt);
						const zeroDefaultValue = opt[`defaultValue${sep}zero`];
						if (needsZeroSuffixLookup && zeroDefaultValue !== void 0 && zeroDefaultValue !== null && !suffixes.includes(`${sep}zero`)) suffixes.push(`${sep}zero`);
						suffixes.forEach((suffix) => {
							send([language], key + suffix, opt[`defaultValue${suffix}`] ?? (suffix === defaultValueSuffix ? countDefaultValue : otherDefaultValue) ?? defaultValue);
						});
					});
					else send(lngs, key, defaultValue);
				}
			}
			res = this.extendTranslation(res, keys, opt, resolved, lastKey);
			if (usedKey && res === key && this.options.appendNamespaceToMissingKey) res = `${namespace}${nsSeparator}${key}`;
			if ((usedKey || usedDefault) && this.options.parseMissingKeyHandler) res = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${namespace}${nsSeparator}${key}` : key, usedDefault ? res : void 0, opt);
		}
		if (returnDetails) {
			resolved.res = res;
			resolved.usedParams = this.getUsedParamsDetails(opt);
			return resolved;
		}
		return res;
	}
	extendTranslation(res, key, opt, resolved, lastKey) {
		if (this.i18nFormat?.parse) res = this.i18nFormat.parse(res, {
			...this.options.interpolation.defaultVariables,
			...opt
		}, opt.lng || this.language || resolved.usedLng, resolved.usedNS, resolved.usedKey, { resolved });
		else if (!opt.skipInterpolation) {
			if (opt.interpolation) this.interpolator.init({
				...opt,
				interpolation: {
					...this.options.interpolation,
					...opt.interpolation
				}
			});
			const skipOnVariables = isString$1(res) && (opt?.interpolation?.skipOnVariables !== void 0 ? opt.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
			let nestBef;
			if (skipOnVariables) {
				const nb = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
				nestBef = nb && nb.length;
			}
			let data = opt.replace && !isString$1(opt.replace) ? opt.replace : opt;
			if (this.options.interpolation.defaultVariables) data = {
				...this.options.interpolation.defaultVariables,
				...data
			};
			res = this.interpolator.interpolate(res, data, opt.lng || this.language || resolved.usedLng, opt);
			if (skipOnVariables) {
				const na = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
				const nestAft = na && na.length;
				if (nestBef < nestAft) opt.nest = false;
			}
			if (!opt.lng && resolved && resolved.res) opt.lng = this.language || resolved.usedLng;
			if (opt.nest !== false) res = this.interpolator.nest(res, (...args) => {
				if (lastKey?.[0] === args[0] && !opt.context) {
					this.logger.warn(`It seems you are nesting recursively key: ${args[0]} in key: ${key[0]}`);
					return null;
				}
				return this.translate(...args, key);
			}, opt);
			if (opt.interpolation) this.interpolator.reset();
		}
		const postProcess = opt.postProcess || this.options.postProcess;
		const postProcessorNames = isString$1(postProcess) ? [postProcess] : postProcess;
		if (res != null && postProcessorNames?.length && opt.applyPostProcessor !== false) {
			const ppOptions = this.options?.postProcessPassResolved ? {
				i18nResolved: {
					...resolved,
					usedParams: this.getUsedParamsDetails(opt)
				},
				...opt
			} : opt;
			postProcessorNames.forEach((name) => {
				const processor = this.postProcessors?.[name];
				if (!processor) {
					this.logger.once(`postProcess:${name}`, "warn", `postProcess: '${name}' is not registered on this i18next instance; call use() with it on this instance`);
					return;
				}
				res = processor.process(res, key, ppOptions, this) ?? res;
			});
		}
		return res;
	}
	resolve(keys, opt = {}) {
		let found;
		let usedKey;
		let exactUsedKey;
		let usedLng;
		let usedNS;
		if (isString$1(keys)) keys = [keys];
		if (Array.isArray(keys)) keys = keys.map((k) => typeof k === "function" ? keysFromSelector(k, {
			...this.options,
			...opt
		}) : k);
		keys.forEach((k) => {
			if (this.isValidLookup(found)) return;
			const extracted = this.extractFromKey(k, opt);
			const key = extracted.key;
			usedKey = key;
			let namespaces = extracted.namespaces;
			if (this.options.fallbackNS) namespaces = namespaces.concat(this.options.fallbackNS);
			const needsPluralHandling = opt.count !== void 0 && !isString$1(opt.count);
			const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && isZeroCount(opt.count);
			const needsContextHandling = opt.context !== void 0 && (isString$1(opt.context) || typeof opt.context === "number") && opt.context !== "";
			const codes = opt.lngs ? opt.lngs : this.languageUtils.toResolveHierarchy(opt.lng || this.language, opt.fallbackLng);
			namespaces.forEach((ns) => {
				if (this.isValidLookup(found)) return;
				usedNS = ns;
				if (!this.checkedLoadedFor[`${codes[0]}-${ns}`] && this.utils?.hasLoadedNamespace && !this.utils?.hasLoadedNamespace(usedNS)) {
					this.checkedLoadedFor[`${codes[0]}-${ns}`] = true;
					this.logger.warn(`key "${usedKey}" for languages "${codes.join(", ")}" won't get resolved as namespace "${usedNS}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");
				}
				codes.forEach((code) => {
					if (this.isValidLookup(found)) return;
					usedLng = code;
					const finalKeys = [key];
					if (this.i18nFormat?.addLookupKeys) this.i18nFormat.addLookupKeys(finalKeys, key, code, ns, opt);
					else {
						let pluralSuffix;
						if (needsPluralHandling) pluralSuffix = this.pluralResolver.getSuffix(code, opt.count, opt);
						const zeroSuffix = `${this.options.pluralSeparator}zero`;
						const ordinalPrefix = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
						if (needsPluralHandling) {
							if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) finalKeys.push(key + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
							finalKeys.push(key + pluralSuffix);
							if (needsZeroSuffixLookup) finalKeys.push(key + zeroSuffix);
						}
						if (needsContextHandling) {
							const contextKey = `${key}${this.options.contextSeparator || "_"}${opt.context}`;
							finalKeys.push(contextKey);
							if (needsPluralHandling) {
								if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) finalKeys.push(contextKey + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
								finalKeys.push(contextKey + pluralSuffix);
								if (needsZeroSuffixLookup) finalKeys.push(contextKey + zeroSuffix);
							}
						}
						if (needsPluralHandling) {
							const otherSuffix = `${opt.ordinal ? ordinalPrefix : this.options.pluralSeparator}other`;
							if (pluralSuffix !== otherSuffix) {
								if (needsContextHandling) finalKeys.unshift(`${key}${this.options.contextSeparator || "_"}${opt.context}${otherSuffix}`);
								finalKeys.unshift(key + otherSuffix);
							}
						}
					}
					let possibleKey;
					while (possibleKey = finalKeys.pop()) if (!this.isValidLookup(found)) {
						exactUsedKey = possibleKey;
						found = this.getResource(code, ns, possibleKey, opt);
					}
				});
			});
		});
		return {
			res: found,
			usedKey,
			exactUsedKey,
			usedLng,
			usedNS
		};
	}
	isValidLookup(res) {
		return res !== void 0 && !(!this.options.returnNull && res === null) && !(!this.options.returnEmptyString && res === "");
	}
	getResource(code, ns, key, options = {}) {
		if (this.i18nFormat?.getResource) return this.i18nFormat.getResource(code, ns, key, options);
		return this.resourceStore.getResource(code, ns, key, options);
	}
	getUsedParamsDetails(options = {}) {
		const optionsKeys = [
			"defaultValue",
			"ordinal",
			"context",
			"replace",
			"lng",
			"lngs",
			"fallbackLng",
			"ns",
			"keySeparator",
			"nsSeparator",
			"returnObjects",
			"returnDetails",
			"joinArrays",
			"postProcess",
			"interpolation"
		];
		const useOptionsReplaceForData = options.replace && !isString$1(options.replace);
		let data = useOptionsReplaceForData ? options.replace : options;
		if (useOptionsReplaceForData && typeof options.count !== "undefined") data = {
			...data,
			count: options.count
		};
		if (this.options.interpolation.defaultVariables) data = {
			...this.options.interpolation.defaultVariables,
			...data
		};
		if (!useOptionsReplaceForData) {
			data = { ...data };
			for (const key of optionsKeys) delete data[key];
		}
		return data;
	}
	static hasDefaultValue(options) {
		const prefix = "defaultValue";
		for (const option in options) if (Object.prototype.hasOwnProperty.call(options, option) && option.startsWith(prefix) && void 0 !== options[option]) return true;
		return false;
	}
};
var LanguageUtil = class {
	constructor(options, logger = baseLogger) {
		this.options = options;
		this.supportedLngs = this.options.supportedLngs || false;
		this.logger = logger.create("languageUtils");
		this.resolveHierarchyCache = {};
		this.formattedCodes = /* @__PURE__ */ new Map();
	}
	clearCache() {
		this.resolveHierarchyCache = {};
		this.formattedCodes.clear();
	}
	getScriptPartFromCode(code) {
		code = getCleanedCode(code);
		if (!code || !code.includes("-")) return null;
		const p = code.split("-");
		if (p.length === 2) return null;
		p.pop();
		if (p[p.length - 1].toLowerCase() === "x") return null;
		return this.formatLanguageCode(p.join("-"));
	}
	getLanguagePartFromCode(code) {
		code = getCleanedCode(code);
		if (!code) return code;
		if (!code.includes("-")) return this.formatLanguageCode(code);
		const p = code.split("-");
		return this.formatLanguageCode(p[0]);
	}
	formatLanguageCode(code) {
		if (!isString$1(code)) return code;
		let formatted = this.formattedCodes.get(code);
		if (formatted !== void 0) return formatted;
		formatted = this.formatUncached(code);
		if (this.formattedCodes.size >= 1e3) this.formattedCodes.clear();
		this.formattedCodes.set(code, formatted);
		return formatted;
	}
	formatUncached(code) {
		const hasSubtags = code.includes("-");
		if (hasSubtags || this.options.cleanCode !== false) {
			let canonical;
			try {
				canonical = Intl.getCanonicalLocales(code)[0];
			} catch (e) {}
			if (canonical && (hasSubtags || canonical.toLowerCase() === code.toLowerCase())) return this.options.lowerCaseLng ? canonical.toLowerCase() : canonical;
			if (canonical) return code.toLowerCase();
		}
		return this.options.lowerCaseLng || this.options.cleanCode && !hasSubtags ? code.toLowerCase() : code;
	}
	isSupportedCode(code) {
		if (this.options.load === "languageOnly" || this.options.nonExplicitSupportedLngs) code = this.getLanguagePartFromCode(code);
		if (!this.supportedLngs || !this.supportedLngs.length) return true;
		if (!Array.isArray(this.supportedLngs)) return this.supportedLngs.includes(code);
		const formatted = this.formatLanguageCode(code);
		return this.supportedLngs.some((supportedLng) => this.formatLanguageCode(supportedLng) === formatted);
	}
	getBestMatchFromCodes(codes) {
		if (!codes) return null;
		let found;
		codes.forEach((code) => {
			if (found) return;
			const cleanedLng = this.formatLanguageCode(code);
			if (!this.options.supportedLngs || this.isSupportedCode(cleanedLng)) found = cleanedLng;
		});
		if (!found && this.options.supportedLngs) codes.forEach((code) => {
			if (found) return;
			const lngScOnly = this.getScriptPartFromCode(code);
			if (this.isSupportedCode(lngScOnly)) return found = lngScOnly;
			const lngOnly = this.getLanguagePartFromCode(code);
			if (this.isSupportedCode(lngOnly)) return found = lngOnly;
			found = this.options.supportedLngs.map((supportedLng) => this.formatLanguageCode(supportedLng)).find((supportedLng) => {
				if (supportedLng === lngOnly) return true;
				if (!supportedLng.includes("-") && !lngOnly.includes("-")) return false;
				if (supportedLng.includes("-") && !lngOnly.includes("-") && supportedLng.slice(0, supportedLng.indexOf("-")) === lngOnly) return true;
				return false;
			});
		});
		if (!found) found = this.getFallbackCodes(this.options.fallbackLng)[0];
		return found;
	}
	getFallbackCodes(fallbacks, code) {
		if (!fallbacks) return [];
		if (typeof fallbacks === "function") fallbacks = fallbacks(code);
		if (isString$1(fallbacks)) fallbacks = [fallbacks];
		if (Array.isArray(fallbacks)) return fallbacks;
		const getOwnFallback = (key) => Object.prototype.hasOwnProperty.call(fallbacks, key) ? fallbacks[key] : void 0;
		if (!code) return getOwnFallback("default") || [];
		let found = getOwnFallback(code);
		if (!found) found = getOwnFallback(this.getScriptPartFromCode(code));
		if (!found) found = getOwnFallback(this.formatLanguageCode(code));
		if (!found) found = getOwnFallback(this.getLanguagePartFromCode(code));
		if (!found) found = getOwnFallback("default");
		return found || [];
	}
	toResolveHierarchy(code, fallbackCode) {
		const fallbackLng = this.options.fallbackLng;
		const fallbackLngKey = Array.isArray(fallbackLng) ? fallbackLng.join("|") : fallbackLng;
		if (fallbackLngKey !== this._cachedFallbackLng) {
			this.resolveHierarchyCache = {};
			this._cachedFallbackLng = fallbackLngKey;
		}
		const hasCacheableFallback = fallbackCode === void 0 || fallbackCode === false || isString$1(fallbackCode);
		const usesUncacheableOptionsFallback = fallbackCode === void 0 && typeof this.options.fallbackLng === "function";
		const cacheable = isString$1(code) && hasCacheableFallback && !usesUncacheableOptionsFallback;
		let cacheKey = null;
		if (cacheable) {
			let fallbackCacheKey;
			if (fallbackCode === void 0) fallbackCacheKey = "undefined";
			else if (fallbackCode === false) fallbackCacheKey = "boolean:false";
			else fallbackCacheKey = `string:${fallbackCode}`;
			cacheKey = `${code.length}:${code}|${fallbackCacheKey}`;
		}
		if (cacheKey !== null) {
			const cached = this.resolveHierarchyCache[cacheKey];
			if (cached !== void 0) return cached.slice();
		}
		const fallbackCodes = this.getFallbackCodes((fallbackCode === false ? [] : fallbackCode) || this.options.fallbackLng || [], code);
		const codes = [];
		const addCode = (c) => {
			if (!c) return;
			if (this.isSupportedCode(c)) codes.push(c);
			else this.logger.warn(`rejecting language code not found in supportedLngs: ${c}`);
		};
		if (isString$1(code) && (code.includes("-") || code.includes("_"))) {
			if (this.options.load !== "languageOnly") addCode(this.formatLanguageCode(code));
			if (this.options.load !== "languageOnly" && this.options.load !== "currentOnly") addCode(this.getScriptPartFromCode(code));
			if (this.options.load !== "currentOnly") addCode(this.getLanguagePartFromCode(code));
		} else if (isString$1(code)) addCode(this.formatLanguageCode(code));
		fallbackCodes.forEach((fc) => {
			const formattedFc = this.formatLanguageCode(fc);
			if (!codes.includes(formattedFc)) addCode(formattedFc);
		});
		if (cacheKey !== null) {
			if (Object.keys(this.resolveHierarchyCache).length >= 1e3) this.resolveHierarchyCache = {};
			this.resolveHierarchyCache[cacheKey] = codes;
			return codes.slice();
		}
		return codes;
	}
};
var suffixesOrder = {
	zero: 0,
	one: 1,
	two: 2,
	few: 3,
	many: 4,
	other: 5
};
var dummyRule = {
	select: (count) => count === 1 ? "one" : "other",
	resolvedOptions: () => ({ pluralCategories: ["one", "other"] })
};
var PluralResolver = class {
	constructor(languageUtils, options = {}, logger = baseLogger) {
		this.languageUtils = languageUtils;
		this.options = options;
		this.logger = logger.create("pluralResolver");
		this.pluralRulesCache = {};
	}
	clearCache() {
		this.pluralRulesCache = {};
	}
	getRule(code, options = {}) {
		const cleanedCode = getCleanedCode(code === "dev" ? "en" : code);
		const type = options.ordinal ? "ordinal" : "cardinal";
		const cacheKey = JSON.stringify({
			cleanedCode,
			type
		});
		if (cacheKey in this.pluralRulesCache) return this.pluralRulesCache[cacheKey];
		let rule;
		try {
			rule = new Intl.PluralRules(cleanedCode, { type });
		} catch (err) {
			if (typeof Intl === "undefined") {
				this.logger.error("No Intl support, please use an Intl polyfill!");
				return dummyRule;
			}
			if (!code.match(/-|_/)) return dummyRule;
			const lngPart = this.languageUtils.getLanguagePartFromCode(code);
			rule = this.getRule(lngPart, options);
		}
		if (Object.keys(this.pluralRulesCache).length >= 1e3) this.pluralRulesCache = {};
		this.pluralRulesCache[cacheKey] = rule;
		return rule;
	}
	needsPlural(code, options = {}) {
		let rule = this.getRule(code, options);
		if (!rule) rule = this.getRule("dev", options);
		return rule?.resolvedOptions().pluralCategories.length > 1;
	}
	getPluralFormsOfKey(code, key, options = {}) {
		return this.getSuffixes(code, options).map((suffix) => `${key}${suffix}`);
	}
	getSuffixes(code, options = {}) {
		let rule = this.getRule(code, options);
		if (!rule) rule = this.getRule("dev", options);
		if (!rule) return [];
		return rule.resolvedOptions().pluralCategories.sort((pluralCategory1, pluralCategory2) => suffixesOrder[pluralCategory1] - suffixesOrder[pluralCategory2]).map((pluralCategory) => `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ""}${pluralCategory}`);
	}
	getSuffix(code, count, options = {}) {
		const rule = this.getRule(code, options);
		if (rule) {
			const n = typeof count === "bigint" ? Number(count) : count;
			return `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ""}${rule.select(n)}`;
		}
		this.logger.warn(`no plural rule found for: ${code}`);
		return this.getSuffix("dev", count, options);
	}
};
var deepFindWithDefaults = (data, defaultData, key, keySeparator = ".", ignoreJSONStructure = true) => {
	let path = getPathWithDefaults(data, defaultData, key);
	if (path == null && ignoreJSONStructure && isString$1(key)) {
		path = deepFind(data, key, keySeparator);
		if (path === void 0) path = deepFind(defaultData, key, keySeparator);
	}
	return path;
};
var escapeNestingOptionsValue = (value) => makeString(value).replace(/["'\\&<>\u0000-\u001f]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
var Interpolator = class {
	constructor(options = {}, logger = baseLogger) {
		this.logger = logger.create("interpolator");
		this.options = options;
		this.format = options?.interpolation?.format || ((value) => value);
		this.init(options);
	}
	init(options = {}) {
		if (!options.interpolation) options.interpolation = { escapeValue: true };
		const { escape: escape$1, escapeValue, useRawValueToEscape, prefix, suffix, formatSeparator, unescapeSuffix, unescapePrefix, nestingPrefix, nestingSuffix, nestingOptionsSeparator, maxReplaces, alwaysFormat } = options.interpolation;
		this.escape = escape$1 !== void 0 ? escape$1 : escape;
		this.escapeValue = escapeValue !== void 0 ? escapeValue : true;
		this.useRawValueToEscape = useRawValueToEscape !== void 0 ? useRawValueToEscape : false;
		this.prefix = prefix ? regexEscape(prefix) : "{{";
		this.suffix = suffix ? regexEscape(suffix) : "}}";
		this.formatSeparator = formatSeparator || ",";
		this.unescapePrefix = unescapeSuffix ? "" : unescapePrefix ? regexEscape(unescapePrefix) : "-";
		this.unescapeSuffix = this.unescapePrefix ? "" : unescapeSuffix ? regexEscape(unescapeSuffix) : "";
		this.prefixText = prefix || "{{";
		this.nestingPrefixText = nestingPrefix || "$t(";
		this.nestingPrefix = regexEscape(nestingPrefix || "$t(");
		this.nestingSuffix = regexEscape(nestingSuffix || ")");
		this.nestingOptionsSeparator = nestingOptionsSeparator || ",";
		this.maxReplaces = maxReplaces || 1e3;
		this.alwaysFormat = alwaysFormat !== void 0 ? alwaysFormat : false;
		this.resetRegExp();
	}
	reset() {
		if (this.options) this.init(this.options);
	}
	resetRegExp() {
		const getOrResetRegExp = (existingRegExp, pattern) => {
			if (existingRegExp?.source === pattern) {
				existingRegExp.lastIndex = 0;
				return existingRegExp;
			}
			return new RegExp(pattern, "g");
		};
		this.regexp = getOrResetRegExp(this.regexp, `${this.prefix}(.+?)${this.suffix}`);
		this.regexpUnescape = getOrResetRegExp(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`);
		this.nestingRegexp = getOrResetRegExp(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']|"[^"]*"|'[^']*'|\\((?:[^()"']|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`);
	}
	interpolate(str, data, lng, options, escape) {
		let match;
		let value;
		let replaces;
		const original = str;
		const defaultData = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {};
		const handleFormat = (key) => {
			if (!key.includes(this.formatSeparator)) {
				const path = deepFindWithDefaults(data, defaultData, key, this.options.keySeparator, this.options.ignoreJSONStructure);
				return this.alwaysFormat ? this.format(path, void 0, lng, {
					...options,
					...data,
					interpolationkey: key
				}) : path;
			}
			const p = key.split(this.formatSeparator);
			const k = p.shift().trim();
			const f = p.join(this.formatSeparator).trim();
			return this.format(deepFindWithDefaults(data, defaultData, k, this.options.keySeparator, this.options.ignoreJSONStructure), f, lng, {
				...options,
				...data,
				interpolationkey: k
			});
		};
		this.resetRegExp();
		if (typeof str === "string" && /\$t\([^)]*\{[^}]*\{\{-/.test(str)) this.logger.warn("nesting options string contains a variable inserted unescaped with {{- }}: if its value is attacker-controlled it can inject additional nesting options (e.g. redirect lng/ns). Use {{var}} there, which is escaped for the options, or sanitise untrusted input before passing it to t().");
		const missingInterpolationHandler = options?.missingInterpolationHandler || this.options.missingInterpolationHandler;
		const skipOnVariables = options?.interpolation?.skipOnVariables !== void 0 ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
		if (isString$1(str) && !str.includes(this.prefixText)) return str;
		if (!escape) {
			escape = (val) => this.escapeValue ? this.escape(val) : val;
			if (isString$1(str) && str.includes(this.nestingPrefixText)) {
				const nestingRegexp = new RegExp(this.nestingRegexp);
				const optionsRegexp = new RegExp(`${regexEscape(this.nestingOptionsSeparator)}[ ]*{`);
				let out = "";
				let lastEnd = 0;
				let nesting;
				while (nesting = nestingRegexp.exec(str)) {
					const inner = nesting.index + this.nestingPrefixText.length;
					const opts = optionsRegexp.exec(nesting[1]);
					const start = opts ? inner + opts.index + opts[0].length - 1 : -1;
					const end = inner + nesting[1].lastIndexOf("}") + 1;
					if (start !== -1 && end > start && !str.startsWith(this.prefixText, start)) {
						out += this.interpolate(str.slice(lastEnd, start), data, lng, options, escape) + str.slice(start, end);
						lastEnd = end;
					}
				}
				if (lastEnd) return out + this.interpolate(str.slice(lastEnd), data, lng, options, escape);
			}
		}
		const todos = [{
			regex: this.regexpUnescape,
			safeValue: (val) => val
		}, {
			regex: this.regexp,
			safeValue: escape
		}];
		const unescapedValues = [];
		let shift = 0;
		todos.forEach((todo) => {
			replaces = 0;
			while (match = todo.regex.exec(str)) {
				const at = match.index - shift;
				const written = unescapedValues.find(([start, end]) => at >= start && at < end);
				if (written) {
					todo.regex.lastIndex = written[1] + shift;
					continue;
				}
				const matchedVar = match[1].trim();
				value = handleFormat(matchedVar);
				if (value === void 0) {
					if (typeof missingInterpolationHandler === "function") {
						const temp = missingInterpolationHandler(str, match, options);
						value = isString$1(temp) ? temp : "";
					} else if (options && Object.prototype.hasOwnProperty.call(options, matchedVar.split(this.formatSeparator)[0].trim())) value = "";
					else if (skipOnVariables) {
						if (this.logger.debug) this.logger.once(`${original}\u0000${match[0]}`, "warn", `missed to pass in variable ${matchedVar} for interpolating ${original}`);
						value = match[0];
						continue;
					} else {
						this.logger.warn(`missed to pass in variable ${matchedVar} for interpolating ${str}`);
						value = "";
					}
				} else if (!isString$1(value) && !this.useRawValueToEscape) value = makeString(value);
				const safeValue = makeString(todo.safeValue(value));
				str = str.slice(0, match.index) + safeValue + str.slice(match.index + match[0].length);
				if (skipOnVariables) {
					if (todo.regex === this.regexpUnescape) unescapedValues.push([match.index, match.index + safeValue.length]);
					else shift += safeValue.length - match[0].length;
					todo.regex.lastIndex += safeValue.length;
					todo.regex.lastIndex -= match[0].length;
				} else todo.regex.lastIndex = 0;
				replaces++;
				if (replaces >= this.maxReplaces) break;
			}
		});
		return str;
	}
	nest(str, fc, options = {}) {
		let match;
		let value;
		let clonedOptions;
		const handleHasOptions = (key, inheritedOptions) => {
			const sep = this.nestingOptionsSeparator;
			if (!key.includes(sep)) return key;
			const c = key.split(new RegExp(`${regexEscape(sep)}[ ]*{`));
			const template = `{${c[1]}`;
			key = c[0];
			let optionsString;
			const parse = (escape) => {
				optionsString = this.interpolate(template, inheritedOptions, options.lng, options, escape);
				const matchedSingleQuotes = optionsString.match(/'/g);
				const matchedDoubleQuotes = optionsString.match(/"/g);
				if ((matchedSingleQuotes?.length ?? 0) % 2 === 0 && !matchedDoubleQuotes || (matchedDoubleQuotes?.length ?? 0) % 2 !== 0) optionsString = optionsString.replace(/'/g, "\"");
				return JSON.parse(optionsString);
			};
			try {
				const parsed = parse(escapeNestingOptionsValue);
				const verbatim = this.escapeValue ? Object.keys(parsed).filter((k) => k.startsWith("defaultValue") || k === "joinArrays") : [];
				if (verbatim.length) {
					const escaped = parse((val) => escapeNestingOptionsValue(this.escape(val)));
					verbatim.forEach((k) => {
						parsed[k] = escaped[k];
					});
				}
				clonedOptions = inheritedOptions ? {
					...inheritedOptions,
					...parsed
				} : parsed;
			} catch (e) {
				this.logger.warn(`failed parsing options string in nesting for key ${key}`, e);
				return `${key}${sep}${optionsString}`;
			}
			if (clonedOptions.defaultValue && clonedOptions.defaultValue.includes(this.prefix)) delete clonedOptions.defaultValue;
			return key;
		};
		if (isString$1(str) && !str.includes(this.nestingPrefixText)) return str;
		const nestingRegexp = new RegExp(this.nestingRegexp);
		let out = "";
		let lastEnd = 0;
		while (match = nestingRegexp.exec(str)) {
			let formatters = [];
			clonedOptions = { ...options };
			clonedOptions = clonedOptions.replace && !isString$1(clonedOptions.replace) ? clonedOptions.replace : clonedOptions;
			clonedOptions.applyPostProcessor = false;
			delete clonedOptions.defaultValue;
			const keyEndIndex = /{.*}/s.test(match[1]) ? match[1].lastIndexOf("}") + 1 : match[1].indexOf(this.formatSeparator);
			if (keyEndIndex !== -1) {
				formatters = match[1].slice(keyEndIndex).split(this.formatSeparator).map((elem) => elem.trim()).filter(Boolean);
				match[1] = match[1].slice(0, keyEndIndex);
			}
			value = fc(handleHasOptions.call(this, match[1].trim(), clonedOptions), clonedOptions);
			if (value && match[0] === str && !isString$1(value)) return value;
			if (!isString$1(value)) value = makeString(value);
			if (!value) {
				this.logger.warn(`missed to resolve ${match[1]} for nesting ${str}`);
				value = "";
			}
			if (formatters.length) value = formatters.reduce((v, f) => this.format(v, f, options.lng, {
				...options,
				interpolationkey: match[1].trim()
			}), value.trim());
			out += str.slice(lastEnd, match.index) + makeString(value);
			lastEnd = nestingRegexp.lastIndex;
			this.regexp.lastIndex = 0;
		}
		return lastEnd ? out + str.slice(lastEnd) : str;
	}
};
var parseFormatStr = (formatStr) => {
	let formatName = formatStr.toLowerCase().trim();
	const formatOptions = {};
	if (formatStr.includes("(")) {
		const p = formatStr.split("(");
		formatName = p[0].toLowerCase().trim();
		const optStr = p[1].slice(0, -1);
		if (formatName === "currency" && !optStr.includes(":")) {
			if (!formatOptions.currency) formatOptions.currency = optStr.trim();
		} else if (formatName === "relativetime" && !optStr.includes(":")) {
			if (!formatOptions.range) formatOptions.range = optStr.trim();
		} else optStr.split(";").forEach((opt) => {
			if (opt) {
				const [key, ...rest] = opt.split(":");
				const val = rest.join(":").trim().replace(/^'+|'+$/g, "");
				const trimmedKey = key.trim();
				if (!formatOptions[trimmedKey]) formatOptions[trimmedKey] = val;
				if (val === "false") formatOptions[trimmedKey] = false;
				if (val === "true") formatOptions[trimmedKey] = true;
				if (!isNaN(val) && val.trim() !== "") formatOptions[trimmedKey] = parseFloat(val);
			}
		});
	}
	return {
		formatName,
		formatOptions
	};
};
var cachedFormattersLimit = 1e3;
var createCachedFormatter = (fn) => {
	const cache = /* @__PURE__ */ new Map();
	return (v, l, o) => {
		let optForCache = o;
		if (o && o.interpolationkey && o.formatParams && o.formatParams[o.interpolationkey] && o[o.interpolationkey]) optForCache = {
			...optForCache,
			[o.interpolationkey]: void 0
		};
		let key;
		try {
			key = l + JSON.stringify(optForCache);
		} catch (e) {
			return fn(getCleanedCode(l), o)(v);
		}
		let frm = cache.get(key);
		if (!frm) {
			frm = fn(getCleanedCode(l), o);
			if (cache.size >= cachedFormattersLimit) cache.delete(cache.keys().next().value);
			cache.set(key, frm);
		}
		return frm(v);
	};
};
var createNonCachedFormatter = (fn) => (v, l, o) => fn(getCleanedCode(l), o)(v);
var Formatter = class {
	constructor(options = {}) {
		this.logger = baseLogger.create("formatter");
		this.options = options;
		this.init(options);
	}
	init(services, options = { interpolation: {} }) {
		if (services?.logger?.create) this.logger = services.logger.create("formatter");
		this.formatSeparator = options.interpolation.formatSeparator || ",";
		const cf = options.cacheInBuiltFormats ? createCachedFormatter : createNonCachedFormatter;
		this.formats = {
			number: cf((lng, opt) => {
				const formatter = new Intl.NumberFormat(lng, { ...opt });
				return (val) => formatter.format(val);
			}),
			currency: cf((lng, opt) => {
				const formatter = new Intl.NumberFormat(lng, {
					...opt,
					style: "currency"
				});
				return (val) => formatter.format(val);
			}),
			datetime: cf((lng, opt) => {
				const formatter = new Intl.DateTimeFormat(lng, { ...opt });
				return (val) => formatter.format(val);
			}),
			relativetime: cf((lng, opt) => {
				const formatter = new Intl.RelativeTimeFormat(lng, { ...opt });
				return (val) => formatter.format(val, opt.range || "day");
			}),
			list: cf((lng, opt) => {
				const formatter = new Intl.ListFormat(lng, { ...opt });
				return (val) => formatter.format(val);
			})
		};
	}
	add(name, fc) {
		this.formats[name.toLowerCase().trim()] = fc;
	}
	addCached(name, fc) {
		this.formats[name.toLowerCase().trim()] = createCachedFormatter(fc);
	}
	format(value, format, lng, options = {}) {
		if (!format) return value;
		if (value == null) return value;
		const rawFormats = format.split(this.formatSeparator);
		const formats = [];
		for (let i = 0; i < rawFormats.length; i++) {
			let f = rawFormats[i];
			while (f.indexOf("(") > -1 && !f.includes(")") && i + 1 < rawFormats.length) f = `${f}${this.formatSeparator}${rawFormats[++i]}`;
			formats.push(f);
		}
		return formats.reduce((mem, f) => {
			const { formatName, formatOptions } = parseFormatStr(f);
			if (this.formats[formatName]) {
				let formatted = mem;
				try {
					const valOptions = options?.formatParams?.[options.interpolationkey] || {};
					const l = valOptions.locale || valOptions.lng || options.locale || options.lng || lng;
					formatted = this.formats[formatName](mem, l, {
						...formatOptions,
						...options,
						...valOptions
					});
				} catch (error) {
					this.logger.warn(error);
				}
				return formatted;
			} else this.logger.warn(`there was no format function for ${formatName}`);
			return mem;
		}, value);
	}
};
var maxFailedLoads = 1e3;
var removePending = (q, name) => {
	if (q.pending[name] !== void 0) {
		delete q.pending[name];
		q.pendingCount--;
	}
};
var Connector = class extends EventEmitter {
	constructor(backend, store, services, options = {}) {
		super();
		this.backend = backend;
		this.store = store;
		this.services = services;
		this.languageUtils = services.languageUtils;
		this.options = options;
		this.logger = (services.logger || baseLogger).create("backendConnector");
		this.waitingReads = [];
		this.maxParallelReads = options.maxParallelReads || 10;
		this.readingCalls = 0;
		this.maxRetries = options.maxRetries >= 0 ? options.maxRetries : 5;
		this.retryTimeout = options.retryTimeout >= 1 ? options.retryTimeout : 350;
		this.state = {};
		this.failed = /* @__PURE__ */ new Set();
		this.queue = [];
		this.backend?.init?.(services, options.backend, options);
		this.callbackApi = callbackApiOf(this.backend);
		if (this.backend && this.callbackApi === void 0 && (this.backend.read || this.backend.create)) this.logger.deprecate("backend: set callbackApi to declare the calling convention (true: read(language, namespace, callback) and create(languages, namespace, key, fallbackValue, callback, options); false: both return a promise or a value); guessing it from the number of parameters is deprecated");
	}
	queueLoad(languages, namespaces, options, callback) {
		const toLoad = {};
		const pending = {};
		const toLoadLanguages = {};
		const toLoadNamespaces = {};
		languages.forEach((lng) => {
			let hasAllNamespaces = true;
			namespaces.forEach((ns) => {
				const name = `${lng}|${ns}`;
				if (!options.reload && this.store.hasResourceBundle(lng, ns)) this.state[name] = 2;
				else if (!options.reload && this.state[name] < 0);
				else if (this.state[name] === 1) {
					if (pending[name] === void 0) pending[name] = true;
				} else {
					this.state[name] = 1;
					hasAllNamespaces = false;
					if (pending[name] === void 0) pending[name] = true;
					if (toLoad[name] === void 0) toLoad[name] = true;
					if (toLoadNamespaces[ns] === void 0) toLoadNamespaces[ns] = true;
				}
			});
			if (!hasAllNamespaces) toLoadLanguages[lng] = true;
		});
		if (Object.keys(toLoad).length || Object.keys(pending).length) this.queue.push({
			pending,
			pendingCount: Object.keys(pending).length,
			loaded: {},
			errors: [],
			callback
		});
		return {
			toLoad: Object.keys(toLoad),
			pending: Object.keys(pending),
			toLoadLanguages: Object.keys(toLoadLanguages),
			toLoadNamespaces: Object.keys(toLoadNamespaces)
		};
	}
	loaded(name, err, data) {
		const s = name.split("|");
		const lng = s[0];
		const ns = s[1];
		if (err) this.emit("failedLoading", lng, ns, err);
		if (!err && data) this.store.addResourceBundle(lng, ns, data, void 0, void 0, { skipCopy: true });
		this.state[name] = err ? -1 : 2;
		if (err && data) this.state[name] = 0;
		this.failed.delete(name);
		if (err) {
			this.failed.add(name);
			if (this.failed.size > maxFailedLoads) {
				const oldest = this.failed.values().next().value;
				this.failed.delete(oldest);
				if (this.state[oldest] < 1) delete this.state[oldest];
			}
		}
		const loaded = {};
		const thrown = [];
		this.queue.forEach((q) => {
			pushPath(q.loaded, [lng], ns);
			removePending(q, name);
			if (err) q.errors.push(err);
			if (q.pendingCount === 0 && !q.done) {
				Object.keys(q.loaded).forEach((l) => {
					if (!Object.prototype.hasOwnProperty.call(loaded, l)) loaded[l] = {};
					const loadedKeys = q.loaded[l];
					if (loadedKeys.length) loadedKeys.forEach((n) => {
						if (loaded[l][n] === void 0) loaded[l][n] = true;
					});
				});
				q.done = true;
				try {
					if (q.errors.length) q.callback(q.errors);
					else q.callback();
				} catch (e) {
					thrown.push(e);
				}
			}
		});
		this.queue = this.queue.filter((q) => !q.done);
		this.emit("loaded", loaded);
		if (thrown.length) throw thrown[0];
	}
	read(lng, ns, fcName, tried = 0, wait = this.retryTimeout, callback) {
		if (!lng.length) return callback(null, {});
		if (this.readingCalls >= this.maxParallelReads) {
			this.waitingReads.push({
				lng,
				ns,
				fcName,
				tried,
				wait,
				callback
			});
			return;
		}
		this.readingCalls++;
		const resolver = (err, data) => {
			this.readingCalls--;
			if (this.waitingReads.length > 0) {
				const next = this.waitingReads.shift();
				this.read(next.lng, next.ns, next.fcName, next.tried, next.wait, next.callback);
			}
			if (err && data && tried < this.maxRetries) {
				setTimeout(() => {
					this.read(lng, ns, fcName, tried + 1, wait * 2, callback);
				}, wait);
				return;
			}
			callback(err, data);
		};
		const fc = this.backend[fcName].bind(this.backend);
		if (this.callbackApi === false || this.callbackApi === void 0 && fc.length === 2) {
			let r;
			try {
				r = fc(lng, ns);
			} catch (err) {
				resolver(err);
				return;
			}
			if (r && typeof r.then === "function") r.then((data) => resolver(null, data), resolver);
			else resolver(null, r);
			return;
		}
		return fc(lng, ns, resolver);
	}
	prepareLoading(languages, namespaces, options = {}, callback) {
		if (!this.backend) {
			this.logger.warn("No backend was added via i18next.use. Will not load resources.");
			return callback && callback();
		}
		if (isString$1(languages)) languages = this.languageUtils.toResolveHierarchy(languages);
		if (isString$1(namespaces)) namespaces = [namespaces];
		const toLoad = this.queueLoad(languages, namespaces, options, callback);
		if (!toLoad.toLoad.length) {
			if (!toLoad.pending.length) callback();
			return null;
		}
		toLoad.toLoad.forEach((name) => {
			this.loadOne(name);
		});
	}
	load(languages, namespaces, callback) {
		this.prepareLoading(languages, namespaces, {}, callback);
	}
	reload(languages, namespaces, callback) {
		this.prepareLoading(languages, namespaces, { reload: true }, callback);
	}
	loadOne(name, prefix = "") {
		const s = name.split("|");
		const lng = s[0];
		const ns = s[1];
		this.read(lng, ns, "read", void 0, void 0, (err, data) => {
			if (err) this.logger.warn(`${prefix}loading namespace ${ns} for language ${lng} failed`, err);
			if (!err && data) this.logger.log(`${prefix}loaded namespace ${ns} for language ${lng}`, data);
			this.loaded(name, err, data);
		});
	}
	saveMissing(languages, namespace, key, fallbackValue, isUpdate, options = {}, clb = () => {}, hasLoadedNamespace = this.newestCloneHasLoadedNamespace || this.services?.utils?.hasLoadedNamespace) {
		if (hasLoadedNamespace && !hasLoadedNamespace(namespace)) {
			this.logger.warn(`did not save key "${key}" as the namespace "${namespace}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");
			return;
		}
		if (key === void 0 || key === null || key === "") return;
		if (this.backend?.create) {
			const opts = {
				...options,
				isUpdate
			};
			const fc = this.backend.create.bind(this.backend);
			if (this.callbackApi === false || this.callbackApi === void 0 && fc.length < 6) try {
				let r;
				if (this.callbackApi === false || fc.length === 5) r = fc(languages, namespace, key, fallbackValue, opts);
				else r = fc(languages, namespace, key, fallbackValue);
				if (r && typeof r.then === "function") r.then((data) => clb(null, data)).catch(clb);
				else clb(null, r);
			} catch (err) {
				clb(err);
			}
			else fc(languages, namespace, key, fallbackValue, clb, opts);
		}
		if (!languages || !languages[0]) return;
		this.store.addResource(languages[0], namespace, key, fallbackValue);
	}
};
var get = () => ({
	debug: false,
	initAsync: true,
	ns: ["translation"],
	defaultNS: ["translation"],
	fallbackLng: false,
	fallbackNS: false,
	supportedLngs: false,
	nonExplicitSupportedLngs: false,
	load: "all",
	preload: false,
	keySeparator: ".",
	nsSeparator: ":",
	pluralSeparator: "_",
	contextSeparator: "_",
	enableSelector: false,
	partialBundledLanguages: false,
	saveMissing: false,
	updateMissing: false,
	saveMissingTo: "fallback",
	saveMissingPlurals: true,
	missingKeyHandler: false,
	missingInterpolationHandler: false,
	postProcess: false,
	postProcessPassResolved: false,
	returnNull: false,
	returnEmptyString: false,
	returnObjects: false,
	joinArrays: false,
	returnedObjectHandler: false,
	parseMissingKeyHandler: false,
	appendNamespaceToMissingKey: false,
	appendNamespaceToCIMode: false,
	overloadTranslationOptionHandler: (args) => {
		let ret = {};
		if (typeof args[1] === "object") ret = args[1];
		if (isString$1(args[1])) ret.defaultValue = args[1];
		if (isString$1(args[2])) ret.tDescription = args[2];
		if (typeof args[2] === "object" || typeof args[3] === "object") {
			const options = args[3] || args[2];
			Object.keys(options).forEach((key) => {
				ret[key] = options[key];
			});
		}
		return ret;
	},
	interpolation: {
		escapeValue: true,
		prefix: "{{",
		suffix: "}}",
		formatSeparator: ",",
		unescapePrefix: "-",
		nestingPrefix: "$t(",
		nestingSuffix: ")",
		nestingOptionsSeparator: ",",
		maxReplaces: 1e3,
		skipOnVariables: true
	},
	cacheInBuiltFormats: true
});
var transformOptions = (options) => {
	if (isString$1(options.ns)) options.ns = [options.ns];
	if (isString$1(options.fallbackLng)) options.fallbackLng = [options.fallbackLng];
	if (isString$1(options.fallbackNS)) options.fallbackNS = [options.fallbackNS];
	if (options.supportedLngs && !options.supportedLngs.includes("cimode")) options.supportedLngs = options.supportedLngs.concat(["cimode"]);
	return options;
};
var noop = () => {};
var withDefaults = (options) => {
	const defOpts = get();
	const merged = {
		...defOpts,
		...options
	};
	merged.interpolation = {
		...defOpts.interpolation,
		...options.interpolation
	};
	if (typeof merged.overloadTranslationOptionHandler !== "function") merged.overloadTranslationOptionHandler = defOpts.overloadTranslationOptionHandler;
	return merged;
};
var configuredLanguageCodes = (options) => {
	const codes = [].concat(options.supportedLngs || [], options.preload || []);
	codes.push(...Object.keys(options.resources || {}));
	const fallbackLng = options.fallbackLng;
	if (isString$1(fallbackLng) || Array.isArray(fallbackLng)) codes.push(...[].concat(fallbackLng));
	else if (fallbackLng && typeof fallbackLng === "object") Object.keys(fallbackLng).forEach((code) => {
		if (code !== "default") codes.push(code);
		codes.push(...[].concat(fallbackLng[code]));
	});
	return codes;
};
var isRefusedLanguageCode = (i18n, code) => {
	if (!isString$1(code) || isSafeLanguageCode(code) || i18n.configuredLngs?.has(code)) return false;
	i18n.logger.once(`lng:${code}`, "warn", `refused the language code '${code.slice(0, 64)}' from lng, changeLanguage(), the language detector or loadLanguages(): it is not configured and has other characters than letters, digits, '-', '_', '@' and '.' (or '..', or more than 128). List it in supportedLngs to use it`);
	return true;
};
var bindMemberFunctions = (inst) => {
	Object.getOwnPropertyNames(Object.getPrototypeOf(inst)).forEach((mem) => {
		if (typeof inst[mem] === "function") inst[mem] = inst[mem].bind(inst);
	});
};
var instance = class I18n extends EventEmitter {
	constructor(options = {}, callback) {
		super();
		this.userOptions = transformOptions(options);
		this.options = withDefaults(this.userOptions);
		this.services = { postProcessors: Object.create(null) };
		this.logger = new Logger(null, this.options);
		this.modules = { external: [] };
		bindMemberFunctions(this);
		if (callback && !this.isInitialized && !options.isClone) {
			if (!this.userOptions.initAsync) {
				this.init(options, callback);
				return this;
			}
			setTimeout(() => {
				this.init(options, callback);
			}, 0);
		}
	}
	init(options = {}, callback) {
		this.isInitializing = true;
		if (typeof options === "function") {
			callback = options;
			options = {};
		}
		if (options.defaultNS == null && options.ns) {
			if (isString$1(options.ns)) options.defaultNS = options.ns;
			else if (!options.ns.includes("translation")) options.defaultNS = options.ns[0];
		}
		transformOptions(options);
		const userOptions = {
			...this.userOptions,
			...options
		};
		this.options = withDefaults({
			...this.options,
			...options
		});
		if (userOptions.keySeparator !== void 0) this.options.userDefinedKeySeparator = userOptions.keySeparator;
		if (userOptions.nsSeparator !== void 0) this.options.userDefinedNsSeparator = userOptions.nsSeparator;
		if (!this.options.isClone) this.configuredLngs = /* @__PURE__ */ new Set([...this.configuredLngs || [], ...configuredLanguageCodes(userOptions)]);
		const createClassOnDemand = (ClassOrObject) => {
			if (!ClassOrObject) return null;
			if (typeof ClassOrObject === "function") return new ClassOrObject();
			return ClassOrObject;
		};
		if (!this.options.isClone) {
			this.logger.init(createClassOnDemand(this.modules.logger), this.options);
			const { logger } = this;
			this.pendingWarnings?.forEach((msg) => this.logger.warn(msg));
			this.pendingWarnings = void 0;
			let formatter;
			if (this.modules.formatter) formatter = this.modules.formatter;
			else formatter = Formatter;
			const lu = new LanguageUtil(this.options, logger);
			this.store = new ResourceStore(this.options.resources, this.options, logger);
			const s = this.services;
			s.logger = logger;
			s.resourceStore = this.store;
			s.languageUtils = lu;
			s.pluralResolver = new PluralResolver(lu, { prepend: this.options.pluralSeparator }, logger);
			if (formatter) {
				s.formatter = createClassOnDemand(formatter);
				if (s.formatter.init) s.formatter.init(s, this.options);
				this.options.interpolation.format = s.formatter.format.bind(s.formatter);
			}
			s.interpolator = new Interpolator(this.options, logger);
			s.utils = {
				hasLoadedNamespace: this.hasLoadedNamespace.bind(this),
				reloadResources: this.reloadResources.bind(this)
			};
			s.backendConnector = new Connector(createClassOnDemand(this.modules.backend), s.resourceStore, s, this.options);
			s.backendConnector.on("*", (event, ...args) => {
				this.emit(event, ...args);
			});
			if (this.modules.languageDetector) {
				s.languageDetector = createClassOnDemand(this.modules.languageDetector);
				if (s.languageDetector.init) s.languageDetector.init(s, this.options.detection, this.options);
				if (s.languageDetector.async && callbackApiOf(s.languageDetector) === void 0) this.logger.deprecate("languageDetector: set callbackApi to declare how the async detect() answers (true: detect(callback); false: detect() returns a promise); guessing it from the number of parameters is deprecated");
			}
			if (this.modules.i18nFormat) {
				s.i18nFormat = createClassOnDemand(this.modules.i18nFormat);
				if (s.i18nFormat.init) s.i18nFormat.init(this);
			}
			this.translator = new Translator(this.services, this.options);
			this.translator.on("*", (event, ...args) => {
				this.emit(event, ...args);
			});
			this.modules.external.forEach((m) => {
				if (m.init) m.init(this);
			});
		}
		this.format = this.options.interpolation.format;
		if (!callback) callback = noop;
		if (this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
			const codes = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
			if (codes.length > 0 && codes[0] !== "dev") this.options.lng = codes[0];
		}
		if (!this.services.languageDetector && !this.options.lng) this.logger.warn("init: no languageDetector is used and no lng is defined");
		[
			"getResource",
			"hasResourceBundle",
			"getResourceBundle",
			"getDataByLanguage"
		].forEach((fcName) => {
			this[fcName] = (...args) => this.store[fcName](...args);
		});
		[
			"addResource",
			"addResources",
			"addResourceBundle",
			"removeResourceBundle"
		].forEach((fcName) => {
			this[fcName] = (...args) => {
				this.store[fcName](...args);
				return this;
			};
		});
		const deferred = defer();
		const load = () => {
			const finish = (err, t) => {
				this.isInitializing = false;
				if (this.isInitialized && !this.initializedStoreOnce) this.logger.warn("init: i18next is already initialized. You should call init just once!");
				this.isInitialized = true;
				if (!this.options.isClone) this.logger.log("initialized", this.options);
				this.emit("initialized", this.options);
				deferred.resolve(t);
				callback(err, t);
			};
			if ((this.languages || this.isLanguageChangingTo) && !this.isInitialized) return finish(null, this.t.bind(this));
			this.changeLanguage(this.options.lng, finish);
		};
		if (this.options.resources || !this.options.initAsync) load();
		else setTimeout(load, 0);
		return deferred;
	}
	loadResources(language, callback = noop) {
		let usedCallback = callback;
		const usedLng = isString$1(language) ? language : this.language;
		if (typeof language === "function") usedCallback = language;
		if (!this.options.resources || this.options.partialBundledLanguages) {
			if (usedLng?.toLowerCase() === "cimode" && (!this.options.preload || this.options.preload.length === 0)) return usedCallback();
			const toLoad = [];
			const append = (lng) => {
				if (!lng) return;
				if (lng === "cimode") return;
				this.services.languageUtils.toResolveHierarchy(lng).forEach((l) => {
					if (l === "cimode") return;
					if (!toLoad.includes(l)) toLoad.push(l);
				});
			};
			if (!usedLng) this.services.languageUtils.getFallbackCodes(this.options.fallbackLng).forEach((l) => append(l));
			else append(usedLng);
			this.options.preload?.forEach?.((l) => append(l));
			this.services.backendConnector.load(toLoad, this.options.ns, (e) => {
				if (!e && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
				usedCallback(e);
			});
		} else usedCallback(null);
	}
	reloadResources(lngs, ns, callback) {
		const deferred = defer();
		if (typeof lngs === "function") {
			callback = lngs;
			lngs = void 0;
		}
		if (typeof ns === "function") {
			callback = ns;
			ns = void 0;
		}
		if (!lngs) {
			const requested = Object.keys(this.services.backendConnector.state).map((name) => name.split("|")[0]);
			lngs = [.../* @__PURE__ */ new Set([...this.languages || [], ...requested])].filter((l) => l !== "cimode");
		}
		if (!ns) ns = this.options.ns;
		if (!callback) callback = noop;
		this.services.backendConnector.reload(lngs, ns, (err) => {
			deferred.resolve();
			callback(err);
		});
		return deferred;
	}
	use(module) {
		if (!module) throw new Error("You are passing an undefined module! Please check the object you are passing to i18next.use()");
		if (!module.type) throw new Error("You are passing a wrong module! Please check the object you are passing to i18next.use()");
		const setModule = (type) => {
			if (this.modules[type] && this.modules[type] !== module) {
				const msg = `use: this ${type} replaces the ${type} passed to an earlier use() call; only one ${type} is used per instance`;
				if (this.isInitializing || this.isInitialized) this.logger.warn(msg);
				else (this.pendingWarnings = this.pendingWarnings || []).push(msg);
			}
			this.modules[type] = module;
		};
		if (module.type === "backend") setModule("backend");
		if (module.type === "logger" || module.log && module.warn && module.error) this.modules.logger = module;
		if (module.type === "languageDetector") setModule("languageDetector");
		if (module.type === "i18nFormat") setModule("i18nFormat");
		if (module.type === "postProcessor") this.services.postProcessors[module.name] = module;
		if (module.type === "formatter") setModule("formatter");
		if (module.type === "3rdParty") this.modules.external.push(module);
		return this;
	}
	hydrate(resources, lng) {
		if (this.options.isClone) return this;
		if (!this.services.resourceStore) {
			this.logger.warn("hydrate: call init() first, the instance has no resource store yet");
			return this;
		}
		if (resources && !this.initializedStoreOnce) {
			this.services.resourceStore.data = resources;
			Object.values(resources).forEach((lngResources) => {
				Object.keys(lngResources).forEach((ns) => {
					if (!this.options.ns.includes(ns)) this.options.ns.push(ns);
				});
			});
			this.initializedStoreOnce = true;
			this.isInitialized = true;
		}
		if (lng && !this.initializedLanguageOnce) {
			this.changeLanguage(lng);
			this.initializedLanguageOnce = true;
		}
		return this;
	}
	setResolvedLanguage(l) {
		if (!l || !this.languages) return;
		if (["cimode", "dev"].includes(l)) return;
		for (let li = 0; li < this.languages.length; li++) {
			const lngInLngs = this.languages[li];
			if (["cimode", "dev"].includes(lngInLngs)) continue;
			if (this.store.hasLanguageSomeTranslations(lngInLngs)) {
				this.resolvedLanguage = lngInLngs;
				break;
			}
		}
		if (!this.resolvedLanguage && !this.languages.includes(l) && this.store.hasLanguageSomeTranslations(l)) {
			this.resolvedLanguage = l;
			this.languages.unshift(l);
		}
	}
	changeLanguage(lng, callback) {
		this.isLanguageChangingTo = lng;
		const deferred = defer();
		this.emit("languageChanging", lng);
		const setLngProps = (l) => {
			this.language = l;
			this.languages = this.services.languageUtils.toResolveHierarchy(l);
			this.resolvedLanguage = void 0;
			this.setResolvedLanguage(l);
		};
		const done = (err, l) => {
			if (l) {
				if (this.isLanguageChangingTo === lng) {
					setLngProps(l);
					this.translator.changeLanguage(l);
					this.isLanguageChangingTo = void 0;
					this.emit("languageChanged", l);
					this.logger.log("languageChanged", l);
				}
			} else this.isLanguageChangingTo = void 0;
			deferred.resolve((...args) => this.t(...args));
			if (callback) callback(err, (...args) => this.t(...args));
		};
		const setLng = (lngs) => {
			if (!lng && !lngs && this.services.languageDetector) lngs = [];
			const { supportedLngs } = this.options;
			if (lngs && !supportedLngs) {
				const accepted = [].concat(lngs).filter((c) => !isRefusedLanguageCode(this, c));
				if (accepted.length < [].concat(lngs).length) lngs = accepted;
			}
			const fl = isString$1(lngs) ? lngs : lngs && lngs[0];
			let l = this.store.hasLanguageSomeTranslations(fl) ? fl : this.services.languageUtils.getBestMatchFromCodes(isString$1(lngs) ? [lngs] : lngs);
			if (supportedLngs && isRefusedLanguageCode(this, l)) l = this.services.languageUtils.getBestMatchFromCodes([]);
			if (l) {
				if (!this.language) setLngProps(l);
				if (!this.translator.language) this.translator.changeLanguage(l);
				this.services.languageDetector?.cacheUserLanguage?.(l);
			}
			this.loadResources(l, (err) => {
				done(err, l);
			});
		};
		if (!lng && this.services.languageDetector && !this.services.languageDetector.async) setLng(this.services.languageDetector.detect());
		else if (!lng && this.services.languageDetector && this.services.languageDetector.async) {
			const callbackApi = callbackApiOf(this.services.languageDetector);
			if (callbackApi === false || callbackApi === void 0 && this.services.languageDetector.detect.length === 0) this.services.languageDetector.detect().then(setLng);
			else this.services.languageDetector.detect(setLng);
		} else setLng(lng);
		return deferred;
	}
	getFixedT(lng, ns, keyPrefix, fixedOpts) {
		const scopeNs = fixedOpts?.scopeNs;
		const fixedT = (key, opts, ...rest) => {
			let o;
			if (typeof opts !== "object") o = this.options.overloadTranslationOptionHandler([key, opts].concat(rest));
			else o = { ...opts };
			o.lng = o.lng || fixedT.lng;
			o.lngs = o.lngs || fixedT.lngs;
			const explicitCallNs = o.ns !== void 0 && o.ns !== null;
			o.ns = o.ns || fixedT.ns;
			if (o.keyPrefix !== "") o.keyPrefix = o.keyPrefix || keyPrefix || fixedT.keyPrefix;
			const selectorOpts = {
				...this.options,
				...o
			};
			if (Array.isArray(scopeNs) && !explicitCallNs) selectorOpts.ns = scopeNs;
			if (typeof o.keyPrefix === "function") o.keyPrefix = keysFromSelector(o.keyPrefix, selectorOpts);
			const keySeparator = this.options.keySeparator || ".";
			let resultKey;
			if (o.keyPrefix && Array.isArray(key)) resultKey = key.map((k) => {
				if (typeof k === "function") k = keysFromSelector(k, selectorOpts);
				return `${o.keyPrefix}${keySeparator}${k}`;
			});
			else {
				if (typeof key === "function") key = keysFromSelector(key, selectorOpts);
				resultKey = o.keyPrefix ? `${o.keyPrefix}${keySeparator}${key}` : key;
			}
			return this.t(resultKey, o);
		};
		if (isString$1(lng)) fixedT.lng = lng;
		else fixedT.lngs = lng;
		fixedT.ns = ns;
		fixedT.keyPrefix = keyPrefix;
		return fixedT;
	}
	t(...args) {
		if (!this.translator) {
			this.logger.warn("t: called before init(); returning an empty string");
			return "";
		}
		return this.translator.translate(...args);
	}
	exists(...args) {
		return this.translator?.exists(...args);
	}
	setDefaultNamespace(ns) {
		this.options.defaultNS = ns;
		if (this.translator?.options) this.translator.options.defaultNS = ns;
	}
	hasLoadedNamespace(ns, options = {}) {
		if (!this.isInitialized) {
			this.logger.warn("hasLoadedNamespace: i18next was not initialized", this.languages);
			return false;
		}
		if (!this.languages || !this.languages.length) {
			this.logger.warn("hasLoadedNamespace: i18n.languages were undefined or empty", this.languages);
			return false;
		}
		const lng = options.lng || this.resolvedLanguage || this.languages[0];
		const fallbackLng = this.options ? this.options.fallbackLng : false;
		const lastLng = this.languages[this.languages.length - 1];
		if (lng.toLowerCase() === "cimode") return true;
		const loadNotPending = (l, n) => {
			const loadState = this.services.backendConnector.state[`${l}|${n}`];
			return loadState === -1 || loadState === 0 || loadState === 2;
		};
		if (options.precheck) {
			const preResult = options.precheck(this, loadNotPending);
			if (preResult !== void 0) return preResult;
		}
		if (this.hasResourceBundle(lng, ns)) return true;
		if (!this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages) return true;
		const { languageUtils } = this.services;
		const loadLng = !options.lng ? lng : languageUtils.isSupportedCode(lng) && languageUtils.toResolveHierarchy(lng, false)[0];
		if ((!loadLng || loadNotPending(loadLng, ns)) && (!fallbackLng || loadNotPending(lastLng, ns))) return true;
		return false;
	}
	loadNamespaces(ns, callback) {
		const deferred = defer();
		if (!this.options.ns || !this.services.backendConnector) {
			if (callback) callback();
			return Promise.resolve();
		}
		if (isString$1(ns)) ns = [ns];
		ns.forEach((n) => {
			if (!this.options.ns.includes(n)) this.options.ns.push(n);
		});
		this.loadResources((err) => {
			deferred.resolve();
			if (callback) callback(err);
		});
		return deferred;
	}
	loadLanguages(lngs, callback) {
		const deferred = defer();
		if (isString$1(lngs)) lngs = [lngs];
		const preloaded = this.options.preload || [];
		const newLngs = lngs.filter((lng) => !preloaded.includes(lng) && !isRefusedLanguageCode(this, lng) && this.services.languageUtils.isSupportedCode(lng));
		if (!newLngs.length) {
			if (callback) callback();
			return Promise.resolve();
		}
		this.options.preload = preloaded.concat(newLngs);
		this.loadResources((err) => {
			deferred.resolve();
			if (callback) callback(err);
		});
		return deferred;
	}
	dir(lng) {
		if (!lng) lng = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language);
		if (!lng) return "ltr";
		try {
			const l = new Intl.Locale(lng);
			if (l && l.getTextInfo) {
				const ti = l.getTextInfo();
				if (ti && ti.direction) return ti.direction;
			}
		} catch (e) {}
		const rtlLngs = [
			"ar",
			"shu",
			"sqr",
			"ssh",
			"xaa",
			"yhd",
			"yud",
			"aao",
			"abh",
			"abv",
			"acm",
			"acq",
			"acw",
			"acx",
			"acy",
			"adf",
			"ads",
			"aeb",
			"aec",
			"afb",
			"ajp",
			"apc",
			"apd",
			"arb",
			"arq",
			"ars",
			"ary",
			"arz",
			"auz",
			"avl",
			"ayh",
			"ayl",
			"ayn",
			"ayp",
			"bbz",
			"pga",
			"he",
			"iw",
			"ps",
			"pbt",
			"pbu",
			"pst",
			"prp",
			"prd",
			"ug",
			"ur",
			"ydd",
			"yds",
			"yih",
			"ji",
			"yi",
			"hbo",
			"men",
			"xmn",
			"fa",
			"jpr",
			"peo",
			"pes",
			"prs",
			"dv",
			"sam",
			"ckb"
		];
		const languageUtils = this.services?.languageUtils || new LanguageUtil(get());
		if (lng.toLowerCase().indexOf("-latn") > 1) return "ltr";
		return rtlLngs.includes(languageUtils.getLanguagePartFromCode(lng)?.toLowerCase()) || lng.toLowerCase().indexOf("-arab") > 1 ? "rtl" : "ltr";
	}
	static createInstance(options = {}, callback) {
		const instance = new I18n(options, callback);
		instance.createInstance = I18n.createInstance;
		return instance;
	}
	cloneInstance(options = {}, callback = noop) {
		const forkResourceStore = options.forkResourceStore;
		if (forkResourceStore) {
			options = { ...options };
			delete options.forkResourceStore;
		}
		const mergedOptions = {
			...this.options,
			preload: false,
			...options,
			isClone: true
		};
		const clone = new I18n(mergedOptions);
		clone.logger = options.debug !== void 0 || options.prefix !== void 0 ? this.logger.clone(options) : this.logger;
		["store", "language"].forEach((m) => {
			clone[m] = this[m];
		});
		clone.services = { ...this.services };
		clone.services.postProcessors = Object.create(this.services.postProcessors);
		clone.services.utils = {
			...clone.services.utils,
			hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone),
			reloadResources: clone.reloadResources.bind(clone)
		};
		if (forkResourceStore) {
			const copyData = (obj) => {
				const copied = Array.isArray(obj) ? [...obj] : { ...obj };
				Object.keys(copied).forEach((k) => {
					if (copied[k] && typeof copied[k] === "object") copied[k] = copyData(copied[k]);
				});
				return copied;
			};
			clone.store = new ResourceStore(copyData(this.store.data), mergedOptions, this.logger);
			clone.services.resourceStore = clone.store;
		}
		if (options.interpolation) {
			const mergedInterpolation = {
				...get().interpolation,
				...this.options.interpolation,
				...options.interpolation
			};
			const mergedForInterpolator = {
				...mergedOptions,
				interpolation: mergedInterpolation
			};
			clone.services.interpolator = new Interpolator(mergedForInterpolator, this.logger);
		}
		clone.configuredLngs = /* @__PURE__ */ new Set([...this.configuredLngs || [], ...configuredLanguageCodes(options)]);
		clone.translator = new Translator(clone.services, mergedOptions);
		clone.translator.on("*", (event, ...args) => {
			clone.emit(event, ...args);
		});
		clone.init(mergedOptions, callback);
		clone.translator.options = mergedOptions;
		clone.translator.backendConnector.newestCloneHasLoadedNamespace = clone.hasLoadedNamespace.bind(clone);
		return clone;
	}
	toJSON() {
		return {
			options: this.options,
			store: this.store,
			language: this.language,
			languages: this.languages,
			resolvedLanguage: this.resolvedLanguage
		};
	}
}.createInstance();
instance.createInstance;
instance.dir;
instance.init;
instance.loadResources;
instance.reloadResources;
instance.use;
instance.changeLanguage;
instance.getFixedT;
instance.t;
instance.exists;
instance.setDefaultNamespace;
instance.hasLoadedNamespace;
instance.loadNamespaces;
instance.loadLanguages;
// node_modules/react-i18next/dist/es/utils.js
var warn = (i18n, code, msg, rest) => {
	const args = [msg, {
		code,
		...rest || {}
	}];
	if (i18n?.services?.logger?.forward) return i18n.services.logger.forward(args, "warn", "react-i18next::", true);
	if (isString(args[0])) args[0] = `react-i18next:: ${args[0]}`;
	if (i18n?.services?.logger?.warn) i18n.services.logger.warn(...args);
	else if (console?.warn) console.warn(...args);
};
var warnedFor = /* @__PURE__ */ new WeakMap();
var warnedWithoutInstance = /* @__PURE__ */ new Set();
var warnOnce = (i18n, code, msg, rest) => {
	if (isString(msg)) {
		let warned = warnedWithoutInstance;
		const owner = i18n?.services?.logger || i18n;
		if (isObject(owner)) {
			warned = warnedFor.get(owner);
			if (!warned) warnedFor.set(owner, warned = /* @__PURE__ */ new Set());
		}
		if (warned.has(msg)) return;
		warned.add(msg);
	}
	warn(i18n, code, msg, rest);
};
var inDevelopment = () => {
	try {
		return false;
	} catch (e) {
		return false;
	}
};
var loadedClb = (i18n, cb) => () => {
	if (i18n.isInitialized) cb();
	else i18n.once("initialized", () => cb());
};
var loadNamespaces = (i18n, ns, cb) => {
	i18n.loadNamespaces(ns, loadedClb(i18n, cb));
};
var loadLanguages = (i18n, lng, ns, cb) => {
	if (isString(ns)) ns = [ns];
	if (i18n.options.preload && i18n.options.preload.indexOf(lng) > -1) return loadNamespaces(i18n, ns, cb);
	ns.forEach((n) => {
		if (i18n.options.ns.indexOf(n) < 0) i18n.options.ns.push(n);
	});
	i18n.loadLanguages(lng, loadedClb(i18n, cb));
};
var hasLoadedNamespace = (ns, i18n, options = {}) => {
	if (!i18n.languages || !i18n.languages.length) {
		warnOnce(i18n, "NO_LANGUAGES", "i18n.languages were undefined or empty", { languages: i18n.languages });
		return true;
	}
	return i18n.hasLoadedNamespace(ns, {
		lng: options.lng,
		precheck: (i18nInstance, loadNotPending) => {
			if (options.bindI18n && options.bindI18n.indexOf("languageChanging") > -1 && i18nInstance.services.backendConnector.backend && i18nInstance.isLanguageChangingTo && !loadNotPending(i18nInstance.isLanguageChangingTo, ns)) return false;
		}
	});
};
var isString = (obj) => typeof obj === "string";
var isObject = (obj) => typeof obj === "object" && obj !== null;
// node_modules/react-i18next/dist/es/unescape.js
var matchHtmlEntity = /&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g;
var htmlEntities = {
	"&amp;": "&",
	"&#38;": "&",
	"&lt;": "<",
	"&#60;": "<",
	"&gt;": ">",
	"&#62;": ">",
	"&apos;": "'",
	"&#39;": "'",
	"&quot;": "\"",
	"&#34;": "\"",
	"&nbsp;": "\xA0",
	"&#160;": "\xA0",
	"&copy;": "©",
	"&#169;": "©",
	"&reg;": "®",
	"&#174;": "®",
	"&hellip;": "…",
	"&#8230;": "…",
	"&#x2F;": "/",
	"&#47;": "/"
};
var unescapeHtmlEntity = (m) => htmlEntities[m];
var unescape = (text) => text.replace(matchHtmlEntity, unescapeHtmlEntity);
// node_modules/react-i18next/dist/es/defaults.js
var defaultOptions = {
	bindI18n: "languageChanged",
	bindI18nStore: "",
	transEmptyNodeValue: "",
	transSupportBasicHtmlNodes: true,
	transWrapTextNodes: "",
	transKeepBasicHtmlNodesFor: [
		"br",
		"strong",
		"i",
		"p"
	],
	useSuspense: true,
	unescape,
	transDefaultProps: void 0
};
var getDefaults = () => defaultOptions;
// node_modules/react-i18next/dist/es/i18nInstance.js
var i18nInstance;
var setI18n = (instance) => {
	i18nInstance = instance;
};
var getI18n = () => i18nInstance;
// node_modules/react-i18next/dist/es/initReactI18next.js
var initReactI18next = {
	type: "3rdParty",
	init(instance) {
		setI18n(instance);
	}
};
// node_modules/react-i18next/dist/es/context.js
var I18nContext = (0, import_react.createContext)();
var ReportNamespaces = class {
	constructor() {
		this.usedNamespaces = {};
	}
	addUsedNamespaces(namespaces) {
		namespaces.forEach((ns) => {
			if (!this.usedNamespaces[ns]) this.usedNamespaces[ns] = true;
		});
	}
	getUsedNamespaces() {
		return Object.keys(this.usedNamespaces);
	}
};
// node_modules/react-i18next/dist/es/useTranslation.js
var notReadyT = (k, optsOrDefaultValue) => {
	if (isString(optsOrDefaultValue)) return optsOrDefaultValue;
	if (isObject(optsOrDefaultValue) && isString(optsOrDefaultValue.defaultValue)) return optsOrDefaultValue.defaultValue;
	if (typeof k === "function") return "";
	if (Array.isArray(k)) {
		const last = k[k.length - 1];
		return typeof last === "function" ? "" : last;
	}
	return k;
};
var languageKey = (inst) => `${inst.language}|${inst.resolvedLanguage}|${inst.languages?.join(",")}`;
var createI18nWrapper = (original) => new Proxy(original, { get: (target, prop) => prop === "__original" ? target : Reflect.get(target, prop) });
var notReadySnapshot = {
	t: notReadyT,
	ready: false
};
var dummySubscribe = () => () => {};
var subscribeToEvents = (i18n, { bindI18n, bindI18nStore }, callback) => {
	if (bindI18n) i18n.on(bindI18n, callback);
	if (bindI18nStore) i18n.store.on(bindI18nStore, callback);
	return () => {
		if (bindI18n) i18n.off(bindI18n, callback);
		if (bindI18nStore) i18n.store.off(bindI18nStore, callback);
	};
};
var eventCounts = /* @__PURE__ */ new WeakMap();
var countEvents = (emitter, events) => {
	if (!events) return 0;
	let counts = eventCounts.get(emitter);
	if (!counts) eventCounts.set(emitter, counts = /* @__PURE__ */ new Map());
	let sum = 0;
	events.split(" ").forEach((event) => {
		if (!counts.has(event)) {
			counts.set(event, 0);
			emitter.on(event, () => counts.set(event, counts.get(event) + 1));
		}
		sum += counts.get(event);
	});
	return sum;
};
var revision = (i18n, { bindI18n, bindI18nStore }) => countEvents(i18n, bindI18n) + countEvents(i18n.store, bindI18nStore);
var useTranslation = (ns, props = {}) => {
	const { i18n: i18nFromProps } = props;
	const { i18n: i18nFromContext, defaultNS: defaultNSFromContext } = (0, import_react.useContext)(I18nContext) || {};
	const i18n = i18nFromProps || i18nFromContext || getI18n();
	if (i18n && !i18n.reportNamespaces) i18n.reportNamespaces = new ReportNamespaces();
	if (!i18n) warnOnce(i18n, "NO_I18NEXT_INSTANCE", "useTranslation: You will need to pass in an i18next instance by using initReactI18next or by passing it via props or context. In monorepo setups, make sure there is only one instance of react-i18next.");
	const i18nOptions = (0, import_react.useMemo)(() => ({
		...getDefaults(),
		...i18n?.options?.react,
		...props
	}), [i18n, props]);
	const { useSuspense, keyPrefix, bindI18n, bindI18nStore } = i18nOptions;
	const nsOrContext = ns || defaultNSFromContext || i18n?.options?.defaultNS;
	const unstableNamespaces = isString(nsOrContext) ? [nsOrContext] : nsOrContext || ["translation"];
	const namespacesKey = JSON.stringify(unstableNamespaces);
	const namespaces = (0, import_react.useMemo)(() => unstableNamespaces, [namespacesKey]);
	i18n?.reportNamespaces?.addUsedNamespaces?.(namespaces);
	const subscribe = (0, import_react.useCallback)((callback) => i18n ? subscribeToEvents(i18n, {
		bindI18n,
		bindI18nStore
	}, callback) : dummySubscribe, [
		i18n,
		bindI18n,
		bindI18nStore
	]);
	const snapshotRef = (0, import_react.useRef)();
	const getSnapshot = (0, import_react.useCallback)(() => {
		if (!i18n) return notReadySnapshot;
		const calculatedReady = !!(i18n.isInitialized || i18n.initializedStoreOnce) && namespaces.every((n) => hasLoadedNamespace(n, i18n, i18nOptions));
		const currentLng = props.lng || i18n.language;
		const currentRevision = revision(i18n, i18nOptions);
		const keyPrefixKey = typeof keyPrefix === "function" ? keysFromSelector(keyPrefix, {
			...i18n.options,
			ns: namespaces
		}) : keyPrefix;
		const lastSnapshot = snapshotRef.current;
		if (lastSnapshot && lastSnapshot.i18n === i18n && lastSnapshot.ready === calculatedReady && lastSnapshot.lng === currentLng && lastSnapshot.namespaces === namespaces && lastSnapshot.keyPrefix === keyPrefixKey && lastSnapshot.revision === currentRevision) return lastSnapshot;
		const newSnapshot = {
			t: i18n.getFixedT(currentLng, i18nOptions.nsMode === "fallback" ? namespaces : namespaces[0], keyPrefix, { scopeNs: namespaces }),
			i18n,
			ready: calculatedReady,
			lng: currentLng,
			namespaces,
			keyPrefix: keyPrefixKey,
			revision: currentRevision
		};
		snapshotRef.current = newSnapshot;
		return newSnapshot;
	}, [
		i18n,
		namespaces,
		keyPrefix,
		i18nOptions,
		props.lng
	]);
	const [loadCount, setLoadCount] = (0, import_react.useState)(0);
	let { t, ready } = (0, import_react.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
	let pendingTranslationLoad;
	if (i18n && useSuspense && !ready) {
		pendingTranslationLoad = new Promise((resolve) => {
			const onLoaded = () => resolve();
			if (props.lng) loadLanguages(i18n, props.lng, namespaces, onLoaded);
			else loadNamespaces(i18n, namespaces, onLoaded);
		});
		({t, ready} = getSnapshot());
	}
	(0, import_react.useEffect)(() => {
		if (i18n && !ready && !useSuspense) {
			const onLoaded = () => setLoadCount((c) => c + 1);
			if (props.lng) loadLanguages(i18n, props.lng, namespaces, onLoaded);
			else loadNamespaces(i18n, namespaces, onLoaded);
		}
	}, [
		i18n,
		props.lng,
		namespaces,
		ready,
		useSuspense,
		loadCount
	]);
	const finalI18n = i18n || {};
	const wrapperRef = (0, import_react.useRef)(null);
	const ret = (0, import_react.useMemo)(() => {
		const original = finalI18n;
		const lang = languageKey(original);
		if (wrapperRef.current?.original !== original || wrapperRef.current.lang !== lang) wrapperRef.current = {
			original,
			lang,
			wrapper: createI18nWrapper(original)
		};
		const i18nWrapper = wrapperRef.current.wrapper;
		const effectiveT = !ready && !useSuspense ? (...args) => {
			warnOnce(i18n, "USE_T_BEFORE_READY", "useTranslation: t was called before ready. When using useSuspense: false, make sure to check the ready flag before using t.");
			return t(...args);
		} : t;
		const arr = [
			effectiveT,
			i18nWrapper,
			ready
		];
		arr.t = effectiveT;
		arr.i18n = i18nWrapper;
		arr.ready = ready;
		return arr;
	}, [
		t,
		finalI18n,
		ready,
		finalI18n.resolvedLanguage,
		finalI18n.language,
		finalI18n.languages
	]);
	if (i18n && useSuspense && !ready) {
		if (inDevelopment()) warnOnce(i18n, "SUSPENDED_WHILE_LOADING", "useTranslation: suspended while translations are loading (useSuspense is true by default). Add a <Suspense> boundary above this component, or set react.useSuspense: false in the i18next init options. https://react.i18next.com/latest/usetranslation-hook");
		throw pendingTranslationLoad;
	}
	return ret;
};
// node_modules/react-i18next/dist/es/I18nextProvider.js
function I18nextProvider({ i18n, defaultNS, children }) {
	const value = (0, import_react.useMemo)(() => ({
		i18n,
		defaultNS
	}), [i18n, defaultNS]);
	return (0, import_react.createElement)(I18nContext.Provider, { value }, children);
}
// web/src/api.ts
var RequestError = class extends Error {
	status;
	body;
	constructor(message, status, body) {
		super(message);
		this.name = "RequestError";
		this.status = status;
		this.body = body;
	}
};
async function call(method, route, body) {
	const response = await fetch(route, {
		method,
		headers: body === void 0 ? void 0 : { "content-type": "application/json" },
		body: body === void 0 ? void 0 : JSON.stringify(body)
	});
	const text = await response.text();
	let parsed = {};
	try {
		parsed = text ? JSON.parse(text) : {};
	} catch {
		throw new RequestError(text || `HTTP ${response.status}`, response.status, {});
	}
	if (!response.ok) throw new RequestError(typeof parsed.error === "string" ? parsed.error : `HTTP ${response.status}`, response.status, parsed);
	return parsed;
}
var api = {
	get: (route) => call("GET", route),
	post: (route, body = {}) => call("POST", route, body),
	put: (route, body) => call("PUT", route, body),
	patch: (route, body) => call("PATCH", route, body),
	delete: (route) => call("DELETE", route)
};
var errorText = (error) => error instanceof Error ? error.message : String(error);
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase = (value) => (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
	if (iconNode == null) throw new Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: toKebabCase(iconName),
		size: 24,
		node: iconNode,
		...aliases.length > 0 ? { aliases } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase = (string) => {
	let out = "";
	let upperNext = false;
	for (const ch of string) {
		if (ch === "-" || ch === "_" || ch <= " ") {
			upperNext = out.length > 0;
			continue;
		}
		if (out.length === 0) out += ch.toLowerCase();
		else out += upperNext ? ch.toUpperCase() : ch;
		upperNext = false;
	}
	return out;
};
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses = (...classes) => {
	const tokens = /* @__PURE__ */ new Set();
	for (const cls of classes) {
		if (typeof cls !== "string") continue;
		for (const token of cls.split(/\s+/)) if (token) tokens.add(token);
	}
	return [...tokens].join(" ");
};
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
	return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
	const attributeNames = params.attributeNames ?? {};
	const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
	const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
	const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
	const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
	const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
	const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
	const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
	let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
	if (params.absoluteStrokeWidth) {
		const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
		if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
	}
	return [
		"svg",
		{
			...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
				attrs[getAttributeName(attrName)] = value;
				return attrs;
			}, {}),
			..."color" in params && params.color && { [getAttributeName("stroke")]: params.color },
			..."size" in params && isDefined(params.size) && {
				[getAttributeName("width")]: params.size,
				[getAttributeName("height")]: params.size
			},
			..."width" in params && isDefined(params.width) && { [getAttributeName("width")]: params.width },
			..."height" in params && isDefined(params.height) && { [getAttributeName("height")]: params.height },
			[getAttributeName("stroke-width")]: calculatedStrokeWidth,
			...className && { [getAttributeName("class")]: className },
			[getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
			...params.hasA11yProp === false ? { [getAttributeName("aria-hidden")]: "true" } : {},
			..."attributes" in params && params.attributes
		},
		icon.node.map((child) => {
			const [name, attrs, children] = child;
			const nextAttrs = params.nonScalingStroke ? {
				[getAttributeName("vector-effect")]: "non-scaling-stroke",
				...attrs
			} : attrs;
			return children ? [
				name,
				nextAttrs,
				children
			] : [name, nextAttrs];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
	return buildLucideIconNode(icon, {
		...params,
		attributeNames: {
			...params.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp = (props) => {
	if (props == null || typeof props !== "object") return false;
	for (const prop in props) if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) return true;
	return false;
};
// node_modules/lucide-react/dist/esm/context.mjs
var LucideContext = (0, import_react.createContext)({});
var useLucideContext = () => (0, import_react.useContext)(LucideContext);
// node_modules/lucide-react/dist/esm/Icon.mjs
/**
* @license lucide-react v1.90.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Icon = (0, import_react.forwardRef)(({ color, size, width, height, strokeWidth, absoluteStrokeWidth, nonScalingStroke, className = "", children, iconNode = [], icon = {
	node: iconNode,
	aliases: [],
	size: 24
}, ...rest }, ref) => {
	const { size: contextSize = 24, strokeWidth: contextStrokeWidth = 2, absoluteStrokeWidth: contextAbsoluteStrokeWidth = false, nonScalingStroke: contextNonScalingStroke = false, color: contextColor = "currentColor", className: contextClass = "" } = useLucideContext() ?? {};
	const hasAccessibleProp = hasA11yProp(rest);
	const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
		color: color ?? contextColor,
		width: width ?? size ?? contextSize,
		height: height ?? size ?? contextSize,
		strokeWidth: strokeWidth ?? contextStrokeWidth,
		absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
		nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
		className: mergeClasses(contextClass, className),
		hasA11yProp: hasAccessibleProp,
		attributes: rest
	});
	return (0, import_react.createElement)(name, {
		ref,
		...svgAttributes
	}, [...builtIconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)), ...Array.isArray(children) ? children : [children]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
	const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
	const Component = (0, import_react.forwardRef)(({ className, ...props }, ref) => (0, import_react.createElement)(Icon, {
		ref,
		icon: iconData,
		className,
		...props
	}));
	if (iconData.name) Component.displayName = toPascalCase(iconData.name);
	return Component;
}
// node_modules/lucide-react/dist/esm/icons/arrow-down.mjs
var __iconData$18 = {
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
};
__iconData$18.node;
var ArrowDown = createLucideIcon(__iconData$18);
// node_modules/lucide-react/dist/esm/icons/arrow-up.mjs
var __iconData$17 = {
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
};
__iconData$17.node;
var ArrowUp = createLucideIcon(__iconData$17);
// node_modules/lucide-react/dist/esm/icons/bell-ring.mjs
var __iconData$16 = {
	name: "bell-ring",
	size: 24,
	node: [
		["path", {
			d: "M10.268 21a2 2 0 0 0 3.464 0",
			key: "vwvbt9"
		}],
		["path", {
			d: "M22 8c0-2.3-.8-4.3-2-6",
			key: "5bb3ad"
		}],
		["path", {
			d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326",
			key: "11g9vi"
		}],
		["path", {
			d: "M4 2C2.8 3.7 2 5.7 2 8",
			key: "tap9e0"
		}]
	]
};
__iconData$16.node;
var BellRing = createLucideIcon(__iconData$16);
// node_modules/lucide-react/dist/esm/icons/chart-scatter.mjs
var __iconData$15 = {
	name: "chart-scatter",
	size: 24,
	node: [
		["circle", {
			cx: "7.5",
			cy: "7.5",
			r: ".5",
			fill: "currentColor",
			key: "kqv944"
		}],
		["circle", {
			cx: "18.5",
			cy: "5.5",
			r: ".5",
			fill: "currentColor",
			key: "lysivs"
		}],
		["circle", {
			cx: "11.5",
			cy: "11.5",
			r: ".5",
			fill: "currentColor",
			key: "byv1b8"
		}],
		["circle", {
			cx: "7.5",
			cy: "16.5",
			r: ".5",
			fill: "currentColor",
			key: "nkw3mc"
		}],
		["circle", {
			cx: "17.5",
			cy: "14.5",
			r: ".5",
			fill: "currentColor",
			key: "1gjh6j"
		}],
		["path", {
			d: "M3 3v16a2 2 0 0 0 2 2h16",
			key: "c24i48"
		}]
	],
	aliases: ["scatter-chart"]
};
__iconData$15.node;
var ChartScatter = createLucideIcon(__iconData$15);
// node_modules/lucide-react/dist/esm/icons/check.mjs
var __iconData$14 = {
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
};
__iconData$14.node;
var Check = createLucideIcon(__iconData$14);
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var __iconData$13 = {
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
};
__iconData$13.node;
var ChevronDown = createLucideIcon(__iconData$13);
// node_modules/lucide-react/dist/esm/icons/chevron-left.mjs
var __iconData$12 = {
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
};
__iconData$12.node;
var ChevronLeft = createLucideIcon(__iconData$12);
// node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var __iconData$11 = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
__iconData$11.node;
var ChevronRight = createLucideIcon(__iconData$11);
// node_modules/lucide-react/dist/esm/icons/circle-exclamation-point.mjs
var __iconData$10 = {
	name: "circle-exclamation-point",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "8",
			y2: "12",
			key: "1pkeuh"
		}],
		["line", {
			x1: "12",
			x2: "12.01",
			y1: "16",
			y2: "16",
			key: "4dfq90"
		}]
	],
	aliases: ["alert-circle", "circle-alert"]
};
__iconData$10.node;
var CircleExclamationPoint = createLucideIcon(__iconData$10);
// node_modules/lucide-react/dist/esm/icons/info.mjs
var __iconData$9 = {
	name: "info",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 16v-4",
			key: "1dtifu"
		}],
		["path", {
			d: "M12 8h.01",
			key: "e9boi3"
		}]
	]
};
__iconData$9.node;
var Info = createLucideIcon(__iconData$9);
// node_modules/lucide-react/dist/esm/icons/loader-circle.mjs
var __iconData$8 = {
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
};
__iconData$8.node;
var LoaderCircle = createLucideIcon(__iconData$8);
// node_modules/lucide-react/dist/esm/icons/menu.mjs
var __iconData$7 = {
	name: "menu",
	size: 24,
	node: [
		["path", {
			d: "M4 5h16",
			key: "1tepv9"
		}],
		["path", {
			d: "M4 12h16",
			key: "1lakjw"
		}],
		["path", {
			d: "M4 19h16",
			key: "1djgab"
		}]
	]
};
__iconData$7.node;
var Menu = createLucideIcon(__iconData$7);
// node_modules/lucide-react/dist/esm/icons/monitor-smartphone.mjs
var __iconData$6 = {
	name: "monitor-smartphone",
	size: 24,
	node: [
		["path", {
			d: "M10 14v4",
			key: "1v8uk5"
		}],
		["path", {
			d: "M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7",
			key: "1k4kve"
		}],
		["path", {
			d: "M7 18h4",
			key: "1wj8o8"
		}],
		["rect", {
			x: "15",
			y: "9",
			width: "7",
			height: "12",
			rx: "2",
			key: "ta5biy"
		}]
	]
};
__iconData$6.node;
var MonitorSmartphone = createLucideIcon(__iconData$6);
// node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var __iconData$5 = {
	name: "refresh-cw",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]
};
__iconData$5.node;
var RefreshCw = createLucideIcon(__iconData$5);
// node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var __iconData$4 = {
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
};
__iconData$4.node;
var RotateCcw = createLucideIcon(__iconData$4);
// node_modules/lucide-react/dist/esm/icons/search.mjs
var __iconData$3 = {
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
};
__iconData$3.node;
var Search = createLucideIcon(__iconData$3);
// node_modules/lucide-react/dist/esm/icons/settings-2.mjs
var __iconData$2 = {
	name: "settings-2",
	size: 24,
	node: [
		["path", {
			d: "M14 17H5",
			key: "gfn3mx"
		}],
		["path", {
			d: "M19 7h-9",
			key: "6i9tg"
		}],
		["circle", {
			cx: "17",
			cy: "17",
			r: "3",
			key: "18b49y"
		}],
		["circle", {
			cx: "7",
			cy: "7",
			r: "3",
			key: "dfmy0x"
		}]
	]
};
__iconData$2.node;
var Settings2 = createLucideIcon(__iconData$2);
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
var __iconData$1 = {
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
};
__iconData$1.node;
var TriangleExclamationPoint = createLucideIcon(__iconData$1);
// node_modules/lucide-react/dist/esm/icons/x.mjs
var __iconData = {
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
};
__iconData.node;
var X = createLucideIcon(__iconData);
// web/src/router.ts
var subscribe = (listener) => {
	window.addEventListener("hashchange", listener);
	return () => window.removeEventListener("hashchange", listener);
};
var currentHash = () => window.location.hash;
function parseHash(hash) {
	const [path = "", query = ""] = hash.replace(/^#\/?/, "").split("?");
	return {
		path: path.split("/").filter(Boolean).map(decodeURIComponent),
		params: new URLSearchParams(query)
	};
}
function useRoute() {
	return parseHash((0, import_react.useSyncExternalStore)(subscribe, currentHash));
}
function href(path, params = {}) {
	const query = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) if (value !== null && value !== void 0 && value !== "") query.set(key, value);
	const text = query.toString();
	return `#/${path.map(encodeURIComponent).join("/")}${text ? `?${text}` : ""}`;
}
function navigate(target, { replace = false } = {}) {
	if (target === window.location.hash) return;
	if (replace) {
		window.history.replaceState(window.history.state, "", target);
		window.dispatchEvent(new HashChangeEvent("hashchange"));
		return;
	}
	window.location.hash = target;
}
// node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
// web/src/components/ui.tsx
var import_jsx_runtime = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_react_jsx_runtime_production();
})))();
var cn = (...classes) => classes.filter(Boolean).join(" ");
var FOCUS = "outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50";
var BUTTON_VARIANTS = {
	primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/90",
	secondary: "bg-secondary text-secondary-foreground hover:bg-foreground/7 active:bg-foreground/7",
	outline: "border border-input bg-card hover:bg-accent active:bg-accent",
	ghost: "text-foreground hover:bg-accent active:bg-accent",
	destructive: "bg-destructive text-white hover:bg-destructive/90 active:bg-destructive/90"
};
var BUTTON_SIZES = {
	md: "h-8 px-3 any-pointer-coarse:h-10 any-pointer-coarse:px-4",
	sm: "h-7 px-2.5 any-pointer-coarse:h-9 any-pointer-coarse:px-3",
	icon: "size-7 any-pointer-coarse:size-9"
};
function Button({ variant = "secondary", size = "md", loading = false, disabled, className, children, type = "button", ...rest }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type,
		disabled: disabled || loading,
		"aria-busy": loading || void 0,
		className: cn("relative touch-hit inline-flex shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-md text-body font-medium whitespace-nowrap transition disabled:opacity-50 motion-safe:enabled:active:scale-[0.938] [&_svg]:size-4 [&_svg]:shrink-0", FOCUS, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className),
		...rest,
		children: [loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, {}), children]
	});
}
function Spinner({ label, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		role: label ? "status" : void 0,
		className: cn("inline-flex items-center gap-2 text-muted-foreground", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
			"aria-hidden": true,
			className: "size-4 animate-spin motion-reduce:animate-[spin_3s_linear_infinite]"
		}), label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
	});
}
var BADGE_TONES = {
	neutral: "bg-muted text-muted-foreground",
	primary: "bg-primary/10 text-primary dark:bg-primary/14",
	warning: "bg-warning-surface text-warning",
	live: "bg-live/10 text-live",
	critical: "bg-destructive/10 text-destructive"
};
function Badge({ tone = "neutral", children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-micro font-medium whitespace-nowrap", BADGE_TONES[tone], className),
		children
	});
}
function Card({ children, className, ...rest }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: cn("min-w-0 rounded-xl border bg-card text-card-foreground shadow-card dark:shadow-none", className),
		...rest,
		children
	});
}
function CardHeader({ title, actions, id }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-4 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id,
			className: "text-title font-semibold text-balance",
			children: title
		}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: actions
		})]
	});
}
var NOTICE_TONES = {
	info: {
		icon: Info,
		className: "bg-muted text-foreground",
		iconClass: "text-muted-foreground"
	},
	warning: {
		icon: TriangleExclamationPoint,
		className: "bg-warning-surface text-foreground",
		iconClass: "text-warning"
	},
	critical: {
		icon: CircleExclamationPoint,
		className: "bg-destructive/10 text-foreground",
		iconClass: "text-destructive"
	}
};
function Notice({ tone = "info", children, action, className }) {
	const { icon: Icon, className: toneClass, iconClass } = NOTICE_TONES[tone];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: tone === "critical" ? "alert" : void 0,
		className: cn("flex min-w-0 items-start gap-2 rounded-lg p-3 text-body", toneClass, className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
				"aria-hidden": true,
				className: cn("mt-0.5 size-4 shrink-0", iconClass)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-0 flex-1",
				children
			}),
			action
		]
	});
}
var FIELD = cn("h-8 min-w-0 rounded-md border border-input bg-transparent px-2 text-body any-pointer-coarse:h-10 any-pointer-coarse:text-field aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:opacity-50", FOCUS);
function Switch({ checked, onChange, label, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		role: "switch",
		"aria-checked": checked,
		"aria-label": label,
		disabled,
		onClick: (event) => {
			event.stopPropagation();
			onChange(!checked);
		},
		className: cn("relative touch-hit inline-flex h-5 w-9 shrink-0 touch-manipulation items-center rounded-full p-0.5 transition-colors disabled:opacity-50 forced-colors:border", checked ? "bg-primary" : "bg-input", FOCUS),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: cn("size-4 rounded-full bg-white shadow-card transition-transform motion-reduce:transition-none forced-colors:bg-[CanvasText]", checked && "translate-x-4")
		})
	});
}
function Segmented({ value, options, onChange, label, disabled }) {
	const refs = (0, import_react.useRef)([]);
	const move = (event, index) => {
		const step = {
			ArrowRight: 1,
			ArrowDown: 1,
			ArrowLeft: -1,
			ArrowUp: -1
		}[event.key];
		if (!step) return;
		event.preventDefault();
		const next = (index + step + options.length) % options.length;
		onChange(options[next].value);
		refs.current[next]?.focus();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-label": label,
		className: "inline-flex max-w-full flex-wrap gap-0.5 rounded-lg bg-muted p-0.5",
		children: options.map((option, index) => {
			const selected = option.value === value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				ref: (element) => {
					refs.current[index] = element;
				},
				type: "button",
				role: "radio",
				"aria-checked": selected,
				tabIndex: selected ? 0 : -1,
				disabled,
				onClick: () => onChange(option.value),
				onKeyDown: (event) => move(event, index),
				className: cn("relative touch-hit h-7 touch-manipulation rounded-md px-2.5 text-body whitespace-nowrap transition disabled:opacity-50 any-pointer-coarse:h-9 any-pointer-coarse:px-3", selected ? "bg-card font-medium text-foreground shadow-card dark:bg-foreground/10 dark:shadow-none" : "text-muted-foreground hover:text-foreground motion-safe:enabled:active:scale-[0.938]", FOCUS),
				children: option.label
			}, option.value);
		})
	});
}
function Dialog({ open, onClose, title, description, children, footer, alert = false }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dialog", {
		ref,
		role: alert ? "alertdialog" : void 0,
		"aria-label": title,
		onCancel: (event) => {
			event.preventDefault();
			onClose();
		},
		onClick: (event) => {
			if (!alert && event.target === ref.current) onClose();
		},
		className: "m-auto max-h-[80dvh] w-[min(28rem,calc(100%-2rem))] overflow-hidden rounded-xl border bg-popover p-0 text-popover-foreground shadow-card backdrop:bg-black/40 dark:shadow-none pointer-coarse:mb-0 pointer-coarse:w-full pointer-coarse:max-w-[480px] pointer-coarse:rounded-b-none",
		children: open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex max-h-[80dvh] flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 pb-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-title font-semibold text-balance",
						children: title
					}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-body text-muted-foreground",
						children: description
					})]
				}),
				children && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-0 overflow-y-auto overscroll-y-contain px-4 pt-3",
					children
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap justify-end gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
					children: footer
				})
			]
		})
	});
}
var ToastContext = (0, import_react.createContext)(() => {});
function ToastProvider({ children }) {
	const { t } = useTranslation();
	const [toasts, setToasts] = (0, import_react.useState)([]);
	const dismiss = (0, import_react.useCallback)((id) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
	const notify = (0, import_react.useCallback)((text, tone = "info") => {
		const id = Date.now() + Math.random();
		setToasts((list) => [...list.slice(-2), {
			id,
			text,
			tone
		}]);
		window.setTimeout(() => dismiss(id), tone === "critical" ? 8e3 : 4e3);
	}, [dismiss]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToastContext.Provider, {
		value: notify,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-live": "polite",
			className: "pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 pb-[env(safe-area-inset-bottom)] max-md:pointer-coarse:bottom-20",
			children: toasts.map((toast) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: toast.tone === "critical" ? "alert" : "status",
				className: cn("pointer-events-auto flex max-w-md items-start gap-2 rounded-lg border p-3 text-body shadow-card dark:shadow-none", toast.tone === "critical" ? "bg-card text-foreground" : "bg-foreground text-background"),
				children: [
					toast.tone === "critical" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleExclamationPoint, {
						"aria-hidden": true,
						className: "mt-0.5 size-4 shrink-0 text-destructive"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1",
						children: toast.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => dismiss(toast.id),
						className: cn("relative touch-hit -my-0.5 rounded px-1 text-caption underline-offset-2 hover:underline", FOCUS),
						children: t("dash.common.dismiss")
					})
				]
			}, toast.id))
		})]
	});
}
var useToast = () => (0, import_react.useContext)(ToastContext);
// src/i18n.mjs
var LOCALES = Object.freeze({
	en: {
		language: { "name": "English" },
		line: {
			"broke": "cache broke: {{cause}}",
			"low": "low hit: {{cause}}",
			"responses_one": "{{count}} response",
			"responses_other": "{{count}} responses"
		},
		cause: {
			"expired": "expired {{gap}} > {{lifetime}}",
			"compaction": "conversation compacted",
			"tools": "tools {{names}}",
			"model": "model {{from}}→{{to}}",
			"effort": "effort {{from}}→{{to}}",
			"first": "no earlier cache",
			"unknown": "cause unknown"
		},
		status: {
			"kept": "cache kept",
			"low": "low hit",
			"broke": "cache broke"
		},
		duration: {
			"d": "{{value}}d",
			"h": "{{value}}h",
			"m": "{{value}}m",
			"s": "{{value}}s",
			"pair": "{{first}} {{second}}"
		},
		push: {
			"defaultTitle": "Prompt cache broke · {project}",
			"testProject": "test push"
		},
		error: {
			"notObject": "Settings must be an object",
			"unknownKeys": "Unknown settings: {{keys}}",
			"boolean": "{{key}}: must be true or false",
			"oneOf": "{{key}}: must be one of {{allowed}}",
			"integerRange": "{{key}}: must be a whole number from {{min}} to {{max}}",
			"httpUrl": "{{key}}: must be an http(s) server address",
			"ntfyTopic": "{{key}}: use 1 to 64 letters, digits, - or _",
			"ignoreModels": "{{key}}: up to 50 entries of at most 200 characters each",
			"ntfyToken": "ntfyToken: must be a token of up to 200 characters without spaces",
			"bodyTooLarge": "The request body is too large",
			"bodyNotJson": "The request body is not JSON",
			"pushFailed": "ntfy push failed: {{reason}}",
			"text": "{{key}}: must be text",
			"required": "{{key}}: must not be empty",
			"textLength": "{{key}}: use at most {{max}} characters",
			"unknownPlaceholder": "{{key}}: unknown placeholder {{name}}",
			"chips": "{{key}}: choose one or more of {{allowed}}, each at most once",
			"unknownChip": "{{key}}: unknown item {{name}}",
			"tags": "{{key}}: up to 10 tags of at most 64 characters, without spaces or commas",
			"group": "{{key}}: must be an object",
			"ntfyTopicRequired": "Set an ntfy topic before you turn on push notifications"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"cache-notice dashboard\",\"boot\":{\"loading\":\"Loading the dashboard…\",\"failed\":\"Couldn't load the dashboard: {{error}}\"},\"common\":{\"retry\":\"Try again\",\"cancel\":\"Cancel\",\"close\":\"Close\",\"dismiss\":\"Dismiss\",\"on\":\"On\",\"off\":\"Off\",\"none\":\"None\",\"yes\":\"Yes\",\"no\":\"No\"},\"nav\":{\"label\":\"Main\",\"open\":\"Open menu\",\"settings\":\"Settings\",\"push\":\"Push notifications\",\"report\":\"Report\",\"devices\":\"Devices\"},\"tab\":{\"settings\":\"Settings\",\"push\":\"Push\",\"report\":\"Report\",\"devices\":\"Devices\"},\"device\":{\"label\":\"Device\",\"thisDevice\":\"This device\",\"thisNamed\":\"This device ({{name}})\",\"unreachableNamed\":\"{{name}} (not reachable)\",\"unknown\":\"Unknown device\",\"loadingSettings\":\"Loading settings…\",\"loadFailed\":\"Couldn't load the settings: {{error}}\"},\"field\":{\"integer\":\"Enter a whole number from {{min}} to {{max}}.\",\"lines\":\"Use up to {{lines}} lines of up to {{length}} characters each.\"},\"save\":{\"unsaved_one\":\"{{count}} unsaved change\",\"unsaved_other\":\"{{count}} unsaved changes\",\"invalid_one\":\"Fix {{count}} field before you save.\",\"invalid_other\":\"Fix {{count}} fields before you save.\",\"unsavedMark\":\"Unsaved changes\",\"alsoApply\":\"Also apply to\",\"discard\":\"Discard\",\"save\":\"Save\",\"saveMany_one\":\"Save to {{count}} device\",\"saveMany_other\":\"Save to {{count}} devices\",\"resultsTitle\":\"Results\",\"result\":{\"ok\":\"Applied\",\"rejected\":\"Refused\",\"unreachable\":\"Not reachable\"},\"switchTitle\":\"Discard unsaved changes?\",\"switchBody_one\":\"You have {{count}} unsaved change. Switching to {{name}} discards it.\",\"switchBody_other\":\"You have {{count}} unsaved changes. Switching to {{name}} discards them.\",\"keepEditing\":\"Keep editing\",\"discardAndSwitch\":\"Discard and switch\"},\"settings\":{\"title\":\"Settings\",\"search\":\"Search settings\",\"searchPlaceholder\":\"Search settings\",\"categories\":\"Setting categories\",\"allCategories\":\"All settings\",\"results_one\":\"{{count}} setting found\",\"results_other\":\"{{count}} settings found\",\"noResults\":\"No setting matches “{{query}}”.\",\"category\":{\"notices\":\"Chat notices\",\"appearance\":\"Appearance\",\"rule\":\"Break rule\",\"dashboard\":\"Dashboard and history\"},\"changedCount_one\":\"{{count}} changed\",\"changedCount_other\":\"{{count}} changed\",\"showChanged\":\"Show changed settings\",\"changedTitle\":\"Changed settings\",\"changedEmpty\":\"Every setting uses its default. Settings you change show up here.\",\"modified\":\"Modified\",\"unsaved\":\"Unsaved\",\"default\":\"Default: {{value}}\",\"reset\":\"Reset {{label}} to default ({{value}})\",\"thisBrowser\":\"This browser\",\"unsupported\":\"{{name}} doesn't have this setting yet. Update cache-notice there to change it.\",\"blocked\":{\"enabled\":\"Turn on Show notices to change this.\",\"responseLines\":\"Choose a chat line per response other than Off to change this.\"},\"file\":\"Settings file: {{path}}\",\"preview\":{\"title\":\"Chat preview\",\"note\":\"Sample responses with these settings\",\"empty\":\"Nothing appears in the chat.\"},\"field\":{\"enabled\":{\"label\":\"Show notices\",\"help\":\"Turns every cache notice in the chat on or off.\",\"keywords\":\"enable disable on off chat\"},\"responseLines\":{\"label\":\"Chat line per response\",\"help\":\"Which responses get a line in the chat.\",\"keywords\":\"line every break all\",\"option\":{\"breaks\":\"Only when the cache broke\",\"all\":\"Every response\",\"off\":\"Off\"}},\"notifyOnToolResponses\":{\"label\":\"Responses that call tools\",\"help\":\"Show the line after the tools finish.\",\"keywords\":\"tool posttoolbatch hook\"},\"notifyOnFinalResponse\":{\"label\":\"Final response of a turn\",\"help\":\"Show the line right after the answer.\",\"keywords\":\"final stop hook answer\"},\"turnSummary\":{\"label\":\"Turn summary\",\"help\":\"A 📊 line about the whole turn, and 📈 lines after tool calls.\",\"keywords\":\"summary turn total\",\"option\":{\"off\":\"Off\",\"end\":\"At the end of the turn\",\"every\":\"After every tool call too\"}},\"theme\":{\"label\":\"Theme\",\"help\":\"Colors of this dashboard.\",\"keywords\":\"dark light night mode color\",\"option\":{\"system\":\"System\",\"light\":\"Light\",\"dark\":\"Dark\"}},\"language\":{\"label\":\"Language\",\"help\":\"Language of the dashboard, chat lines, and push notifications.\",\"keywords\":\"language locale translation\"},\"format\":{\"label\":\"Line format\",\"help\":\"Compact shows only status, hit rate, tokens written, and cause.\",\"keywords\":\"format compact detailed short\",\"option\":{\"detailed\":\"Detailed\",\"compact\":\"Compact\"}},\"breakBelowPercent\":{\"label\":\"Reuse threshold\",\"help\":\"A response that rereads less than this share of the reusable cache is a break.\",\"keywords\":\"threshold percent reuse rule\"},\"minReusableTokens\":{\"label\":\"Minimum reusable tokens\",\"help\":\"A smaller reusable cache is not judged.\",\"keywords\":\"minimum tokens small prompt\"},\"minRewrittenTokens\":{\"label\":\"Minimum rewritten tokens\",\"help\":\"No notice when the response wrote less than this to the cache.\",\"keywords\":\"minimum written tokens\"},\"ignoreModels\":{\"label\":\"Ignore models\",\"help\":\"One per line. No notice when the model ID contains the text.\",\"keywords\":\"ignore model skip exclude\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"Keep history\",\"help\":\"Record breaks for the report. This device keeps the latest 200.\",\"keywords\":\"history record report log\"},\"autoStart\":{\"label\":\"Start the dashboard automatically\",\"help\":\"Register the dashboard server at each Claude Code session start.\",\"keywords\":\"server start launch service background\"}}},\"push\":{\"title\":\"Push notifications\",\"delivery\":\"Delivery\",\"message\":\"Message\",\"needsTopic\":\"Set an ntfy topic, or turn push off.\",\"chipsHelp\":\"Check the parts of the chat line to send, and put them in order.\",\"placeholders\":\"Placeholders: click one to insert it\",\"moveUp\":\"Move {{name}} up\",\"moveDown\":\"Move {{name}} down\",\"field\":{\"pushNotification\":{\"label\":\"Send pushes\",\"help\":\"Subscribe to {{url}} in the ntfy app.\",\"helpNoTopic\":\"Sends 🔴 breaks to your phone through ntfy. Set a topic first.\",\"option\":{\"off\":\"Off\",\"final\":\"Final response only\",\"all\":\"Every response\"}},\"ntfyServer\":{\"label\":\"ntfy server\",\"help\":\"If you run your own server, enter its address.\"},\"ntfyTopic\":{\"label\":\"ntfy topic\",\"help\":\"On a public server, anyone who knows the topic name can read it.\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"Body\",\"help\":\"Pick parts of the chat line, or write the body yourself.\",\"option\":{\"chips\":\"Parts\",\"template\":\"Template\"}},\"body\":{\"label\":\"Body template\",\"help\":\"Write the message with placeholders.\"},\"title\":{\"label\":\"Title\",\"help\":\"Leave it empty to use the default title in the device's language.\"},\"tags\":{\"label\":\"Tags\",\"help\":\"ntfy tags, separated by commas. ntfy shows known tags as emoji.\"},\"priority\":{\"label\":\"Priority\",\"help\":\"How strongly the phone alerts you.\"}},\"priority\":{\"1\":\"Min\",\"2\":\"Low\",\"3\":\"Default\",\"4\":\"High\",\"5\":\"Urgent\"},\"chip\":{\"status\":\"Status\",\"hit\":\"Hit rate\",\"read\":\"Tokens read\",\"write\":\"Tokens written\",\"since\":\"Time since last\",\"model\":\"Model\",\"cause\":\"Cause\",\"project\":\"Project\",\"host\":\"Device\"},\"placeholder\":{\"status\":\"Status emoji\",\"statusText\":\"Status in words\",\"hit\":\"Hit rate\",\"read\":\"Tokens read from the cache\",\"write\":\"Tokens written to the cache\",\"since\":\"Time since the previous response\",\"model\":\"Model\",\"cause\":\"Cause\",\"project\":\"Project folder name\",\"host\":\"Device name\",\"line\":\"The whole chat line\"},\"error\":{\"required\":\"Write a body, or switch to Parts.\",\"length\":\"Use at most {{max}} characters.\",\"placeholder\":\"{{name}} is not a placeholder. Pick one from the list.\",\"noChips\":\"Check at least one part.\",\"server\":\"Enter an http:// or https:// address.\",\"topic\":\"Use 1 to 64 letters, digits, - or _.\",\"tags\":\"Use up to 10 tags of up to 64 characters, without spaces.\"},\"token\":{\"label\":\"ntfy access token\",\"help\":\"For servers that require sign-in. It is stored only on this device and never shown again.\",\"peer\":\"Set the token on {{name}}'s own dashboard. Tokens never travel between devices.\",\"set\":\"Set\",\"notSet\":\"Not set\",\"save\":\"Save token\",\"clear\":\"Clear\",\"saved\":\"Token saved\",\"cleared\":\"Token cleared\"},\"preview\":{\"title\":\"Notification preview\",\"note\":\"Sample break in {{language}}\",\"now\":\"now\",\"priority\":\"Priority {{level}} · {{name}}\"},\"test\":{\"button\":\"Send a test push\",\"sent\":\"Sent a test push to {{url}}\",\"peer\":\"Test pushes go from this device only. Open {{name}}'s dashboard to test there.\",\"unsaved\":\"Save your changes first. The test uses the saved settings.\",\"noTopic\":\"Save an ntfy topic first.\"}},\"report\":{\"title\":\"Report\",\"window\":\"Time window\",\"windowOption\":{\"6h\":\"6 h\",\"24h\":\"24 h\",\"7d\":\"7 d\"},\"windowLong\":{\"6h\":\"last 6 hours\",\"24h\":\"last 24 hours\",\"7d\":\"last 7 days\"},\"refresh\":\"Refresh\",\"loading\":\"Loading the report…\",\"failed\":\"Couldn't load the report: {{error}}\",\"responses_one\":\"response\",\"responses_other\":\"responses\",\"breaks_one\":\"break\",\"breaks_other\":\"breaks\",\"breakRate\":\"break rate\",\"unreachable\":\"Couldn't reach {{name}}: {{reason}}. Its breaks are missing.\",\"partial\":\"The list shows {{shown}} of {{total}} breaks. A device keeps its latest 200 breaks, and a device with history off keeps none.\",\"empty\":\"No cache breaks in the {{window}}.\",\"emptyRange\":\"No breaks in this range.\",\"tokensWritten\":\"{{value}} tokens written\",\"fromGateway\":\"Gateway\",\"gateway\":{\"off\":\"Causes come from the transcripts only. Breaks the transcript can't explain stay “cause unknown”.\",\"unreachable\":\"Couldn't reach the gateway ({{reason}}). Causes come from the transcripts only.\",\"error\":\"The gateway couldn't answer ({{reason}}). Causes come from the transcripts only.\"},\"chart\":{\"title\":\"Breaks over time\",\"reset\":\"Reset zoom\",\"label_one\":\"Scatter chart of {{count}} break from {{from}} to {{to}}, by tokens written\",\"label_other\":\"Scatter chart of {{count}} breaks from {{from}} to {{to}}, by tokens written\",\"helpMouse\":\"Drag across the chart to zoom. Click empty space to zoom in.\",\"helpTouch\":\"Drag sideways to zoom. Tap empty space to zoom in.\"},\"causes\":{\"title\":\"Causes\",\"cause\":\"Cause\",\"count\":\"Breaks\",\"written\":\"Tokens written\",\"fromGateway_one\":\"{{count}} explained by the gateway\",\"fromGateway_other\":\"{{count}} explained by the gateway\"},\"list\":{\"title_one\":\"{{count}} break\",\"title_other\":\"{{count}} breaks\",\"details\":\"Details\",\"toggle\":\"Show details of the break at {{time}}\",\"time\":\"Time\",\"cause\":\"Cause\",\"written\":\"Written\",\"device\":\"Device\",\"change\":\"What changed\"},\"detail\":{\"device\":\"Device\",\"model\":\"Model\",\"tokens\":\"Tokens\",\"tokensValue\":\"{{read}} read · {{write}} written\",\"hit\":\"Hit rate\",\"project\":\"Project\",\"cause\":\"Cause\",\"sourceLocal\":\"from the transcript\",\"sourceGateway\":\"from the gateway\",\"localCause\":\"Transcript cause\",\"push\":\"Push\",\"responseId\":\"Response ID\",\"responseModel\":\"Gateway model\",\"cacheTtl\":\"Cache lifetime\",\"accountChanged\":\"Account changed\"},\"cause\":{\"expired\":{\"label\":\"Expired\",\"description\":\"More time passed than the cache lifetime.\"},\"compaction\":{\"label\":\"Compacted\",\"description\":\"The conversation was compacted.\"},\"tools\":{\"label\":\"Tools changed\",\"description\":\"Claude Code loaded or removed tools, which rewrites the prompt.\"},\"model\":{\"label\":\"Model changed\",\"description\":\"The previous response used another model.\"},\"effort\":{\"label\":\"Effort changed\",\"description\":\"The two responses used different effort levels.\"},\"account\":{\"label\":\"Account changed\",\"description\":\"The gateway sent the request to another upstream account.\"},\"system\":{\"label\":\"System prompt changed\",\"description\":\"The system prompt differed from the previous request.\"},\"edited\":{\"label\":\"Conversation edited\",\"description\":\"Earlier messages differed from the previous request.\"},\"first\":{\"label\":\"No earlier cache\",\"description\":\"No previous response had cached the prompt.\"},\"unknown\":{\"label\":\"Cause unknown\",\"description\":\"Nothing in the transcript explains the break.\"}}},\"devices\":{\"title\":\"Devices\",\"pairing\":{\"title\":\"Pair with this device\",\"help\":\"To manage this device from another one, show a code here and type it on the other device's Devices screen.\",\"hidden\":\"Other devices can't reach this one yet. Turn on Tailnet or LAN.\",\"show\":\"Show pairing code\",\"showNew\":\"Show a new code\",\"codeLabel\":\"Pairing code {{code}}\",\"expiresIn\":\"Expires in {{time}}\",\"expired\":\"This code expired.\"},\"exposure\":{\"title\":\"Let other devices find this one\",\"on\":\"On\",\"applying\":\"Applying…\",\"active\":\"Other devices can reach this one.\",\"activeAt\":\"Reachable at {{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"Devices in your tailnet reach this one over HTTPS through tailscale serve.\"},\"lan\":{\"label\":\"LAN\",\"help\":\"Opens port 47831 on the local network and announces this device with mDNS.\",\"warning\":\"LAN traffic is not encrypted. Anyone on the network can read what devices exchange. Prefer Tailnet.\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"Local network\",\"available\":\"Available\",\"discoveredAt\":\"Last searched {{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"No address\"},\"list\":{\"title\":\"Devices\",\"discover\":\"Discover\",\"discovering\":\"Looking for devices…\",\"failed\":\"Couldn't load the devices: {{error}}\",\"empty\":\"No other devices found. Turn on Tailnet or LAN on the other device, then discover again.\",\"name\":\"Device\",\"route\":\"Address\",\"version\":\"Version\",\"status\":\"Status\",\"lastSeen\":\"Last seen\",\"actions\":\"Actions\",\"thisDevice\":\"This device\",\"paired\":\"Paired\",\"running\":\"Running\",\"reachable\":\"Reachable\",\"unreachable\":\"Not reachable\",\"never\":\"Never\",\"pair\":\"Pair\",\"unpair\":\"Unpair\"},\"pair\":{\"title\":\"Pair with {{name}}\",\"help\":\"Type the 6-digit code shown on {{name}}. Show it on that device's Devices screen, or run /cache-notice:pair there.\",\"codeLabel\":\"Pairing code\",\"codeFormat\":\"Enter the 6 digits of the code.\",\"submit\":\"Pair\",\"done\":\"Paired with {{name}}\"},\"unpair\":{\"title\":\"Unpair {{name}}?\",\"body\":\"Both devices forget the pairing. To manage {{name}} again, you need a new code.\",\"confirm\":\"Yes, unpair\",\"done\":\"Unpaired {{name}}\",\"doneLocal\":\"Unpaired {{name}} here. It couldn't be reached ({{reason}}), so it still lists this device.\"}},\"status\":{\"title\":\"Install status\",\"plugin\":\"Plugin {{version}}\",\"t3Missing\":\"T3 Code settings were not found.\",\"failed\":\"Could not read the install status: {{error}}\"}}"),
		cli: {
			"usage": "Usage: /cache-notice:dashboard [stop | status | url], /cache-notice:pair, or /cache-notice:t3 install | uninstall | status",
			"unsupported": "The dashboard server runs only on macOS and Linux. Chat notices still work on this system.",
			"on": "on",
			"off": "off",
			"dashboard": {
				"url": "Dashboard: {{url}}",
				"notAnswering": "The dashboard server did not answer within {{seconds}} seconds. See {{log}}.",
				"openFailed": "Could not open a browser. Open the address above yourself.",
				"stopped": "Stopped the dashboard server. It starts again with the next Claude Code session.",
				"stoppedManual": "Stopped the dashboard server. Automatic start is off, so it stays stopped.",
				"noAddress": "The dashboard has no address yet. Run /cache-notice:dashboard to start it."
			},
			"status": {
				"autoStart": "Automatic start: {{value}}",
				"service": "Service: {{value}}",
				"server": "Server: {{value}}",
				"address": "Address: {{url}}",
				"registered": "registered",
				"notRegistered": "not registered",
				"running": "running (version {{version}}, process {{pid}})",
				"runningOld": "running an older plugin version (process {{pid}}); it restarts at the next session",
				"stopped": "not running"
			},
			"t3": {
				"notFound": "T3 Code settings were not found at {{path}}.",
				"installed": "T3 Code now starts Claude through {{wrapper}} for: {{instances}}.",
				"unchanged": "Every Claude instance in T3 Code that can use the wrapper already uses {{wrapper}}.",
				"custom": "Left unchanged because they use another program: {{instances}}.",
				"uninstalled": "Restored the Claude binary path for: {{instances}}.",
				"nothing": "No Claude instance in T3 Code uses the wrapper.",
				"wrapper": "Wrapper {{path}}: {{state}}",
				"present": "installed",
				"absent": "not installed",
				"instance": "T3 “{{name}}”",
				"instanceOff": "T3 “{{name}}” (off)"
			},
			"pair": {
				"code": "Pairing code for {{name}}: {{code}}",
				"expires_one": "Enter it on the other device's Devices screen within {{count}} minute. It works once.",
				"expires_other": "Enter it on the other device's Devices screen within {{count}} minutes. It works once.",
				"hidden": "Other devices cannot reach this one yet. Turn on Tailnet or LAN on the dashboard's Devices screen."
			}
		},
		fleet: {
			"error": {
				"since": "since: use an ISO 8601 time such as 2026-12-11T09:00:00Z",
				"notFound": "That device was not in the last discovery. Discover again and try once more.",
				"notPaired": "That device is not paired with this one.",
				"unreachable": "Could not reach {{name}}: {{reason}}",
				"peer": "{{name}} refused the request: {{reason}}",
				"protocol": "{{name}} uses protocol {{protocol}} and this device uses {{expected}}. Update cache-notice on both devices.",
				"code": "code: enter the 6-digit code shown on the other device",
				"targets": "targets: list each device ID once, or self for this device",
				"badAnswer": "{{name}} sent an answer that this version does not understand."
			},
			"reason": {
				"timeout": "no answer in time",
				"noRoute": "no address is known for it"
			},
			"source": {
				"missing": "Tailscale is not installed.",
				"stopped": "Tailscale is not running ({{detail}}).",
				"failed": "Could not read the Tailscale status: {{detail}}",
				"mdnsFailed": "Local network discovery failed: {{detail}}"
			},
			"exposure": {
				"lanFailed": "Could not open the local network port: {{reason}}",
				"mdnsFailed": "Could not announce this device on the local network: {{reason}}",
				"tailscaleFailed": "tailscale serve failed: {{reason}}"
			}
		},
		peer: { "error": {
			"identity": "The pairing request needs a device ID and a device name.",
			"noCode": "That device has no active pairing code. Show a new one on that device.",
			"wrongCode": "Wrong pairing code. Attempts left: {{left}}.",
			"locked": "Too many wrong codes, so that code no longer works. Show a new one on that device.",
			"unauthorized": "That device does not know this pairing. Pair the two devices again."
		} },
		zgap: {
			"error": {
				"url": "{{key}}: must be an https address (http only for 127.0.0.1 or localhost), without a user name, query, or fragment",
				"connect": "Could not start the ZGAP sign-in at {{url}}: {{reason}}"
			},
			"reason": {
				"timeout": "the gateway did not answer within {{seconds}} s",
				"network": "the gateway could not be reached ({{detail}})",
				"gateway": "the gateway answered HTTP {{status}} ({{error}})",
				"migrating": "the gateway is moving its request history. Try again later.",
				"expired": "the ZGAP sign-in has expired. Connect again.",
				"codeExpired": "the sign-in code expired before it was approved. Connect again.",
				"badAnswer": "the gateway sent an answer this version does not understand",
				"internal": "the ZGAP connection could not be read. Disconnect and connect again."
			}
		}
	},
	ko: {
		language: { "name": "한국어" },
		line: {
			"broke": "캐시 깨짐: {{cause}}",
			"low": "적중 낮음: {{cause}}",
			"responses_other": "응답 {{count}}"
		},
		cause: {
			"expired": "만료 {{gap}} > {{lifetime}}",
			"compaction": "대화 압축됨",
			"tools": "도구 {{names}}",
			"model": "모델 {{from}}→{{to}}",
			"effort": "effort {{from}}→{{to}}",
			"first": "이전 캐시 없음",
			"unknown": "원인 모름"
		},
		status: {
			"kept": "캐시 유지",
			"low": "적중 낮음",
			"broke": "캐시 깨짐"
		},
		duration: {
			"d": "{{value}}일",
			"h": "{{value}}시간",
			"m": "{{value}}분",
			"s": "{{value}}초",
			"pair": "{{first}} {{second}}"
		},
		push: {
			"defaultTitle": "프롬프트 캐시 깨짐 · {project}",
			"testProject": "테스트 푸시"
		},
		error: {
			"notObject": "설정은 객체여야 합니다",
			"unknownKeys": "알 수 없는 설정: {{keys}}",
			"boolean": "{{key}}: true 또는 false여야 합니다",
			"oneOf": "{{key}}: {{allowed}} 중 하나여야 합니다",
			"integerRange": "{{key}}: {{min}}~{{max}} 사이의 정수여야 합니다",
			"httpUrl": "{{key}}: http(s) 서버 주소여야 합니다",
			"ntfyTopic": "{{key}}: 영문·숫자·-·_로 된 1~64자여야 합니다",
			"ignoreModels": "{{key}}: 200자 이하 글을 50개까지 넣을 수 있습니다",
			"ntfyToken": "ntfyToken: 공백 없는 200자 이하 토큰이어야 합니다",
			"bodyTooLarge": "요청 본문이 너무 큽니다",
			"bodyNotJson": "요청 본문이 JSON이 아닙니다",
			"pushFailed": "ntfy 푸시 실패: {{reason}}",
			"text": "{{key}}: 글이어야 합니다",
			"required": "{{key}}: 비워 둘 수 없습니다",
			"textLength": "{{key}}: {{max}}자 이하로 입력하세요",
			"unknownPlaceholder": "{{key}}: 알 수 없는 자리 표시 {{name}}",
			"chips": "{{key}}: {{allowed}} 중 하나 이상을 한 번씩만 고르세요",
			"unknownChip": "{{key}}: 알 수 없는 항목 {{name}}",
			"tags": "{{key}}: 공백과 쉼표 없이 64자 이하 태그를 10개까지 넣을 수 있습니다",
			"group": "{{key}}: 객체여야 합니다",
			"ntfyTopicRequired": "푸시 알림을 켜기 전에 ntfy 토픽을 정하세요"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"cache-notice 대시보드\",\"boot\":{\"loading\":\"대시보드를 불러오는 중…\",\"failed\":\"대시보드를 불러오지 못했어요: {{error}}\"},\"common\":{\"retry\":\"다시 시도\",\"cancel\":\"취소\",\"close\":\"닫기\",\"dismiss\":\"닫기\",\"on\":\"켬\",\"off\":\"끔\",\"none\":\"없음\",\"yes\":\"예\",\"no\":\"아니요\"},\"nav\":{\"label\":\"주 메뉴\",\"open\":\"메뉴 열기\",\"settings\":\"설정\",\"push\":\"푸시 알림\",\"report\":\"리포트\",\"devices\":\"기기\"},\"tab\":{\"settings\":\"설정\",\"push\":\"푸시\",\"report\":\"리포트\",\"devices\":\"기기\"},\"device\":{\"label\":\"기기\",\"thisDevice\":\"이 기기\",\"thisNamed\":\"이 기기 ({{name}})\",\"unreachableNamed\":\"{{name}} (연결 안 됨)\",\"unknown\":\"알 수 없는 기기\",\"loadingSettings\":\"설정을 불러오는 중…\",\"loadFailed\":\"설정을 불러오지 못했어요: {{error}}\"},\"field\":{\"integer\":\"{{min}}~{{max}} 사이의 정수를 입력하세요.\",\"lines\":\"한 줄에 {{length}}자 이하로, {{lines}}줄까지 쓸 수 있어요.\"},\"save\":{\"unsaved_other\":\"저장하지 않은 변경 {{count}}개\",\"invalid_other\":\"저장하기 전에 항목 {{count}}개를 고쳐 주세요.\",\"unsavedMark\":\"저장하지 않은 변경 있음\",\"alsoApply\":\"함께 적용할 기기\",\"discard\":\"되돌리기\",\"save\":\"저장\",\"saveMany_other\":\"기기 {{count}}대에 저장\",\"resultsTitle\":\"결과\",\"result\":{\"ok\":\"적용됨\",\"rejected\":\"거부됨\",\"unreachable\":\"연결 안 됨\"},\"switchTitle\":\"저장하지 않은 변경을 버릴까요?\",\"switchBody_other\":\"저장하지 않은 변경이 {{count}}개 있어요. {{name}}(으)로 바꾸면 이 변경은 사라져요.\",\"keepEditing\":\"계속 편집\",\"discardAndSwitch\":\"버리고 바꾸기\"},\"settings\":{\"title\":\"설정\",\"search\":\"설정 검색\",\"searchPlaceholder\":\"설정 검색\",\"categories\":\"설정 분류\",\"allCategories\":\"전체 설정\",\"results_other\":\"설정 {{count}}개를 찾았어요\",\"noResults\":\"“{{query}}”에 맞는 설정이 없어요.\",\"category\":{\"notices\":\"채팅 알림\",\"appearance\":\"화면\",\"rule\":\"깨짐 판정 기준\",\"dashboard\":\"대시보드와 기록\"},\"changedCount_other\":\"{{count}}개 변경됨\",\"showChanged\":\"바꾼 설정 보기\",\"changedTitle\":\"바꾼 설정\",\"changedEmpty\":\"모든 설정이 기본값이에요. 설정을 바꾸면 여기에 나타나요.\",\"modified\":\"변경됨\",\"unsaved\":\"저장 안 됨\",\"default\":\"기본값: {{value}}\",\"reset\":\"{{label}}을(를) 기본값({{value}})으로 되돌리기\",\"thisBrowser\":\"이 브라우저\",\"unsupported\":\"{{name}}에는 아직 이 설정이 없어요. 바꾸려면 그 기기의 cache-notice를 업데이트하세요.\",\"blocked\":{\"enabled\":\"알림 표시를 켜야 바꿀 수 있어요.\",\"responseLines\":\"응답마다 채팅 줄을 끔이 아닌 값으로 정해야 바꿀 수 있어요.\"},\"file\":\"설정 파일: {{path}}\",\"preview\":{\"title\":\"채팅 미리보기\",\"note\":\"이 설정으로 보이는 예시 응답\",\"empty\":\"채팅에 아무것도 나타나지 않아요.\"},\"field\":{\"enabled\":{\"label\":\"알림 표시\",\"help\":\"채팅의 모든 캐시 알림을 켜거나 꺼요.\",\"keywords\":\"켜기 끄기 사용 알림 채팅 enable\"},\"responseLines\":{\"label\":\"응답마다 채팅 줄\",\"help\":\"어떤 응답에 채팅 줄을 붙일지 정해요.\",\"keywords\":\"줄 모든 응답 깨짐 line\",\"option\":{\"breaks\":\"캐시가 깨졌을 때만\",\"all\":\"모든 응답\",\"off\":\"끔\"}},\"notifyOnToolResponses\":{\"label\":\"도구를 호출한 응답\",\"help\":\"도구 실행이 끝난 뒤 줄을 보여 줘요.\",\"keywords\":\"도구 훅 tool\"},\"notifyOnFinalResponse\":{\"label\":\"턴의 마지막 응답\",\"help\":\"답변 직후 줄을 보여 줘요.\",\"keywords\":\"마지막 답변 훅 stop\"},\"turnSummary\":{\"label\":\"턴 요약\",\"help\":\"턴 전체를 요약한 📊 줄과, 도구 호출 뒤의 📈 줄이에요.\",\"keywords\":\"요약 턴 합계 summary\",\"option\":{\"off\":\"끔\",\"end\":\"턴이 끝날 때\",\"every\":\"도구 호출 때마다도\"}},\"theme\":{\"label\":\"테마\",\"help\":\"이 대시보드의 색이에요.\",\"keywords\":\"다크 라이트 어두운 밝은 야간 모드 색 theme dark\",\"option\":{\"system\":\"시스템\",\"light\":\"라이트\",\"dark\":\"다크\"}},\"language\":{\"label\":\"언어\",\"help\":\"대시보드, 채팅 줄, 푸시 알림의 언어예요.\",\"keywords\":\"언어 번역 language\"},\"format\":{\"label\":\"줄 형식\",\"help\":\"간단히는 상태, 적중률, 쓴 토큰, 원인만 보여 줘요.\",\"keywords\":\"형식 간단 자세히 format\",\"option\":{\"detailed\":\"자세히\",\"compact\":\"간단히\"}},\"breakBelowPercent\":{\"label\":\"재사용 기준\",\"help\":\"재사용할 수 있던 캐시에서 이 비율보다 적게 다시 읽으면 깨짐으로 봐요.\",\"keywords\":\"기준 비율 재사용 퍼센트 threshold\"},\"minReusableTokens\":{\"label\":\"최소 재사용 토큰\",\"help\":\"재사용할 수 있는 캐시가 이보다 작으면 판정하지 않아요.\",\"keywords\":\"최소 토큰 작은 프롬프트\"},\"minRewrittenTokens\":{\"label\":\"최소 다시 쓴 토큰\",\"help\":\"응답이 캐시에 이보다 적게 쓰면 알리지 않아요.\",\"keywords\":\"최소 쓴 토큰\"},\"ignoreModels\":{\"label\":\"무시할 모델\",\"help\":\"한 줄에 하나씩 적어요. 모델 ID에 이 글자가 들어 있으면 알리지 않아요.\",\"keywords\":\"무시 모델 제외 ignore\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"기록 남기기\",\"help\":\"리포트에 쓸 깨짐을 기록해요. 이 기기는 최근 200개를 보관해요.\",\"keywords\":\"기록 리포트 로그 history\"},\"autoStart\":{\"label\":\"대시보드 자동 시작\",\"help\":\"Claude Code 세션을 시작할 때마다 대시보드 서버를 등록해요.\",\"keywords\":\"서버 시작 실행 서비스 백그라운드\"}}},\"push\":{\"title\":\"푸시 알림\",\"delivery\":\"보내기\",\"message\":\"메시지\",\"needsTopic\":\"ntfy 토픽을 정하거나 푸시를 끄세요.\",\"chipsHelp\":\"채팅 줄에서 보낼 부분을 고르고 순서를 정하세요.\",\"placeholders\":\"자리표시자: 누르면 넣을 수 있어요\",\"moveUp\":\"{{name}}을(를) 위로 옮기기\",\"moveDown\":\"{{name}}을(를) 아래로 옮기기\",\"field\":{\"pushNotification\":{\"label\":\"푸시 보내기\",\"help\":\"ntfy 앱에서 {{url}}을(를) 구독하세요.\",\"helpNoTopic\":\"🔴 깨짐을 ntfy로 휴대폰에 보내요. 먼저 토픽을 정하세요.\",\"option\":{\"off\":\"끔\",\"final\":\"마지막 응답만\",\"all\":\"모든 응답\"}},\"ntfyServer\":{\"label\":\"ntfy 서버\",\"help\":\"직접 운영하는 서버가 있으면 주소를 입력하세요.\"},\"ntfyTopic\":{\"label\":\"ntfy 토픽\",\"help\":\"공개 서버에서는 토픽 이름을 아는 누구나 읽을 수 있어요.\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"본문\",\"help\":\"채팅 줄의 부분을 고르거나 본문을 직접 써요.\",\"option\":{\"chips\":\"부분 고르기\",\"template\":\"템플릿\"}},\"body\":{\"label\":\"본문 템플릿\",\"help\":\"자리표시자로 메시지를 써요.\"},\"title\":{\"label\":\"제목\",\"help\":\"비워 두면 그 기기의 언어로 된 기본 제목을 써요.\"},\"tags\":{\"label\":\"태그\",\"help\":\"쉼표로 구분한 ntfy 태그예요. ntfy는 아는 태그를 이모지로 보여 줘요.\"},\"priority\":{\"label\":\"우선순위\",\"help\":\"휴대폰이 얼마나 강하게 알릴지 정해요.\"}},\"priority\":{\"1\":\"최저\",\"2\":\"낮음\",\"3\":\"보통\",\"4\":\"높음\",\"5\":\"긴급\"},\"chip\":{\"status\":\"상태\",\"hit\":\"적중률\",\"read\":\"읽은 토큰\",\"write\":\"쓴 토큰\",\"since\":\"이전 응답 후 시간\",\"model\":\"모델\",\"cause\":\"원인\",\"project\":\"프로젝트\",\"host\":\"기기\"},\"placeholder\":{\"status\":\"상태 이모지\",\"statusText\":\"상태 글자\",\"hit\":\"적중률\",\"read\":\"캐시에서 읽은 토큰\",\"write\":\"캐시에 쓴 토큰\",\"since\":\"이전 응답 후 시간\",\"model\":\"모델\",\"cause\":\"원인\",\"project\":\"프로젝트 폴더 이름\",\"host\":\"기기 이름\",\"line\":\"채팅 줄 전체\"},\"error\":{\"required\":\"본문을 쓰거나 부분 고르기로 바꾸세요.\",\"length\":\"{{max}}자 이하로 쓰세요.\",\"placeholder\":\"{{name}}은(는) 자리표시자가 아니에요. 목록에서 고르세요.\",\"noChips\":\"부분을 하나 이상 고르세요.\",\"server\":\"http:// 또는 https:// 주소를 입력하세요.\",\"topic\":\"영문, 숫자, -, _로 1~64자를 쓰세요.\",\"tags\":\"공백 없이 64자 이하인 태그를 10개까지 쓰세요.\"},\"token\":{\"label\":\"ntfy 액세스 토큰\",\"help\":\"로그인이 필요한 서버에 써요. 이 기기에만 저장되고 다시 보여 주지 않아요.\",\"peer\":\"{{name}}의 대시보드에서 직접 정하세요. 토큰은 기기 사이를 오가지 않아요.\",\"set\":\"설정됨\",\"notSet\":\"설정 안 됨\",\"save\":\"토큰 저장\",\"clear\":\"지우기\",\"saved\":\"토큰을 저장했어요\",\"cleared\":\"토큰을 지웠어요\"},\"preview\":{\"title\":\"알림 미리보기\",\"note\":\"{{language}}로 본 예시 깨짐\",\"now\":\"지금\",\"priority\":\"우선순위 {{level}} · {{name}}\"},\"test\":{\"button\":\"테스트 푸시 보내기\",\"sent\":\"{{url}}(으)로 테스트 푸시를 보냈어요\",\"peer\":\"테스트 푸시는 이 기기에서만 보낼 수 있어요. {{name}}의 대시보드에서 시험하세요.\",\"unsaved\":\"먼저 변경을 저장하세요. 테스트는 저장된 설정을 써요.\",\"noTopic\":\"먼저 ntfy 토픽을 저장하세요.\"}},\"report\":{\"title\":\"리포트\",\"window\":\"기간\",\"windowOption\":{\"6h\":\"6시간\",\"24h\":\"24시간\",\"7d\":\"7일\"},\"windowLong\":{\"6h\":\"최근 6시간\",\"24h\":\"최근 24시간\",\"7d\":\"최근 7일\"},\"refresh\":\"새로고침\",\"loading\":\"리포트를 불러오는 중…\",\"failed\":\"리포트를 불러오지 못했어요: {{error}}\",\"responses_other\":\"응답\",\"breaks_other\":\"깨짐\",\"breakRate\":\"깨짐 비율\",\"unreachable\":\"{{name}}에 연결하지 못했어요: {{reason}}. 이 기기의 깨짐은 빠져 있어요.\",\"partial\":\"깨짐 {{total}}개 중 {{shown}}개를 보여 줘요. 기기마다 최근 200개만 보관하고, 기록을 끈 기기는 보관하지 않아요.\",\"empty\":\"{{window}} 동안 캐시가 깨지지 않았어요.\",\"emptyRange\":\"이 범위에는 깨짐이 없어요.\",\"tokensWritten\":\"{{value}} 토큰 씀\",\"fromGateway\":\"게이트웨이\",\"gateway\":{\"off\":\"원인은 대화 기록만으로 판단해요. 대화 기록으로 설명할 수 없는 깨짐은 “원인 불명”으로 남아요.\",\"unreachable\":\"게이트웨이에 연결하지 못했어요({{reason}}). 원인은 대화 기록만으로 판단해요.\",\"error\":\"게이트웨이가 답하지 못했어요({{reason}}). 원인은 대화 기록만으로 판단해요.\"},\"chart\":{\"title\":\"시간별 깨짐\",\"reset\":\"확대 초기화\",\"label_other\":\"{{from}}부터 {{to}}까지 깨짐 {{count}}개를 쓴 토큰으로 나타낸 산점도\",\"helpMouse\":\"차트를 가로로 끌어 확대하세요. 빈 곳을 누르면 확대돼요.\",\"helpTouch\":\"옆으로 끌어 확대하세요. 빈 곳을 탭하면 확대돼요.\"},\"causes\":{\"title\":\"원인\",\"cause\":\"원인\",\"count\":\"깨짐\",\"written\":\"쓴 토큰\",\"fromGateway_other\":\"게이트웨이가 설명한 깨짐 {{count}}개\"},\"list\":{\"title_other\":\"깨짐 {{count}}개\",\"details\":\"자세히\",\"toggle\":\"{{time}} 깨짐 자세히 보기\",\"time\":\"시각\",\"cause\":\"원인\",\"written\":\"쓴 토큰\",\"device\":\"기기\",\"change\":\"바뀐 것\"},\"detail\":{\"device\":\"기기\",\"model\":\"모델\",\"tokens\":\"토큰\",\"tokensValue\":\"{{read}} 읽음 · {{write}} 씀\",\"hit\":\"적중률\",\"project\":\"프로젝트\",\"cause\":\"원인\",\"sourceLocal\":\"대화 기록 기준\",\"sourceGateway\":\"게이트웨이 기준\",\"localCause\":\"대화 기록의 원인\",\"push\":\"푸시\",\"responseId\":\"응답 ID\",\"responseModel\":\"게이트웨이 모델\",\"cacheTtl\":\"캐시 수명\",\"accountChanged\":\"계정 바뀜\"},\"cause\":{\"expired\":{\"label\":\"만료\",\"description\":\"캐시 수명보다 오래 지났어요.\"},\"compaction\":{\"label\":\"압축\",\"description\":\"대화가 압축됐어요.\"},\"tools\":{\"label\":\"도구 바뀜\",\"description\":\"Claude Code가 도구를 불러오거나 빼서 프롬프트가 다시 쓰였어요.\"},\"model\":{\"label\":\"모델 바뀜\",\"description\":\"이전 응답이 다른 모델을 썼어요.\"},\"effort\":{\"label\":\"effort 바뀜\",\"description\":\"두 응답의 effort 수준이 달랐어요.\"},\"account\":{\"label\":\"계정 바뀜\",\"description\":\"게이트웨이가 요청을 다른 upstream 계정으로 보냈어요.\"},\"system\":{\"label\":\"시스템 프롬프트 바뀜\",\"description\":\"시스템 프롬프트가 이전 요청과 달랐어요.\"},\"edited\":{\"label\":\"대화 편집됨\",\"description\":\"앞선 메시지가 이전 요청과 달랐어요.\"},\"first\":{\"label\":\"이전 캐시 없음\",\"description\":\"프롬프트를 캐시한 이전 응답이 없었어요.\"},\"unknown\":{\"label\":\"원인 불명\",\"description\":\"대화 기록에서 깨진 이유를 찾지 못했어요.\"}}},\"devices\":{\"title\":\"기기\",\"pairing\":{\"title\":\"이 기기와 페어링\",\"help\":\"다른 기기에서 이 기기를 관리하려면, 여기서 코드를 띄우고 다른 기기의 기기 화면에 입력하세요.\",\"hidden\":\"다른 기기가 아직 이 기기에 연결할 수 없어요. Tailnet이나 LAN을 켜세요.\",\"show\":\"페어링 코드 보기\",\"showNew\":\"새 코드 보기\",\"codeLabel\":\"페어링 코드 {{code}}\",\"expiresIn\":\"{{time}} 후 만료\",\"expired\":\"코드가 만료됐어요.\"},\"exposure\":{\"title\":\"다른 기기가 이 기기를 찾게 하기\",\"on\":\"켜짐\",\"applying\":\"적용하는 중…\",\"active\":\"다른 기기가 이 기기에 연결할 수 있어요.\",\"activeAt\":\"연결 주소: {{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"tailnet 안의 기기가 tailscale serve를 거쳐 HTTPS로 이 기기에 연결해요.\"},\"lan\":{\"label\":\"LAN\",\"help\":\"로컬 네트워크에 47831 포트를 열고 mDNS로 이 기기를 알려요.\",\"warning\":\"LAN 통신은 암호화되지 않아요. 같은 네트워크의 누구나 기기끼리 주고받는 내용을 볼 수 있어요. Tailnet을 권장해요.\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"로컬 네트워크\",\"available\":\"사용 가능\",\"discoveredAt\":\"마지막 검색: {{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"주소 없음\"},\"list\":{\"title\":\"기기 목록\",\"discover\":\"검색\",\"discovering\":\"기기를 찾는 중…\",\"failed\":\"기기 목록을 불러오지 못했어요: {{error}}\",\"empty\":\"다른 기기를 찾지 못했어요. 다른 기기에서 Tailnet이나 LAN을 켠 뒤 다시 검색하세요.\",\"name\":\"기기\",\"route\":\"주소\",\"version\":\"버전\",\"status\":\"상태\",\"lastSeen\":\"마지막 확인\",\"actions\":\"작업\",\"thisDevice\":\"이 기기\",\"paired\":\"페어링됨\",\"running\":\"실행 중\",\"reachable\":\"연결됨\",\"unreachable\":\"연결 안 됨\",\"never\":\"없음\",\"pair\":\"페어링\",\"unpair\":\"페어링 해제\"},\"pair\":{\"title\":\"{{name}}와(과) 페어링\",\"help\":\"{{name}}에 보이는 6자리 코드를 입력하세요. 그 기기의 기기 화면에서 코드를 띄우거나, 그 기기에서 /cache-notice:pair를 실행하세요.\",\"codeLabel\":\"페어링 코드\",\"codeFormat\":\"코드 6자리를 입력하세요.\",\"submit\":\"페어링\",\"done\":\"{{name}}와(과) 페어링했어요\"},\"unpair\":{\"title\":\"{{name}}의 페어링을 해제할까요?\",\"body\":\"두 기기 모두 페어링을 잊어요. {{name}}을(를) 다시 관리하려면 새 코드가 필요해요.\",\"confirm\":\"네, 해제할게요\",\"done\":\"{{name}}의 페어링을 해제했어요\",\"doneLocal\":\"이 기기에서 {{name}}의 페어링을 해제했어요. 그 기기에 연결하지 못해서({{reason}}) 그쪽에는 아직 이 기기가 남아 있어요.\"}},\"status\":{\"title\":\"설치 상태\",\"plugin\":\"플러그인 {{version}}\",\"t3Missing\":\"T3 Code 설정을 찾지 못했어요.\",\"failed\":\"설치 상태를 읽지 못했어요: {{error}}\"}}"),
		cli: {
			"usage": "사용법: /cache-notice:dashboard [stop | status | url], /cache-notice:pair 또는 /cache-notice:t3 install | uninstall | status",
			"unsupported": "대시보드 서버는 macOS와 Linux에서만 실행됩니다. 채팅 알림은 이 시스템에서도 동작합니다.",
			"on": "켜짐",
			"off": "꺼짐",
			"dashboard": {
				"url": "대시보드: {{url}}",
				"notAnswering": "대시보드 서버가 {{seconds}}초 안에 응답하지 않았습니다. {{log}}를 확인하세요.",
				"openFailed": "브라우저를 열지 못했습니다. 위 주소를 직접 여세요.",
				"stopped": "대시보드 서버를 멈췄습니다. 다음 Claude Code 세션이 시작될 때 다시 켜집니다.",
				"stoppedManual": "대시보드 서버를 멈췄습니다. 자동 시작이 꺼져 있으므로 계속 멈춰 있습니다.",
				"noAddress": "대시보드 주소가 아직 없습니다. /cache-notice:dashboard로 서버를 시작하세요."
			},
			"status": {
				"autoStart": "자동 시작: {{value}}",
				"service": "서비스: {{value}}",
				"server": "서버: {{value}}",
				"address": "주소: {{url}}",
				"registered": "등록됨",
				"notRegistered": "등록되지 않음",
				"running": "실행 중(버전 {{version}}, 프로세스 {{pid}})",
				"runningOld": "이전 플러그인 버전으로 실행 중(프로세스 {{pid}}). 다음 세션에서 다시 시작합니다",
				"stopped": "실행 중이 아님"
			},
			"t3": {
				"notFound": "T3 Code 설정을 {{path}}에서 찾지 못했습니다.",
				"installed": "이제 T3 Code가 다음 인스턴스에서 Claude를 {{wrapper}}로 실행합니다: {{instances}}.",
				"unchanged": "wrapper를 쓸 수 있는 T3 Code의 Claude 인스턴스는 모두 이미 {{wrapper}}를 씁니다.",
				"custom": "다른 프로그램을 쓰고 있어 바꾸지 않았습니다: {{instances}}.",
				"uninstalled": "다음 인스턴스의 Claude 실행 파일 경로를 되돌렸습니다: {{instances}}.",
				"nothing": "wrapper를 쓰는 T3 Code의 Claude 인스턴스가 없습니다.",
				"wrapper": "wrapper {{path}}: {{state}}",
				"present": "설치됨",
				"absent": "설치되지 않음",
				"instance": "T3 “{{name}}”",
				"instanceOff": "T3 “{{name}}” (꺼짐)"
			},
			"pair": {
				"code": "{{name}}의 페어링 코드: {{code}}",
				"expires_other": "{{count}}분 안에 다른 기기의 기기 화면에 입력하세요. 코드는 한 번만 쓸 수 있습니다.",
				"hidden": "다른 기기가 아직 이 기기에 접속할 수 없습니다. 대시보드의 기기 화면에서 Tailnet이나 LAN을 켜세요."
			}
		},
		fleet: {
			"error": {
				"since": "since: 2026-12-11T09:00:00Z 같은 ISO 8601 시각을 쓰세요",
				"notFound": "마지막 검색에서 그 기기를 찾지 못했습니다. 다시 검색한 뒤 시도하세요.",
				"notPaired": "그 기기는 이 기기와 페어링되어 있지 않습니다.",
				"unreachable": "{{name}}에 접속할 수 없습니다: {{reason}}",
				"peer": "{{name}}이(가) 요청을 거부했습니다: {{reason}}",
				"protocol": "{{name}}은(는) 프로토콜 {{protocol}}, 이 기기는 {{expected}}을(를) 씁니다. 두 기기의 cache-notice를 모두 업데이트하세요.",
				"code": "code: 다른 기기에 표시된 6자리 코드를 입력하세요",
				"targets": "targets: 기기 ID를 한 번씩 나열하세요. 이 기기는 self입니다",
				"badAnswer": "{{name}}이(가) 이 버전이 이해하지 못하는 응답을 보냈습니다."
			},
			"reason": {
				"timeout": "제때 응답이 없음",
				"noRoute": "알려진 주소가 없음"
			},
			"source": {
				"missing": "Tailscale이 설치되어 있지 않습니다.",
				"stopped": "Tailscale이 실행 중이 아닙니다 ({{detail}}).",
				"failed": "Tailscale 상태를 읽지 못했습니다: {{detail}}",
				"mdnsFailed": "로컬 네트워크 검색에 실패했습니다: {{detail}}"
			},
			"exposure": {
				"lanFailed": "로컬 네트워크 포트를 열지 못했습니다: {{reason}}",
				"mdnsFailed": "로컬 네트워크에 이 기기를 알리지 못했습니다: {{reason}}",
				"tailscaleFailed": "tailscale serve 실패: {{reason}}"
			}
		},
		peer: { "error": {
			"identity": "페어링 요청에는 기기 ID와 기기 이름이 필요합니다.",
			"noCode": "그 기기에 유효한 페어링 코드가 없습니다. 그 기기에서 새 코드를 띄우세요.",
			"wrongCode": "페어링 코드가 틀렸습니다. 남은 시도: {{left}}.",
			"locked": "틀린 코드가 너무 많아 그 코드는 더 이상 쓸 수 없습니다. 그 기기에서 새 코드를 띄우세요.",
			"unauthorized": "그 기기가 이 페어링을 모릅니다. 두 기기를 다시 페어링하세요."
		} },
		zgap: {
			"error": {
				"url": "{{key}}: https 주소여야 합니다(http는 127.0.0.1과 localhost만). 사용자 이름, 쿼리, 프래그먼트는 넣을 수 없습니다",
				"connect": "{{url}}에서 ZGAP 로그인을 시작할 수 없습니다: {{reason}}"
			},
			"reason": {
				"timeout": "게이트웨이가 {{seconds}}초 안에 응답하지 않았습니다",
				"network": "게이트웨이에 접속할 수 없습니다({{detail}})",
				"gateway": "게이트웨이가 HTTP {{status}}({{error}})로 응답했습니다",
				"migrating": "게이트웨이가 요청 기록을 옮기는 중입니다. 나중에 다시 시도하세요.",
				"expired": "ZGAP 로그인이 만료됐습니다. 다시 연결하세요.",
				"codeExpired": "로그인 코드가 승인되기 전에 만료됐습니다. 다시 연결하세요.",
				"badAnswer": "게이트웨이가 이 버전이 이해하지 못하는 응답을 보냈습니다",
				"internal": "ZGAP 연결 정보를 읽을 수 없습니다. 연결을 끊고 다시 연결하세요."
			}
		}
	},
	"zh-CN": {
		language: { "name": "简体中文" },
		line: {
			"broke": "缓存失效：{{cause}}",
			"low": "命中率低：{{cause}}",
			"responses_other": "{{count}} 次响应"
		},
		cause: {
			"expired": "已过期 {{gap}} > {{lifetime}}",
			"compaction": "对话已压缩",
			"tools": "工具 {{names}}",
			"model": "模型 {{from}}→{{to}}",
			"effort": "effort {{from}}→{{to}}",
			"first": "此前没有缓存",
			"unknown": "原因不明"
		},
		status: {
			"kept": "缓存保持",
			"low": "命中率低",
			"broke": "缓存失效"
		},
		duration: {
			"d": "{{value}}天",
			"h": "{{value}}小时",
			"m": "{{value}}分钟",
			"s": "{{value}}秒",
			"pair": "{{first}}{{second}}"
		},
		push: {
			"defaultTitle": "提示缓存失效 · {project}",
			"testProject": "测试推送"
		},
		error: {
			"notObject": "设置必须是一个对象",
			"unknownKeys": "未知设置：{{keys}}",
			"boolean": "{{key}}：必须是 true 或 false",
			"oneOf": "{{key}}：必须是 {{allowed}} 之一",
			"integerRange": "{{key}}：必须是 {{min}} 到 {{max}} 之间的整数",
			"httpUrl": "{{key}}：必须是 http(s) 服务器地址",
			"ntfyTopic": "{{key}}：只能使用 1 到 64 个字母、数字、- 或 _",
			"ignoreModels": "{{key}}：最多 50 项，每项不超过 200 个字符",
			"ntfyToken": "ntfyToken：必须是不含空格、不超过 200 个字符的令牌",
			"bodyTooLarge": "请求正文过大",
			"bodyNotJson": "请求正文不是 JSON",
			"pushFailed": "ntfy 推送失败：{{reason}}",
			"text": "{{key}}：必须是文本",
			"required": "{{key}}：不能为空",
			"textLength": "{{key}}：最多 {{max}} 个字符",
			"unknownPlaceholder": "{{key}}：未知占位符 {{name}}",
			"chips": "{{key}}：从 {{allowed}} 中选择一项或多项，每项最多一次",
			"unknownChip": "{{key}}：未知项目 {{name}}",
			"tags": "{{key}}：最多 10 个标签，每个不超过 64 个字符，不能含空格或逗号",
			"group": "{{key}}：必须是一个对象",
			"ntfyTopicRequired": "开启推送通知前，请先设置 ntfy 主题"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"cache-notice 仪表板\",\"boot\":{\"loading\":\"正在加载仪表板…\",\"failed\":\"无法加载仪表板：{{error}}\"},\"common\":{\"retry\":\"重试\",\"cancel\":\"取消\",\"close\":\"关闭\",\"dismiss\":\"关闭\",\"on\":\"开启\",\"off\":\"关闭\",\"none\":\"无\",\"yes\":\"是\",\"no\":\"否\"},\"nav\":{\"label\":\"主菜单\",\"open\":\"打开菜单\",\"settings\":\"设置\",\"push\":\"推送通知\",\"report\":\"报告\",\"devices\":\"设备\"},\"tab\":{\"settings\":\"设置\",\"push\":\"推送\",\"report\":\"报告\",\"devices\":\"设备\"},\"device\":{\"label\":\"设备\",\"thisDevice\":\"本设备\",\"thisNamed\":\"本设备（{{name}}）\",\"unreachableNamed\":\"{{name}}（无法连接）\",\"unknown\":\"未知设备\",\"loadingSettings\":\"正在加载设置…\",\"loadFailed\":\"无法加载设置：{{error}}\"},\"field\":{\"integer\":\"请输入 {{min}} 到 {{max}} 之间的整数。\",\"lines\":\"最多 {{lines}} 行，每行不超过 {{length}} 个字符。\"},\"save\":{\"unsaved_other\":\"{{count}} 项更改未保存\",\"invalid_other\":\"保存前请修正 {{count}} 个字段。\",\"unsavedMark\":\"有未保存的更改\",\"alsoApply\":\"同时应用到\",\"discard\":\"放弃更改\",\"save\":\"保存\",\"saveMany_other\":\"保存到 {{count}} 台设备\",\"resultsTitle\":\"结果\",\"result\":{\"ok\":\"已应用\",\"rejected\":\"被拒绝\",\"unreachable\":\"无法连接\"},\"switchTitle\":\"放弃未保存的更改？\",\"switchBody_other\":\"你有 {{count}} 项未保存的更改。切换到 {{name}} 会丢弃这些更改。\",\"keepEditing\":\"继续编辑\",\"discardAndSwitch\":\"放弃并切换\"},\"settings\":{\"title\":\"设置\",\"search\":\"搜索设置\",\"searchPlaceholder\":\"搜索设置\",\"categories\":\"设置分类\",\"allCategories\":\"全部设置\",\"results_other\":\"找到 {{count}} 项设置\",\"noResults\":\"没有与“{{query}}”匹配的设置。\",\"category\":{\"notices\":\"聊天提醒\",\"appearance\":\"外观\",\"rule\":\"失效判定规则\",\"dashboard\":\"仪表板和记录\"},\"changedCount_other\":\"已更改 {{count}} 项\",\"showChanged\":\"显示已更改的设置\",\"changedTitle\":\"已更改的设置\",\"changedEmpty\":\"所有设置都是默认值。你更改的设置会显示在这里。\",\"modified\":\"已更改\",\"unsaved\":\"未保存\",\"default\":\"默认值：{{value}}\",\"reset\":\"将“{{label}}”恢复为默认值（{{value}}）\",\"thisBrowser\":\"此浏览器\",\"unsupported\":\"{{name}} 还没有这项设置。请在该设备上更新 cache-notice 后再更改。\",\"blocked\":{\"enabled\":\"开启“显示提醒”后才能更改。\",\"responseLines\":\"把“每次响应的聊天行”设为“关闭”以外的选项后才能更改。\"},\"file\":\"设置文件：{{path}}\",\"preview\":{\"title\":\"聊天预览\",\"note\":\"使用这些设置时的示例响应\",\"empty\":\"聊天中不会显示任何内容。\"},\"field\":{\"enabled\":{\"label\":\"显示提醒\",\"help\":\"开启或关闭聊天中的所有缓存提醒。\",\"keywords\":\"开启 关闭 启用 禁用 提醒 聊天 enable disable on off chat\"},\"responseLines\":{\"label\":\"每次响应的聊天行\",\"help\":\"选择哪些响应在聊天中显示一行。\",\"keywords\":\"行 每次 失效 全部 line every break all\",\"option\":{\"breaks\":\"仅在缓存失效时\",\"all\":\"所有响应\",\"off\":\"关闭\"}},\"notifyOnToolResponses\":{\"label\":\"调用工具的响应\",\"help\":\"在工具执行完成后显示这一行。\",\"keywords\":\"工具 钩子 tool posttoolbatch hook\"},\"notifyOnFinalResponse\":{\"label\":\"本轮的最后一次响应\",\"help\":\"紧跟在回答之后显示这一行。\",\"keywords\":\"最后 回答 钩子 final stop hook answer\"},\"turnSummary\":{\"label\":\"本轮摘要\",\"help\":\"汇总整轮的 📊 行，以及工具调用后的 📈 行。\",\"keywords\":\"摘要 本轮 合计 summary turn total\",\"option\":{\"off\":\"关闭\",\"end\":\"本轮结束时\",\"every\":\"每次工具调用后也显示\"}},\"theme\":{\"label\":\"主题\",\"help\":\"此仪表板的配色。\",\"keywords\":\"深色 浅色 夜间 模式 颜色 dark light night mode color\",\"option\":{\"system\":\"跟随系统\",\"light\":\"浅色\",\"dark\":\"深色\"}},\"language\":{\"label\":\"语言\",\"help\":\"仪表板、聊天行和推送通知使用的语言。\",\"keywords\":\"语言 翻译 language locale translation\"},\"format\":{\"label\":\"行格式\",\"help\":\"简洁只显示状态、命中率、写入的 token 和原因。\",\"keywords\":\"格式 简洁 详细 format compact detailed short\",\"option\":{\"detailed\":\"详细\",\"compact\":\"简洁\"}},\"breakBelowPercent\":{\"label\":\"复用率阈值\",\"help\":\"如果响应重新读取的缓存少于可复用缓存的这个比例，就视为缓存失效。\",\"keywords\":\"阈值 百分比 复用 规则 threshold percent reuse rule\"},\"minReusableTokens\":{\"label\":\"最小可复用 token 数\",\"help\":\"可复用缓存小于此值时不做判定。\",\"keywords\":\"最小 token 提示 minimum tokens small prompt\"},\"minRewrittenTokens\":{\"label\":\"最小重写 token 数\",\"help\":\"响应写入缓存的量少于此值时不提醒。\",\"keywords\":\"最小 写入 token minimum written tokens\"},\"ignoreModels\":{\"label\":\"忽略的模型\",\"help\":\"每行一个。模型 ID 包含这段文字时不提醒。\",\"keywords\":\"忽略 模型 排除 跳过 ignore model skip exclude\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"保留记录\",\"help\":\"记录缓存失效，供报告使用。本设备保留最近 200 条。\",\"keywords\":\"记录 报告 日志 history record report log\"},\"autoStart\":{\"label\":\"自动启动仪表板\",\"help\":\"每次 Claude Code 会话开始时注册仪表板服务器。\",\"keywords\":\"服务器 启动 服务 后台 server start launch service background\"}}},\"push\":{\"title\":\"推送通知\",\"delivery\":\"发送\",\"message\":\"消息\",\"needsTopic\":\"请设置 ntfy 主题，或关闭推送。\",\"chipsHelp\":\"勾选聊天行中要发送的部分，并调整顺序。\",\"placeholders\":\"占位符：点击即可插入\",\"moveUp\":\"上移“{{name}}”\",\"moveDown\":\"下移“{{name}}”\",\"field\":{\"pushNotification\":{\"label\":\"发送推送\",\"help\":\"请在 ntfy 应用中订阅 {{url}}。\",\"helpNoTopic\":\"通过 ntfy 把 🔴 缓存失效推送到手机。请先设置主题。\",\"option\":{\"off\":\"关闭\",\"final\":\"仅最后一次响应\",\"all\":\"所有响应\"}},\"ntfyServer\":{\"label\":\"ntfy 服务器\",\"help\":\"如果你自己运行服务器，请填写它的地址。\"},\"ntfyTopic\":{\"label\":\"ntfy 主题\",\"help\":\"在公共服务器上，任何知道主题名称的人都能读取。\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"正文\",\"help\":\"选择聊天行中的部分，或自己编写正文。\",\"option\":{\"chips\":\"选择部分\",\"template\":\"模板\"}},\"body\":{\"label\":\"正文模板\",\"help\":\"用占位符编写消息。\"},\"title\":{\"label\":\"标题\",\"help\":\"留空时使用该设备语言的默认标题。\"},\"tags\":{\"label\":\"标签\",\"help\":\"ntfy 标签，用逗号分隔。ntfy 会把已知标签显示为表情符号。\"},\"priority\":{\"label\":\"优先级\",\"help\":\"手机提醒你的强度。\"}},\"priority\":{\"1\":\"最低\",\"2\":\"低\",\"3\":\"默认\",\"4\":\"高\",\"5\":\"紧急\"},\"chip\":{\"status\":\"状态\",\"hit\":\"命中率\",\"read\":\"读取的 token\",\"write\":\"写入的 token\",\"since\":\"距上次的时间\",\"model\":\"模型\",\"cause\":\"原因\",\"project\":\"项目\",\"host\":\"设备\"},\"placeholder\":{\"status\":\"状态表情\",\"statusText\":\"状态文字\",\"hit\":\"命中率\",\"read\":\"从缓存读取的 token\",\"write\":\"写入缓存的 token\",\"since\":\"距上一次响应的时间\",\"model\":\"模型\",\"cause\":\"原因\",\"project\":\"项目文件夹名称\",\"host\":\"设备名称\",\"line\":\"完整的聊天行\"},\"error\":{\"required\":\"请编写正文，或切换到“选择部分”。\",\"length\":\"最多 {{max}} 个字符。\",\"placeholder\":\"{{name}} 不是占位符。请从列表中选择。\",\"noChips\":\"请至少勾选一个部分。\",\"server\":\"请输入 http:// 或 https:// 地址。\",\"topic\":\"只能使用 1 到 64 个字母、数字、- 或 _。\",\"tags\":\"最多 10 个标签，每个不超过 64 个字符，不能含空格。\"},\"token\":{\"label\":\"ntfy 访问令牌\",\"help\":\"用于需要登录的服务器。它只保存在本设备上，之后不会再显示。\",\"peer\":\"请在 {{name}} 自己的仪表板上设置令牌。令牌不会在设备之间传输。\",\"set\":\"已设置\",\"notSet\":\"未设置\",\"save\":\"保存令牌\",\"clear\":\"清除\",\"saved\":\"令牌已保存\",\"cleared\":\"令牌已清除\"},\"preview\":{\"title\":\"通知预览\",\"note\":\"{{language}}的缓存失效示例\",\"now\":\"现在\",\"priority\":\"优先级 {{level}} · {{name}}\"},\"test\":{\"button\":\"发送测试推送\",\"sent\":\"已向 {{url}} 发送测试推送\",\"peer\":\"测试推送只能从本设备发送。要在 {{name}} 上测试，请打开它的仪表板。\",\"unsaved\":\"请先保存更改。测试使用已保存的设置。\",\"noTopic\":\"请先保存 ntfy 主题。\"}},\"report\":{\"title\":\"报告\",\"window\":\"时间范围\",\"windowOption\":{\"6h\":\"6 小时\",\"24h\":\"24 小时\",\"7d\":\"7 天\"},\"windowLong\":{\"6h\":\"最近 6 小时\",\"24h\":\"最近 24 小时\",\"7d\":\"最近 7 天\"},\"refresh\":\"刷新\",\"loading\":\"正在加载报告…\",\"failed\":\"无法加载报告：{{error}}\",\"responses_other\":\"次响应\",\"breaks_other\":\"次失效\",\"breakRate\":\"失效率\",\"unreachable\":\"无法连接 {{name}}：{{reason}}。缺少该设备的失效记录。\",\"partial\":\"列表显示 {{total}} 次失效中的 {{shown}} 次。每台设备只保留最近 200 次失效，关闭记录的设备不保留任何失效。\",\"empty\":\"{{window}}内没有缓存失效。\",\"emptyRange\":\"此范围内没有失效。\",\"tokensWritten\":\"写入 {{value}} token\",\"fromGateway\":\"网关\",\"gateway\":{\"off\":\"原因只根据对话记录判断。对话记录无法解释的失效会显示为“原因不明”。\",\"unreachable\":\"无法连接网关（{{reason}}）。原因只根据对话记录判断。\",\"error\":\"网关无法应答（{{reason}}）。原因只根据对话记录判断。\"},\"chart\":{\"title\":\"失效随时间分布\",\"reset\":\"重置缩放\",\"label_other\":\"{{from}} 至 {{to}} 的 {{count}} 次失效散点图，按写入的 token 数绘制\",\"helpMouse\":\"在图表上横向拖动即可放大。点击空白处也可放大。\",\"helpTouch\":\"横向拖动即可放大。轻点空白处也可放大。\"},\"causes\":{\"title\":\"原因\",\"cause\":\"原因\",\"count\":\"失效次数\",\"written\":\"写入的 token\",\"fromGateway_other\":\"{{count}} 次由网关解释\"},\"list\":{\"title_other\":\"{{count}} 次失效\",\"details\":\"详情\",\"toggle\":\"显示 {{time}} 那次失效的详情\",\"time\":\"时间\",\"cause\":\"原因\",\"written\":\"写入\",\"device\":\"设备\",\"change\":\"变化内容\"},\"detail\":{\"device\":\"设备\",\"model\":\"模型\",\"tokens\":\"Token\",\"tokensValue\":\"读取 {{read}} · 写入 {{write}}\",\"hit\":\"命中率\",\"project\":\"项目\",\"cause\":\"原因\",\"sourceLocal\":\"来自对话记录\",\"sourceGateway\":\"来自网关\",\"localCause\":\"对话记录中的原因\",\"push\":\"推送\",\"responseId\":\"响应 ID\",\"responseModel\":\"网关模型\",\"cacheTtl\":\"缓存有效期\",\"accountChanged\":\"账号已切换\"},\"cause\":{\"expired\":{\"label\":\"已过期\",\"description\":\"间隔时间超过了缓存有效期。\"},\"compaction\":{\"label\":\"已压缩\",\"description\":\"对话已被压缩。\"},\"tools\":{\"label\":\"工具变化\",\"description\":\"Claude Code 加载或移除了工具，提示因此被重写。\"},\"model\":{\"label\":\"模型变化\",\"description\":\"上一次响应使用了其他模型。\"},\"effort\":{\"label\":\"effort 变化\",\"description\":\"两次响应使用的 effort 级别不同。\"},\"account\":{\"label\":\"账号变化\",\"description\":\"网关把请求发送到了另一个上游账号。\"},\"system\":{\"label\":\"系统提示变化\",\"description\":\"系统提示与上一次请求不同。\"},\"edited\":{\"label\":\"对话被编辑\",\"description\":\"之前的消息与上一次请求不同。\"},\"first\":{\"label\":\"此前没有缓存\",\"description\":\"之前没有响应缓存过这段提示。\"},\"unknown\":{\"label\":\"原因不明\",\"description\":\"对话记录中没有能解释这次失效的内容。\"}}},\"devices\":{\"title\":\"设备\",\"pairing\":{\"title\":\"与本设备配对\",\"help\":\"要从另一台设备管理本设备，请在这里显示配对码，然后在另一台设备的“设备”页面输入。\",\"hidden\":\"其他设备暂时无法连接到本设备。请打开 Tailnet 或 LAN。\",\"show\":\"显示配对码\",\"showNew\":\"显示新配对码\",\"codeLabel\":\"配对码 {{code}}\",\"expiresIn\":\"{{time}} 后过期\",\"expired\":\"此配对码已过期。\"},\"exposure\":{\"title\":\"让其他设备找到本设备\",\"on\":\"已开启\",\"applying\":\"正在应用…\",\"active\":\"其他设备可以连接到本设备。\",\"activeAt\":\"连接地址：{{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"你的 tailnet 中的设备通过 tailscale serve 以 HTTPS 连接到本设备。\"},\"lan\":{\"label\":\"LAN\",\"help\":\"在本地网络上打开端口 47831，并通过 mDNS 广播本设备。\",\"warning\":\"LAN 流量不加密。网络中的任何人都能看到设备之间交换的内容。建议使用 Tailnet。\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"本地网络\",\"available\":\"可用\",\"discoveredAt\":\"上次搜索：{{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"无地址\"},\"list\":{\"title\":\"设备\",\"discover\":\"发现\",\"discovering\":\"正在查找设备…\",\"failed\":\"无法加载设备：{{error}}\",\"empty\":\"没有找到其他设备。请在另一台设备上打开 Tailnet 或 LAN，然后重新发现。\",\"name\":\"设备\",\"route\":\"地址\",\"version\":\"版本\",\"status\":\"状态\",\"lastSeen\":\"最后在线\",\"actions\":\"操作\",\"thisDevice\":\"本设备\",\"paired\":\"已配对\",\"running\":\"运行中\",\"reachable\":\"可连接\",\"unreachable\":\"无法连接\",\"never\":\"从未\",\"pair\":\"配对\",\"unpair\":\"取消配对\"},\"pair\":{\"title\":\"与 {{name}} 配对\",\"help\":\"输入 {{name}} 上显示的 6 位配对码。在该设备的“设备”页面显示配对码，或在该设备上运行 /cache-notice:pair。\",\"codeLabel\":\"配对码\",\"codeFormat\":\"请输入 6 位数字配对码。\",\"submit\":\"配对\",\"done\":\"已与 {{name}} 配对\"},\"unpair\":{\"title\":\"取消与 {{name}} 的配对？\",\"body\":\"两台设备都会忘记这次配对。要再次管理 {{name}}，需要新的配对码。\",\"confirm\":\"是，取消配对\",\"done\":\"已取消与 {{name}} 的配对\",\"doneLocal\":\"已在本设备上取消与 {{name}} 的配对。由于无法连接该设备（{{reason}}），它仍会列出本设备。\"}},\"status\":{\"title\":\"安装状态\",\"plugin\":\"插件 {{version}}\",\"t3Missing\":\"未找到 T3 Code 设置。\",\"failed\":\"无法读取安装状态：{{error}}\"}}"),
		cli: {
			"usage": "用法：/cache-notice:dashboard [stop | status | url]、/cache-notice:pair，或 /cache-notice:t3 install | uninstall | status",
			"unsupported": "仪表板服务器只能在 macOS 和 Linux 上运行。在这个系统上，聊天提醒仍然可用。",
			"on": "开",
			"off": "关",
			"dashboard": {
				"url": "仪表板：{{url}}",
				"notAnswering": "仪表板服务器在 {{seconds}} 秒内没有响应。请查看 {{log}}。",
				"openFailed": "无法打开浏览器。请自行打开上面的地址。",
				"stopped": "已停止仪表板服务器。下一个 Claude Code 会话开始时会再次启动。",
				"stoppedManual": "已停止仪表板服务器。自动启动已关闭，所以它会保持停止。",
				"noAddress": "仪表板还没有地址。请运行 /cache-notice:dashboard 启动它。"
			},
			"status": {
				"autoStart": "自动启动：{{value}}",
				"service": "服务：{{value}}",
				"server": "服务器：{{value}}",
				"address": "地址：{{url}}",
				"registered": "已注册",
				"notRegistered": "未注册",
				"running": "运行中（版本 {{version}}，进程 {{pid}}）",
				"runningOld": "正在运行较旧的插件版本（进程 {{pid}}），下一个会话开始时会重新启动",
				"stopped": "未运行"
			},
			"t3": {
				"notFound": "在 {{path}} 未找到 T3 Code 设置。",
				"installed": "T3 Code 现在通过 {{wrapper}} 为以下实例启动 Claude：{{instances}}。",
				"unchanged": "T3 Code 中所有可以使用包装器的 Claude 实例都已在使用 {{wrapper}}。",
				"custom": "这些实例使用其他程序，因此未更改：{{instances}}。",
				"uninstalled": "已恢复以下实例的 Claude 可执行文件路径：{{instances}}。",
				"nothing": "T3 Code 中没有使用包装器的 Claude 实例。",
				"wrapper": "包装器 {{path}}：{{state}}",
				"present": "已安装",
				"absent": "未安装",
				"instance": "T3 “{{name}}”",
				"instanceOff": "T3 “{{name}}”（已关闭）"
			},
			"pair": {
				"code": "{{name}} 的配对码：{{code}}",
				"expires_other": "请在 {{count}} 分钟内在另一台设备的“设备”页面输入。此码只能使用一次。",
				"hidden": "其他设备暂时无法连接到本设备。请在仪表板的“设备”页面打开 Tailnet 或 LAN。"
			}
		},
		fleet: {
			"error": {
				"since": "since：请使用 ISO 8601 时间，例如 2026-12-11T09:00:00Z",
				"notFound": "上次发现中没有该设备。请重新发现后再试。",
				"notPaired": "该设备未与本设备配对。",
				"unreachable": "无法连接 {{name}}：{{reason}}",
				"peer": "{{name}} 拒绝了请求：{{reason}}",
				"protocol": "{{name}} 使用协议 {{protocol}}，本设备使用 {{expected}}。请在两台设备上都更新 cache-notice。",
				"code": "code：请输入另一台设备上显示的 6 位数字码",
				"targets": "targets：每个设备 ID 只列一次，本设备用 self",
				"badAnswer": "{{name}} 返回了此版本无法理解的应答。"
			},
			"reason": {
				"timeout": "未及时应答",
				"noRoute": "没有已知地址"
			},
			"source": {
				"missing": "未安装 Tailscale。",
				"stopped": "Tailscale 未运行（{{detail}}）。",
				"failed": "无法读取 Tailscale 状态：{{detail}}",
				"mdnsFailed": "本地网络发现失败：{{detail}}"
			},
			"exposure": {
				"lanFailed": "无法打开本地网络端口：{{reason}}",
				"mdnsFailed": "无法在本地网络中广播本设备：{{reason}}",
				"tailscaleFailed": "tailscale serve 失败：{{reason}}"
			}
		},
		peer: { "error": {
			"identity": "配对请求需要设备 ID 和设备名称。",
			"noCode": "该设备没有有效的配对码。请在该设备上显示新的配对码。",
			"wrongCode": "配对码错误。剩余次数：{{left}}。",
			"locked": "错误次数过多，该配对码已失效。请在该设备上显示新的配对码。",
			"unauthorized": "该设备不认识此配对。请重新配对两台设备。"
		} },
		zgap: {
			"error": {
				"url": "{{key}}：必须是 https 地址（只有 127.0.0.1 和 localhost 可以用 http），且不能包含用户名、查询参数或片段",
				"connect": "无法在 {{url}} 开始 ZGAP 登录：{{reason}}"
			},
			"reason": {
				"timeout": "网关在 {{seconds}} 秒内没有应答",
				"network": "无法连接网关（{{detail}}）",
				"gateway": "网关返回 HTTP {{status}}（{{error}}）",
				"migrating": "网关正在迁移请求记录。请稍后再试。",
				"expired": "ZGAP 登录已过期。请重新连接。",
				"codeExpired": "登录码在批准前已过期。请重新连接。",
				"badAnswer": "网关返回了此版本无法识别的应答",
				"internal": "无法读取 ZGAP 连接信息。请断开后重新连接。"
			}
		}
	},
	ja: {
		language: { "name": "日本語" },
		line: {
			"broke": "キャッシュ切れ: {{cause}}",
			"low": "ヒット率低め: {{cause}}",
			"responses_other": "応答 {{count}} 件"
		},
		cause: {
			"expired": "期限切れ {{gap}} > {{lifetime}}",
			"compaction": "会話を圧縮",
			"tools": "ツール {{names}}",
			"model": "モデル {{from}}→{{to}}",
			"effort": "effort {{from}}→{{to}}",
			"first": "以前のキャッシュなし",
			"unknown": "原因不明"
		},
		status: {
			"kept": "キャッシュ維持",
			"low": "ヒット率低め",
			"broke": "キャッシュ切れ"
		},
		duration: {
			"d": "{{value}}日",
			"h": "{{value}}時間",
			"m": "{{value}}分",
			"s": "{{value}}秒",
			"pair": "{{first}}{{second}}"
		},
		push: {
			"defaultTitle": "プロンプトキャッシュ切れ · {project}",
			"testProject": "テスト送信"
		},
		error: {
			"notObject": "設定はオブジェクトである必要があります",
			"unknownKeys": "不明な設定: {{keys}}",
			"boolean": "{{key}}: true か false を指定してください",
			"oneOf": "{{key}}: {{allowed}} のいずれかを指定してください",
			"integerRange": "{{key}}: {{min}}〜{{max}} の整数を指定してください",
			"httpUrl": "{{key}}: http(s) のサーバーアドレスを指定してください",
			"ntfyTopic": "{{key}}: 英数字・-・_ で 1〜64 文字にしてください",
			"ignoreModels": "{{key}}: 200 文字以内の項目を 50 個まで指定できます",
			"ntfyToken": "ntfyToken: 空白を含まない 200 文字以内のトークンを指定してください",
			"bodyTooLarge": "リクエスト本文が大きすぎます",
			"bodyNotJson": "リクエスト本文が JSON ではありません",
			"pushFailed": "ntfy への送信に失敗しました: {{reason}}",
			"text": "{{key}}: 文字列を指定してください",
			"required": "{{key}}: 空にはできません",
			"textLength": "{{key}}: {{max}} 文字以内にしてください",
			"unknownPlaceholder": "{{key}}: 不明なプレースホルダー {{name}}",
			"chips": "{{key}}: {{allowed}} から 1 つ以上を、それぞれ 1 回だけ選んでください",
			"unknownChip": "{{key}}: 不明な項目 {{name}}",
			"tags": "{{key}}: 空白とカンマを含まない 64 文字以内のタグを 10 個まで指定できます",
			"group": "{{key}}: オブジェクトである必要があります",
			"ntfyTopicRequired": "プッシュ通知をオンにする前に ntfy のトピックを設定してください"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"cache-notice ダッシュボード\",\"boot\":{\"loading\":\"ダッシュボードを読み込んでいます…\",\"failed\":\"ダッシュボードを読み込めませんでした: {{error}}\"},\"common\":{\"retry\":\"再試行\",\"cancel\":\"キャンセル\",\"close\":\"閉じる\",\"dismiss\":\"閉じる\",\"on\":\"オン\",\"off\":\"オフ\",\"none\":\"なし\",\"yes\":\"はい\",\"no\":\"いいえ\"},\"nav\":{\"label\":\"メインメニュー\",\"open\":\"メニューを開く\",\"settings\":\"設定\",\"push\":\"プッシュ通知\",\"report\":\"レポート\",\"devices\":\"デバイス\"},\"tab\":{\"settings\":\"設定\",\"push\":\"プッシュ\",\"report\":\"レポート\",\"devices\":\"デバイス\"},\"device\":{\"label\":\"デバイス\",\"thisDevice\":\"このデバイス\",\"thisNamed\":\"このデバイス（{{name}}）\",\"unreachableNamed\":\"{{name}}（接続できません）\",\"unknown\":\"不明なデバイス\",\"loadingSettings\":\"設定を読み込んでいます…\",\"loadFailed\":\"設定を読み込めませんでした: {{error}}\"},\"field\":{\"integer\":\"{{min}}〜{{max}} の整数を入力してください。\",\"lines\":\"1 行 {{length}} 文字以内で、{{lines}} 行まで入力できます。\"},\"save\":{\"unsaved_other\":\"未保存の変更 {{count}} 件\",\"invalid_other\":\"保存する前に {{count}} 件の項目を修正してください。\",\"unsavedMark\":\"未保存の変更あり\",\"alsoApply\":\"ほかのデバイスにも適用\",\"discard\":\"変更を破棄\",\"save\":\"保存\",\"saveMany_other\":\"{{count}} 台のデバイスに保存\",\"resultsTitle\":\"結果\",\"result\":{\"ok\":\"適用済み\",\"rejected\":\"拒否\",\"unreachable\":\"接続できません\"},\"switchTitle\":\"未保存の変更を破棄しますか？\",\"switchBody_other\":\"未保存の変更が {{count}} 件あります。{{name}} に切り替えると、これらの変更は破棄されます。\",\"keepEditing\":\"編集を続ける\",\"discardAndSwitch\":\"破棄して切り替える\"},\"settings\":{\"title\":\"設定\",\"search\":\"設定を検索\",\"searchPlaceholder\":\"設定を検索\",\"categories\":\"設定のカテゴリ\",\"allCategories\":\"すべての設定\",\"results_other\":\"{{count}} 件の設定が見つかりました\",\"noResults\":\"「{{query}}」に一致する設定はありません。\",\"category\":{\"notices\":\"チャットの通知\",\"appearance\":\"外観\",\"rule\":\"キャッシュ切れの判定基準\",\"dashboard\":\"ダッシュボードと履歴\"},\"changedCount_other\":\"{{count}} 件変更\",\"showChanged\":\"変更した設定を表示\",\"changedTitle\":\"変更した設定\",\"changedEmpty\":\"すべての設定が既定値です。変更した設定はここに表示されます。\",\"modified\":\"変更済み\",\"unsaved\":\"未保存\",\"default\":\"既定値: {{value}}\",\"reset\":\"{{label}}を既定値（{{value}}）に戻す\",\"thisBrowser\":\"このブラウザ\",\"unsupported\":\"{{name}} にはまだこの設定がありません。変更するには、そのデバイスの cache-notice を更新してください。\",\"blocked\":{\"enabled\":\"「通知を表示」をオンにすると変更できます。\",\"responseLines\":\"「応答ごとのチャット行」をオフ以外にすると変更できます。\"},\"file\":\"設定ファイル: {{path}}\",\"preview\":{\"title\":\"チャットのプレビュー\",\"note\":\"この設定での応答の例\",\"empty\":\"チャットには何も表示されません。\"},\"field\":{\"enabled\":{\"label\":\"通知を表示\",\"help\":\"チャットのすべてのキャッシュ通知をオン・オフします。\",\"keywords\":\"オン オフ 有効 無効 通知 チャット enable disable on off chat\"},\"responseLines\":{\"label\":\"応答ごとのチャット行\",\"help\":\"どの応答でチャットに行を出すかを選びます。\",\"keywords\":\"行 すべて キャッシュ切れ line every break all\",\"option\":{\"breaks\":\"キャッシュが切れたときだけ\",\"all\":\"すべての応答\",\"off\":\"オフ\"}},\"notifyOnToolResponses\":{\"label\":\"ツールを呼んだ応答\",\"help\":\"ツールの実行が終わった後に行を表示します。\",\"keywords\":\"ツール フック tool posttoolbatch hook\"},\"notifyOnFinalResponse\":{\"label\":\"ターン最後の応答\",\"help\":\"回答の直後に行を表示します。\",\"keywords\":\"最後 回答 フック final stop hook answer\"},\"turnSummary\":{\"label\":\"ターンのまとめ\",\"help\":\"ターン全体をまとめる 📊 行と、ツール呼び出し後の 📈 行です。\",\"keywords\":\"まとめ ターン 合計 summary turn total\",\"option\":{\"off\":\"オフ\",\"end\":\"ターンの終わりに\",\"every\":\"ツール呼び出しごとにも\"}},\"theme\":{\"label\":\"テーマ\",\"help\":\"このダッシュボードの配色です。\",\"keywords\":\"ダーク ライト 夜間 モード 色 dark light night mode color\",\"option\":{\"system\":\"システム\",\"light\":\"ライト\",\"dark\":\"ダーク\"}},\"language\":{\"label\":\"言語\",\"help\":\"ダッシュボード、チャット行、プッシュ通知の言語です。\",\"keywords\":\"言語 翻訳 language locale translation\"},\"format\":{\"label\":\"行の形式\",\"help\":\"簡潔は状態・ヒット率・書き込んだトークン・原因だけを表示します。\",\"keywords\":\"形式 簡潔 詳細 format compact detailed short\",\"option\":{\"detailed\":\"詳細\",\"compact\":\"簡潔\"}},\"breakBelowPercent\":{\"label\":\"再利用率のしきい値\",\"help\":\"再利用できるキャッシュのうち、この割合より少なくしか読み直さなかった応答をキャッシュ切れとみなします。\",\"keywords\":\"しきい値 割合 再利用 判定 threshold percent reuse rule\"},\"minReusableTokens\":{\"label\":\"最小の再利用可能トークン数\",\"help\":\"再利用できるキャッシュがこれより小さいときは判定しません。\",\"keywords\":\"最小 トークン 小さい プロンプト minimum tokens small prompt\"},\"minRewrittenTokens\":{\"label\":\"最小の再書き込みトークン数\",\"help\":\"応答がキャッシュに書き込んだ量がこれより少ないときは通知しません。\",\"keywords\":\"最小 書き込み トークン minimum written tokens\"},\"ignoreModels\":{\"label\":\"除外するモデル\",\"help\":\"1 行に 1 つずつ書きます。モデル ID にこの文字列が含まれると通知しません。\",\"keywords\":\"除外 無視 モデル スキップ ignore model skip exclude\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"履歴を保存\",\"help\":\"レポート用にキャッシュ切れを記録します。このデバイスは最新の 200 件を保存します。\",\"keywords\":\"履歴 記録 レポート ログ history record report log\"},\"autoStart\":{\"label\":\"ダッシュボードを自動で起動\",\"help\":\"Claude Code のセッションを開始するたびに、ダッシュボードサーバーを登録します。\",\"keywords\":\"サーバー 起動 サービス バックグラウンド server start launch service background\"}}},\"push\":{\"title\":\"プッシュ通知\",\"delivery\":\"送信\",\"message\":\"メッセージ\",\"needsTopic\":\"ntfy のトピックを設定するか、プッシュをオフにしてください。\",\"chipsHelp\":\"送信するチャット行の項目にチェックを入れ、順番を並べ替えてください。\",\"placeholders\":\"プレースホルダー: クリックして挿入\",\"moveUp\":\"{{name}}を上へ移動\",\"moveDown\":\"{{name}}を下へ移動\",\"field\":{\"pushNotification\":{\"label\":\"プッシュを送信\",\"help\":\"ntfy アプリで {{url}} を購読してください。\",\"helpNoTopic\":\"🔴 キャッシュ切れを ntfy でスマートフォンに送ります。先にトピックを設定してください。\",\"option\":{\"off\":\"オフ\",\"final\":\"最後の応答のみ\",\"all\":\"すべての応答\"}},\"ntfyServer\":{\"label\":\"ntfy サーバー\",\"help\":\"自分で運用しているサーバーがあれば、そのアドレスを入力してください。\"},\"ntfyTopic\":{\"label\":\"ntfy トピック\",\"help\":\"公開サーバーでは、トピック名を知っている人なら誰でも読めます。\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"本文\",\"help\":\"チャット行の項目を選ぶか、本文を自分で書きます。\",\"option\":{\"chips\":\"項目を選ぶ\",\"template\":\"テンプレート\"}},\"body\":{\"label\":\"本文テンプレート\",\"help\":\"プレースホルダーを使ってメッセージを書きます。\"},\"title\":{\"label\":\"タイトル\",\"help\":\"空のままにすると、そのデバイスの言語の既定のタイトルを使います。\"},\"tags\":{\"label\":\"タグ\",\"help\":\"カンマで区切った ntfy のタグです。ntfy は既知のタグを絵文字で表示します。\"},\"priority\":{\"label\":\"優先度\",\"help\":\"スマートフォンでの通知の強さです。\"}},\"priority\":{\"1\":\"最低\",\"2\":\"低\",\"3\":\"既定\",\"4\":\"高\",\"5\":\"緊急\"},\"chip\":{\"status\":\"状態\",\"hit\":\"ヒット率\",\"read\":\"読み込んだトークン\",\"write\":\"書き込んだトークン\",\"since\":\"前回からの時間\",\"model\":\"モデル\",\"cause\":\"原因\",\"project\":\"プロジェクト\",\"host\":\"デバイス\"},\"placeholder\":{\"status\":\"状態の絵文字\",\"statusText\":\"状態の文字\",\"hit\":\"ヒット率\",\"read\":\"キャッシュから読み込んだトークン\",\"write\":\"キャッシュに書き込んだトークン\",\"since\":\"前の応答からの時間\",\"model\":\"モデル\",\"cause\":\"原因\",\"project\":\"プロジェクトのフォルダ名\",\"host\":\"デバイス名\",\"line\":\"チャット行全体\"},\"error\":{\"required\":\"本文を書くか、「項目を選ぶ」に切り替えてください。\",\"length\":\"{{max}} 文字以内にしてください。\",\"placeholder\":\"{{name}} はプレースホルダーではありません。一覧から選んでください。\",\"noChips\":\"項目を 1 つ以上選んでください。\",\"server\":\"http:// または https:// のアドレスを入力してください。\",\"topic\":\"英数字・-・_ で 1〜64 文字にしてください。\",\"tags\":\"空白を含まない 64 文字以内のタグを 10 個まで指定できます。\"},\"token\":{\"label\":\"ntfy アクセストークン\",\"help\":\"サインインが必要なサーバー用です。このデバイスにだけ保存し、再表示はしません。\",\"peer\":\"{{name}} のダッシュボードでトークンを設定してください。トークンがデバイス間で送られることはありません。\",\"set\":\"設定済み\",\"notSet\":\"未設定\",\"save\":\"トークンを保存\",\"clear\":\"削除\",\"saved\":\"トークンを保存しました\",\"cleared\":\"トークンを削除しました\"},\"preview\":{\"title\":\"通知のプレビュー\",\"note\":\"{{language}}でのキャッシュ切れの例\",\"now\":\"今\",\"priority\":\"優先度 {{level}} · {{name}}\"},\"test\":{\"button\":\"テストプッシュを送信\",\"sent\":\"{{url}} にテストプッシュを送りました\",\"peer\":\"テストプッシュはこのデバイスからしか送れません。{{name}} でテストするには、そのダッシュボードを開いてください。\",\"unsaved\":\"先に変更を保存してください。テストには保存済みの設定を使います。\",\"noTopic\":\"先に ntfy のトピックを保存してください。\"}},\"report\":{\"title\":\"レポート\",\"window\":\"期間\",\"windowOption\":{\"6h\":\"6 時間\",\"24h\":\"24 時間\",\"7d\":\"7 日\"},\"windowLong\":{\"6h\":\"過去 6 時間\",\"24h\":\"過去 24 時間\",\"7d\":\"過去 7 日間\"},\"refresh\":\"再読み込み\",\"loading\":\"レポートを読み込んでいます…\",\"failed\":\"レポートを読み込めませんでした: {{error}}\",\"responses_other\":\"件の応答\",\"breaks_other\":\"件のキャッシュ切れ\",\"breakRate\":\"キャッシュ切れ率\",\"unreachable\":\"{{name}} に接続できませんでした: {{reason}}。このデバイスのキャッシュ切れは含まれていません。\",\"partial\":\"キャッシュ切れ {{total}} 件のうち {{shown}} 件を表示しています。各デバイスは最新の 200 件だけを保存し、履歴をオフにしたデバイスは保存しません。\",\"empty\":\"{{window}}にキャッシュ切れはありません。\",\"emptyRange\":\"この範囲にキャッシュ切れはありません。\",\"tokensWritten\":\"{{value}} トークン書き込み\",\"fromGateway\":\"ゲートウェイ\",\"gateway\":{\"off\":\"原因は会話記録だけで判断します。会話記録で説明できないキャッシュ切れは「原因不明」のままになります。\",\"unreachable\":\"ゲートウェイに接続できませんでした（{{reason}}）。原因は会話記録だけで判断します。\",\"error\":\"ゲートウェイが応答できませんでした（{{reason}}）。原因は会話記録だけで判断します。\"},\"chart\":{\"title\":\"キャッシュ切れの推移\",\"reset\":\"ズームをリセット\",\"label_other\":\"{{from}}〜{{to}} のキャッシュ切れ {{count}} 件を書き込みトークン数で示した散布図\",\"helpMouse\":\"チャート上を横にドラッグすると拡大します。空いている所をクリックしても拡大します。\",\"helpTouch\":\"横にドラッグすると拡大します。空いている所をタップしても拡大します。\"},\"causes\":{\"title\":\"原因\",\"cause\":\"原因\",\"count\":\"件数\",\"written\":\"書き込んだトークン\",\"fromGateway_other\":\"ゲートウェイが説明したもの {{count}} 件\"},\"list\":{\"title_other\":\"キャッシュ切れ {{count}} 件\",\"details\":\"詳細\",\"toggle\":\"{{time}} のキャッシュ切れの詳細を表示\",\"time\":\"日時\",\"cause\":\"原因\",\"written\":\"書き込み\",\"device\":\"デバイス\",\"change\":\"変わったもの\"},\"detail\":{\"device\":\"デバイス\",\"model\":\"モデル\",\"tokens\":\"トークン\",\"tokensValue\":\"読み込み {{read}} · 書き込み {{write}}\",\"hit\":\"ヒット率\",\"project\":\"プロジェクト\",\"cause\":\"原因\",\"sourceLocal\":\"会話記録から\",\"sourceGateway\":\"ゲートウェイから\",\"localCause\":\"会話記録での原因\",\"push\":\"プッシュ\",\"responseId\":\"応答 ID\",\"responseModel\":\"ゲートウェイのモデル\",\"cacheTtl\":\"キャッシュの有効期間\",\"accountChanged\":\"アカウント変更\"},\"cause\":{\"expired\":{\"label\":\"期限切れ\",\"description\":\"キャッシュの有効期間より長い時間が経ちました。\"},\"compaction\":{\"label\":\"圧縮\",\"description\":\"会話が圧縮されました。\"},\"tools\":{\"label\":\"ツール変更\",\"description\":\"Claude Code がツールを読み込んだり外したりしたため、プロンプトが書き直されました。\"},\"model\":{\"label\":\"モデル変更\",\"description\":\"前の応答は別のモデルを使っていました。\"},\"effort\":{\"label\":\"effort 変更\",\"description\":\"2 つの応答で effort のレベルが違いました。\"},\"account\":{\"label\":\"アカウント変更\",\"description\":\"ゲートウェイがリクエストを上流の別アカウントに送りました。\"},\"system\":{\"label\":\"システムプロンプト変更\",\"description\":\"システムプロンプトが前のリクエストと違いました。\"},\"edited\":{\"label\":\"会話の編集\",\"description\":\"以前のメッセージが前のリクエストと違いました。\"},\"first\":{\"label\":\"以前のキャッシュなし\",\"description\":\"このプロンプトをキャッシュした以前の応答がありませんでした。\"},\"unknown\":{\"label\":\"原因不明\",\"description\":\"会話記録にはキャッシュ切れの理由が見つかりませんでした。\"}}},\"devices\":{\"title\":\"デバイス\",\"pairing\":{\"title\":\"このデバイスとペアリング\",\"help\":\"ほかのデバイスからこのデバイスを管理するには、ここでコードを表示し、そのデバイスの「デバイス」画面で入力してください。\",\"hidden\":\"ほかのデバイスはまだこのデバイスに接続できません。Tailnet か LAN をオンにしてください。\",\"show\":\"ペアリングコードを表示\",\"showNew\":\"新しいコードを表示\",\"codeLabel\":\"ペアリングコード {{code}}\",\"expiresIn\":\"あと {{time}} で期限切れ\",\"expired\":\"このコードは期限切れです。\"},\"exposure\":{\"title\":\"ほかのデバイスからこのデバイスを見つけられるようにする\",\"on\":\"オン\",\"applying\":\"適用しています…\",\"active\":\"ほかのデバイスがこのデバイスに接続できます。\",\"activeAt\":\"接続先: {{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"tailnet 内のデバイスが tailscale serve を通じて HTTPS でこのデバイスに接続します。\"},\"lan\":{\"label\":\"LAN\",\"help\":\"ローカルネットワークでポート 47831 を開き、mDNS でこのデバイスを通知します。\",\"warning\":\"LAN の通信は暗号化されません。同じネットワークにいる人なら誰でも、デバイス間でやり取りする内容を読めます。Tailnet をおすすめします。\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"ローカルネットワーク\",\"available\":\"利用可能\",\"discoveredAt\":\"最終検索: {{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"アドレスなし\"},\"list\":{\"title\":\"デバイス\",\"discover\":\"検索\",\"discovering\":\"デバイスを探しています…\",\"failed\":\"デバイスを読み込めませんでした: {{error}}\",\"empty\":\"ほかのデバイスが見つかりません。もう一方のデバイスで Tailnet か LAN をオンにしてから、もう一度検索してください。\",\"name\":\"デバイス\",\"route\":\"アドレス\",\"version\":\"バージョン\",\"status\":\"状態\",\"lastSeen\":\"最終確認\",\"actions\":\"操作\",\"thisDevice\":\"このデバイス\",\"paired\":\"ペアリング済み\",\"running\":\"実行中\",\"reachable\":\"接続可能\",\"unreachable\":\"接続できません\",\"never\":\"なし\",\"pair\":\"ペアリング\",\"unpair\":\"ペアリング解除\"},\"pair\":{\"title\":\"{{name}} とペアリング\",\"help\":\"{{name}} に表示されている 6 桁のコードを入力してください。コードはそのデバイスの「デバイス」画面で表示するか、そのデバイスで /cache-notice:pair を実行して表示します。\",\"codeLabel\":\"ペアリングコード\",\"codeFormat\":\"6 桁のコードを入力してください。\",\"submit\":\"ペアリング\",\"done\":\"{{name}} とペアリングしました\"},\"unpair\":{\"title\":\"{{name}} とのペアリングを解除しますか？\",\"body\":\"両方のデバイスがペアリングを忘れます。{{name}} をもう一度管理するには、新しいコードが必要です。\",\"confirm\":\"はい、解除します\",\"done\":\"{{name}} とのペアリングを解除しました\",\"doneLocal\":\"このデバイスで {{name}} とのペアリングを解除しました。そのデバイスに接続できなかったため（{{reason}}）、そちらにはまだこのデバイスが残っています。\"}},\"status\":{\"title\":\"インストール状態\",\"plugin\":\"プラグイン {{version}}\",\"t3Missing\":\"T3 Code の設定が見つかりませんでした。\",\"failed\":\"インストール状態を読み取れませんでした: {{error}}\"}}"),
		cli: {
			"usage": "使い方: /cache-notice:dashboard [stop | status | url]、/cache-notice:pair、または /cache-notice:t3 install | uninstall | status",
			"unsupported": "ダッシュボードサーバーは macOS と Linux でのみ動作します。チャットの通知はこのシステムでも使えます。",
			"on": "オン",
			"off": "オフ",
			"dashboard": {
				"url": "ダッシュボード: {{url}}",
				"notAnswering": "ダッシュボードサーバーが {{seconds}} 秒以内に応答しませんでした。{{log}} を確認してください。",
				"openFailed": "ブラウザを開けませんでした。上のアドレスを自分で開いてください。",
				"stopped": "ダッシュボードサーバーを停止しました。次の Claude Code セッションの開始時に再び起動します。",
				"stoppedManual": "ダッシュボードサーバーを停止しました。自動起動がオフなので、停止したままです。",
				"noAddress": "ダッシュボードのアドレスはまだありません。/cache-notice:dashboard で起動してください。"
			},
			"status": {
				"autoStart": "自動起動: {{value}}",
				"service": "サービス: {{value}}",
				"server": "サーバー: {{value}}",
				"address": "アドレス: {{url}}",
				"registered": "登録済み",
				"notRegistered": "未登録",
				"running": "実行中（バージョン {{version}}、プロセス {{pid}}）",
				"runningOld": "古いプラグインのバージョンで実行中（プロセス {{pid}}）。次のセッションで再起動します",
				"stopped": "停止中"
			},
			"t3": {
				"notFound": "{{path}} に T3 Code の設定が見つかりませんでした。",
				"installed": "T3 Code は次のインスタンスで Claude を {{wrapper}} 経由で起動します: {{instances}}。",
				"unchanged": "ラッパーを使える T3 Code の Claude インスタンスは、すべてすでに {{wrapper}} を使っています。",
				"custom": "別のプログラムを使っているため変更しませんでした: {{instances}}。",
				"uninstalled": "次のインスタンスの Claude 実行ファイルのパスを元に戻しました: {{instances}}。",
				"nothing": "ラッパーを使っている T3 Code の Claude インスタンスはありません。",
				"wrapper": "ラッパー {{path}}: {{state}}",
				"present": "インストール済み",
				"absent": "未インストール",
				"instance": "T3 “{{name}}”",
				"instanceOff": "T3 “{{name}}”（オフ）"
			},
			"pair": {
				"code": "{{name}} のペアリングコード: {{code}}",
				"expires_other": "{{count}} 分以内にもう一方のデバイスの「デバイス」画面で入力してください。コードは一度だけ使えます。",
				"hidden": "ほかのデバイスはまだこのデバイスに接続できません。ダッシュボードの「デバイス」画面で Tailnet か LAN をオンにしてください。"
			}
		},
		fleet: {
			"error": {
				"since": "since: 2026-12-11T09:00:00Z のような ISO 8601 の時刻を指定してください",
				"notFound": "前回の検索でそのデバイスは見つかりませんでした。もう一度検索してから試してください。",
				"notPaired": "そのデバイスはこのデバイスとペアリングされていません。",
				"unreachable": "{{name}} に接続できません: {{reason}}",
				"peer": "{{name}} が要求を拒否しました: {{reason}}",
				"protocol": "{{name}} はプロトコル {{protocol}}、このデバイスは {{expected}} を使っています。両方のデバイスで cache-notice を更新してください。",
				"code": "code: もう一方のデバイスに表示された 6 桁のコードを入力してください",
				"targets": "targets: デバイス ID を一度ずつ並べてください。このデバイスは self です",
				"badAnswer": "{{name}} からこのバージョンでは解釈できない応答が返りました。"
			},
			"reason": {
				"timeout": "時間内に応答がありません",
				"noRoute": "既知のアドレスがありません"
			},
			"source": {
				"missing": "Tailscale がインストールされていません。",
				"stopped": "Tailscale が動作していません ({{detail}})。",
				"failed": "Tailscale の状態を読み取れませんでした: {{detail}}",
				"mdnsFailed": "ローカルネットワークの検索に失敗しました: {{detail}}"
			},
			"exposure": {
				"lanFailed": "ローカルネットワークのポートを開けませんでした: {{reason}}",
				"mdnsFailed": "ローカルネットワークにこのデバイスを通知できませんでした: {{reason}}",
				"tailscaleFailed": "tailscale serve に失敗しました: {{reason}}"
			}
		},
		peer: { "error": {
			"identity": "ペアリング要求にはデバイス ID とデバイス名が必要です。",
			"noCode": "そのデバイスに有効なペアリングコードがありません。そのデバイスで新しいコードを表示してください。",
			"wrongCode": "ペアリングコードが違います。残りの試行回数: {{left}}。",
			"locked": "間違いが多すぎたため、そのコードは使えなくなりました。そのデバイスで新しいコードを表示してください。",
			"unauthorized": "そのデバイスはこのペアリングを認識していません。2 台をもう一度ペアリングしてください。"
		} },
		zgap: {
			"error": {
				"url": "{{key}}: https のアドレスを指定してください（http は 127.0.0.1 と localhost のみ）。ユーザー名、クエリ、フラグメントは使えません",
				"connect": "{{url}} で ZGAP のサインインを開始できません: {{reason}}"
			},
			"reason": {
				"timeout": "ゲートウェイが {{seconds}} 秒以内に応答しませんでした",
				"network": "ゲートウェイに接続できません（{{detail}}）",
				"gateway": "ゲートウェイが HTTP {{status}}（{{error}}）を返しました",
				"migrating": "ゲートウェイがリクエスト履歴を移行中です。しばらくしてからもう一度お試しください。",
				"expired": "ZGAP のサインインが期限切れです。もう一度接続してください。",
				"codeExpired": "サインインコードが承認される前に期限切れになりました。もう一度接続してください。",
				"badAnswer": "ゲートウェイがこのバージョンでは解釈できない応答を返しました",
				"internal": "ZGAP の接続情報を読み取れません。切断してからもう一度接続してください。"
			}
		}
	},
	es: {
		language: { "name": "Español" },
		line: {
			"broke": "caché perdida: {{cause}}",
			"low": "pocos aciertos: {{cause}}",
			"responses_one": "{{count}} respuesta",
			"responses_other": "{{count}} respuestas"
		},
		cause: {
			"expired": "caducada {{gap}} > {{lifetime}}",
			"compaction": "conversación compactada",
			"tools": "herramientas {{names}}",
			"model": "modelo {{from}}→{{to}}",
			"effort": "effort {{from}}→{{to}}",
			"first": "sin caché previa",
			"unknown": "causa desconocida"
		},
		status: {
			"kept": "caché conservada",
			"low": "pocos aciertos",
			"broke": "caché perdida"
		},
		duration: {
			"d": "{{value}} d",
			"h": "{{value}} h",
			"m": "{{value}} min",
			"s": "{{value}} s",
			"pair": "{{first}} {{second}}"
		},
		push: {
			"defaultTitle": "Caché del prompt perdida · {project}",
			"testProject": "envío de prueba"
		},
		error: {
			"notObject": "Los ajustes deben ser un objeto",
			"unknownKeys": "Ajustes desconocidos: {{keys}}",
			"boolean": "{{key}}: debe ser true o false",
			"oneOf": "{{key}}: debe ser uno de {{allowed}}",
			"integerRange": "{{key}}: debe ser un número entero entre {{min}} y {{max}}",
			"httpUrl": "{{key}}: debe ser la dirección de un servidor http(s)",
			"ntfyTopic": "{{key}}: usa de 1 a 64 letras, dígitos, - o _",
			"ignoreModels": "{{key}}: hasta 50 entradas de 200 caracteres como máximo",
			"ntfyToken": "ntfyToken: debe ser un token sin espacios de hasta 200 caracteres",
			"bodyTooLarge": "El cuerpo de la solicitud es demasiado grande",
			"bodyNotJson": "El cuerpo de la solicitud no es JSON",
			"pushFailed": "Falló el envío a ntfy: {{reason}}",
			"text": "{{key}}: debe ser texto",
			"required": "{{key}}: no puede estar vacío",
			"textLength": "{{key}}: usa como máximo {{max}} caracteres",
			"unknownPlaceholder": "{{key}}: marcador desconocido {{name}}",
			"chips": "{{key}}: elige uno o más de {{allowed}}, cada uno una sola vez",
			"unknownChip": "{{key}}: elemento desconocido {{name}}",
			"tags": "{{key}}: hasta 10 etiquetas de 64 caracteres como máximo, sin espacios ni comas",
			"group": "{{key}}: debe ser un objeto",
			"ntfyTopicRequired": "Define un tema de ntfy antes de activar las notificaciones push"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"Panel de cache-notice\",\"boot\":{\"loading\":\"Cargando el panel…\",\"failed\":\"No se pudo cargar el panel: {{error}}\"},\"common\":{\"retry\":\"Reintentar\",\"cancel\":\"Cancelar\",\"close\":\"Cerrar\",\"dismiss\":\"Ocultar\",\"on\":\"Activado\",\"off\":\"Desactivado\",\"none\":\"Ninguno\",\"yes\":\"Sí\",\"no\":\"No\"},\"nav\":{\"label\":\"Menú principal\",\"open\":\"Abrir menú\",\"settings\":\"Ajustes\",\"push\":\"Notificaciones push\",\"report\":\"Informe\",\"devices\":\"Dispositivos\"},\"tab\":{\"settings\":\"Ajustes\",\"push\":\"Push\",\"report\":\"Informe\",\"devices\":\"Equipos\"},\"device\":{\"label\":\"Dispositivo\",\"thisDevice\":\"Este dispositivo\",\"thisNamed\":\"Este dispositivo ({{name}})\",\"unreachableNamed\":\"{{name}} (no accesible)\",\"unknown\":\"Dispositivo desconocido\",\"loadingSettings\":\"Cargando los ajustes…\",\"loadFailed\":\"No se pudieron cargar los ajustes: {{error}}\"},\"field\":{\"integer\":\"Introduce un número entero entre {{min}} y {{max}}.\",\"lines\":\"Usa hasta {{lines}} líneas de {{length}} caracteres como máximo.\"},\"save\":{\"unsaved_one\":\"{{count}} cambio sin guardar\",\"unsaved_other\":\"{{count}} cambios sin guardar\",\"invalid_one\":\"Corrige {{count}} campo antes de guardar.\",\"invalid_other\":\"Corrige {{count}} campos antes de guardar.\",\"unsavedMark\":\"Cambios sin guardar\",\"alsoApply\":\"Aplicar también a\",\"discard\":\"Descartar\",\"save\":\"Guardar\",\"saveMany_one\":\"Guardar en {{count}} dispositivo\",\"saveMany_other\":\"Guardar en {{count}} dispositivos\",\"resultsTitle\":\"Resultados\",\"result\":{\"ok\":\"Aplicado\",\"rejected\":\"Rechazado\",\"unreachable\":\"No accesible\"},\"switchTitle\":\"¿Descartar los cambios sin guardar?\",\"switchBody_one\":\"Tienes {{count}} cambio sin guardar. Si cambias a {{name}}, se descartará.\",\"switchBody_other\":\"Tienes {{count}} cambios sin guardar. Si cambias a {{name}}, se descartarán.\",\"keepEditing\":\"Seguir editando\",\"discardAndSwitch\":\"Descartar y cambiar\"},\"settings\":{\"title\":\"Ajustes\",\"search\":\"Buscar ajustes\",\"searchPlaceholder\":\"Buscar ajustes\",\"categories\":\"Categorías de ajustes\",\"allCategories\":\"Todos los ajustes\",\"results_one\":\"{{count}} ajuste encontrado\",\"results_other\":\"{{count}} ajustes encontrados\",\"noResults\":\"Ningún ajuste coincide con «{{query}}».\",\"category\":{\"notices\":\"Avisos en el chat\",\"appearance\":\"Apariencia\",\"rule\":\"Criterio de pérdida\",\"dashboard\":\"Panel e historial\"},\"changedCount_one\":\"{{count}} cambiado\",\"changedCount_other\":\"{{count}} cambiados\",\"showChanged\":\"Mostrar ajustes cambiados\",\"changedTitle\":\"Ajustes cambiados\",\"changedEmpty\":\"Todos los ajustes usan su valor predeterminado. Los ajustes que cambies aparecerán aquí.\",\"modified\":\"Modificado\",\"unsaved\":\"Sin guardar\",\"default\":\"Predeterminado: {{value}}\",\"reset\":\"Restablecer {{label}} al valor predeterminado ({{value}})\",\"thisBrowser\":\"Este navegador\",\"unsupported\":\"{{name}} todavía no tiene este ajuste. Actualiza cache-notice en ese dispositivo para cambiarlo.\",\"blocked\":{\"enabled\":\"Activa Mostrar avisos para cambiar esto.\",\"responseLines\":\"Elige en Línea de chat por respuesta una opción distinta de Desactivado para cambiar esto.\"},\"file\":\"Archivo de ajustes: {{path}}\",\"preview\":{\"title\":\"Vista previa del chat\",\"note\":\"Respuestas de ejemplo con estos ajustes\",\"empty\":\"No aparece nada en el chat.\"},\"field\":{\"enabled\":{\"label\":\"Mostrar avisos\",\"help\":\"Activa o desactiva todos los avisos de caché en el chat.\",\"keywords\":\"activar desactivar avisos chat enable disable on off\"},\"responseLines\":{\"label\":\"Línea de chat por respuesta\",\"help\":\"Qué respuestas reciben una línea en el chat.\",\"keywords\":\"línea todas pérdida line every break all\",\"option\":{\"breaks\":\"Solo cuando se pierde la caché\",\"all\":\"Todas las respuestas\",\"off\":\"Desactivado\"}},\"notifyOnToolResponses\":{\"label\":\"Respuestas que llaman a herramientas\",\"help\":\"Muestra la línea cuando terminan las herramientas.\",\"keywords\":\"herramientas tool posttoolbatch hook\"},\"notifyOnFinalResponse\":{\"label\":\"Última respuesta del turno\",\"help\":\"Muestra la línea justo después de la respuesta.\",\"keywords\":\"última respuesta final stop hook answer\"},\"turnSummary\":{\"label\":\"Resumen del turno\",\"help\":\"Una línea 📊 sobre todo el turno y líneas 📈 tras las llamadas a herramientas.\",\"keywords\":\"resumen turno total summary turn\",\"option\":{\"off\":\"Desactivado\",\"end\":\"Al final del turno\",\"every\":\"También tras cada llamada a herramientas\"}},\"theme\":{\"label\":\"Tema\",\"help\":\"Colores de este panel.\",\"keywords\":\"oscuro claro noche modo color dark light night mode\",\"option\":{\"system\":\"Sistema\",\"light\":\"Claro\",\"dark\":\"Oscuro\"}},\"language\":{\"label\":\"Idioma\",\"help\":\"Idioma del panel, de las líneas del chat y de las notificaciones push.\",\"keywords\":\"idioma traducción language locale translation\"},\"format\":{\"label\":\"Formato de línea\",\"help\":\"Compacto muestra solo el estado, la tasa de aciertos, los tokens escritos y la causa.\",\"keywords\":\"formato compacto detallado corto format compact detailed short\",\"option\":{\"detailed\":\"Detallado\",\"compact\":\"Compacto\"}},\"breakBelowPercent\":{\"label\":\"Umbral de reutilización\",\"help\":\"Una respuesta que vuelve a leer menos de este porcentaje de la caché reutilizable cuenta como caché perdida.\",\"keywords\":\"umbral porcentaje reutilización criterio threshold percent reuse rule\"},\"minReusableTokens\":{\"label\":\"Mínimo de tokens reutilizables\",\"help\":\"Una caché reutilizable más pequeña no se evalúa.\",\"keywords\":\"mínimo tokens prompt pequeño minimum small\"},\"minRewrittenTokens\":{\"label\":\"Mínimo de tokens reescritos\",\"help\":\"No hay aviso si la respuesta escribió en la caché menos de esta cantidad.\",\"keywords\":\"mínimo tokens escritos minimum written\"},\"ignoreModels\":{\"label\":\"Modelos ignorados\",\"help\":\"Uno por línea. No hay aviso cuando el ID del modelo contiene el texto.\",\"keywords\":\"ignorar modelo excluir omitir ignore model skip exclude\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"Guardar historial\",\"help\":\"Registra las pérdidas de caché para el informe. Este dispositivo guarda las 200 más recientes.\",\"keywords\":\"historial registro informe history record report log\"},\"autoStart\":{\"label\":\"Iniciar el panel automáticamente\",\"help\":\"Registra el servidor del panel al inicio de cada sesión de Claude Code.\",\"keywords\":\"servidor iniciar servicio segundo plano server start launch service background\"}}},\"push\":{\"title\":\"Notificaciones push\",\"delivery\":\"Envío\",\"message\":\"Mensaje\",\"needsTopic\":\"Define un tema de ntfy o desactiva las notificaciones push.\",\"chipsHelp\":\"Marca las partes de la línea del chat que quieres enviar y ordénalas.\",\"placeholders\":\"Marcadores: haz clic en uno para insertarlo\",\"moveUp\":\"Subir {{name}}\",\"moveDown\":\"Bajar {{name}}\",\"field\":{\"pushNotification\":{\"label\":\"Enviar push\",\"help\":\"Suscríbete a {{url}} en la app de ntfy.\",\"helpNoTopic\":\"Envía las pérdidas de caché 🔴 a tu teléfono a través de ntfy. Primero define un tema.\",\"option\":{\"off\":\"Desactivado\",\"final\":\"Solo la última respuesta\",\"all\":\"Todas las respuestas\"}},\"ntfyServer\":{\"label\":\"Servidor ntfy\",\"help\":\"Si tienes tu propio servidor, escribe su dirección.\"},\"ntfyTopic\":{\"label\":\"Tema de ntfy\",\"help\":\"En un servidor público, cualquiera que conozca el nombre del tema puede leerlo.\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"Cuerpo\",\"help\":\"Elige partes de la línea del chat o escribe tú mismo el cuerpo.\",\"option\":{\"chips\":\"Partes\",\"template\":\"Plantilla\"}},\"body\":{\"label\":\"Plantilla del cuerpo\",\"help\":\"Escribe el mensaje con marcadores.\"},\"title\":{\"label\":\"Título\",\"help\":\"Déjalo vacío para usar el título predeterminado en el idioma del dispositivo.\"},\"tags\":{\"label\":\"Etiquetas\",\"help\":\"Etiquetas de ntfy separadas por comas. ntfy muestra las etiquetas conocidas como emoji.\"},\"priority\":{\"label\":\"Prioridad\",\"help\":\"Con qué intensidad te avisa el teléfono.\"}},\"priority\":{\"1\":\"Mínima\",\"2\":\"Baja\",\"3\":\"Predeterminada\",\"4\":\"Alta\",\"5\":\"Urgente\"},\"chip\":{\"status\":\"Estado\",\"hit\":\"Tasa de aciertos\",\"read\":\"Tokens leídos\",\"write\":\"Tokens escritos\",\"since\":\"Tiempo desde la anterior\",\"model\":\"Modelo\",\"cause\":\"Causa\",\"project\":\"Proyecto\",\"host\":\"Dispositivo\"},\"placeholder\":{\"status\":\"Emoji de estado\",\"statusText\":\"Estado en palabras\",\"hit\":\"Tasa de aciertos\",\"read\":\"Tokens leídos de la caché\",\"write\":\"Tokens escritos en la caché\",\"since\":\"Tiempo desde la respuesta anterior\",\"model\":\"Modelo\",\"cause\":\"Causa\",\"project\":\"Nombre de la carpeta del proyecto\",\"host\":\"Nombre del dispositivo\",\"line\":\"La línea completa del chat\"},\"error\":{\"required\":\"Escribe un cuerpo o cambia a Partes.\",\"length\":\"Usa como máximo {{max}} caracteres.\",\"placeholder\":\"{{name}} no es un marcador. Elige uno de la lista.\",\"noChips\":\"Marca al menos una parte.\",\"server\":\"Introduce una dirección http:// o https://.\",\"topic\":\"Usa de 1 a 64 letras, dígitos, - o _.\",\"tags\":\"Usa hasta 10 etiquetas de 64 caracteres como máximo, sin espacios.\"},\"token\":{\"label\":\"Token de acceso de ntfy\",\"help\":\"Para servidores que piden iniciar sesión. Solo se guarda en este dispositivo y no vuelve a mostrarse.\",\"peer\":\"Configura el token en el propio panel de {{name}}. Los tokens nunca viajan entre dispositivos.\",\"set\":\"Configurado\",\"notSet\":\"Sin configurar\",\"save\":\"Guardar token\",\"clear\":\"Borrar\",\"saved\":\"Token guardado\",\"cleared\":\"Token borrado\"},\"preview\":{\"title\":\"Vista previa de la notificación\",\"note\":\"Pérdida de ejemplo ({{language}})\",\"now\":\"ahora\",\"priority\":\"Prioridad {{level}} · {{name}}\"},\"test\":{\"button\":\"Enviar un push de prueba\",\"sent\":\"Se envió un push de prueba a {{url}}\",\"peer\":\"Los push de prueba solo salen de este dispositivo. Abre el panel de {{name}} para probar allí.\",\"unsaved\":\"Guarda primero los cambios. La prueba usa los ajustes guardados.\",\"noTopic\":\"Guarda primero un tema de ntfy.\"}},\"report\":{\"title\":\"Informe\",\"window\":\"Periodo\",\"windowOption\":{\"6h\":\"6 h\",\"24h\":\"24 h\",\"7d\":\"7 d\"},\"windowLong\":{\"6h\":\"las últimas 6 horas\",\"24h\":\"las últimas 24 horas\",\"7d\":\"los últimos 7 días\"},\"refresh\":\"Actualizar\",\"loading\":\"Cargando el informe…\",\"failed\":\"No se pudo cargar el informe: {{error}}\",\"responses_one\":\"respuesta\",\"responses_other\":\"respuestas\",\"breaks_one\":\"pérdida\",\"breaks_other\":\"pérdidas\",\"breakRate\":\"tasa de pérdida\",\"unreachable\":\"No se pudo llegar a {{name}}: {{reason}}. Faltan sus pérdidas de caché.\",\"partial\":\"La lista muestra {{shown}} de {{total}} pérdidas. Cada dispositivo guarda sus 200 pérdidas más recientes, y un dispositivo con el historial desactivado no guarda ninguna.\",\"empty\":\"No hubo pérdidas de caché en {{window}}.\",\"emptyRange\":\"No hay pérdidas en este intervalo.\",\"tokensWritten\":\"{{value}} tokens escritos\",\"fromGateway\":\"Pasarela\",\"gateway\":{\"off\":\"Las causas solo se obtienen de las transcripciones. Las pérdidas que la transcripción no explica quedan como «causa desconocida».\",\"unreachable\":\"No se pudo llegar a la pasarela ({{reason}}). Las causas solo se obtienen de las transcripciones.\",\"error\":\"La pasarela no pudo responder ({{reason}}). Las causas solo se obtienen de las transcripciones.\"},\"chart\":{\"title\":\"Pérdidas a lo largo del tiempo\",\"reset\":\"Restablecer zoom\",\"label_one\":\"Gráfico de dispersión de {{count}} pérdida entre {{from}} y {{to}}, según los tokens escritos\",\"label_other\":\"Gráfico de dispersión de {{count}} pérdidas entre {{from}} y {{to}}, según los tokens escritos\",\"helpMouse\":\"Arrastra sobre el gráfico para ampliar. Haz clic en un espacio vacío para acercar.\",\"helpTouch\":\"Arrastra hacia los lados para ampliar. Toca un espacio vacío para acercar.\"},\"causes\":{\"title\":\"Causas\",\"cause\":\"Causa\",\"count\":\"Pérdidas\",\"written\":\"Tokens escritos\",\"fromGateway_one\":\"{{count}} explicada por la pasarela\",\"fromGateway_other\":\"{{count}} explicadas por la pasarela\"},\"list\":{\"title_one\":\"{{count}} pérdida\",\"title_other\":\"{{count}} pérdidas\",\"details\":\"Detalles\",\"toggle\":\"Mostrar detalles de la pérdida ({{time}})\",\"time\":\"Hora\",\"cause\":\"Causa\",\"written\":\"Escritos\",\"device\":\"Dispositivo\",\"change\":\"Qué cambió\"},\"detail\":{\"device\":\"Dispositivo\",\"model\":\"Modelo\",\"tokens\":\"Tokens\",\"tokensValue\":\"{{read}} leídos · {{write}} escritos\",\"hit\":\"Tasa de aciertos\",\"project\":\"Proyecto\",\"cause\":\"Causa\",\"sourceLocal\":\"según la transcripción\",\"sourceGateway\":\"según la pasarela\",\"localCause\":\"Causa según la transcripción\",\"push\":\"Push\",\"responseId\":\"ID de respuesta\",\"responseModel\":\"Modelo de la pasarela\",\"cacheTtl\":\"Duración de la caché\",\"accountChanged\":\"Cuenta cambiada\"},\"cause\":{\"expired\":{\"label\":\"Caducada\",\"description\":\"Pasó más tiempo que la duración de la caché.\"},\"compaction\":{\"label\":\"Compactada\",\"description\":\"La conversación se compactó.\"},\"tools\":{\"label\":\"Herramientas cambiadas\",\"description\":\"Claude Code cargó o quitó herramientas, lo que reescribe el prompt.\"},\"model\":{\"label\":\"Modelo cambiado\",\"description\":\"La respuesta anterior usó otro modelo.\"},\"effort\":{\"label\":\"Effort cambiado\",\"description\":\"Las dos respuestas usaron niveles de effort distintos.\"},\"account\":{\"label\":\"Cuenta cambiada\",\"description\":\"La pasarela envió la solicitud a otra cuenta del proveedor.\"},\"system\":{\"label\":\"Prompt de sistema cambiado\",\"description\":\"El prompt de sistema era distinto al de la solicitud anterior.\"},\"edited\":{\"label\":\"Conversación editada\",\"description\":\"Los mensajes anteriores eran distintos a los de la solicitud anterior.\"},\"first\":{\"label\":\"Sin caché previa\",\"description\":\"Ninguna respuesta anterior había guardado el prompt en caché.\"},\"unknown\":{\"label\":\"Causa desconocida\",\"description\":\"Nada en la transcripción explica la pérdida.\"}}},\"devices\":{\"title\":\"Dispositivos\",\"pairing\":{\"title\":\"Emparejar con este dispositivo\",\"help\":\"Para gestionar este dispositivo desde otro, muestra aquí un código y escríbelo en la pantalla Dispositivos del otro dispositivo.\",\"hidden\":\"Los otros dispositivos todavía no pueden llegar a este. Activa Tailnet o LAN.\",\"show\":\"Mostrar código de emparejamiento\",\"showNew\":\"Mostrar un código nuevo\",\"codeLabel\":\"Código de emparejamiento {{code}}\",\"expiresIn\":\"Caduca en {{time}}\",\"expired\":\"Este código caducó.\"},\"exposure\":{\"title\":\"Permitir que otros dispositivos encuentren este\",\"on\":\"Activado\",\"applying\":\"Aplicando…\",\"active\":\"Otros dispositivos pueden llegar a este.\",\"activeAt\":\"Accesible en {{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"Los dispositivos de tu tailnet llegan a este por HTTPS a través de tailscale serve.\"},\"lan\":{\"label\":\"LAN\",\"help\":\"Abre el puerto 47831 en la red local y anuncia este dispositivo con mDNS.\",\"warning\":\"El tráfico de la LAN no está cifrado. Cualquiera en la red puede leer lo que intercambian los dispositivos. Es preferible usar Tailnet.\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"Red local\",\"available\":\"Disponible\",\"discoveredAt\":\"Última búsqueda: {{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"Sin dirección\"},\"list\":{\"title\":\"Dispositivos\",\"discover\":\"Buscar\",\"discovering\":\"Buscando dispositivos…\",\"failed\":\"No se pudieron cargar los dispositivos: {{error}}\",\"empty\":\"No se encontraron otros dispositivos. Activa Tailnet o LAN en el otro dispositivo y vuelve a buscar.\",\"name\":\"Dispositivo\",\"route\":\"Dirección\",\"version\":\"Versión\",\"status\":\"Estado\",\"lastSeen\":\"Visto por última vez\",\"actions\":\"Acciones\",\"thisDevice\":\"Este dispositivo\",\"paired\":\"Emparejado\",\"running\":\"En marcha\",\"reachable\":\"Accesible\",\"unreachable\":\"No accesible\",\"never\":\"Nunca\",\"pair\":\"Emparejar\",\"unpair\":\"Desvincular\"},\"pair\":{\"title\":\"Emparejar con {{name}}\",\"help\":\"Escribe el código de 6 dígitos que muestra {{name}}. Muéstralo en la pantalla Dispositivos de ese dispositivo o ejecuta allí /cache-notice:pair.\",\"codeLabel\":\"Código de emparejamiento\",\"codeFormat\":\"Introduce los 6 dígitos del código.\",\"submit\":\"Emparejar\",\"done\":\"Emparejado con {{name}}\"},\"unpair\":{\"title\":\"¿Desvincular {{name}}?\",\"body\":\"Los dos dispositivos olvidan el emparejamiento. Para volver a gestionar {{name}}, necesitas un código nuevo.\",\"confirm\":\"Sí, desvincular\",\"done\":\"{{name}} desvinculado\",\"doneLocal\":\"{{name}} se desvinculó aquí. No se pudo llegar a él ({{reason}}), así que todavía muestra este dispositivo.\"}},\"status\":{\"title\":\"Estado de la instalación\",\"plugin\":\"Plugin {{version}}\",\"t3Missing\":\"No se encontraron los ajustes de T3 Code.\",\"failed\":\"No se pudo leer el estado de la instalación: {{error}}\"}}"),
		cli: {
			"usage": "Uso: /cache-notice:dashboard [stop | status | url], /cache-notice:pair, o /cache-notice:t3 install | uninstall | status",
			"unsupported": "El servidor del panel solo funciona en macOS y Linux. Los avisos en el chat siguen funcionando en este sistema.",
			"on": "activado",
			"off": "desactivado",
			"dashboard": {
				"url": "Panel: {{url}}",
				"notAnswering": "El servidor del panel no respondió en {{seconds}} segundos. Revisa {{log}}.",
				"openFailed": "No se pudo abrir el navegador. Abre tú mismo la dirección de arriba.",
				"stopped": "Se detuvo el servidor del panel. Volverá a iniciarse con la próxima sesión de Claude Code.",
				"stoppedManual": "Se detuvo el servidor del panel. El inicio automático está desactivado, así que seguirá detenido.",
				"noAddress": "El panel todavía no tiene dirección. Ejecuta /cache-notice:dashboard para iniciarlo."
			},
			"status": {
				"autoStart": "Inicio automático: {{value}}",
				"service": "Servicio: {{value}}",
				"server": "Servidor: {{value}}",
				"address": "Dirección: {{url}}",
				"registered": "registrado",
				"notRegistered": "sin registrar",
				"running": "en marcha (versión {{version}}, proceso {{pid}})",
				"runningOld": "en marcha con una versión anterior del plugin (proceso {{pid}}); se reinicia en la próxima sesión",
				"stopped": "detenido"
			},
			"t3": {
				"notFound": "No se encontraron los ajustes de T3 Code en {{path}}.",
				"installed": "T3 Code ahora inicia Claude a través de {{wrapper}} para: {{instances}}.",
				"unchanged": "Todas las instancias de Claude en T3 Code que pueden usar el wrapper ya usan {{wrapper}}.",
				"custom": "Sin cambios porque usan otro programa: {{instances}}.",
				"uninstalled": "Se restauró la ruta del ejecutable de Claude para: {{instances}}.",
				"nothing": "Ninguna instancia de Claude en T3 Code usa el wrapper.",
				"wrapper": "Wrapper {{path}}: {{state}}",
				"present": "instalado",
				"absent": "no instalado",
				"instance": "T3 “{{name}}”",
				"instanceOff": "T3 “{{name}}” (desactivado)"
			},
			"pair": {
				"code": "Código de emparejamiento de {{name}}: {{code}}",
				"expires_one": "Introdúcelo en la pantalla Dispositivos del otro dispositivo en {{count}} minuto. Solo sirve una vez.",
				"expires_other": "Introdúcelo en la pantalla Dispositivos del otro dispositivo en {{count}} minutos. Solo sirve una vez.",
				"hidden": "Los otros dispositivos todavía no pueden llegar a este. Activa Tailnet o LAN en la pantalla Dispositivos del panel."
			}
		},
		fleet: {
			"error": {
				"since": "since: usa una hora ISO 8601, por ejemplo 2026-12-11T09:00:00Z",
				"notFound": "Ese dispositivo no apareció en la última búsqueda. Busca de nuevo e inténtalo otra vez.",
				"notPaired": "Ese dispositivo no está emparejado con este.",
				"unreachable": "No se pudo llegar a {{name}}: {{reason}}",
				"peer": "{{name}} rechazó la solicitud: {{reason}}",
				"protocol": "{{name}} usa el protocolo {{protocol}} y este dispositivo usa el {{expected}}. Actualiza cache-notice en los dos dispositivos.",
				"code": "code: introduce el código de 6 dígitos que muestra el otro dispositivo",
				"targets": "targets: indica cada ID de dispositivo una sola vez, o self para este dispositivo",
				"badAnswer": "{{name}} envió una respuesta que esta versión no entiende."
			},
			"reason": {
				"timeout": "no respondió a tiempo",
				"noRoute": "no se conoce ninguna dirección"
			},
			"source": {
				"missing": "Tailscale no está instalado.",
				"stopped": "Tailscale no está en marcha ({{detail}}).",
				"failed": "No se pudo leer el estado de Tailscale: {{detail}}",
				"mdnsFailed": "Falló la búsqueda en la red local: {{detail}}"
			},
			"exposure": {
				"lanFailed": "No se pudo abrir el puerto de la red local: {{reason}}",
				"mdnsFailed": "No se pudo anunciar este dispositivo en la red local: {{reason}}",
				"tailscaleFailed": "tailscale serve falló: {{reason}}"
			}
		},
		peer: { "error": {
			"identity": "La solicitud de emparejamiento necesita un ID y un nombre de dispositivo.",
			"noCode": "Ese dispositivo no tiene un código de emparejamiento activo. Muestra uno nuevo en ese dispositivo.",
			"wrongCode": "Código de emparejamiento incorrecto. Intentos restantes: {{left}}.",
			"locked": "Demasiados códigos incorrectos, así que ese código ya no sirve. Muestra uno nuevo en ese dispositivo.",
			"unauthorized": "Ese dispositivo no reconoce este emparejamiento. Empareja los dos dispositivos de nuevo."
		} },
		zgap: {
			"error": {
				"url": "{{key}}: debe ser una dirección https (http solo para 127.0.0.1 o localhost), sin nombre de usuario, consulta ni fragmento",
				"connect": "No se pudo iniciar el inicio de sesión de ZGAP en {{url}}: {{reason}}"
			},
			"reason": {
				"timeout": "la pasarela no respondió en {{seconds}} s",
				"network": "no se pudo llegar a la pasarela ({{detail}})",
				"gateway": "la pasarela respondió HTTP {{status}} ({{error}})",
				"migrating": "la pasarela está trasladando su historial de solicitudes. Inténtalo más tarde.",
				"expired": "el inicio de sesión de ZGAP caducó. Vuelve a conectar.",
				"codeExpired": "el código de inicio de sesión caducó antes de ser aprobado. Vuelve a conectar.",
				"badAnswer": "la pasarela envió una respuesta que esta versión no entiende",
				"internal": "no se pudo leer la conexión de ZGAP. Desconecta y vuelve a conectar."
			}
		}
	},
	de: {
		language: { "name": "Deutsch" },
		line: {
			"broke": "Cache verloren: {{cause}}",
			"low": "wenig Treffer: {{cause}}",
			"responses_one": "{{count}} Antwort",
			"responses_other": "{{count}} Antworten"
		},
		cause: {
			"expired": "abgelaufen {{gap}} > {{lifetime}}",
			"compaction": "Unterhaltung komprimiert",
			"tools": "Tools {{names}}",
			"model": "Modell {{from}}→{{to}}",
			"effort": "Effort {{from}}→{{to}}",
			"first": "kein früherer Cache",
			"unknown": "Ursache unbekannt"
		},
		status: {
			"kept": "Cache gehalten",
			"low": "wenig Treffer",
			"broke": "Cache verloren"
		},
		duration: {
			"d": "{{value}} T.",
			"h": "{{value}} Std.",
			"m": "{{value}} Min.",
			"s": "{{value}} Sek.",
			"pair": "{{first}} {{second}}"
		},
		push: {
			"defaultTitle": "Prompt-Cache verloren · {project}",
			"testProject": "Testnachricht"
		},
		error: {
			"notObject": "Die Einstellungen müssen ein Objekt sein",
			"unknownKeys": "Unbekannte Einstellungen: {{keys}}",
			"boolean": "{{key}}: muss true oder false sein",
			"oneOf": "{{key}}: muss einer dieser Werte sein: {{allowed}}",
			"integerRange": "{{key}}: muss eine ganze Zahl von {{min}} bis {{max}} sein",
			"httpUrl": "{{key}}: muss eine http(s)-Serveradresse sein",
			"ntfyTopic": "{{key}}: 1 bis 64 Buchstaben, Ziffern, - oder _",
			"ignoreModels": "{{key}}: bis zu 50 Einträge mit je höchstens 200 Zeichen",
			"ntfyToken": "ntfyToken: muss ein Token ohne Leerzeichen mit höchstens 200 Zeichen sein",
			"bodyTooLarge": "Der Anfrageinhalt ist zu groß",
			"bodyNotJson": "Der Anfrageinhalt ist kein JSON",
			"pushFailed": "ntfy-Push fehlgeschlagen: {{reason}}",
			"text": "{{key}}: muss Text sein",
			"required": "{{key}}: darf nicht leer sein",
			"textLength": "{{key}}: höchstens {{max}} Zeichen",
			"unknownPlaceholder": "{{key}}: unbekannter Platzhalter {{name}}",
			"chips": "{{key}}: wähle mindestens einen dieser Einträge, jeden höchstens einmal: {{allowed}}",
			"unknownChip": "{{key}}: unbekannter Eintrag {{name}}",
			"tags": "{{key}}: bis zu 10 Tags mit je höchstens 64 Zeichen, ohne Leerzeichen oder Kommas",
			"group": "{{key}}: muss ein Objekt sein",
			"ntfyTopicRequired": "Lege ein ntfy-Thema fest, bevor du Push-Benachrichtigungen einschaltest"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"cache-notice-Dashboard\",\"boot\":{\"loading\":\"Dashboard wird geladen…\",\"failed\":\"Das Dashboard konnte nicht geladen werden: {{error}}\"},\"common\":{\"retry\":\"Erneut versuchen\",\"cancel\":\"Abbrechen\",\"close\":\"Schließen\",\"dismiss\":\"Ausblenden\",\"on\":\"An\",\"off\":\"Aus\",\"none\":\"Keine\",\"yes\":\"Ja\",\"no\":\"Nein\"},\"nav\":{\"label\":\"Hauptmenü\",\"open\":\"Menü öffnen\",\"settings\":\"Einstellungen\",\"push\":\"Push-Benachrichtigungen\",\"report\":\"Bericht\",\"devices\":\"Geräte\"},\"tab\":{\"settings\":\"Optionen\",\"push\":\"Push\",\"report\":\"Bericht\",\"devices\":\"Geräte\"},\"device\":{\"label\":\"Gerät\",\"thisDevice\":\"Dieses Gerät\",\"thisNamed\":\"Dieses Gerät ({{name}})\",\"unreachableNamed\":\"{{name}} (nicht erreichbar)\",\"unknown\":\"Unbekanntes Gerät\",\"loadingSettings\":\"Einstellungen werden geladen…\",\"loadFailed\":\"Die Einstellungen konnten nicht geladen werden: {{error}}\"},\"field\":{\"integer\":\"Gib eine ganze Zahl von {{min}} bis {{max}} ein.\",\"lines\":\"Verwende bis zu {{lines}} Zeilen mit je höchstens {{length}} Zeichen.\"},\"save\":{\"unsaved_one\":\"{{count}} ungespeicherte Änderung\",\"unsaved_other\":\"{{count}} ungespeicherte Änderungen\",\"invalid_one\":\"Korrigiere vor dem Speichern {{count}} Feld.\",\"invalid_other\":\"Korrigiere vor dem Speichern {{count}} Felder.\",\"unsavedMark\":\"Ungespeicherte Änderungen\",\"alsoApply\":\"Auch anwenden auf\",\"discard\":\"Verwerfen\",\"save\":\"Speichern\",\"saveMany_one\":\"Auf {{count}} Gerät speichern\",\"saveMany_other\":\"Auf {{count}} Geräten speichern\",\"resultsTitle\":\"Ergebnisse\",\"result\":{\"ok\":\"Übernommen\",\"rejected\":\"Abgelehnt\",\"unreachable\":\"Nicht erreichbar\"},\"switchTitle\":\"Ungespeicherte Änderungen verwerfen?\",\"switchBody_one\":\"Es gibt {{count}} ungespeicherte Änderung. Beim Wechsel zu {{name}} geht sie verloren.\",\"switchBody_other\":\"Es gibt {{count}} ungespeicherte Änderungen. Beim Wechsel zu {{name}} gehen sie verloren.\",\"keepEditing\":\"Weiter bearbeiten\",\"discardAndSwitch\":\"Verwerfen und wechseln\"},\"settings\":{\"title\":\"Einstellungen\",\"search\":\"Einstellungen durchsuchen\",\"searchPlaceholder\":\"Einstellungen durchsuchen\",\"categories\":\"Kategorien der Einstellungen\",\"allCategories\":\"Alle Einstellungen\",\"results_one\":\"{{count}} Einstellung gefunden\",\"results_other\":\"{{count}} Einstellungen gefunden\",\"noResults\":\"Keine Einstellung passt zu „{{query}}“.\",\"category\":{\"notices\":\"Hinweise im Chat\",\"appearance\":\"Darstellung\",\"rule\":\"Regel für verlorenen Cache\",\"dashboard\":\"Dashboard und Verlauf\"},\"changedCount_one\":\"{{count}} geändert\",\"changedCount_other\":\"{{count}} geändert\",\"showChanged\":\"Geänderte Einstellungen anzeigen\",\"changedTitle\":\"Geänderte Einstellungen\",\"changedEmpty\":\"Alle Einstellungen haben ihren Standardwert. Geänderte Einstellungen erscheinen hier.\",\"modified\":\"Geändert\",\"unsaved\":\"Nicht gespeichert\",\"default\":\"Standard: {{value}}\",\"reset\":\"{{label}} auf Standard ({{value}}) zurücksetzen\",\"thisBrowser\":\"Dieser Browser\",\"unsupported\":\"{{name}} hat diese Einstellung noch nicht. Aktualisiere cache-notice dort, um sie zu ändern.\",\"blocked\":{\"enabled\":\"Schalte „Hinweise anzeigen“ ein, um das zu ändern.\",\"responseLines\":\"Wähle bei „Chatzeile pro Antwort“ einen anderen Wert als „Aus“, um das zu ändern.\"},\"file\":\"Einstellungsdatei: {{path}}\",\"preview\":{\"title\":\"Chat-Vorschau\",\"note\":\"Beispielantworten mit diesen Einstellungen\",\"empty\":\"Im Chat erscheint nichts.\"},\"field\":{\"enabled\":{\"label\":\"Hinweise anzeigen\",\"help\":\"Schaltet alle Cache-Hinweise im Chat ein oder aus.\",\"keywords\":\"einschalten ausschalten an aus Hinweise Chat enable disable on off\"},\"responseLines\":{\"label\":\"Chatzeile pro Antwort\",\"help\":\"Legt fest, welche Antworten eine Zeile im Chat bekommen.\",\"keywords\":\"Zeile alle verloren line every break all\",\"option\":{\"breaks\":\"Nur wenn der Cache verloren ging\",\"all\":\"Alle Antworten\",\"off\":\"Aus\"}},\"notifyOnToolResponses\":{\"label\":\"Antworten mit Werkzeugaufrufen\",\"help\":\"Die Zeile erscheint, nachdem die Werkzeuge fertig sind.\",\"keywords\":\"Werkzeug tool posttoolbatch hook\"},\"notifyOnFinalResponse\":{\"label\":\"Letzte Antwort des Durchgangs\",\"help\":\"Die Zeile erscheint direkt nach der Antwort.\",\"keywords\":\"letzte Antwort final stop hook answer\"},\"turnSummary\":{\"label\":\"Zusammenfassung des Durchgangs\",\"help\":\"Eine 📊-Zeile über den ganzen Durchgang und 📈-Zeilen nach Werkzeugaufrufen.\",\"keywords\":\"Zusammenfassung Durchgang Summe summary turn total\",\"option\":{\"off\":\"Aus\",\"end\":\"Am Ende des Durchgangs\",\"every\":\"Auch nach jedem Werkzeugaufruf\"}},\"theme\":{\"label\":\"Design\",\"help\":\"Farben dieses Dashboards.\",\"keywords\":\"dunkel hell Nacht Modus Farbe dark light night mode color theme\",\"option\":{\"system\":\"System\",\"light\":\"Hell\",\"dark\":\"Dunkel\"}},\"language\":{\"label\":\"Sprache\",\"help\":\"Sprache des Dashboards, der Chatzeilen und der Push-Benachrichtigungen.\",\"keywords\":\"Sprache Übersetzung language locale translation\"},\"format\":{\"label\":\"Zeilenformat\",\"help\":\"Kompakt zeigt nur Status, Trefferquote, geschriebene Tokens und Ursache.\",\"keywords\":\"Format kompakt ausführlich kurz compact detailed short\",\"option\":{\"detailed\":\"Ausführlich\",\"compact\":\"Kompakt\"}},\"breakBelowPercent\":{\"label\":\"Schwelle für Wiederverwendung\",\"help\":\"Liest eine Antwort weniger als diesen Anteil des wiederverwendbaren Caches erneut, gilt der Cache als verloren.\",\"keywords\":\"Schwelle Prozent Wiederverwendung Regel threshold percent reuse rule\"},\"minReusableTokens\":{\"label\":\"Mindestens wiederverwendbare Tokens\",\"help\":\"Ein kleinerer wiederverwendbarer Cache wird nicht bewertet.\",\"keywords\":\"Minimum Tokens klein Prompt minimum small\"},\"minRewrittenTokens\":{\"label\":\"Mindestens neu geschriebene Tokens\",\"help\":\"Kein Hinweis, wenn die Antwort weniger als diese Menge in den Cache geschrieben hat.\",\"keywords\":\"Minimum geschrieben Tokens minimum written\"},\"ignoreModels\":{\"label\":\"Ignorierte Modelle\",\"help\":\"Eines pro Zeile. Kein Hinweis, wenn die Modell-ID diesen Text enthält.\",\"keywords\":\"ignorieren Modell ausschließen überspringen ignore model skip exclude\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"Verlauf speichern\",\"help\":\"Zeichnet verlorene Caches für den Bericht auf. Dieses Gerät behält die letzten 200.\",\"keywords\":\"Verlauf Aufzeichnung Bericht Protokoll history record report log\"},\"autoStart\":{\"label\":\"Dashboard automatisch starten\",\"help\":\"Registriert den Dashboard-Server beim Start jeder Sitzung von Claude Code.\",\"keywords\":\"Server starten Dienst Hintergrund server start launch service background\"}}},\"push\":{\"title\":\"Push-Benachrichtigungen\",\"delivery\":\"Zustellung\",\"message\":\"Nachricht\",\"needsTopic\":\"Lege ein ntfy-Thema fest oder schalte Push aus.\",\"chipsHelp\":\"Kreuze die Teile der Chatzeile an, die gesendet werden sollen, und bring sie in die gewünschte Reihenfolge.\",\"placeholders\":\"Platzhalter: zum Einfügen anklicken\",\"moveUp\":\"{{name}} nach oben verschieben\",\"moveDown\":\"{{name}} nach unten verschieben\",\"field\":{\"pushNotification\":{\"label\":\"Push senden\",\"help\":\"Abonniere {{url}} in der ntfy-App.\",\"helpNoTopic\":\"Schickt 🔴 verlorene Caches über ntfy an dein Handy. Lege zuerst ein Thema fest.\",\"option\":{\"off\":\"Aus\",\"final\":\"Nur letzte Antwort\",\"all\":\"Alle Antworten\"}},\"ntfyServer\":{\"label\":\"ntfy-Server\",\"help\":\"Wenn du einen eigenen Server betreibst, gib seine Adresse ein.\"},\"ntfyTopic\":{\"label\":\"ntfy-Thema\",\"help\":\"Auf einem öffentlichen Server kann jeder mitlesen, der den Namen des Themas kennt.\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"Nachrichtentext\",\"help\":\"Wähle Teile der Chatzeile aus oder schreib den Text selbst.\",\"option\":{\"chips\":\"Teile\",\"template\":\"Vorlage\"}},\"body\":{\"label\":\"Textvorlage\",\"help\":\"Schreib die Nachricht mit Platzhaltern.\"},\"title\":{\"label\":\"Titel\",\"help\":\"Lass das Feld leer, um den Standardtitel in der Sprache des Geräts zu verwenden.\"},\"tags\":{\"label\":\"Tags\",\"help\":\"ntfy-Tags, durch Kommas getrennt. ntfy zeigt bekannte Tags als Emoji.\"},\"priority\":{\"label\":\"Priorität\",\"help\":\"Wie deutlich das Handy benachrichtigt.\"}},\"priority\":{\"1\":\"Minimal\",\"2\":\"Niedrig\",\"3\":\"Standard\",\"4\":\"Hoch\",\"5\":\"Dringend\"},\"chip\":{\"status\":\"Status\",\"hit\":\"Trefferquote\",\"read\":\"Gelesene Tokens\",\"write\":\"Geschriebene Tokens\",\"since\":\"Zeit seit letzter Antwort\",\"model\":\"Modell\",\"cause\":\"Ursache\",\"project\":\"Projekt\",\"host\":\"Gerät\"},\"placeholder\":{\"status\":\"Status-Emoji\",\"statusText\":\"Status als Text\",\"hit\":\"Trefferquote\",\"read\":\"Aus dem Cache gelesene Tokens\",\"write\":\"In den Cache geschriebene Tokens\",\"since\":\"Zeit seit der vorherigen Antwort\",\"model\":\"Modell\",\"cause\":\"Ursache\",\"project\":\"Name des Projektordners\",\"host\":\"Gerätename\",\"line\":\"Die ganze Chatzeile\"},\"error\":{\"required\":\"Schreib einen Text oder wechsle zu „Teile“.\",\"length\":\"Verwende höchstens {{max}} Zeichen.\",\"placeholder\":\"{{name}} ist kein Platzhalter. Wähle einen aus der Liste.\",\"noChips\":\"Kreuze mindestens einen Teil an.\",\"server\":\"Gib eine http://- oder https://-Adresse ein.\",\"topic\":\"Verwende 1 bis 64 Buchstaben, Ziffern, - oder _.\",\"tags\":\"Verwende bis zu 10 Tags mit je höchstens 64 Zeichen, ohne Leerzeichen.\"},\"token\":{\"label\":\"ntfy-Zugriffstoken\",\"help\":\"Für Server, die eine Anmeldung verlangen. Es wird nur auf diesem Gerät gespeichert und nie wieder angezeigt.\",\"peer\":\"Lege das Token im eigenen Dashboard von {{name}} fest. Tokens werden nie zwischen Geräten übertragen.\",\"set\":\"Gesetzt\",\"notSet\":\"Nicht gesetzt\",\"save\":\"Token speichern\",\"clear\":\"Löschen\",\"saved\":\"Token gespeichert\",\"cleared\":\"Token gelöscht\"},\"preview\":{\"title\":\"Vorschau der Benachrichtigung\",\"note\":\"Beispiel für verlorenen Cache ({{language}})\",\"now\":\"jetzt\",\"priority\":\"Priorität {{level}} · {{name}}\"},\"test\":{\"button\":\"Test-Push senden\",\"sent\":\"Test-Push an {{url}} gesendet\",\"peer\":\"Test-Pushes gehen nur von diesem Gerät aus. Öffne das Dashboard von {{name}}, um dort zu testen.\",\"unsaved\":\"Speichere zuerst deine Änderungen. Der Test verwendet die gespeicherten Einstellungen.\",\"noTopic\":\"Speichere zuerst ein ntfy-Thema.\"}},\"report\":{\"title\":\"Bericht\",\"window\":\"Zeitraum\",\"windowOption\":{\"6h\":\"6 Std.\",\"24h\":\"24 Std.\",\"7d\":\"7 Tage\"},\"windowLong\":{\"6h\":\"letzten 6 Stunden\",\"24h\":\"letzten 24 Stunden\",\"7d\":\"letzten 7 Tagen\"},\"refresh\":\"Aktualisieren\",\"loading\":\"Bericht wird geladen…\",\"failed\":\"Der Bericht konnte nicht geladen werden: {{error}}\",\"responses_one\":\"Antwort\",\"responses_other\":\"Antworten\",\"breaks_one\":\"verlorener Cache\",\"breaks_other\":\"verlorene Caches\",\"breakRate\":\"Verlustquote\",\"unreachable\":\"{{name}} ist nicht erreichbar: {{reason}}. Die verlorenen Caches dieses Geräts fehlen.\",\"partial\":\"Die Liste zeigt {{shown}} von {{total}} verlorenen Caches. Jedes Gerät behält seine letzten 200, und ein Gerät mit ausgeschaltetem Verlauf behält keine.\",\"empty\":\"Keine verlorenen Caches in den {{window}}.\",\"emptyRange\":\"In diesem Bereich gibt es keine verlorenen Caches.\",\"tokensWritten\":\"{{value}} Tokens geschrieben\",\"fromGateway\":\"Gateway\",\"gateway\":{\"off\":\"Ursachen stammen nur aus den Transkripten. Verluste, die das Transkript nicht erklärt, bleiben „Ursache unbekannt“.\",\"unreachable\":\"Das Gateway war nicht erreichbar ({{reason}}). Ursachen stammen nur aus den Transkripten.\",\"error\":\"Das Gateway konnte nicht antworten ({{reason}}). Ursachen stammen nur aus den Transkripten.\"},\"chart\":{\"title\":\"Verlorene Caches im Zeitverlauf\",\"reset\":\"Zoom zurücksetzen\",\"label_one\":\"Streudiagramm mit {{count}} verlorenem Cache von {{from}} bis {{to}}, nach geschriebenen Tokens\",\"label_other\":\"Streudiagramm mit {{count}} verlorenen Caches von {{from}} bis {{to}}, nach geschriebenen Tokens\",\"helpMouse\":\"Zieh über das Diagramm, um zu zoomen. Klicke auf eine leere Stelle, um hineinzuzoomen.\",\"helpTouch\":\"Zieh seitlich, um zu zoomen. Tippe auf eine leere Stelle, um hineinzuzoomen.\"},\"causes\":{\"title\":\"Ursachen\",\"cause\":\"Ursache\",\"count\":\"Verluste\",\"written\":\"Geschriebene Tokens\",\"fromGateway_one\":\"{{count}} vom Gateway erklärt\",\"fromGateway_other\":\"{{count}} vom Gateway erklärt\"},\"list\":{\"title_one\":\"{{count}} verlorener Cache\",\"title_other\":\"{{count}} verlorene Caches\",\"details\":\"Details\",\"toggle\":\"Details zum verlorenen Cache ({{time}}) anzeigen\",\"time\":\"Zeit\",\"cause\":\"Ursache\",\"written\":\"Geschrieben\",\"device\":\"Gerät\",\"change\":\"Was sich geändert hat\"},\"detail\":{\"device\":\"Gerät\",\"model\":\"Modell\",\"tokens\":\"Tokens\",\"tokensValue\":\"{{read}} gelesen · {{write}} geschrieben\",\"hit\":\"Trefferquote\",\"project\":\"Projekt\",\"cause\":\"Ursache\",\"sourceLocal\":\"aus dem Transkript\",\"sourceGateway\":\"vom Gateway\",\"localCause\":\"Ursache laut Transkript\",\"push\":\"Push\",\"responseId\":\"Antwort-ID\",\"responseModel\":\"Gateway-Modell\",\"cacheTtl\":\"Cache-Lebensdauer\",\"accountChanged\":\"Konto gewechselt\"},\"cause\":{\"expired\":{\"label\":\"Abgelaufen\",\"description\":\"Es verging mehr Zeit als die Lebensdauer des Caches.\"},\"compaction\":{\"label\":\"Komprimiert\",\"description\":\"Die Unterhaltung wurde komprimiert.\"},\"tools\":{\"label\":\"Tools geändert\",\"description\":\"Claude Code hat Tools geladen oder entfernt. Dadurch wird der Prompt neu geschrieben.\"},\"model\":{\"label\":\"Modell gewechselt\",\"description\":\"Die vorherige Antwort nutzte ein anderes Modell.\"},\"effort\":{\"label\":\"Effort geändert\",\"description\":\"Die beiden Antworten nutzten unterschiedliche Effort-Stufen.\"},\"account\":{\"label\":\"Konto gewechselt\",\"description\":\"Das Gateway hat die Anfrage an ein anderes Upstream-Konto geschickt.\"},\"system\":{\"label\":\"System-Prompt geändert\",\"description\":\"Der System-Prompt unterschied sich von dem der vorherigen Anfrage.\"},\"edited\":{\"label\":\"Unterhaltung bearbeitet\",\"description\":\"Frühere Nachrichten unterschieden sich von denen der vorherigen Anfrage.\"},\"first\":{\"label\":\"Kein früherer Cache\",\"description\":\"Keine vorherige Antwort hatte den Prompt im Cache gespeichert.\"},\"unknown\":{\"label\":\"Ursache unbekannt\",\"description\":\"Nichts im Transkript erklärt den Verlust.\"}}},\"devices\":{\"title\":\"Geräte\",\"pairing\":{\"title\":\"Mit diesem Gerät koppeln\",\"help\":\"Um dieses Gerät von einem anderen aus zu verwalten, zeig hier einen Code an und gib ihn auf dem Bildschirm „Geräte“ des anderen Geräts ein.\",\"hidden\":\"Andere Geräte können dieses Gerät noch nicht erreichen. Schalte Tailnet oder LAN ein.\",\"show\":\"Kopplungscode anzeigen\",\"showNew\":\"Neuen Code anzeigen\",\"codeLabel\":\"Kopplungscode {{code}}\",\"expiresIn\":\"Läuft in {{time}} ab\",\"expired\":\"Dieser Code ist abgelaufen.\"},\"exposure\":{\"title\":\"Anderen Geräten erlauben, dieses Gerät zu finden\",\"on\":\"An\",\"applying\":\"Wird angewendet…\",\"active\":\"Andere Geräte können dieses Gerät erreichen.\",\"activeAt\":\"Erreichbar unter {{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"Geräte in deinem tailnet erreichen dieses Gerät per HTTPS über tailscale serve.\"},\"lan\":{\"label\":\"LAN\",\"help\":\"Öffnet Port 47831 im lokalen Netz und kündigt dieses Gerät per mDNS an.\",\"warning\":\"LAN-Verkehr ist nicht verschlüsselt. Jeder im Netz kann mitlesen, was die Geräte austauschen. Verwende lieber Tailnet.\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"Lokales Netz\",\"available\":\"Verfügbar\",\"discoveredAt\":\"Zuletzt gesucht: {{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"Keine Adresse\"},\"list\":{\"title\":\"Geräte\",\"discover\":\"Suchen\",\"discovering\":\"Geräte werden gesucht…\",\"failed\":\"Die Geräte konnten nicht geladen werden: {{error}}\",\"empty\":\"Keine anderen Geräte gefunden. Schalte auf dem anderen Gerät Tailnet oder LAN ein und suche dann erneut.\",\"name\":\"Gerät\",\"route\":\"Adresse\",\"version\":\"Version\",\"status\":\"Status\",\"lastSeen\":\"Zuletzt gesehen\",\"actions\":\"Aktionen\",\"thisDevice\":\"Dieses Gerät\",\"paired\":\"Gekoppelt\",\"running\":\"Läuft\",\"reachable\":\"Erreichbar\",\"unreachable\":\"Nicht erreichbar\",\"never\":\"Nie\",\"pair\":\"Koppeln\",\"unpair\":\"Entkoppeln\"},\"pair\":{\"title\":\"Mit {{name}} koppeln\",\"help\":\"Gib den 6-stelligen Code ein, der auf {{name}} angezeigt wird. Zeig ihn dort auf dem Bildschirm „Geräte“ an oder führe dort /cache-notice:pair aus.\",\"codeLabel\":\"Kopplungscode\",\"codeFormat\":\"Gib die 6 Ziffern des Codes ein.\",\"submit\":\"Koppeln\",\"done\":\"Mit {{name}} gekoppelt\"},\"unpair\":{\"title\":\"{{name}} entkoppeln?\",\"body\":\"Beide Geräte vergessen die Kopplung. Um {{name}} wieder zu verwalten, brauchst du einen neuen Code.\",\"confirm\":\"Ja, entkoppeln\",\"done\":\"{{name}} entkoppelt\",\"doneLocal\":\"{{name}} wurde hier entkoppelt. Das Gerät war nicht erreichbar ({{reason}}), daher führt es dieses Gerät weiterhin auf.\"}},\"status\":{\"title\":\"Installationsstatus\",\"plugin\":\"Plugin {{version}}\",\"t3Missing\":\"Die Einstellungen von T3 Code wurden nicht gefunden.\",\"failed\":\"Installationsstatus konnte nicht gelesen werden: {{error}}\"}}"),
		cli: {
			"usage": "Aufruf: /cache-notice:dashboard [stop | status | url], /cache-notice:pair oder /cache-notice:t3 install | uninstall | status",
			"unsupported": "Der Dashboard-Server läuft nur unter macOS und Linux. Die Hinweise im Chat funktionieren auf diesem System trotzdem.",
			"on": "an",
			"off": "aus",
			"dashboard": {
				"url": "Dashboard: {{url}}",
				"notAnswering": "Der Dashboard-Server hat nicht innerhalb von {{seconds}} Sekunden geantwortet. Siehe {{log}}.",
				"openFailed": "Der Browser ließ sich nicht öffnen. Öffne die Adresse oben selbst.",
				"stopped": "Der Dashboard-Server wurde gestoppt. Er startet mit der nächsten Claude-Code-Sitzung wieder.",
				"stoppedManual": "Der Dashboard-Server wurde gestoppt. Der automatische Start ist aus, also bleibt er gestoppt.",
				"noAddress": "Das Dashboard hat noch keine Adresse. Starte es mit /cache-notice:dashboard."
			},
			"status": {
				"autoStart": "Automatischer Start: {{value}}",
				"service": "Dienst: {{value}}",
				"server": "Server: {{value}}",
				"address": "Adresse: {{url}}",
				"registered": "registriert",
				"notRegistered": "nicht registriert",
				"running": "läuft (Version {{version}}, Prozess {{pid}})",
				"runningOld": "läuft mit einer älteren Plugin-Version (Prozess {{pid}}); startet in der nächsten Sitzung neu",
				"stopped": "läuft nicht"
			},
			"t3": {
				"notFound": "Die Einstellungen von T3 Code wurden unter {{path}} nicht gefunden.",
				"installed": "T3 Code startet Claude jetzt über {{wrapper}} für: {{instances}}.",
				"unchanged": "Alle Claude-Instanzen in T3 Code, die den Wrapper nutzen können, verwenden bereits {{wrapper}}.",
				"custom": "Unverändert, weil sie ein anderes Programm verwenden: {{instances}}.",
				"uninstalled": "Der Pfad zur Claude-Programmdatei wurde wiederhergestellt für: {{instances}}.",
				"nothing": "Keine Claude-Instanz in T3 Code verwendet den Wrapper.",
				"wrapper": "Wrapper {{path}}: {{state}}",
				"present": "installiert",
				"absent": "nicht installiert",
				"instance": "T3 „{{name}}“",
				"instanceOff": "T3 „{{name}}“ (aus)"
			},
			"pair": {
				"code": "Kopplungscode für {{name}}: {{code}}",
				"expires_one": "Gib ihn innerhalb von {{count}} Minute auf dem Bildschirm „Geräte“ des anderen Geräts ein. Er gilt nur einmal.",
				"expires_other": "Gib ihn innerhalb von {{count}} Minuten auf dem Bildschirm „Geräte“ des anderen Geräts ein. Er gilt nur einmal.",
				"hidden": "Andere Geräte können dieses Gerät noch nicht erreichen. Schalte im Dashboard unter „Geräte“ Tailnet oder LAN ein."
			}
		},
		fleet: {
			"error": {
				"since": "since: gib eine ISO-8601-Zeit an, etwa 2026-12-11T09:00:00Z",
				"notFound": "Dieses Gerät war bei der letzten Suche nicht dabei. Suche erneut und versuche es noch einmal.",
				"notPaired": "Dieses Gerät ist nicht mit diesem Gerät gekoppelt.",
				"unreachable": "{{name}} ist nicht erreichbar: {{reason}}",
				"peer": "{{name}} hat die Anfrage abgelehnt: {{reason}}",
				"protocol": "{{name}} verwendet Protokoll {{protocol}}, dieses Gerät Protokoll {{expected}}. Aktualisiere cache-notice auf beiden Geräten.",
				"code": "code: gib den 6-stelligen Code ein, den das andere Gerät zeigt",
				"targets": "targets: nenne jede Geräte-ID einmal, oder self für dieses Gerät",
				"badAnswer": "{{name}} hat eine Antwort geschickt, die diese Version nicht versteht."
			},
			"reason": {
				"timeout": "keine Antwort rechtzeitig",
				"noRoute": "keine Adresse bekannt"
			},
			"source": {
				"missing": "Tailscale ist nicht installiert.",
				"stopped": "Tailscale läuft nicht ({{detail}}).",
				"failed": "Der Tailscale-Status konnte nicht gelesen werden: {{detail}}",
				"mdnsFailed": "Die Suche im lokalen Netz ist fehlgeschlagen: {{detail}}"
			},
			"exposure": {
				"lanFailed": "Der Port im lokalen Netz konnte nicht geöffnet werden: {{reason}}",
				"mdnsFailed": "Dieses Gerät konnte im lokalen Netz nicht angekündigt werden: {{reason}}",
				"tailscaleFailed": "tailscale serve ist fehlgeschlagen: {{reason}}"
			}
		},
		peer: { "error": {
			"identity": "Die Kopplungsanfrage braucht eine Geräte-ID und einen Gerätenamen.",
			"noCode": "Dieses Gerät hat keinen gültigen Kopplungscode. Zeige dort einen neuen an.",
			"wrongCode": "Falscher Kopplungscode. Verbleibende Versuche: {{left}}.",
			"locked": "Zu viele falsche Codes, deshalb gilt dieser Code nicht mehr. Zeige auf dem Gerät einen neuen an.",
			"unauthorized": "Dieses Gerät kennt diese Kopplung nicht. Kopple die beiden Geräte erneut."
		} },
		zgap: {
			"error": {
				"url": "{{key}}: muss eine https-Adresse sein (http nur für 127.0.0.1 oder localhost), ohne Benutzernamen, Query oder Fragment",
				"connect": "Die ZGAP-Anmeldung bei {{url}} konnte nicht gestartet werden: {{reason}}"
			},
			"reason": {
				"timeout": "das Gateway hat nicht innerhalb von {{seconds}} s geantwortet",
				"network": "das Gateway ist nicht erreichbar ({{detail}})",
				"gateway": "das Gateway hat mit HTTP {{status}} ({{error}}) geantwortet",
				"migrating": "das Gateway verschiebt gerade seinen Anfrageverlauf. Versuche es später noch einmal.",
				"expired": "die ZGAP-Anmeldung ist abgelaufen. Verbinde dich erneut.",
				"codeExpired": "der Anmeldecode ist abgelaufen, bevor er bestätigt wurde. Verbinde dich erneut.",
				"badAnswer": "das Gateway hat eine Antwort gesendet, die diese Version nicht versteht",
				"internal": "die ZGAP-Verbindung konnte nicht gelesen werden. Trenne sie und verbinde dich erneut."
			}
		}
	},
	fr: {
		language: { "name": "Français" },
		line: {
			"broke": "cache perdu : {{cause}}",
			"low": "peu de succès : {{cause}}",
			"responses_one": "{{count}} réponse",
			"responses_other": "{{count}} réponses"
		},
		cause: {
			"expired": "expiré {{gap}} > {{lifetime}}",
			"compaction": "conversation compactée",
			"tools": "outils {{names}}",
			"model": "modèle {{from}}→{{to}}",
			"effort": "effort {{from}}→{{to}}",
			"first": "aucun cache antérieur",
			"unknown": "cause inconnue"
		},
		status: {
			"kept": "cache conservé",
			"low": "peu de succès",
			"broke": "cache perdu"
		},
		duration: {
			"d": "{{value}} j",
			"h": "{{value}} h",
			"m": "{{value}} min",
			"s": "{{value}} s",
			"pair": "{{first}} {{second}}"
		},
		push: {
			"defaultTitle": "Cache du prompt perdu · {project}",
			"testProject": "envoi de test"
		},
		error: {
			"notObject": "Les réglages doivent être un objet",
			"unknownKeys": "Réglages inconnus : {{keys}}",
			"boolean": "{{key}} : doit valoir true ou false",
			"oneOf": "{{key}} : doit être l’une des valeurs {{allowed}}",
			"integerRange": "{{key}} : doit être un nombre entier de {{min}} à {{max}}",
			"httpUrl": "{{key}} : doit être l’adresse d’un serveur http(s)",
			"ntfyTopic": "{{key}} : utilisez de 1 à 64 lettres, chiffres, - ou _",
			"ignoreModels": "{{key}} : jusqu’à 50 entrées de 200 caractères au plus",
			"ntfyToken": "ntfyToken : doit être un jeton sans espace de 200 caractères au plus",
			"bodyTooLarge": "Le corps de la requête est trop volumineux",
			"bodyNotJson": "Le corps de la requête n’est pas du JSON",
			"pushFailed": "Échec de l’envoi ntfy : {{reason}}",
			"text": "{{key}} : doit être du texte",
			"required": "{{key}} : ne peut pas être vide",
			"textLength": "{{key}} : {{max}} caractères au plus",
			"unknownPlaceholder": "{{key}} : espace réservé inconnu {{name}}",
			"chips": "{{key}} : choisissez un ou plusieurs éléments parmi {{allowed}}, chacun une seule fois",
			"unknownChip": "{{key}} : élément inconnu {{name}}",
			"tags": "{{key}} : jusqu’à 10 étiquettes de 64 caractères au plus, sans espace ni virgule",
			"group": "{{key}} : doit être un objet",
			"ntfyTopicRequired": "Définissez un sujet ntfy avant d’activer les notifications push"
		},
		dash: /* @__PURE__ */ JSON.parse("{\"title\":\"Tableau de bord cache-notice\",\"boot\":{\"loading\":\"Chargement du tableau de bord…\",\"failed\":\"Impossible de charger le tableau de bord : {{error}}\"},\"common\":{\"retry\":\"Réessayer\",\"cancel\":\"Annuler\",\"close\":\"Fermer\",\"dismiss\":\"Masquer\",\"on\":\"Activé\",\"off\":\"Désactivé\",\"none\":\"Aucun\",\"yes\":\"Oui\",\"no\":\"Non\"},\"nav\":{\"label\":\"Menu principal\",\"open\":\"Ouvrir le menu\",\"settings\":\"Réglages\",\"push\":\"Notifications push\",\"report\":\"Rapport\",\"devices\":\"Appareils\"},\"tab\":{\"settings\":\"Réglages\",\"push\":\"Push\",\"report\":\"Rapport\",\"devices\":\"Appareils\"},\"device\":{\"label\":\"Appareil\",\"thisDevice\":\"Cet appareil\",\"thisNamed\":\"Cet appareil ({{name}})\",\"unreachableNamed\":\"{{name}} (injoignable)\",\"unknown\":\"Appareil inconnu\",\"loadingSettings\":\"Chargement des réglages…\",\"loadFailed\":\"Impossible de charger les réglages : {{error}}\"},\"field\":{\"integer\":\"Saisissez un nombre entier de {{min}} à {{max}}.\",\"lines\":\"Utilisez jusqu’à {{lines}} lignes de {{length}} caractères au plus.\"},\"save\":{\"unsaved_one\":\"{{count}} modification non enregistrée\",\"unsaved_other\":\"{{count}} modifications non enregistrées\",\"invalid_one\":\"Corrigez {{count}} champ avant d’enregistrer.\",\"invalid_other\":\"Corrigez {{count}} champs avant d’enregistrer.\",\"unsavedMark\":\"Modifications non enregistrées\",\"alsoApply\":\"Appliquer aussi à\",\"discard\":\"Ignorer\",\"save\":\"Enregistrer\",\"saveMany_one\":\"Enregistrer sur {{count}} appareil\",\"saveMany_other\":\"Enregistrer sur {{count}} appareils\",\"resultsTitle\":\"Résultats\",\"result\":{\"ok\":\"Appliqué\",\"rejected\":\"Refusé\",\"unreachable\":\"Injoignable\"},\"switchTitle\":\"Ignorer les modifications non enregistrées ?\",\"switchBody_one\":\"Vous avez {{count}} modification non enregistrée. Passer à {{name}} la supprime.\",\"switchBody_other\":\"Vous avez {{count}} modifications non enregistrées. Passer à {{name}} les supprime.\",\"keepEditing\":\"Continuer à modifier\",\"discardAndSwitch\":\"Ignorer et changer\"},\"settings\":{\"title\":\"Réglages\",\"search\":\"Rechercher dans les réglages\",\"searchPlaceholder\":\"Rechercher dans les réglages\",\"categories\":\"Catégories de réglages\",\"allCategories\":\"Tous les réglages\",\"results_one\":\"{{count}} réglage trouvé\",\"results_other\":\"{{count}} réglages trouvés\",\"noResults\":\"Aucun réglage ne correspond à « {{query}} ».\",\"category\":{\"notices\":\"Alertes dans le chat\",\"appearance\":\"Apparence\",\"rule\":\"Règle de perte\",\"dashboard\":\"Tableau de bord et historique\"},\"changedCount_one\":\"{{count}} modifié\",\"changedCount_other\":\"{{count}} modifiés\",\"showChanged\":\"Afficher les réglages modifiés\",\"changedTitle\":\"Réglages modifiés\",\"changedEmpty\":\"Tous les réglages utilisent leur valeur par défaut. Les réglages que vous modifiez apparaissent ici.\",\"modified\":\"Modifié\",\"unsaved\":\"Non enregistré\",\"default\":\"Par défaut : {{value}}\",\"reset\":\"Rétablir {{label}} à la valeur par défaut ({{value}})\",\"thisBrowser\":\"Ce navigateur\",\"unsupported\":\"{{name}} n’a pas encore ce réglage. Mettez à jour cache-notice sur cet appareil pour le modifier.\",\"blocked\":{\"enabled\":\"Activez Afficher les alertes pour modifier ce réglage.\",\"responseLines\":\"Pour modifier ce réglage, choisissez pour Ligne de chat par réponse une autre option que Désactivé.\"},\"file\":\"Fichier de réglages : {{path}}\",\"preview\":{\"title\":\"Aperçu du chat\",\"note\":\"Exemples de réponses avec ces réglages\",\"empty\":\"Rien n’apparaît dans le chat.\"},\"field\":{\"enabled\":{\"label\":\"Afficher les alertes\",\"help\":\"Active ou désactive toutes les alertes de cache dans le chat.\",\"keywords\":\"activer désactiver alertes chat enable disable on off\"},\"responseLines\":{\"label\":\"Ligne de chat par réponse\",\"help\":\"Les réponses qui reçoivent une ligne dans le chat.\",\"keywords\":\"ligne toutes perte line every break all\",\"option\":{\"breaks\":\"Seulement quand le cache est perdu\",\"all\":\"Toutes les réponses\",\"off\":\"Désactivé\"}},\"notifyOnToolResponses\":{\"label\":\"Réponses qui appellent des outils\",\"help\":\"Affiche la ligne une fois les outils terminés.\",\"keywords\":\"outil tool posttoolbatch hook\"},\"notifyOnFinalResponse\":{\"label\":\"Dernière réponse du tour\",\"help\":\"Affiche la ligne juste après la réponse.\",\"keywords\":\"dernière réponse final stop hook answer\"},\"turnSummary\":{\"label\":\"Résumé du tour\",\"help\":\"Une ligne 📊 sur tout le tour, et des lignes 📈 après les appels d’outils.\",\"keywords\":\"résumé tour total summary turn\",\"option\":{\"off\":\"Désactivé\",\"end\":\"À la fin du tour\",\"every\":\"Aussi après chaque appel d’outil\"}},\"theme\":{\"label\":\"Thème\",\"help\":\"Couleurs de ce tableau de bord.\",\"keywords\":\"sombre clair nuit mode couleur dark light night color theme\",\"option\":{\"system\":\"Système\",\"light\":\"Clair\",\"dark\":\"Sombre\"}},\"language\":{\"label\":\"Langue\",\"help\":\"Langue du tableau de bord, des lignes du chat et des notifications push.\",\"keywords\":\"langue traduction language locale translation\"},\"format\":{\"label\":\"Format de ligne\",\"help\":\"Compact n’affiche que l’état, le taux de succès, les tokens écrits et la cause.\",\"keywords\":\"format compact détaillé court detailed short\",\"option\":{\"detailed\":\"Détaillé\",\"compact\":\"Compact\"}},\"breakBelowPercent\":{\"label\":\"Seuil de réutilisation\",\"help\":\"Une réponse qui relit moins que cette part du cache réutilisable compte comme un cache perdu.\",\"keywords\":\"seuil pourcentage réutilisation règle threshold percent reuse rule\"},\"minReusableTokens\":{\"label\":\"Tokens réutilisables minimum\",\"help\":\"Un cache réutilisable plus petit n’est pas évalué.\",\"keywords\":\"minimum tokens petit prompt small\"},\"minRewrittenTokens\":{\"label\":\"Tokens réécrits minimum\",\"help\":\"Pas d’alerte si la réponse a écrit moins que cette quantité dans le cache.\",\"keywords\":\"minimum tokens écrits written\"},\"ignoreModels\":{\"label\":\"Modèles ignorés\",\"help\":\"Un par ligne. Pas d’alerte quand l’ID du modèle contient ce texte.\",\"keywords\":\"ignorer modèle exclure passer ignore model skip exclude\",\"placeholder\":\"haiku\"},\"history\":{\"label\":\"Garder l’historique\",\"help\":\"Enregistre les caches perdus pour le rapport. Cet appareil garde les 200 plus récents.\",\"keywords\":\"historique enregistrement rapport journal history record report log\"},\"autoStart\":{\"label\":\"Démarrer le tableau de bord automatiquement\",\"help\":\"Enregistre le serveur du tableau de bord au début de chaque session Claude Code.\",\"keywords\":\"serveur démarrer service arrière-plan server start launch background\"}}},\"push\":{\"title\":\"Notifications push\",\"delivery\":\"Envoi\",\"message\":\"Message\",\"needsTopic\":\"Définissez un sujet ntfy ou désactivez les notifications push.\",\"chipsHelp\":\"Cochez les parties de la ligne de chat à envoyer, puis mettez-les dans l’ordre.\",\"placeholders\":\"Espaces réservés : cliquez sur l’un d’eux pour l’insérer\",\"moveUp\":\"Monter {{name}}\",\"moveDown\":\"Descendre {{name}}\",\"field\":{\"pushNotification\":{\"label\":\"Envoyer des push\",\"help\":\"Abonnez-vous à {{url}} dans l’app ntfy.\",\"helpNoTopic\":\"Envoie les caches perdus 🔴 sur votre téléphone via ntfy. Définissez d’abord un sujet.\",\"option\":{\"off\":\"Désactivé\",\"final\":\"Dernière réponse seulement\",\"all\":\"Toutes les réponses\"}},\"ntfyServer\":{\"label\":\"Serveur ntfy\",\"help\":\"Si vous gérez votre propre serveur, saisissez son adresse.\"},\"ntfyTopic\":{\"label\":\"Sujet ntfy\",\"help\":\"Sur un serveur public, toute personne qui connaît le nom du sujet peut le lire.\",\"placeholder\":\"my-cache-alerts\"},\"mode\":{\"label\":\"Corps\",\"help\":\"Choisissez des parties de la ligne de chat, ou rédigez le corps vous-même.\",\"option\":{\"chips\":\"Parties\",\"template\":\"Modèle\"}},\"body\":{\"label\":\"Modèle du corps\",\"help\":\"Rédigez le message avec des espaces réservés.\"},\"title\":{\"label\":\"Titre\",\"help\":\"Laissez vide pour utiliser le titre par défaut dans la langue de l’appareil.\"},\"tags\":{\"label\":\"Étiquettes\",\"help\":\"Étiquettes ntfy, séparées par des virgules. ntfy affiche les étiquettes connues sous forme d’emoji.\"},\"priority\":{\"label\":\"Priorité\",\"help\":\"L’intensité avec laquelle le téléphone vous alerte.\"}},\"priority\":{\"1\":\"Minimale\",\"2\":\"Basse\",\"3\":\"Par défaut\",\"4\":\"Haute\",\"5\":\"Urgente\"},\"chip\":{\"status\":\"État\",\"hit\":\"Taux de succès\",\"read\":\"Tokens lus\",\"write\":\"Tokens écrits\",\"since\":\"Temps depuis la précédente\",\"model\":\"Modèle\",\"cause\":\"Cause\",\"project\":\"Projet\",\"host\":\"Appareil\"},\"placeholder\":{\"status\":\"Emoji d’état\",\"statusText\":\"État en toutes lettres\",\"hit\":\"Taux de succès\",\"read\":\"Tokens lus dans le cache\",\"write\":\"Tokens écrits dans le cache\",\"since\":\"Temps depuis la réponse précédente\",\"model\":\"Modèle\",\"cause\":\"Cause\",\"project\":\"Nom du dossier du projet\",\"host\":\"Nom de l’appareil\",\"line\":\"La ligne de chat entière\"},\"error\":{\"required\":\"Rédigez un corps, ou passez à Parties.\",\"length\":\"Utilisez {{max}} caractères au plus.\",\"placeholder\":\"{{name}} n’est pas un espace réservé. Choisissez-en un dans la liste.\",\"noChips\":\"Cochez au moins une partie.\",\"server\":\"Saisissez une adresse http:// ou https://.\",\"topic\":\"Utilisez de 1 à 64 lettres, chiffres, - ou _.\",\"tags\":\"Utilisez jusqu’à 10 étiquettes de 64 caractères au plus, sans espace.\"},\"token\":{\"label\":\"Jeton d’accès ntfy\",\"help\":\"Pour les serveurs qui exigent une connexion. Il n’est enregistré que sur cet appareil et n’est plus jamais affiché.\",\"peer\":\"Définissez le jeton dans le tableau de bord de {{name}}. Les jetons ne circulent jamais entre appareils.\",\"set\":\"Défini\",\"notSet\":\"Non défini\",\"save\":\"Enregistrer le jeton\",\"clear\":\"Effacer\",\"saved\":\"Jeton enregistré\",\"cleared\":\"Jeton effacé\"},\"preview\":{\"title\":\"Aperçu de la notification\",\"note\":\"Exemple de cache perdu ({{language}})\",\"now\":\"maintenant\",\"priority\":\"Priorité {{level}} · {{name}}\"},\"test\":{\"button\":\"Envoyer un push de test\",\"sent\":\"Push de test envoyé à {{url}}\",\"peer\":\"Les push de test partent uniquement de cet appareil. Ouvrez le tableau de bord de {{name}} pour tester là-bas.\",\"unsaved\":\"Enregistrez d’abord vos modifications. Le test utilise les réglages enregistrés.\",\"noTopic\":\"Enregistrez d’abord un sujet ntfy.\"}},\"report\":{\"title\":\"Rapport\",\"window\":\"Période\",\"windowOption\":{\"6h\":\"6 h\",\"24h\":\"24 h\",\"7d\":\"7 j\"},\"windowLong\":{\"6h\":\"6 dernières heures\",\"24h\":\"24 dernières heures\",\"7d\":\"7 derniers jours\"},\"refresh\":\"Actualiser\",\"loading\":\"Chargement du rapport…\",\"failed\":\"Impossible de charger le rapport : {{error}}\",\"responses_one\":\"réponse\",\"responses_other\":\"réponses\",\"breaks_one\":\"cache perdu\",\"breaks_other\":\"caches perdus\",\"breakRate\":\"taux de perte\",\"unreachable\":\"Impossible de joindre {{name}} : {{reason}}. Ses caches perdus manquent.\",\"partial\":\"La liste affiche {{shown}} caches perdus sur {{total}}. Un appareil garde ses 200 derniers caches perdus, et un appareil dont l’historique est désactivé n’en garde aucun.\",\"empty\":\"Aucun cache perdu au cours des {{window}}.\",\"emptyRange\":\"Aucun cache perdu dans cette plage.\",\"tokensWritten\":\"{{value}} tokens écrits\",\"fromGateway\":\"Passerelle\",\"gateway\":{\"off\":\"Les causes viennent uniquement des transcriptions. Les pertes que la transcription n’explique pas restent « cause inconnue ».\",\"unreachable\":\"Impossible de joindre la passerelle ({{reason}}). Les causes viennent uniquement des transcriptions.\",\"error\":\"La passerelle n’a pas pu répondre ({{reason}}). Les causes viennent uniquement des transcriptions.\"},\"chart\":{\"title\":\"Caches perdus au fil du temps\",\"reset\":\"Réinitialiser le zoom\",\"label_one\":\"Nuage de points de {{count}} cache perdu entre {{from}} et {{to}}, selon les tokens écrits\",\"label_other\":\"Nuage de points de {{count}} caches perdus entre {{from}} et {{to}}, selon les tokens écrits\",\"helpMouse\":\"Faites glisser sur le graphique pour zoomer. Cliquez sur un espace vide pour agrandir.\",\"helpTouch\":\"Faites glisser latéralement pour zoomer. Touchez un espace vide pour agrandir.\"},\"causes\":{\"title\":\"Causes\",\"cause\":\"Cause\",\"count\":\"Pertes\",\"written\":\"Tokens écrits\",\"fromGateway_one\":\"{{count}} expliqué par la passerelle\",\"fromGateway_other\":\"{{count}} expliqués par la passerelle\"},\"list\":{\"title_one\":\"{{count}} cache perdu\",\"title_other\":\"{{count}} caches perdus\",\"details\":\"Détails\",\"toggle\":\"Afficher les détails du cache perdu ({{time}})\",\"time\":\"Heure\",\"cause\":\"Cause\",\"written\":\"Écrits\",\"device\":\"Appareil\",\"change\":\"Ce qui a changé\"},\"detail\":{\"device\":\"Appareil\",\"model\":\"Modèle\",\"tokens\":\"Tokens\",\"tokensValue\":\"{{read}} lus · {{write}} écrits\",\"hit\":\"Taux de succès\",\"project\":\"Projet\",\"cause\":\"Cause\",\"sourceLocal\":\"d’après la transcription\",\"sourceGateway\":\"d’après la passerelle\",\"localCause\":\"Cause selon la transcription\",\"push\":\"Push\",\"responseId\":\"ID de réponse\",\"responseModel\":\"Modèle de la passerelle\",\"cacheTtl\":\"Durée de vie du cache\",\"accountChanged\":\"Compte changé\"},\"cause\":{\"expired\":{\"label\":\"Expiré\",\"description\":\"Le délai a dépassé la durée de vie du cache.\"},\"compaction\":{\"label\":\"Compacté\",\"description\":\"La conversation a été compactée.\"},\"tools\":{\"label\":\"Outils modifiés\",\"description\":\"Claude Code a chargé ou retiré des outils, ce qui réécrit le prompt.\"},\"model\":{\"label\":\"Modèle changé\",\"description\":\"La réponse précédente utilisait un autre modèle.\"},\"effort\":{\"label\":\"Effort changé\",\"description\":\"Les deux réponses utilisaient des niveaux d’effort différents.\"},\"account\":{\"label\":\"Compte changé\",\"description\":\"La passerelle a envoyé la requête à un autre compte en amont.\"},\"system\":{\"label\":\"Prompt système modifié\",\"description\":\"Le prompt système différait de celui de la requête précédente.\"},\"edited\":{\"label\":\"Conversation modifiée\",\"description\":\"Les messages antérieurs différaient de ceux de la requête précédente.\"},\"first\":{\"label\":\"Aucun cache antérieur\",\"description\":\"Aucune réponse précédente n’avait mis le prompt en cache.\"},\"unknown\":{\"label\":\"Cause inconnue\",\"description\":\"Rien dans la transcription n’explique la perte.\"}}},\"devices\":{\"title\":\"Appareils\",\"pairing\":{\"title\":\"Appairer avec cet appareil\",\"help\":\"Pour gérer cet appareil depuis un autre, affichez un code ici et saisissez-le dans l’écran Appareils de l’autre appareil.\",\"hidden\":\"Les autres appareils ne peuvent pas encore joindre celui-ci. Activez Tailnet ou LAN.\",\"show\":\"Afficher le code d’appairage\",\"showNew\":\"Afficher un nouveau code\",\"codeLabel\":\"Code d’appairage {{code}}\",\"expiresIn\":\"Expire dans {{time}}\",\"expired\":\"Ce code a expiré.\"},\"exposure\":{\"title\":\"Permettre aux autres appareils de trouver celui-ci\",\"on\":\"Activé\",\"applying\":\"Application…\",\"active\":\"Les autres appareils peuvent joindre celui-ci.\",\"activeAt\":\"Joignable à {{url}}\",\"tailnet\":{\"label\":\"Tailnet\",\"help\":\"Les appareils de votre tailnet joignent celui-ci en HTTPS via tailscale serve.\"},\"lan\":{\"label\":\"LAN\",\"help\":\"Ouvre le port 47831 sur le réseau local et annonce cet appareil avec mDNS.\",\"warning\":\"Le trafic LAN n’est pas chiffré. Toute personne sur le réseau peut lire ce que les appareils échangent. Préférez Tailnet.\"}},\"sources\":{\"tailnet\":\"Tailnet\",\"lan\":\"Réseau local\",\"available\":\"Disponible\",\"discoveredAt\":\"Dernière recherche : {{time}}\"},\"route\":{\"tailnet\":\"Tailnet\",\"lan\":\"LAN\",\"none\":\"Aucune adresse\"},\"list\":{\"title\":\"Appareils\",\"discover\":\"Rechercher\",\"discovering\":\"Recherche d’appareils…\",\"failed\":\"Impossible de charger les appareils : {{error}}\",\"empty\":\"Aucun autre appareil trouvé. Activez Tailnet ou LAN sur l’autre appareil, puis relancez la recherche.\",\"name\":\"Appareil\",\"route\":\"Adresse\",\"version\":\"Version\",\"status\":\"État\",\"lastSeen\":\"Vu pour la dernière fois\",\"actions\":\"Actions\",\"thisDevice\":\"Cet appareil\",\"paired\":\"Appairé\",\"running\":\"En marche\",\"reachable\":\"Joignable\",\"unreachable\":\"Injoignable\",\"never\":\"Jamais\",\"pair\":\"Appairer\",\"unpair\":\"Dissocier\"},\"pair\":{\"title\":\"Appairer avec {{name}}\",\"help\":\"Saisissez le code à 6 chiffres affiché sur {{name}}. Affichez-le dans l’écran Appareils de cet appareil, ou lancez-y /cache-notice:pair.\",\"codeLabel\":\"Code d’appairage\",\"codeFormat\":\"Saisissez les 6 chiffres du code.\",\"submit\":\"Appairer\",\"done\":\"Appairé avec {{name}}\"},\"unpair\":{\"title\":\"Dissocier {{name}} ?\",\"body\":\"Les deux appareils oublient l’appairage. Pour gérer à nouveau {{name}}, il vous faudra un nouveau code.\",\"confirm\":\"Oui, dissocier\",\"done\":\"{{name}} dissocié\",\"doneLocal\":\"{{name}} a été dissocié ici. Il était injoignable ({{reason}}), il affiche donc toujours cet appareil.\"}},\"status\":{\"title\":\"État de l’installation\",\"plugin\":\"Plugin {{version}}\",\"t3Missing\":\"Les réglages de T3 Code sont introuvables.\",\"failed\":\"Impossible de lire l’état de l’installation : {{error}}\"}}"),
		cli: {
			"usage": "Utilisation : /cache-notice:dashboard [stop | status | url], /cache-notice:pair, ou /cache-notice:t3 install | uninstall | status",
			"unsupported": "Le serveur du tableau de bord ne fonctionne que sous macOS et Linux. Les alertes dans le chat fonctionnent quand même sur ce système.",
			"on": "activé",
			"off": "désactivé",
			"dashboard": {
				"url": "Tableau de bord : {{url}}",
				"notAnswering": "Le serveur du tableau de bord n’a pas répondu en {{seconds}} secondes. Voir {{log}}.",
				"openFailed": "Impossible d’ouvrir le navigateur. Ouvrez vous-même l’adresse ci-dessus.",
				"stopped": "Le serveur du tableau de bord est arrêté. Il redémarre avec la prochaine session Claude Code.",
				"stoppedManual": "Le serveur du tableau de bord est arrêté. Le démarrage automatique est désactivé, il reste donc arrêté.",
				"noAddress": "Le tableau de bord n’a pas encore d’adresse. Lancez /cache-notice:dashboard pour le démarrer."
			},
			"status": {
				"autoStart": "Démarrage automatique : {{value}}",
				"service": "Service : {{value}}",
				"server": "Serveur : {{value}}",
				"address": "Adresse : {{url}}",
				"registered": "enregistré",
				"notRegistered": "non enregistré",
				"running": "en cours d’exécution (version {{version}}, processus {{pid}})",
				"runningOld": "tourne avec une ancienne version du plugin (processus {{pid}}) ; il redémarre à la prochaine session",
				"stopped": "arrêté"
			},
			"t3": {
				"notFound": "Les réglages de T3 Code sont introuvables à {{path}}.",
				"installed": "T3 Code lance désormais Claude via {{wrapper}} pour : {{instances}}.",
				"unchanged": "Toutes les instances Claude de T3 Code qui peuvent utiliser le wrapper utilisent déjà {{wrapper}}.",
				"custom": "Inchangées, car elles utilisent un autre programme : {{instances}}.",
				"uninstalled": "Chemin de l’exécutable Claude rétabli pour : {{instances}}.",
				"nothing": "Aucune instance Claude de T3 Code n’utilise le wrapper.",
				"wrapper": "Wrapper {{path}} : {{state}}",
				"present": "installé",
				"absent": "non installé",
				"instance": "T3 « {{name}} »",
				"instanceOff": "T3 « {{name}} » (désactivé)"
			},
			"pair": {
				"code": "Code d'appairage de {{name}} : {{code}}",
				"expires_one": "Saisissez-le dans l'écran Appareils de l'autre appareil d'ici {{count}} minute. Il ne sert qu'une fois.",
				"expires_other": "Saisissez-le dans l'écran Appareils de l'autre appareil d'ici {{count}} minutes. Il ne sert qu'une fois.",
				"hidden": "Les autres appareils ne peuvent pas encore joindre celui-ci. Activez Tailnet ou LAN dans l'écran Appareils du tableau de bord."
			}
		},
		fleet: {
			"error": {
				"since": "since : utilisez une heure ISO 8601, par exemple 2026-12-11T09:00:00Z",
				"notFound": "Cet appareil n'était pas dans la dernière recherche. Relancez la recherche puis réessayez.",
				"notPaired": "Cet appareil n'est pas appairé avec celui-ci.",
				"unreachable": "Impossible de joindre {{name}} : {{reason}}",
				"peer": "{{name}} a refusé la demande : {{reason}}",
				"protocol": "{{name}} utilise le protocole {{protocol}} et cet appareil le {{expected}}. Mettez à jour cache-notice sur les deux appareils.",
				"code": "code : saisissez le code à 6 chiffres affiché sur l'autre appareil",
				"targets": "targets : indiquez chaque identifiant d'appareil une seule fois, ou self pour cet appareil",
				"badAnswer": "{{name}} a envoyé une réponse que cette version ne comprend pas."
			},
			"reason": {
				"timeout": "pas de réponse à temps",
				"noRoute": "aucune adresse connue"
			},
			"source": {
				"missing": "Tailscale n'est pas installé.",
				"stopped": "Tailscale ne fonctionne pas ({{detail}}).",
				"failed": "Impossible de lire l'état de Tailscale : {{detail}}",
				"mdnsFailed": "La recherche sur le réseau local a échoué : {{detail}}"
			},
			"exposure": {
				"lanFailed": "Impossible d'ouvrir le port du réseau local : {{reason}}",
				"mdnsFailed": "Impossible d'annoncer cet appareil sur le réseau local : {{reason}}",
				"tailscaleFailed": "tailscale serve a échoué : {{reason}}"
			}
		},
		peer: { "error": {
			"identity": "La demande d'appairage doit contenir un identifiant et un nom d'appareil.",
			"noCode": "Cet appareil n'a pas de code d'appairage actif. Affichez-en un nouveau sur cet appareil.",
			"wrongCode": "Code d'appairage incorrect. Essais restants : {{left}}.",
			"locked": "Trop de codes incorrects : ce code ne fonctionne plus. Affichez-en un nouveau sur cet appareil.",
			"unauthorized": "Cet appareil ne reconnaît pas cet appairage. Appairez à nouveau les deux appareils."
		} },
		zgap: {
			"error": {
				"url": "{{key}} : doit être une adresse https (http seulement pour 127.0.0.1 ou localhost), sans nom d’utilisateur, requête ni fragment",
				"connect": "Impossible de lancer la connexion ZGAP sur {{url}} : {{reason}}"
			},
			"reason": {
				"timeout": "la passerelle n’a pas répondu en {{seconds}} s",
				"network": "impossible de joindre la passerelle ({{detail}})",
				"gateway": "la passerelle a répondu HTTP {{status}} ({{error}})",
				"migrating": "la passerelle déplace son historique de requêtes. Réessayez plus tard.",
				"expired": "la connexion ZGAP a expiré. Reconnectez-vous.",
				"codeExpired": "le code de connexion a expiré avant d’être approuvé. Reconnectez-vous.",
				"badAnswer": "la passerelle a envoyé une réponse que cette version ne comprend pas",
				"internal": "impossible de lire la connexion ZGAP. Déconnectez-vous puis reconnectez-vous."
			}
		}
	}
});
var LANGUAGES = Object.freeze(Object.keys(LOCALES));
var i18n = instance.createInstance();
await i18n.init({
	resources: Object.fromEntries(LANGUAGES.map((language) => [language, { translation: LOCALES[language] }])),
	lng: "en",
	fallbackLng: false,
	initAsync: false,
	interpolation: { escapeValue: false }
});
var translator = (language) => i18n.getFixedT(language);
// web/src/i18n.ts
var ui = instance.createInstance();
await ui.use(initReactI18next).init({
	resources: Object.fromEntries(LANGUAGES.map((language) => [language, { translation: LOCALES[language] }])),
	lng: "en",
	fallbackLng: false,
	interpolation: { escapeValue: false },
	returnNull: false
});
async function applyLanguage(language) {
	await ui.changeLanguage(language);
	document.documentElement.lang = language;
}
// web/src/settings-draft.ts
var isGroup = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
var same$2 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function changedPatch(saved, draft) {
	const patch = {};
	for (const key of Object.keys(draft)) {
		const before = saved[key];
		const after = draft[key];
		if (isGroup(after) && isGroup(before)) {
			const changed = Object.fromEntries(Object.entries(after).filter(([name, value]) => !same$2(before[name], value)));
			if (Object.keys(changed).length) patch[key] = changed;
		} else if (!same$2(before, after)) patch[key] = draft[key];
	}
	return patch;
}
var changeCount = (patch) => Object.values(patch).reduce((sum, value) => sum + (isGroup(value) ? Object.keys(value).length : 1), 0);
function readPath(settings, path) {
	return path.reduce((node, part) => isGroup(node) ? node[part] : void 0, settings);
}
function writePath(settings, path, value) {
	const [key, sub] = path;
	if (sub === void 0) return {
		...settings,
		[key]: value
	};
	return {
		...settings,
		[key]: {
			...settings[key],
			[sub]: value
		}
	};
}
function rebase(previousSaved, draft, nextSaved) {
	let next = draft;
	for (const key of Object.keys(nextSaved)) {
		const fresh = nextSaved[key];
		if (isGroup(fresh) && isGroup(previousSaved[key]) && isGroup(draft[key])) {
			for (const [name, value] of Object.entries(fresh)) if (same$2(previousSaved[key][name], draft[key][name])) next = writePath(next, [key, name], value);
		} else if (same$2(previousSaved[key], draft[key])) next = writePath(next, [key], fresh);
	}
	return next;
}
// web/src/state.tsx
var AppContext = (0, import_react.createContext)(null);
function useApp() {
	const value = (0, import_react.useContext)(AppContext);
	if (!value) throw new Error("useApp needs AppProvider");
	return value;
}
function useFleetState() {
	const [fleet, setFleet] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	const reload = (0, import_react.useCallback)(async (discover = false) => {
		setLoading(true);
		setError(null);
		try {
			const next = discover ? await api.post("api/fleet/discover") : await api.get("api/fleet");
			setFleet(next);
			return next;
		} catch (failure) {
			setError(errorText(failure));
			return null;
		} finally {
			setLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		reload();
	}, [reload]);
	return {
		fleet,
		loading,
		error,
		reload
	};
}
function useWorkspaceState(target, meta, setMeta) {
	const [state, setState] = (0, import_react.useState)(() => target.self ? {
		status: "ready",
		saved: meta.settings,
		draft: meta.settings,
		ntfyTokenSet: meta.ntfyTokenSet,
		keys: null
	} : { status: "loading" });
	const [invalidFields, setInvalidFields] = (0, import_react.useState)([]);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [results, setResults] = (0, import_react.useState)(null);
	const [generation, setGeneration] = (0, import_react.useState)(0);
	const metaRef = (0, import_react.useRef)(meta);
	metaRef.current = meta;
	const startedReady = (0, import_react.useRef)(target.self);
	(0, import_react.useEffect)(() => {
		let current = true;
		setInvalidFields([]);
		setResults(null);
		if (startedReady.current) {
			startedReady.current = false;
			return;
		}
		if (target.self) {
			setState({ status: "loading" });
			api.get("api/settings").then((fresh) => {
				if (!current) return;
				setMeta(fresh);
				setState({
					status: "ready",
					saved: fresh.settings,
					draft: fresh.settings,
					ntfyTokenSet: fresh.ntfyTokenSet,
					keys: null
				});
			}).catch((failure) => current && setState({
				status: "error",
				error: errorText(failure)
			}));
		} else {
			setState({ status: "loading" });
			api.get(`api/fleet/peers/${encodeURIComponent(target.id)}/settings`).then((peer) => current && setState({
				status: "ready",
				saved: peer.settings,
				draft: peer.settings,
				ntfyTokenSet: peer.ntfyTokenSet,
				keys: peer.keys
			})).catch((failure) => current && setState({
				status: "error",
				error: errorText(failure)
			}));
		}
		return () => {
			current = false;
		};
	}, [
		target.id,
		target.self,
		generation,
		setMeta
	]);
	const patch = state.status === "ready" ? changedPatch(state.saved, state.draft) : {};
	const dirty = changeCount(patch);
	const setDraft = (0, import_react.useCallback)((update) => {
		setResults(null);
		setState((previous) => previous.status === "ready" ? {
			...previous,
			draft: update(previous.draft)
		} : previous);
	}, []);
	const setInvalid = (0, import_react.useCallback)((field, invalid) => {
		setInvalidFields((list) => invalid ? list.includes(field) ? list : [...list, field] : list.filter((name) => name !== field));
	}, []);
	const syncSaved = (0, import_react.useCallback)((settings, extra = {}) => {
		setState((previous) => previous.status === "ready" ? {
			...previous,
			...extra,
			saved: settings,
			draft: rebase(previous.saved, previous.draft, settings)
		} : previous);
	}, []);
	const save = async (also) => {
		if (state.status !== "ready" || dirty === 0) return;
		setSaving(true);
		setResults(null);
		try {
			const targets = [target.self ? "self" : target.id, ...also];
			const { results: answers } = await api.post("api/fleet/apply", {
				targets,
				patch
			});
			const own = answers[0];
			if (own.result === "ok" && own.settings) {
				const previousLanguage = state.saved.language;
				setState({
					...state,
					saved: own.settings,
					draft: own.settings
				});
				if (target.self) {
					setMeta({
						...metaRef.current,
						settings: own.settings
					});
					if (own.settings.language !== previousLanguage) await applyLanguage(own.settings.language);
				}
			}
			setResults(answers);
		} catch (failure) {
			setResults([{
				id: target.id,
				name: null,
				result: "rejected",
				reason: errorText(failure)
			}]);
		} finally {
			setSaving(false);
		}
	};
	const discard = () => {
		setInvalidFields([]);
		setResults(null);
		if (state.status === "ready") setState({
			...state,
			draft: state.saved
		});
	};
	return {
		target,
		state,
		dirty,
		invalid: invalidFields,
		saving,
		results,
		setDraft,
		setInvalid,
		discard,
		save,
		reload: () => setGeneration((value) => value + 1),
		clearResults: () => setResults(null),
		syncSaved
	};
}
function AppProvider({ initial, deviceId, children }) {
	const [meta, setMeta] = (0, import_react.useState)(initial);
	const fleet = useFleetState();
	const workspace = useWorkspaceState((0, import_react.useMemo)(() => deviceId ? {
		id: deviceId,
		self: false
	} : {
		id: "self",
		self: true
	}, [deviceId]), meta, setMeta);
	(0, import_react.useEffect)(() => {
		if (workspace.dirty === 0) return;
		const warn = (event) => event.preventDefault();
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [workspace.dirty]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppContext.Provider, {
		value: {
			meta,
			setMeta,
			fleet,
			workspace
		},
		children
	});
}
function useSelfName() {
	const { fleet } = useApp();
	return fleet.fleet?.devices.find((device) => device.self)?.name ?? null;
}
function useTargetName() {
	const { fleet, workspace } = useApp();
	if (workspace.target.self) return fleet.fleet?.devices.find((device) => device.self)?.name ?? null;
	return fleet.fleet?.devices.find((device) => device.id === workspace.target.id)?.name ?? null;
}
// web/src/screens/Devices.tsx
var POLL_MS = 1e3;
var POLL_TRIES = 15;
function useNow(active) {
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!active) return;
		const timer = window.setInterval(() => setTick((tick) => tick + 1), 1e3);
		return () => window.clearInterval(timer);
	}, [active]);
	return Date.now();
}
function relativeTime(iso, now, language, never) {
	if (!iso) return never;
	const seconds = Math.round((Date.parse(iso) - now) / 1e3);
	const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
	if (Math.abs(seconds) < 60) return format.format(seconds, "second");
	if (Math.abs(seconds) < 3600) return format.format(Math.round(seconds / 60), "minute");
	if (Math.abs(seconds) < 86400) return format.format(Math.round(seconds / 3600), "hour");
	return format.format(Math.round(seconds / 86400), "day");
}
function PairingPanel({ fleet }) {
	const { t } = useTranslation();
	const [code, setCode] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const now = useNow(code !== null);
	const left = code ? Math.max(0, Math.ceil((Date.parse(code.expiresAt) - now) / 1e3)) : 0;
	const expired = code !== null && left === 0;
	const exposed = fleet ? Object.values(fleet.exposure).some((state) => state.active) : code?.exposed ?? true;
	const show = async () => {
		setPending(true);
		setError(null);
		try {
			setCode(await api.post("api/pairing-code"));
		} catch (failure) {
			setError(errorText(failure));
		} finally {
			setPending(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"aria-labelledby": "pairing-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
			id: "pairing-title",
			title: t("dash.devices.pairing.title")
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-3 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-body text-muted-foreground",
					children: t("dash.devices.pairing.help")
				}),
				!exposed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
					tone: "warning",
					children: t("dash.devices.pairing.hidden")
				}),
				code && !expired && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-baseline gap-x-4 gap-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-label": t("dash.devices.pairing.codeLabel", { code: code.code.split("").join(" ") }),
						className: "font-mono text-kpi font-semibold tracking-[0.3em] tabular-nums",
						children: code.code
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-live": "off",
						className: "font-mono text-body text-muted-foreground tabular-nums",
						children: t("dash.devices.pairing.expiresIn", { time: `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` })
					})]
				}),
				expired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-body text-muted-foreground",
					children: t("dash.devices.pairing.expired")
				}),
				(!code || expired) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					loading: pending,
					onClick: show,
					className: "self-start",
					children: expired ? t("dash.devices.pairing.showNew") : t("dash.devices.pairing.show")
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
					tone: "critical",
					children: error
				})
			]
		})]
	});
}
function ExposureRow({ kind, fleet, settings, onChange }) {
	const { t } = useTranslation();
	const [pending, setPending] = (0, import_react.useState)(false);
	const state = fleet?.exposure[kind];
	const wanted = settings.server[kind];
	const toggle = async (value) => {
		setPending(true);
		await onChange(kind, value);
		setPending(false);
	};
	let status = null;
	if (pending) status = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, {
		label: t("dash.devices.exposure.applying"),
		className: "text-caption"
	});
	else if (state?.error) status = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-caption text-destructive",
		children: state.error
	});
	else if (wanted && state?.active) status = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "font-mono text-caption text-muted-foreground wrap-anywhere",
		children: state.url ? t("dash.devices.exposure.activeAt", { url: state.url }) : t("dash.devices.exposure.active")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start gap-3 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-body font-medium",
						children: t(`dash.devices.exposure.${kind}.label`)
					}), wanted && state?.active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: "live",
						children: t("dash.devices.exposure.on")
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-caption text-muted-foreground",
					children: t(`dash.devices.exposure.${kind}.help`)
				}),
				kind === "lan" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-caption text-warning",
					children: t("dash.devices.exposure.lan.warning")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-1",
					children: status
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
			checked: wanted,
			disabled: pending,
			label: t(`dash.devices.exposure.${kind}.label`),
			onChange: toggle
		})]
	});
}
function SourceLine({ name, source }) {
	const { t } = useTranslation();
	if (!source) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex min-w-0 items-baseline gap-2 text-caption",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": true,
				className: cn("size-1.5 shrink-0 translate-y-[-1px] rounded-full forced-colors:bg-[CanvasText]", source.available ? "bg-live" : "bg-warning")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-medium",
				children: name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "min-w-0 text-muted-foreground",
				children: source.available ? t("dash.devices.sources.available") : source.message
			})
		]
	});
}
function DeviceStatus({ device }) {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 whitespace-nowrap",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: cn("size-1.5 rounded-full forced-colors:bg-[CanvasText]", device.reachable ? "bg-live" : "bg-warning")
		}), device.self ? t("dash.devices.list.running") : device.reachable ? t("dash.devices.list.reachable") : t("dash.devices.list.unreachable")]
	});
}
function PairDialog({ device, onClose, onPaired }) {
	const { t } = useTranslation();
	const id = (0, import_react.useId)();
	const [code, setCode] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setCode("");
		setError(null);
	}, [device?.id]);
	const submit = async () => {
		if (!device) return;
		const digits = code.replace(/\D/g, "");
		if (digits.length !== 6) {
			setError(t("dash.devices.pair.codeFormat"));
			return;
		}
		setPending(true);
		setError(null);
		try {
			await api.post("api/fleet/pair", {
				id: device.id,
				code: digits
			});
			onPaired(device.name);
		} catch (failure) {
			setError(errorText(failure));
		} finally {
			setPending(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: device !== null,
		onClose,
		title: t("dash.devices.pair.title", { name: device?.name ?? "" }),
		description: t("dash.devices.pair.help", { name: device?.name ?? "" }),
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "secondary",
			onClick: onClose,
			disabled: pending,
			children: t("dash.common.cancel")
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "primary",
			loading: pending,
			onClick: submit,
			children: t("dash.devices.pair.submit")
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => {
				event.preventDefault();
				submit();
			},
			className: "flex flex-col gap-1.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: id,
					className: "text-caption text-muted-foreground",
					children: t("dash.devices.pair.codeLabel")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id,
					autoFocus: true,
					value: code,
					inputMode: "numeric",
					autoComplete: "one-time-code",
					enterKeyHint: "go",
					maxLength: 7,
					placeholder: "123456",
					"aria-invalid": error ? true : void 0,
					"aria-describedby": error ? `${id}-error` : void 0,
					onChange: (event) => setCode(event.target.value),
					className: cn(FIELD, "w-40 font-mono tracking-[0.2em]")
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: `${id}-error`,
					role: "alert",
					className: "text-caption text-destructive",
					children: error
				})
			]
		})
	});
}
function Devices() {
	const { t, i18n } = useTranslation();
	const { fleet, meta, setMeta, workspace } = useApp();
	const notify = useToast();
	const [pairing, setPairing] = (0, import_react.useState)(null);
	const [unpairing, setUnpairing] = (0, import_react.useState)(null);
	const [unpairPending, setUnpairPending] = (0, import_react.useState)(false);
	const [exposureError, setExposureError] = (0, import_react.useState)(null);
	const now = useNow(true);
	const data = fleet.fleet;
	const changeExposure = async (kind, value) => {
		setExposureError(null);
		try {
			const { settings } = await api.patch("api/settings", { patch: { server: { [kind]: value } } });
			setMeta({
				...meta,
				settings
			});
			if (workspace.target.self) workspace.syncSaved(settings);
			for (let attempt = 0; attempt < POLL_TRIES; attempt += 1) {
				await new Promise((resolve) => window.setTimeout(resolve, POLL_MS));
				const state = (await fleet.reload())?.exposure[kind];
				if (!state || state.enabled === value && (state.active === value || state.error)) break;
			}
		} catch (failure) {
			setExposureError(errorText(failure));
			const fresh = await api.get("api/settings").catch(() => null);
			if (fresh) setMeta(fresh);
		}
	};
	const unpair = async () => {
		if (!unpairing) return;
		setUnpairPending(true);
		try {
			const answer = await api.delete(`api/fleet/peers/${encodeURIComponent(unpairing.id)}`);
			notify(answer.peer === "ok" ? t("dash.devices.unpair.done", { name: unpairing.name }) : t("dash.devices.unpair.doneLocal", {
				name: unpairing.name,
				reason: answer.reason ?? ""
			}));
			setUnpairing(null);
			await fleet.reload();
		} catch (failure) {
			notify(errorText(failure), "critical");
		} finally {
			setUnpairPending(false);
		}
	};
	const others = data?.devices.filter((device) => !device.self) ?? [];
	const self = data?.devices.find((device) => device.self);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-title font-semibold",
				children: t("dash.devices.title")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))] items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PairingPanel, { fleet: data }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					"aria-labelledby": "exposure-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
							id: "exposure-title",
							title: t("dash.devices.exposure.title")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExposureRow, {
								kind: "tailnet",
								fleet: data,
								settings: meta.settings,
								onChange: changeExposure
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExposureRow, {
								kind: "lan",
								fleet: data,
								settings: meta.settings,
								onChange: changeExposure
							})]
						}),
						exposureError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
							tone: "critical",
							className: "m-3 mt-0",
							children: exposureError
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				"aria-labelledby": "devices-title",
				"aria-busy": fleet.loading || void 0,
				className: "@container",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
						id: "devices-title",
						title: t("dash.devices.list.title"),
						actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							loading: fleet.loading,
							onClick: () => fleet.reload(true),
							children: [!fleet.loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { "aria-hidden": true }), t("dash.devices.list.discover")]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-1 border-b px-4 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "flex flex-col gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SourceLine, {
								name: t("dash.devices.sources.tailnet"),
								source: data?.sources.tailnet
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SourceLine, {
								name: t("dash.devices.sources.lan"),
								source: data?.sources.lan
							})]
						}), data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-caption text-muted-foreground",
							children: t("dash.devices.sources.discoveredAt", { time: relativeTime(data.discoveredAt, now, i18n.language, "—") })
						})]
					}),
					fleet.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
						tone: "critical",
						className: "m-3",
						action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => fleet.reload(),
							children: t("dash.common.retry")
						}),
						children: t("dash.devices.list.failed", { error: fleet.error })
					}),
					!data && fleet.loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid min-h-32 place-items-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, { label: t("dash.devices.list.discovering") })
					}),
					data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative overflow-x-auto overscroll-x-contain",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-body",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b text-left text-caption text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "px-4 py-2 font-medium",
										children: t("dash.devices.list.name")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "hidden px-4 py-2 font-medium @2xl:table-cell",
										children: t("dash.devices.list.route")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "hidden px-4 py-2 font-medium @xl:table-cell",
										children: t("dash.devices.list.version")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "hidden px-4 py-2 font-medium @md:table-cell",
										children: t("dash.devices.list.status")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "hidden px-4 py-2 font-medium @lg:table-cell",
										children: t("dash.devices.list.lastSeen")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										scope: "col",
										className: "px-4 py-2 text-right font-medium",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sr-only",
											children: t("dash.devices.list.actions")
										})
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y",
								children: [...self ? [self] : [], ...others].map((device) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "align-top",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-4 py-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center gap-1.5",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-medium wrap-anywhere",
															children: device.name
														}),
														device.self && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: t("dash.devices.list.thisDevice") }),
														device.paired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
															tone: "primary",
															children: t("dash.devices.list.paired")
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-0.5 font-mono text-micro text-muted-foreground wrap-anywhere @2xl:hidden",
													children: device.route ? `${t(`dash.devices.route.${device.route}`)} · ${device.routes[device.route]}` : t("dash.devices.route.none")
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-1 @md:hidden",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceStatus, { device })
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-4 py-2 @2xl:table-cell",
											children: device.route ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: t(`dash.devices.route.${device.route}`) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-mono text-micro text-muted-foreground wrap-anywhere",
												children: device.routes[device.route]
											})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: t("dash.devices.route.none")
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-4 py-2 font-mono tabular-nums @xl:table-cell",
											children: device.version ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-4 py-2 @md:table-cell",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceStatus, { device })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "hidden px-4 py-2 whitespace-nowrap text-muted-foreground @lg:table-cell",
											children: device.self ? "—" : relativeTime(device.lastSeen, now, i18n.language, t("dash.devices.list.never"))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-4 py-2 text-right",
											children: [!device.self && !device.paired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												disabled: !device.reachable,
												onClick: () => setPairing(device),
												children: t("dash.devices.list.pair")
											}), device.paired && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												onClick: () => setUnpairing(device),
												children: t("dash.devices.list.unpair")
											})]
										})
									]
								}, device.id))
							})]
						}), others.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "border-t px-4 py-3 text-body text-muted-foreground",
							children: t("dash.devices.list.empty")
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PairDialog, {
				device: pairing,
				onClose: () => setPairing(null),
				onPaired: (name) => {
					setPairing(null);
					notify(t("dash.devices.pair.done", { name }));
					fleet.reload();
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: unpairing !== null,
				onClose: () => !unpairPending && setUnpairing(null),
				alert: true,
				title: t("dash.devices.unpair.title", { name: unpairing?.name ?? "" }),
				description: t("dash.devices.unpair.body", { name: unpairing?.name ?? "" }),
				footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: () => setUnpairing(null),
					disabled: unpairPending,
					children: t("dash.common.cancel")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					loading: unpairPending,
					onClick: unpair,
					children: t("dash.devices.unpair.confirm")
				})] })
			})
		]
	});
}
Object.freeze({
	minReusableTokens: 5e4,
	minReusePercent: 50
});
var FIVE_MINUTES_MS = 3e5;
var ONE_HOUR_MS = 36e5;
var isTokenCount = (value) => Number.isSafeInteger(value) && value >= 0;
function promptTokens(input, read, write) {
	const tokens = [
		input,
		read,
		write ?? 0
	];
	return tokens.every(isTokenCount) ? tokens[0] + tokens[1] + tokens[2] : null;
}
function cachedPromptTokens(usage) {
	const write = usage.cache_creation_input_tokens;
	const cached = (usage.cache_read_input_tokens ?? 0) + (write ?? 0);
	if (cached === 0) return 0;
	return write == null ? promptTokens(usage.input_tokens, usage.cache_read_input_tokens, write) : cached;
}
function cacheLifetimeMs(usage) {
	return (usage.cache_creation?.ephemeral_1h_input_tokens ?? 0) > 0 ? ONE_HOUR_MS : FIVE_MINUTES_MS;
}
// src/causes.mjs
var SHOWN_TOOL_NAMES = 3;
function toolNames({ added, removed }) {
	const names = [...added.map((name) => `+${name}`), ...removed.map((name) => `−${name}`)];
	const hidden = names.length - SHOWN_TOOL_NAMES;
	return [...names.slice(0, SHOWN_TOOL_NAMES), ...hidden > 0 ? [`+${hidden}`] : []].join(" ");
}
var CAUSES = Object.freeze([
	{
		kind: "expired",
		fact: ({ latest, previous }) => {
			if (!previous) return null;
			const gapMs = latest.at - previous.at;
			const lifetimeMs = cacheLifetimeMs(previous.usage);
			return gapMs > lifetimeMs ? {
				gapMs,
				lifetimeMs
			} : null;
		},
		params: (cause, { duration }) => ({
			gap: duration(cause.gapMs),
			lifetime: duration(cause.lifetimeMs)
		})
	},
	{
		kind: "compaction",
		fact: ({ compacted }) => compacted ? {} : null,
		params: () => ({})
	},
	{
		kind: "tools",
		fact: ({ previous, tools }) => previous ? tools : null,
		params: (cause) => ({ names: toolNames(cause) })
	},
	{
		kind: "model",
		fact: ({ latest, previous }) => previous && previous.model !== latest.model ? {
			from: previous.model,
			to: latest.model
		} : null,
		params: (cause, { model }) => ({
			from: model(cause.from),
			to: model(cause.to)
		})
	},
	{
		kind: "effort",
		fact: ({ latest, previous }) => previous?.effort && latest.effort && previous.effort !== latest.effort ? {
			from: previous.effort,
			to: latest.effort
		} : null,
		params: (cause) => ({
			from: cause.from,
			to: cause.to
		})
	},
	{
		kind: "first",
		fact: ({ previous }) => !previous || cachedPromptTokens(previous.usage) === 0 ? {} : null,
		params: () => ({})
	}
]);
var UNKNOWN_CAUSE = Object.freeze({
	kind: "unknown",
	params: () => ({})
});
var causeEntry = (kind) => CAUSES.find((cause) => cause.kind === kind) ?? UNKNOWN_CAUSE;
// src/marks.mjs
var STATUS_MARKS = Object.freeze({
	kept: "🟢",
	low: "🟡",
	broke: "🔴"
});
var TURN_MARKS = Object.freeze({
	final: "📊",
	running: "📈"
});
Object.freeze([...Object.values(STATUS_MARKS), ...Object.values(TURN_MARKS)]);
// src/lines.mjs
var SEPARATOR = " ｜ ";
Object.freeze([
	"status",
	"hit",
	"read",
	"write",
	"since",
	"model",
	"cause",
	"project",
	"host"
]);
var CHAT_CHIPS = Object.freeze({
	detailed: Object.freeze([
		"status",
		"hit",
		"read",
		"write",
		"since",
		"model",
		"cause"
	]),
	compact: Object.freeze([
		"status",
		"hit",
		"write",
		"cause"
	])
});
var count = new Intl.NumberFormat("en-US");
var compactCount = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1
});
var DURATION_UNITS = [
	["d", 86400],
	["h", 3600],
	["m", 60],
	["s", 1]
];
function durationText(ms, t) {
	const seconds = Math.floor(ms / 1e3);
	const largest = DURATION_UNITS.findIndex(([, size]) => seconds >= size);
	const index = largest === -1 ? DURATION_UNITS.length - 1 : largest;
	const [unit, size] = DURATION_UNITS[index];
	const first = t(`duration.${unit}`, { value: Math.floor(seconds / size) });
	const next = DURATION_UNITS[index + 1];
	const rest = next ? Math.floor(seconds % size / next[1]) : 0;
	return rest ? t("duration.pair", {
		first,
		second: t(`duration.${next[0]}`, { value: rest })
	}) : first;
}
var shortModel = (model) => model.replace(/^anthropic\//i, "").replace(/(^|[/-])claude-/gi, "$1");
function causeText(cause, language) {
	const t = translator(language);
	const params = causeEntry(cause.kind).params(cause, {
		duration: (ms) => durationText(ms, t),
		model: shortModel
	});
	return t(`cause.${cause.kind}`, params);
}
function lineFormat({ format, language }) {
	const detailed = format === "detailed";
	return {
		detailed,
		language,
		t: translator(language),
		tokens: detailed ? count : compactCount
	};
}
var CHIPS = {
	status: (stats) => STATUS_MARKS[stats.status],
	hit: (stats) => `${stats.hit}%`,
	read: (stats, context, { tokens }) => `📥 ${tokens.format(stats.read)}`,
	write: (stats, context, { tokens }) => `✍️ ${tokens.format(stats.write)}`,
	since: (stats, context, { t }) => stats.since === null ? null : `⏱ ${durationText(stats.since, t)}`,
	model: (stats) => shortModel(stats.model),
	cause: (stats, context, { detailed, language, t }) => {
		if (!stats.cause) return null;
		const cause = causeText(stats.cause, language);
		return detailed ? t(`line.${stats.status}`, { cause }) : cause;
	},
	project: (stats, context) => context.project ?? null,
	host: (stats, context) => context.host ?? null
};
function renderChips(ids, stats, context, settings) {
	const format = lineFormat(settings);
	const segments = [];
	let previous = null;
	for (const id of ids) {
		const text = CHIPS[id](stats, context, format);
		if (text === null) continue;
		if (id === "hit" && previous === "status") segments[segments.length - 1] += ` ${text}`;
		else segments.push(text);
		previous = id;
	}
	return segments.join(SEPARATOR);
}
var responseLine = (stats, settings) => renderChips(CHAT_CHIPS[settings.format], stats, {}, settings);
function summaryLine(summary, settings, { running = false } = {}) {
	const { detailed, t, tokens } = lineFormat(settings);
	const chips = [`${TURN_MARKS[running ? "running" : "final"]} ${t("line.responses", { count: summary.responses })}`, `${STATUS_MARKS[summary.status]} ${summary.hit}%`];
	if (detailed) chips.push(`📥 ${tokens.format(summary.read)}`);
	chips.push(`✍️ ${tokens.format(summary.write)}`);
	if (summary.broke) chips.push(`${STATUS_MARKS.broke} ${summary.broke}`);
	if (detailed) chips.push(`⏱ ${durationText(summary.duration, t)}`);
	return chips.join(SEPARATOR);
}
// src/template.mjs
var PLACEHOLDERS = Object.freeze([
	"status",
	"statusText",
	"hit",
	"read",
	"write",
	"since",
	"model",
	"cause",
	"project",
	"host",
	"line"
]);
var PLACEHOLDER = /\{([A-Za-z]+)\}/g;
var placeholderNames = (template) => [...template.matchAll(PLACEHOLDER)].map((match) => match[1]);
var unknownPlaceholders = (template) => [...new Set(placeholderNames(template).filter((name) => !PLACEHOLDERS.includes(name)))];
var renderTemplate = (template, values) => template.replace(PLACEHOLDER, (match, name) => Object.hasOwn(values, name) ? values[name] : match);
// src/push-content.mjs
var MISSING = "—";
function placeholderValues(stats, context, settings) {
	const { t, tokens } = lineFormat(settings);
	return {
		status: STATUS_MARKS[stats.status],
		statusText: t(`status.${stats.status}`),
		hit: `${stats.hit}%`,
		read: tokens.format(stats.read),
		write: tokens.format(stats.write),
		since: stats.since === null ? MISSING : durationText(stats.since, t),
		model: shortModel(stats.model),
		cause: stats.cause ? causeText(stats.cause, settings.language) : MISSING,
		project: context.project ?? MISSING,
		host: context.host ?? MISSING,
		line: responseLine(stats, settings)
	};
}
var titleTemplate = (settings) => settings.pushFormat.title || translator(settings.language)("push.defaultTitle");
function pushContent(stats, context, settings) {
	const { pushFormat } = settings;
	const values = placeholderValues(stats, context, settings);
	const message = pushFormat.mode === "chips" ? renderChips(pushFormat.chips, stats, context, settings) : renderTemplate(pushFormat.body, values);
	return {
		title: renderTemplate(titleTemplate(settings), values),
		message,
		tags: [...pushFormat.tags],
		priority: pushFormat.priority
	};
}
// src/server/samples.mjs
var SAMPLE_KEPT = Object.freeze({
	model: "claude-opus-5-5",
	read: 751960,
	write: 560,
	hit: 99.9,
	since: 8e3,
	status: "kept",
	cause: null
});
var SAMPLE_LOW = Object.freeze({
	model: "claude-opus-5-5",
	read: 22634,
	write: 78515,
	hit: 22.3,
	since: 75e4,
	status: "low",
	cause: {
		kind: "expired",
		gapMs: 75e4,
		lifetimeMs: 3e5
	}
});
var SAMPLE_BROKE = Object.freeze({
	model: "claude-opus-5-5",
	read: 4e3,
	write: 2e5,
	hit: 1.9,
	since: 95e3,
	status: "broke",
	cause: {
		kind: "effort",
		from: "xhigh",
		to: "high"
	}
});
var SAMPLE_RUNNING = Object.freeze({
	responses: 3,
	read: 22e5,
	write: 21e4,
	hit: 91.2,
	status: "kept",
	broke: 1,
	duration: 95e3
});
var SAMPLE_TURN = Object.freeze({
	responses: 7,
	read: 63e5,
	write: 245e3,
	hit: 96.3,
	status: "kept",
	broke: 1,
	duration: 252e3
});
function previewLines(format, language) {
	const settings = {
		format,
		language
	};
	return {
		kept: responseLine(SAMPLE_KEPT, settings),
		low: responseLine(SAMPLE_LOW, settings),
		broke: responseLine(SAMPLE_BROKE, settings),
		running: summaryLine(SAMPLE_RUNNING, settings, { running: true }),
		turn: summaryLine(SAMPLE_TURN, settings)
	};
}
// web/src/components/fields.tsx
function useCommittedText(value, commit, onValidity) {
	const [text, setText] = (0, import_react.useState)(value);
	const [error, setError] = (0, import_react.useState)(null);
	const [focused, setFocused] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (focused) return;
		setText(value);
		setError(null);
		onValidity(false);
	}, [value]);
	const finish = () => {
		setFocused(false);
		const result = commit(text);
		setError(result.ok ? null : result.error);
		onValidity(!result.ok);
	};
	return {
		text,
		setText,
		error,
		finish,
		focus: () => setFocused(true)
	};
}
function NumberField({ id, value, min, max, suffix, onCommit, onValidity, disabled }) {
	const { t } = useTranslation();
	const field = useCommittedText(String(value), (text) => {
		const parsed = Number(text.trim().replaceAll(",", ""));
		if (text.trim() === "" || !Number.isInteger(parsed) || parsed < min || parsed > max) return {
			ok: false,
			error: t("dash.field.integer", {
				min: min.toLocaleString(),
				max: max.toLocaleString()
			})
		};
		if (parsed !== value) onCommit(parsed);
		return { ok: true };
	}, onValidity);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-end gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id,
				type: "text",
				inputMode: "numeric",
				value: field.text,
				disabled,
				"aria-invalid": field.error ? true : void 0,
				"aria-describedby": field.error ? `${id}-error` : void 0,
				onFocus: field.focus,
				onChange: (event) => field.setText(event.target.value),
				onBlur: field.finish,
				onKeyDown: (event) => event.key === "Enter" && event.currentTarget.blur(),
				className: cn(FIELD, "w-32 text-right font-mono tabular-nums")
			}), suffix && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-body text-muted-foreground",
				children: suffix
			})]
		}), field.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-error`,
			role: "alert",
			className: "text-caption text-destructive",
			children: field.error
		})]
	});
}
function LinesField({ id, value, maxLines, maxLength, onCommit, onValidity, placeholder, disabled }) {
	const { t } = useTranslation();
	const field = useCommittedText(value.join("\n"), (text) => {
		const lines = [...new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))];
		if (lines.length > maxLines || lines.some((line) => line.length > maxLength)) return {
			ok: false,
			error: t("dash.field.lines", {
				lines: maxLines,
				length: maxLength
			})
		};
		if (lines.join("\n") !== value.join("\n")) onCommit(lines);
		return { ok: true };
	}, onValidity);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			id,
			rows: 3,
			value: field.text,
			disabled,
			placeholder,
			spellCheck: false,
			"aria-invalid": field.error ? true : void 0,
			"aria-describedby": field.error ? `${id}-error` : void 0,
			onFocus: field.focus,
			onChange: (event) => field.setText(event.target.value),
			onBlur: field.finish,
			className: cn(FIELD, "h-auto max-h-48 min-h-20 w-full py-1.5 font-mono any-pointer-coarse:h-auto")
		}), field.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-error`,
			role: "alert",
			className: "text-caption text-destructive",
			children: field.error
		})]
	});
}
function TextField({ id, value, onCommit, validate, onValidity, placeholder, disabled, className }) {
	const field = useCommittedText(value, (text) => {
		const trimmed = text.trim();
		const error = validate?.(trimmed) ?? null;
		if (error) return {
			ok: false,
			error
		};
		if (trimmed !== value) onCommit(trimmed);
		return { ok: true };
	}, onValidity);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex min-w-0 flex-col gap-1", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			id,
			type: "text",
			value: field.text,
			disabled,
			placeholder,
			spellCheck: false,
			autoCapitalize: "off",
			autoCorrect: "off",
			"aria-invalid": field.error ? true : void 0,
			"aria-describedby": field.error ? `${id}-error` : void 0,
			onFocus: field.focus,
			onChange: (event) => field.setText(event.target.value),
			onBlur: field.finish,
			onKeyDown: (event) => event.key === "Enter" && event.currentTarget.blur(),
			className: cn(FIELD, "w-full font-mono")
		}), field.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-error`,
			role: "alert",
			className: "text-caption text-destructive",
			children: field.error
		})]
	});
}
// web/src/components/workspace-ui.tsx
function DeviceSwitcher({ device }) {
	const { t } = useTranslation();
	const { fleet, workspace } = useApp();
	const route = useRoute();
	const id = (0, import_react.useId)();
	const [pending, setPending] = (0, import_react.useState)(null);
	const selfName = useSelfName();
	const peers = fleet.fleet?.devices.filter((entry) => entry.paired) ?? [];
	const value = device ?? "self";
	const known = value === "self" || peers.some((peer) => peer.id === value);
	const go = (next) => {
		workspace.discard();
		navigate(href(route.path, {
			...Object.fromEntries(route.params),
			device: next === "self" ? null : next
		}));
	};
	const choose = (next) => workspace.dirty > 0 ? setPending(next) : go(next);
	const pendingName = pending === "self" ? selfName ?? t("dash.device.thisDevice") : peers.find((peer) => peer.id === pending)?.name;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-w-0 items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: id,
				className: "text-caption text-muted-foreground",
				children: t("dash.device.label")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				id,
				value,
				onChange: (event) => choose(event.target.value),
				className: cn(FIELD, "max-w-60"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "self",
						children: selfName ? t("dash.device.thisNamed", { name: selfName }) : t("dash.device.thisDevice")
					}),
					peers.map((peer) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: peer.id,
						children: peer.reachable ? peer.name : t("dash.device.unreachableNamed", { name: peer.name })
					}, peer.id)),
					!known && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value,
						children: t("dash.device.unknown")
					})
				]
			}),
			fleet.loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: pending !== null,
				onClose: () => setPending(null),
				alert: true,
				title: t("dash.save.switchTitle"),
				description: t("dash.save.switchBody", {
					count: workspace.dirty,
					name: pendingName ?? ""
				}),
				footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: () => setPending(null),
					children: t("dash.save.keepEditing")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					onClick: () => {
						const next = pending;
						setPending(null);
						go(next);
					},
					children: t("dash.save.discardAndSwitch")
				})] })
			})
		]
	});
}
function SettingRow({ label, description, defaultText, modified = false, unsaved = false, resetLabel, onReset, extraBadge, blocked, control, stacked = false, inline = false, controlId, rowClick }) {
	const { t } = useTranslation();
	const reset = modified && onReset && resetLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		variant: "ghost",
		size: "icon",
		"aria-label": resetLabel,
		title: resetLabel,
		onClick: (event) => {
			event.stopPropagation();
			event.preventDefault();
			onReset();
			if (controlId) requestAnimationFrame(() => document.getElementById(controlId)?.focus());
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
			"aria-hidden": true,
			className: "text-muted-foreground"
		})
	});
	const text = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 flex-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-x-2 gap-y-1",
				children: [
					controlId && !rowClick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: controlId,
						className: "text-body font-medium",
						children: label
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-body font-medium",
						children: label
					}),
					extraBadge,
					modified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: t("dash.settings.modified") }),
					unsaved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: "warning",
						children: t("dash.settings.unsaved")
					})
				]
			}),
			(description || defaultText) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-0.5 text-caption text-muted-foreground",
				children: [
					description,
					description && defaultText ? " " : "",
					defaultText && t("dash.settings.default", { value: defaultText })
				]
			}),
			blocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-caption text-warning",
				children: blocked
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		onClick: rowClick,
		className: cn("@container flex min-w-0 gap-x-3 gap-y-2 p-3", stacked ? "flex-col" : inline ? "flex-row items-center" : "flex-col @md:flex-row @md:items-center", rowClick && "cursor-pointer"),
		children: stacked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 items-start gap-2",
			children: [text, reset]
		}), control] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [text, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex shrink-0 items-center gap-2",
			children: [reset, control]
		})] })
	});
}
function RowGroup({ title, children, actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0",
		children: [(title || actions) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-2 flex flex-wrap items-center justify-between gap-2 px-1",
			children: [title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-caption font-medium text-muted-foreground",
				children: title
			}), actions]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "divide-y rounded-xl border bg-card shadow-card dark:shadow-none",
			children
		})]
	});
}
function WorkspaceGate({ children }) {
	const { t } = useTranslation();
	const { workspace } = useApp();
	if (workspace.state.status === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-busy": true,
		className: "grid min-h-48 place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, { label: t("dash.device.loadingSettings") })
	});
	if (workspace.state.status === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
		tone: "critical",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: workspace.reload,
			children: t("dash.common.retry")
		}),
		children: t("dash.device.loadFailed", { error: workspace.state.error })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var RESULT_TONES = {
	ok: "neutral",
	rejected: "critical",
	unreachable: "warning"
};
function SaveBar() {
	const { t } = useTranslation();
	const { workspace, fleet } = useApp();
	const selfName = useSelfName();
	const [also, setAlso] = (0, import_react.useState)([]);
	const { target, dirty, invalid, saving, results } = workspace;
	(0, import_react.useEffect)(() => setAlso([]), [target.id]);
	const candidates = [...target.self ? [] : [{
		id: "self",
		name: selfName ? t("dash.device.thisNamed", { name: selfName }) : t("dash.device.thisDevice"),
		reachable: true
	}], ...fleet.fleet?.devices.filter((entry) => entry.paired && entry.id !== target.id) ?? []];
	if (dirty === 0 && !results) return null;
	const toggle = (id, checked) => setAlso((list) => checked ? [...list, id] : list.filter((entry) => entry !== id));
	const nameOf = (id, name) => name ?? (id === "self" ? selfName ?? t("dash.device.thisDevice") : id.slice(0, 8));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "sticky bottom-0 z-20 -mx-4 mt-8 border-t bg-card px-[max(1rem,env(safe-area-inset-left))] py-3 max-md:pointer-coarse:bottom-[calc(3.5rem+env(safe-area-inset-bottom))]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-6xl flex-col gap-3",
			children: [
				results && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: "flex flex-col gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-caption font-medium text-muted-foreground",
							children: t("dash.save.resultsTitle")
						}), dirty === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: workspace.clearResults,
							children: t("dash.common.dismiss")
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-col gap-1",
						children: results.map((result) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-body",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: nameOf(result.id, result.name)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: RESULT_TONES[result.result],
									children: t(`dash.save.result.${result.result}`)
								}),
								result.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 text-caption text-muted-foreground",
									children: result.reason
								})
							]
						}, result.id))
					})]
				}),
				dirty > 0 && candidates.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "float-left mr-1 text-caption text-muted-foreground",
						children: t("dash.save.alsoApply")
					}), candidates.map((candidate) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "relative inline-flex min-h-7 items-center gap-2 text-body any-pointer-coarse:min-h-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: also.includes(candidate.id),
							onChange: (event) => toggle(candidate.id, event.target.checked),
							className: "size-4 accent-primary"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: candidate.reachable ? candidate.name : t("dash.device.unreachableNamed", { name: candidate.name }) })]
					}, candidate.id))]
				}),
				dirty > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-x-3 gap-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-live": "polite",
						className: cn("text-body", invalid.length ? "text-warning" : "text-muted-foreground"),
						children: invalid.length ? t("dash.save.invalid", { count: invalid.length }) : t("dash.save.unsaved", { count: dirty })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: workspace.discard,
							disabled: saving,
							className: "pointer-coarse:flex-3 sm:pointer-coarse:flex-none",
							children: t("dash.save.discard")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "primary",
							loading: saving,
							disabled: invalid.length > 0,
							onClick: () => workspace.save(also),
							className: "pointer-coarse:flex-7 sm:pointer-coarse:flex-none",
							children: also.length ? t("dash.save.saveMany", { count: also.length + 1 }) : t("dash.save.save")
						})]
					})]
				})
			]
		})
	});
}
// web/src/screens/PushFormat.tsx
var TOPIC = /^[A-Za-z0-9_-]{1,64}$/;
var TAG = /^[^,\s]{1,64}$/;
var TITLE_MAX = 250;
var BODY_MAX = 2e3;
var PUSH_KEYS = [
	"pushNotification",
	"ntfyServer",
	"ntfyTopic",
	"pushFormat"
];
var PRIORITIES = [
	1,
	2,
	3,
	4,
	5
];
var same$1 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function useRowState(path) {
	const { meta, workspace } = useApp();
	if (workspace.state.status !== "ready") throw new Error("workspace not ready");
	const { draft, saved } = workspace.state;
	const value = readPath(draft, path);
	return {
		value,
		modified: !same$1(value, readPath(meta.defaults, path)),
		unsaved: !same$1(value, readPath(saved, path)),
		set: (next) => workspace.setDraft((current) => writePath(current, path, next)),
		reset: () => workspace.setDraft((current) => writePath(current, path, readPath(meta.defaults, path)))
	};
}
function templateError(text, max, required, t) {
	if (required && text.trim() === "") return t("dash.push.error.required");
	if (text.length > max) return t("dash.push.error.length", { max });
	const [unknown] = unknownPlaceholders(text);
	return unknown ? t("dash.push.error.placeholder", { name: `{${unknown}}` }) : null;
}
function DeliveryRows() {
	const { t } = useTranslation();
	const { workspace } = useApp();
	const push = useRowState(["pushNotification"]);
	const server = useRowState(["ntfyServer"]);
	const topic = useRowState(["ntfyTopic"]);
	const draft = workspace.state.draft;
	const missingTopic = draft.ntfyTopic === "" && draft.pushNotification !== "off";
	(0, import_react.useEffect)(() => {
		workspace.setInvalid("pushTopic", missingTopic);
	}, [missingTopic]);
	const subscribeUrl = `${draft.ntfyServer}/${draft.ntfyTopic}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RowGroup, {
		title: t("dash.push.delivery"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.pushNotification.label"),
				description: draft.ntfyTopic ? t("dash.push.field.pushNotification.help", { url: subscribeUrl }) : t("dash.push.field.pushNotification.helpNoTopic"),
				defaultText: t("dash.push.field.pushNotification.option.off"),
				modified: push.modified,
				unsaved: push.unsaved,
				onReset: push.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.pushNotification.label"),
					value: t("dash.push.field.pushNotification.option.off")
				}),
				blocked: missingTopic ? t("dash.push.needsTopic") : null,
				controlId: "push-mode",
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					id: "push-mode",
					value: draft.pushNotification,
					disabled: draft.ntfyTopic === "" && draft.pushNotification === "off",
					onChange: (event) => push.set(event.target.value),
					className: FIELD,
					children: [
						"off",
						"final",
						"all"
					].map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: option,
						children: t(`dash.push.field.pushNotification.option.${option}`)
					}, option))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.ntfyServer.label"),
				description: t("dash.push.field.ntfyServer.help"),
				defaultText: "https://ntfy.sh",
				modified: server.modified,
				unsaved: server.unsaved,
				onReset: server.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.ntfyServer.label"),
					value: "https://ntfy.sh"
				}),
				controlId: "ntfy-server",
				stacked: true,
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					id: "ntfy-server",
					value: String(server.value),
					onCommit: server.set,
					onValidity: (invalid) => workspace.setInvalid("ntfyServer", invalid),
					validate: (text) => /^https?:\/\/[^\s/?#]+[^\s?#]*$/i.test(text) ? null : t("dash.push.error.server")
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.ntfyTopic.label"),
				description: t("dash.push.field.ntfyTopic.help"),
				defaultText: t("dash.common.none"),
				modified: topic.modified,
				unsaved: topic.unsaved,
				onReset: topic.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.ntfyTopic.label"),
					value: t("dash.common.none")
				}),
				controlId: "ntfy-topic",
				stacked: true,
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					id: "ntfy-topic",
					value: String(topic.value),
					placeholder: t("dash.push.field.ntfyTopic.placeholder"),
					onCommit: topic.set,
					onValidity: (invalid) => workspace.setInvalid("ntfyTopic", invalid),
					validate: (text) => text === "" || TOPIC.test(text) ? null : t("dash.push.error.topic")
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TokenRow, {})
		]
	});
}
function TokenRow() {
	const { t } = useTranslation();
	const { workspace } = useApp();
	const notify = useToast();
	const targetName = useTargetName();
	const [token, setToken] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const ready = workspace.state;
	const local = workspace.target.self;
	const send = async (value) => {
		setPending(value === null ? "clear" : "save");
		setError(null);
		try {
			const { ntfyTokenSet } = await api.put("api/ntfy-token", { token: value });
			workspace.syncSaved(ready.saved, { ntfyTokenSet });
			setToken("");
			notify(t(value === null ? "dash.push.token.cleared" : "dash.push.token.saved"));
		} catch (failure) {
			setError(errorText(failure));
		} finally {
			setPending(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
		label: t("dash.push.token.label"),
		description: local ? t("dash.push.token.help") : t("dash.push.token.peer", { name: targetName ?? t("dash.device.unknown") }),
		extraBadge: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			tone: ready.ntfyTokenSet ? "primary" : "neutral",
			children: t(ready.ntfyTokenSet ? "dash.push.token.set" : "dash.push.token.notSet")
		}),
		controlId: "ntfy-token",
		stacked: true,
		control: local ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "ntfy-token",
						type: "password",
						autoComplete: "off",
						spellCheck: false,
						value: token,
						placeholder: "tk_…",
						onChange: (event) => setToken(event.target.value),
						onKeyDown: (event) => event.key === "Enter" && token.trim() && send(token.trim()),
						className: cn(FIELD, "min-w-0 flex-1 basis-48 font-mono")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						loading: pending === "save",
						disabled: !token.trim() || pending !== null,
						onClick: () => send(token.trim()),
						children: t("dash.push.token.save")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						loading: pending === "clear",
						disabled: !ready.ntfyTokenSet || pending !== null,
						onClick: () => send(null),
						children: t("dash.push.token.clear")
					})
				]
			}), error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-caption text-destructive",
				children: error
			})]
		}) : null
	});
}
function ChipsEditor({ draft }) {
	const { t } = useTranslation();
	const { meta, workspace } = useApp();
	const chips = draft.pushFormat.chips;
	const order = [...chips, ...meta.chips.filter((id) => !chips.includes(id))];
	const host = useSampleHost();
	const context = {
		project: translator(draft.language)("push.testProject"),
		host
	};
	const setChips = (next) => workspace.setDraft((current) => writePath(current, ["pushFormat", "chips"], next));
	const move = (index, step) => {
		const next = [...chips];
		[next[index], next[index + step]] = [next[index + step], next[index]];
		setChips(next);
	};
	const empty = chips.length === 0;
	(0, import_react.useEffect)(() => {
		workspace.setInvalid("pushChips", empty);
	}, [empty]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2 px-3 pb-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "divide-y rounded-lg border",
			children: order.map((id) => {
				const index = chips.indexOf(id);
				const included = index !== -1;
				const sample = renderChips([id], SAMPLE_BROKE, context, draft) || "—";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex min-w-0 items-center gap-2 px-2.5 py-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-w-0 flex-1 items-center gap-2.5 py-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: included,
								onChange: (event) => setChips(event.target.checked ? [...chips, id] : chips.filter((chip) => chip !== id)),
								className: "size-4 shrink-0 accent-primary"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("shrink-0 text-body", !included && "text-muted-foreground"),
								children: t(`dash.push.chip.${id}`)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 truncate font-mono text-caption text-muted-foreground",
								children: sample
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							"aria-label": t("dash.push.moveUp", { name: t(`dash.push.chip.${id}`) }),
							disabled: !included || index === 0,
							onClick: () => move(index, -1),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { "aria-hidden": true })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							"aria-label": t("dash.push.moveDown", { name: t(`dash.push.chip.${id}`) }),
							disabled: !included || index === chips.length - 1,
							onClick: () => move(index, 1),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { "aria-hidden": true })
						})]
					})]
				}, id);
			})
		}), empty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "text-caption text-destructive",
			children: t("dash.push.error.noChips")
		})]
	});
}
function useSampleHost() {
	const selfName = useSelfName();
	return (useTargetName() ?? selfName ?? "laptop").split(".")[0];
}
function FormatRows({ draft }) {
	const { t } = useTranslation();
	const { meta, workspace } = useApp();
	const mode = useRowState(["pushFormat", "mode"]);
	const title = useRowState(["pushFormat", "title"]);
	const body = useRowState(["pushFormat", "body"]);
	const tags = useRowState(["pushFormat", "tags"]);
	const priority = useRowState(["pushFormat", "priority"]);
	const lastField = (0, import_react.useRef)(null);
	const titleId = (0, import_react.useId)();
	const bodyId = (0, import_react.useId)();
	const titleError = templateError(draft.pushFormat.title, TITLE_MAX, false, t);
	const bodyError = draft.pushFormat.mode === "template" ? templateError(draft.pushFormat.body, BODY_MAX, true, t) : null;
	const defaultTitle = translator(draft.language)("push.defaultTitle");
	(0, import_react.useEffect)(() => {
		workspace.setInvalid("pushTitle", titleError !== null);
		workspace.setInvalid("pushBody", bodyError !== null);
	}, [titleError, bodyError]);
	const insert = (name) => {
		const field = lastField.current ?? document.getElementById(draft.pushFormat.mode === "template" ? bodyId : titleId);
		if (!field) return;
		const isBody = field.id === bodyId;
		const current = isBody ? draft.pushFormat.body : draft.pushFormat.title;
		const start = field.selectionStart ?? current.length;
		const end = field.selectionEnd ?? current.length;
		const token = `{${name}}`;
		(isBody ? body : title).set(current.slice(0, start) + token + current.slice(end));
		requestAnimationFrame(() => {
			field.focus();
			field.setSelectionRange(start + token.length, start + token.length);
		});
	};
	const placeholderList = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-caption text-muted-foreground",
			children: t("dash.push.placeholders")
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-1.5",
			children: meta.placeholders.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onMouseDown: (event) => event.preventDefault(),
				onClick: () => insert(name),
				title: t(`dash.push.placeholder.${name}`),
				className: "relative touch-hit h-6 rounded-md border bg-muted px-1.5 font-mono text-micro text-foreground outline-hidden transition hover:bg-foreground/7 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-safe:active:scale-[0.917] any-pointer-coarse:h-8 any-pointer-coarse:px-2",
				children: `{${name}}`
			}, name))
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RowGroup, {
		title: t("dash.push.message"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.mode.label"),
				description: t("dash.push.field.mode.help"),
				defaultText: t("dash.push.field.mode.option.chips"),
				modified: mode.modified,
				unsaved: mode.unsaved,
				onReset: mode.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.mode.label"),
					value: t("dash.push.field.mode.option.chips")
				}),
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
					label: t("dash.push.field.mode.label"),
					value: draft.pushFormat.mode,
					onChange: mode.set,
					options: ["chips", "template"].map((option) => ({
						value: option,
						label: t(`dash.push.field.mode.option.${option}`)
					}))
				})
			}),
			draft.pushFormat.mode === "chips" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-3 pt-3 pb-2 text-caption text-muted-foreground",
				children: t("dash.push.chipsHelp")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipsEditor, { draft })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.body.label"),
				description: t("dash.push.field.body.help"),
				defaultText: "{line}",
				modified: body.modified,
				unsaved: body.unsaved,
				onReset: body.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.body.label"),
					value: "{line}"
				}),
				controlId: bodyId,
				stacked: true,
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: bodyId,
							rows: 3,
							value: draft.pushFormat.body,
							spellCheck: false,
							"aria-invalid": bodyError ? true : void 0,
							"aria-describedby": bodyError ? `${bodyId}-error` : void 0,
							onFocus: (event) => lastField.current = event.currentTarget,
							onChange: (event) => body.set(event.target.value),
							className: cn(FIELD, "h-auto max-h-48 min-h-20 w-full py-1.5 font-mono any-pointer-coarse:h-auto")
						}),
						bodyError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: `${bodyId}-error`,
							role: "alert",
							className: "text-caption text-destructive",
							children: bodyError
						}),
						placeholderList
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.title.label"),
				description: t("dash.push.field.title.help"),
				defaultText: defaultTitle,
				modified: title.modified,
				unsaved: title.unsaved,
				onReset: title.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.title.label"),
					value: defaultTitle
				}),
				controlId: titleId,
				stacked: true,
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: titleId,
							type: "text",
							value: draft.pushFormat.title,
							placeholder: defaultTitle,
							spellCheck: false,
							"aria-invalid": titleError ? true : void 0,
							"aria-describedby": titleError ? `${titleId}-error` : void 0,
							onFocus: (event) => lastField.current = event.currentTarget,
							onChange: (event) => title.set(event.target.value),
							className: cn(FIELD, "w-full font-mono")
						}),
						titleError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: `${titleId}-error`,
							role: "alert",
							className: "text-caption text-destructive",
							children: titleError
						}),
						draft.pushFormat.mode === "chips" && placeholderList
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.tags.label"),
				description: t("dash.push.field.tags.help"),
				defaultText: "warning",
				modified: tags.modified,
				unsaved: tags.unsaved,
				onReset: tags.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.tags.label"),
					value: "warning"
				}),
				controlId: "push-tags",
				stacked: true,
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					id: "push-tags",
					value: draft.pushFormat.tags.join(", "),
					placeholder: "warning, robot",
					onValidity: (invalid) => workspace.setInvalid("pushTags", invalid),
					validate: (text) => {
						const list = text.split(/[\s,]+/).filter(Boolean);
						return list.length <= 10 && list.every((tag) => TAG.test(tag)) ? null : t("dash.push.error.tags");
					},
					onCommit: (text) => tags.set(text.split(/[\s,]+/).filter(Boolean))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
				label: t("dash.push.field.priority.label"),
				description: t("dash.push.field.priority.help"),
				defaultText: t("dash.push.priority.3"),
				modified: priority.modified,
				unsaved: priority.unsaved,
				onReset: priority.reset,
				resetLabel: t("dash.settings.reset", {
					label: t("dash.push.field.priority.label"),
					value: t("dash.push.priority.3")
				}),
				controlId: "push-priority",
				control: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					id: "push-priority",
					value: draft.pushFormat.priority,
					onChange: (event) => priority.set(Number(event.target.value)),
					className: FIELD,
					children: PRIORITIES.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: level,
						children: `${level} · ${t(`dash.push.priority.${level}`)}`
					}, level))
				})
			})
		]
	});
}
function PreviewCard({ draft }) {
	const { t } = useTranslation();
	const { meta, workspace } = useApp();
	const notify = useToast();
	const host = useSampleHost();
	const targetName = useTargetName();
	const [sending, setSending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const content = pushContent(SAMPLE_BROKE, {
		project: translator(draft.language)("push.testProject"),
		host
	}, draft);
	const ready = workspace.state;
	const unsavedPush = PUSH_KEYS.some((key) => key in changedPatch(ready.saved, draft));
	const language = meta.languages.find(({ code }) => code === draft.language)?.name ?? draft.language;
	const blocked = !workspace.target.self ? t("dash.push.test.peer", { name: targetName ?? t("dash.device.unknown") }) : unsavedPush ? t("dash.push.test.unsaved") : ready.saved.ntfyTopic === "" ? t("dash.push.test.noTopic") : null;
	const test = async () => {
		setSending(true);
		setError(null);
		try {
			const { url } = await api.post("api/test-push");
			notify(t("dash.push.test.sent", { url }));
		} catch (failure) {
			setError(errorText(failure));
		} finally {
			setSending(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"aria-labelledby": "push-preview-title",
		className: "p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "push-preview-title",
					className: "text-caption font-medium text-muted-foreground",
					children: t("dash.push.preview.title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-caption text-muted-foreground",
					children: t("dash.push.preview.note", { language })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-live": "polite",
				className: "rounded-lg border bg-background p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "min-w-0 text-body font-semibold wrap-anywhere",
							children: content.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 text-micro text-muted-foreground",
							children: t("dash.push.preview.now")
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-body whitespace-pre-wrap wrap-anywhere",
						children: content.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-center gap-1.5",
						children: [content.tags.map((tag) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: tag }, tag)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							tone: content.priority >= 4 ? "warning" : "neutral",
							children: t("dash.push.preview.priority", {
								level: content.priority,
								name: t(`dash.push.priority.${content.priority}`)
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						loading: sending,
						disabled: blocked !== null,
						onClick: test,
						className: "self-start",
						children: t("dash.push.test.button")
					}),
					blocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-caption text-muted-foreground",
						children: blocked
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
						tone: "critical",
						children: error
					})
				]
			})
		]
	});
}
function PushBody() {
	const { workspace } = useApp();
	if (workspace.state.status !== "ready") return null;
	const { draft } = workspace.state;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "@container",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_20rem] @3xl:items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeliveryRows, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormatRows, { draft })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "@3xl:sticky @3xl:top-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewCard, { draft })
			})]
		})
	});
}
function PushFormat({ device }) {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-[calc(100dvh-4rem)] flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-title font-semibold",
					children: t("dash.push.title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceSwitcher, { device })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushBody, {}) })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveBar, {})
		]
	});
}
// web/src/components/Scatter.tsx
var HEIGHT = 240;
var MARGIN = {
	top: 12,
	right: 12,
	bottom: 28,
	left: 52
};
var MIN_SPAN_MS = 3e5;
var DRAG_PX = 6;
var HIT_PX = 10;
var RADIUS = 5;
var MINUTE = 6e4;
var DAY = 864e5;
var TIME_STEPS = [
	MINUTE,
	5 * MINUTE,
	10 * MINUTE,
	15 * MINUTE,
	30 * MINUTE,
	60 * MINUTE,
	120 * MINUTE,
	180 * MINUTE,
	360 * MINUTE,
	720 * MINUTE,
	DAY
];
var SHAPES = {
	expired: {
		path: (r) => `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`,
		hollow: false
	},
	compaction: {
		path: (r) => `M${-r * .85},${-r * .85}h${r * 1.7}v${r * 1.7}h${-r * 1.7}z`,
		hollow: false
	},
	tools: {
		path: (r) => `M0,${-r * 1.1}L${r},${r * .75}H${-r}z`,
		hollow: false
	},
	model: {
		path: (r) => `M0,${-r * 1.15}L${r * 1.15},0L0,${r * 1.15}L${-r * 1.15},0z`,
		hollow: false
	},
	effort: {
		path: (r) => `M0,${r * 1.1}L${r},${-r * .75}H${-r}z`,
		hollow: false
	},
	account: {
		path: (r) => `M${-r * .35},${-r}h${r * .7}v${r * .65}h${r * .65}v${r * .7}h${-r * .65}v${r * .65}h${-r * .7}v${-r * .65}h${-r * .65}v${-r * .7}h${r * .65}z`,
		hollow: false
	},
	system: {
		path: (r) => `M${-r},${-r * .6}L${-r * .6},${-r}L0,${-r * .4}L${r * .6},${-r}L${r},${-r * .6}L${r * .4},0L${r},${r * .6}L${r * .6},${r}L0,${r * .4}L${-r * .6},${r}L${-r},${r * .6}L${-r * .4},0z`,
		hollow: false
	},
	edited: {
		path: (r) => `M0,${-r * 1.1}L${r * 1.1},0L0,${r * 1.1}L${-r * 1.1},0z`,
		hollow: true
	},
	first: {
		path: (r) => `M${-r * .9},0a${r * .9},${r * .9} 0 1,0 ${1.8 * r},0a${r * .9},${r * .9} 0 1,0 ${-1.8 * r},0`,
		hollow: true
	},
	unknown: {
		path: (r) => `M${-r * .8},${-r * .8}h${r * 1.6}v${r * 1.6}h${-r * 1.6}z`,
		hollow: true
	}
};
function CauseMark({ kind, size = 12 }) {
	const shape = SHAPES[kind] ?? SHAPES.unknown;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		"aria-hidden": true,
		width: size,
		height: size,
		viewBox: "-7 -7 14 14",
		className: "shrink-0 overflow-visible",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: shape.path(5),
			fill: shape.hollow ? "none" : `var(--cause-${kind})`,
			stroke: `var(--cause-${kind})`,
			strokeWidth: shape.hollow ? 1.75 : .5
		})
	});
}
function niceStep(max, count) {
	const raw = max / count;
	const magnitude = 10 ** Math.floor(Math.log10(raw));
	return [
		1,
		2,
		2.5,
		5,
		10
	].map((factor) => factor * magnitude).find((step) => step >= raw) ?? 10 * magnitude;
}
function timeTicks(from, to, width) {
	const step = TIME_STEPS.find((candidate) => (to - from) / candidate <= Math.max(2, width / 90)) ?? DAY;
	const ticks = [];
	const start = new Date(from);
	if (step >= DAY) {
		for (let day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1); day.getTime() <= to; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) ticks.push(day.getTime());
		return {
			step,
			ticks
		};
	}
	const midnight = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
	for (let tick = midnight + Math.ceil((from - midnight) / step) * step; tick <= to; tick += step) ticks.push(tick);
	return {
		step,
		ticks
	};
}
function Scatter({ points, domain, language, selected, label, onZoom, onSelect }) {
	const wrapper = (0, import_react.useRef)(null);
	const [width, setWidth] = (0, import_react.useState)(0);
	const [drag, setDrag] = (0, import_react.useState)(null);
	const [hover, setHover] = (0, import_react.useState)(null);
	(0, import_react.useLayoutEffect)(() => {
		const element = wrapper.current;
		if (!element) return;
		setWidth(Math.max(240, element.clientWidth));
		const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.floor(entry.contentRect.width))));
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	const [from, to] = domain;
	const plotWidth = width - MARGIN.left - MARGIN.right;
	const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
	const visible = points.filter((point) => point.x >= from && point.x <= to);
	const maxY = Math.max(1, ...visible.map((point) => point.y));
	const yStep = niceStep(maxY, 4);
	const yMax = Math.ceil(maxY / yStep) * yStep;
	const yTicks = Array.from({ length: Math.round(yMax / yStep) + 1 }, (_, index) => index * yStep);
	const xOf = (time) => MARGIN.left + (time - from) / (to - from) * plotWidth;
	const yOf = (value) => MARGIN.top + plotHeight - value / yMax * plotHeight;
	const timeAt = (px) => from + (Math.min(Math.max(px, MARGIN.left), MARGIN.left + plotWidth) - MARGIN.left) / plotWidth * (to - from);
	const { step, ticks } = timeTicks(from, to, plotWidth);
	const compact = new Intl.NumberFormat(language, {
		notation: "compact",
		maximumFractionDigits: 1
	});
	const span = to - from;
	const timeLabel = (tick) => {
		const date = new Date(tick);
		const atMidnight = date.getHours() === 0 && date.getMinutes() === 0;
		if (step >= DAY || atMidnight && span <= 2 * DAY) return new Intl.DateTimeFormat(language, {
			month: "short",
			day: "numeric"
		}).format(date);
		if (span > 2 * DAY) return new Intl.DateTimeFormat(language, {
			weekday: "short",
			hour: "numeric"
		}).format(date);
		return new Intl.DateTimeFormat(language, {
			hour: "2-digit",
			minute: "2-digit"
		}).format(date);
	};
	const localX = (event) => event.clientX - event.currentTarget.getBoundingClientRect().left;
	const localY = (event) => event.clientY - event.currentTarget.getBoundingClientRect().top;
	const nearest = (x, y) => {
		let best = null;
		let distance = HIT_PX;
		for (const point of visible) {
			const d = Math.hypot(xOf(point.x) - x, yOf(point.y) - y);
			if (d <= distance) {
				best = point;
				distance = d;
			}
		}
		return best;
	};
	const down = (event) => {
		event.currentTarget.setPointerCapture(event.pointerId);
		setDrag({
			start: localX(event),
			current: localX(event)
		});
	};
	const moveTo = (event) => {
		if (drag) setDrag({
			...drag,
			current: localX(event)
		});
		else if (event.pointerType === "mouse") setHover(nearest(localX(event), localY(event)));
	};
	const up = (event) => {
		if (!drag) return;
		const end = localX(event);
		setDrag(null);
		if (Math.abs(end - drag.start) >= DRAG_PX) {
			const a = timeAt(Math.min(drag.start, end));
			const b = timeAt(Math.max(drag.start, end));
			const middle = (a + b) / 2;
			onZoom(b - a >= MIN_SPAN_MS ? [a, b] : [middle - MIN_SPAN_MS / 2, middle + MIN_SPAN_MS / 2]);
			return;
		}
		const hit = nearest(end, localY(event));
		if (hit) {
			onSelect(hit.id);
			return;
		}
		if (span / 2 < MIN_SPAN_MS) return;
		const center = timeAt(end);
		const half = span / 4;
		const start = Math.min(Math.max(center - half, from), to - 2 * half);
		onZoom([start, start + 2 * half]);
	};
	const tooltipLeft = hover ? Math.min(Math.max(xOf(hover.x) - 90, 0), width - 180) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: wrapper,
		className: "relative w-full select-none",
		style: { height: HEIGHT },
		children: [width > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			role: "img",
			"aria-label": label,
			width,
			height: HEIGHT,
			className: "block overflow-visible",
			children: [
				yTicks.map((tick) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: MARGIN.left,
					x2: MARGIN.left + plotWidth,
					y1: yOf(tick),
					y2: yOf(tick),
					stroke: "var(--border)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: MARGIN.left - 8,
					y: yOf(tick),
					dy: "0.32em",
					textAnchor: "end",
					className: "fill-muted-foreground font-mono text-micro tabular-nums",
					children: compact.format(tick)
				})] }, tick)),
				ticks.map((tick) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: xOf(tick),
					x2: xOf(tick),
					y1: MARGIN.top + plotHeight,
					y2: MARGIN.top + plotHeight + 4,
					stroke: "var(--border)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: xOf(tick),
					y: MARGIN.top + plotHeight + 18,
					textAnchor: "middle",
					className: "fill-muted-foreground font-mono text-micro tabular-nums",
					children: timeLabel(tick)
				})] }, tick)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: MARGIN.left,
					x2: MARGIN.left + plotWidth,
					y1: MARGIN.top + plotHeight,
					y2: MARGIN.top + plotHeight,
					stroke: "var(--input)"
				}),
				visible.map((point) => {
					const shape = SHAPES[point.kind] ?? SHAPES.unknown;
					const isSelected = point.id === selected;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						transform: `translate(${xOf(point.x)},${yOf(point.y)})`,
						children: [isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							r: 10,
							fill: "none",
							stroke: "var(--foreground)",
							strokeWidth: 1.5
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: shape.path(RADIUS),
							fill: shape.hollow ? "var(--card)" : `var(--cause-${point.kind})`,
							stroke: `var(--cause-${point.kind})`,
							strokeWidth: shape.hollow ? 1.75 : .75
						})]
					}, point.id);
				}),
				drag && Math.abs(drag.current - drag.start) >= DRAG_PX && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: Math.max(MARGIN.left, Math.min(drag.start, drag.current)),
					y: MARGIN.top,
					width: Math.min(Math.abs(drag.current - drag.start), plotWidth),
					height: plotHeight,
					fill: "var(--primary)",
					fillOpacity: .12,
					stroke: "var(--primary)",
					strokeOpacity: .5
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: MARGIN.left,
					y: MARGIN.top,
					width: plotWidth,
					height: plotHeight,
					fill: "transparent",
					className: "cursor-crosshair touch-pan-y",
					onPointerDown: down,
					onPointerMove: moveTo,
					onPointerUp: up,
					onPointerCancel: () => setDrag(null),
					onPointerLeave: () => setHover(null)
				})
			]
		}), hover && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": true,
			className: "pointer-events-none absolute z-10 w-45 rounded-md border bg-popover p-2 text-caption text-popover-foreground shadow-card dark:shadow-none",
			style: {
				left: tooltipLeft,
				top: Math.max(0, yOf(hover.y) - 72)
			},
			children: hover.title.split("\n").map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: index === 0 ? "font-medium" : "font-mono text-muted-foreground",
				children: line
			}, index))
		})]
	});
}
// web/src/report.mjs
var HOUR_MS = 36e5;
var CAUSE_KINDS = Object.freeze([
	"expired",
	"compaction",
	"tools",
	"model",
	"effort",
	"account",
	"system",
	"edited",
	"first",
	"unknown"
]);
var WINDOWS = Object.freeze({
	"6h": 6 * HOUR_MS,
	"24h": 24 * HOUR_MS,
	"7d": 168 * HOUR_MS
});
var GATEWAY_EXPLAINS = /* @__PURE__ */ new Set(["unknown", "first"]);
var knownKind = (cause) => typeof cause?.kind === "string" && CAUSE_KINDS.includes(cause.kind);
function entryCauses(entry) {
	const local = knownKind(entry.cause) ? entry.cause : { kind: "unknown" };
	const fromGateway = Array.isArray(entry.gateway?.causes) ? entry.gateway.causes.filter(knownKind) : [];
	if (GATEWAY_EXPLAINS.has(local.kind) && fromGateway.length) return fromGateway.map((cause) => ({
		...cause,
		source: "gateway"
	}));
	return [{
		...local,
		source: "local"
	}];
}
var arrow = (from, to) => from || to ? `${from ?? "?"} → ${to ?? "?"}` : "";
var names = (list, sign) => Array.isArray(list) ? list.map((name) => `${sign}${name}`) : [];
function changeText(cause, t) {
	switch (cause.kind) {
		case "expired": return Number.isFinite(cause.gapMs) && Number.isFinite(cause.lifetimeMs) ? `${durationText(cause.gapMs, t)} > ${durationText(cause.lifetimeMs, t)}` : "";
		case "tools": return [...names(cause.added, "+"), ...names(cause.removed, "−")].join(" ");
		case "model": return arrow(cause.from && shortModel(cause.from), cause.to && shortModel(cause.to));
		case "effort":
		case "account": return arrow(cause.from, cause.to);
		default: return "";
	}
}
function describeBreak(entry, t) {
	const causes = entryCauses(entry);
	return {
		kind: causes[0].kind,
		source: causes[0].source,
		label: causes.map((cause) => t(`dash.report.cause.${cause.kind}.label`)).join(", "),
		change: causes.map((cause) => changeText(cause, t)).filter(Boolean).join(" · "),
		causes
	};
}
function gatewayFacts(gateway, t) {
	if (!gateway) return [];
	const facts = [];
	if (gateway.responseModel) facts.push({
		label: t("dash.report.detail.responseModel"),
		value: shortModel(gateway.responseModel)
	});
	if (gateway.cacheTtl) facts.push({
		label: t("dash.report.detail.cacheTtl"),
		value: String(gateway.cacheTtl)
	});
	if (gateway.accountChanged !== null && gateway.accountChanged !== void 0) {
		const value = gateway.accountChanged ? arrow(gateway.prevAccount, gateway.account) || t("dash.common.yes") : t("dash.common.no");
		facts.push({
			label: t("dash.report.detail.accountChanged"),
			value
		});
	}
	return facts;
}
function gatewayNotice(gateway, t) {
	switch (gateway?.mode) {
		case "off": return {
			tone: "info",
			text: t("dash.report.gateway.off")
		};
		case "unreachable": return {
			tone: "warning",
			text: t("dash.report.gateway.unreachable", { reason: gateway.reason ?? "" })
		};
		case "error": return {
			tone: "warning",
			text: t("dash.report.gateway.error", { reason: gateway.reason ?? "" })
		};
		default: return null;
	}
}
function countTotals(total) {
	let responses = 0;
	let breaks = 0;
	for (const bucket of Object.values(total ?? {})) {
		responses += bucket.responses;
		breaks += bucket.breaks;
	}
	return {
		responses,
		breaks,
		rate: responses ? breaks / responses : null
	};
}
function causeTable(rows) {
	const groups = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const group = groups.get(row.kind) ?? {
			kind: row.kind,
			count: 0,
			written: 0,
			fromGateway: 0
		};
		group.count += 1;
		group.written += Number.isFinite(row.entry.write) ? row.entry.write : 0;
		if (row.source === "gateway") group.fromGateway += 1;
		groups.set(row.kind, group);
	}
	return CAUSE_KINDS.filter((kind) => groups.has(kind)).map((kind) => groups.get(kind));
}
// web/src/screens/Report.tsx
var rowId = (entry) => `${entry.device}:${entry.responseId ?? entry.at}`;
function Report({ route }) {
	const { t, i18n } = useTranslation();
	const language = i18n.language;
	const windowParam = route.params.get("window") ?? "24h";
	const windowKey = Object.hasOwn(WINDOWS, windowParam) ? windowParam : "24h";
	const [data, setData] = (0, import_react.useState)({ status: "loading" });
	const [generation, setGeneration] = (0, import_react.useState)(0);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [open, setOpen] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		const until = Date.now();
		const since = until - WINDOWS[windowKey];
		const query = `since=${encodeURIComponent(new Date(since).toISOString())}`;
		setData({ status: "loading" });
		Promise.all([api.get(`api/fleet/history?${query}`), api.get(`api/fleet/counts?${query}`)]).then(([history, counts]) => current && setData({
			status: "ready",
			history,
			counts,
			since,
			until
		})).catch((failure) => current && setData({
			status: "error",
			error: errorText(failure)
		}));
		return () => {
			current = false;
		};
	}, [windowKey, generation]);
	const setParams = (params, replace = false) => navigate(href(["report"], {
		window: windowKey === "24h" ? null : windowKey,
		from: route.params.get("from"),
		to: route.params.get("to"),
		...params
	}), { replace });
	const header = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex flex-wrap items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-title font-semibold",
			children: t("dash.report.title")
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label: t("dash.report.window"),
				value: windowKey,
				onChange: (next) => navigate(href(["report"], { window: next === "24h" ? null : next })),
				options: Object.keys(WINDOWS).map((key) => ({
					value: key,
					label: t(`dash.report.windowOption.${key}`)
				}))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				size: "icon",
				"aria-label": t("dash.report.refresh"),
				title: t("dash.report.refresh"),
				loading: data.status === "loading",
				onClick: () => setGeneration((value) => value + 1),
				children: data.status !== "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { "aria-hidden": true })
			})]
		})]
	});
	if (data.status === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [header, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-busy": true,
		className: "grid min-h-64 place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, { label: t("dash.report.loading") })
	})] });
	if (data.status === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [header, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
		tone: "critical",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => setGeneration((value) => value + 1),
			children: t("dash.common.retry")
		}),
		children: t("dash.report.failed", { error: data.error })
	})] });
	const { history, counts, since, until } = data;
	const zoomFrom = Number(route.params.get("from"));
	const zoomTo = Number(route.params.get("to"));
	const zoomed = Number.isFinite(zoomFrom) && Number.isFinite(zoomTo) && zoomFrom > 0 && zoomTo > zoomFrom;
	const domain = zoomed ? [Math.max(since, zoomFrom), Math.min(until, zoomTo)] : [since, until];
	const rows = history.entries.filter((entry) => Date.parse(entry.at) >= since).map((entry) => ({
		entry,
		id: rowId(entry),
		time: Date.parse(entry.at),
		...describeBreak(entry, t)
	}));
	const inRange = rows.filter((row) => row.time >= domain[0] && row.time <= domain[1]);
	const totals = countTotals(counts.total);
	const number = new Intl.NumberFormat(language);
	const percent = new Intl.NumberFormat(language, {
		style: "percent",
		maximumFractionDigits: 2
	});
	const timeFormat = new Intl.DateTimeFormat(language, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	});
	const unreachable = [...new Map([...history.unreachable, ...counts.unreachable].map((device) => [device.id, device])).values()];
	const gateway = gatewayNotice(history.gateway, t);
	const devices = new Set(rows.map((row) => row.entry.device));
	const points = rows.filter((row) => Number.isFinite(row.entry.write)).map((row) => ({
		id: row.id,
		x: row.time,
		y: row.entry.write,
		kind: row.kind,
		title: [
			row.label,
			timeFormat.format(row.time),
			t("dash.report.tokensWritten", { value: number.format(row.entry.write) }),
			...devices.size > 1 ? [row.entry.deviceName] : []
		].join("\n")
	}));
	const table = causeTable(inRange);
	const kinds = [...new Set(rows.map((row) => row.kind))];
	const select = (id) => {
		setSelected(id);
		setOpen(id);
		requestAnimationFrame(() => document.getElementById(`break-${id}`)?.scrollIntoView({
			block: "nearest",
			behavior: "smooth"
		}));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 pb-8",
		children: [
			header,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-body text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-foreground tabular-nums",
						children: number.format(totals.responses)
					}),
					" ",
					t("dash.report.responses", { count: totals.responses }),
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-foreground tabular-nums",
						children: number.format(totals.breaks)
					}),
					" ",
					t("dash.report.breaks", { count: totals.breaks }),
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-foreground tabular-nums",
						children: totals.rate === null ? "—" : percent.format(totals.rate)
					}),
					" ",
					t("dash.report.breakRate")
				]
			}),
			unreachable.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
				tone: "warning",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col gap-0.5",
					children: unreachable.map((device) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: t("dash.report.unreachable", {
						name: device.name,
						reason: device.reason
					}) }, device.id))
				})
			}),
			gateway && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
				tone: gateway.tone,
				children: gateway.text
			}),
			totals.breaks > rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-caption text-muted-foreground",
				children: t("dash.report.partial", {
					shown: number.format(rows.length),
					total: number.format(totals.breaks)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				"aria-labelledby": "chart-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					id: "chart-title",
					title: t("dash.report.chart.title"),
					actions: zoomed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-caption text-muted-foreground tabular-nums",
						children: `${timeFormat.format(domain[0])} – ${timeFormat.format(domain[1])}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setParams({
							from: null,
							to: null
						}),
						children: t("dash.report.chart.reset")
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-3",
					children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "grid min-h-40 place-items-center text-body text-muted-foreground",
						children: t("dash.report.empty", { window: t(`dash.report.windowLong.${windowKey}`) })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scatter, {
						points,
						domain,
						language,
						selected,
						label: t("dash.report.chart.label", {
							count: inRange.length,
							from: timeFormat.format(domain[0]),
							to: timeFormat.format(domain[1])
						}),
						onZoom: ([from, to]) => setParams({
							from: String(Math.round(from)),
							to: String(Math.round(to))
						}),
						onSelect: select
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-wrap gap-x-3 gap-y-1",
							children: kinds.map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-1.5 text-caption",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CauseMark, { kind }), t(`dash.report.cause.${kind}.label`)]
							}, kind))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-caption text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pointer-coarse:hidden",
								children: t("dash.report.chart.helpMouse")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden pointer-coarse:inline",
								children: t("dash.report.chart.helpTouch")
							})]
						})]
					})] })
				})]
			}),
			rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				"aria-labelledby": "causes-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					id: "causes-title",
					title: t("dash.report.causes.title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative overflow-x-auto overscroll-x-contain",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-body",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b text-left text-caption text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-2 font-medium",
									children: t("dash.report.causes.cause")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-2 text-right font-medium",
									children: t("dash.report.causes.count")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-4 py-2 text-right font-medium",
									children: t("dash.report.causes.written")
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y",
							children: [table.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 3,
								className: "px-4 py-3 text-muted-foreground",
								children: t("dash.report.emptyRange")
							}) }), table.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "align-top",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-4 py-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 font-medium",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CauseMark, { kind: group.kind }), t(`dash.report.cause.${group.kind}.label`)]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-caption text-muted-foreground",
												children: t(`dash.report.cause.${group.kind}.description`)
											}),
											group.fromGateway > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-0.5 text-caption text-muted-foreground",
												children: t("dash.report.causes.fromGateway", { count: group.fromGateway })
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2 text-right font-mono tabular-nums",
										children: number.format(group.count)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2 text-right font-mono tabular-nums",
										children: number.format(group.written)
									})
								]
							}, group.kind))]
						})]
					})
				})]
			}),
			rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				"aria-labelledby": "breaks-title",
				className: "@container",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					id: "breaks-title",
					title: t("dash.report.list.title", { count: inRange.length })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative overflow-x-auto overscroll-x-contain",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-body",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b text-left text-caption text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "w-8 px-2 py-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sr-only",
										children: t("dash.report.list.details")
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-2 py-2 font-medium whitespace-nowrap",
									children: t("dash.report.list.time")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-2 py-2 font-medium",
									children: t("dash.report.list.cause")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "px-2 py-2 text-right font-medium",
									children: t("dash.report.list.written")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "hidden px-2 py-2 font-medium @2xl:table-cell",
									children: t("dash.report.list.device")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									className: "hidden px-4 py-2 font-medium @3xl:table-cell",
									children: t("dash.report.list.change")
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [inRange.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "px-4 py-3 text-muted-foreground",
							children: t("dash.report.emptyRange")
						}) }), inRange.map((row) => {
							const expanded = open === row.id;
							const entry = row.entry;
							const facts = gatewayFacts(entry.gateway, t);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								id: `break-${row.id}`,
								onClick: () => setOpen(expanded ? null : row.id),
								className: cn("cursor-pointer border-b align-top transition-colors hover:bg-accent", selected === row.id && "bg-primary/10 dark:bg-primary/14"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2 py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-expanded": expanded,
											"aria-label": t("dash.report.list.toggle", { time: timeFormat.format(row.time) }),
											onClick: (event) => {
												event.stopPropagation();
												setOpen(expanded ? null : row.id);
											},
											className: "relative touch-hit grid size-6 place-items-center rounded-md text-muted-foreground outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50",
											children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
												"aria-hidden": true,
												className: "size-4"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
												"aria-hidden": true,
												className: "size-4"
											})
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2 py-2 font-mono tabular-nums @md:whitespace-nowrap",
										children: timeFormat.format(row.time)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-2 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex h-5 items-center",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CauseMark, { kind: row.kind })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "min-w-0",
												children: [row.label, row.source === "gateway" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													tone: "primary",
													className: "ml-1.5 align-[1px]",
													children: t("dash.report.fromGateway")
												})]
											})]
										}), row.change && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 font-mono text-caption text-muted-foreground wrap-anywhere @3xl:hidden",
											children: row.change
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-2 py-2 text-right font-mono tabular-nums",
										children: entry.write === null ? "—" : number.format(entry.write)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "hidden px-2 py-2 whitespace-nowrap @2xl:table-cell",
										children: entry.deviceName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "hidden px-4 py-2 font-mono text-caption @3xl:table-cell",
										children: row.change || "—"
									})
								]
							}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b bg-muted/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 5,
									className: "px-2 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
										className: "grid grid-cols-[repeat(auto-fit,minmax(min(12rem,100%),1fr))] gap-x-4 gap-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.device"),
												value: entry.deviceName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.model"),
												value: entry.model ?? "—",
												mono: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.tokens"),
												value: t("dash.report.detail.tokensValue", {
													read: entry.read === null ? "—" : number.format(entry.read),
													write: entry.write === null ? "—" : number.format(entry.write)
												}),
												mono: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.hit"),
												value: entry.hit === null ? "—" : `${entry.hit}%`,
												mono: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.project"),
												value: entry.project ?? "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.cause"),
												value: `${row.label} (${t(row.source === "gateway" ? "dash.report.detail.sourceGateway" : "dash.report.detail.sourceLocal")})`
											}),
											row.source === "gateway" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.localCause"),
												value: entry.causeText
											}),
											row.change && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.list.change"),
												value: row.change,
												mono: true
											}),
											facts.map((fact) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: fact.label,
												value: fact.value,
												mono: true
											}, fact.label)),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.push"),
												value: entry.push ?? "—"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, {
												label: t("dash.report.detail.responseId"),
												value: entry.responseId ?? "—",
												mono: true
											})
										]
									})
								})]
							})] }, row.id);
						})] })]
					})
				})]
			})
		]
	});
}
function Detail({ label, value, mono = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-caption text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: cn("text-body wrap-anywhere", mono && "font-mono"),
			children: value
		})]
	});
}
// web/src/theme.ts
var THEMES = [
	"system",
	"light",
	"dark"
];
var STORAGE_KEY = "cache-notice.theme";
var darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");
function storedTheme() {
	try {
		const value = localStorage.getItem(STORAGE_KEY);
		return THEMES.includes(value) ? value : "system";
	} catch {
		return "system";
	}
}
function applyTheme(theme) {
	document.documentElement.classList.toggle("dark", theme === "dark" || theme === "system" && darkQuery().matches);
}
function useThemeState() {
	const [theme, setTheme] = (0, import_react.useState)(storedTheme);
	(0, import_react.useEffect)(() => {
		applyTheme(theme);
		if (theme !== "system") return;
		const query = darkQuery();
		const follow = () => applyTheme("system");
		query.addEventListener("change", follow);
		return () => query.removeEventListener("change", follow);
	}, [theme]);
	const choose = (next) => {
		try {
			if (next === "system") localStorage.removeItem(STORAGE_KEY);
			else localStorage.setItem(STORAGE_KEY, next);
		} catch {}
		setTheme(next);
	};
	return [theme, choose];
}
var ThemeContext = (0, import_react.createContext)(["system", () => {}]);
function ThemeProvider({ children }) {
	return (0, import_react.createElement)(ThemeContext.Provider, { value: useThemeState() }, children);
}
var useTheme = () => (0, import_react.useContext)(ThemeContext);
// web/src/screens/settings-defs.ts
var CATEGORIES = [
	"notices",
	"appearance",
	"rule",
	"dashboard"
];
var MAX_TOKENS = 1e8;
var needsNotices = (draft) => draft.enabled ? null : "enabled";
var needsResponseLines = (draft) => !draft.enabled ? "enabled" : draft.responseLines === "off" ? "responseLines" : null;
var DEFS = [
	{
		id: "enabled",
		path: ["enabled"],
		category: "notices",
		control: { kind: "checkbox" }
	},
	{
		id: "responseLines",
		path: ["responseLines"],
		category: "notices",
		control: {
			kind: "select",
			options: [
				"breaks",
				"all",
				"off"
			]
		},
		blockedBy: needsNotices
	},
	{
		id: "notifyOnToolResponses",
		path: ["notifyOnToolResponses"],
		category: "notices",
		control: { kind: "checkbox" },
		blockedBy: needsResponseLines
	},
	{
		id: "notifyOnFinalResponse",
		path: ["notifyOnFinalResponse"],
		category: "notices",
		control: { kind: "checkbox" },
		blockedBy: needsResponseLines
	},
	{
		id: "turnSummary",
		path: ["turnSummary"],
		category: "notices",
		control: {
			kind: "select",
			options: [
				"off",
				"end",
				"every"
			]
		},
		blockedBy: needsNotices
	},
	{
		id: "theme",
		path: [],
		category: "appearance",
		control: { kind: "theme" }
	},
	{
		id: "language",
		path: ["language"],
		category: "appearance",
		control: { kind: "language" }
	},
	{
		id: "format",
		path: ["format"],
		category: "appearance",
		control: {
			kind: "segmented",
			options: ["detailed", "compact"]
		}
	},
	{
		id: "breakBelowPercent",
		path: ["breakBelowPercent"],
		category: "rule",
		control: {
			kind: "number",
			min: 1,
			max: 100,
			suffix: "%"
		}
	},
	{
		id: "minReusableTokens",
		path: ["minReusableTokens"],
		category: "rule",
		control: {
			kind: "number",
			min: 0,
			max: MAX_TOKENS
		}
	},
	{
		id: "minRewrittenTokens",
		path: ["minRewrittenTokens"],
		category: "rule",
		control: {
			kind: "number",
			min: 0,
			max: MAX_TOKENS
		}
	},
	{
		id: "ignoreModels",
		path: ["ignoreModels"],
		category: "rule",
		control: {
			kind: "lines",
			maxLines: 50,
			maxLength: 200
		}
	},
	{
		id: "history",
		path: ["history"],
		category: "dashboard",
		control: { kind: "checkbox" }
	},
	{
		id: "autoStart",
		path: ["server", "autoStart"],
		category: "dashboard",
		control: { kind: "checkbox" }
	}
];
// web/src/screens/Settings.tsx
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var PREVIEW_CATEGORIES = ["notices", "appearance"];
function useDefState() {
	const { meta, workspace } = useApp();
	const [theme] = useTheme();
	if (workspace.state.status !== "ready") return null;
	const { saved, draft, keys } = workspace.state;
	return {
		draft,
		value: (def) => def.control.kind === "theme" ? theme : readPath(draft, def.path),
		modified: (def) => def.control.kind === "theme" ? theme !== "system" : !same(readPath(draft, def.path), readPath(meta.defaults, def.path)),
		unsaved: (def) => def.control.kind !== "theme" && !same(readPath(draft, def.path), readPath(saved, def.path)),
		supported: (def) => def.control.kind === "theme" || keys === null || keys.includes(def.path[0])
	};
}
function useLabels() {
	const { t } = useTranslation();
	const { meta } = useApp();
	const optionLabel = (def, option) => t(`dash.settings.field.${def.id}.option.${option}`);
	const valueText = (def, value) => {
		switch (def.control.kind) {
			case "checkbox": return t(value ? "dash.common.on" : "dash.common.off");
			case "select":
			case "segmented": return optionLabel(def, String(value));
			case "language": return meta.languages.find(({ code }) => code === value)?.name ?? String(value);
			case "number": return `${Number(value).toLocaleString()}${def.control.suffix ?? ""}`;
			case "lines": return value.length ? value.join(", ") : t("dash.common.none");
			case "theme": return t(`dash.settings.field.theme.option.${value}`);
		}
	};
	const defaultValue = (def) => def.control.kind === "theme" ? "system" : readPath(meta.defaults, def.path);
	return {
		optionLabel,
		valueText,
		defaultValue,
		label: (def) => t(`dash.settings.field.${def.id}.label`)
	};
}
function DefRow({ def, showPath = false }) {
	const { t } = useTranslation();
	const { workspace } = useApp();
	const [, setTheme] = useTheme();
	const state = useDefState();
	const labels = useLabels();
	const targetName = useTargetLabel();
	if (!state) return null;
	const controlId = `setting-${def.id}`;
	const value = state.value(def);
	const supported = state.supported(def);
	const blockedKey = supported ? def.blockedBy?.(state.draft) ?? null : null;
	const disabled = !supported || blockedKey !== null;
	const label = labels.label(def);
	const set = (next) => {
		if (def.control.kind === "theme") setTheme(next);
		else workspace.setDraft((draft) => writePath(draft, def.path, next));
	};
	const reset = () => set(labels.defaultValue(def));
	const validity = (invalid) => workspace.setInvalid(def.id, invalid);
	const defaultText = labels.valueText(def, labels.defaultValue(def));
	const blocked = !supported ? t("dash.settings.unsupported", { name: targetName }) : blockedKey ? t(`dash.settings.blocked.${blockedKey}`) : null;
	const description = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [showPath && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "text-foreground",
		children: [t(`dash.settings.category.${def.category}`), " › "]
	}), t(`dash.settings.field.${def.id}.help`)] });
	let control;
	switch (def.control.kind) {
		case "checkbox":
			control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: controlId,
				type: "checkbox",
				checked: Boolean(value),
				disabled,
				onChange: (event) => set(event.target.checked),
				onClick: (event) => event.stopPropagation(),
				className: "size-4 accent-primary"
			});
			break;
		case "select":
			control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				id: controlId,
				value: String(value),
				disabled,
				onChange: (event) => set(event.target.value),
				className: cn(FIELD, "max-w-full"),
				children: def.control.options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: option,
					children: labels.optionLabel(def, option)
				}, option))
			});
			break;
		case "language":
			control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSelect, {
				id: controlId,
				value: String(value),
				disabled,
				onChange: set
			});
			break;
		case "segmented":
			control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label,
				value: String(value),
				disabled,
				onChange: set,
				options: def.control.options.map((option) => ({
					value: option,
					label: labels.optionLabel(def, option)
				}))
			});
			break;
		case "theme":
			control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label,
				value: String(value),
				onChange: set,
				options: THEMES.map((option) => ({
					value: option,
					label: labels.optionLabel(def, option)
				}))
			});
			break;
		case "number":
			control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
				id: controlId,
				value: Number(value),
				min: def.control.min,
				max: def.control.max,
				suffix: def.control.suffix,
				disabled,
				onCommit: set,
				onValidity: validity
			});
			break;
		case "lines": control = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinesField, {
			id: controlId,
			value,
			maxLines: def.control.maxLines,
			maxLength: def.control.maxLength,
			disabled,
			onCommit: set,
			onValidity: validity,
			placeholder: t("dash.settings.field.ignoreModels.placeholder")
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
		label,
		description,
		defaultText,
		modified: state.modified(def),
		unsaved: state.unsaved(def),
		onReset: disabled ? void 0 : reset,
		resetLabel: t("dash.settings.reset", {
			label,
			value: defaultText
		}),
		extraBadge: def.control.kind === "theme" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: t("dash.settings.thisBrowser") }) : void 0,
		blocked,
		control,
		controlId,
		stacked: def.control.kind === "lines",
		inline: def.control.kind === "checkbox",
		rowClick: def.control.kind === "checkbox" && !disabled ? () => set(!value) : void 0
	});
}
function LanguageSelect({ id, value, disabled, onChange }) {
	const { meta } = useApp();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		id,
		value,
		disabled,
		onChange: (event) => onChange(event.target.value),
		className: FIELD,
		children: meta.languages.map(({ code, name }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: code,
			lang: code,
			children: name
		}, code))
	});
}
function useTargetLabel() {
	const { t } = useTranslation();
	const { fleet, workspace } = useApp();
	if (workspace.target.self) return t("dash.device.thisDevice");
	return fleet.fleet?.devices.find((entry) => entry.id === workspace.target.id)?.name ?? t("dash.device.unknown");
}
function ChatPreview({ draft }) {
	const { t } = useTranslation();
	const lines = previewLines(draft.format, draft.language);
	const shown = draft.enabled ? {
		breaks: [lines.broke],
		all: [
			lines.kept,
			lines.low,
			lines.broke
		],
		off: []
	}[draft.responseLines] : [];
	if (draft.enabled && draft.turnSummary === "every") shown.push(lines.running);
	if (draft.enabled && draft.turnSummary !== "off") shown.push(lines.turn);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		"aria-labelledby": "chat-preview-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 pt-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				id: "chat-preview-title",
				className: "text-caption font-medium text-muted-foreground",
				children: t("dash.settings.preview.title")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-caption text-muted-foreground",
				children: t("dash.settings.preview.note")
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-live": "polite",
			className: "p-3 font-mono text-caption whitespace-pre-wrap wrap-anywhere",
			children: shown.length ? shown.join("\n") : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-sans text-muted-foreground",
				children: t("dash.settings.preview.empty")
			})
		})]
	});
}
function InstallStatus() {
	const { t } = useTranslation();
	const [status, setStatus] = (0, import_react.useState)({ state: "loading" });
	(0, import_react.useEffect)(() => {
		api.get("api/status").then((data) => setStatus({
			state: "ready",
			data
		})).catch((failure) => setStatus({
			state: "error",
			error: errorText(failure)
		}));
	}, []);
	const line = (ok, label, path) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex min-w-0 items-start gap-2 text-body",
		children: [
			ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				"aria-label": t("dash.common.yes"),
				className: "mt-0.5 size-4 shrink-0 text-live"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
				"aria-label": t("dash.common.no"),
				className: "mt-0.5 size-4 shrink-0 text-muted-foreground"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "shrink-0",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
				className: "min-w-0 font-mono text-caption text-muted-foreground wrap-anywhere",
				children: path
			})
		]
	}, label);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowGroup, {
		title: t("dash.status.title"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"aria-busy": status.state === "loading" || void 0,
			className: "p-3",
			children: [
				status.state === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, {}),
				status.state === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-body text-destructive",
					children: t("dash.status.failed", { error: status.error })
				}),
				status.state === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "flex flex-col gap-1.5",
					children: [
						line(true, t("dash.status.plugin", { version: status.data.version }), status.data.root),
						status.data.t3.instances?.map((instance) => line(instance.wrapped, t(instance.enabled ? "cli.t3.instance" : "cli.t3.instanceOff", { name: instance.name }), instance.binaryPath)),
						status.data.t3.instances === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-caption text-muted-foreground",
							children: t("dash.status.t3Missing")
						})
					]
				})
			]
		})
	});
}
function matches(def, query, t) {
	const haystack = [
		t(`dash.settings.field.${def.id}.label`),
		t(`dash.settings.field.${def.id}.help`),
		t(`dash.settings.field.${def.id}.keywords`),
		t(`dash.settings.category.${def.category}`)
	].join(" ").toLowerCase();
	return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}
function SearchField({ query, device }) {
	const { t } = useTranslation();
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const focus = (event) => {
			const target = event.target;
			if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || target.closest("input, textarea, select, [contenteditable]")) return;
			event.preventDefault();
			ref.current?.focus();
		};
		window.addEventListener("keydown", focus);
		return () => window.removeEventListener("keydown", focus);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
				"aria-hidden": true,
				className: "pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref,
				type: "search",
				enterKeyHint: "search",
				value: query,
				"aria-label": t("dash.settings.search"),
				"aria-keyshortcuts": "/",
				placeholder: t("dash.settings.searchPlaceholder"),
				onChange: (event) => navigate(href(["settings"], {
					device,
					q: event.target.value
				}), { replace: true }),
				className: cn(FIELD, "w-full pr-9 pl-8")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
				"aria-hidden": true,
				className: "pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border bg-muted px-1.5 font-mono text-micro text-muted-foreground pointer-coarse:hidden",
				children: "/"
			})
		]
	});
}
function CategoryList({ active, atRoot, device, changedIn }) {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": t("dash.settings.categories"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "flex flex-col gap-0.5 rounded-xl border bg-card p-1 shadow-card dark:shadow-none",
			children: CATEGORIES.map((category) => {
				const count = changedIn(category);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: href(["settings", category], { device }),
					"aria-current": active === category && !atRoot ? "page" : void 0,
					className: cn("flex min-h-8 items-center gap-2 rounded-md px-2.5 py-1 text-body outline-hidden transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 any-pointer-coarse:min-h-11", active !== category ? "hover:bg-accent" : atRoot ? "hover:bg-accent @min-[600px]:bg-primary/10 @min-[600px]:font-medium @min-[600px]:dark:bg-primary/14" : "bg-primary/10 font-medium dark:bg-primary/14"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 flex-1",
							children: t(`dash.settings.category.${category}`)
						}),
						count > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-caption text-muted-foreground",
							children: t("dash.settings.changedCount", { count })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							"aria-hidden": true,
							className: "size-4 text-muted-foreground @min-[600px]:hidden"
						})
					]
				}) }, category);
			})
		})
	});
}
function BackLink({ device }) {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href: href(["settings"], { device }),
		className: "relative touch-hit -ml-1 inline-flex h-7 items-center gap-1 rounded-md px-1 text-body text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 @min-[600px]:hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
			"aria-hidden": true,
			className: "size-4"
		}), t("dash.settings.allCategories")]
	});
}
function SettingsBody({ route, device }) {
	const { t } = useTranslation();
	const { meta, workspace } = useApp();
	const state = useDefState();
	if (!state || workspace.state.status !== "ready") return null;
	const query = route.params.get("q")?.trim() ?? "";
	const segment = route.path[1];
	const view = segment === "changed" ? "changed" : CATEGORIES.includes(segment) ? segment : "notices";
	const atRoot = segment === void 0 && query === "";
	const changed = DEFS.filter((def) => state.modified(def));
	const changedIn = (category) => changed.filter((def) => def.category === category).length;
	let column;
	if (query) {
		const found = DEFS.filter((def) => matches(def, query, t));
		column = found.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowGroup, {
			title: t("dash.settings.results", { count: found.length }),
			children: found.map((def) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DefRow, {
				def,
				showPath: true
			}, def.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border bg-card p-4 text-body text-muted-foreground",
			children: t("dash.settings.noResults", { query })
		});
	} else if (view === "changed") column = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-title font-semibold",
				children: t("dash.settings.changedTitle")
			}),
			changed.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border bg-card p-4 text-body text-muted-foreground",
				children: t("dash.settings.changedEmpty")
			}),
			CATEGORIES.filter((category) => changedIn(category) > 0).map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowGroup, {
				title: t(`dash.settings.category.${category}`),
				children: changed.filter((def) => def.category === category).map((def) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DefRow, { def }, def.id))
			}, category))
		]
	});
	else column = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-title font-semibold",
					children: t(`dash.settings.category.${view}`)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: href(["settings", "changed"], { device }),
					className: "text-body text-primary underline-offset-2 outline-hidden hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50",
					children: t("dash.settings.showChanged")
				})]
			}),
			PREVIEW_CATEGORIES.includes(view) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatPreview, { draft: workspace.state.draft }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RowGroup, { children: DEFS.filter((def) => def.category === view).map((def) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DefRow, { def }, def.id)) }),
			view === "dashboard" && workspace.target.self && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallStatus, {}),
			view === "dashboard" && workspace.target.self && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-1 text-caption text-muted-foreground",
				children: t("dash.settings.file", { path: meta.path })
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "@container",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 @min-[600px]:grid-cols-[14rem_minmax(0,1fr)] @min-[600px]:items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn(!atRoot && "hidden @min-[600px]:block"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryList, {
					active: query ? null : view,
					atRoot,
					device,
					changedIn
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: cn("flex min-w-0 flex-col gap-3", atRoot && "hidden @min-[600px]:flex"),
				children: [!atRoot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackLink, { device }), column]
			})]
		})
	});
}
function SettingsScreen({ route, device }) {
	const { t } = useTranslation();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-[calc(100dvh-4rem)] flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-title font-semibold",
					children: t("dash.settings.title")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceSwitcher, { device })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchField, {
					query: route.params.get("q") ?? "",
					device
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceGate, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBody, {
					route,
					device
				}) })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveBar, {})
		]
	});
}
// web/src/components/Shell.tsx
var SCREENS = [
	"settings",
	"push",
	"report",
	"devices"
];
var ICONS = {
	settings: Settings2,
	push: BellRing,
	report: ChartScatter,
	devices: MonitorSmartphone
};
function useLinks(device) {
	return SCREENS.map((screen) => ({
		screen,
		href: href([screen], screen === "settings" || screen === "push" ? { device } : {}),
		Icon: ICONS[screen]
	}));
}
function NavList({ screen, device, onNavigate }) {
	const { t } = useTranslation();
	const { workspace } = useApp();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "flex flex-col gap-0.5",
		children: useLinks(device).map(({ screen: target, href: link, Icon }) => {
			const unsaved = workspace.dirty > 0 && (target === "settings" || target === "push");
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: link,
				onClick: onNavigate,
				"aria-current": target === screen ? "page" : void 0,
				className: cn("flex h-8 items-center gap-2 rounded-md px-2 text-body outline-hidden transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 any-pointer-coarse:h-11", target === screen ? "bg-primary/10 font-medium text-foreground dark:bg-primary/14" : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						"aria-hidden": true,
						className: "size-4 shrink-0"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1",
						children: t(`dash.nav.${target}`)
					}),
					unsaved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-label": t("dash.save.unsavedMark"),
						className: "size-1.5 rounded-full bg-warning forced-colors:bg-[CanvasText]"
					})
				]
			}) }, target);
		})
	});
}
function Brand({ version }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-12 shrink-0 items-center gap-2 px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-title font-semibold",
			children: "cache-notice"
		}), version && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-mono text-micro text-muted-foreground",
			children: version
		})]
	});
}
function NavSheet({ open, onClose, screen, device, version }) {
	const { t } = useTranslation();
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dialog", {
		ref,
		"aria-label": t("dash.nav.label"),
		onCancel: (event) => {
			event.preventDefault();
			onClose();
		},
		onClick: (event) => event.target === ref.current && onClose(),
		className: "m-0 h-dvh max-h-dvh w-64 max-w-[80%] border-r bg-sidebar p-0 text-sidebar-foreground backdrop:bg-black/40",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex h-12 items-center justify-between pr-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, { version }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				"aria-label": t("dash.common.close"),
				className: "relative touch-hit grid size-7 place-items-center rounded-md outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
					"aria-hidden": true,
					className: "size-4"
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "px-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavList, {
				screen,
				device,
				onNavigate: onClose
			})
		})]
	});
}
function Shell({ screen, device }) {
	const { t } = useTranslation();
	const { fleet } = useApp();
	const route = useRoute();
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const version = fleet.fleet?.devices.find((entry) => entry.self)?.version ?? null;
	const links = useLinks(device);
	(0, import_react.useEffect)(() => {
		window.scrollTo({ top: 0 });
	}, [screen]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh md:grid md:grid-cols-[14rem_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-0 hidden h-dvh flex-col border-r bg-sidebar text-sidebar-foreground md:flex",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, { version }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": t("dash.nav.label"),
					className: "px-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavList, {
						screen,
						device
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 flex h-12 items-center gap-2 border-b bg-background px-4 md:hidden",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMenuOpen(true),
							"aria-label": t("dash.nav.open"),
							className: "relative touch-hit -ml-1 grid size-7 place-items-center rounded-md outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
								"aria-hidden": true,
								className: "size-4"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-title font-semibold",
							children: "cache-notice"
						}),
						version && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-micro text-muted-foreground",
							children: version
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-4 max-md:pointer-coarse:pb-20",
					children: [
						screen === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsScreen, {
							route,
							device
						}),
						screen === "push" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PushFormat, { device }),
						screen === "report" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Report, { route }),
						screen === "devices" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Devices, {})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavSheet, {
				open: menuOpen,
				onClose: () => setMenuOpen(false),
				screen,
				device,
				version
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				"aria-label": t("dash.nav.label"),
				className: "fixed inset-x-0 bottom-0 z-30 hidden border-t bg-card px-[max(0.5rem,env(safe-area-inset-left))] pb-[env(safe-area-inset-bottom)] max-md:pointer-coarse:flex",
				children: links.map(({ screen: target, href: link, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: link,
					"aria-current": target === screen ? "page" : void 0,
					className: cn("flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-micro outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50", target === screen ? "font-medium text-primary" : "text-muted-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						"aria-hidden": true,
						className: "size-5"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "max-w-full truncate",
						children: t(`dash.tab.${target}`)
					})]
				}, target))
			})
		]
	});
}
// web/src/main.tsx
var DEVICE_SCREENS = ["settings", "push"];
function Boot() {
	const { t } = useTranslation();
	const route = useRoute();
	const [boot, setBoot] = (0, import_react.useState)({ status: "loading" });
	const screen = SCREENS.includes(route.path[0]) ? route.path[0] : "settings";
	const deviceParam = route.params.get("device");
	const [device, setDevice] = (0, import_react.useState)(DEVICE_SCREENS.includes(screen) ? deviceParam : null);
	(0, import_react.useEffect)(() => {
		if (DEVICE_SCREENS.includes(screen)) setDevice(deviceParam);
	}, [screen, deviceParam]);
	const load = (0, import_react.useCallback)(async () => {
		setBoot({ status: "loading" });
		try {
			const meta = await api.get("api/settings");
			await applyLanguage(meta.settings.language);
			setBoot({
				status: "ready",
				meta
			});
		} catch (failure) {
			setBoot({
				status: "error",
				error: errorText(failure)
			});
		}
	}, []);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		document.title = t("dash.title");
	}, [t, boot.status]);
	if (boot.status === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-dvh place-items-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spinner, { label: t("dash.boot.loading") })
	});
	if (boot.status === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid min-h-dvh place-items-center p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, {
			tone: "critical",
			className: "w-full max-w-md",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: load,
				children: t("dash.common.retry")
			}),
			children: t("dash.boot.failed", { error: boot.error })
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppProvider, {
		initial: boot.meta,
		deviceId: device,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
			screen,
			device
		})
	});
}
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(I18nextProvider, {
	i18n: ui,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boot, {}) }) })
}));
