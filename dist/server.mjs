import { createRequire as __createRequire } from "node:module";
const require = __createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/bonjour-service/dist/lib/utils/dns-equal.js
var require_dns_equal = __commonJS({
  "node_modules/bonjour-service/dist/lib/utils/dns-equal.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = dnsEqual;
    var capitalLetterRegex = /[A-Z]/g;
    function toLowerCase(input) {
      return input.toLowerCase();
    }
    function dnsEqual(a, b) {
      const aFormatted = a.replace(capitalLetterRegex, toLowerCase);
      const bFormatted = b.replace(capitalLetterRegex, toLowerCase);
      return aFormatted === bFormatted;
    }
  }
});

// node_modules/bonjour-service/dist/lib/dns-txt.js
var require_dns_txt = __commonJS({
  "node_modules/bonjour-service/dist/lib/dns-txt.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.DnsTxt = void 0;
    var DnsTxt = class {
      constructor(opts = {}) {
        this.binary = opts ? opts.binary : false;
      }
      encode(data2 = {}) {
        return Object.entries(data2).map(([key, value]) => {
          let item = `${key}=${value}`;
          return Buffer.from(item);
        });
      }
      decode(buffer) {
        var data2 = {};
        try {
          let format = buffer.toString();
          let parts = format.split(/=(.+)/);
          let key = parts[0];
          let value = parts[1];
          data2[key] = value;
        } catch (_) {
        }
        return data2;
      }
      decodeAll(buffer) {
        return buffer.filter((i) => i.length > 1).map((i) => this.decode(i)).reduce((prev, curr) => {
          var obj = prev;
          let [key] = Object.keys(curr);
          let [value] = Object.values(curr);
          obj[key] = value;
          return obj;
        }, {});
      }
    };
    exports.DnsTxt = DnsTxt;
    exports.default = DnsTxt;
  }
});

// node_modules/bonjour-service/dist/lib/service-types.js
var require_service_types = __commonJS({
  "node_modules/bonjour-service/dist/lib/service-types.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.toType = exports.toString = void 0;
    var Prefix = (name) => {
      return "_" + name;
    };
    var AllowedProp = (key) => {
      let keys = ["name", "protocol", "subtype"];
      return keys.includes(key);
    };
    var toString = (data2) => {
      let formatted = {
        name: data2.name,
        protocol: data2.protocol,
        subtype: data2.subtype
      };
      let entries = Object.entries(formatted);
      return entries.filter(([key, val]) => AllowedProp(key) && val !== void 0).reduce((prev, [key, val]) => {
        switch (typeof val) {
          case "object":
            val.map((i) => prev.push(Prefix(i)));
            break;
          default:
            prev.push(Prefix(val));
            break;
        }
        return prev;
      }, []).join(".");
    };
    exports.toString = toString;
    var toType = (string) => {
      let parts = string.split(".");
      let subtype;
      for (let i in parts) {
        if (parts[i][0] !== "_")
          continue;
        parts[i] = parts[i].slice(1);
      }
      if (parts.includes("sub")) {
        subtype = parts.shift();
        parts.shift();
      }
      return {
        name: parts.shift(),
        protocol: parts.shift() || null,
        subtype
      };
    };
    exports.toType = toType;
  }
});

// node_modules/bonjour-service/dist/lib/service.js
var require_service = __commonJS({
  "node_modules/bonjour-service/dist/lib/service.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Service = void 0;
    var os_1 = __importDefault(__require("os"));
    var dns_txt_1 = __importDefault(require_dns_txt());
    var events_1 = __require("events");
    var service_types_1 = require_service_types();
    var TLD = ".local";
    var Service = class extends events_1.EventEmitter {
      constructor(config, start, stop) {
        super();
        this.start = start;
        this.stop = stop;
        this.probe = true;
        this.published = false;
        this.activated = false;
        this.destroyed = false;
        this.txtService = new dns_txt_1.default();
        if (!config.name)
          throw new Error("ServiceConfig requires `name` property to be set");
        if (!config.type)
          throw new Error("ServiceConfig requires `type` property to be set");
        if (!config.port)
          throw new Error("ServiceConfig requires `port` property to be set");
        this.name = config.name.split(".").join("-");
        this.protocol = config.protocol || "tcp";
        this.type = (0, service_types_1.toString)({ name: config.type, protocol: this.protocol });
        this.port = config.port;
        this.host = config.host || os_1.default.hostname();
        this.fqdn = `${this.name}.${this.type}${TLD}`;
        this.txt = config.txt;
        this.subtypes = config.subtypes;
        this.disableIPv6 = !!config.disableIPv6;
      }
      records() {
        var records = [
          this.RecordPTR(this),
          this.RecordSRV(this),
          this.RecordTXT(this),
          this.RecordServicePTR(this)
        ];
        for (let subtype of this.subtypes || []) {
          records.push(this.RecordSubtypePTR(this, subtype));
        }
        let ifaces = Object.values(os_1.default.networkInterfaces());
        for (let iface of ifaces) {
          let addrs = iface;
          for (let addr of addrs) {
            if (addr.internal || addr.mac === "00:00:00:00:00:00")
              continue;
            switch (addr.family) {
              case "IPv4":
                records.push(this.RecordA(this, addr.address));
                break;
              case "IPv6":
                if (this.disableIPv6)
                  break;
                records.push(this.RecordAAAA(this, addr.address));
                break;
            }
          }
        }
        return records;
      }
      RecordPTR(service) {
        return {
          name: `${service.type}${TLD}`,
          type: "PTR",
          ttl: 28800,
          data: service.fqdn
        };
      }
      RecordServicePTR(service) {
        return {
          name: `_services._dns-sd._udp${TLD}`,
          type: "PTR",
          ttl: 120,
          data: `${service.type}${TLD}`
        };
      }
      RecordSubtypePTR(service, subtype) {
        return {
          name: `_${subtype}._sub.${service.type}${TLD}`,
          type: "PTR",
          ttl: 28800,
          data: `${service.name}.${service.type}${TLD}`
        };
      }
      RecordSRV(service) {
        return {
          name: service.fqdn,
          type: "SRV",
          ttl: 120,
          data: {
            port: service.port,
            target: service.host
          }
        };
      }
      RecordTXT(service) {
        return {
          name: service.fqdn,
          type: "TXT",
          ttl: 4500,
          data: this.txtService.encode(service.txt)
        };
      }
      RecordA(service, ip) {
        return {
          name: service.host,
          type: "A",
          ttl: 120,
          data: ip
        };
      }
      RecordAAAA(service, ip) {
        return {
          name: service.host,
          type: "AAAA",
          ttl: 120,
          data: ip
        };
      }
    };
    exports.Service = Service;
    exports.default = Service;
  }
});

// node_modules/bonjour-service/dist/lib/registry.js
var require_registry = __commonJS({
  "node_modules/bonjour-service/dist/lib/registry.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Registry = void 0;
    var dns_equal_1 = __importDefault(require_dns_equal());
    var service_1 = __importDefault(require_service());
    var REANNOUNCE_MAX_MS = 60 * 60 * 1e3;
    var REANNOUNCE_FACTOR = 3;
    var noop2 = function() {
    };
    var Registry = class {
      constructor(server) {
        this.services = [];
        this.server = server;
      }
      publish(config) {
        const configProbe = config.probe !== false;
        const service = new service_1.default(config, start.bind(null, this), stop.bind(null, this));
        function start(registry, { probe = configProbe } = {}) {
          if (service.activated)
            return;
          service.activated = true;
          registry.services.push(service);
          if (!(service instanceof service_1.default))
            return;
          if (probe) {
            registry.probe(registry.server.mdns, service, (exists2) => {
              if (exists2) {
                if (service.stop !== void 0)
                  service.stop();
                console.log(new Error("Service name is already in use on the network"));
                return;
              }
              registry.announce(registry.server, service);
            });
          } else {
            registry.announce(registry.server, service);
          }
        }
        function stop(registry, callback) {
          if (!callback)
            callback = noop2;
          if (!service.activated)
            return process.nextTick(callback);
          if (!(service instanceof service_1.default))
            return process.nextTick(callback);
          registry.teardown(registry.server, service, callback);
          const index = registry.services.indexOf(service);
          if (index !== -1)
            registry.services.splice(index, 1);
        }
        service.start();
        return service;
      }
      unpublishAll(callback) {
        this.teardown(this.server, this.services, callback);
        this.services = [];
      }
      destroy() {
        this.services.map((service) => service.destroyed = true);
      }
      probe(mdns, service, callback) {
        var sent = false;
        var retries = 0;
        var timer;
        const send2 = () => {
          if (!service.activated || service.destroyed)
            return;
          mdns.query(service.fqdn, "ANY", function() {
            sent = true;
            timer = setTimeout(++retries < 3 ? send2 : done, 250);
            timer.unref();
          });
        };
        const onresponse = (packet) => {
          if (!sent)
            return;
          if (packet.answers.some(matchRR) || packet.additionals.some(matchRR))
            done(true);
        };
        const matchRR = (rr) => {
          return (0, dns_equal_1.default)(rr.name, service.fqdn);
        };
        const done = (exists2) => {
          mdns.removeListener("response", onresponse);
          clearTimeout(timer);
          callback(!!exists2);
        };
        mdns.on("response", onresponse);
        setTimeout(send2, Math.random() * 250);
      }
      announce(server, service) {
        var delay = 1e3;
        var packet = service.records();
        server.register(packet);
        const broadcast = () => {
          if (!service.activated || service.destroyed)
            return;
          server.mdns.respond(packet, function() {
            if (!service.published) {
              service.activated = true;
              service.published = true;
              service.emit("up");
            }
            delay = delay * REANNOUNCE_FACTOR;
            if (delay < REANNOUNCE_MAX_MS && !service.destroyed) {
              setTimeout(broadcast, delay).unref();
            }
          });
        };
        broadcast();
      }
      teardown(server, services, callback) {
        if (!Array.isArray(services))
          services = [services];
        services = services.filter((service) => service.activated);
        var records = services.flatMap(function(service) {
          service.activated = false;
          var records2 = service.records();
          records2.forEach((record) => {
            record.ttl = 0;
          });
          return records2;
        });
        if (records.length === 0)
          return callback && process.nextTick(callback);
        server.unregister(records);
        server.mdns.respond(records, function() {
          services.forEach(function(service) {
            service.published = false;
          });
          if (typeof callback === "function") {
            callback.apply(null, arguments);
          }
        });
      }
    };
    exports.Registry = Registry;
    exports.default = Registry;
  }
});

// node_modules/dns-packet/types.js
var require_types = __commonJS({
  "node_modules/dns-packet/types.js"(exports) {
    "use strict";
    exports.toString = function(type) {
      switch (type) {
        case 1:
          return "A";
        case 10:
          return "NULL";
        case 28:
          return "AAAA";
        case 18:
          return "AFSDB";
        case 42:
          return "APL";
        case 257:
          return "CAA";
        case 60:
          return "CDNSKEY";
        case 59:
          return "CDS";
        case 37:
          return "CERT";
        case 5:
          return "CNAME";
        case 49:
          return "DHCID";
        case 32769:
          return "DLV";
        case 39:
          return "DNAME";
        case 48:
          return "DNSKEY";
        case 43:
          return "DS";
        case 55:
          return "HIP";
        case 13:
          return "HINFO";
        case 45:
          return "IPSECKEY";
        case 25:
          return "KEY";
        case 36:
          return "KX";
        case 29:
          return "LOC";
        case 15:
          return "MX";
        case 35:
          return "NAPTR";
        case 2:
          return "NS";
        case 47:
          return "NSEC";
        case 50:
          return "NSEC3";
        case 51:
          return "NSEC3PARAM";
        case 12:
          return "PTR";
        case 46:
          return "RRSIG";
        case 17:
          return "RP";
        case 24:
          return "SIG";
        case 6:
          return "SOA";
        case 99:
          return "SPF";
        case 33:
          return "SRV";
        case 44:
          return "SSHFP";
        case 32768:
          return "TA";
        case 249:
          return "TKEY";
        case 52:
          return "TLSA";
        case 250:
          return "TSIG";
        case 16:
          return "TXT";
        case 252:
          return "AXFR";
        case 251:
          return "IXFR";
        case 41:
          return "OPT";
        case 255:
          return "ANY";
      }
      return "UNKNOWN_" + type;
    };
    exports.toType = function(name) {
      switch (name.toUpperCase()) {
        case "A":
          return 1;
        case "NULL":
          return 10;
        case "AAAA":
          return 28;
        case "AFSDB":
          return 18;
        case "APL":
          return 42;
        case "CAA":
          return 257;
        case "CDNSKEY":
          return 60;
        case "CDS":
          return 59;
        case "CERT":
          return 37;
        case "CNAME":
          return 5;
        case "DHCID":
          return 49;
        case "DLV":
          return 32769;
        case "DNAME":
          return 39;
        case "DNSKEY":
          return 48;
        case "DS":
          return 43;
        case "HIP":
          return 55;
        case "HINFO":
          return 13;
        case "IPSECKEY":
          return 45;
        case "KEY":
          return 25;
        case "KX":
          return 36;
        case "LOC":
          return 29;
        case "MX":
          return 15;
        case "NAPTR":
          return 35;
        case "NS":
          return 2;
        case "NSEC":
          return 47;
        case "NSEC3":
          return 50;
        case "NSEC3PARAM":
          return 51;
        case "PTR":
          return 12;
        case "RRSIG":
          return 46;
        case "RP":
          return 17;
        case "SIG":
          return 24;
        case "SOA":
          return 6;
        case "SPF":
          return 99;
        case "SRV":
          return 33;
        case "SSHFP":
          return 44;
        case "TA":
          return 32768;
        case "TKEY":
          return 249;
        case "TLSA":
          return 52;
        case "TSIG":
          return 250;
        case "TXT":
          return 16;
        case "AXFR":
          return 252;
        case "IXFR":
          return 251;
        case "OPT":
          return 41;
        case "ANY":
          return 255;
        case "*":
          return 255;
      }
      if (name.toUpperCase().startsWith("UNKNOWN_")) return parseInt(name.slice(8));
      return 0;
    };
  }
});

// node_modules/dns-packet/rcodes.js
var require_rcodes = __commonJS({
  "node_modules/dns-packet/rcodes.js"(exports) {
    "use strict";
    exports.toString = function(rcode) {
      switch (rcode) {
        case 0:
          return "NOERROR";
        case 1:
          return "FORMERR";
        case 2:
          return "SERVFAIL";
        case 3:
          return "NXDOMAIN";
        case 4:
          return "NOTIMP";
        case 5:
          return "REFUSED";
        case 6:
          return "YXDOMAIN";
        case 7:
          return "YXRRSET";
        case 8:
          return "NXRRSET";
        case 9:
          return "NOTAUTH";
        case 10:
          return "NOTZONE";
        case 11:
          return "RCODE_11";
        case 12:
          return "RCODE_12";
        case 13:
          return "RCODE_13";
        case 14:
          return "RCODE_14";
        case 15:
          return "RCODE_15";
      }
      return "RCODE_" + rcode;
    };
    exports.toRcode = function(code) {
      switch (code.toUpperCase()) {
        case "NOERROR":
          return 0;
        case "FORMERR":
          return 1;
        case "SERVFAIL":
          return 2;
        case "NXDOMAIN":
          return 3;
        case "NOTIMP":
          return 4;
        case "REFUSED":
          return 5;
        case "YXDOMAIN":
          return 6;
        case "YXRRSET":
          return 7;
        case "NXRRSET":
          return 8;
        case "NOTAUTH":
          return 9;
        case "NOTZONE":
          return 10;
        case "RCODE_11":
          return 11;
        case "RCODE_12":
          return 12;
        case "RCODE_13":
          return 13;
        case "RCODE_14":
          return 14;
        case "RCODE_15":
          return 15;
      }
      return 0;
    };
  }
});

// node_modules/dns-packet/opcodes.js
var require_opcodes = __commonJS({
  "node_modules/dns-packet/opcodes.js"(exports) {
    "use strict";
    exports.toString = function(opcode) {
      switch (opcode) {
        case 0:
          return "QUERY";
        case 1:
          return "IQUERY";
        case 2:
          return "STATUS";
        case 3:
          return "OPCODE_3";
        case 4:
          return "NOTIFY";
        case 5:
          return "UPDATE";
        case 6:
          return "OPCODE_6";
        case 7:
          return "OPCODE_7";
        case 8:
          return "OPCODE_8";
        case 9:
          return "OPCODE_9";
        case 10:
          return "OPCODE_10";
        case 11:
          return "OPCODE_11";
        case 12:
          return "OPCODE_12";
        case 13:
          return "OPCODE_13";
        case 14:
          return "OPCODE_14";
        case 15:
          return "OPCODE_15";
      }
      return "OPCODE_" + opcode;
    };
    exports.toOpcode = function(code) {
      switch (code.toUpperCase()) {
        case "QUERY":
          return 0;
        case "IQUERY":
          return 1;
        case "STATUS":
          return 2;
        case "OPCODE_3":
          return 3;
        case "NOTIFY":
          return 4;
        case "UPDATE":
          return 5;
        case "OPCODE_6":
          return 6;
        case "OPCODE_7":
          return 7;
        case "OPCODE_8":
          return 8;
        case "OPCODE_9":
          return 9;
        case "OPCODE_10":
          return 10;
        case "OPCODE_11":
          return 11;
        case "OPCODE_12":
          return 12;
        case "OPCODE_13":
          return 13;
        case "OPCODE_14":
          return 14;
        case "OPCODE_15":
          return 15;
      }
      return 0;
    };
  }
});

// node_modules/dns-packet/classes.js
var require_classes = __commonJS({
  "node_modules/dns-packet/classes.js"(exports) {
    "use strict";
    exports.toString = function(klass) {
      switch (klass) {
        case 1:
          return "IN";
        case 2:
          return "CS";
        case 3:
          return "CH";
        case 4:
          return "HS";
        case 255:
          return "ANY";
      }
      return "UNKNOWN_" + klass;
    };
    exports.toClass = function(name) {
      switch (name.toUpperCase()) {
        case "IN":
          return 1;
        case "CS":
          return 2;
        case "CH":
          return 3;
        case "HS":
          return 4;
        case "ANY":
          return 255;
      }
      return 0;
    };
  }
});

// node_modules/dns-packet/optioncodes.js
var require_optioncodes = __commonJS({
  "node_modules/dns-packet/optioncodes.js"(exports) {
    "use strict";
    exports.toString = function(type) {
      switch (type) {
        // list at
        // https://www.iana.org/assignments/dns-parameters/dns-parameters.xhtml#dns-parameters-11
        case 1:
          return "LLQ";
        case 2:
          return "UL";
        case 3:
          return "NSID";
        case 5:
          return "DAU";
        case 6:
          return "DHU";
        case 7:
          return "N3U";
        case 8:
          return "CLIENT_SUBNET";
        case 9:
          return "EXPIRE";
        case 10:
          return "COOKIE";
        case 11:
          return "TCP_KEEPALIVE";
        case 12:
          return "PADDING";
        case 13:
          return "CHAIN";
        case 14:
          return "KEY_TAG";
        case 26946:
          return "DEVICEID";
      }
      if (type < 0) {
        return null;
      }
      return `OPTION_${type}`;
    };
    exports.toCode = function(name) {
      if (typeof name === "number") {
        return name;
      }
      if (!name) {
        return -1;
      }
      switch (name.toUpperCase()) {
        case "OPTION_0":
          return 0;
        case "LLQ":
          return 1;
        case "UL":
          return 2;
        case "NSID":
          return 3;
        case "OPTION_4":
          return 4;
        case "DAU":
          return 5;
        case "DHU":
          return 6;
        case "N3U":
          return 7;
        case "CLIENT_SUBNET":
          return 8;
        case "EXPIRE":
          return 9;
        case "COOKIE":
          return 10;
        case "TCP_KEEPALIVE":
          return 11;
        case "PADDING":
          return 12;
        case "CHAIN":
          return 13;
        case "KEY_TAG":
          return 14;
        case "DEVICEID":
          return 26946;
        case "OPTION_65535":
          return 65535;
      }
      const m = name.match(/_(\d+)$/);
      if (m) {
        return parseInt(m[1], 10);
      }
      return -1;
    };
  }
});

// node_modules/@leichtgewicht/ip-codec/index.cjs
var require_ip_codec = __commonJS({
  "node_modules/@leichtgewicht/ip-codec/index.cjs"(exports, module) {
    var ipCodec = (function(exports2) {
      "use strict";
      Object.defineProperty(exports2, "__esModule", {
        value: true
      });
      exports2.decode = decode;
      exports2.encode = encode;
      exports2.familyOf = familyOf;
      exports2.name = void 0;
      exports2.sizeOf = sizeOf;
      exports2.v6 = exports2.v4 = void 0;
      const v4Regex = /^(\d{1,3}\.){3,3}\d{1,3}$/;
      const v4Size = 4;
      const v6Regex = /^(::)?(((\d{1,3}\.){3}(\d{1,3}){1})?([0-9a-f]){0,4}:{0,2}){1,8}(::)?$/i;
      const v6Size = 16;
      const v4 = {
        name: "v4",
        size: v4Size,
        isFormat: (ip) => v4Regex.test(ip),
        encode(ip, buff, offset) {
          offset = ~~offset;
          buff = buff || new Uint8Array(offset + v4Size);
          const max = ip.length;
          let n = 0;
          for (let i = 0; i < max; ) {
            const c = ip.charCodeAt(i++);
            if (c === 46) {
              buff[offset++] = n;
              n = 0;
            } else {
              n = n * 10 + (c - 48);
            }
          }
          buff[offset] = n;
          return buff;
        },
        decode(buff, offset) {
          offset = ~~offset;
          return `${buff[offset++]}.${buff[offset++]}.${buff[offset++]}.${buff[offset]}`;
        }
      };
      exports2.v4 = v4;
      const v6 = {
        name: "v6",
        size: v6Size,
        isFormat: (ip) => ip.length > 0 && v6Regex.test(ip),
        encode(ip, buff, offset) {
          offset = ~~offset;
          let end = offset + v6Size;
          let fill = -1;
          let hexN = 0;
          let decN = 0;
          let prevColon = true;
          let useDec = false;
          buff = buff || new Uint8Array(offset + v6Size);
          for (let i = 0; i < ip.length; i++) {
            let c = ip.charCodeAt(i);
            if (c === 58) {
              if (prevColon) {
                if (fill !== -1) {
                  if (offset < end) buff[offset] = 0;
                  if (offset < end - 1) buff[offset + 1] = 0;
                  offset += 2;
                } else if (offset < end) {
                  fill = offset;
                }
              } else {
                if (useDec === true) {
                  if (offset < end) buff[offset] = decN;
                  offset++;
                } else {
                  if (offset < end) buff[offset] = hexN >> 8;
                  if (offset < end - 1) buff[offset + 1] = hexN & 255;
                  offset += 2;
                }
                hexN = 0;
                decN = 0;
              }
              prevColon = true;
              useDec = false;
            } else if (c === 46) {
              if (offset < end) buff[offset] = decN;
              offset++;
              decN = 0;
              hexN = 0;
              prevColon = false;
              useDec = true;
            } else {
              prevColon = false;
              if (c >= 97) {
                c -= 87;
              } else if (c >= 65) {
                c -= 55;
              } else {
                c -= 48;
                decN = decN * 10 + c;
              }
              hexN = (hexN << 4) + c;
            }
          }
          if (prevColon === false) {
            if (useDec === true) {
              if (offset < end) buff[offset] = decN;
              offset++;
            } else {
              if (offset < end) buff[offset] = hexN >> 8;
              if (offset < end - 1) buff[offset + 1] = hexN & 255;
              offset += 2;
            }
          } else if (fill === 0) {
            if (offset < end) buff[offset] = 0;
            if (offset < end - 1) buff[offset + 1] = 0;
            offset += 2;
          } else if (fill !== -1) {
            offset += 2;
            for (let i = Math.min(offset - 1, end - 1); i >= fill + 2; i--) {
              buff[i] = buff[i - 2];
            }
            buff[fill] = 0;
            buff[fill + 1] = 0;
            fill = offset;
          }
          if (fill !== offset && fill !== -1) {
            if (offset > end - 2) {
              offset = end - 2;
            }
            while (end > fill) {
              buff[--end] = offset < end && offset > fill ? buff[--offset] : 0;
            }
          } else {
            while (offset < end) {
              buff[offset++] = 0;
            }
          }
          return buff;
        },
        decode(buff, offset) {
          offset = ~~offset;
          let result = "";
          for (let i = 0; i < v6Size; i += 2) {
            if (i !== 0) {
              result += ":";
            }
            result += (buff[offset + i] << 8 | buff[offset + i + 1]).toString(16);
          }
          return result.replace(/(^|:)0(:0)*:0(:|$)/, "$1::$3").replace(/:{3,4}/, "::");
        }
      };
      exports2.v6 = v6;
      const name = "ip";
      exports2.name = name;
      function sizeOf(ip) {
        if (v4.isFormat(ip)) return v4.size;
        if (v6.isFormat(ip)) return v6.size;
        throw Error(`Invalid ip address: ${ip}`);
      }
      function familyOf(string) {
        return sizeOf(string) === v4.size ? 1 : 2;
      }
      function encode(ip, buff, offset) {
        offset = ~~offset;
        const size = sizeOf(ip);
        if (typeof buff === "function") {
          buff = buff(offset + size);
        }
        if (size === v4.size) {
          return v4.encode(ip, buff, offset);
        }
        return v6.encode(ip, buff, offset);
      }
      function decode(buff, offset, length) {
        offset = ~~offset;
        length = length || buff.length - offset;
        if (length === v4.size) {
          return v4.decode(buff, offset, length);
        }
        if (length === v6.size) {
          return v6.decode(buff, offset, length);
        }
        throw Error(`Invalid buffer size needs to be ${v4.size} for v4 or ${v6.size} for v6.`);
      }
      return "default" in exports2 ? exports2.default : exports2;
    })({});
    if (typeof define === "function" && define.amd) define([], function() {
      return ipCodec;
    });
    else if (typeof module === "object" && typeof exports === "object") module.exports = ipCodec;
  }
});

// node_modules/dns-packet/index.js
var require_dns_packet = __commonJS({
  "node_modules/dns-packet/index.js"(exports) {
    "use strict";
    var Buffer2 = __require("buffer").Buffer;
    var types = require_types();
    var rcodes = require_rcodes();
    var opcodes = require_opcodes();
    var classes = require_classes();
    var optioncodes = require_optioncodes();
    var ip = require_ip_codec();
    var QUERY_FLAG = 0;
    var RESPONSE_FLAG = 1 << 15;
    var FLUSH_MASK = 1 << 15;
    var NOT_FLUSH_MASK = ~FLUSH_MASK;
    var QU_MASK = 1 << 15;
    var NOT_QU_MASK = ~QU_MASK;
    var name = exports.name = {};
    name.encode = function(str, buf, offset, { mail = false } = {}) {
      if (!buf) buf = Buffer2.alloc(name.encodingLength(str));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const n = str.replace(/^\.|\.$/gm, "");
      if (n.length) {
        let list = [];
        if (mail) {
          let localPart = "";
          n.split(".").forEach((label) => {
            if (label.endsWith("\\")) {
              localPart += (localPart.length ? "." : "") + label.slice(0, -1);
            } else {
              if (list.length === 0 && localPart.length) {
                list.push(localPart + "." + label);
              } else {
                list.push(label);
              }
            }
          });
        } else {
          list = n.split(".");
        }
        for (let i = 0; i < list.length; i++) {
          const len = buf.write(list[i], offset + 1);
          buf[offset] = len;
          offset += len + 1;
        }
      }
      buf[offset++] = 0;
      name.encode.bytes = offset - oldOffset;
      return buf;
    };
    name.encode.bytes = 0;
    name.decode = function(buf, offset, { mail = false } = {}) {
      if (!offset) offset = 0;
      const list = [];
      let oldOffset = offset;
      let totalLength = 0;
      let consumedBytes = 0;
      let jumped = false;
      while (true) {
        if (offset >= buf.length) {
          throw new Error("Cannot decode name (buffer overflow)");
        }
        const len = buf[offset++];
        consumedBytes += jumped ? 0 : 1;
        if (len === 0) {
          break;
        } else if ((len & 192) === 0) {
          if (offset + len > buf.length) {
            throw new Error("Cannot decode name (buffer overflow)");
          }
          totalLength += len + 1;
          if (totalLength > 254) {
            throw new Error("Cannot decode name (name too long)");
          }
          let label = buf.toString("utf-8", offset, offset + len);
          if (mail) {
            label = label.replace(/\./g, "\\.");
          }
          list.push(label);
          offset += len;
          consumedBytes += jumped ? 0 : len;
        } else if ((len & 192) === 192) {
          if (offset + 1 > buf.length) {
            throw new Error("Cannot decode name (buffer overflow)");
          }
          const jumpOffset = buf.readUInt16BE(offset - 1) - 49152;
          if (jumpOffset >= oldOffset) {
            throw new Error("Cannot decode name (bad pointer)");
          }
          offset = jumpOffset;
          oldOffset = jumpOffset;
          consumedBytes += jumped ? 0 : 1;
          jumped = true;
        } else {
          throw new Error("Cannot decode name (bad label)");
        }
      }
      name.decode.bytes = consumedBytes;
      return list.length === 0 ? "." : list.join(".");
    };
    name.decode.bytes = 0;
    name.encodingLength = function(n) {
      if (n === "." || n === "..") return 1;
      return Buffer2.byteLength(n.replace(/^\.|\.$/gm, "")) + 2;
    };
    var string = {};
    string.encode = function(s, buf, offset) {
      if (!buf) buf = Buffer2.alloc(string.encodingLength(s));
      if (!offset) offset = 0;
      const len = buf.write(s, offset + 1);
      buf[offset] = len;
      string.encode.bytes = len + 1;
      return buf;
    };
    string.encode.bytes = 0;
    string.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const len = buf[offset];
      const s = buf.toString("utf-8", offset + 1, offset + 1 + len);
      string.decode.bytes = len + 1;
      return s;
    };
    string.decode.bytes = 0;
    string.encodingLength = function(s) {
      return Buffer2.byteLength(s) + 1;
    };
    var header = {};
    header.encode = function(h, buf, offset) {
      if (!buf) buf = header.encodingLength(h);
      if (!offset) offset = 0;
      const flags = (h.flags || 0) & 32767;
      const type = h.type === "response" ? RESPONSE_FLAG : QUERY_FLAG;
      buf.writeUInt16BE(h.id || 0, offset);
      buf.writeUInt16BE(flags | type, offset + 2);
      buf.writeUInt16BE(h.questions.length, offset + 4);
      buf.writeUInt16BE(h.answers.length, offset + 6);
      buf.writeUInt16BE(h.authorities.length, offset + 8);
      buf.writeUInt16BE(h.additionals.length, offset + 10);
      return buf;
    };
    header.encode.bytes = 12;
    header.decode = function(buf, offset) {
      if (!offset) offset = 0;
      if (buf.length < 12) throw new Error("Header must be 12 bytes");
      const flags = buf.readUInt16BE(offset + 2);
      return {
        id: buf.readUInt16BE(offset),
        type: flags & RESPONSE_FLAG ? "response" : "query",
        flags: flags & 32767,
        flag_qr: (flags >> 15 & 1) === 1,
        opcode: opcodes.toString(flags >> 11 & 15),
        flag_aa: (flags >> 10 & 1) === 1,
        flag_tc: (flags >> 9 & 1) === 1,
        flag_rd: (flags >> 8 & 1) === 1,
        flag_ra: (flags >> 7 & 1) === 1,
        flag_z: (flags >> 6 & 1) === 1,
        flag_ad: (flags >> 5 & 1) === 1,
        flag_cd: (flags >> 4 & 1) === 1,
        rcode: rcodes.toString(flags & 15),
        questions: new Array(buf.readUInt16BE(offset + 4)),
        answers: new Array(buf.readUInt16BE(offset + 6)),
        authorities: new Array(buf.readUInt16BE(offset + 8)),
        additionals: new Array(buf.readUInt16BE(offset + 10))
      };
    };
    header.decode.bytes = 12;
    header.encodingLength = function() {
      return 12;
    };
    var runknown = exports.unknown = {};
    runknown.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(runknown.encodingLength(data2));
      if (!offset) offset = 0;
      buf.writeUInt16BE(data2.length, offset);
      data2.copy(buf, offset + 2);
      runknown.encode.bytes = data2.length + 2;
      return buf;
    };
    runknown.encode.bytes = 0;
    runknown.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const len = buf.readUInt16BE(offset);
      const data2 = buf.slice(offset + 2, offset + 2 + len);
      runknown.decode.bytes = len + 2;
      return data2;
    };
    runknown.decode.bytes = 0;
    runknown.encodingLength = function(data2) {
      return data2.length + 2;
    };
    var rns = exports.ns = {};
    rns.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rns.encodingLength(data2));
      if (!offset) offset = 0;
      name.encode(data2, buf, offset + 2);
      buf.writeUInt16BE(name.encode.bytes, offset);
      rns.encode.bytes = name.encode.bytes + 2;
      return buf;
    };
    rns.encode.bytes = 0;
    rns.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const len = buf.readUInt16BE(offset);
      const dd = name.decode(buf, offset + 2);
      rns.decode.bytes = len + 2;
      return dd;
    };
    rns.decode.bytes = 0;
    rns.encodingLength = function(data2) {
      return name.encodingLength(data2) + 2;
    };
    var rsoa = exports.soa = {};
    rsoa.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rsoa.encodingLength(data2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      name.encode(data2.mname, buf, offset);
      offset += name.encode.bytes;
      name.encode(data2.rname, buf, offset, { mail: true });
      offset += name.encode.bytes;
      buf.writeUInt32BE(data2.serial || 0, offset);
      offset += 4;
      buf.writeUInt32BE(data2.refresh || 0, offset);
      offset += 4;
      buf.writeUInt32BE(data2.retry || 0, offset);
      offset += 4;
      buf.writeUInt32BE(data2.expire || 0, offset);
      offset += 4;
      buf.writeUInt32BE(data2.minimum || 0, offset);
      offset += 4;
      buf.writeUInt16BE(offset - oldOffset - 2, oldOffset);
      rsoa.encode.bytes = offset - oldOffset;
      return buf;
    };
    rsoa.encode.bytes = 0;
    rsoa.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const data2 = {};
      offset += 2;
      data2.mname = name.decode(buf, offset);
      offset += name.decode.bytes;
      data2.rname = name.decode(buf, offset, { mail: true });
      offset += name.decode.bytes;
      data2.serial = buf.readUInt32BE(offset);
      offset += 4;
      data2.refresh = buf.readUInt32BE(offset);
      offset += 4;
      data2.retry = buf.readUInt32BE(offset);
      offset += 4;
      data2.expire = buf.readUInt32BE(offset);
      offset += 4;
      data2.minimum = buf.readUInt32BE(offset);
      offset += 4;
      rsoa.decode.bytes = offset - oldOffset;
      return data2;
    };
    rsoa.decode.bytes = 0;
    rsoa.encodingLength = function(data2) {
      return 22 + name.encodingLength(data2.mname) + name.encodingLength(data2.rname);
    };
    var rtxt = exports.txt = {};
    rtxt.encode = function(data2, buf, offset) {
      if (!Array.isArray(data2)) data2 = [data2];
      for (let i = 0; i < data2.length; i++) {
        if (typeof data2[i] === "string") {
          data2[i] = Buffer2.from(data2[i]);
        }
        if (!Buffer2.isBuffer(data2[i])) {
          throw new Error("Must be a Buffer");
        }
      }
      if (!buf) buf = Buffer2.alloc(rtxt.encodingLength(data2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      data2.forEach(function(d) {
        buf[offset++] = d.length;
        d.copy(buf, offset, 0, d.length);
        offset += d.length;
      });
      buf.writeUInt16BE(offset - oldOffset - 2, oldOffset);
      rtxt.encode.bytes = offset - oldOffset;
      return buf;
    };
    rtxt.encode.bytes = 0;
    rtxt.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      let remaining = buf.readUInt16BE(offset);
      offset += 2;
      let data2 = [];
      while (remaining > 0) {
        const len = buf[offset++];
        --remaining;
        if (remaining < len) {
          throw new Error("Buffer overflow");
        }
        data2.push(buf.slice(offset, offset + len));
        offset += len;
        remaining -= len;
      }
      rtxt.decode.bytes = offset - oldOffset;
      return data2;
    };
    rtxt.decode.bytes = 0;
    rtxt.encodingLength = function(data2) {
      if (!Array.isArray(data2)) data2 = [data2];
      let length = 2;
      data2.forEach(function(buf) {
        if (typeof buf === "string") {
          length += Buffer2.byteLength(buf) + 1;
        } else {
          length += buf.length + 1;
        }
      });
      return length;
    };
    var rnull = exports.null = {};
    rnull.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rnull.encodingLength(data2));
      if (!offset) offset = 0;
      if (typeof data2 === "string") data2 = Buffer2.from(data2);
      if (!data2) data2 = Buffer2.alloc(0);
      const oldOffset = offset;
      offset += 2;
      const len = data2.length;
      data2.copy(buf, offset, 0, len);
      offset += len;
      buf.writeUInt16BE(offset - oldOffset - 2, oldOffset);
      rnull.encode.bytes = offset - oldOffset;
      return buf;
    };
    rnull.encode.bytes = 0;
    rnull.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const len = buf.readUInt16BE(offset);
      offset += 2;
      const data2 = buf.slice(offset, offset + len);
      offset += len;
      rnull.decode.bytes = offset - oldOffset;
      return data2;
    };
    rnull.decode.bytes = 0;
    rnull.encodingLength = function(data2) {
      if (!data2) return 2;
      return (Buffer2.isBuffer(data2) ? data2.length : Buffer2.byteLength(data2)) + 2;
    };
    var rhinfo = exports.hinfo = {};
    rhinfo.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rhinfo.encodingLength(data2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      string.encode(data2.cpu, buf, offset);
      offset += string.encode.bytes;
      string.encode(data2.os, buf, offset);
      offset += string.encode.bytes;
      buf.writeUInt16BE(offset - oldOffset - 2, oldOffset);
      rhinfo.encode.bytes = offset - oldOffset;
      return buf;
    };
    rhinfo.encode.bytes = 0;
    rhinfo.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const data2 = {};
      offset += 2;
      data2.cpu = string.decode(buf, offset);
      offset += string.decode.bytes;
      data2.os = string.decode(buf, offset);
      offset += string.decode.bytes;
      rhinfo.decode.bytes = offset - oldOffset;
      return data2;
    };
    rhinfo.decode.bytes = 0;
    rhinfo.encodingLength = function(data2) {
      return string.encodingLength(data2.cpu) + string.encodingLength(data2.os) + 2;
    };
    var rptr = exports.ptr = {};
    var rcname = exports.cname = rptr;
    var rdname = exports.dname = rptr;
    rptr.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rptr.encodingLength(data2));
      if (!offset) offset = 0;
      name.encode(data2, buf, offset + 2);
      buf.writeUInt16BE(name.encode.bytes, offset);
      rptr.encode.bytes = name.encode.bytes + 2;
      return buf;
    };
    rptr.encode.bytes = 0;
    rptr.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const data2 = name.decode(buf, offset + 2);
      rptr.decode.bytes = name.decode.bytes + 2;
      return data2;
    };
    rptr.decode.bytes = 0;
    rptr.encodingLength = function(data2) {
      return name.encodingLength(data2) + 2;
    };
    var rsrv = exports.srv = {};
    rsrv.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rsrv.encodingLength(data2));
      if (!offset) offset = 0;
      buf.writeUInt16BE(data2.priority || 0, offset + 2);
      buf.writeUInt16BE(data2.weight || 0, offset + 4);
      buf.writeUInt16BE(data2.port || 0, offset + 6);
      name.encode(data2.target, buf, offset + 8);
      const len = name.encode.bytes + 6;
      buf.writeUInt16BE(len, offset);
      rsrv.encode.bytes = len + 2;
      return buf;
    };
    rsrv.encode.bytes = 0;
    rsrv.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const len = buf.readUInt16BE(offset);
      const data2 = {};
      data2.priority = buf.readUInt16BE(offset + 2);
      data2.weight = buf.readUInt16BE(offset + 4);
      data2.port = buf.readUInt16BE(offset + 6);
      data2.target = name.decode(buf, offset + 8);
      rsrv.decode.bytes = len + 2;
      return data2;
    };
    rsrv.decode.bytes = 0;
    rsrv.encodingLength = function(data2) {
      return 8 + name.encodingLength(data2.target);
    };
    var rcaa = exports.caa = {};
    rcaa.ISSUER_CRITICAL = 1 << 7;
    rcaa.encode = function(data2, buf, offset) {
      const len = rcaa.encodingLength(data2);
      if (!buf) buf = Buffer2.alloc(rcaa.encodingLength(data2));
      if (!offset) offset = 0;
      if (data2.issuerCritical) {
        data2.flags = rcaa.ISSUER_CRITICAL;
      }
      buf.writeUInt16BE(len - 2, offset);
      offset += 2;
      buf.writeUInt8(data2.flags || 0, offset);
      offset += 1;
      string.encode(data2.tag, buf, offset);
      offset += string.encode.bytes;
      buf.write(data2.value, offset);
      offset += Buffer2.byteLength(data2.value);
      rcaa.encode.bytes = len;
      return buf;
    };
    rcaa.encode.bytes = 0;
    rcaa.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const len = buf.readUInt16BE(offset);
      offset += 2;
      const oldOffset = offset;
      const data2 = {};
      data2.flags = buf.readUInt8(offset);
      offset += 1;
      data2.tag = string.decode(buf, offset);
      offset += string.decode.bytes;
      data2.value = buf.toString("utf-8", offset, oldOffset + len);
      data2.issuerCritical = !!(data2.flags & rcaa.ISSUER_CRITICAL);
      rcaa.decode.bytes = len + 2;
      return data2;
    };
    rcaa.decode.bytes = 0;
    rcaa.encodingLength = function(data2) {
      return string.encodingLength(data2.tag) + string.encodingLength(data2.value) + 2;
    };
    var rmx = exports.mx = {};
    rmx.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rmx.encodingLength(data2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      buf.writeUInt16BE(data2.preference || 0, offset);
      offset += 2;
      name.encode(data2.exchange, buf, offset);
      offset += name.encode.bytes;
      buf.writeUInt16BE(offset - oldOffset - 2, oldOffset);
      rmx.encode.bytes = offset - oldOffset;
      return buf;
    };
    rmx.encode.bytes = 0;
    rmx.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const data2 = {};
      offset += 2;
      data2.preference = buf.readUInt16BE(offset);
      offset += 2;
      data2.exchange = name.decode(buf, offset);
      offset += name.decode.bytes;
      rmx.decode.bytes = offset - oldOffset;
      return data2;
    };
    rmx.encodingLength = function(data2) {
      return 4 + name.encodingLength(data2.exchange);
    };
    var ra = exports.a = {};
    ra.encode = function(host, buf, offset) {
      if (!buf) buf = Buffer2.alloc(ra.encodingLength(host));
      if (!offset) offset = 0;
      buf.writeUInt16BE(4, offset);
      offset += 2;
      ip.v4.encode(host, buf, offset);
      ra.encode.bytes = 6;
      return buf;
    };
    ra.encode.bytes = 0;
    ra.decode = function(buf, offset) {
      if (!offset) offset = 0;
      offset += 2;
      const host = ip.v4.decode(buf, offset);
      ra.decode.bytes = 6;
      return host;
    };
    ra.decode.bytes = 0;
    ra.encodingLength = function() {
      return 6;
    };
    var raaaa = exports.aaaa = {};
    raaaa.encode = function(host, buf, offset) {
      if (!buf) buf = Buffer2.alloc(raaaa.encodingLength(host));
      if (!offset) offset = 0;
      buf.writeUInt16BE(16, offset);
      offset += 2;
      ip.v6.encode(host, buf, offset);
      raaaa.encode.bytes = 18;
      return buf;
    };
    raaaa.encode.bytes = 0;
    raaaa.decode = function(buf, offset) {
      if (!offset) offset = 0;
      offset += 2;
      const host = ip.v6.decode(buf, offset);
      raaaa.decode.bytes = 18;
      return host;
    };
    raaaa.decode.bytes = 0;
    raaaa.encodingLength = function() {
      return 18;
    };
    var roption = exports.option = {};
    roption.encode = function(option, buf, offset) {
      if (!buf) buf = Buffer2.alloc(roption.encodingLength(option));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const code = optioncodes.toCode(option.code);
      buf.writeUInt16BE(code, offset);
      offset += 2;
      if (option.data) {
        buf.writeUInt16BE(option.data.length, offset);
        offset += 2;
        option.data.copy(buf, offset);
        offset += option.data.length;
      } else {
        switch (code) {
          // case 3: NSID.  No encode makes sense.
          // case 5,6,7: Not implementable
          case 8:
            const spl = option.sourcePrefixLength || 0;
            const fam = option.family || ip.familyOf(option.ip);
            const ipBuf = ip.encode(option.ip, Buffer2.alloc);
            const ipLen = Math.ceil(spl / 8);
            buf.writeUInt16BE(ipLen + 4, offset);
            offset += 2;
            buf.writeUInt16BE(fam, offset);
            offset += 2;
            buf.writeUInt8(spl, offset++);
            buf.writeUInt8(option.scopePrefixLength || 0, offset++);
            ipBuf.copy(buf, offset, 0, ipLen);
            offset += ipLen;
            break;
          // case 9: EXPIRE (experimental)
          // case 10: COOKIE.  No encode makes sense.
          case 11:
            if (option.timeout) {
              buf.writeUInt16BE(2, offset);
              offset += 2;
              buf.writeUInt16BE(option.timeout, offset);
              offset += 2;
            } else {
              buf.writeUInt16BE(0, offset);
              offset += 2;
            }
            break;
          case 12:
            const len = option.length || 0;
            buf.writeUInt16BE(len, offset);
            offset += 2;
            buf.fill(0, offset, offset + len);
            offset += len;
            break;
          // case 13:  CHAIN.  Experimental.
          case 14:
            const tagsLen = option.tags.length * 2;
            buf.writeUInt16BE(tagsLen, offset);
            offset += 2;
            for (const tag of option.tags) {
              buf.writeUInt16BE(tag, offset);
              offset += 2;
            }
            break;
          default:
            throw new Error(`Unknown roption code: ${option.code}`);
        }
      }
      roption.encode.bytes = offset - oldOffset;
      return buf;
    };
    roption.encode.bytes = 0;
    roption.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const option = {};
      option.code = buf.readUInt16BE(offset);
      option.type = optioncodes.toString(option.code);
      offset += 2;
      const len = buf.readUInt16BE(offset);
      offset += 2;
      option.data = buf.slice(offset, offset + len);
      switch (option.code) {
        // case 3: NSID.  No decode makes sense.
        case 8:
          option.family = buf.readUInt16BE(offset);
          offset += 2;
          option.sourcePrefixLength = buf.readUInt8(offset++);
          option.scopePrefixLength = buf.readUInt8(offset++);
          const padded = Buffer2.alloc(option.family === 1 ? 4 : 16);
          buf.copy(padded, 0, offset, offset + len - 4);
          option.ip = ip.decode(padded);
          break;
        // case 12: Padding.  No decode makes sense.
        case 11:
          if (len > 0) {
            option.timeout = buf.readUInt16BE(offset);
            offset += 2;
          }
          break;
        case 14:
          option.tags = [];
          for (let i = 0; i < len; i += 2) {
            option.tags.push(buf.readUInt16BE(offset));
            offset += 2;
          }
      }
      roption.decode.bytes = len + 4;
      return option;
    };
    roption.decode.bytes = 0;
    roption.encodingLength = function(option) {
      if (option.data) {
        return option.data.length + 4;
      }
      const code = optioncodes.toCode(option.code);
      switch (code) {
        case 8:
          const spl = option.sourcePrefixLength || 0;
          return Math.ceil(spl / 8) + 8;
        case 11:
          return typeof option.timeout === "number" ? 6 : 4;
        case 12:
          return option.length + 4;
        case 14:
          return 4 + option.tags.length * 2;
      }
      throw new Error(`Unknown roption code: ${option.code}`);
    };
    var ropt = exports.opt = {};
    ropt.encode = function(options, buf, offset) {
      if (!buf) buf = Buffer2.alloc(ropt.encodingLength(options));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const rdlen = encodingLengthList(options, roption);
      buf.writeUInt16BE(rdlen, offset);
      offset = encodeList(options, roption, buf, offset + 2);
      ropt.encode.bytes = offset - oldOffset;
      return buf;
    };
    ropt.encode.bytes = 0;
    ropt.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const options = [];
      let rdlen = buf.readUInt16BE(offset);
      offset += 2;
      let o = 0;
      while (rdlen > 0) {
        options[o++] = roption.decode(buf, offset);
        offset += roption.decode.bytes;
        rdlen -= roption.decode.bytes;
      }
      ropt.decode.bytes = offset - oldOffset;
      return options;
    };
    ropt.decode.bytes = 0;
    ropt.encodingLength = function(options) {
      return 2 + encodingLengthList(options || [], roption);
    };
    var rdnskey = exports.dnskey = {};
    rdnskey.PROTOCOL_DNSSEC = 3;
    rdnskey.ZONE_KEY = 128;
    rdnskey.SECURE_ENTRYPOINT = 32768;
    rdnskey.encode = function(key, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rdnskey.encodingLength(key));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const keydata = key.key;
      if (!Buffer2.isBuffer(keydata)) {
        throw new Error("Key must be a Buffer");
      }
      offset += 2;
      buf.writeUInt16BE(key.flags, offset);
      offset += 2;
      buf.writeUInt8(rdnskey.PROTOCOL_DNSSEC, offset);
      offset += 1;
      buf.writeUInt8(key.algorithm, offset);
      offset += 1;
      keydata.copy(buf, offset, 0, keydata.length);
      offset += keydata.length;
      rdnskey.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rdnskey.encode.bytes - 2, oldOffset);
      return buf;
    };
    rdnskey.encode.bytes = 0;
    rdnskey.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      var key = {};
      var length = buf.readUInt16BE(offset);
      offset += 2;
      key.flags = buf.readUInt16BE(offset);
      offset += 2;
      if (buf.readUInt8(offset) !== rdnskey.PROTOCOL_DNSSEC) {
        throw new Error("Protocol must be 3");
      }
      offset += 1;
      key.algorithm = buf.readUInt8(offset);
      offset += 1;
      key.key = buf.slice(offset, oldOffset + length + 2);
      offset += key.key.length;
      rdnskey.decode.bytes = offset - oldOffset;
      return key;
    };
    rdnskey.decode.bytes = 0;
    rdnskey.encodingLength = function(key) {
      return 6 + Buffer2.byteLength(key.key);
    };
    var rrrsig = exports.rrsig = {};
    rrrsig.encode = function(sig, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rrrsig.encodingLength(sig));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const signature = sig.signature;
      if (!Buffer2.isBuffer(signature)) {
        throw new Error("Signature must be a Buffer");
      }
      offset += 2;
      buf.writeUInt16BE(types.toType(sig.typeCovered), offset);
      offset += 2;
      buf.writeUInt8(sig.algorithm, offset);
      offset += 1;
      buf.writeUInt8(sig.labels, offset);
      offset += 1;
      buf.writeUInt32BE(sig.originalTTL, offset);
      offset += 4;
      buf.writeUInt32BE(sig.expiration, offset);
      offset += 4;
      buf.writeUInt32BE(sig.inception, offset);
      offset += 4;
      buf.writeUInt16BE(sig.keyTag, offset);
      offset += 2;
      name.encode(sig.signersName, buf, offset);
      offset += name.encode.bytes;
      signature.copy(buf, offset, 0, signature.length);
      offset += signature.length;
      rrrsig.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rrrsig.encode.bytes - 2, oldOffset);
      return buf;
    };
    rrrsig.encode.bytes = 0;
    rrrsig.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      var sig = {};
      var length = buf.readUInt16BE(offset);
      offset += 2;
      sig.typeCovered = types.toString(buf.readUInt16BE(offset));
      offset += 2;
      sig.algorithm = buf.readUInt8(offset);
      offset += 1;
      sig.labels = buf.readUInt8(offset);
      offset += 1;
      sig.originalTTL = buf.readUInt32BE(offset);
      offset += 4;
      sig.expiration = buf.readUInt32BE(offset);
      offset += 4;
      sig.inception = buf.readUInt32BE(offset);
      offset += 4;
      sig.keyTag = buf.readUInt16BE(offset);
      offset += 2;
      sig.signersName = name.decode(buf, offset);
      offset += name.decode.bytes;
      sig.signature = buf.slice(offset, oldOffset + length + 2);
      offset += sig.signature.length;
      rrrsig.decode.bytes = offset - oldOffset;
      return sig;
    };
    rrrsig.decode.bytes = 0;
    rrrsig.encodingLength = function(sig) {
      return 20 + name.encodingLength(sig.signersName) + Buffer2.byteLength(sig.signature);
    };
    var rrp = exports.rp = {};
    rrp.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rrp.encodingLength(data2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      name.encode(data2.mbox || ".", buf, offset, { mail: true });
      offset += name.encode.bytes;
      name.encode(data2.txt || ".", buf, offset);
      offset += name.encode.bytes;
      rrp.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rrp.encode.bytes - 2, oldOffset);
      return buf;
    };
    rrp.encode.bytes = 0;
    rrp.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const data2 = {};
      offset += 2;
      data2.mbox = name.decode(buf, offset, { mail: true }) || ".";
      offset += name.decode.bytes;
      data2.txt = name.decode(buf, offset) || ".";
      offset += name.decode.bytes;
      rrp.decode.bytes = offset - oldOffset;
      return data2;
    };
    rrp.decode.bytes = 0;
    rrp.encodingLength = function(data2) {
      return 2 + name.encodingLength(data2.mbox || ".") + name.encodingLength(data2.txt || ".");
    };
    var typebitmap = {};
    typebitmap.encode = function(typelist, buf, offset) {
      if (!buf) buf = Buffer2.alloc(typebitmap.encodingLength(typelist));
      if (!offset) offset = 0;
      const oldOffset = offset;
      var typesByWindow = [];
      for (var i = 0; i < typelist.length; i++) {
        var typeid = types.toType(typelist[i]);
        if (typesByWindow[typeid >> 8] === void 0) {
          typesByWindow[typeid >> 8] = [];
        }
        typesByWindow[typeid >> 8][typeid >> 3 & 31] |= 1 << 7 - (typeid & 7);
      }
      for (i = 0; i < typesByWindow.length; i++) {
        if (typesByWindow[i] !== void 0) {
          var windowBuf = Buffer2.from(typesByWindow[i]);
          buf.writeUInt8(i, offset);
          offset += 1;
          buf.writeUInt8(windowBuf.length, offset);
          offset += 1;
          windowBuf.copy(buf, offset);
          offset += windowBuf.length;
        }
      }
      typebitmap.encode.bytes = offset - oldOffset;
      return buf;
    };
    typebitmap.encode.bytes = 0;
    typebitmap.decode = function(buf, offset, length) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      var typelist = [];
      while (offset - oldOffset < length) {
        var window = buf.readUInt8(offset);
        offset += 1;
        var windowLength = buf.readUInt8(offset);
        offset += 1;
        for (var i = 0; i < windowLength; i++) {
          var b = buf.readUInt8(offset + i);
          for (var j = 0; j < 8; j++) {
            if (b & 1 << 7 - j) {
              var typeid = types.toString(window << 8 | i << 3 | j);
              typelist.push(typeid);
            }
          }
        }
        offset += windowLength;
      }
      typebitmap.decode.bytes = offset - oldOffset;
      return typelist;
    };
    typebitmap.decode.bytes = 0;
    typebitmap.encodingLength = function(typelist) {
      var extents = [];
      for (var i = 0; i < typelist.length; i++) {
        var typeid = types.toType(typelist[i]);
        extents[typeid >> 8] = Math.max(extents[typeid >> 8] || 0, typeid & 255);
      }
      var len = 0;
      for (i = 0; i < extents.length; i++) {
        if (extents[i] !== void 0) {
          len += 2 + Math.ceil((extents[i] + 1) / 8);
        }
      }
      return len;
    };
    var rnsec = exports.nsec = {};
    rnsec.encode = function(record, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rnsec.encodingLength(record));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      name.encode(record.nextDomain, buf, offset);
      offset += name.encode.bytes;
      typebitmap.encode(record.rrtypes, buf, offset);
      offset += typebitmap.encode.bytes;
      rnsec.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rnsec.encode.bytes - 2, oldOffset);
      return buf;
    };
    rnsec.encode.bytes = 0;
    rnsec.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      var record = {};
      var length = buf.readUInt16BE(offset);
      offset += 2;
      record.nextDomain = name.decode(buf, offset);
      offset += name.decode.bytes;
      record.rrtypes = typebitmap.decode(buf, offset, length - (offset - oldOffset));
      offset += typebitmap.decode.bytes;
      rnsec.decode.bytes = offset - oldOffset;
      return record;
    };
    rnsec.decode.bytes = 0;
    rnsec.encodingLength = function(record) {
      return 2 + name.encodingLength(record.nextDomain) + typebitmap.encodingLength(record.rrtypes);
    };
    var rnsec3 = exports.nsec3 = {};
    rnsec3.encode = function(record, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rnsec3.encodingLength(record));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const salt = record.salt;
      if (!Buffer2.isBuffer(salt)) {
        throw new Error("salt must be a Buffer");
      }
      const nextDomain = record.nextDomain;
      if (!Buffer2.isBuffer(nextDomain)) {
        throw new Error("nextDomain must be a Buffer");
      }
      offset += 2;
      buf.writeUInt8(record.algorithm, offset);
      offset += 1;
      buf.writeUInt8(record.flags, offset);
      offset += 1;
      buf.writeUInt16BE(record.iterations, offset);
      offset += 2;
      buf.writeUInt8(salt.length, offset);
      offset += 1;
      salt.copy(buf, offset, 0, salt.length);
      offset += salt.length;
      buf.writeUInt8(nextDomain.length, offset);
      offset += 1;
      nextDomain.copy(buf, offset, 0, nextDomain.length);
      offset += nextDomain.length;
      typebitmap.encode(record.rrtypes, buf, offset);
      offset += typebitmap.encode.bytes;
      rnsec3.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rnsec3.encode.bytes - 2, oldOffset);
      return buf;
    };
    rnsec3.encode.bytes = 0;
    rnsec3.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      var record = {};
      var length = buf.readUInt16BE(offset);
      offset += 2;
      record.algorithm = buf.readUInt8(offset);
      offset += 1;
      record.flags = buf.readUInt8(offset);
      offset += 1;
      record.iterations = buf.readUInt16BE(offset);
      offset += 2;
      const saltLength = buf.readUInt8(offset);
      offset += 1;
      record.salt = buf.slice(offset, offset + saltLength);
      offset += saltLength;
      const hashLength = buf.readUInt8(offset);
      offset += 1;
      record.nextDomain = buf.slice(offset, offset + hashLength);
      offset += hashLength;
      record.rrtypes = typebitmap.decode(buf, offset, length - (offset - oldOffset));
      offset += typebitmap.decode.bytes;
      rnsec3.decode.bytes = offset - oldOffset;
      return record;
    };
    rnsec3.decode.bytes = 0;
    rnsec3.encodingLength = function(record) {
      return 8 + record.salt.length + record.nextDomain.length + typebitmap.encodingLength(record.rrtypes);
    };
    var rds = exports.ds = {};
    rds.encode = function(digest2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rds.encodingLength(digest2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const digestdata = digest2.digest;
      if (!Buffer2.isBuffer(digestdata)) {
        throw new Error("Digest must be a Buffer");
      }
      offset += 2;
      buf.writeUInt16BE(digest2.keyTag, offset);
      offset += 2;
      buf.writeUInt8(digest2.algorithm, offset);
      offset += 1;
      buf.writeUInt8(digest2.digestType, offset);
      offset += 1;
      digestdata.copy(buf, offset, 0, digestdata.length);
      offset += digestdata.length;
      rds.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rds.encode.bytes - 2, oldOffset);
      return buf;
    };
    rds.encode.bytes = 0;
    rds.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      var digest2 = {};
      var length = buf.readUInt16BE(offset);
      offset += 2;
      digest2.keyTag = buf.readUInt16BE(offset);
      offset += 2;
      digest2.algorithm = buf.readUInt8(offset);
      offset += 1;
      digest2.digestType = buf.readUInt8(offset);
      offset += 1;
      digest2.digest = buf.slice(offset, oldOffset + length + 2);
      offset += digest2.digest.length;
      rds.decode.bytes = offset - oldOffset;
      return digest2;
    };
    rds.decode.bytes = 0;
    rds.encodingLength = function(digest2) {
      return 6 + Buffer2.byteLength(digest2.digest);
    };
    var rsshfp = exports.sshfp = {};
    rsshfp.getFingerprintLengthForHashType = function getFingerprintLengthForHashType(hashType) {
      switch (hashType) {
        case 1:
          return 20;
        case 2:
          return 32;
      }
    };
    rsshfp.encode = function encode(record, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rsshfp.encodingLength(record));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      buf[offset] = record.algorithm;
      offset += 1;
      buf[offset] = record.hash;
      offset += 1;
      const fingerprintBuf = Buffer2.from(record.fingerprint.toUpperCase(), "hex");
      if (fingerprintBuf.length !== rsshfp.getFingerprintLengthForHashType(record.hash)) {
        throw new Error("Invalid fingerprint length");
      }
      fingerprintBuf.copy(buf, offset);
      offset += fingerprintBuf.byteLength;
      rsshfp.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rsshfp.encode.bytes - 2, oldOffset);
      return buf;
    };
    rsshfp.encode.bytes = 0;
    rsshfp.decode = function decode(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const record = {};
      offset += 2;
      record.algorithm = buf[offset];
      offset += 1;
      record.hash = buf[offset];
      offset += 1;
      const fingerprintLength = rsshfp.getFingerprintLengthForHashType(record.hash);
      record.fingerprint = buf.slice(offset, offset + fingerprintLength).toString("hex").toUpperCase();
      offset += fingerprintLength;
      rsshfp.decode.bytes = offset - oldOffset;
      return record;
    };
    rsshfp.decode.bytes = 0;
    rsshfp.encodingLength = function(record) {
      return 4 + Buffer2.from(record.fingerprint, "hex").byteLength;
    };
    var rnaptr = exports.naptr = {};
    rnaptr.encode = function(data2, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rnaptr.encodingLength(data2));
      if (!offset) offset = 0;
      const oldOffset = offset;
      offset += 2;
      buf.writeUInt16BE(data2.order || 0, offset);
      offset += 2;
      buf.writeUInt16BE(data2.preference || 0, offset);
      offset += 2;
      string.encode(data2.flags, buf, offset);
      offset += string.encode.bytes;
      string.encode(data2.services, buf, offset);
      offset += string.encode.bytes;
      string.encode(data2.regexp, buf, offset);
      offset += string.encode.bytes;
      name.encode(data2.replacement, buf, offset);
      offset += name.encode.bytes;
      rnaptr.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rnaptr.encode.bytes - 2, oldOffset);
      return buf;
    };
    rnaptr.encode.bytes = 0;
    rnaptr.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const data2 = {};
      offset += 2;
      data2.order = buf.readUInt16BE(offset);
      offset += 2;
      data2.preference = buf.readUInt16BE(offset);
      offset += 2;
      data2.flags = string.decode(buf, offset);
      offset += string.decode.bytes;
      data2.services = string.decode(buf, offset);
      offset += string.decode.bytes;
      data2.regexp = string.decode(buf, offset);
      offset += string.decode.bytes;
      data2.replacement = name.decode(buf, offset);
      offset += name.decode.bytes;
      rnaptr.decode.bytes = offset - oldOffset;
      return data2;
    };
    rnaptr.decode.bytes = 0;
    rnaptr.encodingLength = function(data2) {
      return string.encodingLength(data2.flags) + string.encodingLength(data2.services) + string.encodingLength(data2.regexp) + name.encodingLength(data2.replacement) + 6;
    };
    var rtlsa = exports.tlsa = {};
    rtlsa.encode = function(cert, buf, offset) {
      if (!buf) buf = Buffer2.alloc(rtlsa.encodingLength(cert));
      if (!offset) offset = 0;
      const oldOffset = offset;
      const certdata = cert.certificate;
      if (!Buffer2.isBuffer(certdata)) {
        throw new Error("Certificate must be a Buffer");
      }
      offset += 2;
      buf.writeUInt8(cert.usage, offset);
      offset += 1;
      buf.writeUInt8(cert.selector, offset);
      offset += 1;
      buf.writeUInt8(cert.matchingType, offset);
      offset += 1;
      certdata.copy(buf, offset, 0, certdata.length);
      offset += certdata.length;
      rtlsa.encode.bytes = offset - oldOffset;
      buf.writeUInt16BE(rtlsa.encode.bytes - 2, oldOffset);
      return buf;
    };
    rtlsa.encode.bytes = 0;
    rtlsa.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const cert = {};
      const length = buf.readUInt16BE(offset);
      offset += 2;
      cert.usage = buf.readUInt8(offset);
      offset += 1;
      cert.selector = buf.readUInt8(offset);
      offset += 1;
      cert.matchingType = buf.readUInt8(offset);
      offset += 1;
      cert.certificate = buf.slice(offset, oldOffset + length + 2);
      offset += cert.certificate.length;
      rtlsa.decode.bytes = offset - oldOffset;
      return cert;
    };
    rtlsa.decode.bytes = 0;
    rtlsa.encodingLength = function(cert) {
      return 5 + Buffer2.byteLength(cert.certificate);
    };
    var renc = exports.record = function(type) {
      switch (type.toUpperCase()) {
        case "A":
          return ra;
        case "PTR":
          return rptr;
        case "CNAME":
          return rcname;
        case "DNAME":
          return rdname;
        case "TXT":
          return rtxt;
        case "NULL":
          return rnull;
        case "AAAA":
          return raaaa;
        case "SRV":
          return rsrv;
        case "HINFO":
          return rhinfo;
        case "CAA":
          return rcaa;
        case "NS":
          return rns;
        case "SOA":
          return rsoa;
        case "MX":
          return rmx;
        case "OPT":
          return ropt;
        case "DNSKEY":
          return rdnskey;
        case "RRSIG":
          return rrrsig;
        case "RP":
          return rrp;
        case "NSEC":
          return rnsec;
        case "NSEC3":
          return rnsec3;
        case "SSHFP":
          return rsshfp;
        case "DS":
          return rds;
        case "NAPTR":
          return rnaptr;
        case "TLSA":
          return rtlsa;
      }
      return runknown;
    };
    var answer = exports.answer = {};
    answer.encode = function(a, buf, offset) {
      if (!buf) buf = Buffer2.alloc(answer.encodingLength(a));
      if (!offset) offset = 0;
      const oldOffset = offset;
      name.encode(a.name, buf, offset);
      offset += name.encode.bytes;
      buf.writeUInt16BE(types.toType(a.type), offset);
      if (a.type.toUpperCase() === "OPT") {
        if (a.name !== ".") {
          throw new Error("OPT name must be root.");
        }
        buf.writeUInt16BE(a.udpPayloadSize || 4096, offset + 2);
        buf.writeUInt8(a.extendedRcode || 0, offset + 4);
        buf.writeUInt8(a.ednsVersion || 0, offset + 5);
        buf.writeUInt16BE(a.flags || 0, offset + 6);
        offset += 8;
        ropt.encode(a.options || [], buf, offset);
        offset += ropt.encode.bytes;
      } else {
        let klass = classes.toClass(a.class === void 0 ? "IN" : a.class);
        if (a.flush) klass |= FLUSH_MASK;
        buf.writeUInt16BE(klass, offset + 2);
        buf.writeUInt32BE(a.ttl || 0, offset + 4);
        offset += 8;
        const enc = renc(a.type);
        enc.encode(a.data, buf, offset);
        offset += enc.encode.bytes;
      }
      answer.encode.bytes = offset - oldOffset;
      return buf;
    };
    answer.encode.bytes = 0;
    answer.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const a = {};
      const oldOffset = offset;
      a.name = name.decode(buf, offset);
      offset += name.decode.bytes;
      a.type = types.toString(buf.readUInt16BE(offset));
      if (a.type === "OPT") {
        a.udpPayloadSize = buf.readUInt16BE(offset + 2);
        a.extendedRcode = buf.readUInt8(offset + 4);
        a.ednsVersion = buf.readUInt8(offset + 5);
        a.flags = buf.readUInt16BE(offset + 6);
        a.flag_do = (a.flags >> 15 & 1) === 1;
        a.options = ropt.decode(buf, offset + 8);
        offset += 8 + ropt.decode.bytes;
      } else {
        const klass = buf.readUInt16BE(offset + 2);
        a.ttl = buf.readUInt32BE(offset + 4);
        a.class = classes.toString(klass & NOT_FLUSH_MASK);
        a.flush = !!(klass & FLUSH_MASK);
        const enc = renc(a.type);
        a.data = enc.decode(buf, offset + 8);
        offset += 8 + enc.decode.bytes;
      }
      answer.decode.bytes = offset - oldOffset;
      return a;
    };
    answer.decode.bytes = 0;
    answer.encodingLength = function(a) {
      const data2 = a.data !== null && a.data !== void 0 ? a.data : a.options;
      return name.encodingLength(a.name) + 8 + renc(a.type).encodingLength(data2);
    };
    var question = exports.question = {};
    question.encode = function(q, buf, offset) {
      if (!buf) buf = Buffer2.alloc(question.encodingLength(q));
      if (!offset) offset = 0;
      const oldOffset = offset;
      name.encode(q.name, buf, offset);
      offset += name.encode.bytes;
      buf.writeUInt16BE(types.toType(q.type), offset);
      offset += 2;
      buf.writeUInt16BE(classes.toClass(q.class === void 0 ? "IN" : q.class), offset);
      offset += 2;
      question.encode.bytes = offset - oldOffset;
      return q;
    };
    question.encode.bytes = 0;
    question.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const q = {};
      q.name = name.decode(buf, offset);
      offset += name.decode.bytes;
      q.type = types.toString(buf.readUInt16BE(offset));
      offset += 2;
      q.class = classes.toString(buf.readUInt16BE(offset));
      offset += 2;
      const qu = !!(q.class & QU_MASK);
      if (qu) q.class &= NOT_QU_MASK;
      question.decode.bytes = offset - oldOffset;
      return q;
    };
    question.decode.bytes = 0;
    question.encodingLength = function(q) {
      return name.encodingLength(q.name) + 4;
    };
    exports.AUTHORITATIVE_ANSWER = 1 << 10;
    exports.TRUNCATED_RESPONSE = 1 << 9;
    exports.RECURSION_DESIRED = 1 << 8;
    exports.RECURSION_AVAILABLE = 1 << 7;
    exports.AUTHENTIC_DATA = 1 << 5;
    exports.CHECKING_DISABLED = 1 << 4;
    exports.DNSSEC_OK = 1 << 15;
    exports.encode = function(result, buf, offset) {
      const allocing = !buf;
      if (allocing) buf = Buffer2.alloc(exports.encodingLength(result));
      if (!offset) offset = 0;
      const oldOffset = offset;
      if (!result.questions) result.questions = [];
      if (!result.answers) result.answers = [];
      if (!result.authorities) result.authorities = [];
      if (!result.additionals) result.additionals = [];
      header.encode(result, buf, offset);
      offset += header.encode.bytes;
      offset = encodeList(result.questions, question, buf, offset);
      offset = encodeList(result.answers, answer, buf, offset);
      offset = encodeList(result.authorities, answer, buf, offset);
      offset = encodeList(result.additionals, answer, buf, offset);
      exports.encode.bytes = offset - oldOffset;
      if (allocing && exports.encode.bytes !== buf.length) {
        return buf.slice(0, exports.encode.bytes);
      }
      return buf;
    };
    exports.encode.bytes = 0;
    exports.decode = function(buf, offset) {
      if (!offset) offset = 0;
      const oldOffset = offset;
      const result = header.decode(buf, offset);
      offset += header.decode.bytes;
      offset = decodeList(result.questions, question, buf, offset);
      offset = decodeList(result.answers, answer, buf, offset);
      offset = decodeList(result.authorities, answer, buf, offset);
      offset = decodeList(result.additionals, answer, buf, offset);
      exports.decode.bytes = offset - oldOffset;
      return result;
    };
    exports.decode.bytes = 0;
    exports.encodingLength = function(result) {
      return header.encodingLength(result) + encodingLengthList(result.questions || [], question) + encodingLengthList(result.answers || [], answer) + encodingLengthList(result.authorities || [], answer) + encodingLengthList(result.additionals || [], answer);
    };
    exports.streamEncode = function(result) {
      const buf = exports.encode(result);
      const sbuf = Buffer2.alloc(2);
      sbuf.writeUInt16BE(buf.byteLength);
      const combine = Buffer2.concat([sbuf, buf]);
      exports.streamEncode.bytes = combine.byteLength;
      return combine;
    };
    exports.streamEncode.bytes = 0;
    exports.streamDecode = function(sbuf) {
      const len = sbuf.readUInt16BE(0);
      if (sbuf.byteLength < len + 2) {
        return null;
      }
      const result = exports.decode(sbuf.slice(2));
      exports.streamDecode.bytes = exports.decode.bytes;
      return result;
    };
    exports.streamDecode.bytes = 0;
    function encodingLengthList(list, enc) {
      let len = 0;
      for (let i = 0; i < list.length; i++) len += enc.encodingLength(list[i]);
      return len;
    }
    function encodeList(list, enc, buf, offset) {
      for (let i = 0; i < list.length; i++) {
        enc.encode(list[i], buf, offset);
        offset += enc.encode.bytes;
      }
      return offset;
    }
    function decodeList(list, enc, buf, offset) {
      for (let i = 0; i < list.length; i++) {
        list[i] = enc.decode(buf, offset);
        offset += enc.decode.bytes;
      }
      return offset;
    }
  }
});

// node_modules/thunky/index.js
var require_thunky = __commonJS({
  "node_modules/thunky/index.js"(exports, module) {
    "use strict";
    var nextTick = nextTickArgs;
    process.nextTick(upgrade, 42);
    module.exports = thunky;
    function thunky(fn) {
      var state = run;
      return thunk;
      function thunk(callback) {
        state(callback || noop2);
      }
      function run(callback) {
        var stack = [callback];
        state = wait2;
        fn(done);
        function wait2(callback2) {
          stack.push(callback2);
        }
        function done(err) {
          var args = arguments;
          state = isError(err) ? run : finished;
          while (stack.length) finished(stack.shift());
          function finished(callback2) {
            nextTick(apply, callback2, args);
          }
        }
      }
    }
    function isError(err) {
      return Object.prototype.toString.call(err) === "[object Error]";
    }
    function noop2() {
    }
    function apply(callback, args) {
      callback.apply(null, args);
    }
    function upgrade(val) {
      if (val === 42) nextTick = process.nextTick;
    }
    function nextTickArgs(fn, a, b) {
      process.nextTick(function() {
        fn(a, b);
      });
    }
  }
});

// node_modules/multicast-dns/index.js
var require_multicast_dns = __commonJS({
  "node_modules/multicast-dns/index.js"(exports, module) {
    var packet = require_dns_packet();
    var dgram = __require("dgram");
    var thunky = require_thunky();
    var events = __require("events");
    var os6 = __require("os");
    var noop2 = function() {
    };
    module.exports = function(opts) {
      if (!opts) opts = {};
      var that = new events.EventEmitter();
      var port2 = typeof opts.port === "number" ? opts.port : 5353;
      var type = opts.type || "udp4";
      var ip = opts.ip || opts.host || (type === "udp4" ? "224.0.0.251" : null);
      var me = { address: ip, port: port2 };
      var memberships = {};
      var destroyed = false;
      var interval = null;
      if (type === "udp6" && (!ip || !opts.interface)) {
        throw new Error("For IPv6 multicast you must specify `ip` and `interface`");
      }
      var socket = opts.socket || dgram.createSocket({
        type,
        reuseAddr: opts.reuseAddr !== false,
        toString: function() {
          return type;
        }
      });
      socket.on("error", function(err) {
        if (err.code === "EACCES" || err.code === "EADDRINUSE") that.emit("error", err);
        else that.emit("warning", err);
      });
      socket.on("message", function(message, rinfo) {
        try {
          message = packet.decode(message);
        } catch (err) {
          that.emit("warning", err);
          return;
        }
        that.emit("packet", message, rinfo);
        if (message.type === "query") that.emit("query", message, rinfo);
        if (message.type === "response") that.emit("response", message, rinfo);
      });
      socket.on("listening", function() {
        if (!port2) port2 = me.port = socket.address().port;
        if (opts.multicast !== false) {
          that.update();
          interval = setInterval(that.update, 5e3);
          socket.setMulticastTTL(opts.ttl || 255);
          socket.setMulticastLoopback(opts.loopback !== false);
        }
      });
      var bind = thunky(function(cb) {
        if (!port2 || opts.bind === false) return cb(null);
        socket.once("error", cb);
        socket.bind(port2, opts.bind || opts.interface, function() {
          socket.removeListener("error", cb);
          cb(null);
        });
      });
      bind(function(err) {
        if (err) return that.emit("error", err);
        that.emit("ready");
      });
      that.send = function(value, rinfo, cb) {
        if (typeof rinfo === "function") return that.send(value, null, rinfo);
        if (!cb) cb = noop2;
        if (!rinfo) rinfo = me;
        else if (!rinfo.host && !rinfo.address) rinfo.address = me.address;
        bind(onbind);
        function onbind(err) {
          if (destroyed) return cb();
          if (err) return cb(err);
          var message = packet.encode(value);
          socket.send(message, 0, message.length, rinfo.port, rinfo.address || rinfo.host, cb);
        }
      };
      that.response = that.respond = function(res, rinfo, cb) {
        if (Array.isArray(res)) res = { answers: res };
        res.type = "response";
        res.flags = (res.flags || 0) | packet.AUTHORITATIVE_ANSWER;
        that.send(res, rinfo, cb);
      };
      that.query = function(q, type2, rinfo, cb) {
        if (typeof type2 === "function") return that.query(q, null, null, type2);
        if (typeof type2 === "object" && type2 && type2.port) return that.query(q, null, type2, rinfo);
        if (typeof rinfo === "function") return that.query(q, type2, null, rinfo);
        if (!cb) cb = noop2;
        if (typeof q === "string") q = [{ name: q, type: type2 || "ANY" }];
        if (Array.isArray(q)) q = { type: "query", questions: q };
        q.type = "query";
        that.send(q, rinfo, cb);
      };
      that.destroy = function(cb) {
        if (!cb) cb = noop2;
        if (destroyed) return process.nextTick(cb);
        destroyed = true;
        clearInterval(interval);
        for (var iface in memberships) {
          try {
            socket.dropMembership(ip, iface);
          } catch (e) {
          }
        }
        memberships = {};
        socket.close(cb);
      };
      that.update = function() {
        var ifaces = opts.interface ? [].concat(opts.interface) : allInterfaces();
        var updated = false;
        for (var i = 0; i < ifaces.length; i++) {
          var addr = ifaces[i];
          if (memberships[addr]) continue;
          try {
            socket.addMembership(ip, addr);
            memberships[addr] = true;
            updated = true;
          } catch (err) {
            that.emit("warning", err);
          }
        }
        if (updated) {
          if (socket.setMulticastInterface) {
            try {
              socket.setMulticastInterface(opts.interface || defaultInterface());
            } catch (err) {
              that.emit("warning", err);
            }
          }
          that.emit("networkInterface");
        }
      };
      return that;
    };
    function defaultInterface() {
      var networks = os6.networkInterfaces();
      var names = Object.keys(networks);
      for (var i = 0; i < names.length; i++) {
        var net2 = networks[names[i]];
        for (var j = 0; j < net2.length; j++) {
          var iface = net2[j];
          if (isIPv4(iface.family) && !iface.internal) {
            if (os6.platform() === "darwin" && names[i] === "en0") return iface.address;
            return "0.0.0.0";
          }
        }
      }
      return "127.0.0.1";
    }
    function allInterfaces() {
      var networks = os6.networkInterfaces();
      var names = Object.keys(networks);
      var res = [];
      for (var i = 0; i < names.length; i++) {
        var net2 = networks[names[i]];
        for (var j = 0; j < net2.length; j++) {
          var iface = net2[j];
          if (isIPv4(iface.family)) {
            res.push(iface.address);
            break;
          }
        }
      }
      return res;
    }
    function isIPv4(family) {
      return family === 4 || family === "IPv4";
    }
  }
});

// node_modules/fast-deep-equal/es6/index.js
var require_es6 = __commonJS({
  "node_modules/fast-deep-equal/es6/index.js"(exports, module) {
    "use strict";
    module.exports = function equal(a, b) {
      if (a === b) return true;
      if (a && b && typeof a == "object" && typeof b == "object") {
        if (a.constructor !== b.constructor) return false;
        var length, i, keys;
        if (Array.isArray(a)) {
          length = a.length;
          if (length != b.length) return false;
          for (i = length; i-- !== 0; )
            if (!equal(a[i], b[i])) return false;
          return true;
        }
        if (a instanceof Map && b instanceof Map) {
          if (a.size !== b.size) return false;
          for (i of a.entries())
            if (!b.has(i[0])) return false;
          for (i of a.entries())
            if (!equal(i[1], b.get(i[0]))) return false;
          return true;
        }
        if (a instanceof Set && b instanceof Set) {
          if (a.size !== b.size) return false;
          for (i of a.entries())
            if (!b.has(i[0])) return false;
          return true;
        }
        if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) {
          length = a.length;
          if (length != b.length) return false;
          for (i = length; i-- !== 0; )
            if (a[i] !== b[i]) return false;
          return true;
        }
        if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
        if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf();
        if (a.toString !== Object.prototype.toString) return a.toString() === b.toString();
        keys = Object.keys(a);
        length = keys.length;
        if (length !== Object.keys(b).length) return false;
        for (i = length; i-- !== 0; )
          if (!Object.prototype.hasOwnProperty.call(b, keys[i])) return false;
        for (i = length; i-- !== 0; ) {
          var key = keys[i];
          if (!equal(a[key], b[key])) return false;
        }
        return true;
      }
      return a !== a && b !== b;
    };
  }
});

// node_modules/bonjour-service/dist/lib/mdns-server.js
var require_mdns_server = __commonJS({
  "node_modules/bonjour-service/dist/lib/mdns-server.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Server = void 0;
    var multicast_dns_1 = __importDefault(require_multicast_dns());
    var es6_1 = __importDefault(require_es6());
    var dns_equal_1 = __importDefault(require_dns_equal());
    var Server = class {
      constructor(opts, errorCallback) {
        this.registry = {};
        this.mdns = (0, multicast_dns_1.default)(opts);
        this.mdns.setMaxListeners(0);
        this.mdns.on("query", this.respondToQuery.bind(this));
        this.errorCallback = errorCallback !== null && errorCallback !== void 0 ? errorCallback : function(err) {
          throw err;
        };
      }
      register(records) {
        const shouldRegister = (record) => {
          var subRegistry = this.registry[record.type];
          if (!subRegistry) {
            subRegistry = this.registry[record.type] = [];
          } else if (subRegistry.some(this.isDuplicateRecord(record))) {
            return;
          }
          subRegistry.push(record);
        };
        if (Array.isArray(records)) {
          records.forEach(shouldRegister);
        } else {
          shouldRegister(records);
        }
      }
      unregister(records) {
        const shouldUnregister = (record) => {
          let type = record.type;
          if (!(type in this.registry)) {
            return;
          }
          this.registry[type] = this.registry[type].filter((i) => i.name !== record.name);
        };
        if (Array.isArray(records)) {
          records.forEach(shouldUnregister);
        } else {
          shouldUnregister(records);
        }
      }
      respondToQuery(query) {
        let self = this;
        query.questions.forEach((question) => {
          var type = question.type;
          var name = question.name;
          var answers = type === "ANY" ? Object.keys(self.registry).map(self.recordsFor.bind(self, name)).flat(1) : self.recordsFor(name, type);
          if (answers.length === 0)
            return;
          var additionals = [];
          if (type !== "ANY") {
            answers.forEach((answer) => {
              if (answer.type !== "PTR")
                return;
              additionals = additionals.concat(self.recordsFor(answer.data, "SRV")).concat(self.recordsFor(answer.data, "TXT"));
            });
            additionals.filter(function(record) {
              return record.type === "SRV";
            }).map(function(record) {
              return record.data.target;
            }).filter(this.unique()).forEach(function(target) {
              additionals = additionals.concat(self.recordsFor(target, "A")).concat(self.recordsFor(target, "AAAA"));
            });
          }
          self.mdns.respond({ answers, additionals }, (err) => {
            if (err) {
              this.errorCallback(err);
            }
          });
        });
      }
      recordsFor(name, type) {
        if (!(type in this.registry)) {
          return [];
        }
        return this.registry[type].filter((record) => {
          var _name = ~name.indexOf(".") ? record.name : record.name.split(".")[0];
          return (0, dns_equal_1.default)(_name, name);
        });
      }
      isDuplicateRecord(a) {
        return (b) => {
          return a.type === b.type && a.name === b.name && (0, es6_1.default)(a.data, b.data);
        };
      }
      unique() {
        var set = [];
        return (obj) => {
          if (~set.indexOf(obj))
            return false;
          set.push(obj);
          return true;
        };
      }
    };
    exports.Server = Server;
    exports.default = Server;
  }
});

// node_modules/bonjour-service/dist/lib/utils/filter-service.js
var require_filter_service = __commonJS({
  "node_modules/bonjour-service/dist/lib/utils/filter-service.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = (service, txtQuery) => {
      if (txtQuery === void 0)
        return true;
      let serviceTxt = service.txt;
      let query = Object.entries(txtQuery).map(([key, value]) => {
        let queryValue = serviceTxt[key];
        if (queryValue === void 0)
          return false;
        if (value != queryValue)
          return false;
        return true;
      });
      if (query.length == 0)
        return true;
      if (query.includes(false))
        return false;
      return true;
    };
  }
});

// node_modules/bonjour-service/dist/lib/utils/filter-txt.js
var require_filter_txt = __commonJS({
  "node_modules/bonjour-service/dist/lib/utils/filter-txt.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = (data2) => Object.keys(data2).filter((key) => !key.includes("binary")).reduce((cur, key) => {
      return Object.assign(cur, { [key]: data2[key] });
    }, {});
  }
});

// node_modules/bonjour-service/dist/lib/utils/equal-txt.js
var require_equal_txt = __commonJS({
  "node_modules/bonjour-service/dist/lib/utils/equal-txt.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.default = equalTxt;
    function equalTxt(a, b) {
      if (a === void 0 || b === void 0)
        return false;
      let aKeys = Object.keys(a);
      let bKeys = Object.keys(b);
      if (aKeys.length != bKeys.length)
        return false;
      for (let key of aKeys) {
        if (a[key] != b[key])
          return false;
      }
      return true;
    }
  }
});

// node_modules/bonjour-service/dist/lib/browser.js
var require_browser = __commonJS({
  "node_modules/bonjour-service/dist/lib/browser.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Browser = void 0;
    var dns_txt_1 = __importDefault(require_dns_txt());
    var dns_equal_1 = __importDefault(require_dns_equal());
    var events_1 = __require("events");
    var service_types_1 = require_service_types();
    var filter_service_1 = __importDefault(require_filter_service());
    var filter_txt_1 = __importDefault(require_filter_txt());
    var equal_txt_1 = __importDefault(require_equal_txt());
    var TLD = ".local";
    var WILDCARD = "_services._dns-sd._udp" + TLD;
    var Browser = class _Browser extends events_1.EventEmitter {
      constructor(mdns, opts, onup) {
        super();
        this.onresponse = void 0;
        this.serviceMap = {};
        this.wildcard = false;
        this._services = [];
        if (typeof opts === "function")
          return new _Browser(mdns, null, opts);
        this.mdns = mdns;
        this.txt = new dns_txt_1.default(opts !== null && opts.txt != null ? opts.txt : void 0);
        if (opts === null || opts.type === void 0) {
          this.name = WILDCARD;
          this.wildcard = true;
        } else {
          this.name = (0, service_types_1.toString)({ name: opts.type, protocol: opts.protocol || "tcp" }) + TLD;
          if (opts.name)
            this.name = opts.name + "." + this.name;
          this.wildcard = false;
        }
        if (opts != null && opts.txt !== void 0)
          this.txtQuery = (0, filter_txt_1.default)(opts.txt);
        if (onup)
          this.on("up", onup);
        this.start();
      }
      start() {
        if (this.onresponse || this.name === void 0)
          return;
        var self = this;
        var nameMap = {};
        if (!this.wildcard)
          nameMap[this.name] = true;
        this.onresponse = (packet, rinfo) => {
          if (self.wildcard) {
            packet.answers.forEach((answer) => {
              if (answer.type !== "PTR" || answer.name !== self.name || answer.name in nameMap)
                return;
              nameMap[answer.data] = true;
              self.mdns.query(answer.data, "PTR");
            });
          }
          const receiveTime = Date.now();
          Object.keys(nameMap).forEach(function(name) {
            self.goodbyes(name, packet).forEach(self.removeService.bind(self));
            var matches = self.buildServicesFor(name, packet, self.txt, rinfo, receiveTime);
            if (matches.length === 0)
              return;
            matches.forEach((service) => {
              const existingService = self._services.find((s) => (0, dns_equal_1.default)(s.fqdn, service.fqdn));
              if (existingService) {
                self.updateServiceSrv(existingService, service);
                self.updateServiceTxt(existingService, service);
                return;
              }
              self.addService(service);
            });
          });
        };
        this.mdns.on("response", this.onresponse);
        this.update();
      }
      stop() {
        if (!this.onresponse)
          return;
        this.mdns.removeListener("response", this.onresponse);
        this.onresponse = void 0;
      }
      update() {
        this.mdns.query(this.name, "PTR");
      }
      expire() {
        const currentTime = Date.now();
        this._services = this._services.filter((service) => {
          if (!service.ttl || service.lastSeen === void 0)
            return true;
          const expireTime = service.lastSeen + service.ttl * 1e3;
          if (expireTime < currentTime) {
            this.emit("down", service);
            return false;
          }
          return true;
        });
      }
      get services() {
        return this._services;
      }
      addService(service) {
        if ((0, filter_service_1.default)(service, this.txtQuery) === false)
          return;
        this._services.push(service);
        this.serviceMap[service.fqdn] = true;
        this.emit("up", service);
      }
      updateServiceSrv(existingService, newService) {
        if (existingService.name !== newService.name || existingService.host !== newService.host || existingService.port !== newService.port || existingService.type !== newService.type || existingService.protocol !== newService.protocol) {
          this.replaceService(newService);
          this.emit("srv-update", newService, existingService);
        }
      }
      updateServiceTxt(existingService, service) {
        if ((0, equal_txt_1.default)(service.txt, (existingService === null || existingService === void 0 ? void 0 : existingService.txt) || {}))
          return;
        if (!(0, filter_service_1.default)(service, this.txtQuery)) {
          this.removeService(service.fqdn);
          return;
        }
        this.replaceService(service);
        this.emit("txt-update", service, existingService);
      }
      replaceService(service) {
        this._services = this._services.map((s) => {
          if (!(0, dns_equal_1.default)(s.fqdn, service.fqdn))
            return s;
          return service;
        });
      }
      removeService(fqdn) {
        var service, index;
        this._services.some(function(s, i) {
          if ((0, dns_equal_1.default)(s.fqdn, fqdn)) {
            service = s;
            index = i;
            return true;
          }
        });
        if (!service || index === void 0)
          return;
        this._services.splice(index, 1);
        delete this.serviceMap[fqdn];
        this.emit("down", service);
      }
      goodbyes(name, packet) {
        return packet.answers.concat(packet.additionals).filter((rr) => rr.type === "PTR" && rr.ttl === 0 && (0, dns_equal_1.default)(rr.name, name)).map((rr) => rr.data);
      }
      buildServicesFor(name, packet, txt, referer, receiveTime) {
        var records = packet.answers.concat(packet.additionals).filter((rr) => rr.ttl > 0);
        return records.filter((rr) => rr.type === "PTR" && (0, dns_equal_1.default)(rr.name, name)).map((ptr) => {
          const service = {
            addresses: [],
            subtypes: [],
            ttl: ptr.ttl,
            lastSeen: receiveTime
          };
          records.filter((rr) => {
            return rr.type === "PTR" && (0, dns_equal_1.default)(rr.data, ptr.data) && rr.name.includes("._sub");
          }).forEach((rr) => {
            const types = (0, service_types_1.toType)(rr.name);
            service.subtypes.push(types.subtype);
          });
          records.filter((rr) => {
            return (rr.type === "SRV" || rr.type === "TXT") && (0, dns_equal_1.default)(rr.name, ptr.data);
          }).forEach((rr) => {
            if (rr.type === "SRV") {
              var parts = rr.name.split(".");
              var name2 = parts[0];
              var types = (0, service_types_1.toType)(parts.slice(1, -1).join("."));
              service.name = name2;
              service.fqdn = rr.name;
              service.host = rr.data.target;
              service.referer = referer;
              service.port = rr.data.port;
              service.type = types.name;
              service.protocol = types.protocol;
            } else if (rr.type === "TXT") {
              service.rawTxt = rr.data;
              service.txt = this.txt.decodeAll(rr.data);
            }
          });
          if (!service.name)
            return;
          records.filter((rr) => (rr.type === "A" || rr.type === "AAAA") && (0, dns_equal_1.default)(rr.name, service.host)).forEach((rr) => service.addresses.push(rr.data));
          return service;
        }).filter((rr) => !!rr);
      }
    };
    exports.Browser = Browser;
    exports.default = Browser;
  }
});

// node_modules/bonjour-service/dist/lib/bonjour.js
var require_bonjour = __commonJS({
  "node_modules/bonjour-service/dist/lib/bonjour.js"(exports) {
    "use strict";
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Browser = exports.Service = void 0;
    var registry_1 = __importDefault(require_registry());
    var mdns_server_1 = __importDefault(require_mdns_server());
    var browser_1 = __importDefault(require_browser());
    exports.Browser = browser_1.default;
    var service_1 = __importDefault(require_service());
    exports.Service = service_1.default;
    var Bonjour2 = class {
      constructor(opts = {}, errorCallback) {
        this.server = new mdns_server_1.default(opts, errorCallback);
        this.registry = new registry_1.default(this.server);
      }
      publish(opts) {
        return this.registry.publish(opts);
      }
      unpublishAll(callback) {
        return this.registry.unpublishAll(callback);
      }
      find(opts = null, onup) {
        return new browser_1.default(this.server.mdns, opts, onup);
      }
      findOne(opts = null, timeout = 1e4, callback) {
        const browser = new browser_1.default(this.server.mdns, opts);
        var timer;
        browser.once("up", (service) => {
          if (timer !== void 0)
            clearTimeout(timer);
          browser.stop();
          if (callback)
            callback(service);
        });
        timer = setTimeout(() => {
          browser.stop();
          if (callback)
            callback(null);
        }, timeout);
        return browser;
      }
      destroy(callback) {
        this.registry.destroy();
        this.server.mdns.destroy(callback);
      }
    };
    exports.default = Bonjour2;
  }
});

// node_modules/bonjour-service/dist/index.js
var require_dist = __commonJS({
  "node_modules/bonjour-service/dist/index.js"(exports, module) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __setModuleDefault = exports && exports.__setModuleDefault || (Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    });
    var __importStar = exports && exports.__importStar || /* @__PURE__ */ (function() {
      var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function(o2) {
          var ar = [];
          for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
          return ar;
        };
        return ownKeys(o);
      };
      return function(mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) {
          for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        }
        __setModuleDefault(result, mod);
        return result;
      };
    })();
    var __importDefault = exports && exports.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    var bonjour_1 = __importDefault(require_bonjour());
    var imported = __importStar(require_bonjour());
    var Bonjour2 = class extends bonjour_1.default {
    };
    var BonjourClass = Bonjour2;
    (function(Bonjour3) {
      Bonjour3.Bonjour = BonjourClass;
      Bonjour3.Service = imported.Service;
      Bonjour3.Browser = imported.Browser;
    })(Bonjour2 || (Bonjour2 = {}));
    Object.defineProperty(Bonjour2, "default", {
      enumerable: true,
      value: Bonjour2
    });
    module.exports.Bonjour = Bonjour2;
    module.exports.Service = imported.Service;
    module.exports.Browser = imported.Browser;
    module.exports.default = Bonjour2;
    module.exports = Bonjour2;
  }
});

// src/server/main.mjs
import fs13 from "node:fs";

// src/args.mjs
function optionValue(argv, name) {
  const index = argv.indexOf(name);
  return index === -1 ? null : argv[index + 1] ?? null;
}

// src/data.mjs
import { randomBytes as randomBytes2, randomUUID } from "node:crypto";
import fs2 from "node:fs";
import path2 from "node:path";

// src/files.mjs
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
var ensureParent = (file) => fs.mkdirSync(path.dirname(file), { recursive: true });
function stageFile(file, content, mode) {
  const temporary = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  const fd = fs.openSync(temporary, "w", mode);
  try {
    fs.writeFileSync(fd, content);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.chmodSync(temporary, mode);
  return temporary;
}
function writeFileAtomic(file, content, mode = 384) {
  ensureParent(file);
  fs.renameSync(stageFile(file, content, mode), file);
}
var readJsonFile = (file) => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
var LOCK_STALE_MS = 5e3;
var LOCK_WAIT_MS = 3e3;
var LOCK_POLL_MS = 10;
function takeLock(lock) {
  try {
    const fd = fs.openSync(lock, "wx", 384);
    const { ino } = fs.fstatSync(fd);
    fs.closeSync(fd);
    return ino;
  } catch (error) {
    if (error.code === "EEXIST") return null;
    throw error;
  }
}
var statOrNull = (file) => {
  try {
    return fs.statSync(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};
function breakStaleLock(lock, staleMs) {
  const stale = statOrNull(lock);
  if (!stale || Date.now() - stale.mtimeMs < staleMs) return;
  const moved = `${lock}.${process.pid}.${randomBytes(4).toString("hex")}.stale`;
  try {
    fs.renameSync(lock, moved);
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  try {
    if (fs.statSync(moved).ino !== stale.ino) fs.linkSync(moved, lock);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  } finally {
    fs.rmSync(moved, { force: true });
  }
}
function releaseLock(lock, ino) {
  if (statOrNull(lock)?.ino === ino) fs.rmSync(lock, { force: true });
}
async function withFileLock(lock, task, { waitMs = LOCK_WAIT_MS, staleMs = LOCK_STALE_MS } = {}) {
  ensureParent(lock);
  const deadline = Date.now() + waitMs;
  let ino = takeLock(lock);
  while (ino === null) {
    if (Date.now() >= deadline) throw new Error(`${path.basename(lock)} stayed locked for ${waitMs} ms`);
    breakStaleLock(lock, staleMs);
    await new Promise((resolve) => setTimeout(resolve, LOCK_POLL_MS));
    ino = takeLock(lock);
  }
  try {
    return await task();
  } finally {
    releaseLock(lock, ino);
  }
}

// src/data.mjs
var ZGAP_DEVICE_ID = /^[A-Za-z0-9_-]{43}$/;
var newZgapDeviceId = () => randomBytes2(32).toString("base64url");
var deviceJson = (device) => `${JSON.stringify(device, null, 2)}
`;
function dataPaths(data2) {
  const bin = path2.join(data2, "bin");
  return Object.freeze({
    data: data2,
    settings: path2.join(data2, "settings.json"),
    history: path2.join(data2, "history.jsonl"),
    counts: path2.join(data2, "counts.json"),
    ntfyToken: path2.join(data2, "ntfy.token"),
    device: path2.join(data2, "device.json"),
    peers: path2.join(data2, "peers.json"),
    zgap: path2.join(data2, "zgap.json"),
    zgapLock: path2.join(data2, "zgap.lock"),
    sessions: path2.join(data2, "sessions"),
    tailnetServe: path2.join(data2, "tailnet-serve.json"),
    currentRoot: path2.join(data2, "current-root"),
    bin,
    serverLauncher: path2.join(bin, "server"),
    t3Launcher: path2.join(bin, "t3-claude"),
    t3Relay: path2.join(bin, "t3-relay"),
    log: path2.join(data2, "server.log"),
    serverState: path2.join(data2, "server.json"),
    t3State: path2.join(data2, "t3.json")
  });
}
var errorText = (error) => error instanceof Error ? error.stack ?? error.message : String(error);
function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}
var readServerState = (paths) => readJsonFile(paths.serverState);
function runningServer(paths) {
  const state = readServerState(paths);
  return state && Number.isInteger(state.pid) && isAlive(state.pid) ? state : null;
}
function appendLog(paths, message) {
  fs2.mkdirSync(paths.data, { recursive: true });
  fs2.appendFileSync(paths.log, `${(/* @__PURE__ */ new Date()).toISOString()} ${message}
`, { mode: 384 });
}
function readDevice(paths) {
  try {
    return readJsonFile(paths.device);
  } catch (error) {
    appendLog(paths, `device.json could not be read, so this device gets a new identity: ${error.message}`);
    fs2.rmSync(paths.device, { force: true });
    return null;
  }
}
function ensureDevice(paths) {
  const existing = readDevice(paths);
  if (existing && ZGAP_DEVICE_ID.test(existing.zgapDeviceId ?? "")) return existing;
  if (existing) {
    const migrated = { ...existing, zgapDeviceId: newZgapDeviceId() };
    writeFileAtomic(paths.device, deviceJson(migrated));
    return migrated;
  }
  fs2.mkdirSync(paths.data, { recursive: true });
  const temporary = stageFile(paths.device, deviceJson({ id: randomUUID(), urlKey: randomBytes2(32).toString("base64url"), zgapDeviceId: newZgapDeviceId() }), 384);
  try {
    fs2.linkSync(temporary, paths.device);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  } finally {
    fs2.rmSync(temporary, { force: true });
  }
  return readJsonFile(paths.device);
}

// src/plugin.mjs
import fs3 from "node:fs";
import path3 from "node:path";
import { fileURLToPath } from "node:url";
var moduleDir = (url) => path3.dirname(fileURLToPath(url));
var manifestPath = (root2) => path3.join(root2, ".claude-plugin", "plugin.json");
function findPluginRoot(startDir) {
  for (let dir2 = startDir; ; dir2 = path3.dirname(dir2)) {
    if (fs3.existsSync(manifestPath(dir2))) return dir2;
    if (path3.dirname(dir2) === dir2) throw new Error(`no .claude-plugin/plugin.json above ${startDir}`);
  }
}
function pluginVersion(root2) {
  const file = manifestPath(root2);
  return fs3.existsSync(file) ? JSON.parse(fs3.readFileSync(file, "utf8")).version ?? null : null;
}

// src/service.mjs
import { execFile, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs4 from "node:fs";
import path4 from "node:path";

// src/launchers.mjs
var SHELL_LAUNCHER_PLATFORMS = Object.freeze(["darwin", "linux"]);
var shQuote = (value) => `'${String(value).replaceAll("'", `'\\''`)}'`;

// src/tailscale.mjs
var TAILSCALE_COMMANDS = Object.freeze(["tailscale", "/Applications/Tailscale.app/Contents/MacOS/Tailscale", "/opt/homebrew/bin/tailscale", "/usr/local/bin/tailscale"]);
var TAILSCALE_TIMEOUT_MS = 15e3;
var CLI_ENV = Object.freeze({ TAILSCALE_BE_CLI: "1" });
async function tailscale(run, args) {
  for (const command of TAILSCALE_COMMANDS) {
    const result = await run(command, args, { timeoutMs: TAILSCALE_TIMEOUT_MS, env: CLI_ENV });
    if (!result.missing) return result;
  }
  return null;
}
var output = (result) => [result.stderr, result.stdout].map((text) => (text ?? "").trim()).filter(Boolean).join(" ");
function must(result, step) {
  if (result.status !== 0) throw new Error(`${step} failed (exit ${result.status}): ${output(result)}`);
  return result;
}
function json(result, step) {
  must(result, step);
  try {
    return JSON.parse(result.stdout.trim() || "{}");
  } catch {
    throw new Error(`${step} did not print JSON: ${output(result).slice(0, 200)}`);
  }
}
async function tailnetStatus(run) {
  const result = await tailscale(run, ["status", "--json"]);
  if (!result) return { available: false, reason: "missing" };
  let status;
  try {
    status = json(result, "tailscale status");
  } catch (error) {
    return { available: false, reason: "failed", detail: error.message };
  }
  if (status.BackendState !== "Running") return { available: false, reason: "stopped", detail: String(status.BackendState) };
  const suffix = status.MagicDNSSuffix ? `.${status.MagicDNSSuffix}.` : null;
  const hosts = Object.values(status.Peer ?? {}).filter((peer) => peer.Online === true && suffix !== null && typeof peer.DNSName === "string" && peer.DNSName.endsWith(suffix)).map((peer) => peer.DNSName.slice(0, -1));
  return { available: true, self: status.Self?.DNSName?.replace(/\.$/, "") || null, hosts };
}
var proxyTarget = (port2) => `http://127.0.0.1:${port2}`;
async function serveInstalled(run, port2) {
  const result = await tailscale(run, ["serve", "status", "--json"]);
  if (!result) return null;
  const config = json(result, "tailscale serve status");
  return config.TCP?.[port2]?.HTTPS === true && Object.entries(config.Web ?? {}).some(([host, web]) => host.endsWith(`:${port2}`) && web?.Handlers?.["/"]?.Proxy === proxyTarget(port2));
}
async function addServe(run, port2) {
  const result = await tailscale(run, ["serve", "--bg", `--https=${port2}`, proxyTarget(port2)]);
  if (!result) return false;
  must(result, "tailscale serve");
  return true;
}
async function removeServe(run, port2) {
  if (!await serveInstalled(run, port2)) return false;
  must(await tailscale(run, ["serve", `--https=${port2}`, "off"]), "tailscale serve off");
  return true;
}
function serveCleanupScript(port2) {
  const pattern = shQuote(`"Proxy": *"${proxyTarget(port2).replaceAll(".", "\\.")}"`);
  const cli = `TAILSCALE_BE_CLI=${CLI_ENV.TAILSCALE_BE_CLI} "$t"`;
  const serveOff = `${cli} serve status --json 2>/dev/null | grep -q ${pattern} && ${cli} serve --https=${port2} off >/dev/null 2>&1`;
  return `for t in ${TAILSCALE_COMMANDS.map(shQuote).join(" ")}; do if command -v "$t" >/dev/null 2>&1; then ${serveOff}; break; fi; done`;
}

// src/service.mjs
var SERVICE_LABEL = "as.kargn.cache-notice";
var SYSTEMD_UNIT = "cache-notice.service";
var SERVER_PORT = 47830;
var LAN_PORT = 47831;
var SERVICE_PLATFORMS = Object.freeze(["darwin", "linux", "win32"]);
function runCommand(command, args, { detached = false } = {}) {
  if (detached) {
    const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
    child.on("error", () => {
    });
    child.unref();
    return { status: 0, stdout: "", stderr: "" };
  }
  const result = spawnSync(command, args, { encoding: "utf8", windowsHide: true });
  if (result.error) return { status: null, stdout: "", stderr: result.error.message };
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}
function runCommandAsync(command, args, { timeoutMs, env } = {}) {
  return new Promise((resolve) => {
    execFile(command, args, { encoding: "utf8", timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, env: { ...process.env, ...env }, windowsHide: true }, (error, stdout, stderr) => {
      if (error?.code === "ENOENT") resolve({ status: null, stdout: "", stderr: error.message, missing: true });
      else if (error && typeof error.code !== "number") resolve({ status: null, stdout, stderr: stderr || error.message });
      else resolve({ status: error ? error.code : 0, stdout, stderr });
    });
  });
}
var sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function must2(result, step) {
  if (result.status === 0) return result;
  throw new Error(`${step} failed (exit ${result.status}): ${(result.stderr || result.stdout).trim()}`);
}
var readText = (file) => fs4.existsSync(file) ? fs4.readFileSync(file, "utf8") : null;
var xmlText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
var xmlString = (value) => `<string>${xmlText(value)}</string>`;
var launchdTarget = (uid) => `gui/${uid}/${SERVICE_LABEL}`;
var serviceProgram = (paths, removeService) => `if [ -x ${shQuote(paths.serverLauncher)} ]; then exec ${shQuote(paths.serverLauncher)} >>${shQuote(paths.log)} 2>&1; fi; ${serveCleanupScript(SERVER_PORT)}; ${removeService}; exit 0`;
function launchAgentPlist({ paths, file, uid }) {
  const program = serviceProgram(paths, `rm -f ${shQuote(file)}; launchctl bootout ${shQuote(launchdTarget(uid))}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>${xmlString(SERVICE_LABEL)}
  <key>ProgramArguments</key>
  <array>${xmlString("/bin/sh")}${xmlString("-c")}${xmlString(program)}</array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key>
  <dict>
    <key>SuccessfulExit</key><false/>
  </dict>
</dict>
</plist>
`;
}
var systemdQuote = (value) => `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("%", "%%").replaceAll("$", () => "$$")}"`;
function systemdUnit({ paths, file }) {
  const program = serviceProgram(paths, `systemctl --user disable ${SYSTEMD_UNIT}; rm -f ${shQuote(file)}; systemctl --user daemon-reload`);
  return `[Unit]
Description=cache-notice dashboard for Claude Code

[Service]
ExecStart=/bin/sh -c ${systemdQuote(program)}
Restart=on-failure
RestartSec=10

[Install]
WantedBy=default.target
`;
}
function launchdService({ home, uid, paths, run, wait: wait2 }) {
  const file = path4.join(home, "Library", "LaunchAgents", `${SERVICE_LABEL}.plist`);
  const domain = `gui/${uid}`;
  const target = launchdTarget(uid);
  const loaded = () => run("launchctl", ["print", target]).status === 0;
  return {
    file,
    registered: loaded,
    owned: () => (readText(file) ?? run("launchctl", ["print", target]).stdout ?? "").includes(paths.serverLauncher),
    ensure() {
      const want = launchAgentPlist({ paths, file, uid });
      const same = readText(file) === want;
      const wasLoaded = loaded();
      if (same && wasLoaded) return "unchanged";
      if (!same) writeFileAtomic(file, want, 420);
      if (wasLoaded) {
        must2(run("launchctl", ["bootout", target]), "launchctl bootout");
        for (let waited = 0; loaded() && waited < 5e3; waited += 100) wait2(100);
      }
      must2(run("launchctl", ["bootstrap", domain, file]), "launchctl bootstrap");
      return wasLoaded ? "reloaded" : "registered";
    },
    restart() {
      must2(run("launchctl", ["kickstart", "-k", target]), "launchctl kickstart");
    },
    unregister({ self = false } = {}) {
      fs4.rmSync(file, { force: true });
      if (!loaded()) return;
      if (self) run("launchctl", ["bootout", target], { detached: true });
      else must2(run("launchctl", ["bootout", target]), "launchctl bootout");
    }
  };
}
function systemdService({ home, env, paths, run }) {
  const file = path4.join(env.XDG_CONFIG_HOME || path4.join(home, ".config"), "systemd", "user", SYSTEMD_UNIT);
  const systemctl = (...args) => run("systemctl", ["--user", ...args]);
  const enabled = () => systemctl("is-enabled", SYSTEMD_UNIT).status === 0;
  const active = () => systemctl("is-active", SYSTEMD_UNIT).status === 0;
  return {
    file,
    registered: enabled,
    owned: () => (readText(file) ?? systemctl("cat", SYSTEMD_UNIT).stdout ?? "").includes(paths.serverLauncher),
    ensure() {
      const want = systemdUnit({ paths, file });
      const changed = readText(file) !== want;
      if (changed) {
        writeFileAtomic(file, want, 420);
        must2(systemctl("daemon-reload"), "systemctl daemon-reload");
      }
      if (!enabled() || !active()) {
        must2(systemctl("enable", "--now", SYSTEMD_UNIT), "systemctl enable");
        return "registered";
      }
      if (!changed) return "unchanged";
      must2(systemctl("restart", SYSTEMD_UNIT), "systemctl restart");
      return "reloaded";
    },
    restart() {
      must2(systemctl("restart", SYSTEMD_UNIT), "systemctl restart");
    },
    unregister({ self = false } = {}) {
      if (enabled()) must2(systemctl("disable", SYSTEMD_UNIT), "systemctl disable");
      if (fs4.existsSync(file)) {
        fs4.rmSync(file, { force: true });
        must2(systemctl("daemon-reload"), "systemctl daemon-reload");
      }
      if (!active()) return;
      if (self) run("systemctl", ["--user", "stop", SYSTEMD_UNIT], { detached: true });
      else must2(systemctl("stop", SYSTEMD_UNIT), "systemctl stop");
    }
  };
}
var WINDOWS_BOOTSTRAP = [
  "const fs=require('fs'),path=require('path'),data=process.argv[1],rootFile=path.join(data,'current-root'),log=path.join(data,'server.log');",
  "if(fs.existsSync(rootFile)){",
  "const root=fs.readFileSync(rootFile,'utf8').trim(),server=path.join(root,'dist','server.mjs');",
  "if(!root||!fs.existsSync(server)){fs.appendFileSync(log,'cache-notice: no usable plugin root in '+rootFile+'\\n');process.exit(78)}",
  "process.argv=[process.execPath,server,'--data',data,'--log',log];",
  "import(require('url').pathToFileURL(server).href).catch((error)=>{fs.appendFileSync(log,String(error&&error.stack||error)+'\\n');process.exit(1)})",
  "}else{",
  "const run=(command,args)=>require('child_process').spawnSync(command,args,{encoding:'utf8',windowsHide:true});",
  "const serve=run('tailscale',['serve','status','--json']);",
  `if(serve.status===0&&/\\x22Proxy\\x22: *\\x22http:\\/\\/127\\.0\\.0\\.1:${SERVER_PORT}\\x22/.test(serve.stdout))run('tailscale',['serve','--https=${SERVER_PORT}','off']);`,
  `run('schtasks',['/Delete','/TN','${SERVICE_LABEL}','/F'])`,
  "}"
].join("");
var marker = (kind, value) => `${kind} ${createHash("sha256").update(value).digest("hex").slice(0, 16)}`;
var windowsDataMarker = (paths) => marker("data", paths.data);
function windowsTask({ paths, sid, node }) {
  const action = `--headless "${node}" -e "${WINDOWS_BOOTSTRAP}" "${paths.data}"`;
  const body = `  <Principals>
    <Principal id="Author">
      <UserId>${sid}</UserId>
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <MultipleInstancesPolicy>Parallel</MultipleInstancesPolicy>
  </Settings>
  <Triggers>
    <LogonTrigger>
      <UserId>${sid}</UserId>
    </LogonTrigger>
  </Triggers>
  <Actions Context="Author">
    <Exec>
      <Command>%SystemRoot%\\System32\\conhost.exe</Command>
      <Arguments>${xmlText(action)}</Arguments>
    </Exec>
  </Actions>
`;
  const access = `    <SecurityDescriptor>D:(A;;FA;;;BA)(A;;FA;;;SY)(A;;FA;;;${sid})</SecurityDescriptor>
  </RegistrationInfo>
${body}`;
  const definition = marker("definition", access);
  const xml = `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Description>cache-notice dashboard for Claude Code, ${windowsDataMarker(paths)}, ${definition}</Description>
${access}</Task>
`;
  return { xml, definition };
}
var psQuote = (value) => `'${String(value).replaceAll("'", "''")}'`;
function taskSchedulerService({ paths, node, run }) {
  const query = () => {
    const result = run("schtasks", ["/Query", "/TN", SERVICE_LABEL, "/XML", "ONE"]);
    return result.status === 0 ? result.stdout : null;
  };
  const sid = () => {
    const found = /S-1-[0-9-]+/.exec(must2(run("whoami", ["/user", "/fo", "csv", "/nh"]), "whoami").stdout)?.[0];
    if (!found) throw new Error("whoami printed no security identifier");
    return found;
  };
  const register = (xml) => {
    const file = stageFile(path4.join(paths.data, "task.xml"), Buffer.from(`\uFEFF${xml}`, "utf16le"), 384);
    try {
      must2(run("schtasks", ["/Create", "/TN", SERVICE_LABEL, "/XML", file, "/F"]), "schtasks /Create");
    } finally {
      fs4.rmSync(file, { force: true });
    }
  };
  const start = () => must2(run("schtasks", ["/Run", "/TN", SERVICE_LABEL]), "schtasks /Run");
  const stopServer = () => {
    const running = runningServer(paths);
    if (!running) return;
    const script = `$p = Get-CimInstance Win32_Process -Filter 'ProcessId = ${running.pid}'; if (-not $p -or -not $p.CommandLine -or -not $p.CommandLine.Contains(${psQuote(paths.data)})) { exit 0 }; Stop-Process -Id ${running.pid} -Force; Wait-Process -Id ${running.pid} -Timeout 10 -ErrorAction SilentlyContinue`;
    must2(run("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(script, "utf16le").toString("base64")]), "stopping the dashboard server");
    if (readServerState(paths)?.pid === running.pid) fs4.rmSync(paths.serverState, { force: true });
  };
  return {
    registered: () => query() !== null,
    owned: () => (query() ?? "").includes(windowsDataMarker(paths)),
    ensure() {
      const { xml, definition } = windowsTask({ paths, sid: sid(), node });
      const current = query();
      const state = current === null ? "registered" : current.includes(definition) ? "unchanged" : "updated";
      if (state !== "unchanged") register(xml);
      if (runningServer(paths)) return state;
      start();
      return state === "unchanged" ? "started" : state;
    },
    restart() {
      stopServer();
      start();
    },
    unregister({ self = false } = {}) {
      if (query() !== null) must2(run("schtasks", ["/Delete", "/TN", SERVICE_LABEL, "/F"]), "schtasks /Delete");
      if (!self) stopServer();
    }
  };
}
function createService({ platform, home, env, uid, paths, node = process.execPath, run = runCommand, wait: wait2 = sleepSync }) {
  if (platform === "darwin") return launchdService({ home, uid, paths, run, wait: wait2 });
  if (platform === "linux") return systemdService({ home, env, paths, run });
  if (platform === "win32") return taskSchedulerService({ paths, node, run });
  return null;
}

// src/server/run.mjs
import fs12 from "node:fs";
import os5 from "node:os";
import path10 from "node:path";

// src/pairing.mjs
import { randomInt } from "node:crypto";

// src/peers.mjs
import { createHash as createHash2, randomBytes as randomBytes3, timingSafeEqual } from "node:crypto";
var APP = "cache-notice";
var PROTOCOL = 1;
var ROUTE_KINDS = Object.freeze(["tailnet", "lan"]);
var ROUTE_PROTOCOLS = Object.freeze({ tailnet: "https:", lan: "http:" });
var DEVICE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var NAME_MAX = 64;
var TOKEN = /^[A-Za-z0-9_-]{43}$/;
var newToken = () => randomBytes3(32).toString("base64url");
var digest = (value) => createHash2("sha256").update(String(value)).digest();
var sameSecret = (given, expected) => typeof given === "string" && timingSafeEqual(digest(given), digest(expected));
var isDeviceId = (value) => typeof value === "string" && DEVICE_ID.test(value);
var isToken = (value) => typeof value === "string" && TOKEN.test(value);
function deviceName(value) {
  if (typeof value !== "string") return null;
  const name = value.replace(new RegExp("\\p{Cc}", "gu"), "").trim().slice(0, NAME_MAX);
  return name || null;
}
function routeUrl(kind, value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === ROUTE_PROTOCOLS[kind] && !url.username && !url.password ? url.origin : null;
  } catch {
    return null;
  }
}
function routesFrom(value) {
  const routes = {};
  if (typeof value !== "object" || value === null) return routes;
  for (const kind of ROUTE_KINDS) {
    const url = routeUrl(kind, value[kind]);
    if (url) routes[kind] = url;
  }
  return routes;
}
function selectRoute(routes) {
  const kind = ROUTE_KINDS.find((candidate) => routes?.[candidate]);
  return kind ? { kind, url: routes[kind] } : null;
}
var readPeers = (file) => readJsonFile(file) ?? [];
var writePeers = (file, peers) => writeFileAtomic(file, `${JSON.stringify(peers, null, 2)}
`);
var findPeer = (file, id) => readPeers(file).find((peer) => peer.id === id) ?? null;
function savePeer(file, { id, name, urls, token, pairedAt }) {
  const peer = { id, name, urls, token, pairedAt };
  writePeers(file, [...readPeers(file).filter((existing) => existing.id !== id), peer]);
  return peer;
}
function forgetPeer(file, id) {
  const peers = readPeers(file);
  const kept = peers.filter((peer) => peer.id !== id);
  if (kept.length === peers.length) return false;
  writePeers(file, kept);
  return true;
}

// src/pairing.mjs
var PAIRING_TTL_MS = 5 * 6e4;
var PAIRING_ATTEMPTS = 5;
var PAIRING_CODE = /^\d{6}$/;
function createPairing({ now = Date.now } = {}) {
  let active = null;
  const live = () => {
    if (active && now() >= active.expiresAt) active = null;
    return active;
  };
  const shown = () => {
    const code = live();
    return code && { code: code.code, expiresAt: new Date(code.expiresAt).toISOString() };
  };
  return {
    issue() {
      if (!live()) active = { code: String(randomInt(0, 1e6)).padStart(6, "0"), expiresAt: now() + PAIRING_TTL_MS, wrong: 0 };
      return shown();
    },
    redeem(code) {
      const current = live();
      if (!current) return { ok: false, reason: "noCode" };
      if (sameSecret(code, current.code)) {
        active = null;
        return { ok: true };
      }
      current.wrong += 1;
      if (current.wrong < PAIRING_ATTEMPTS) return { ok: false, reason: "wrongCode", left: PAIRING_ATTEMPTS - current.wrong };
      active = null;
      return { ok: false, reason: "locked" };
    }
  };
}

// src/session.mjs
import os from "node:os";

// src/settings.mjs
import fs5 from "node:fs";

// src/rule.mjs
var CACHE_REUSE_RULE = Object.freeze({ minReusableTokens: 5e4, minReusePercent: 50 });
var FIVE_MINUTES_MS = 5 * 6e4;
var ONE_HOUR_MS = 60 * 6e4;
var isTokenCount = (value) => Number.isSafeInteger(value) && value >= 0;
function promptTokens(input, read, write) {
  const tokens = [input, read, write ?? 0];
  return tokens.every(isTokenCount) ? tokens[0] + tokens[1] + tokens[2] : null;
}
function cachedPromptTokens(usage) {
  const write = usage.cache_creation_input_tokens;
  const cached = (usage.cache_read_input_tokens ?? 0) + (write ?? 0);
  if (cached === 0) return 0;
  return write == null ? promptTokens(usage.input_tokens, usage.cache_read_input_tokens, write) : cached;
}
function writtenCacheTtlMs(usage) {
  const written = usage.cache_creation;
  if ((written?.ephemeral_1h_input_tokens ?? 0) > 0) return ONE_HOUR_MS;
  if ((written?.ephemeral_5m_input_tokens ?? 0) > 0) return FIVE_MINUTES_MS;
  return null;
}
var cacheLifetimeMs = (usage) => writtenCacheTtlMs(usage) ?? FIVE_MINUTES_MS;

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
      return gapMs > lifetimeMs ? { gapMs, lifetimeMs } : null;
    },
    params: (cause, { duration }) => ({ gap: duration(cause.gapMs), lifetime: duration(cause.lifetimeMs) })
  },
  {
    kind: "compaction",
    fact: ({ compacted }) => compacted ? {} : null,
    params: () => ({})
  },
  {
    kind: "system",
    fact: ({ request }) => request?.()?.system ? {} : null,
    params: () => ({})
  },
  {
    kind: "tools",
    fact: ({ request }) => request?.()?.tools ?? null,
    params: (cause) => ({ names: toolNames(cause) })
  },
  {
    kind: "model",
    fact: ({ latest, previous }) => previous && previous.model !== latest.model ? { from: previous.model, to: latest.model } : null,
    params: (cause, { model }) => ({ from: model(cause.from), to: model(cause.to) })
  },
  {
    kind: "effort",
    fact: ({ latest, previous }) => previous?.effort && latest.effort && previous.effort !== latest.effort ? { from: previous.effort, to: latest.effort } : null,
    params: (cause) => ({ from: cause.from, to: cause.to })
  },
  {
    kind: "first",
    fact: ({ previous }) => !previous || cachedPromptTokens(previous.lastRequest) === 0 ? {} : null,
    params: () => ({})
  },
  {
    kind: "unchanged",
    fact: ({ request }) => {
      const change = request?.();
      return change?.sameShape && change.sameSettings && change.keptMessages === true ? {} : null;
    },
    params: () => ({})
  }
]);
var UNKNOWN_CAUSE = Object.freeze({ kind: "unknown", params: () => ({}) });
var CAUSE_KINDS = Object.freeze([...CAUSES.map(({ kind }) => kind), UNKNOWN_CAUSE.kind]);
var causeEntry = (kind) => CAUSES.find((cause) => cause.kind === kind) ?? UNKNOWN_CAUSE;

// node_modules/i18next/dist/esm/i18next.js
var isString = (obj) => typeof obj === "string";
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
var isSafeLanguageCode = (code) => isString(code) && /^[A-Za-z0-9_@.-]{1,128}$/.test(code) && !code.includes("..") && !["__proto__", "constructor", "prototype"].includes(code);
var callbackApiOf = (plugin) => plugin?.callbackApi ?? plugin?.constructor?.callbackApi;
var copy = (a, s, t2) => {
  a.forEach((m) => {
    if (s[m]) t2[m] = s[m];
  });
};
var lastOfPathSeparatorRegExp = /###/g;
var cleanKey = (key) => key && key.includes("###") ? key.replace(lastOfPathSeparatorRegExp, ".") : key;
var canNotTraverseDeeper = (object) => !object || typeof object !== "object" && typeof object !== "function";
var getLastOfPath = (object, path11, Empty) => {
  const stack = !isString(path11) ? path11 : path11.split(".");
  let stackIndex = 0;
  while (stackIndex < stack.length - 1) {
    if (canNotTraverseDeeper(object)) return {};
    const key = cleanKey(stack[stackIndex]);
    if (!object[key] && Empty) object[key] = new Empty();
    if (Object.prototype.hasOwnProperty.call(object, key)) {
      object = object[key];
    } else {
      object = {};
    }
    ++stackIndex;
  }
  if (canNotTraverseDeeper(object)) return {};
  return {
    obj: object,
    k: cleanKey(stack[stackIndex])
  };
};
var setPath = (object, path11, newValue) => {
  const {
    obj,
    k
  } = getLastOfPath(object, path11, Object);
  if (obj !== void 0 && !(Array.isArray(obj) && k === "length") || path11.length === 1) {
    obj[k] = newValue;
    return;
  }
  let e = path11[path11.length - 1];
  let p = path11.slice(0, path11.length - 1);
  let last = getLastOfPath(object, p, Object);
  while (last.obj === void 0 && p.length) {
    e = `${p[p.length - 1]}.${e}`;
    p = p.slice(0, p.length - 1);
    last = getLastOfPath(object, p, Object);
    if (last?.obj && typeof last.obj[`${last.k}.${e}`] !== "undefined") {
      last.obj = void 0;
    }
  }
  last.obj[`${last.k}.${e}`] = newValue;
};
var pushPath = (object, path11, newValue, concat) => {
  const {
    obj,
    k
  } = getLastOfPath(object, path11, Object);
  if (!Object.prototype.hasOwnProperty.call(obj, k) || !obj[k]) obj[k] = [];
  obj[k].push(newValue);
};
var getPath = (object, path11) => {
  const {
    obj,
    k
  } = getLastOfPath(object, path11);
  if (!obj) return void 0;
  if (!Object.prototype.hasOwnProperty.call(obj, k)) return void 0;
  return obj[k];
};
var getPathWithDefaults = (data2, defaultData, key) => {
  const value = getPath(data2, key);
  if (value !== void 0) {
    return value;
  }
  return getPath(defaultData, key);
};
var isLeaf = (value) => value === null || typeof value !== "object" || value instanceof String;
var deepExtend = (target, source, overwrite) => {
  for (const prop in source) {
    if (prop !== "__proto__" && prop !== "constructor") {
      if (Object.prototype.hasOwnProperty.call(target, prop)) {
        if (isLeaf(target[prop]) || isLeaf(source[prop])) {
          if (overwrite) target[prop] = source[prop];
        } else {
          deepExtend(target[prop], source[prop], overwrite);
        }
      } else {
        target[prop] = source[prop];
      }
    }
  }
  return target;
};
var regexEscape = (str) => str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
var _entityMap = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
var escape = (data2) => {
  if (isString(data2)) {
    return data2.replace(/[&<>"']/g, (s) => _entityMap[s]);
  }
  return data2;
};
var RegExpCache = class {
  constructor(capacity) {
    this.capacity = capacity;
    this.regExpMap = /* @__PURE__ */ new Map();
    this.regExpQueue = [];
  }
  getRegExp(pattern) {
    const regExpFromCache = this.regExpMap.get(pattern);
    if (regExpFromCache !== void 0) {
      return regExpFromCache;
    }
    const regExpNew = new RegExp(pattern);
    if (this.regExpQueue.length === this.capacity) {
      this.regExpMap.delete(this.regExpQueue.shift());
    }
    this.regExpMap.set(pattern, regExpNew);
    this.regExpQueue.push(pattern);
    return regExpNew;
  }
};
var chars = [" ", ",", "?", "!", ";"];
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
    if (ki > 0 && !r.test(key.substring(0, ki))) {
      matched = true;
    }
  }
  return matched;
};
var deepFind = (obj, path11, keySeparator = ".") => {
  if (!obj) return void 0;
  if (obj[path11]) {
    if (!Object.prototype.hasOwnProperty.call(obj, path11)) return void 0;
    return obj[path11];
  }
  if (!keySeparator) {
    return Object.prototype.hasOwnProperty.call(obj, path11) ? obj[path11] : void 0;
  }
  const tokens = path11.split(keySeparator);
  let current = obj;
  for (let i = 0; i < tokens.length; ) {
    if (!current || typeof current !== "object") {
      return void 0;
    }
    let next;
    let nextPath = "";
    for (let j = i; j < tokens.length; ++j) {
      if (j !== i) {
        nextPath += keySeparator;
      }
      nextPath += tokens[j];
      next = current[nextPath];
      if ((typeof next === "function" || nextPath === "__proto__") && !Object.prototype.hasOwnProperty.call(current, nextPath)) {
        next = void 0;
      }
      if (next !== void 0) {
        if (["string", "number", "boolean"].includes(typeof next) && j < tokens.length - 1) {
          continue;
        }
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
var Logger = class _Logger {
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
    args = args.map((a) => isString(a) ? a.replace(/[\r\n\x00-\x1F\x7F]/g, " ") : a);
    if (isString(args[0])) args[0] = `${prefix}${this.prefix} ${args[0]}`;
    return this.logger[lvl](args);
  }
  create(moduleName) {
    return new _Logger(this.logger, {
      ...{
        prefix: `${this.prefix}:${moduleName}:`
      },
      ...this.options
    });
  }
  clone(options) {
    options = options || this.options;
    options.prefix = options.prefix || this.prefix;
    return new _Logger(this.logger, options);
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
      if (onceListeners.has(listener)) {
        this.observers[event].forEach((_, observer) => {
          if (observer.listener === listener) this.observers[event].delete(observer);
        });
      }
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
    if (this.observers[event]) {
      const cloned = Array.from(this.observers[event].entries());
      cloned.forEach(([observer, numTimesAdded]) => {
        for (let i = 0; i < numTimesAdded; i++) {
          observer(...args);
        }
      });
    }
    if (this.observers["*"]) {
      const cloned = Array.from(this.observers["*"].entries());
      cloned.forEach(([observer, numTimesAdded]) => {
        for (let i = 0; i < numTimesAdded; i++) {
          observer(event, ...args);
        }
      });
    }
  }
};
var nonEmptyBundles = /* @__PURE__ */ new WeakSet();
var assertSeparateArguments = (method, ...args) => {
  if (args.some((a) => !isString(a))) {
    throw new TypeError(`${method}: pass language, namespace${method === "addResource" ? " and key" : ""} as separate strings; the dotted form ('en.translation.key') was removed in i18next v27`);
  }
};
var ResourceStore = class extends EventEmitter {
  constructor(data2, options = {
    ns: ["translation"],
    defaultNS: "translation"
  }, logger = baseLogger) {
    super();
    this.data = data2 || {};
    this.options = options;
    this.logger = logger.create("resourceStore");
    if (this.options.keySeparator === void 0) {
      this.options.keySeparator = ".";
    }
    if (this.options.ignoreJSONStructure === void 0) {
      this.options.ignoreJSONStructure = true;
    }
  }
  addNamespaces(ns) {
    if (!this.options.ns.includes(ns)) {
      this.options.ns.push(ns);
    }
  }
  removeNamespaces(ns) {
    const index = this.options.ns.indexOf(ns);
    if (index > -1) {
      this.options.ns.splice(index, 1);
    }
  }
  getResource(lng, ns, key, options = {}) {
    const keySeparator = options.keySeparator !== void 0 ? options.keySeparator : this.options.keySeparator;
    const ignoreJSONStructure = options.ignoreJSONStructure !== void 0 ? options.ignoreJSONStructure : this.options.ignoreJSONStructure;
    const path11 = [lng, ns];
    if (key) {
      if (Array.isArray(key)) {
        path11.push(...key);
      } else if (isString(key) && keySeparator) {
        path11.push(...key.split(keySeparator));
      } else {
        path11.push(key);
      }
    }
    const result = getPath(this.data, path11);
    if (result != null || !ignoreJSONStructure || !isString(key)) return result;
    return deepFind(this.data?.[lng]?.[ns], key, keySeparator);
  }
  addResource(lng, ns, key, value, options = {
    silent: false
  }) {
    assertSeparateArguments("addResource", lng, ns, key);
    const keySeparator = options.keySeparator !== void 0 ? options.keySeparator : this.options.keySeparator;
    let path11 = [lng, ns];
    if (key) path11 = path11.concat(keySeparator ? key.split(keySeparator) : key);
    this.addNamespaces(ns);
    setPath(this.data, path11, value);
    if (!options.silent) this.emit("added", lng, ns, key, value);
  }
  addResources(lng, ns, resources, options = {
    silent: false
  }) {
    assertSeparateArguments("addResources", lng, ns);
    Object.keys(resources || {}).forEach((m) => {
      if (m === "__proto__" || m === "constructor") return;
      this.addResource(lng, ns, m, resources[m], {
        silent: true
      });
    });
    if (!options.silent) this.emit("added", lng, ns, resources);
  }
  addResourceBundle(lng, ns, resources, deep, overwrite, options = {
    silent: false,
    skipCopy: false
  }) {
    assertSeparateArguments("addResourceBundle", lng, ns);
    const path11 = [lng, ns];
    this.addNamespaces(ns);
    let pack = getPath(this.data, path11) || {};
    if (!options.skipCopy) resources = JSON.parse(JSON.stringify(resources));
    if (deep) {
      deepExtend(pack, resources, overwrite);
    } else {
      pack = {
        ...pack,
        ...resources
      };
    }
    setPath(this.data, path11, pack);
    if (!options.silent) this.emit("added", lng, ns, resources);
  }
  removeResourceBundle(lng, ns) {
    if (this.hasResourceBundle(lng, ns)) {
      delete this.data[lng][ns];
    }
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
    const data2 = this.getDataByLanguage(lng);
    const n = data2 && Object.keys(data2) || [];
    return !!n.find((v) => {
      const bundle = data2[v];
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
var PATH_KEY = /* @__PURE__ */ Symbol("i18next/PATH_KEY");
function createProxy() {
  const state = [];
  const handler = /* @__PURE__ */ Object.create(null);
  let proxy;
  handler.get = (target, key) => {
    proxy?.revoke?.();
    if (key === PATH_KEY) return state;
    state.push(key);
    proxy = Proxy.revocable(target, handler);
    return proxy.proxy;
  };
  return Proxy.revocable(/* @__PURE__ */ Object.create(null), handler).proxy;
}
function keysFromSelector(selector, opts) {
  const {
    [PATH_KEY]: path11
  } = selector(createProxy());
  const keySeparator = opts?.keySeparator || ".";
  const nsSeparator = opts?.nsSeparator ?? ":";
  const strict = opts?.enableSelector === "strict";
  if (path11.length > 1 && nsSeparator) {
    const ns = opts?.ns;
    const nsList = strict ? Array.isArray(ns) ? ns : ns ? [ns] : null : Array.isArray(ns) ? ns : null;
    if (nsList) {
      const candidates = strict ? nsList : nsList.length > 1 ? nsList.slice(1) : [];
      if (candidates.includes(path11[0])) {
        return `${path11[0]}${nsSeparator}${path11.slice(1).join(keySeparator)}`;
      }
    }
  }
  return path11.join(keySeparator);
}
var isZeroCount = (count2) => count2 === 0 || typeof count2 === "bigint" && !count2;
var shouldHandleAsObject = (res) => !isString(res) && typeof res !== "boolean" && typeof res !== "number";
var Translator = class _Translator extends EventEmitter {
  constructor(services, options = {}) {
    super();
    copy(["resourceStore", "languageUtils", "pluralResolver", "interpolator", "backendConnector", "i18nFormat", "utils", "postProcessors"], services, this);
    this.options = options;
    if (this.options.keySeparator === void 0) {
      this.options.keySeparator = ".";
    }
    this.logger = (services.logger || baseLogger).create("translator");
    this.checkedLoadedFor = {};
  }
  changeLanguage(lng) {
    if (lng) this.language = lng;
  }
  exists(key, o = {
    interpolation: {}
  }) {
    const opt = {
      ...o
    };
    if (key == null) return false;
    const resolved = this.resolve(key, opt);
    if (resolved?.res === void 0) return false;
    const isObject = shouldHandleAsObject(resolved.res);
    if (opt.returnObjects === false && isObject) {
      return false;
    }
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
      if (m && m.length > 0) {
        return {
          key,
          namespaces: isString(namespaces) ? [namespaces] : namespaces
        };
      }
      const parts = key.split(nsSeparator);
      if (nsSeparator !== keySeparator || nsSeparator === keySeparator && this.options.ns.includes(parts[0])) namespaces = parts.shift();
      key = parts.join(keySeparator === false ? nsSeparator : keySeparator);
    }
    return {
      key,
      namespaces: isString(namespaces) ? [namespaces] : namespaces
    };
  }
  translate(keys, o, lastKey) {
    let opt = typeof o === "object" ? {
      ...o
    } : o;
    if (typeof opt !== "object" && this.options.overloadTranslationOptionHandler) {
      opt = this.options.overloadTranslationOptionHandler(arguments);
    }
    if (typeof opt === "object") opt = {
      ...opt
    };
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
    const {
      key,
      namespaces
    } = this.extractFromKey(keys[keys.length - 1], opt);
    const namespace = namespaces[namespaces.length - 1];
    let nsSeparator = opt.nsSeparator !== void 0 ? opt.nsSeparator : this.options.nsSeparator;
    if (nsSeparator === void 0) nsSeparator = ":";
    const lng = opt.lng || this.language;
    const appendNamespaceToCIMode = opt.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
    if (lng?.toLowerCase() === "cimode") {
      if (appendNamespaceToCIMode) {
        if (returnDetails) {
          return {
            res: `${namespace}${nsSeparator}${key}`,
            usedKey: key,
            exactUsedKey: key,
            usedLng: lng,
            usedNS: namespace,
            usedParams: this.getUsedParamsDetails(opt)
          };
        }
        return `${namespace}${nsSeparator}${key}`;
      }
      if (returnDetails) {
        return {
          res: key,
          usedKey: key,
          exactUsedKey: key,
          usedLng: lng,
          usedNS: namespace,
          usedParams: this.getUsedParamsDetails(opt)
        };
      }
      return key;
    }
    const resolved = this.resolve(keys, opt);
    let res = resolved?.res;
    const resUsedKey = resolved?.usedKey || key;
    const resExactUsedKey = resolved?.exactUsedKey || key;
    const noObject = ["[object Number]", "[object Function]", "[object RegExp]"];
    const joinArrays = opt.joinArrays !== void 0 ? opt.joinArrays : this.options.joinArrays;
    const handleAsObjectInI18nFormat = !this.i18nFormat || this.i18nFormat.handleAsObject;
    const needsPluralHandling = opt.count !== void 0 && !isString(opt.count);
    const hasDefaultValue = _Translator.hasDefaultValue(opt);
    const defaultValueSuffix = needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, opt) : "";
    const defaultValueSuffixOrdinalFallback = opt.ordinal && needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, {
      ordinal: false
    }) : "";
    const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && isZeroCount(opt.count);
    const sep = this.options.pluralSeparator;
    const otherDefaultValue = opt.defaultValue ?? (needsPluralHandling ? opt[`defaultValue${opt.ordinal ? `${sep}ordinal${sep}` : sep}other`] : void 0);
    const countDefaultValue = opt[`defaultValue${defaultValueSuffix}`] ?? opt[`defaultValue${defaultValueSuffixOrdinalFallback}`] ?? otherDefaultValue;
    const defaultValue = (needsZeroSuffixLookup ? opt[`defaultValue${sep}zero`] : void 0) ?? countDefaultValue;
    let resForObjHndl = res;
    if (handleAsObjectInI18nFormat && !res && hasDefaultValue) {
      resForObjHndl = defaultValue;
    }
    const handleAsObject = shouldHandleAsObject(resForObjHndl);
    const resType = Object.prototype.toString.apply(resForObjHndl);
    const isObjectHit = handleAsObjectInI18nFormat && resForObjHndl && handleAsObject && !noObject.includes(resType) && !(isString(joinArrays) && Array.isArray(resForObjHndl));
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
    if (objectNotReturned) {
      this.logger.warn("accessing an object - but returnObjects options is not enabled!");
    }
    if (isObjectHit && !objectNotReturned) {
      if (keySeparator) {
        const resTypeIsArray = Array.isArray(resForObjHndl);
        const copy2 = resTypeIsArray ? [] : {};
        const newKeyToUse = resTypeIsArray ? resExactUsedKey : resUsedKey;
        for (const m in resForObjHndl) {
          if (Object.prototype.hasOwnProperty.call(resForObjHndl, m)) {
            const deepKey = `${newKeyToUse}${keySeparator}${m}`;
            if (hasDefaultValue && !res) {
              copy2[m] = this.translate(deepKey, {
                ...opt,
                defaultValue: shouldHandleAsObject(defaultValue) ? defaultValue[m] : void 0,
                ...{
                  joinArrays: false,
                  ns: namespaces
                }
              });
            } else {
              copy2[m] = this.translate(deepKey, {
                ...opt,
                ...{
                  joinArrays: false,
                  ns: namespaces
                }
              });
            }
            if (copy2[m] === deepKey) copy2[m] = resForObjHndl[m];
          }
        }
        res = copy2;
      }
    } else if (handleAsObjectInI18nFormat && isString(joinArrays) && Array.isArray(res)) {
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
      const missingKeyNoValueFallbackToKey = opt.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey;
      const resForMissing = missingKeyNoValueFallbackToKey && usedKey ? void 0 : res;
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
        if (this.options.saveMissingTo === "fallback" && fallbackLngs && fallbackLngs[0]) {
          for (let i = 0; i < fallbackLngs.length; i++) {
            lngs.push(fallbackLngs[i]);
          }
        } else if (this.options.saveMissingTo === "all") {
          lngs = this.languageUtils.toResolveHierarchy(opt.lng || this.language);
        } else {
          lngs.push(opt.lng || this.language);
        }
        const send2 = (l, k, specificDefaultValue) => {
          const defaultForMissing = hasDefaultValue && specificDefaultValue !== res ? specificDefaultValue : resForMissing;
          if (this.options.missingKeyHandler) {
            this.options.missingKeyHandler(l, namespace, k, defaultForMissing, updateMissing, opt);
          } else if (this.backendConnector?.saveMissing) {
            this.backendConnector.saveMissing(l, namespace, k, defaultForMissing, updateMissing, opt, void 0, this.utils?.hasLoadedNamespace);
          }
          this.emit("missingKey", l, namespace, k, res);
        };
        if (this.options.saveMissing) {
          if (this.options.saveMissingPlurals && needsPluralHandling) {
            lngs.forEach((language) => {
              const suffixes = this.pluralResolver.getSuffixes(language, opt);
              const zeroDefaultValue = opt[`defaultValue${sep}zero`];
              if (needsZeroSuffixLookup && zeroDefaultValue !== void 0 && zeroDefaultValue !== null && !suffixes.includes(`${sep}zero`)) {
                suffixes.push(`${sep}zero`);
              }
              suffixes.forEach((suffix) => {
                send2([language], key + suffix, opt[`defaultValue${suffix}`] ?? (suffix === defaultValueSuffix ? countDefaultValue : otherDefaultValue) ?? defaultValue);
              });
            });
          } else {
            send2(lngs, key, defaultValue);
          }
        }
      }
      res = this.extendTranslation(res, keys, opt, resolved, lastKey);
      if (usedKey && res === key && this.options.appendNamespaceToMissingKey) {
        res = `${namespace}${nsSeparator}${key}`;
      }
      if ((usedKey || usedDefault) && this.options.parseMissingKeyHandler) {
        res = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${namespace}${nsSeparator}${key}` : key, usedDefault ? res : void 0, opt);
      }
    }
    if (returnDetails) {
      resolved.res = res;
      resolved.usedParams = this.getUsedParamsDetails(opt);
      return resolved;
    }
    return res;
  }
  extendTranslation(res, key, opt, resolved, lastKey) {
    if (this.i18nFormat?.parse) {
      res = this.i18nFormat.parse(res, {
        ...this.options.interpolation.defaultVariables,
        ...opt
      }, opt.lng || this.language || resolved.usedLng, resolved.usedNS, resolved.usedKey, {
        resolved
      });
    } else if (!opt.skipInterpolation) {
      if (opt.interpolation) this.interpolator.init({
        ...opt,
        ...{
          interpolation: {
            ...this.options.interpolation,
            ...opt.interpolation
          }
        }
      });
      const skipOnVariables = isString(res) && (opt?.interpolation?.skipOnVariables !== void 0 ? opt.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
      let nestBef;
      if (skipOnVariables) {
        const nb = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
        nestBef = nb && nb.length;
      }
      let data2 = opt.replace && !isString(opt.replace) ? opt.replace : opt;
      if (this.options.interpolation.defaultVariables) data2 = {
        ...this.options.interpolation.defaultVariables,
        ...data2
      };
      res = this.interpolator.interpolate(res, data2, opt.lng || this.language || resolved.usedLng, opt);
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
    const postProcessorNames = isString(postProcess) ? [postProcess] : postProcess;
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
    if (isString(keys)) keys = [keys];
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
      const needsPluralHandling = opt.count !== void 0 && !isString(opt.count);
      const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && isZeroCount(opt.count);
      const needsContextHandling = opt.context !== void 0 && (isString(opt.context) || typeof opt.context === "number") && opt.context !== "";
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
          if (this.i18nFormat?.addLookupKeys) {
            this.i18nFormat.addLookupKeys(finalKeys, key, code, ns, opt);
          } else {
            let pluralSuffix;
            if (needsPluralHandling) pluralSuffix = this.pluralResolver.getSuffix(code, opt.count, opt);
            const zeroSuffix = `${this.options.pluralSeparator}zero`;
            const ordinalPrefix = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
            if (needsPluralHandling) {
              if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) {
                finalKeys.push(key + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
              }
              finalKeys.push(key + pluralSuffix);
              if (needsZeroSuffixLookup) {
                finalKeys.push(key + zeroSuffix);
              }
            }
            if (needsContextHandling) {
              const contextKey = `${key}${this.options.contextSeparator || "_"}${opt.context}`;
              finalKeys.push(contextKey);
              if (needsPluralHandling) {
                if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) {
                  finalKeys.push(contextKey + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                }
                finalKeys.push(contextKey + pluralSuffix);
                if (needsZeroSuffixLookup) {
                  finalKeys.push(contextKey + zeroSuffix);
                }
              }
            }
            if (needsPluralHandling) {
              const otherSuffix = `${opt.ordinal ? ordinalPrefix : this.options.pluralSeparator}other`;
              if (pluralSuffix !== otherSuffix) {
                if (needsContextHandling) {
                  finalKeys.unshift(`${key}${this.options.contextSeparator || "_"}${opt.context}${otherSuffix}`);
                }
                finalKeys.unshift(key + otherSuffix);
              }
            }
          }
          let possibleKey;
          while (possibleKey = finalKeys.pop()) {
            if (!this.isValidLookup(found)) {
              exactUsedKey = possibleKey;
              found = this.getResource(code, ns, possibleKey, opt);
            }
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
    const optionsKeys = ["defaultValue", "ordinal", "context", "replace", "lng", "lngs", "fallbackLng", "ns", "keySeparator", "nsSeparator", "returnObjects", "returnDetails", "joinArrays", "postProcess", "interpolation"];
    const useOptionsReplaceForData = options.replace && !isString(options.replace);
    let data2 = useOptionsReplaceForData ? options.replace : options;
    if (useOptionsReplaceForData && typeof options.count !== "undefined") {
      data2 = {
        ...data2,
        count: options.count
      };
    }
    if (this.options.interpolation.defaultVariables) {
      data2 = {
        ...this.options.interpolation.defaultVariables,
        ...data2
      };
    }
    if (!useOptionsReplaceForData) {
      data2 = {
        ...data2
      };
      for (const key of optionsKeys) {
        delete data2[key];
      }
    }
    return data2;
  }
  static hasDefaultValue(options) {
    const prefix = "defaultValue";
    for (const option in options) {
      if (Object.prototype.hasOwnProperty.call(options, option) && option.startsWith(prefix) && void 0 !== options[option]) {
        return true;
      }
    }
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
    if (!isString(code)) return code;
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
      } catch (e) {
      }
      if (canonical && (hasSubtags || canonical.toLowerCase() === code.toLowerCase())) {
        return this.options.lowerCaseLng ? canonical.toLowerCase() : canonical;
      }
      if (canonical) return code.toLowerCase();
    }
    return this.options.lowerCaseLng || this.options.cleanCode && !hasSubtags ? code.toLowerCase() : code;
  }
  isSupportedCode(code) {
    if (this.options.load === "languageOnly" || this.options.nonExplicitSupportedLngs) {
      code = this.getLanguagePartFromCode(code);
    }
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
    if (!found && this.options.supportedLngs) {
      codes.forEach((code) => {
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
    }
    if (!found) found = this.getFallbackCodes(this.options.fallbackLng)[0];
    return found;
  }
  getFallbackCodes(fallbacks, code) {
    if (!fallbacks) return [];
    if (typeof fallbacks === "function") fallbacks = fallbacks(code);
    if (isString(fallbacks)) fallbacks = [fallbacks];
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
    const hasCacheableFallback = fallbackCode === void 0 || fallbackCode === false || isString(fallbackCode);
    const usesUncacheableOptionsFallback = fallbackCode === void 0 && typeof this.options.fallbackLng === "function";
    const cacheable = isString(code) && hasCacheableFallback && !usesUncacheableOptionsFallback;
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
      if (this.isSupportedCode(c)) {
        codes.push(c);
      } else {
        this.logger.warn(`rejecting language code not found in supportedLngs: ${c}`);
      }
    };
    if (isString(code) && (code.includes("-") || code.includes("_"))) {
      if (this.options.load !== "languageOnly") addCode(this.formatLanguageCode(code));
      if (this.options.load !== "languageOnly" && this.options.load !== "currentOnly") addCode(this.getScriptPartFromCode(code));
      if (this.options.load !== "currentOnly") addCode(this.getLanguagePartFromCode(code));
    } else if (isString(code)) {
      addCode(this.formatLanguageCode(code));
    }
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
  select: (count2) => count2 === 1 ? "one" : "other",
  resolvedOptions: () => ({
    pluralCategories: ["one", "other"]
  })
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
    if (cacheKey in this.pluralRulesCache) {
      return this.pluralRulesCache[cacheKey];
    }
    let rule;
    try {
      rule = new Intl.PluralRules(cleanedCode, {
        type
      });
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
  getSuffix(code, count2, options = {}) {
    const rule = this.getRule(code, options);
    if (rule) {
      const n = typeof count2 === "bigint" ? Number(count2) : count2;
      return `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ""}${rule.select(n)}`;
    }
    this.logger.warn(`no plural rule found for: ${code}`);
    return this.getSuffix("dev", count2, options);
  }
};
var deepFindWithDefaults = (data2, defaultData, key, keySeparator = ".", ignoreJSONStructure = true) => {
  let path11 = getPathWithDefaults(data2, defaultData, key);
  if (path11 == null && ignoreJSONStructure && isString(key)) {
    path11 = deepFind(data2, key, keySeparator);
    if (path11 === void 0) path11 = deepFind(defaultData, key, keySeparator);
  }
  return path11;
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
    if (!options.interpolation) options.interpolation = {
      escapeValue: true
    };
    const {
      escape: escape$1,
      escapeValue,
      useRawValueToEscape,
      prefix,
      suffix,
      formatSeparator,
      unescapeSuffix,
      unescapePrefix,
      nestingPrefix,
      nestingSuffix,
      nestingOptionsSeparator,
      maxReplaces,
      alwaysFormat
    } = options.interpolation;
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
  interpolate(str, data2, lng, options, escape2) {
    let match;
    let value;
    let replaces;
    const original = str;
    const defaultData = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {};
    const handleFormat = (key) => {
      if (!key.includes(this.formatSeparator)) {
        const path11 = deepFindWithDefaults(data2, defaultData, key, this.options.keySeparator, this.options.ignoreJSONStructure);
        return this.alwaysFormat ? this.format(path11, void 0, lng, {
          ...options,
          ...data2,
          interpolationkey: key
        }) : path11;
      }
      const p = key.split(this.formatSeparator);
      const k = p.shift().trim();
      const f = p.join(this.formatSeparator).trim();
      return this.format(deepFindWithDefaults(data2, defaultData, k, this.options.keySeparator, this.options.ignoreJSONStructure), f, lng, {
        ...options,
        ...data2,
        interpolationkey: k
      });
    };
    this.resetRegExp();
    if (typeof str === "string" && /\$t\([^)]*\{[^}]*\{\{-/.test(str)) {
      this.logger.warn("nesting options string contains a variable inserted unescaped with {{- }}: if its value is attacker-controlled it can inject additional nesting options (e.g. redirect lng/ns). Use {{var}} there, which is escaped for the options, or sanitise untrusted input before passing it to t().");
    }
    const missingInterpolationHandler = options?.missingInterpolationHandler || this.options.missingInterpolationHandler;
    const skipOnVariables = options?.interpolation?.skipOnVariables !== void 0 ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
    if (isString(str) && !str.includes(this.prefixText)) return str;
    if (!escape2) {
      escape2 = (val) => this.escapeValue ? this.escape(val) : val;
      if (isString(str) && str.includes(this.nestingPrefixText)) {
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
            out += this.interpolate(str.slice(lastEnd, start), data2, lng, options, escape2) + str.slice(start, end);
            lastEnd = end;
          }
        }
        if (lastEnd) return out + this.interpolate(str.slice(lastEnd), data2, lng, options, escape2);
      }
    }
    const todos = [{
      regex: this.regexpUnescape,
      safeValue: (val) => val
    }, {
      regex: this.regexp,
      safeValue: escape2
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
            value = isString(temp) ? temp : "";
          } else if (options && Object.prototype.hasOwnProperty.call(options, matchedVar.split(this.formatSeparator)[0].trim())) {
            value = "";
          } else if (skipOnVariables) {
            if (this.logger.debug) {
              this.logger.once(`${original}\0${match[0]}`, "warn", `missed to pass in variable ${matchedVar} for interpolating ${original}`);
            }
            value = match[0];
            continue;
          } else {
            this.logger.warn(`missed to pass in variable ${matchedVar} for interpolating ${str}`);
            value = "";
          }
        } else if (!isString(value) && !this.useRawValueToEscape) {
          value = makeString(value);
        }
        const safeValue = makeString(todo.safeValue(value));
        str = str.slice(0, match.index) + safeValue + str.slice(match.index + match[0].length);
        if (skipOnVariables) {
          if (todo.regex === this.regexpUnescape) {
            unescapedValues.push([match.index, match.index + safeValue.length]);
          } else {
            shift += safeValue.length - match[0].length;
          }
          todo.regex.lastIndex += safeValue.length;
          todo.regex.lastIndex -= match[0].length;
        } else {
          todo.regex.lastIndex = 0;
        }
        replaces++;
        if (replaces >= this.maxReplaces) {
          break;
        }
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
      const template2 = `{${c[1]}`;
      key = c[0];
      let optionsString;
      const parse = (escape2) => {
        optionsString = this.interpolate(template2, inheritedOptions, options.lng, options, escape2);
        const matchedSingleQuotes = optionsString.match(/'/g);
        const matchedDoubleQuotes = optionsString.match(/"/g);
        if ((matchedSingleQuotes?.length ?? 0) % 2 === 0 && !matchedDoubleQuotes || (matchedDoubleQuotes?.length ?? 0) % 2 !== 0) {
          optionsString = optionsString.replace(/'/g, '"');
        }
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
    if (isString(str) && !str.includes(this.nestingPrefixText)) return str;
    const nestingRegexp = new RegExp(this.nestingRegexp);
    let out = "";
    let lastEnd = 0;
    while (match = nestingRegexp.exec(str)) {
      let formatters = [];
      clonedOptions = {
        ...options
      };
      clonedOptions = clonedOptions.replace && !isString(clonedOptions.replace) ? clonedOptions.replace : clonedOptions;
      clonedOptions.applyPostProcessor = false;
      delete clonedOptions.defaultValue;
      const keyEndIndex = /{.*}/s.test(match[1]) ? match[1].lastIndexOf("}") + 1 : match[1].indexOf(this.formatSeparator);
      if (keyEndIndex !== -1) {
        formatters = match[1].slice(keyEndIndex).split(this.formatSeparator).map((elem) => elem.trim()).filter(Boolean);
        match[1] = match[1].slice(0, keyEndIndex);
      }
      value = fc(handleHasOptions.call(this, match[1].trim(), clonedOptions), clonedOptions);
      if (value && match[0] === str && !isString(value)) return value;
      if (!isString(value)) value = makeString(value);
      if (!value) {
        this.logger.warn(`missed to resolve ${match[1]} for nesting ${str}`);
        value = "";
      }
      if (formatters.length) {
        value = formatters.reduce((v, f) => this.format(v, f, options.lng, {
          ...options,
          interpolationkey: match[1].trim()
        }), value.trim());
      }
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
    } else {
      const opts = optStr.split(";");
      opts.forEach((opt) => {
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
    if (o && o.interpolationkey && o.formatParams && o.formatParams[o.interpolationkey] && o[o.interpolationkey]) {
      optForCache = {
        ...optForCache,
        [o.interpolationkey]: void 0
      };
    }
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
  init(services, options = {
    interpolation: {}
  }) {
    if (services?.logger?.create) this.logger = services.logger.create("formatter");
    this.formatSeparator = options.interpolation.formatSeparator || ",";
    const cf = options.cacheInBuiltFormats ? createCachedFormatter : createNonCachedFormatter;
    this.formats = {
      number: cf((lng, opt) => {
        const formatter = new Intl.NumberFormat(lng, {
          ...opt
        });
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
        const formatter = new Intl.DateTimeFormat(lng, {
          ...opt
        });
        return (val) => formatter.format(val);
      }),
      relativetime: cf((lng, opt) => {
        const formatter = new Intl.RelativeTimeFormat(lng, {
          ...opt
        });
        return (val) => formatter.format(val, opt.range || "day");
      }),
      list: cf((lng, opt) => {
        const formatter = new Intl.ListFormat(lng, {
          ...opt
        });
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
      while (f.indexOf("(") > -1 && !f.includes(")") && i + 1 < rawFormats.length) {
        f = `${f}${this.formatSeparator}${rawFormats[++i]}`;
      }
      formats.push(f);
    }
    const result = formats.reduce((mem, f) => {
      const {
        formatName,
        formatOptions
      } = parseFormatStr(f);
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
      } else {
        this.logger.warn(`there was no format function for ${formatName}`);
      }
      return mem;
    }, value);
    return result;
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
    if (this.backend && this.callbackApi === void 0 && (this.backend.read || this.backend.create)) {
      this.logger.deprecate("backend: set callbackApi to declare the calling convention (true: read(language, namespace, callback) and create(languages, namespace, key, fallbackValue, callback, options); false: both return a promise or a value); guessing it from the number of parameters is deprecated");
    }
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
        if (!options.reload && this.store.hasResourceBundle(lng, ns)) {
          this.state[name] = 2;
        } else if (!options.reload && this.state[name] < 0) ;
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
    if (Object.keys(toLoad).length || Object.keys(pending).length) {
      this.queue.push({
        pending,
        pendingCount: Object.keys(pending).length,
        loaded: {},
        errors: [],
        callback
      });
    }
    return {
      toLoad: Object.keys(toLoad),
      pending: Object.keys(pending),
      toLoadLanguages: Object.keys(toLoadLanguages),
      toLoadNamespaces: Object.keys(toLoadNamespaces)
    };
  }
  loaded(name, err, data2) {
    const s = name.split("|");
    const lng = s[0];
    const ns = s[1];
    if (err) this.emit("failedLoading", lng, ns, err);
    if (!err && data2) {
      this.store.addResourceBundle(lng, ns, data2, void 0, void 0, {
        skipCopy: true
      });
    }
    this.state[name] = err ? -1 : 2;
    if (err && data2) this.state[name] = 0;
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
          if (loadedKeys.length) {
            loadedKeys.forEach((n) => {
              if (loaded[l][n] === void 0) loaded[l][n] = true;
            });
          }
        });
        q.done = true;
        try {
          if (q.errors.length) {
            q.callback(q.errors);
          } else {
            q.callback();
          }
        } catch (e) {
          thrown.push(e);
        }
      }
    });
    this.queue = this.queue.filter((q) => !q.done);
    this.emit("loaded", loaded);
    if (thrown.length) throw thrown[0];
  }
  read(lng, ns, fcName, tried = 0, wait2 = this.retryTimeout, callback) {
    if (!lng.length) return callback(null, {});
    if (this.readingCalls >= this.maxParallelReads) {
      this.waitingReads.push({
        lng,
        ns,
        fcName,
        tried,
        wait: wait2,
        callback
      });
      return;
    }
    this.readingCalls++;
    const resolver = (err, data2) => {
      this.readingCalls--;
      if (this.waitingReads.length > 0) {
        const next = this.waitingReads.shift();
        this.read(next.lng, next.ns, next.fcName, next.tried, next.wait, next.callback);
      }
      if (err && data2 && tried < this.maxRetries) {
        setTimeout(() => {
          this.read(lng, ns, fcName, tried + 1, wait2 * 2, callback);
        }, wait2);
        return;
      }
      callback(err, data2);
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
      if (r && typeof r.then === "function") {
        r.then((data2) => resolver(null, data2), resolver);
      } else {
        resolver(null, r);
      }
      return;
    }
    return fc(lng, ns, resolver);
  }
  prepareLoading(languages, namespaces, options = {}, callback) {
    if (!this.backend) {
      this.logger.warn("No backend was added via i18next.use. Will not load resources.");
      return callback && callback();
    }
    if (isString(languages)) languages = this.languageUtils.toResolveHierarchy(languages);
    if (isString(namespaces)) namespaces = [namespaces];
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
    this.prepareLoading(languages, namespaces, {
      reload: true
    }, callback);
  }
  loadOne(name, prefix = "") {
    const s = name.split("|");
    const lng = s[0];
    const ns = s[1];
    this.read(lng, ns, "read", void 0, void 0, (err, data2) => {
      if (err) this.logger.warn(`${prefix}loading namespace ${ns} for language ${lng} failed`, err);
      if (!err && data2) this.logger.log(`${prefix}loaded namespace ${ns} for language ${lng}`, data2);
      this.loaded(name, err, data2);
    });
  }
  saveMissing(languages, namespace, key, fallbackValue, isUpdate, options = {}, clb = () => {
  }, hasLoadedNamespace2 = this.newestCloneHasLoadedNamespace || this.services?.utils?.hasLoadedNamespace) {
    if (hasLoadedNamespace2 && !hasLoadedNamespace2(namespace)) {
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
      if (this.callbackApi === false || this.callbackApi === void 0 && fc.length < 6) {
        try {
          let r;
          if (this.callbackApi === false || fc.length === 5) {
            r = fc(languages, namespace, key, fallbackValue, opts);
          } else {
            r = fc(languages, namespace, key, fallbackValue);
          }
          if (r && typeof r.then === "function") {
            r.then((data2) => clb(null, data2)).catch(clb);
          } else {
            clb(null, r);
          }
        } catch (err) {
          clb(err);
        }
      } else {
        fc(languages, namespace, key, fallbackValue, clb, opts);
      }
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
    if (isString(args[1])) ret.defaultValue = args[1];
    if (isString(args[2])) ret.tDescription = args[2];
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
  if (isString(options.ns)) options.ns = [options.ns];
  if (isString(options.fallbackLng)) options.fallbackLng = [options.fallbackLng];
  if (isString(options.fallbackNS)) options.fallbackNS = [options.fallbackNS];
  if (options.supportedLngs && !options.supportedLngs.includes("cimode")) {
    options.supportedLngs = options.supportedLngs.concat(["cimode"]);
  }
  return options;
};
var noop = () => {
};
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
  if (typeof merged.overloadTranslationOptionHandler !== "function") {
    merged.overloadTranslationOptionHandler = defOpts.overloadTranslationOptionHandler;
  }
  return merged;
};
var configuredLanguageCodes = (options) => {
  const codes = [].concat(options.supportedLngs || [], options.preload || []);
  codes.push(...Object.keys(options.resources || {}));
  const fallbackLng = options.fallbackLng;
  if (isString(fallbackLng) || Array.isArray(fallbackLng)) codes.push(...[].concat(fallbackLng));
  else if (fallbackLng && typeof fallbackLng === "object") {
    Object.keys(fallbackLng).forEach((code) => {
      if (code !== "default") codes.push(code);
      codes.push(...[].concat(fallbackLng[code]));
    });
  }
  return codes;
};
var isRefusedLanguageCode = (i18n2, code) => {
  if (!isString(code) || isSafeLanguageCode(code) || i18n2.configuredLngs?.has(code)) return false;
  i18n2.logger.once(`lng:${code}`, "warn", `refused the language code '${code.slice(0, 64)}' from lng, changeLanguage(), the language detector or loadLanguages(): it is not configured and has other characters than letters, digits, '-', '_', '@' and '.' (or '..', or more than 128). List it in supportedLngs to use it`);
  return true;
};
var bindMemberFunctions = (inst) => {
  const mems = Object.getOwnPropertyNames(Object.getPrototypeOf(inst));
  mems.forEach((mem) => {
    if (typeof inst[mem] === "function") {
      inst[mem] = inst[mem].bind(inst);
    }
  });
};
var I18n = class _I18n extends EventEmitter {
  constructor(options = {}, callback) {
    super();
    this.userOptions = transformOptions(options);
    this.options = withDefaults(this.userOptions);
    this.services = {
      postProcessors: /* @__PURE__ */ Object.create(null)
    };
    this.logger = new Logger(null, this.options);
    this.modules = {
      external: []
    };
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
      if (isString(options.ns)) {
        options.defaultNS = options.ns;
      } else if (!options.ns.includes("translation")) {
        options.defaultNS = options.ns[0];
      }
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
    if (userOptions.keySeparator !== void 0) {
      this.options.userDefinedKeySeparator = userOptions.keySeparator;
    }
    if (userOptions.nsSeparator !== void 0) {
      this.options.userDefinedNsSeparator = userOptions.nsSeparator;
    }
    if (!this.options.isClone) {
      this.configuredLngs = /* @__PURE__ */ new Set([...this.configuredLngs || [], ...configuredLanguageCodes(userOptions)]);
    }
    const createClassOnDemand = (ClassOrObject) => {
      if (!ClassOrObject) return null;
      if (typeof ClassOrObject === "function") return new ClassOrObject();
      return ClassOrObject;
    };
    if (!this.options.isClone) {
      this.logger.init(createClassOnDemand(this.modules.logger), this.options);
      const {
        logger
      } = this;
      this.pendingWarnings?.forEach((msg) => this.logger.warn(msg));
      this.pendingWarnings = void 0;
      let formatter;
      if (this.modules.formatter) {
        formatter = this.modules.formatter;
      } else {
        formatter = Formatter;
      }
      const lu = new LanguageUtil(this.options, logger);
      this.store = new ResourceStore(this.options.resources, this.options, logger);
      const s = this.services;
      s.logger = logger;
      s.resourceStore = this.store;
      s.languageUtils = lu;
      s.pluralResolver = new PluralResolver(lu, {
        prepend: this.options.pluralSeparator
      }, logger);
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
        if (s.languageDetector.async && callbackApiOf(s.languageDetector) === void 0) {
          this.logger.deprecate("languageDetector: set callbackApi to declare how the async detect() answers (true: detect(callback); false: detect() returns a promise); guessing it from the number of parameters is deprecated");
        }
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
    if (!this.services.languageDetector && !this.options.lng) {
      this.logger.warn("init: no languageDetector is used and no lng is defined");
    }
    const storeApi = ["getResource", "hasResourceBundle", "getResourceBundle", "getDataByLanguage"];
    storeApi.forEach((fcName) => {
      this[fcName] = (...args) => this.store[fcName](...args);
    });
    const storeApiChained = ["addResource", "addResources", "addResourceBundle", "removeResourceBundle"];
    storeApiChained.forEach((fcName) => {
      this[fcName] = (...args) => {
        this.store[fcName](...args);
        return this;
      };
    });
    const deferred = defer();
    const load = () => {
      const finish = (err, t2) => {
        this.isInitializing = false;
        if (this.isInitialized && !this.initializedStoreOnce) this.logger.warn("init: i18next is already initialized. You should call init just once!");
        this.isInitialized = true;
        if (!this.options.isClone) this.logger.log("initialized", this.options);
        this.emit("initialized", this.options);
        deferred.resolve(t2);
        callback(err, t2);
      };
      if ((this.languages || this.isLanguageChangingTo) && !this.isInitialized) return finish(null, this.t.bind(this));
      this.changeLanguage(this.options.lng, finish);
    };
    if (this.options.resources || !this.options.initAsync) {
      load();
    } else {
      setTimeout(load, 0);
    }
    return deferred;
  }
  loadResources(language, callback = noop) {
    let usedCallback = callback;
    const usedLng = isString(language) ? language : this.language;
    if (typeof language === "function") usedCallback = language;
    if (!this.options.resources || this.options.partialBundledLanguages) {
      if (usedLng?.toLowerCase() === "cimode" && (!this.options.preload || this.options.preload.length === 0)) return usedCallback();
      const toLoad = [];
      const append = (lng) => {
        if (!lng) return;
        if (lng === "cimode") return;
        const lngs = this.services.languageUtils.toResolveHierarchy(lng);
        lngs.forEach((l) => {
          if (l === "cimode") return;
          if (!toLoad.includes(l)) toLoad.push(l);
        });
      };
      if (!usedLng) {
        const fallbacks = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
        fallbacks.forEach((l) => append(l));
      } else {
        append(usedLng);
      }
      this.options.preload?.forEach?.((l) => append(l));
      this.services.backendConnector.load(toLoad, this.options.ns, (e) => {
        if (!e && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
        usedCallback(e);
      });
    } else {
      usedCallback(null);
    }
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
    if (module.type === "backend") {
      setModule("backend");
    }
    if (module.type === "logger" || module.log && module.warn && module.error) {
      this.modules.logger = module;
    }
    if (module.type === "languageDetector") {
      setModule("languageDetector");
    }
    if (module.type === "i18nFormat") {
      setModule("i18nFormat");
    }
    if (module.type === "postProcessor") {
      this.services.postProcessors[module.name] = module;
    }
    if (module.type === "formatter") {
      setModule("formatter");
    }
    if (module.type === "3rdParty") {
      this.modules.external.push(module);
    }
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
      } else {
        this.isLanguageChangingTo = void 0;
      }
      deferred.resolve((...args) => this.t(...args));
      if (callback) callback(err, (...args) => this.t(...args));
    };
    const setLng = (lngs) => {
      if (!lng && !lngs && this.services.languageDetector) lngs = [];
      const {
        supportedLngs
      } = this.options;
      if (lngs && !supportedLngs) {
        const accepted = [].concat(lngs).filter((c) => !isRefusedLanguageCode(this, c));
        if (accepted.length < [].concat(lngs).length) lngs = accepted;
      }
      const fl = isString(lngs) ? lngs : lngs && lngs[0];
      let l = this.store.hasLanguageSomeTranslations(fl) ? fl : this.services.languageUtils.getBestMatchFromCodes(isString(lngs) ? [lngs] : lngs);
      if (supportedLngs && isRefusedLanguageCode(this, l)) l = this.services.languageUtils.getBestMatchFromCodes([]);
      if (l) {
        if (!this.language) {
          setLngProps(l);
        }
        if (!this.translator.language) this.translator.changeLanguage(l);
        this.services.languageDetector?.cacheUserLanguage?.(l);
      }
      this.loadResources(l, (err) => {
        done(err, l);
      });
    };
    if (!lng && this.services.languageDetector && !this.services.languageDetector.async) {
      setLng(this.services.languageDetector.detect());
    } else if (!lng && this.services.languageDetector && this.services.languageDetector.async) {
      const callbackApi = callbackApiOf(this.services.languageDetector);
      if (callbackApi === false || callbackApi === void 0 && this.services.languageDetector.detect.length === 0) {
        this.services.languageDetector.detect().then(setLng);
      } else {
        this.services.languageDetector.detect(setLng);
      }
    } else {
      setLng(lng);
    }
    return deferred;
  }
  getFixedT(lng, ns, keyPrefix, fixedOpts) {
    const scopeNs = fixedOpts?.scopeNs;
    const fixedT = (key, opts, ...rest) => {
      let o;
      if (typeof opts !== "object") {
        o = this.options.overloadTranslationOptionHandler([key, opts].concat(rest));
      } else {
        o = {
          ...opts
        };
      }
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
      if (o.keyPrefix && Array.isArray(key)) {
        resultKey = key.map((k) => {
          if (typeof k === "function") k = keysFromSelector(k, selectorOpts);
          return `${o.keyPrefix}${keySeparator}${k}`;
        });
      } else {
        if (typeof key === "function") key = keysFromSelector(key, selectorOpts);
        resultKey = o.keyPrefix ? `${o.keyPrefix}${keySeparator}${key}` : key;
      }
      return this.t(resultKey, o);
    };
    if (isString(lng)) {
      fixedT.lng = lng;
    } else {
      fixedT.lngs = lng;
    }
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
    const {
      languageUtils
    } = this.services;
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
    if (isString(ns)) ns = [ns];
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
    if (isString(lngs)) lngs = [lngs];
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
    } catch (e) {
    }
    const rtlLngs = ["ar", "shu", "sqr", "ssh", "xaa", "yhd", "yud", "aao", "abh", "abv", "acm", "acq", "acw", "acx", "acy", "adf", "ads", "aeb", "aec", "afb", "ajp", "apc", "apd", "arb", "arq", "ars", "ary", "arz", "auz", "avl", "ayh", "ayl", "ayn", "ayp", "bbz", "pga", "he", "iw", "ps", "pbt", "pbu", "pst", "prp", "prd", "ug", "ur", "ydd", "yds", "yih", "ji", "yi", "hbo", "men", "xmn", "fa", "jpr", "peo", "pes", "prs", "dv", "sam", "ckb"];
    const languageUtils = this.services?.languageUtils || new LanguageUtil(get());
    if (lng.toLowerCase().indexOf("-latn") > 1) return "ltr";
    return rtlLngs.includes(languageUtils.getLanguagePartFromCode(lng)?.toLowerCase()) || lng.toLowerCase().indexOf("-arab") > 1 ? "rtl" : "ltr";
  }
  static createInstance(options = {}, callback) {
    const instance2 = new _I18n(options, callback);
    instance2.createInstance = _I18n.createInstance;
    return instance2;
  }
  cloneInstance(options = {}, callback = noop) {
    const forkResourceStore = options.forkResourceStore;
    if (forkResourceStore) {
      options = {
        ...options
      };
      delete options.forkResourceStore;
    }
    const mergedOptions = {
      ...this.options,
      preload: false,
      ...options,
      ...{
        isClone: true
      }
    };
    const clone = new _I18n(mergedOptions);
    clone.logger = options.debug !== void 0 || options.prefix !== void 0 ? this.logger.clone(options) : this.logger;
    const membersToCopy = ["store", "language"];
    membersToCopy.forEach((m) => {
      clone[m] = this[m];
    });
    clone.services = {
      ...this.services
    };
    clone.services.postProcessors = Object.create(this.services.postProcessors);
    clone.services.utils = {
      ...clone.services.utils,
      hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone),
      reloadResources: clone.reloadResources.bind(clone)
    };
    if (forkResourceStore) {
      const copyData = (obj) => {
        const copied = Array.isArray(obj) ? [...obj] : {
          ...obj
        };
        Object.keys(copied).forEach((k) => {
          if (copied[k] && typeof copied[k] === "object") copied[k] = copyData(copied[k]);
        });
        return copied;
      };
      const clonedData = copyData(this.store.data);
      clone.store = new ResourceStore(clonedData, mergedOptions, this.logger);
      clone.services.resourceStore = clone.store;
    }
    if (options.interpolation) {
      const defOpts = get();
      const mergedInterpolation = {
        ...defOpts.interpolation,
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
};
var instance = I18n.createInstance();
var createInstance = instance.createInstance;
var dir = instance.dir;
var init = instance.init;
var loadResources = instance.loadResources;
var reloadResources = instance.reloadResources;
var use = instance.use;
var changeLanguage = instance.changeLanguage;
var getFixedT = instance.getFixedT;
var t = instance.t;
var exists = instance.exists;
var setDefaultNamespace = instance.setDefaultNamespace;
var hasLoadedNamespace = instance.hasLoadedNamespace;
var loadNamespaces = instance.loadNamespaces;
var loadLanguages = instance.loadLanguages;

// locales/de.json
var de_default = {
  language: {
    name: "Deutsch"
  },
  line: {
    advisor: "Advisor",
    broke: "Cache verloren: {{cause}}",
    low: "wenig Treffer: {{cause}}",
    responses_one: "{{count}} Antwort",
    responses_other: "{{count}} Antworten"
  },
  cause: {
    expired: "abgelaufen {{gap}} > {{lifetime}}",
    compaction: "Unterhaltung komprimiert",
    system: "System-Prompt geändert",
    tools: "Tools {{names}}",
    model: "Modell {{from}}→{{to}}",
    effort: "Effort {{from}}→{{to}}",
    first: "kein früherer Cache",
    unchanged: "Anfrage unverändert",
    unknown: "Ursache unbekannt"
  },
  status: {
    kept: "Cache gehalten",
    low: "wenig Treffer",
    broke: "Cache verloren"
  },
  duration: {
    d: "{{value}} T.",
    h: "{{value}} Std.",
    m: "{{value}} Min.",
    s: "{{value}} Sek.",
    pair: "{{first}} {{second}}"
  },
  push: {
    defaultTitle: "Prompt-Cache verloren · {project}",
    testProject: "Testnachricht"
  },
  error: {
    notObject: "Die Einstellungen müssen ein Objekt sein",
    unknownKeys: "Unbekannte Einstellungen: {{keys}}",
    boolean: "{{key}}: muss true oder false sein",
    oneOf: "{{key}}: muss einer dieser Werte sein: {{allowed}}",
    integerRange: "{{key}}: muss eine ganze Zahl von {{min}} bis {{max}} sein",
    httpUrl: "{{key}}: muss eine http(s)-Serveradresse sein",
    ntfyTopic: "{{key}}: 1 bis 64 Buchstaben, Ziffern, - oder _",
    ignoreModels: "{{key}}: bis zu 50 Einträge mit je höchstens 200 Zeichen",
    causes: "{{key}}: gib nur Ursachen aus dieser Liste an: {{allowed}}",
    ntfyToken: "ntfyToken: muss ein Token ohne Leerzeichen mit höchstens 200 Zeichen sein",
    bodyTooLarge: "Der Anfrageinhalt ist zu groß",
    bodyNotJson: "Der Anfrageinhalt ist kein JSON",
    pushFailed: "ntfy-Push fehlgeschlagen: {{reason}}",
    text: "{{key}}: muss Text sein",
    required: "{{key}}: darf nicht leer sein",
    textLength: "{{key}}: höchstens {{max}} Zeichen",
    unknownPlaceholder: "{{key}}: unbekannter Platzhalter {{name}}",
    chips: "{{key}}: wähle mindestens einen dieser Einträge, jeden höchstens einmal: {{allowed}}",
    unknownChip: "{{key}}: unbekannter Eintrag {{name}}",
    tags: "{{key}}: bis zu 10 Tags mit je höchstens 64 Zeichen, ohne Leerzeichen oder Kommas",
    group: "{{key}}: muss ein Objekt sein",
    ntfyTopicRequired: "Lege ein ntfy-Thema fest, bevor du Push-Benachrichtigungen einschaltest",
    sessionId: "sessionId: muss 1 bis 128 Buchstaben, Ziffern, ., - oder _ enthalten"
  },
  dash: {
    title: "cache-notice-Dashboard",
    boot: {
      loading: "Dashboard wird geladen…",
      failed: "Das Dashboard konnte nicht geladen werden: {{error}}"
    },
    common: {
      retry: "Erneut versuchen",
      cancel: "Abbrechen",
      close: "Schließen",
      dismiss: "Ausblenden",
      on: "An",
      off: "Aus",
      none: "Keine",
      yes: "Ja",
      no: "Nein",
      undo: "Rückgängig"
    },
    nav: {
      label: "Hauptmenü",
      open: "Menü öffnen",
      settings: "Einstellungen",
      sessions: "Sitzungen",
      push: "Push-Benachrichtigungen",
      report: "Bericht",
      devices: "Geräte"
    },
    tab: {
      settings: "Optionen",
      sessions: "Sitzungen",
      push: "Push",
      report: "Bericht",
      devices: "Geräte"
    },
    device: {
      thisDevice: "Dieses Gerät",
      thisNamed: "Dieses Gerät ({{name}})",
      unreachableNamed: "{{name}} (nicht erreichbar)",
      unknown: "Unbekanntes Gerät",
      loadingSettings: "Einstellungen werden geladen…",
      loadFailed: "Die Einstellungen von {{name}} konnten nicht geladen werden: {{error}}"
    },
    scope: {
      label: "Einstellungen anwenden auf",
      all: "Alle Geräte ({{count}})",
      loadFailed: "Änderungen hier erreichen {{name}} nicht. Die Einstellungen konnten nicht geladen werden: {{error}}",
      previewUses: "Die Vorschau verwendet die Einstellungen von {{name}}."
    },
    field: {
      integer: "Gib eine ganze Zahl von {{min}} bis {{max}} ein.",
      lines: "Verwende bis zu {{lines}} Zeilen mit je höchstens {{length}} Zeichen.",
      url: "Gib eine Webadresse ein, die mit https:// beginnt."
    },
    settings: {
      title: "Einstellungen",
      search: "Einstellungen durchsuchen",
      searchPlaceholder: "Einstellungen durchsuchen",
      categories: "Kategorien der Einstellungen",
      allCategories: "Alle Einstellungen",
      results_one: "{{count}} Einstellung gefunden",
      results_other: "{{count}} Einstellungen gefunden",
      noResults: "Keine Einstellung passt zu „{{query}}“.",
      category: {
        notices: "Hinweise im Chat",
        appearance: "Darstellung",
        rule: "Regel für verlorenen Cache",
        dashboard: "Dashboard und Verlauf",
        gateway: "ZGAP-Gateway"
      },
      changedCount_one: "{{count}} geändert",
      changedCount_other: "{{count}} geändert",
      showChanged: "Geänderte Einstellungen anzeigen",
      changedTitle: "Geänderte Einstellungen",
      changedEmpty: "Alle Einstellungen haben ihren Standardwert. Geänderte Einstellungen erscheinen hier.",
      modified: "Geändert",
      mixed: "Gemischt",
      eachDevice: "Je Gerät: {{list}}",
      named: "{{name}}: {{text}}",
      applyFrom: "Auf alle Geräte anwenden",
      appliedFrom: "{{label}} verwendet jetzt auf allen Geräten den Wert von {{name}}",
      saving: "Wird gespeichert…",
      saved: "Gespeichert",
      resetDone: "{{label}} auf Standard zurückgesetzt",
      result: {
        rejected: "Abgelehnt",
        unreachable: "Nicht erreichbar"
      },
      default: "Standard: {{value}}",
      reset: "{{label}} auf Standard ({{value}}) zurücksetzen",
      thisBrowser: "Dieser Browser",
      unsupported: "{{name}} hat diese Einstellung noch nicht. Aktualisiere cache-notice dort, um sie zu ändern.",
      blocked: {
        enabled: "Schalte „Hinweise anzeigen“ ein, um das zu ändern.",
        responseLines: "Wähle bei „Chatzeile pro Antwort“ einen anderen Wert als „Aus“, um das zu ändern."
      },
      file: "Einstellungsdatei: {{path}}",
      preview: {
        title: "Chat-Vorschau",
        note: "Beispielantworten mit diesen Einstellungen",
        empty: "Im Chat erscheint nichts."
      },
      field: {
        enabled: {
          label: "Hinweise anzeigen",
          help: "Schaltet alle Cache-Hinweise im Chat ein oder aus.",
          keywords: "einschalten ausschalten an aus Hinweise Chat enable disable on off"
        },
        responseLines: {
          label: "Chatzeile pro Antwort",
          help: "Legt fest, welche Antworten eine Zeile im Chat bekommen.",
          keywords: "Zeile alle verloren line every break all",
          option: {
            breaks: "Nur wenn der Cache verloren ging",
            all: "Alle Antworten",
            off: "Aus"
          }
        },
        notifyOnToolResponses: {
          label: "Antworten mit Werkzeugaufrufen",
          help: "Die Zeile erscheint, nachdem die Werkzeuge fertig sind.",
          keywords: "Werkzeug tool posttoolbatch hook"
        },
        notifyOnFinalResponse: {
          label: "Letzte Antwort des Durchgangs",
          help: "Die Zeile erscheint direkt nach der Antwort.",
          keywords: "letzte Antwort final stop hook answer"
        },
        turnSummary: {
          label: "Zusammenfassung des Durchgangs",
          help: "Eine 📊-Zeile über den ganzen Durchgang und 📈-Zeilen nach Werkzeugaufrufen.",
          keywords: "Zusammenfassung Durchgang Summe summary turn total",
          option: {
            off: "Aus",
            end: "Am Ende des Durchgangs",
            every: "Auch nach jedem Werkzeugaufruf"
          }
        },
        theme: {
          label: "Design",
          help: "Farben dieses Dashboards.",
          keywords: "dunkel hell Nacht Modus Farbe dark light night mode color theme",
          option: {
            system: "System",
            light: "Hell",
            dark: "Dunkel"
          }
        },
        language: {
          label: "Sprache",
          help: "Sprache des Dashboards, der Chatzeilen und der Push-Benachrichtigungen.",
          keywords: "Sprache Übersetzung language locale translation"
        },
        format: {
          label: "Zeilenformat",
          help: "Kompakt zeigt nur Status, Trefferquote, geschriebene Tokens und Ursache.",
          keywords: "Format kompakt ausführlich kurz compact detailed short",
          option: {
            detailed: "Ausführlich",
            compact: "Kompakt"
          }
        },
        breakBelowPercent: {
          label: "Schwelle für Wiederverwendung",
          help: "Liest eine Antwort weniger als diesen Anteil des wiederverwendbaren Caches erneut, gilt der Cache als verloren.",
          keywords: "Schwelle Prozent Wiederverwendung Regel threshold percent reuse rule"
        },
        minReusableTokens: {
          label: "Mindestens wiederverwendbare Tokens",
          help: "Ein kleinerer wiederverwendbarer Cache wird nicht bewertet.",
          keywords: "Minimum Tokens klein Prompt minimum small"
        },
        minRewrittenTokens: {
          label: "Mindestens neu geschriebene Tokens",
          help: "Kein Hinweis, wenn die Antwort weniger als diese Menge in den Cache geschrieben hat.",
          keywords: "Minimum geschrieben Tokens minimum written"
        },
        ignoreModels: {
          label: "Ignorierte Modelle",
          help: "Eines pro Zeile. Kein Hinweis, wenn die Modell-ID diesen Text enthält.",
          keywords: "ignorieren Modell ausschließen überspringen ignore model skip exclude",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "Ursachen, die nicht als Verlust zählen",
          help: "Eine Antwort, deren Cache aus einer markierten Ursache verloren ging, erhält 🟡 statt 🔴, ohne Push und ohne Eintrag im Verlauf.",
          keywords: "ausschließen ignorieren überspringen Ursache Komprimierung komprimiert exclude ignore cause compaction"
        },
        history: {
          label: "Verlauf speichern",
          help: "Zeichnet verlorene Caches für den Bericht auf. Dieses Gerät behält verlorene Caches 90 Tage lang.",
          keywords: "Verlauf Aufzeichnung Bericht Protokoll history record report log"
        },
        autoStart: {
          label: "Dashboard automatisch starten",
          help: "Registriert den Dashboard-Server beim Start jeder Sitzung von Claude Code.",
          keywords: "Server starten Dienst Hintergrund server start launch service background"
        },
        zgapUrl: {
          label: "Gateway-Adresse",
          help: "Adresse des ZGAP-Gateways, das Verluste erklärt. Wenn du sie änderst, wird ZGAP auf diesem Gerät getrennt.",
          keywords: "zgap gateway url adresse proxy konto anmelden"
        }
      }
    },
    push: {
      title: "Push-Benachrichtigungen",
      delivery: "Zustellung",
      message: "Nachricht",
      chipsHelp: "Kreuze die Teile der Chatzeile an, die gesendet werden sollen, und bring sie in die gewünschte Reihenfolge.",
      placeholders: "Platzhalter: zum Einfügen anklicken",
      moveUp: "{{name}} nach oben verschieben",
      moveDown: "{{name}} nach unten verschieben",
      field: {
        pushNotification: {
          label: "Push senden",
          help: "Abonniere {{url}} in der ntfy-App.",
          helpNoTopic: "Schickt 🔴 verlorene Caches über ntfy an dein Handy. Lege zuerst ein Thema fest.",
          option: {
            off: "Aus",
            final: "Nur letzte Antwort",
            all: "Alle Antworten"
          }
        },
        ntfyServer: {
          label: "ntfy-Server",
          help: "Wenn du einen eigenen Server betreibst, gib seine Adresse ein."
        },
        ntfyTopic: {
          label: "ntfy-Thema",
          help: "Auf einem öffentlichen Server kann jeder mitlesen, der den Namen des Themas kennt.",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "Nachrichtentext",
          help: "Wähle Teile der Chatzeile aus oder schreib den Text selbst.",
          option: {
            chips: "Teile",
            template: "Vorlage"
          }
        },
        body: {
          label: "Textvorlage",
          help: "Schreib die Nachricht mit Platzhaltern."
        },
        title: {
          label: "Titel",
          help: "Lass das Feld leer, um den Standardtitel in der Sprache des Geräts zu verwenden."
        },
        tags: {
          label: "Tags",
          help: "ntfy-Tags, durch Kommas getrennt. ntfy zeigt bekannte Tags als Emoji."
        },
        priority: {
          label: "Priorität",
          help: "Wie deutlich das Handy benachrichtigt."
        }
      },
      priority: {
        "1": "Minimal",
        "2": "Niedrig",
        "3": "Standard",
        "4": "Hoch",
        "5": "Dringend"
      },
      chip: {
        status: "Status",
        hit: "Trefferquote",
        read: "Gelesene Tokens",
        write: "Geschriebene Tokens",
        ttl: "Cache-Lebensdauer",
        since: "Zeit seit letzter Antwort",
        model: "Modell",
        advisor: "Advisor-Aufruf",
        cause: "Ursache",
        project: "Projekt",
        host: "Gerät"
      },
      placeholder: {
        status: "Status-Emoji",
        statusText: "Status als Text",
        hit: "Trefferquote",
        read: "Aus dem Cache gelesene Tokens",
        write: "In den Cache geschriebene Tokens",
        ttl: "Lebensdauer des Caches, den diese Antwort geschrieben hat",
        since: "Zeit seit der vorherigen Antwort",
        model: "Modell",
        advisor: "„Advisor“, wenn die Antwort den Advisor aufgerufen hat",
        cause: "Ursache",
        project: "Name des Projektordners",
        host: "Gerätename",
        line: "Die ganze Chatzeile"
      },
      error: {
        required: "Schreib einen Text oder wechsle zu „Teile“.",
        length: "Verwende höchstens {{max}} Zeichen.",
        placeholder: "{{name}} ist kein Platzhalter. Wähle einen aus der Liste.",
        server: "Gib eine http://- oder https://-Adresse ein.",
        topic: "Verwende 1 bis 64 Buchstaben, Ziffern, - oder _.",
        tags: "Verwende bis zu 10 Tags mit je höchstens 64 Zeichen, ohne Leerzeichen."
      },
      token: {
        label: "ntfy-Zugriffstoken",
        help: "Für Server, die eine Anmeldung verlangen. Es wird nur auf diesem Gerät gespeichert und nie wieder angezeigt.",
        peer: "Lege das Token im eigenen Dashboard von {{name}} fest. Tokens werden nie zwischen Geräten übertragen.",
        set: "Gesetzt",
        notSet: "Nicht gesetzt",
        save: "Token speichern",
        clear: "Löschen",
        saved: "Token gespeichert",
        cleared: "Token gelöscht"
      },
      preview: {
        title: "Vorschau der Benachrichtigung",
        note: "Beispiel für verlorenen Cache ({{language}})",
        now: "jetzt",
        priority: "Priorität {{level}} · {{name}}"
      },
      test: {
        button: "Test-Push senden",
        sent: "Test-Push an {{url}} gesendet",
        peer: "Test-Pushes gehen nur von diesem Gerät aus. Öffne das Dashboard von {{name}}, um dort zu testen.",
        noTopic: "Lege zuerst ein ntfy-Thema fest."
      }
    },
    report: {
      title: "Bericht",
      window: "Zeitraum",
      windowOption: {
        "6h": "6 Std.",
        "24h": "24 Std.",
        "2d": "2 Tage",
        "3d": "3 Tage",
        "4d": "4 Tage",
        "5d": "5 Tage",
        "6d": "6 Tage",
        "7d": "7 Tage"
      },
      windowLong: {
        "6h": "letzten 6 Stunden",
        "24h": "letzten 24 Stunden",
        "2d": "letzten 2 Tagen",
        "3d": "letzten 3 Tagen",
        "4d": "letzten 4 Tagen",
        "5d": "letzten 5 Tagen",
        "6d": "letzten 6 Tagen",
        "7d": "letzten 7 Tagen"
      },
      refresh: "Aktualisieren",
      loading: "Bericht wird geladen…",
      failed: "Der Bericht konnte nicht geladen werden: {{error}}",
      responses_one: "Antwort",
      responses_other: "Antworten",
      breaks_one: "verlorener Cache",
      breaks_other: "verlorene Caches",
      breakRate: "Verlustquote",
      rateUnavailable: "Antworten und Verlustquote sind für diesen Zeitraum nicht verfügbar. {{reasons}}",
      countedSince: "{{name}} zählt Antworten erst seit {{time}}.",
      notCounted: "{{name}} hat noch keine Antworten gezählt.",
      countsUnknown: "{{name}} nutzt eine ältere Version, die nicht meldet, seit wann sie zählt.",
      unreachable: "{{name}} ist nicht erreichbar: {{reason}}. Die verlorenen Caches dieses Geräts fehlen.",
      partial: "Die Liste zeigt {{shown}} von {{total}} verlorenen Caches. Ein Gerät mit ausgeschaltetem Verlauf behält keine.",
      empty: "Keine verlorenen Caches in den {{window}}.",
      emptyRange: "In diesem Bereich gibt es keine verlorenen Caches.",
      tokensWritten: "{{value}} Tokens geschrieben",
      fromGateway: "Gateway",
      advisor: "Advisor",
      gateway: {
        connected: "ZGAP: verbunden · Ursachen aus den Transkripten und vom Gateway",
        off: "ZGAP: aus · Ursachen nur aus den Transkripten",
        unreachable: "ZGAP: nicht erreichbar · Ursachen nur aus den Transkripten · {{reason}}",
        error: "ZGAP: Fehler · Ursachen nur aus den Transkripten · {{reason}}",
        connect: "ZGAP verbinden",
        settings: "ZGAP-Einstellungen öffnen"
      },
      chart: {
        title: "Verlorene Caches im Zeitverlauf",
        reset: "Alle anzeigen",
        label_one: "Streudiagramm mit {{count}} verlorenem Cache von {{from}} bis {{to}}, nach geschriebenen Tokens",
        label_other: "Streudiagramm mit {{count}} verlorenen Caches von {{from}} bis {{to}}, nach geschriebenen Tokens",
        barsLabel: "Balkendiagramm der geschriebenen Tokens von {{from}} bis {{to}}, ein Balken pro Zeitabschnitt, nach Ursache gestapelt",
        bar_one: "{{time}}: {{count}} verlorener Cache, {{written}} Tokens geschrieben",
        bar_other: "{{time}}: {{count}} verlorene Caches, {{written}} Tokens geschrieben",
        barUnrecorded: "{{time}}: nicht auf jedem Gerät aufgezeichnet",
        unit: "Tokens ({{unit}})",
        tokens: "Tokens",
        copy: "Kopieren",
        copied: "Kopiert",
        copyFailed: "Fehlgeschlagen",
        credit: "Gemessen mit cache-notice: {{url}}",
        helpMouse: "Jeder Balken zeigt die in seinem Zeitabschnitt geschriebenen Tokens nach Ursache gestapelt, und die Zeile unter den Balken zählt die verlorenen Caches. Klicke auf einen Balken, um seine verlorenen Caches darunter zu sehen, und zieh über das Diagramm, um zu zoomen. Klicke auf eine Ursache, um sie im Diagramm aus- oder einzublenden, oder auf eine Zeile unter „Ursachen“, um nur diese Ursache zu zeigen.",
        helpTouch: "Jeder Balken zeigt die in seinem Zeitabschnitt geschriebenen Tokens nach Ursache gestapelt, und die Zeile unter den Balken zählt die verlorenen Caches. Tippe auf einen Balken, um seine verlorenen Caches darunter zu sehen, und zieh seitlich, um zu zoomen. Tippe auf eine Ursache, um sie im Diagramm aus- oder einzublenden, oder auf eine Zeile unter „Ursachen“, um nur diese Ursache zu zeigen.",
        legend: "Im Diagramm gezeigte Ursachen",
        allHidden: "Alle Ursachen sind ausgeblendet. Wähle unten eine Ursache, um sie wieder einzublenden.",
        unrecorded: "Nicht auf jedem Gerät aufgezeichnet"
      },
      markers: {
        title: "Versionen",
        item: "Zuerst gesehen am {{time}} auf {{devices}}"
      },
      causes: {
        title: "Ursachen",
        cause: "Ursache",
        count: "Verluste",
        written: "Geschriebene Tokens",
        fromGateway_one: "{{count}} vom Gateway erklärt",
        fromGateway_other: "{{count}} vom Gateway erklärt"
      },
      devices: {
        title: "Geräte"
      },
      list: {
        title_one: "{{count}} verlorener Cache",
        title_other: "{{count}} verlorene Caches",
        details: "Details",
        toggle: "Details zum verlorenen Cache ({{time}}) anzeigen",
        time: "Zeit",
        cause: "Ursache",
        written: "Geschrieben",
        device: "Gerät",
        change: "Was sich geändert hat",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "Gerät",
        pluginVersion: "cache-notice-Version",
        model: "Modell",
        tokens: "Tokens",
        tokensValue: "{{read}} gelesen · {{write}} geschrieben",
        hit: "Trefferquote",
        advisor: "Advisor aufgerufen",
        project: "Projekt",
        cause: "Ursache",
        sourceLocal: "aus dem Transkript",
        sourceGateway: "vom Gateway",
        localCause: "Ursache laut Transkript",
        push: "Push",
        responseId: "Antwort-ID",
        responseModel: "Gateway-Modell",
        cacheTtl: "Cache-Lebensdauer",
        client: "Client",
        account: "Konto",
        accountChanged: "Konto gewechselt"
      },
      cause: {
        expired: {
          label: "Abgelaufen",
          description: "Es verging mehr Zeit als die Lebensdauer des Caches."
        },
        compaction: {
          label: "Komprimiert",
          description: "Die Unterhaltung wurde komprimiert."
        },
        tools: {
          label: "Tools geändert",
          description: "Claude Code hat Tools geladen oder entfernt. Dadurch wird der Prompt neu geschrieben."
        },
        model: {
          label: "Modell gewechselt",
          description: "Die vorherige Antwort nutzte ein anderes Modell."
        },
        effort: {
          label: "Effort geändert",
          description: "Die beiden Antworten nutzten unterschiedliche Effort-Stufen."
        },
        account: {
          label: "Konto gewechselt",
          description: "Das Gateway hat die Anfrage an ein anderes Upstream-Konto geschickt."
        },
        system: {
          label: "System-Prompt geändert",
          description: "Der System-Prompt unterschied sich von dem der vorherigen Anfrage."
        },
        edited: {
          label: "Unterhaltung bearbeitet",
          description: "Frühere Nachrichten unterschieden sich von denen der vorherigen Anfrage."
        },
        first: {
          label: "Kein früherer Cache",
          description: "Keine vorherige Antwort hatte den Prompt im Cache gespeichert."
        },
        unchanged: {
          label: "Anfrage unverändert",
          description: "Claude Code hat dieselben Tools, denselben System-Prompt, dieselben Einstellungen und dieselben früheren Nachrichten gesendet, aber der Cache war weg. Er ging außerhalb von Claude Code verloren, zum Beispiel weil ein Gateway das Konto gewechselt hat."
        },
        unknown: {
          label: "Ursache unbekannt",
          description: "Nichts im Transkript erklärt den Verlust."
        }
      }
    },
    devices: {
      title: "Geräte",
      pairing: {
        title: "Mit diesem Gerät koppeln",
        help: "Um dieses Gerät von einem anderen aus zu verwalten, zeig hier einen Code an und gib ihn auf dem Bildschirm „Geräte“ des anderen Geräts ein.",
        hidden: "Andere Geräte können dieses Gerät noch nicht erreichen. Schalte Tailnet oder LAN ein.",
        show: "Kopplungscode anzeigen",
        showNew: "Neuen Code anzeigen",
        codeLabel: "Kopplungscode {{code}}",
        expiresIn: "Läuft in {{time}} ab",
        expired: "Dieser Code ist abgelaufen."
      },
      exposure: {
        title: "Anderen Geräten erlauben, dieses Gerät zu finden",
        on: "An",
        applying: "Wird angewendet…",
        active: "Andere Geräte können dieses Gerät erreichen.",
        activeAt: "Erreichbar unter {{url}}",
        tailnet: {
          label: "Tailnet",
          help: "Geräte in deinem tailnet erreichen dieses Gerät per HTTPS über tailscale serve."
        },
        lan: {
          label: "LAN",
          help: "Öffnet Port 47831 im lokalen Netz und kündigt dieses Gerät per mDNS an.",
          warning: "LAN-Verkehr ist nicht verschlüsselt. Jeder im Netz kann mitlesen, was die Geräte austauschen. Verwende lieber Tailnet."
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "Lokales Netz",
        available: "Verfügbar",
        discoveredAt: "Zuletzt gesucht: {{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "Keine Adresse"
      },
      list: {
        title: "Geräte",
        discover: "Suchen",
        discovering: "Geräte werden gesucht…",
        failed: "Die Geräte konnten nicht geladen werden: {{error}}",
        empty: "Keine anderen Geräte gefunden. Schalte auf dem anderen Gerät Tailnet oder LAN ein und suche dann erneut.",
        name: "Gerät",
        route: "Adresse",
        version: "Version",
        status: "Status",
        lastSeen: "Zuletzt gesehen",
        actions: "Aktionen",
        thisDevice: "Dieses Gerät",
        paired: "Gekoppelt",
        running: "Läuft",
        reachable: "Erreichbar",
        unreachable: "Nicht erreichbar",
        never: "Nie",
        pair: "Koppeln",
        unpair: "Entkoppeln"
      },
      pair: {
        title: "Mit {{name}} koppeln",
        help: "Gib den 6-stelligen Code ein, der auf {{name}} angezeigt wird. Zeig ihn dort auf dem Bildschirm „Geräte“ an oder führe dort /cache-notice:pair aus.",
        codeLabel: "Kopplungscode",
        codeFormat: "Gib die 6 Ziffern des Codes ein.",
        submit: "Koppeln",
        done: "Mit {{name}} gekoppelt"
      },
      unpair: {
        title: "{{name}} entkoppeln?",
        body: "Beide Geräte vergessen die Kopplung. Um {{name}} wieder zu verwalten, brauchst du einen neuen Code.",
        confirm: "Ja, entkoppeln",
        done: "{{name}} entkoppelt",
        doneLocal: "{{name}} wurde hier entkoppelt. Das Gerät war nicht erreichbar ({{reason}}), daher führt es dieses Gerät weiterhin auf."
      }
    },
    status: {
      title: "Installationsstatus",
      plugin: "Plugin {{version}}",
      t3Missing: "Die Einstellungen von T3 Code wurden nicht gefunden.",
      failed: "Installationsstatus konnte nicht gelesen werden: {{error}}"
    },
    zgap: {
      title: "ZGAP-Verbindung",
      gateway: "Gateway",
      loading: "ZGAP-Verbindung wird geprüft…",
      readFailed: "Die ZGAP-Verbindung konnte nicht geprüft werden: {{error}}",
      pollFailed: "Die Anmeldung konnte nicht geprüft werden. Neuer Versuch läuft. ({{error}})",
      help: "Verbinde ZGAP, damit der Verlauf Ursachen zeigt, die nur das Gateway kennt, zum Beispiel einen Kontowechsel. Das Dashboard sendet Nachrichten-IDs und eine Uhrzeit, nie deine Unterhaltung.",
      connect: "ZGAP verbinden",
      connectAgain: "Erneut verbinden",
      pendingHelp: "Öffne die Anmeldeseite und bestätige mit dem Konto, das deine Claude-Code-Anfragen nutzen. Die Seite zeigt denselben Code.",
      codeLabel: "Anmeldecode {{code}}",
      expiresIn: "Läuft in {{time}} ab",
      open: "Anmeldeseite öffnen",
      waiting: "Warte auf Bestätigung",
      connectedHelp: "Dieses Gerät ist angemeldet. Der Verlauf ergänzt Ursachen vom Gateway.",
      disconnect: "Trennen",
      disconnectedToast: "ZGAP getrennt",
      connectedToast: "ZGAP verbunden",
      expired: "Die ZGAP-Anmeldung ist abgelaufen. Verbinde erneut, um Ursachen vom Gateway zu erhalten.",
      peer: "Jedes Gerät verbindet ZGAP in seinem eigenen Dashboard. Öffne das Dashboard dieses Geräts, um es zu verbinden.",
      state: {
        off: "Nicht verbunden",
        pending: "Wartet",
        connected: "Verbunden",
        expired: "Abgelaufen"
      }
    },
    sessions: {
      title: "Sitzungen",
      help: "Überschreibt die Chatzeilen für einzelne Claude-Code-Sitzungen auf deinen Geräten. Verlauf, Zähler und Push-Benachrichtigungen bleiben unberührt. Du kannst in einer Sitzung auch /cache-notice:session ausführen.",
      refresh: "Aktualisieren",
      loading: "Sitzungen werden geladen…",
      failed: "Sitzungen konnten nicht geladen werden: {{error}}",
      empty: "Es gibt noch keine aktuellen Sitzungen. Starte eine Claude-Code-Sitzung, führe sie fort oder rufe /cache-notice:session darin auf.",
      unknownProject: "Unbekanntes Projekt",
      defaultValue: "Standard ({{value}})",
      resetRow: "Überschreibungen für {{name}} zurücksetzen",
      resetDone: "{{name}} nutzt wieder die Standardeinstellungen für Hinweise im Chat",
      globalOff: "Hinweise anzeigen ist global ausgeschaltet. Keine Sitzung zeigt Chatzeilen, bis du es wieder einschaltest.",
      globalOffSome: "Hinweise anzeigen ist auf {{devices}} ausgeschaltet. Sitzungen dort zeigen keine Chatzeilen, bis du es wieder einschaltest.",
      unreachable: "{{name}} ist nicht erreichbar: {{reason}}. Die Sitzungen dieses Geräts fehlen.",
      openNotices: "Hinweise im Chat öffnen"
    }
  },
  cli: {
    usage: "Aufruf: /cache-notice:dashboard [stop | status | url], /cache-notice:pair, /cache-notice:t3 install | uninstall | status oder /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "Der Dashboard-Server läuft nur unter macOS, Linux und Windows. Die Hinweise im Chat funktionieren auf diesem System trotzdem.",
    on: "an",
    off: "aus",
    dashboard: {
      url: "Dashboard: {{url}}",
      notAnswering: "Der Dashboard-Server hat nicht innerhalb von {{seconds}} Sekunden geantwortet. Siehe {{log}}.",
      openFailed: "Der Browser ließ sich nicht öffnen. Öffne die Adresse oben selbst.",
      stopped: "Der Dashboard-Server wurde gestoppt. Er startet mit der nächsten Claude-Code-Sitzung wieder.",
      stoppedManual: "Der Dashboard-Server wurde gestoppt. Der automatische Start ist aus, also bleibt er gestoppt.",
      noAddress: "Das Dashboard hat noch keine Adresse. Starte es mit /cache-notice:dashboard."
    },
    status: {
      autoStart: "Automatischer Start: {{value}}",
      service: "Dienst: {{value}}",
      server: "Server: {{value}}",
      address: "Adresse: {{url}}",
      registered: "registriert",
      notRegistered: "nicht registriert",
      running: "läuft (Version {{version}}, Prozess {{pid}})",
      runningOld: "läuft mit einer älteren Plugin-Version (Prozess {{pid}}); startet in der nächsten Sitzung neu",
      stopped: "läuft nicht"
    },
    t3: {
      notFound: "Die Einstellungen von T3 Code wurden unter {{path}} nicht gefunden.",
      installed: "T3 Code startet Claude jetzt über {{wrapper}} für: {{instances}}.",
      installedProgram: "T3 Code startet Claude jetzt über {{wrapper}} für: {{instance}}. Der Wrapper startet weiterhin {{program}}.",
      unchanged: "Alle Claude-Instanzen in T3 Code, die einen Wrapper nutzen können, verwenden bereits einen.",
      custom: "Unverändert, weil der Wrapper ihr Programm nicht starten kann: {{instances}}.",
      uninstalled: "Der Pfad zur Claude-Programmdatei wurde wiederhergestellt für: {{instances}}.",
      nothing: "Keine Claude-Instanz in T3 Code verwendet den Wrapper.",
      wrapper: "Wrapper {{path}}: {{state}}",
      present: "installiert",
      absent: "nicht installiert",
      instance: "T3 „{{name}}“",
      instanceOff: "T3 „{{name}}“ (aus)",
      restarts: 'T3 Code startet die Claude-Sitzungen dieser Instanzen jetzt neu. Ein laufender Zug bricht mit "The provider event stream closed unexpectedly" ab; schick in diesem Thread eine Nachricht, um ihn fortzusetzen.'
    },
    pair: {
      code: "Kopplungscode für {{name}}: {{code}}",
      expires_one: "Gib ihn innerhalb von {{count}} Minute auf dem Bildschirm „Geräte“ des anderen Geräts ein. Er gilt nur einmal.",
      expires_other: "Gib ihn innerhalb von {{count}} Minuten auf dem Bildschirm „Geräte“ des anderen Geräts ein. Er gilt nur einmal.",
      hidden: "Andere Geräte können dieses Gerät noch nicht erreichen. Schalte im Dashboard unter „Geräte“ Tailnet oder LAN ein."
    },
    session: {
      usage: "Aufruf: /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "Die aktuelle Sitzungs-ID wurde nicht gefunden. Führe /cache-notice:session in einer Claude-Code-Sitzung aus.",
      unknownOption: "Unbekannte Option: {{name}}. Nutze lines, tools, final oder reset.",
      invalidValue: "{{name}}: muss einer dieser Werte sein: {{allowed}}",
      header: "Sitzung: {{id}}",
      line: "{{label}}: {{value}} ({{source}})",
      sourceSession: "diese Sitzung",
      sourceDefault: "Standard",
      globalOff: "Hinweise anzeigen ist global ausgeschaltet; schalte es im Dashboard ein, damit Chatzeilen erscheinen."
    }
  },
  fleet: {
    error: {
      since: "since: gib eine ISO-8601-Zeit an, etwa 2026-12-11T09:00:00Z",
      notFound: "Dieses Gerät war bei der letzten Suche nicht dabei. Suche erneut und versuche es noch einmal.",
      notPaired: "Dieses Gerät ist nicht mit diesem Gerät gekoppelt.",
      unreachable: "{{name}} ist nicht erreichbar: {{reason}}",
      peer: "{{name}} hat die Anfrage abgelehnt: {{reason}}",
      protocol: "{{name}} verwendet Protokoll {{protocol}}, dieses Gerät Protokoll {{expected}}. Aktualisiere cache-notice auf beiden Geräten.",
      code: "code: gib den 6-stelligen Code ein, den das andere Gerät zeigt",
      targets: "targets: nenne jede Geräte-ID einmal, oder self für dieses Gerät",
      badAnswer: "{{name}} hat eine Antwort geschickt, die diese Version nicht versteht.",
      noStatus: "{{name}} hat eine ältere Version von cache-notice, die ihren Installationsstatus nicht meldet. Aktualisiere cache-notice dort.",
      noSessions: "{{name}} hat eine ältere Version von cache-notice, die keine Sitzungen teilt. Aktualisiere cache-notice dort."
    },
    reason: {
      timeout: "keine Antwort rechtzeitig",
      noRoute: "keine Adresse bekannt",
      noSessions: "verwendet eine ältere Version von cache-notice, die keine Sitzungen teilt"
    },
    source: {
      missing: "Tailscale ist nicht installiert.",
      stopped: "Tailscale läuft nicht ({{detail}}).",
      failed: "Der Tailscale-Status konnte nicht gelesen werden: {{detail}}",
      mdnsFailed: "Die Suche im lokalen Netz ist fehlgeschlagen: {{detail}}"
    },
    exposure: {
      lanFailed: "Der Port im lokalen Netz konnte nicht geöffnet werden: {{reason}}",
      mdnsFailed: "Dieses Gerät konnte im lokalen Netz nicht angekündigt werden: {{reason}}",
      tailscaleFailed: "tailscale serve ist fehlgeschlagen: {{reason}}"
    }
  },
  peer: {
    error: {
      identity: "Die Kopplungsanfrage braucht eine Geräte-ID und einen Gerätenamen.",
      noCode: "Dieses Gerät hat keinen gültigen Kopplungscode. Zeige dort einen neuen an.",
      wrongCode: "Falscher Kopplungscode. Verbleibende Versuche: {{left}}.",
      locked: "Zu viele falsche Codes, deshalb gilt dieser Code nicht mehr. Zeige auf dem Gerät einen neuen an.",
      unauthorized: "Dieses Gerät kennt diese Kopplung nicht. Kopple die beiden Geräte erneut."
    }
  },
  zgap: {
    error: {
      url: "{{key}}: muss eine https-Adresse sein (http nur für 127.0.0.1 oder localhost), ohne Benutzernamen, Query oder Fragment",
      connect: "Die ZGAP-Anmeldung bei {{url}} konnte nicht gestartet werden: {{reason}}"
    },
    reason: {
      timeout: "das Gateway hat nicht innerhalb von {{seconds}} s geantwortet",
      network: "das Gateway ist nicht erreichbar ({{detail}})",
      gateway: "das Gateway hat mit HTTP {{status}} ({{error}}) geantwortet",
      migrating: "das Gateway verschiebt gerade seinen Anfrageverlauf. Versuche es später noch einmal.",
      expired: "die ZGAP-Anmeldung ist abgelaufen. Verbinde dich erneut.",
      codeExpired: "der Anmeldecode ist abgelaufen, bevor er bestätigt wurde. Verbinde dich erneut.",
      badAnswer: "das Gateway hat eine Antwort gesendet, die diese Version nicht versteht",
      internal: "die ZGAP-Verbindung konnte nicht gelesen werden. Trenne sie und verbinde dich erneut."
    }
  }
};

// locales/en.json
var en_default = {
  language: {
    name: "English"
  },
  line: {
    advisor: "advisor",
    broke: "cache broke: {{cause}}",
    low: "low hit: {{cause}}",
    responses_one: "{{count}} response",
    responses_other: "{{count}} responses"
  },
  cause: {
    expired: "expired {{gap}} > {{lifetime}}",
    compaction: "conversation compacted",
    system: "system prompt changed",
    tools: "tools {{names}}",
    model: "model {{from}}→{{to}}",
    effort: "effort {{from}}→{{to}}",
    first: "no earlier cache",
    unchanged: "request unchanged",
    unknown: "cause unknown"
  },
  status: {
    kept: "cache kept",
    low: "low hit",
    broke: "cache broke"
  },
  duration: {
    d: "{{value}}d",
    h: "{{value}}h",
    m: "{{value}}m",
    s: "{{value}}s",
    pair: "{{first}} {{second}}"
  },
  push: {
    defaultTitle: "Prompt cache broke · {project}",
    testProject: "test push"
  },
  error: {
    notObject: "Settings must be an object",
    unknownKeys: "Unknown settings: {{keys}}",
    boolean: "{{key}}: must be true or false",
    oneOf: "{{key}}: must be one of {{allowed}}",
    integerRange: "{{key}}: must be a whole number from {{min}} to {{max}}",
    httpUrl: "{{key}}: must be an http(s) server address",
    ntfyTopic: "{{key}}: use 1 to 64 letters, digits, - or _",
    ignoreModels: "{{key}}: up to 50 entries of at most 200 characters each",
    causes: "{{key}}: list only causes from {{allowed}}",
    ntfyToken: "ntfyToken: must be a token of up to 200 characters without spaces",
    bodyTooLarge: "The request body is too large",
    bodyNotJson: "The request body is not JSON",
    pushFailed: "ntfy push failed: {{reason}}",
    text: "{{key}}: must be text",
    required: "{{key}}: must not be empty",
    textLength: "{{key}}: use at most {{max}} characters",
    unknownPlaceholder: "{{key}}: unknown placeholder {{name}}",
    chips: "{{key}}: choose one or more of {{allowed}}, each at most once",
    unknownChip: "{{key}}: unknown item {{name}}",
    tags: "{{key}}: up to 10 tags of at most 64 characters, without spaces or commas",
    group: "{{key}}: must be an object",
    ntfyTopicRequired: "Set an ntfy topic before you turn on push notifications",
    sessionId: "sessionId: must be 1 to 128 letters, digits, ., -, or _"
  },
  dash: {
    title: "cache-notice dashboard",
    boot: {
      loading: "Loading the dashboard…",
      failed: "Couldn't load the dashboard: {{error}}"
    },
    common: {
      retry: "Try again",
      cancel: "Cancel",
      close: "Close",
      dismiss: "Dismiss",
      on: "On",
      off: "Off",
      none: "None",
      yes: "Yes",
      no: "No",
      undo: "Undo"
    },
    nav: {
      label: "Main",
      open: "Open menu",
      settings: "Settings",
      sessions: "Sessions",
      push: "Push notifications",
      report: "Report",
      devices: "Devices"
    },
    tab: {
      settings: "Settings",
      sessions: "Sessions",
      push: "Push",
      report: "Report",
      devices: "Devices"
    },
    device: {
      thisDevice: "This device",
      thisNamed: "This device ({{name}})",
      unreachableNamed: "{{name}} (not reachable)",
      unknown: "Unknown device",
      loadingSettings: "Loading settings…",
      loadFailed: "Couldn't load {{name}}'s settings: {{error}}"
    },
    scope: {
      label: "Applying settings to",
      all: "All devices ({{count}})",
      loadFailed: "Changes here don't reach {{name}}. Couldn't load its settings: {{error}}",
      previewUses: "Preview uses {{name}}'s settings."
    },
    field: {
      integer: "Enter a whole number from {{min}} to {{max}}.",
      lines: "Use up to {{lines}} lines of up to {{length}} characters each.",
      url: "Enter a web address that starts with https://."
    },
    settings: {
      title: "Settings",
      search: "Search settings",
      searchPlaceholder: "Search settings",
      categories: "Setting categories",
      allCategories: "All settings",
      results_one: "{{count}} setting found",
      results_other: "{{count}} settings found",
      noResults: "No setting matches “{{query}}”.",
      category: {
        notices: "Chat notices",
        appearance: "Appearance",
        rule: "Break rule",
        dashboard: "Dashboard and history",
        gateway: "ZGAP gateway"
      },
      changedCount_one: "{{count}} changed",
      changedCount_other: "{{count}} changed",
      showChanged: "Show changed settings",
      changedTitle: "Changed settings",
      changedEmpty: "Every setting uses its default. Settings you change show up here.",
      modified: "Modified",
      mixed: "Mixed",
      eachDevice: "Each device: {{list}}",
      named: "{{name}}: {{text}}",
      applyFrom: "Apply to every device",
      appliedFrom: "{{label}} now uses {{name}}'s value on every device",
      saving: "Saving…",
      saved: "Saved",
      resetDone: "{{label}} reset to default",
      result: {
        rejected: "Refused",
        unreachable: "Not reachable"
      },
      default: "Default: {{value}}",
      reset: "Reset {{label}} to default ({{value}})",
      thisBrowser: "This browser",
      unsupported: "{{name}} doesn't have this setting yet. Update cache-notice there to change it.",
      blocked: {
        enabled: "Turn on Show notices to change this.",
        responseLines: "Choose a chat line per response other than Off to change this."
      },
      file: "Settings file: {{path}}",
      preview: {
        title: "Chat preview",
        note: "Sample responses with these settings",
        empty: "Nothing appears in the chat."
      },
      field: {
        enabled: {
          label: "Show notices",
          help: "Turns every cache notice in the chat on or off.",
          keywords: "enable disable on off chat"
        },
        responseLines: {
          label: "Chat line per response",
          help: "Which responses get a line in the chat.",
          keywords: "line every break all",
          option: {
            breaks: "Only when the cache broke",
            all: "Every response",
            off: "Off"
          }
        },
        notifyOnToolResponses: {
          label: "Responses that call tools",
          help: "Show the line after the tools finish.",
          keywords: "tool posttoolbatch hook"
        },
        notifyOnFinalResponse: {
          label: "Final response of a turn",
          help: "Show the line right after the answer.",
          keywords: "final stop hook answer"
        },
        turnSummary: {
          label: "Turn summary",
          help: "A 📊 line about the whole turn, and 📈 lines after tool calls.",
          keywords: "summary turn total",
          option: {
            off: "Off",
            end: "At the end of the turn",
            every: "After every tool call too"
          }
        },
        theme: {
          label: "Theme",
          help: "Colors of this dashboard.",
          keywords: "dark light night mode color",
          option: {
            system: "System",
            light: "Light",
            dark: "Dark"
          }
        },
        language: {
          label: "Language",
          help: "Language of the dashboard, chat lines, and push notifications.",
          keywords: "language locale translation"
        },
        format: {
          label: "Line format",
          help: "Compact shows only status, hit rate, tokens written, and cause.",
          keywords: "format compact detailed short",
          option: {
            detailed: "Detailed",
            compact: "Compact"
          }
        },
        breakBelowPercent: {
          label: "Reuse threshold",
          help: "A response that rereads less than this share of the reusable cache is a break.",
          keywords: "threshold percent reuse rule"
        },
        minReusableTokens: {
          label: "Minimum reusable tokens",
          help: "A smaller reusable cache is not judged.",
          keywords: "minimum tokens small prompt"
        },
        minRewrittenTokens: {
          label: "Minimum rewritten tokens",
          help: "No notice when the response wrote less than this to the cache.",
          keywords: "minimum written tokens"
        },
        ignoreModels: {
          label: "Ignore models",
          help: "One per line. No notice when the model ID contains the text.",
          keywords: "ignore model skip exclude",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "Causes that are not breaks",
          help: "A response that broke the cache for a checked cause gets 🟡 instead of 🔴, with no push and no history entry.",
          keywords: "exclude ignore skip cause expected compaction compacted"
        },
        history: {
          label: "Keep history",
          help: "Record breaks for the report. This device keeps breaks for 90 days.",
          keywords: "history record report log"
        },
        autoStart: {
          label: "Start the dashboard automatically",
          help: "Register the dashboard server at each Claude Code session start.",
          keywords: "server start launch service background"
        },
        zgapUrl: {
          label: "Gateway address",
          help: "Address of the ZGAP gateway that explains breaks. Changing it disconnects ZGAP on that device.",
          keywords: "zgap gateway url address proxy account sign in"
        }
      }
    },
    push: {
      title: "Push notifications",
      delivery: "Delivery",
      message: "Message",
      chipsHelp: "Check the parts of the chat line to send, and put them in order.",
      placeholders: "Placeholders: click one to insert it",
      moveUp: "Move {{name}} up",
      moveDown: "Move {{name}} down",
      field: {
        pushNotification: {
          label: "Send pushes",
          help: "Subscribe to {{url}} in the ntfy app.",
          helpNoTopic: "Sends 🔴 breaks to your phone through ntfy. Set a topic first.",
          option: {
            off: "Off",
            final: "Final response only",
            all: "Every response"
          }
        },
        ntfyServer: {
          label: "ntfy server",
          help: "If you run your own server, enter its address."
        },
        ntfyTopic: {
          label: "ntfy topic",
          help: "On a public server, anyone who knows the topic name can read it.",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "Body",
          help: "Pick parts of the chat line, or write the body yourself.",
          option: {
            chips: "Parts",
            template: "Template"
          }
        },
        body: {
          label: "Body template",
          help: "Write the message with placeholders."
        },
        title: {
          label: "Title",
          help: "Leave it empty to use the default title in the device's language."
        },
        tags: {
          label: "Tags",
          help: "ntfy tags, separated by commas. ntfy shows known tags as emoji."
        },
        priority: {
          label: "Priority",
          help: "How strongly the phone alerts you."
        }
      },
      priority: {
        "1": "Min",
        "2": "Low",
        "3": "Default",
        "4": "High",
        "5": "Urgent"
      },
      chip: {
        status: "Status",
        hit: "Hit rate",
        read: "Tokens read",
        write: "Tokens written",
        ttl: "Cache lifetime",
        since: "Time since last",
        model: "Model",
        advisor: "Advisor call",
        cause: "Cause",
        project: "Project",
        host: "Device"
      },
      placeholder: {
        status: "Status emoji",
        statusText: "Status in words",
        hit: "Hit rate",
        read: "Tokens read from the cache",
        write: "Tokens written to the cache",
        ttl: "Lifetime of the cache this response wrote",
        since: "Time since the previous response",
        model: "Model",
        advisor: '"advisor" when the response called the advisor',
        cause: "Cause",
        project: "Project folder name",
        host: "Device name",
        line: "The whole chat line"
      },
      error: {
        required: "Write a body, or switch to Parts.",
        length: "Use at most {{max}} characters.",
        placeholder: "{{name}} is not a placeholder. Pick one from the list.",
        server: "Enter an http:// or https:// address.",
        topic: "Use 1 to 64 letters, digits, - or _.",
        tags: "Use up to 10 tags of up to 64 characters, without spaces."
      },
      token: {
        label: "ntfy access token",
        help: "For servers that require sign-in. It is stored only on this device and never shown again.",
        peer: "Set the token on {{name}}'s own dashboard. Tokens never travel between devices.",
        set: "Set",
        notSet: "Not set",
        save: "Save token",
        clear: "Clear",
        saved: "Token saved",
        cleared: "Token cleared"
      },
      preview: {
        title: "Notification preview",
        note: "Sample break in {{language}}",
        now: "now",
        priority: "Priority {{level}} · {{name}}"
      },
      test: {
        button: "Send a test push",
        sent: "Sent a test push to {{url}}",
        peer: "Test pushes go from this device only. Open {{name}}'s dashboard to test there.",
        noTopic: "Set an ntfy topic first."
      }
    },
    report: {
      title: "Report",
      window: "Time window",
      windowOption: {
        "6h": "6 h",
        "24h": "24 h",
        "2d": "2 d",
        "3d": "3 d",
        "4d": "4 d",
        "5d": "5 d",
        "6d": "6 d",
        "7d": "7 d"
      },
      windowLong: {
        "6h": "last 6 hours",
        "24h": "last 24 hours",
        "2d": "last 2 days",
        "3d": "last 3 days",
        "4d": "last 4 days",
        "5d": "last 5 days",
        "6d": "last 6 days",
        "7d": "last 7 days"
      },
      refresh: "Refresh",
      loading: "Loading the report…",
      failed: "Couldn't load the report: {{error}}",
      responses_one: "response",
      responses_other: "responses",
      breaks_one: "break",
      breaks_other: "breaks",
      breakRate: "break rate",
      rateUnavailable: "No response count or break rate for this window. {{reasons}}",
      countedSince: "{{name}} has counted responses only since {{time}}.",
      notCounted: "{{name}} has not counted any responses yet.",
      countsUnknown: "{{name}} runs an older version that does not say when it started counting.",
      unreachable: "Couldn't reach {{name}}: {{reason}}. Its breaks are missing.",
      partial: "The list shows {{shown}} of {{total}} breaks. A device with history off keeps no breaks.",
      empty: "No cache breaks in the {{window}}.",
      emptyRange: "No breaks in this range.",
      tokensWritten: "{{value}} tokens written",
      fromGateway: "Gateway",
      advisor: "Advisor",
      gateway: {
        connected: "ZGAP: connected · causes from the transcripts and the gateway",
        off: "ZGAP: off · causes from the transcripts only",
        unreachable: "ZGAP: unreachable · causes from the transcripts only · {{reason}}",
        error: "ZGAP: error · causes from the transcripts only · {{reason}}",
        connect: "Connect ZGAP",
        settings: "Open ZGAP settings"
      },
      chart: {
        title: "Breaks over time",
        reset: "Show all",
        label_one: "Scatter chart of {{count}} break from {{from}} to {{to}}, by tokens written",
        label_other: "Scatter chart of {{count}} breaks from {{from}} to {{to}}, by tokens written",
        barsLabel: "Bar chart of tokens written from {{from}} to {{to}}, one bar per time slot, stacked by cause",
        bar_one: "{{time}}: {{count}} break, {{written}} tokens written",
        bar_other: "{{time}}: {{count}} breaks, {{written}} tokens written",
        barUnrecorded: "{{time}}: not recorded on every device",
        unit: "{{unit}} tokens",
        tokens: "Tokens",
        copy: "Copy",
        copied: "Copied",
        copyFailed: "Copy failed",
        credit: "Measured with cache-notice: {{url}}",
        helpMouse: "Each bar adds up the tokens written in its time slot by cause, and the row under the bars counts the breaks. Click a bar to see its breaks below, and drag across the chart to zoom. Click a cause to hide or show it in the chart, or a row under Causes to show only that cause.",
        helpTouch: "Each bar adds up the tokens written in its time slot by cause, and the row under the bars counts the breaks. Tap a bar to see its breaks below, and drag sideways to zoom. Tap a cause to hide or show it in the chart, or a row under Causes to show only that cause.",
        legend: "Causes shown in the chart",
        allHidden: "Every cause is hidden. Pick a cause below to show it again.",
        unrecorded: "Not recorded on every device"
      },
      markers: {
        title: "Versions",
        item: "First seen {{time}} on {{devices}}"
      },
      causes: {
        title: "Causes",
        cause: "Cause",
        count: "Breaks",
        written: "Tokens written",
        fromGateway_one: "{{count}} explained by the gateway",
        fromGateway_other: "{{count}} explained by the gateway"
      },
      devices: {
        title: "Devices"
      },
      list: {
        title_one: "{{count}} break",
        title_other: "{{count}} breaks",
        details: "Details",
        toggle: "Show details of the break at {{time}}",
        time: "Time",
        cause: "Cause",
        written: "Written",
        device: "Device",
        change: "What changed",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "Device",
        pluginVersion: "cache-notice version",
        model: "Model",
        tokens: "Tokens",
        tokensValue: "{{read}} read · {{write}} written",
        hit: "Hit rate",
        advisor: "Advisor called",
        project: "Project",
        cause: "Cause",
        sourceLocal: "from the transcript",
        sourceGateway: "from the gateway",
        localCause: "Transcript cause",
        push: "Push",
        responseId: "Response ID",
        responseModel: "Gateway model",
        cacheTtl: "Cache lifetime",
        client: "Client",
        account: "Account",
        accountChanged: "Account changed"
      },
      cause: {
        expired: {
          label: "Expired",
          description: "More time passed than the cache lifetime."
        },
        compaction: {
          label: "Compacted",
          description: "The conversation was compacted."
        },
        tools: {
          label: "Tools changed",
          description: "Claude Code loaded or removed tools, which rewrites the prompt."
        },
        model: {
          label: "Model changed",
          description: "The previous response used another model."
        },
        effort: {
          label: "Effort changed",
          description: "The two responses used different effort levels."
        },
        account: {
          label: "Account changed",
          description: "The gateway sent the request to another upstream account."
        },
        system: {
          label: "System prompt changed",
          description: "The system prompt differed from the previous request."
        },
        edited: {
          label: "Conversation edited",
          description: "Earlier messages differed from the previous request."
        },
        first: {
          label: "No earlier cache",
          description: "No previous response had cached the prompt."
        },
        unchanged: {
          label: "Request unchanged",
          description: "Claude Code sent the same tools, system prompt, settings, and earlier messages as before, yet the cache was gone. It was lost outside Claude Code, for example when a gateway switched accounts."
        },
        unknown: {
          label: "Cause unknown",
          description: "Nothing in the transcript explains the break."
        }
      }
    },
    devices: {
      title: "Devices",
      pairing: {
        title: "Pair with this device",
        help: "To manage this device from another one, show a code here and type it on the other device's Devices screen.",
        hidden: "Other devices can't reach this one yet. Turn on Tailnet or LAN.",
        show: "Show pairing code",
        showNew: "Show a new code",
        codeLabel: "Pairing code {{code}}",
        expiresIn: "Expires in {{time}}",
        expired: "This code expired."
      },
      exposure: {
        title: "Let other devices find this one",
        on: "On",
        applying: "Applying…",
        active: "Other devices can reach this one.",
        activeAt: "Reachable at {{url}}",
        tailnet: {
          label: "Tailnet",
          help: "Devices in your tailnet reach this one over HTTPS through tailscale serve."
        },
        lan: {
          label: "LAN",
          help: "Opens port 47831 on the local network and announces this device with mDNS.",
          warning: "LAN traffic is not encrypted. Anyone on the network can read what devices exchange. Prefer Tailnet."
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "Local network",
        available: "Available",
        discoveredAt: "Last searched {{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "No address"
      },
      list: {
        title: "Devices",
        discover: "Discover",
        discovering: "Looking for devices…",
        failed: "Couldn't load the devices: {{error}}",
        empty: "No other devices found. Turn on Tailnet or LAN on the other device, then discover again.",
        name: "Device",
        route: "Address",
        version: "Version",
        status: "Status",
        lastSeen: "Last seen",
        actions: "Actions",
        thisDevice: "This device",
        paired: "Paired",
        running: "Running",
        reachable: "Reachable",
        unreachable: "Not reachable",
        never: "Never",
        pair: "Pair",
        unpair: "Unpair"
      },
      pair: {
        title: "Pair with {{name}}",
        help: "Type the 6-digit code shown on {{name}}. Show it on that device's Devices screen, or run /cache-notice:pair there.",
        codeLabel: "Pairing code",
        codeFormat: "Enter the 6 digits of the code.",
        submit: "Pair",
        done: "Paired with {{name}}"
      },
      unpair: {
        title: "Unpair {{name}}?",
        body: "Both devices forget the pairing. To manage {{name}} again, you need a new code.",
        confirm: "Yes, unpair",
        done: "Unpaired {{name}}",
        doneLocal: "Unpaired {{name}} here. It couldn't be reached ({{reason}}), so it still lists this device."
      }
    },
    status: {
      title: "Install status",
      plugin: "Plugin {{version}}",
      t3Missing: "T3 Code settings were not found.",
      failed: "Could not read the install status: {{error}}"
    },
    zgap: {
      title: "ZGAP connection",
      gateway: "Gateway",
      loading: "Checking the ZGAP connection…",
      readFailed: "Couldn't check the ZGAP connection: {{error}}",
      pollFailed: "Couldn't check the sign-in. Trying again. ({{error}})",
      help: "Connect ZGAP so the break history can show causes that only the gateway knows, such as an account change. The dashboard sends message IDs and a time, never your conversation.",
      connect: "Connect ZGAP",
      connectAgain: "Connect again",
      pendingHelp: "Open the sign-in page and approve with the account that your Claude Code requests use. The page shows the same code.",
      codeLabel: "Sign-in code {{code}}",
      expiresIn: "Expires in {{time}}",
      open: "Open sign-in page",
      waiting: "Waiting for approval",
      connectedHelp: "This device is signed in. The break history adds causes from the gateway.",
      disconnect: "Disconnect",
      disconnectedToast: "ZGAP disconnected",
      connectedToast: "ZGAP connected",
      expired: "The ZGAP sign-in expired. Connect again to get causes from the gateway.",
      peer: "Each device connects to ZGAP on its own dashboard. Open that device's dashboard to connect it.",
      state: {
        off: "Not connected",
        pending: "Waiting",
        connected: "Connected",
        expired: "Expired"
      }
    },
    sessions: {
      title: "Sessions",
      help: "Override chat lines for individual Claude Code sessions across your devices. History, counts, and push notifications are not affected. You can also run /cache-notice:session inside a session.",
      refresh: "Refresh",
      loading: "Loading sessions…",
      failed: "Couldn't load sessions: {{error}}",
      empty: "No recent sessions yet. Start or continue a Claude Code session, or run /cache-notice:session inside one.",
      unknownProject: "Unknown project",
      defaultValue: "Default ({{value}})",
      resetRow: "Reset overrides for {{name}}",
      resetDone: "{{name}} now follows the default chat notice settings",
      globalOff: "Show notices is turned off globally, so no session shows chat lines until you turn it back on.",
      globalOffSome: "Show notices is turned off on {{devices}}, so sessions there show no chat lines until you turn it back on.",
      unreachable: "Couldn't reach {{name}}: {{reason}}. Its sessions are missing.",
      openNotices: "Open Chat notices"
    }
  },
  cli: {
    usage: "Usage: /cache-notice:dashboard [stop | status | url], /cache-notice:pair, /cache-notice:t3 install | uninstall | status, or /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "The dashboard server runs only on macOS, Linux, and Windows. Chat notices still work on this system.",
    on: "on",
    off: "off",
    dashboard: {
      url: "Dashboard: {{url}}",
      notAnswering: "The dashboard server did not answer within {{seconds}} seconds. See {{log}}.",
      openFailed: "Could not open a browser. Open the address above yourself.",
      stopped: "Stopped the dashboard server. It starts again with the next Claude Code session.",
      stoppedManual: "Stopped the dashboard server. Automatic start is off, so it stays stopped.",
      noAddress: "The dashboard has no address yet. Run /cache-notice:dashboard to start it."
    },
    status: {
      autoStart: "Automatic start: {{value}}",
      service: "Service: {{value}}",
      server: "Server: {{value}}",
      address: "Address: {{url}}",
      registered: "registered",
      notRegistered: "not registered",
      running: "running (version {{version}}, process {{pid}})",
      runningOld: "running an older plugin version (process {{pid}}); it restarts at the next session",
      stopped: "not running"
    },
    t3: {
      notFound: "T3 Code settings were not found at {{path}}.",
      installed: "T3 Code now starts Claude through {{wrapper}} for: {{instances}}.",
      installedProgram: "T3 Code now starts Claude through {{wrapper}} for: {{instance}}. The wrapper still runs {{program}}.",
      unchanged: "Every Claude instance in T3 Code that can use a wrapper already uses one.",
      custom: "Left unchanged because the wrapper cannot run their program: {{instances}}.",
      uninstalled: "Restored the Claude binary path for: {{instances}}.",
      nothing: "No Claude instance in T3 Code uses the wrapper.",
      wrapper: "Wrapper {{path}}: {{state}}",
      present: "installed",
      absent: "not installed",
      instance: "T3 “{{name}}”",
      instanceOff: "T3 “{{name}}” (off)",
      restarts: 'T3 Code restarts the Claude sessions of these instances now. A turn that was running fails with "The provider event stream closed unexpectedly"; send a message in that thread to continue it.'
    },
    pair: {
      code: "Pairing code for {{name}}: {{code}}",
      expires_one: "Enter it on the other device's Devices screen within {{count}} minute. It works once.",
      expires_other: "Enter it on the other device's Devices screen within {{count}} minutes. It works once.",
      hidden: "Other devices cannot reach this one yet. Turn on Tailnet or LAN on the dashboard's Devices screen."
    },
    session: {
      usage: "Usage: /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "Could not find the current session ID. Run /cache-notice:session inside a Claude Code session.",
      unknownOption: "Unknown option: {{name}}. Use lines, tools, final, or reset.",
      invalidValue: "{{name}}: must be one of {{allowed}}",
      header: "Session: {{id}}",
      line: "{{label}}: {{value}} ({{source}})",
      sourceSession: "this session",
      sourceDefault: "default",
      globalOff: "Show notices is off globally; turn it on in the dashboard for chat lines to appear."
    }
  },
  fleet: {
    error: {
      since: "since: use an ISO 8601 time such as 2026-12-11T09:00:00Z",
      notFound: "That device was not in the last discovery. Discover again and try once more.",
      notPaired: "That device is not paired with this one.",
      unreachable: "Could not reach {{name}}: {{reason}}",
      peer: "{{name}} refused the request: {{reason}}",
      protocol: "{{name}} uses protocol {{protocol}} and this device uses {{expected}}. Update cache-notice on both devices.",
      code: "code: enter the 6-digit code shown on the other device",
      targets: "targets: list each device ID once, or self for this device",
      badAnswer: "{{name}} sent an answer that this version does not understand.",
      noStatus: "{{name}} runs an older cache-notice that does not report its install status. Update cache-notice there.",
      noSessions: "{{name}} runs an older cache-notice that does not share sessions. Update cache-notice there."
    },
    reason: {
      timeout: "no answer in time",
      noRoute: "no address is known for it",
      noSessions: "runs an older cache-notice that does not share sessions"
    },
    source: {
      missing: "Tailscale is not installed.",
      stopped: "Tailscale is not running ({{detail}}).",
      failed: "Could not read the Tailscale status: {{detail}}",
      mdnsFailed: "Local network discovery failed: {{detail}}"
    },
    exposure: {
      lanFailed: "Could not open the local network port: {{reason}}",
      mdnsFailed: "Could not announce this device on the local network: {{reason}}",
      tailscaleFailed: "tailscale serve failed: {{reason}}"
    }
  },
  peer: {
    error: {
      identity: "The pairing request needs a device ID and a device name.",
      noCode: "That device has no active pairing code. Show a new one on that device.",
      wrongCode: "Wrong pairing code. Attempts left: {{left}}.",
      locked: "Too many wrong codes, so that code no longer works. Show a new one on that device.",
      unauthorized: "That device does not know this pairing. Pair the two devices again."
    }
  },
  zgap: {
    error: {
      url: "{{key}}: must be an https address (http only for 127.0.0.1 or localhost), without a user name, query, or fragment",
      connect: "Could not start the ZGAP sign-in at {{url}}: {{reason}}"
    },
    reason: {
      timeout: "the gateway did not answer within {{seconds}} s",
      network: "the gateway could not be reached ({{detail}})",
      gateway: "the gateway answered HTTP {{status}} ({{error}})",
      migrating: "the gateway is moving its request history. Try again later.",
      expired: "the ZGAP sign-in has expired. Connect again.",
      codeExpired: "the sign-in code expired before it was approved. Connect again.",
      badAnswer: "the gateway sent an answer this version does not understand",
      internal: "the ZGAP connection could not be read. Disconnect and connect again."
    }
  }
};

// locales/es.json
var es_default = {
  language: {
    name: "Español"
  },
  line: {
    advisor: "asesor",
    broke: "caché perdida: {{cause}}",
    low: "pocos aciertos: {{cause}}",
    responses_one: "{{count}} respuesta",
    responses_other: "{{count}} respuestas"
  },
  cause: {
    expired: "caducada {{gap}} > {{lifetime}}",
    compaction: "conversación compactada",
    system: "prompt de sistema cambiado",
    tools: "herramientas {{names}}",
    model: "modelo {{from}}→{{to}}",
    effort: "effort {{from}}→{{to}}",
    first: "sin caché previa",
    unchanged: "solicitud sin cambios",
    unknown: "causa desconocida"
  },
  status: {
    kept: "caché conservada",
    low: "pocos aciertos",
    broke: "caché perdida"
  },
  duration: {
    d: "{{value}} d",
    h: "{{value}} h",
    m: "{{value}} min",
    s: "{{value}} s",
    pair: "{{first}} {{second}}"
  },
  push: {
    defaultTitle: "Caché del prompt perdida · {project}",
    testProject: "envío de prueba"
  },
  error: {
    notObject: "Los ajustes deben ser un objeto",
    unknownKeys: "Ajustes desconocidos: {{keys}}",
    boolean: "{{key}}: debe ser true o false",
    oneOf: "{{key}}: debe ser uno de {{allowed}}",
    integerRange: "{{key}}: debe ser un número entero entre {{min}} y {{max}}",
    httpUrl: "{{key}}: debe ser la dirección de un servidor http(s)",
    ntfyTopic: "{{key}}: usa de 1 a 64 letras, dígitos, - o _",
    ignoreModels: "{{key}}: hasta 50 entradas de 200 caracteres como máximo",
    causes: "{{key}}: indica solo causas de {{allowed}}",
    ntfyToken: "ntfyToken: debe ser un token sin espacios de hasta 200 caracteres",
    bodyTooLarge: "El cuerpo de la solicitud es demasiado grande",
    bodyNotJson: "El cuerpo de la solicitud no es JSON",
    pushFailed: "Falló el envío a ntfy: {{reason}}",
    text: "{{key}}: debe ser texto",
    required: "{{key}}: no puede estar vacío",
    textLength: "{{key}}: usa como máximo {{max}} caracteres",
    unknownPlaceholder: "{{key}}: marcador desconocido {{name}}",
    chips: "{{key}}: elige uno o más de {{allowed}}, cada uno una sola vez",
    unknownChip: "{{key}}: elemento desconocido {{name}}",
    tags: "{{key}}: hasta 10 etiquetas de 64 caracteres como máximo, sin espacios ni comas",
    group: "{{key}}: debe ser un objeto",
    ntfyTopicRequired: "Define un tema de ntfy antes de activar las notificaciones push",
    sessionId: "sessionId: debe tener entre 1 y 128 letras, dígitos, ., - o _"
  },
  dash: {
    title: "Panel de cache-notice",
    boot: {
      loading: "Cargando el panel…",
      failed: "No se pudo cargar el panel: {{error}}"
    },
    common: {
      retry: "Reintentar",
      cancel: "Cancelar",
      close: "Cerrar",
      dismiss: "Ocultar",
      on: "Activado",
      off: "Desactivado",
      none: "Ninguno",
      yes: "Sí",
      no: "No",
      undo: "Deshacer"
    },
    nav: {
      label: "Menú principal",
      open: "Abrir menú",
      settings: "Ajustes",
      sessions: "Sesiones",
      push: "Notificaciones push",
      report: "Informe",
      devices: "Dispositivos"
    },
    tab: {
      settings: "Ajustes",
      sessions: "Sesiones",
      push: "Push",
      report: "Informe",
      devices: "Equipos"
    },
    device: {
      thisDevice: "Este dispositivo",
      thisNamed: "Este dispositivo ({{name}})",
      unreachableNamed: "{{name}} (no accesible)",
      unknown: "Dispositivo desconocido",
      loadingSettings: "Cargando los ajustes…",
      loadFailed: "No se pudieron cargar los ajustes de {{name}}: {{error}}"
    },
    scope: {
      label: "Aplicar ajustes a",
      all: "Todos los dispositivos ({{count}})",
      loadFailed: "Los cambios de aquí no llegan a {{name}}. No se pudieron cargar sus ajustes: {{error}}",
      previewUses: "La vista previa usa los ajustes de {{name}}."
    },
    field: {
      integer: "Introduce un número entero entre {{min}} y {{max}}.",
      lines: "Usa hasta {{lines}} líneas de {{length}} caracteres como máximo.",
      url: "Introduce una dirección web que empiece por https://."
    },
    settings: {
      title: "Ajustes",
      search: "Buscar ajustes",
      searchPlaceholder: "Buscar ajustes",
      categories: "Categorías de ajustes",
      allCategories: "Todos los ajustes",
      results_one: "{{count}} ajuste encontrado",
      results_other: "{{count}} ajustes encontrados",
      noResults: "Ningún ajuste coincide con «{{query}}».",
      category: {
        notices: "Avisos en el chat",
        appearance: "Apariencia",
        rule: "Criterio de pérdida",
        dashboard: "Panel e historial",
        gateway: "Pasarela ZGAP"
      },
      changedCount_one: "{{count}} cambiado",
      changedCount_other: "{{count}} cambiados",
      showChanged: "Mostrar ajustes cambiados",
      changedTitle: "Ajustes cambiados",
      changedEmpty: "Todos los ajustes usan su valor predeterminado. Los ajustes que cambies aparecerán aquí.",
      modified: "Modificado",
      mixed: "Mixto",
      eachDevice: "Cada dispositivo: {{list}}",
      named: "{{name}}: {{text}}",
      applyFrom: "Aplicar a todos los dispositivos",
      appliedFrom: "{{label}} usa ahora el valor de {{name}} en todos los dispositivos",
      saving: "Guardando…",
      saved: "Guardado",
      resetDone: "{{label}} restablecido al valor predeterminado",
      result: {
        rejected: "Rechazado",
        unreachable: "No accesible"
      },
      default: "Predeterminado: {{value}}",
      reset: "Restablecer {{label}} al valor predeterminado ({{value}})",
      thisBrowser: "Este navegador",
      unsupported: "{{name}} todavía no tiene este ajuste. Actualiza cache-notice en ese dispositivo para cambiarlo.",
      blocked: {
        enabled: "Activa Mostrar avisos para cambiar esto.",
        responseLines: "Elige en Línea de chat por respuesta una opción distinta de Desactivado para cambiar esto."
      },
      file: "Archivo de ajustes: {{path}}",
      preview: {
        title: "Vista previa del chat",
        note: "Respuestas de ejemplo con estos ajustes",
        empty: "No aparece nada en el chat."
      },
      field: {
        enabled: {
          label: "Mostrar avisos",
          help: "Activa o desactiva todos los avisos de caché en el chat.",
          keywords: "activar desactivar avisos chat enable disable on off"
        },
        responseLines: {
          label: "Línea de chat por respuesta",
          help: "Qué respuestas reciben una línea en el chat.",
          keywords: "línea todas pérdida line every break all",
          option: {
            breaks: "Solo cuando se pierde la caché",
            all: "Todas las respuestas",
            off: "Desactivado"
          }
        },
        notifyOnToolResponses: {
          label: "Respuestas que llaman a herramientas",
          help: "Muestra la línea cuando terminan las herramientas.",
          keywords: "herramientas tool posttoolbatch hook"
        },
        notifyOnFinalResponse: {
          label: "Última respuesta del turno",
          help: "Muestra la línea justo después de la respuesta.",
          keywords: "última respuesta final stop hook answer"
        },
        turnSummary: {
          label: "Resumen del turno",
          help: "Una línea 📊 sobre todo el turno y líneas 📈 tras las llamadas a herramientas.",
          keywords: "resumen turno total summary turn",
          option: {
            off: "Desactivado",
            end: "Al final del turno",
            every: "También tras cada llamada a herramientas"
          }
        },
        theme: {
          label: "Tema",
          help: "Colores de este panel.",
          keywords: "oscuro claro noche modo color dark light night mode",
          option: {
            system: "Sistema",
            light: "Claro",
            dark: "Oscuro"
          }
        },
        language: {
          label: "Idioma",
          help: "Idioma del panel, de las líneas del chat y de las notificaciones push.",
          keywords: "idioma traducción language locale translation"
        },
        format: {
          label: "Formato de línea",
          help: "Compacto muestra solo el estado, la tasa de aciertos, los tokens escritos y la causa.",
          keywords: "formato compacto detallado corto format compact detailed short",
          option: {
            detailed: "Detallado",
            compact: "Compacto"
          }
        },
        breakBelowPercent: {
          label: "Umbral de reutilización",
          help: "Una respuesta que vuelve a leer menos de este porcentaje de la caché reutilizable cuenta como caché perdida.",
          keywords: "umbral porcentaje reutilización criterio threshold percent reuse rule"
        },
        minReusableTokens: {
          label: "Mínimo de tokens reutilizables",
          help: "Una caché reutilizable más pequeña no se evalúa.",
          keywords: "mínimo tokens prompt pequeño minimum small"
        },
        minRewrittenTokens: {
          label: "Mínimo de tokens reescritos",
          help: "No hay aviso si la respuesta escribió en la caché menos de esta cantidad.",
          keywords: "mínimo tokens escritos minimum written"
        },
        ignoreModels: {
          label: "Modelos ignorados",
          help: "Uno por línea. No hay aviso cuando el ID del modelo contiene el texto.",
          keywords: "ignorar modelo excluir omitir ignore model skip exclude",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "Causas que no cuentan como pérdida",
          help: "Una respuesta que perdió la caché por una causa marcada se muestra con 🟡 en lugar de 🔴, sin push ni entrada en el historial.",
          keywords: "excluir ignorar omitir causa compactación compactada exclude ignore cause compaction"
        },
        history: {
          label: "Guardar historial",
          help: "Registra las pérdidas de caché para el informe. Este dispositivo guarda las pérdidas durante 90 días.",
          keywords: "historial registro informe history record report log"
        },
        autoStart: {
          label: "Iniciar el panel automáticamente",
          help: "Registra el servidor del panel al inicio de cada sesión de Claude Code.",
          keywords: "servidor iniciar servicio segundo plano server start launch service background"
        },
        zgapUrl: {
          label: "Dirección de la pasarela",
          help: "Dirección de la pasarela ZGAP que explica las pérdidas. Si la cambias, ZGAP se desconecta en ese dispositivo.",
          keywords: "zgap pasarela gateway url dirección proxy cuenta iniciar sesión"
        }
      }
    },
    push: {
      title: "Notificaciones push",
      delivery: "Envío",
      message: "Mensaje",
      chipsHelp: "Marca las partes de la línea del chat que quieres enviar y ordénalas.",
      placeholders: "Marcadores: haz clic en uno para insertarlo",
      moveUp: "Subir {{name}}",
      moveDown: "Bajar {{name}}",
      field: {
        pushNotification: {
          label: "Enviar push",
          help: "Suscríbete a {{url}} en la app de ntfy.",
          helpNoTopic: "Envía las pérdidas de caché 🔴 a tu teléfono a través de ntfy. Primero define un tema.",
          option: {
            off: "Desactivado",
            final: "Solo la última respuesta",
            all: "Todas las respuestas"
          }
        },
        ntfyServer: {
          label: "Servidor ntfy",
          help: "Si tienes tu propio servidor, escribe su dirección."
        },
        ntfyTopic: {
          label: "Tema de ntfy",
          help: "En un servidor público, cualquiera que conozca el nombre del tema puede leerlo.",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "Cuerpo",
          help: "Elige partes de la línea del chat o escribe tú mismo el cuerpo.",
          option: {
            chips: "Partes",
            template: "Plantilla"
          }
        },
        body: {
          label: "Plantilla del cuerpo",
          help: "Escribe el mensaje con marcadores."
        },
        title: {
          label: "Título",
          help: "Déjalo vacío para usar el título predeterminado en el idioma del dispositivo."
        },
        tags: {
          label: "Etiquetas",
          help: "Etiquetas de ntfy separadas por comas. ntfy muestra las etiquetas conocidas como emoji."
        },
        priority: {
          label: "Prioridad",
          help: "Con qué intensidad te avisa el teléfono."
        }
      },
      priority: {
        "1": "Mínima",
        "2": "Baja",
        "3": "Predeterminada",
        "4": "Alta",
        "5": "Urgente"
      },
      chip: {
        status: "Estado",
        hit: "Tasa de aciertos",
        read: "Tokens leídos",
        write: "Tokens escritos",
        ttl: "Duración de la caché",
        since: "Tiempo desde la anterior",
        model: "Modelo",
        advisor: "Llamada al asesor",
        cause: "Causa",
        project: "Proyecto",
        host: "Dispositivo"
      },
      placeholder: {
        status: "Emoji de estado",
        statusText: "Estado en palabras",
        hit: "Tasa de aciertos",
        read: "Tokens leídos de la caché",
        write: "Tokens escritos en la caché",
        ttl: "Duración de la caché que escribió esta respuesta",
        since: "Tiempo desde la respuesta anterior",
        model: "Modelo",
        advisor: "«asesor» cuando la respuesta llamó al asesor",
        cause: "Causa",
        project: "Nombre de la carpeta del proyecto",
        host: "Nombre del dispositivo",
        line: "La línea completa del chat"
      },
      error: {
        required: "Escribe un cuerpo o cambia a Partes.",
        length: "Usa como máximo {{max}} caracteres.",
        placeholder: "{{name}} no es un marcador. Elige uno de la lista.",
        server: "Introduce una dirección http:// o https://.",
        topic: "Usa de 1 a 64 letras, dígitos, - o _.",
        tags: "Usa hasta 10 etiquetas de 64 caracteres como máximo, sin espacios."
      },
      token: {
        label: "Token de acceso de ntfy",
        help: "Para servidores que piden iniciar sesión. Solo se guarda en este dispositivo y no vuelve a mostrarse.",
        peer: "Configura el token en el propio panel de {{name}}. Los tokens nunca viajan entre dispositivos.",
        set: "Configurado",
        notSet: "Sin configurar",
        save: "Guardar token",
        clear: "Borrar",
        saved: "Token guardado",
        cleared: "Token borrado"
      },
      preview: {
        title: "Vista previa de la notificación",
        note: "Pérdida de ejemplo ({{language}})",
        now: "ahora",
        priority: "Prioridad {{level}} · {{name}}"
      },
      test: {
        button: "Enviar un push de prueba",
        sent: "Se envió un push de prueba a {{url}}",
        peer: "Los push de prueba solo salen de este dispositivo. Abre el panel de {{name}} para probar allí.",
        noTopic: "Define primero un tema de ntfy."
      }
    },
    report: {
      title: "Informe",
      window: "Periodo",
      windowOption: {
        "6h": "6 h",
        "24h": "24 h",
        "2d": "2 d",
        "3d": "3 d",
        "4d": "4 d",
        "5d": "5 d",
        "6d": "6 d",
        "7d": "7 d"
      },
      windowLong: {
        "6h": "las últimas 6 horas",
        "24h": "las últimas 24 horas",
        "2d": "los últimos 2 días",
        "3d": "los últimos 3 días",
        "4d": "los últimos 4 días",
        "5d": "los últimos 5 días",
        "6d": "los últimos 6 días",
        "7d": "los últimos 7 días"
      },
      refresh: "Actualizar",
      loading: "Cargando el informe…",
      failed: "No se pudo cargar el informe: {{error}}",
      responses_one: "respuesta",
      responses_other: "respuestas",
      breaks_one: "pérdida",
      breaks_other: "pérdidas",
      breakRate: "tasa de pérdida",
      rateUnavailable: "No se pueden mostrar las respuestas ni la tasa de pérdida de este periodo. {{reasons}}",
      countedSince: "{{name}} solo cuenta respuestas desde {{time}}.",
      notCounted: "{{name}} todavía no ha contado ninguna respuesta.",
      countsUnknown: "{{name}} usa una versión anterior que no indica cuándo empezó a contar.",
      unreachable: "No se pudo llegar a {{name}}: {{reason}}. Faltan sus pérdidas de caché.",
      partial: "La lista muestra {{shown}} de {{total}} pérdidas. Un dispositivo con el historial desactivado no guarda ninguna.",
      empty: "No hubo pérdidas de caché en {{window}}.",
      emptyRange: "No hay pérdidas en este intervalo.",
      tokensWritten: "{{value}} tokens escritos",
      fromGateway: "Pasarela",
      advisor: "Asesor",
      gateway: {
        connected: "ZGAP: conectado · causas de las transcripciones y la pasarela",
        off: "ZGAP: desactivado · causas solo de las transcripciones",
        unreachable: "ZGAP: inaccesible · causas solo de las transcripciones · {{reason}}",
        error: "ZGAP: error · causas solo de las transcripciones · {{reason}}",
        connect: "Conectar ZGAP",
        settings: "Abrir ajustes de ZGAP"
      },
      chart: {
        title: "Pérdidas a lo largo del tiempo",
        reset: "Mostrar todo",
        label_one: "Gráfico de dispersión de {{count}} pérdida entre {{from}} y {{to}}, según los tokens escritos",
        label_other: "Gráfico de dispersión de {{count}} pérdidas entre {{from}} y {{to}}, según los tokens escritos",
        barsLabel: "Gráfico de barras de los tokens escritos del {{from}} al {{to}}, una barra por franja de tiempo, apiladas por causa",
        bar_one: "{{time}}: {{count}} pérdida, {{written}} tokens escritos",
        bar_other: "{{time}}: {{count}} pérdidas, {{written}} tokens escritos",
        barUnrecorded: "{{time}}: no se registró en todos los dispositivos",
        unit: "Tokens ({{unit}})",
        tokens: "Tokens",
        copy: "Copiar",
        copied: "Copiado",
        copyFailed: "Error al copiar",
        credit: "Medido con cache-notice: {{url}}",
        helpMouse: "Cada barra suma por causa los tokens escritos en su franja de tiempo, y la fila bajo las barras cuenta las pérdidas. Haz clic en una barra para ver sus pérdidas debajo, y arrastra sobre el gráfico para ampliar. Haz clic en una causa para ocultarla o mostrarla en el gráfico, o en una fila de «Causas» para ver solo esa causa.",
        helpTouch: "Cada barra suma por causa los tokens escritos en su franja de tiempo, y la fila bajo las barras cuenta las pérdidas. Toca una barra para ver sus pérdidas debajo, y arrastra hacia los lados para ampliar. Toca una causa para ocultarla o mostrarla en el gráfico, o una fila de «Causas» para ver solo esa causa.",
        legend: "Causas mostradas en el gráfico",
        allHidden: "Todas las causas están ocultas. Elige una causa abajo para volver a mostrarla.",
        unrecorded: "No se registró en todos los dispositivos"
      },
      markers: {
        title: "Versiones",
        item: "Vista por primera vez el {{time}} en {{devices}}"
      },
      causes: {
        title: "Causas",
        cause: "Causa",
        count: "Pérdidas",
        written: "Tokens escritos",
        fromGateway_one: "{{count}} explicada por la pasarela",
        fromGateway_other: "{{count}} explicadas por la pasarela"
      },
      devices: {
        title: "Dispositivos"
      },
      list: {
        title_one: "{{count}} pérdida",
        title_other: "{{count}} pérdidas",
        details: "Detalles",
        toggle: "Mostrar detalles de la pérdida ({{time}})",
        time: "Hora",
        cause: "Causa",
        written: "Escritos",
        device: "Dispositivo",
        change: "Qué cambió",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "Dispositivo",
        pluginVersion: "Versión de cache-notice",
        model: "Modelo",
        tokens: "Tokens",
        tokensValue: "{{read}} leídos · {{write}} escritos",
        hit: "Tasa de aciertos",
        advisor: "Llamó al asesor",
        project: "Proyecto",
        cause: "Causa",
        sourceLocal: "según la transcripción",
        sourceGateway: "según la pasarela",
        localCause: "Causa según la transcripción",
        push: "Push",
        responseId: "ID de respuesta",
        responseModel: "Modelo de la pasarela",
        cacheTtl: "Duración de la caché",
        client: "Cliente",
        account: "Cuenta",
        accountChanged: "Cuenta cambiada"
      },
      cause: {
        expired: {
          label: "Caducada",
          description: "Pasó más tiempo que la duración de la caché."
        },
        compaction: {
          label: "Compactada",
          description: "La conversación se compactó."
        },
        tools: {
          label: "Herramientas cambiadas",
          description: "Claude Code cargó o quitó herramientas, lo que reescribe el prompt."
        },
        model: {
          label: "Modelo cambiado",
          description: "La respuesta anterior usó otro modelo."
        },
        effort: {
          label: "Effort cambiado",
          description: "Las dos respuestas usaron niveles de effort distintos."
        },
        account: {
          label: "Cuenta cambiada",
          description: "La pasarela envió la solicitud a otra cuenta del proveedor."
        },
        system: {
          label: "Prompt de sistema cambiado",
          description: "El prompt de sistema era distinto al de la solicitud anterior."
        },
        edited: {
          label: "Conversación editada",
          description: "Los mensajes anteriores eran distintos a los de la solicitud anterior."
        },
        first: {
          label: "Sin caché previa",
          description: "Ninguna respuesta anterior había guardado el prompt en caché."
        },
        unchanged: {
          label: "Solicitud sin cambios",
          description: "Claude Code envió las mismas herramientas, el mismo prompt de sistema, los mismos ajustes y los mismos mensajes anteriores, pero la caché ya no estaba. Se perdió fuera de Claude Code, por ejemplo cuando una pasarela cambió de cuenta."
        },
        unknown: {
          label: "Causa desconocida",
          description: "Nada en la transcripción explica la pérdida."
        }
      }
    },
    devices: {
      title: "Dispositivos",
      pairing: {
        title: "Emparejar con este dispositivo",
        help: "Para gestionar este dispositivo desde otro, muestra aquí un código y escríbelo en la pantalla Dispositivos del otro dispositivo.",
        hidden: "Los otros dispositivos todavía no pueden llegar a este. Activa Tailnet o LAN.",
        show: "Mostrar código de emparejamiento",
        showNew: "Mostrar un código nuevo",
        codeLabel: "Código de emparejamiento {{code}}",
        expiresIn: "Caduca en {{time}}",
        expired: "Este código caducó."
      },
      exposure: {
        title: "Permitir que otros dispositivos encuentren este",
        on: "Activado",
        applying: "Aplicando…",
        active: "Otros dispositivos pueden llegar a este.",
        activeAt: "Accesible en {{url}}",
        tailnet: {
          label: "Tailnet",
          help: "Los dispositivos de tu tailnet llegan a este por HTTPS a través de tailscale serve."
        },
        lan: {
          label: "LAN",
          help: "Abre el puerto 47831 en la red local y anuncia este dispositivo con mDNS.",
          warning: "El tráfico de la LAN no está cifrado. Cualquiera en la red puede leer lo que intercambian los dispositivos. Es preferible usar Tailnet."
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "Red local",
        available: "Disponible",
        discoveredAt: "Última búsqueda: {{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "Sin dirección"
      },
      list: {
        title: "Dispositivos",
        discover: "Buscar",
        discovering: "Buscando dispositivos…",
        failed: "No se pudieron cargar los dispositivos: {{error}}",
        empty: "No se encontraron otros dispositivos. Activa Tailnet o LAN en el otro dispositivo y vuelve a buscar.",
        name: "Dispositivo",
        route: "Dirección",
        version: "Versión",
        status: "Estado",
        lastSeen: "Visto por última vez",
        actions: "Acciones",
        thisDevice: "Este dispositivo",
        paired: "Emparejado",
        running: "En marcha",
        reachable: "Accesible",
        unreachable: "No accesible",
        never: "Nunca",
        pair: "Emparejar",
        unpair: "Desvincular"
      },
      pair: {
        title: "Emparejar con {{name}}",
        help: "Escribe el código de 6 dígitos que muestra {{name}}. Muéstralo en la pantalla Dispositivos de ese dispositivo o ejecuta allí /cache-notice:pair.",
        codeLabel: "Código de emparejamiento",
        codeFormat: "Introduce los 6 dígitos del código.",
        submit: "Emparejar",
        done: "Emparejado con {{name}}"
      },
      unpair: {
        title: "¿Desvincular {{name}}?",
        body: "Los dos dispositivos olvidan el emparejamiento. Para volver a gestionar {{name}}, necesitas un código nuevo.",
        confirm: "Sí, desvincular",
        done: "{{name}} desvinculado",
        doneLocal: "{{name}} se desvinculó aquí. No se pudo llegar a él ({{reason}}), así que todavía muestra este dispositivo."
      }
    },
    status: {
      title: "Estado de la instalación",
      plugin: "Plugin {{version}}",
      t3Missing: "No se encontraron los ajustes de T3 Code.",
      failed: "No se pudo leer el estado de la instalación: {{error}}"
    },
    zgap: {
      title: "Conexión con ZGAP",
      gateway: "Pasarela",
      loading: "Comprobando la conexión con ZGAP…",
      readFailed: "No se pudo comprobar la conexión con ZGAP: {{error}}",
      pollFailed: "No se pudo comprobar el inicio de sesión. Se vuelve a intentar. ({{error}})",
      help: "Conecta ZGAP para que el historial muestre causas que solo conoce la pasarela, como un cambio de cuenta. El panel envía ID de mensaje y una hora, nunca tu conversación.",
      connect: "Conectar ZGAP",
      connectAgain: "Volver a conectar",
      pendingHelp: "Abre la página de inicio de sesión y aprueba con la cuenta que usan tus solicitudes de Claude Code. La página muestra el mismo código.",
      codeLabel: "Código de inicio de sesión {{code}}",
      expiresIn: "Caduca en {{time}}",
      open: "Abrir página de inicio de sesión",
      waiting: "Esperando la aprobación",
      connectedHelp: "Este dispositivo ha iniciado sesión. El historial añade causas de la pasarela.",
      disconnect: "Desconectar",
      disconnectedToast: "ZGAP desconectado",
      connectedToast: "ZGAP conectado",
      expired: "La sesión de ZGAP caducó. Vuelve a conectar para obtener causas de la pasarela.",
      peer: "Cada dispositivo se conecta a ZGAP desde su propio panel. Abre el panel de ese dispositivo para conectarlo.",
      state: {
        off: "Sin conectar",
        pending: "En espera",
        connected: "Conectado",
        expired: "Caducado"
      }
    },
    sessions: {
      title: "Sesiones",
      help: "Sobrescribe las líneas de chat para sesiones concretas de Claude Code en tus dispositivos. El historial, los recuentos y las notificaciones push no cambian. También puedes ejecutar /cache-notice:session dentro de una sesión.",
      refresh: "Actualizar",
      loading: "Cargando sesiones…",
      failed: "No se pudieron cargar las sesiones: {{error}}",
      empty: "Todavía no hay sesiones recientes. Inicia o continúa una sesión de Claude Code, o ejecuta /cache-notice:session dentro de una.",
      unknownProject: "Proyecto desconocido",
      defaultValue: "Predeterminado ({{value}})",
      resetRow: "Restablecer ajustes de {{name}}",
      resetDone: "{{name}} ahora usa los ajustes predeterminados de avisos en el chat",
      globalOff: "Mostrar avisos está desactivado globalmente, así que ninguna sesión mostrará líneas de chat hasta que lo actives.",
      globalOffSome: "Mostrar avisos está desactivado en {{devices}}, así que las sesiones de esos dispositivos no mostrarán líneas de chat hasta que lo actives.",
      unreachable: "No se pudo llegar a {{name}}: {{reason}}. Faltan sus sesiones.",
      openNotices: "Abrir Avisos en el chat"
    }
  },
  cli: {
    usage: "Uso: /cache-notice:dashboard [stop | status | url], /cache-notice:pair, /cache-notice:t3 install | uninstall | status, o /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "El servidor del panel solo funciona en macOS, Linux y Windows. Los avisos en el chat siguen funcionando en este sistema.",
    on: "activado",
    off: "desactivado",
    dashboard: {
      url: "Panel: {{url}}",
      notAnswering: "El servidor del panel no respondió en {{seconds}} segundos. Revisa {{log}}.",
      openFailed: "No se pudo abrir el navegador. Abre tú mismo la dirección de arriba.",
      stopped: "Se detuvo el servidor del panel. Volverá a iniciarse con la próxima sesión de Claude Code.",
      stoppedManual: "Se detuvo el servidor del panel. El inicio automático está desactivado, así que seguirá detenido.",
      noAddress: "El panel todavía no tiene dirección. Ejecuta /cache-notice:dashboard para iniciarlo."
    },
    status: {
      autoStart: "Inicio automático: {{value}}",
      service: "Servicio: {{value}}",
      server: "Servidor: {{value}}",
      address: "Dirección: {{url}}",
      registered: "registrado",
      notRegistered: "sin registrar",
      running: "en marcha (versión {{version}}, proceso {{pid}})",
      runningOld: "en marcha con una versión anterior del plugin (proceso {{pid}}); se reinicia en la próxima sesión",
      stopped: "detenido"
    },
    t3: {
      notFound: "No se encontraron los ajustes de T3 Code en {{path}}.",
      installed: "T3 Code ahora inicia Claude a través de {{wrapper}} para: {{instances}}.",
      installedProgram: "T3 Code ahora inicia Claude a través de {{wrapper}} para: {{instance}}. El wrapper sigue ejecutando {{program}}.",
      unchanged: "Todas las instancias de Claude en T3 Code que pueden usar un wrapper ya usan uno.",
      custom: "Sin cambios porque el wrapper no puede ejecutar su programa: {{instances}}.",
      uninstalled: "Se restauró la ruta del ejecutable de Claude para: {{instances}}.",
      nothing: "Ninguna instancia de Claude en T3 Code usa el wrapper.",
      wrapper: "Wrapper {{path}}: {{state}}",
      present: "instalado",
      absent: "no instalado",
      instance: "T3 “{{name}}”",
      instanceOff: "T3 “{{name}}” (desactivado)",
      restarts: 'T3 Code reinicia ahora las sesiones de Claude de estas instancias. Un turno que estaba en curso falla con "The provider event stream closed unexpectedly"; envía un mensaje en ese hilo para continuarlo.'
    },
    pair: {
      code: "Código de emparejamiento de {{name}}: {{code}}",
      expires_one: "Introdúcelo en la pantalla Dispositivos del otro dispositivo en {{count}} minuto. Solo sirve una vez.",
      expires_other: "Introdúcelo en la pantalla Dispositivos del otro dispositivo en {{count}} minutos. Solo sirve una vez.",
      hidden: "Los otros dispositivos todavía no pueden llegar a este. Activa Tailnet o LAN en la pantalla Dispositivos del panel."
    },
    session: {
      usage: "Uso: /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "No se pudo encontrar el ID de la sesión actual. Ejecuta /cache-notice:session dentro de una sesión de Claude Code.",
      unknownOption: "Opción desconocida: {{name}}. Usa lines, tools, final o reset.",
      invalidValue: "{{name}}: debe ser uno de {{allowed}}",
      header: "Sesión: {{id}}",
      line: "{{label}}: {{value}} ({{source}})",
      sourceSession: "esta sesión",
      sourceDefault: "predeterminado",
      globalOff: "Mostrar avisos está desactivado globalmente; actívalo en el panel para que aparezcan las líneas de chat."
    }
  },
  fleet: {
    error: {
      since: "since: usa una hora ISO 8601, por ejemplo 2026-12-11T09:00:00Z",
      notFound: "Ese dispositivo no apareció en la última búsqueda. Busca de nuevo e inténtalo otra vez.",
      notPaired: "Ese dispositivo no está emparejado con este.",
      unreachable: "No se pudo llegar a {{name}}: {{reason}}",
      peer: "{{name}} rechazó la solicitud: {{reason}}",
      protocol: "{{name}} usa el protocolo {{protocol}} y este dispositivo usa el {{expected}}. Actualiza cache-notice en los dos dispositivos.",
      code: "code: introduce el código de 6 dígitos que muestra el otro dispositivo",
      targets: "targets: indica cada ID de dispositivo una sola vez, o self para este dispositivo",
      badAnswer: "{{name}} envió una respuesta que esta versión no entiende.",
      noStatus: "{{name}} tiene una versión anterior de cache-notice que no informa del estado de la instalación. Actualiza cache-notice en ese dispositivo.",
      noSessions: "{{name}} tiene una versión anterior de cache-notice que no comparte sesiones. Actualiza cache-notice en ese dispositivo."
    },
    reason: {
      timeout: "no respondió a tiempo",
      noRoute: "no se conoce ninguna dirección",
      noSessions: "usa una versión anterior de cache-notice que no comparte sesiones"
    },
    source: {
      missing: "Tailscale no está instalado.",
      stopped: "Tailscale no está en marcha ({{detail}}).",
      failed: "No se pudo leer el estado de Tailscale: {{detail}}",
      mdnsFailed: "Falló la búsqueda en la red local: {{detail}}"
    },
    exposure: {
      lanFailed: "No se pudo abrir el puerto de la red local: {{reason}}",
      mdnsFailed: "No se pudo anunciar este dispositivo en la red local: {{reason}}",
      tailscaleFailed: "tailscale serve falló: {{reason}}"
    }
  },
  peer: {
    error: {
      identity: "La solicitud de emparejamiento necesita un ID y un nombre de dispositivo.",
      noCode: "Ese dispositivo no tiene un código de emparejamiento activo. Muestra uno nuevo en ese dispositivo.",
      wrongCode: "Código de emparejamiento incorrecto. Intentos restantes: {{left}}.",
      locked: "Demasiados códigos incorrectos, así que ese código ya no sirve. Muestra uno nuevo en ese dispositivo.",
      unauthorized: "Ese dispositivo no reconoce este emparejamiento. Empareja los dos dispositivos de nuevo."
    }
  },
  zgap: {
    error: {
      url: "{{key}}: debe ser una dirección https (http solo para 127.0.0.1 o localhost), sin nombre de usuario, consulta ni fragmento",
      connect: "No se pudo iniciar el inicio de sesión de ZGAP en {{url}}: {{reason}}"
    },
    reason: {
      timeout: "la pasarela no respondió en {{seconds}} s",
      network: "no se pudo llegar a la pasarela ({{detail}})",
      gateway: "la pasarela respondió HTTP {{status}} ({{error}})",
      migrating: "la pasarela está trasladando su historial de solicitudes. Inténtalo más tarde.",
      expired: "el inicio de sesión de ZGAP caducó. Vuelve a conectar.",
      codeExpired: "el código de inicio de sesión caducó antes de ser aprobado. Vuelve a conectar.",
      badAnswer: "la pasarela envió una respuesta que esta versión no entiende",
      internal: "no se pudo leer la conexión de ZGAP. Desconecta y vuelve a conectar."
    }
  }
};

// locales/fr.json
var fr_default = {
  language: {
    name: "Français"
  },
  line: {
    advisor: "conseiller",
    broke: "cache perdu : {{cause}}",
    low: "peu de succès : {{cause}}",
    responses_one: "{{count}} réponse",
    responses_other: "{{count}} réponses"
  },
  cause: {
    expired: "expiré {{gap}} > {{lifetime}}",
    compaction: "conversation compactée",
    system: "prompt système modifié",
    tools: "outils {{names}}",
    model: "modèle {{from}}→{{to}}",
    effort: "effort {{from}}→{{to}}",
    first: "aucun cache antérieur",
    unchanged: "requête inchangée",
    unknown: "cause inconnue"
  },
  status: {
    kept: "cache conservé",
    low: "peu de succès",
    broke: "cache perdu"
  },
  duration: {
    d: "{{value}} j",
    h: "{{value}} h",
    m: "{{value}} min",
    s: "{{value}} s",
    pair: "{{first}} {{second}}"
  },
  push: {
    defaultTitle: "Cache du prompt perdu · {project}",
    testProject: "envoi de test"
  },
  error: {
    notObject: "Les réglages doivent être un objet",
    unknownKeys: "Réglages inconnus : {{keys}}",
    boolean: "{{key}} : doit valoir true ou false",
    oneOf: "{{key}} : doit être l’une des valeurs {{allowed}}",
    integerRange: "{{key}} : doit être un nombre entier de {{min}} à {{max}}",
    httpUrl: "{{key}} : doit être l’adresse d’un serveur http(s)",
    ntfyTopic: "{{key}} : utilisez de 1 à 64 lettres, chiffres, - ou _",
    ignoreModels: "{{key}} : jusqu’à 50 entrées de 200 caractères au plus",
    causes: "{{key}} : indiquez uniquement des causes parmi {{allowed}}",
    ntfyToken: "ntfyToken : doit être un jeton sans espace de 200 caractères au plus",
    bodyTooLarge: "Le corps de la requête est trop volumineux",
    bodyNotJson: "Le corps de la requête n’est pas du JSON",
    pushFailed: "Échec de l’envoi ntfy : {{reason}}",
    text: "{{key}} : doit être du texte",
    required: "{{key}} : ne peut pas être vide",
    textLength: "{{key}} : {{max}} caractères au plus",
    unknownPlaceholder: "{{key}} : espace réservé inconnu {{name}}",
    chips: "{{key}} : choisissez un ou plusieurs éléments parmi {{allowed}}, chacun une seule fois",
    unknownChip: "{{key}} : élément inconnu {{name}}",
    tags: "{{key}} : jusqu’à 10 étiquettes de 64 caractères au plus, sans espace ni virgule",
    group: "{{key}} : doit être un objet",
    ntfyTopicRequired: "Définissez un sujet ntfy avant d’activer les notifications push",
    sessionId: "sessionId : doit contenir de 1 à 128 lettres, chiffres, ., - ou _"
  },
  dash: {
    title: "Tableau de bord cache-notice",
    boot: {
      loading: "Chargement du tableau de bord…",
      failed: "Impossible de charger le tableau de bord : {{error}}"
    },
    common: {
      retry: "Réessayer",
      cancel: "Annuler",
      close: "Fermer",
      dismiss: "Masquer",
      on: "Activé",
      off: "Désactivé",
      none: "Aucun",
      yes: "Oui",
      no: "Non",
      undo: "Annuler"
    },
    nav: {
      label: "Menu principal",
      open: "Ouvrir le menu",
      settings: "Réglages",
      sessions: "Sessions",
      push: "Notifications push",
      report: "Rapport",
      devices: "Appareils"
    },
    tab: {
      settings: "Réglages",
      sessions: "Sessions",
      push: "Push",
      report: "Rapport",
      devices: "Appareils"
    },
    device: {
      thisDevice: "Cet appareil",
      thisNamed: "Cet appareil ({{name}})",
      unreachableNamed: "{{name}} (injoignable)",
      unknown: "Appareil inconnu",
      loadingSettings: "Chargement des réglages…",
      loadFailed: "Impossible de charger les réglages de {{name}} : {{error}}"
    },
    scope: {
      label: "Appliquer les réglages à",
      all: "Tous les appareils ({{count}})",
      loadFailed: "Les modifications faites ici n’atteignent pas {{name}}. Impossible de charger ses réglages : {{error}}",
      previewUses: "L’aperçu utilise les réglages de {{name}}."
    },
    field: {
      integer: "Saisissez un nombre entier de {{min}} à {{max}}.",
      lines: "Utilisez jusqu’à {{lines}} lignes de {{length}} caractères au plus.",
      url: "Saisissez une adresse web qui commence par https://."
    },
    settings: {
      title: "Réglages",
      search: "Rechercher dans les réglages",
      searchPlaceholder: "Rechercher dans les réglages",
      categories: "Catégories de réglages",
      allCategories: "Tous les réglages",
      results_one: "{{count}} réglage trouvé",
      results_other: "{{count}} réglages trouvés",
      noResults: "Aucun réglage ne correspond à « {{query}} ».",
      category: {
        notices: "Alertes dans le chat",
        appearance: "Apparence",
        rule: "Règle de perte",
        dashboard: "Tableau de bord et historique",
        gateway: "Passerelle ZGAP"
      },
      changedCount_one: "{{count}} modifié",
      changedCount_other: "{{count}} modifiés",
      showChanged: "Afficher les réglages modifiés",
      changedTitle: "Réglages modifiés",
      changedEmpty: "Tous les réglages utilisent leur valeur par défaut. Les réglages que vous modifiez apparaissent ici.",
      modified: "Modifié",
      mixed: "Mixte",
      eachDevice: "Par appareil : {{list}}",
      named: "{{name}} : {{text}}",
      applyFrom: "Appliquer à tous les appareils",
      appliedFrom: "{{label}} utilise maintenant la valeur de {{name}} sur tous les appareils",
      saving: "Enregistrement…",
      saved: "Enregistré",
      resetDone: "{{label}} rétabli à la valeur par défaut",
      result: {
        rejected: "Refusé",
        unreachable: "Injoignable"
      },
      default: "Par défaut : {{value}}",
      reset: "Rétablir {{label}} à la valeur par défaut ({{value}})",
      thisBrowser: "Ce navigateur",
      unsupported: "{{name}} n’a pas encore ce réglage. Mettez à jour cache-notice sur cet appareil pour le modifier.",
      blocked: {
        enabled: "Activez Afficher les alertes pour modifier ce réglage.",
        responseLines: "Pour modifier ce réglage, choisissez pour Ligne de chat par réponse une autre option que Désactivé."
      },
      file: "Fichier de réglages : {{path}}",
      preview: {
        title: "Aperçu du chat",
        note: "Exemples de réponses avec ces réglages",
        empty: "Rien n’apparaît dans le chat."
      },
      field: {
        enabled: {
          label: "Afficher les alertes",
          help: "Active ou désactive toutes les alertes de cache dans le chat.",
          keywords: "activer désactiver alertes chat enable disable on off"
        },
        responseLines: {
          label: "Ligne de chat par réponse",
          help: "Les réponses qui reçoivent une ligne dans le chat.",
          keywords: "ligne toutes perte line every break all",
          option: {
            breaks: "Seulement quand le cache est perdu",
            all: "Toutes les réponses",
            off: "Désactivé"
          }
        },
        notifyOnToolResponses: {
          label: "Réponses qui appellent des outils",
          help: "Affiche la ligne une fois les outils terminés.",
          keywords: "outil tool posttoolbatch hook"
        },
        notifyOnFinalResponse: {
          label: "Dernière réponse du tour",
          help: "Affiche la ligne juste après la réponse.",
          keywords: "dernière réponse final stop hook answer"
        },
        turnSummary: {
          label: "Résumé du tour",
          help: "Une ligne 📊 sur tout le tour, et des lignes 📈 après les appels d’outils.",
          keywords: "résumé tour total summary turn",
          option: {
            off: "Désactivé",
            end: "À la fin du tour",
            every: "Aussi après chaque appel d’outil"
          }
        },
        theme: {
          label: "Thème",
          help: "Couleurs de ce tableau de bord.",
          keywords: "sombre clair nuit mode couleur dark light night color theme",
          option: {
            system: "Système",
            light: "Clair",
            dark: "Sombre"
          }
        },
        language: {
          label: "Langue",
          help: "Langue du tableau de bord, des lignes du chat et des notifications push.",
          keywords: "langue traduction language locale translation"
        },
        format: {
          label: "Format de ligne",
          help: "Compact n’affiche que l’état, le taux de succès, les tokens écrits et la cause.",
          keywords: "format compact détaillé court detailed short",
          option: {
            detailed: "Détaillé",
            compact: "Compact"
          }
        },
        breakBelowPercent: {
          label: "Seuil de réutilisation",
          help: "Une réponse qui relit moins que cette part du cache réutilisable compte comme un cache perdu.",
          keywords: "seuil pourcentage réutilisation règle threshold percent reuse rule"
        },
        minReusableTokens: {
          label: "Tokens réutilisables minimum",
          help: "Un cache réutilisable plus petit n’est pas évalué.",
          keywords: "minimum tokens petit prompt small"
        },
        minRewrittenTokens: {
          label: "Tokens réécrits minimum",
          help: "Pas d’alerte si la réponse a écrit moins que cette quantité dans le cache.",
          keywords: "minimum tokens écrits written"
        },
        ignoreModels: {
          label: "Modèles ignorés",
          help: "Un par ligne. Pas d’alerte quand l’ID du modèle contient ce texte.",
          keywords: "ignorer modèle exclure passer ignore model skip exclude",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "Causes qui ne comptent pas comme une perte",
          help: "Une réponse dont le cache a été perdu pour une cause cochée s’affiche en 🟡 au lieu de 🔴, sans push ni entrée dans l’historique.",
          keywords: "exclure ignorer passer cause compactage compacté exclude ignore cause compaction"
        },
        history: {
          label: "Garder l’historique",
          help: "Enregistre les caches perdus pour le rapport. Cet appareil garde les caches perdus pendant 90 jours.",
          keywords: "historique enregistrement rapport journal history record report log"
        },
        autoStart: {
          label: "Démarrer le tableau de bord automatiquement",
          help: "Enregistre le serveur du tableau de bord au début de chaque session Claude Code.",
          keywords: "serveur démarrer service arrière-plan server start launch background"
        },
        zgapUrl: {
          label: "Adresse de la passerelle",
          help: "Adresse de la passerelle ZGAP qui explique les pertes. La modifier déconnecte ZGAP sur cet appareil.",
          keywords: "zgap passerelle gateway url adresse proxy compte connexion"
        }
      }
    },
    push: {
      title: "Notifications push",
      delivery: "Envoi",
      message: "Message",
      chipsHelp: "Cochez les parties de la ligne de chat à envoyer, puis mettez-les dans l’ordre.",
      placeholders: "Espaces réservés : cliquez sur l’un d’eux pour l’insérer",
      moveUp: "Monter {{name}}",
      moveDown: "Descendre {{name}}",
      field: {
        pushNotification: {
          label: "Envoyer des push",
          help: "Abonnez-vous à {{url}} dans l’app ntfy.",
          helpNoTopic: "Envoie les caches perdus 🔴 sur votre téléphone via ntfy. Définissez d’abord un sujet.",
          option: {
            off: "Désactivé",
            final: "Dernière réponse seulement",
            all: "Toutes les réponses"
          }
        },
        ntfyServer: {
          label: "Serveur ntfy",
          help: "Si vous gérez votre propre serveur, saisissez son adresse."
        },
        ntfyTopic: {
          label: "Sujet ntfy",
          help: "Sur un serveur public, toute personne qui connaît le nom du sujet peut le lire.",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "Corps",
          help: "Choisissez des parties de la ligne de chat, ou rédigez le corps vous-même.",
          option: {
            chips: "Parties",
            template: "Modèle"
          }
        },
        body: {
          label: "Modèle du corps",
          help: "Rédigez le message avec des espaces réservés."
        },
        title: {
          label: "Titre",
          help: "Laissez vide pour utiliser le titre par défaut dans la langue de l’appareil."
        },
        tags: {
          label: "Étiquettes",
          help: "Étiquettes ntfy, séparées par des virgules. ntfy affiche les étiquettes connues sous forme d’emoji."
        },
        priority: {
          label: "Priorité",
          help: "L’intensité avec laquelle le téléphone vous alerte."
        }
      },
      priority: {
        "1": "Minimale",
        "2": "Basse",
        "3": "Par défaut",
        "4": "Haute",
        "5": "Urgente"
      },
      chip: {
        status: "État",
        hit: "Taux de succès",
        read: "Tokens lus",
        write: "Tokens écrits",
        ttl: "Durée de vie du cache",
        since: "Temps depuis la précédente",
        model: "Modèle",
        advisor: "Appel au conseiller",
        cause: "Cause",
        project: "Projet",
        host: "Appareil"
      },
      placeholder: {
        status: "Emoji d’état",
        statusText: "État en toutes lettres",
        hit: "Taux de succès",
        read: "Tokens lus dans le cache",
        write: "Tokens écrits dans le cache",
        ttl: "Durée de vie du cache écrit par cette réponse",
        since: "Temps depuis la réponse précédente",
        model: "Modèle",
        advisor: "« conseiller » quand la réponse a appelé le conseiller",
        cause: "Cause",
        project: "Nom du dossier du projet",
        host: "Nom de l’appareil",
        line: "La ligne de chat entière"
      },
      error: {
        required: "Rédigez un corps, ou passez à Parties.",
        length: "Utilisez {{max}} caractères au plus.",
        placeholder: "{{name}} n’est pas un espace réservé. Choisissez-en un dans la liste.",
        server: "Saisissez une adresse http:// ou https://.",
        topic: "Utilisez de 1 à 64 lettres, chiffres, - ou _.",
        tags: "Utilisez jusqu’à 10 étiquettes de 64 caractères au plus, sans espace."
      },
      token: {
        label: "Jeton d’accès ntfy",
        help: "Pour les serveurs qui exigent une connexion. Il n’est enregistré que sur cet appareil et n’est plus jamais affiché.",
        peer: "Définissez le jeton dans le tableau de bord de {{name}}. Les jetons ne circulent jamais entre appareils.",
        set: "Défini",
        notSet: "Non défini",
        save: "Enregistrer le jeton",
        clear: "Effacer",
        saved: "Jeton enregistré",
        cleared: "Jeton effacé"
      },
      preview: {
        title: "Aperçu de la notification",
        note: "Exemple de cache perdu ({{language}})",
        now: "maintenant",
        priority: "Priorité {{level}} · {{name}}"
      },
      test: {
        button: "Envoyer un push de test",
        sent: "Push de test envoyé à {{url}}",
        peer: "Les push de test partent uniquement de cet appareil. Ouvrez le tableau de bord de {{name}} pour tester là-bas.",
        noTopic: "Définissez d’abord un sujet ntfy."
      }
    },
    report: {
      title: "Rapport",
      window: "Période",
      windowOption: {
        "6h": "6 h",
        "24h": "24 h",
        "2d": "2 j",
        "3d": "3 j",
        "4d": "4 j",
        "5d": "5 j",
        "6d": "6 j",
        "7d": "7 j"
      },
      windowLong: {
        "6h": "6 dernières heures",
        "24h": "24 dernières heures",
        "2d": "2 derniers jours",
        "3d": "3 derniers jours",
        "4d": "4 derniers jours",
        "5d": "5 derniers jours",
        "6d": "6 derniers jours",
        "7d": "7 derniers jours"
      },
      refresh: "Actualiser",
      loading: "Chargement du rapport…",
      failed: "Impossible de charger le rapport : {{error}}",
      responses_one: "réponse",
      responses_other: "réponses",
      breaks_one: "cache perdu",
      breaks_other: "caches perdus",
      breakRate: "taux de perte",
      rateUnavailable: "Le nombre de réponses et le taux de perte ne sont pas disponibles pour cette période. {{reasons}}",
      countedSince: "{{name}} ne compte les réponses que depuis {{time}}.",
      notCounted: "{{name}} n’a encore compté aucune réponse.",
      countsUnknown: "{{name}} utilise une ancienne version qui n’indique pas depuis quand elle compte.",
      unreachable: "Impossible de joindre {{name}} : {{reason}}. Ses caches perdus manquent.",
      partial: "La liste affiche {{shown}} caches perdus sur {{total}}. Un appareil dont l’historique est désactivé n’en garde aucun.",
      empty: "Aucun cache perdu au cours des {{window}}.",
      emptyRange: "Aucun cache perdu dans cette plage.",
      tokensWritten: "{{value}} tokens écrits",
      fromGateway: "Passerelle",
      advisor: "Conseiller",
      gateway: {
        connected: "ZGAP : connecté · causes des transcriptions et de la passerelle",
        off: "ZGAP : désactivé · causes des transcriptions uniquement",
        unreachable: "ZGAP : injoignable · causes des transcriptions uniquement · {{reason}}",
        error: "ZGAP : erreur · causes des transcriptions uniquement · {{reason}}",
        connect: "Connecter ZGAP",
        settings: "Ouvrir les réglages ZGAP"
      },
      chart: {
        title: "Caches perdus au fil du temps",
        reset: "Tout afficher",
        label_one: "Nuage de points de {{count}} cache perdu entre {{from}} et {{to}}, selon les tokens écrits",
        label_other: "Nuage de points de {{count}} caches perdus entre {{from}} et {{to}}, selon les tokens écrits",
        barsLabel: "Diagramme en barres des tokens écrits du {{from}} au {{to}}, une barre par tranche horaire, empilées par cause",
        bar_one: "{{time}} : {{count}} cache perdu, {{written}} tokens écrits",
        bar_other: "{{time}} : {{count}} caches perdus, {{written}} tokens écrits",
        barUnrecorded: "{{time}} : pas enregistré sur tous les appareils",
        unit: "Tokens ({{unit}})",
        tokens: "Tokens",
        copy: "Copier",
        copied: "Copié",
        copyFailed: "Échec de la copie",
        credit: "Mesuré avec cache-notice : {{url}}",
        helpMouse: "Chaque barre additionne par cause les tokens écrits dans sa tranche horaire, et la ligne sous les barres compte les caches perdus. Cliquez sur une barre pour voir ses caches perdus en dessous, et faites glisser sur le graphique pour zoomer. Cliquez sur une cause pour la masquer ou l’afficher dans le graphique, ou sur une ligne de « Causes » pour n’afficher que cette cause.",
        helpTouch: "Chaque barre additionne par cause les tokens écrits dans sa tranche horaire, et la ligne sous les barres compte les caches perdus. Touchez une barre pour voir ses caches perdus en dessous, et faites glisser latéralement pour zoomer. Touchez une cause pour la masquer ou l’afficher dans le graphique, ou une ligne de « Causes » pour n’afficher que cette cause.",
        legend: "Causes affichées dans le graphique",
        allHidden: "Toutes les causes sont masquées. Choisissez une cause ci-dessous pour l’afficher à nouveau.",
        unrecorded: "Pas enregistré sur tous les appareils"
      },
      markers: {
        title: "Versions",
        item: "Vu pour la première fois le {{time}} sur {{devices}}"
      },
      causes: {
        title: "Causes",
        cause: "Cause",
        count: "Pertes",
        written: "Tokens écrits",
        fromGateway_one: "{{count}} expliqué par la passerelle",
        fromGateway_other: "{{count}} expliqués par la passerelle"
      },
      devices: {
        title: "Appareils"
      },
      list: {
        title_one: "{{count}} cache perdu",
        title_other: "{{count}} caches perdus",
        details: "Détails",
        toggle: "Afficher les détails du cache perdu ({{time}})",
        time: "Heure",
        cause: "Cause",
        written: "Écrits",
        device: "Appareil",
        change: "Ce qui a changé",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "Appareil",
        pluginVersion: "Version de cache-notice",
        model: "Modèle",
        tokens: "Tokens",
        tokensValue: "{{read}} lus · {{write}} écrits",
        hit: "Taux de succès",
        advisor: "Conseiller appelé",
        project: "Projet",
        cause: "Cause",
        sourceLocal: "d’après la transcription",
        sourceGateway: "d’après la passerelle",
        localCause: "Cause selon la transcription",
        push: "Push",
        responseId: "ID de réponse",
        responseModel: "Modèle de la passerelle",
        cacheTtl: "Durée de vie du cache",
        client: "Client",
        account: "Compte",
        accountChanged: "Compte changé"
      },
      cause: {
        expired: {
          label: "Expiré",
          description: "Le délai a dépassé la durée de vie du cache."
        },
        compaction: {
          label: "Compacté",
          description: "La conversation a été compactée."
        },
        tools: {
          label: "Outils modifiés",
          description: "Claude Code a chargé ou retiré des outils, ce qui réécrit le prompt."
        },
        model: {
          label: "Modèle changé",
          description: "La réponse précédente utilisait un autre modèle."
        },
        effort: {
          label: "Effort changé",
          description: "Les deux réponses utilisaient des niveaux d’effort différents."
        },
        account: {
          label: "Compte changé",
          description: "La passerelle a envoyé la requête à un autre compte en amont."
        },
        system: {
          label: "Prompt système modifié",
          description: "Le prompt système différait de celui de la requête précédente."
        },
        edited: {
          label: "Conversation modifiée",
          description: "Les messages antérieurs différaient de ceux de la requête précédente."
        },
        first: {
          label: "Aucun cache antérieur",
          description: "Aucune réponse précédente n’avait mis le prompt en cache."
        },
        unchanged: {
          label: "Requête inchangée",
          description: "Claude Code a envoyé les mêmes outils, le même prompt système, les mêmes réglages et les mêmes messages précédents, mais le cache avait disparu. Il a été perdu en dehors de Claude Code, par exemple quand une passerelle a changé de compte."
        },
        unknown: {
          label: "Cause inconnue",
          description: "Rien dans la transcription n’explique la perte."
        }
      }
    },
    devices: {
      title: "Appareils",
      pairing: {
        title: "Appairer avec cet appareil",
        help: "Pour gérer cet appareil depuis un autre, affichez un code ici et saisissez-le dans l’écran Appareils de l’autre appareil.",
        hidden: "Les autres appareils ne peuvent pas encore joindre celui-ci. Activez Tailnet ou LAN.",
        show: "Afficher le code d’appairage",
        showNew: "Afficher un nouveau code",
        codeLabel: "Code d’appairage {{code}}",
        expiresIn: "Expire dans {{time}}",
        expired: "Ce code a expiré."
      },
      exposure: {
        title: "Permettre aux autres appareils de trouver celui-ci",
        on: "Activé",
        applying: "Application…",
        active: "Les autres appareils peuvent joindre celui-ci.",
        activeAt: "Joignable à {{url}}",
        tailnet: {
          label: "Tailnet",
          help: "Les appareils de votre tailnet joignent celui-ci en HTTPS via tailscale serve."
        },
        lan: {
          label: "LAN",
          help: "Ouvre le port 47831 sur le réseau local et annonce cet appareil avec mDNS.",
          warning: "Le trafic LAN n’est pas chiffré. Toute personne sur le réseau peut lire ce que les appareils échangent. Préférez Tailnet."
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "Réseau local",
        available: "Disponible",
        discoveredAt: "Dernière recherche : {{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "Aucune adresse"
      },
      list: {
        title: "Appareils",
        discover: "Rechercher",
        discovering: "Recherche d’appareils…",
        failed: "Impossible de charger les appareils : {{error}}",
        empty: "Aucun autre appareil trouvé. Activez Tailnet ou LAN sur l’autre appareil, puis relancez la recherche.",
        name: "Appareil",
        route: "Adresse",
        version: "Version",
        status: "État",
        lastSeen: "Vu pour la dernière fois",
        actions: "Actions",
        thisDevice: "Cet appareil",
        paired: "Appairé",
        running: "En marche",
        reachable: "Joignable",
        unreachable: "Injoignable",
        never: "Jamais",
        pair: "Appairer",
        unpair: "Dissocier"
      },
      pair: {
        title: "Appairer avec {{name}}",
        help: "Saisissez le code à 6 chiffres affiché sur {{name}}. Affichez-le dans l’écran Appareils de cet appareil, ou lancez-y /cache-notice:pair.",
        codeLabel: "Code d’appairage",
        codeFormat: "Saisissez les 6 chiffres du code.",
        submit: "Appairer",
        done: "Appairé avec {{name}}"
      },
      unpair: {
        title: "Dissocier {{name}} ?",
        body: "Les deux appareils oublient l’appairage. Pour gérer à nouveau {{name}}, il vous faudra un nouveau code.",
        confirm: "Oui, dissocier",
        done: "{{name}} dissocié",
        doneLocal: "{{name}} a été dissocié ici. Il était injoignable ({{reason}}), il affiche donc toujours cet appareil."
      }
    },
    status: {
      title: "État de l’installation",
      plugin: "Plugin {{version}}",
      t3Missing: "Les réglages de T3 Code sont introuvables.",
      failed: "Impossible de lire l’état de l’installation : {{error}}"
    },
    zgap: {
      title: "Connexion ZGAP",
      gateway: "Passerelle",
      loading: "Vérification de la connexion ZGAP…",
      readFailed: "Impossible de vérifier la connexion ZGAP : {{error}}",
      pollFailed: "Impossible de vérifier la connexion. Nouvel essai en cours. ({{error}})",
      help: "Connectez ZGAP pour que l’historique affiche les causes que seule la passerelle connaît, comme un changement de compte. Le tableau de bord envoie des ID de message et une heure, jamais votre conversation.",
      connect: "Connecter ZGAP",
      connectAgain: "Reconnecter",
      pendingHelp: "Ouvrez la page de connexion et approuvez avec le compte qu’utilisent vos requêtes Claude Code. La page affiche le même code.",
      codeLabel: "Code de connexion {{code}}",
      expiresIn: "Expire dans {{time}}",
      open: "Ouvrir la page de connexion",
      waiting: "En attente d’approbation",
      connectedHelp: "Cet appareil est connecté. L’historique ajoute les causes de la passerelle.",
      disconnect: "Déconnecter",
      disconnectedToast: "ZGAP déconnecté",
      connectedToast: "ZGAP connecté",
      expired: "La connexion ZGAP a expiré. Reconnectez-vous pour obtenir les causes de la passerelle.",
      peer: "Chaque appareil se connecte à ZGAP depuis son propre tableau de bord. Ouvrez le tableau de bord de cet appareil pour le connecter.",
      state: {
        off: "Non connecté",
        pending: "En attente",
        connected: "Connecté",
        expired: "Expiré"
      }
    },
    sessions: {
      title: "Sessions",
      help: "Remplace les lignes de chat pour certaines sessions Claude Code sur vos appareils. L’historique, les compteurs et les notifications push ne sont pas modifiés. Vous pouvez aussi exécuter /cache-notice:session dans une session.",
      refresh: "Actualiser",
      loading: "Chargement des sessions…",
      failed: "Impossible de charger les sessions : {{error}}",
      empty: "Aucune session récente pour le moment. Démarrez ou poursuivez une session Claude Code, ou exécutez /cache-notice:session dedans.",
      unknownProject: "Projet inconnu",
      defaultValue: "Par défaut ({{value}})",
      resetRow: "Réinitialiser les réglages de {{name}}",
      resetDone: "{{name}} suit maintenant les réglages par défaut des alertes dans le chat",
      globalOff: "Afficher les alertes est désactivé globalement : aucune session n’affiche de lignes de chat tant que vous ne le réactivez pas.",
      globalOffSome: "Afficher les alertes est désactivé sur {{devices}} : les sessions de ces appareils n’affichent pas de lignes de chat tant que vous ne le réactivez pas.",
      unreachable: "Impossible de joindre {{name}} : {{reason}}. Ses sessions sont manquantes.",
      openNotices: "Ouvrir Alertes dans le chat"
    }
  },
  cli: {
    usage: "Utilisation : /cache-notice:dashboard [stop | status | url], /cache-notice:pair, /cache-notice:t3 install | uninstall | status, ou /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "Le serveur du tableau de bord ne fonctionne que sous macOS, Linux et Windows. Les alertes dans le chat fonctionnent quand même sur ce système.",
    on: "activé",
    off: "désactivé",
    dashboard: {
      url: "Tableau de bord : {{url}}",
      notAnswering: "Le serveur du tableau de bord n’a pas répondu en {{seconds}} secondes. Voir {{log}}.",
      openFailed: "Impossible d’ouvrir le navigateur. Ouvrez vous-même l’adresse ci-dessus.",
      stopped: "Le serveur du tableau de bord est arrêté. Il redémarre avec la prochaine session Claude Code.",
      stoppedManual: "Le serveur du tableau de bord est arrêté. Le démarrage automatique est désactivé, il reste donc arrêté.",
      noAddress: "Le tableau de bord n’a pas encore d’adresse. Lancez /cache-notice:dashboard pour le démarrer."
    },
    status: {
      autoStart: "Démarrage automatique : {{value}}",
      service: "Service : {{value}}",
      server: "Serveur : {{value}}",
      address: "Adresse : {{url}}",
      registered: "enregistré",
      notRegistered: "non enregistré",
      running: "en cours d’exécution (version {{version}}, processus {{pid}})",
      runningOld: "tourne avec une ancienne version du plugin (processus {{pid}}) ; il redémarre à la prochaine session",
      stopped: "arrêté"
    },
    t3: {
      notFound: "Les réglages de T3 Code sont introuvables à {{path}}.",
      installed: "T3 Code lance désormais Claude via {{wrapper}} pour : {{instances}}.",
      installedProgram: "T3 Code lance désormais Claude via {{wrapper}} pour : {{instance}}. Le wrapper lance toujours {{program}}.",
      unchanged: "Toutes les instances Claude de T3 Code qui peuvent utiliser un wrapper en utilisent déjà un.",
      custom: "Inchangées, car le wrapper ne peut pas lancer leur programme : {{instances}}.",
      uninstalled: "Chemin de l’exécutable Claude rétabli pour : {{instances}}.",
      nothing: "Aucune instance Claude de T3 Code n’utilise le wrapper.",
      wrapper: "Wrapper {{path}} : {{state}}",
      present: "installé",
      absent: "non installé",
      instance: "T3 « {{name}} »",
      instanceOff: "T3 « {{name}} » (désactivé)",
      restarts: "T3 Code redémarre maintenant les sessions Claude de ces instances. Un tour en cours échoue avec « The provider event stream closed unexpectedly » ; envoie un message dans ce fil pour le reprendre."
    },
    pair: {
      code: "Code d'appairage de {{name}} : {{code}}",
      expires_one: "Saisissez-le dans l'écran Appareils de l'autre appareil d'ici {{count}} minute. Il ne sert qu'une fois.",
      expires_other: "Saisissez-le dans l'écran Appareils de l'autre appareil d'ici {{count}} minutes. Il ne sert qu'une fois.",
      hidden: "Les autres appareils ne peuvent pas encore joindre celui-ci. Activez Tailnet ou LAN dans l'écran Appareils du tableau de bord."
    },
    session: {
      usage: "Utilisation : /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "Impossible de trouver l’identifiant de la session en cours. Exécutez /cache-notice:session dans une session Claude Code.",
      unknownOption: "Option inconnue : {{name}}. Utilisez lines, tools, final ou reset.",
      invalidValue: "{{name}} : doit être parmi {{allowed}}",
      header: "Session : {{id}}",
      line: "{{label}} : {{value}} ({{source}})",
      sourceSession: "cette session",
      sourceDefault: "par défaut",
      globalOff: "Afficher les alertes est désactivé globalement ; activez-le dans le tableau de bord pour afficher les lignes de chat."
    }
  },
  fleet: {
    error: {
      since: "since : utilisez une heure ISO 8601, par exemple 2026-12-11T09:00:00Z",
      notFound: "Cet appareil n'était pas dans la dernière recherche. Relancez la recherche puis réessayez.",
      notPaired: "Cet appareil n'est pas appairé avec celui-ci.",
      unreachable: "Impossible de joindre {{name}} : {{reason}}",
      peer: "{{name}} a refusé la demande : {{reason}}",
      protocol: "{{name}} utilise le protocole {{protocol}} et cet appareil le {{expected}}. Mettez à jour cache-notice sur les deux appareils.",
      code: "code : saisissez le code à 6 chiffres affiché sur l'autre appareil",
      targets: "targets : indiquez chaque identifiant d'appareil une seule fois, ou self pour cet appareil",
      badAnswer: "{{name}} a envoyé une réponse que cette version ne comprend pas.",
      noStatus: "{{name}} a une ancienne version de cache-notice qui n'indique pas l'état de son installation. Mettez à jour cache-notice sur cet appareil.",
      noSessions: "{{name}} a une ancienne version de cache-notice qui ne partage pas les sessions. Mettez à jour cache-notice sur cet appareil."
    },
    reason: {
      timeout: "pas de réponse à temps",
      noRoute: "aucune adresse connue",
      noSessions: "utilise une ancienne version de cache-notice qui ne partage pas les sessions"
    },
    source: {
      missing: "Tailscale n'est pas installé.",
      stopped: "Tailscale ne fonctionne pas ({{detail}}).",
      failed: "Impossible de lire l'état de Tailscale : {{detail}}",
      mdnsFailed: "La recherche sur le réseau local a échoué : {{detail}}"
    },
    exposure: {
      lanFailed: "Impossible d'ouvrir le port du réseau local : {{reason}}",
      mdnsFailed: "Impossible d'annoncer cet appareil sur le réseau local : {{reason}}",
      tailscaleFailed: "tailscale serve a échoué : {{reason}}"
    }
  },
  peer: {
    error: {
      identity: "La demande d'appairage doit contenir un identifiant et un nom d'appareil.",
      noCode: "Cet appareil n'a pas de code d'appairage actif. Affichez-en un nouveau sur cet appareil.",
      wrongCode: "Code d'appairage incorrect. Essais restants : {{left}}.",
      locked: "Trop de codes incorrects : ce code ne fonctionne plus. Affichez-en un nouveau sur cet appareil.",
      unauthorized: "Cet appareil ne reconnaît pas cet appairage. Appairez à nouveau les deux appareils."
    }
  },
  zgap: {
    error: {
      url: "{{key}} : doit être une adresse https (http seulement pour 127.0.0.1 ou localhost), sans nom d’utilisateur, requête ni fragment",
      connect: "Impossible de lancer la connexion ZGAP sur {{url}} : {{reason}}"
    },
    reason: {
      timeout: "la passerelle n’a pas répondu en {{seconds}} s",
      network: "impossible de joindre la passerelle ({{detail}})",
      gateway: "la passerelle a répondu HTTP {{status}} ({{error}})",
      migrating: "la passerelle déplace son historique de requêtes. Réessayez plus tard.",
      expired: "la connexion ZGAP a expiré. Reconnectez-vous.",
      codeExpired: "le code de connexion a expiré avant d’être approuvé. Reconnectez-vous.",
      badAnswer: "la passerelle a envoyé une réponse que cette version ne comprend pas",
      internal: "impossible de lire la connexion ZGAP. Déconnectez-vous puis reconnectez-vous."
    }
  }
};

// locales/ja.json
var ja_default = {
  language: {
    name: "日本語"
  },
  line: {
    advisor: "アドバイザー",
    broke: "キャッシュ切れ: {{cause}}",
    low: "ヒット率低め: {{cause}}",
    responses_other: "応答 {{count}} 件"
  },
  cause: {
    expired: "期限切れ {{gap}} > {{lifetime}}",
    compaction: "会話を圧縮",
    system: "システムプロンプト変更",
    tools: "ツール {{names}}",
    model: "モデル {{from}}→{{to}}",
    effort: "effort {{from}}→{{to}}",
    first: "以前のキャッシュなし",
    unchanged: "リクエスト変化なし",
    unknown: "原因不明"
  },
  status: {
    kept: "キャッシュ維持",
    low: "ヒット率低め",
    broke: "キャッシュ切れ"
  },
  duration: {
    d: "{{value}}日",
    h: "{{value}}時間",
    m: "{{value}}分",
    s: "{{value}}秒",
    pair: "{{first}}{{second}}"
  },
  push: {
    defaultTitle: "プロンプトキャッシュ切れ · {project}",
    testProject: "テスト送信"
  },
  error: {
    notObject: "設定はオブジェクトである必要があります",
    unknownKeys: "不明な設定: {{keys}}",
    boolean: "{{key}}: true か false を指定してください",
    oneOf: "{{key}}: {{allowed}} のいずれかを指定してください",
    integerRange: "{{key}}: {{min}}〜{{max}} の整数を指定してください",
    httpUrl: "{{key}}: http(s) のサーバーアドレスを指定してください",
    ntfyTopic: "{{key}}: 英数字・-・_ で 1〜64 文字にしてください",
    ignoreModels: "{{key}}: 200 文字以内の項目を 50 個まで指定できます",
    causes: "{{key}}: 原因は {{allowed}} の中から選んでください",
    ntfyToken: "ntfyToken: 空白を含まない 200 文字以内のトークンを指定してください",
    bodyTooLarge: "リクエスト本文が大きすぎます",
    bodyNotJson: "リクエスト本文が JSON ではありません",
    pushFailed: "ntfy への送信に失敗しました: {{reason}}",
    text: "{{key}}: 文字列を指定してください",
    required: "{{key}}: 空にはできません",
    textLength: "{{key}}: {{max}} 文字以内にしてください",
    unknownPlaceholder: "{{key}}: 不明なプレースホルダー {{name}}",
    chips: "{{key}}: {{allowed}} から 1 つ以上を、それぞれ 1 回だけ選んでください",
    unknownChip: "{{key}}: 不明な項目 {{name}}",
    tags: "{{key}}: 空白とカンマを含まない 64 文字以内のタグを 10 個まで指定できます",
    group: "{{key}}: オブジェクトである必要があります",
    ntfyTopicRequired: "プッシュ通知をオンにする前に ntfy のトピックを設定してください",
    sessionId: "sessionId: 1〜128 文字の英数字・.・-・_ で指定してください"
  },
  dash: {
    title: "cache-notice ダッシュボード",
    boot: {
      loading: "ダッシュボードを読み込んでいます…",
      failed: "ダッシュボードを読み込めませんでした: {{error}}"
    },
    common: {
      retry: "再試行",
      cancel: "キャンセル",
      close: "閉じる",
      dismiss: "閉じる",
      on: "オン",
      off: "オフ",
      none: "なし",
      yes: "はい",
      no: "いいえ",
      undo: "元に戻す"
    },
    nav: {
      label: "メインメニュー",
      open: "メニューを開く",
      settings: "設定",
      sessions: "セッション",
      push: "プッシュ通知",
      report: "レポート",
      devices: "デバイス"
    },
    tab: {
      settings: "設定",
      sessions: "セッション",
      push: "プッシュ",
      report: "レポート",
      devices: "デバイス"
    },
    device: {
      thisDevice: "このデバイス",
      thisNamed: "このデバイス（{{name}}）",
      unreachableNamed: "{{name}}（接続できません）",
      unknown: "不明なデバイス",
      loadingSettings: "設定を読み込んでいます…",
      loadFailed: "{{name}} の設定を読み込めませんでした: {{error}}"
    },
    scope: {
      label: "設定の適用先",
      all: "すべてのデバイス（{{count}} 台）",
      loadFailed: "ここでの変更は {{name}} に反映されません。設定を読み込めませんでした: {{error}}",
      previewUses: "プレビューは {{name}} の設定を使っています。"
    },
    field: {
      integer: "{{min}}〜{{max}} の整数を入力してください。",
      lines: "1 行 {{length}} 文字以内で、{{lines}} 行まで入力できます。",
      url: "https:// で始まる Web アドレスを入力してください。"
    },
    settings: {
      title: "設定",
      search: "設定を検索",
      searchPlaceholder: "設定を検索",
      categories: "設定のカテゴリ",
      allCategories: "すべての設定",
      results_other: "{{count}} 件の設定が見つかりました",
      noResults: "「{{query}}」に一致する設定はありません。",
      category: {
        notices: "チャットの通知",
        appearance: "外観",
        rule: "キャッシュ切れの判定基準",
        dashboard: "ダッシュボードと履歴",
        gateway: "ZGAP ゲートウェイ"
      },
      changedCount_other: "{{count}} 件変更",
      showChanged: "変更した設定を表示",
      changedTitle: "変更した設定",
      changedEmpty: "すべての設定が既定値です。変更した設定はここに表示されます。",
      modified: "変更済み",
      mixed: "混在",
      eachDevice: "デバイスごとの値: {{list}}",
      named: "{{name}}: {{text}}",
      applyFrom: "すべてのデバイスに適用",
      appliedFrom: "すべてのデバイスの{{label}}を{{name}}の値に揃えました",
      saving: "保存しています…",
      saved: "保存しました",
      resetDone: "{{label}}を既定値に戻しました",
      result: {
        rejected: "拒否",
        unreachable: "接続できません"
      },
      default: "既定値: {{value}}",
      reset: "{{label}}を既定値（{{value}}）に戻す",
      thisBrowser: "このブラウザ",
      unsupported: "{{name}} にはまだこの設定がありません。変更するには、そのデバイスの cache-notice を更新してください。",
      blocked: {
        enabled: "「通知を表示」をオンにすると変更できます。",
        responseLines: "「応答ごとのチャット行」をオフ以外にすると変更できます。"
      },
      file: "設定ファイル: {{path}}",
      preview: {
        title: "チャットのプレビュー",
        note: "この設定での応答の例",
        empty: "チャットには何も表示されません。"
      },
      field: {
        enabled: {
          label: "通知を表示",
          help: "チャットのすべてのキャッシュ通知をオン・オフします。",
          keywords: "オン オフ 有効 無効 通知 チャット enable disable on off chat"
        },
        responseLines: {
          label: "応答ごとのチャット行",
          help: "どの応答でチャットに行を出すかを選びます。",
          keywords: "行 すべて キャッシュ切れ line every break all",
          option: {
            breaks: "キャッシュが切れたときだけ",
            all: "すべての応答",
            off: "オフ"
          }
        },
        notifyOnToolResponses: {
          label: "ツールを呼んだ応答",
          help: "ツールの実行が終わった後に行を表示します。",
          keywords: "ツール フック tool posttoolbatch hook"
        },
        notifyOnFinalResponse: {
          label: "ターン最後の応答",
          help: "回答の直後に行を表示します。",
          keywords: "最後 回答 フック final stop hook answer"
        },
        turnSummary: {
          label: "ターンのまとめ",
          help: "ターン全体をまとめる 📊 行と、ツール呼び出し後の 📈 行です。",
          keywords: "まとめ ターン 合計 summary turn total",
          option: {
            off: "オフ",
            end: "ターンの終わりに",
            every: "ツール呼び出しごとにも"
          }
        },
        theme: {
          label: "テーマ",
          help: "このダッシュボードの配色です。",
          keywords: "ダーク ライト 夜間 モード 色 dark light night mode color",
          option: {
            system: "システム",
            light: "ライト",
            dark: "ダーク"
          }
        },
        language: {
          label: "言語",
          help: "ダッシュボード、チャット行、プッシュ通知の言語です。",
          keywords: "言語 翻訳 language locale translation"
        },
        format: {
          label: "行の形式",
          help: "簡潔は状態・ヒット率・書き込んだトークン・原因だけを表示します。",
          keywords: "形式 簡潔 詳細 format compact detailed short",
          option: {
            detailed: "詳細",
            compact: "簡潔"
          }
        },
        breakBelowPercent: {
          label: "再利用率のしきい値",
          help: "再利用できるキャッシュのうち、この割合より少なくしか読み直さなかった応答をキャッシュ切れとみなします。",
          keywords: "しきい値 割合 再利用 判定 threshold percent reuse rule"
        },
        minReusableTokens: {
          label: "最小の再利用可能トークン数",
          help: "再利用できるキャッシュがこれより小さいときは判定しません。",
          keywords: "最小 トークン 小さい プロンプト minimum tokens small prompt"
        },
        minRewrittenTokens: {
          label: "最小の再書き込みトークン数",
          help: "応答がキャッシュに書き込んだ量がこれより少ないときは通知しません。",
          keywords: "最小 書き込み トークン minimum written tokens"
        },
        ignoreModels: {
          label: "除外するモデル",
          help: "1 行に 1 つずつ書きます。モデル ID にこの文字列が含まれると通知しません。",
          keywords: "除外 無視 モデル スキップ ignore model skip exclude",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "キャッシュ切れとみなさない原因",
          help: "チェックした原因でキャッシュが切れた応答は 🔴 ではなく 🟡 で表示し、プッシュも履歴への記録もしません。",
          keywords: "除外 無視 原因 圧縮 会話の圧縮 exclude ignore cause compaction"
        },
        history: {
          label: "履歴を保存",
          help: "レポート用にキャッシュ切れを記録します。このデバイスはキャッシュ切れを 90 日間保存します。",
          keywords: "履歴 記録 レポート ログ history record report log"
        },
        autoStart: {
          label: "ダッシュボードを自動で起動",
          help: "Claude Code のセッションを開始するたびに、ダッシュボードサーバーを登録します。",
          keywords: "サーバー 起動 サービス バックグラウンド server start launch service background"
        },
        zgapUrl: {
          label: "ゲートウェイのアドレス",
          help: "キャッシュ切れの原因を教えてくれる ZGAP ゲートウェイのアドレスです。変更すると、そのデバイスの ZGAP 接続は切断されます。",
          keywords: "zgap ゲートウェイ アドレス url プロキシ アカウント ログイン サインイン"
        }
      }
    },
    push: {
      title: "プッシュ通知",
      delivery: "送信",
      message: "メッセージ",
      chipsHelp: "送信するチャット行の項目にチェックを入れ、順番を並べ替えてください。",
      placeholders: "プレースホルダー: クリックして挿入",
      moveUp: "{{name}}を上へ移動",
      moveDown: "{{name}}を下へ移動",
      field: {
        pushNotification: {
          label: "プッシュを送信",
          help: "ntfy アプリで {{url}} を購読してください。",
          helpNoTopic: "🔴 キャッシュ切れを ntfy でスマートフォンに送ります。先にトピックを設定してください。",
          option: {
            off: "オフ",
            final: "最後の応答のみ",
            all: "すべての応答"
          }
        },
        ntfyServer: {
          label: "ntfy サーバー",
          help: "自分で運用しているサーバーがあれば、そのアドレスを入力してください。"
        },
        ntfyTopic: {
          label: "ntfy トピック",
          help: "公開サーバーでは、トピック名を知っている人なら誰でも読めます。",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "本文",
          help: "チャット行の項目を選ぶか、本文を自分で書きます。",
          option: {
            chips: "項目を選ぶ",
            template: "テンプレート"
          }
        },
        body: {
          label: "本文テンプレート",
          help: "プレースホルダーを使ってメッセージを書きます。"
        },
        title: {
          label: "タイトル",
          help: "空のままにすると、そのデバイスの言語の既定のタイトルを使います。"
        },
        tags: {
          label: "タグ",
          help: "カンマで区切った ntfy のタグです。ntfy は既知のタグを絵文字で表示します。"
        },
        priority: {
          label: "優先度",
          help: "スマートフォンでの通知の強さです。"
        }
      },
      priority: {
        "1": "最低",
        "2": "低",
        "3": "既定",
        "4": "高",
        "5": "緊急"
      },
      chip: {
        status: "状態",
        hit: "ヒット率",
        read: "読み込んだトークン",
        write: "書き込んだトークン",
        ttl: "キャッシュの有効期間",
        since: "前回からの時間",
        model: "モデル",
        advisor: "アドバイザー呼び出し",
        cause: "原因",
        project: "プロジェクト",
        host: "デバイス"
      },
      placeholder: {
        status: "状態の絵文字",
        statusText: "状態の文字",
        hit: "ヒット率",
        read: "キャッシュから読み込んだトークン",
        write: "キャッシュに書き込んだトークン",
        ttl: "この応答が書き込んだキャッシュの有効期間",
        since: "前の応答からの時間",
        model: "モデル",
        advisor: "応答がアドバイザーを呼んだときは「アドバイザー」",
        cause: "原因",
        project: "プロジェクトのフォルダ名",
        host: "デバイス名",
        line: "チャット行全体"
      },
      error: {
        required: "本文を書くか、「項目を選ぶ」に切り替えてください。",
        length: "{{max}} 文字以内にしてください。",
        placeholder: "{{name}} はプレースホルダーではありません。一覧から選んでください。",
        server: "http:// または https:// のアドレスを入力してください。",
        topic: "英数字・-・_ で 1〜64 文字にしてください。",
        tags: "空白を含まない 64 文字以内のタグを 10 個まで指定できます。"
      },
      token: {
        label: "ntfy アクセストークン",
        help: "サインインが必要なサーバー用です。このデバイスにだけ保存し、再表示はしません。",
        peer: "{{name}} のダッシュボードでトークンを設定してください。トークンがデバイス間で送られることはありません。",
        set: "設定済み",
        notSet: "未設定",
        save: "トークンを保存",
        clear: "削除",
        saved: "トークンを保存しました",
        cleared: "トークンを削除しました"
      },
      preview: {
        title: "通知のプレビュー",
        note: "{{language}}でのキャッシュ切れの例",
        now: "今",
        priority: "優先度 {{level}} · {{name}}"
      },
      test: {
        button: "テストプッシュを送信",
        sent: "{{url}} にテストプッシュを送りました",
        peer: "テストプッシュはこのデバイスからしか送れません。{{name}} でテストするには、そのダッシュボードを開いてください。",
        noTopic: "先に ntfy のトピックを設定してください。"
      }
    },
    report: {
      title: "レポート",
      window: "期間",
      windowOption: {
        "6h": "6 時間",
        "24h": "24 時間",
        "2d": "2 日",
        "3d": "3 日",
        "4d": "4 日",
        "5d": "5 日",
        "6d": "6 日",
        "7d": "7 日"
      },
      windowLong: {
        "6h": "過去 6 時間",
        "24h": "過去 24 時間",
        "2d": "過去 2 日間",
        "3d": "過去 3 日間",
        "4d": "過去 4 日間",
        "5d": "過去 5 日間",
        "6d": "過去 6 日間",
        "7d": "過去 7 日間"
      },
      refresh: "再読み込み",
      loading: "レポートを読み込んでいます…",
      failed: "レポートを読み込めませんでした: {{error}}",
      responses_other: "件の応答",
      breaks_other: "件のキャッシュ切れ",
      breakRate: "キャッシュ切れ率",
      rateUnavailable: "この期間の応答数とキャッシュ切れ率は表示できません。{{reasons}}",
      countedSince: "{{name}} の応答の集計は {{time}} 以降の分しかありません。",
      notCounted: "{{name}} にはまだ集計された応答がありません。",
      countsUnknown: "{{name}} は集計の開始時刻を返さない古いバージョンです。",
      unreachable: "{{name}} に接続できませんでした: {{reason}}。このデバイスのキャッシュ切れは含まれていません。",
      partial: "キャッシュ切れ {{total}} 件のうち {{shown}} 件を表示しています。履歴をオフにしたデバイスはキャッシュ切れを保存しません。",
      empty: "{{window}}にキャッシュ切れはありません。",
      emptyRange: "この範囲にキャッシュ切れはありません。",
      tokensWritten: "{{value}} トークン書き込み",
      fromGateway: "ゲートウェイ",
      advisor: "アドバイザー",
      gateway: {
        connected: "ZGAP: 接続済み · 会話記録とゲートウェイで原因を判断",
        off: "ZGAP: オフ · 原因は会話記録だけで判断",
        unreachable: "ZGAP: 接続できません · 原因は会話記録だけで判断 · {{reason}}",
        error: "ZGAP: エラー · 原因は会話記録だけで判断 · {{reason}}",
        connect: "ZGAP を接続",
        settings: "ZGAP 設定を開く"
      },
      chart: {
        title: "キャッシュ切れの推移",
        reset: "すべて表示",
        label_other: "{{from}}〜{{to}} のキャッシュ切れ {{count}} 件を書き込みトークン数で示した散布図",
        barsLabel: "{{from}}〜{{to}} の書き込みトークンを時間帯ごとに原因別で積み上げた棒グラフ",
        bar_other: "{{time}}: キャッシュ切れ {{count}} 件、{{written}} トークン書き込み",
        barUnrecorded: "{{time}}: すべてのデバイスでは記録されていません",
        unit: "トークン（{{unit}}）",
        tokens: "トークン",
        copy: "コピー",
        copied: "コピー済み",
        copyFailed: "コピー失敗",
        credit: "cache-notice で計測: {{url}}",
        helpMouse: "棒は時間帯ごとの書き込みトークンを原因別に積み上げたもので、棒の下の行はキャッシュ切れの件数です。棒をクリックするとその時間帯のキャッシュ切れが下に表示され、チャート上を横にドラッグすると拡大します。原因をクリックするとチャートでの表示・非表示を切り替え、「原因」表の行をクリックするとその原因だけを表示します。",
        helpTouch: "棒は時間帯ごとの書き込みトークンを原因別に積み上げたもので、棒の下の行はキャッシュ切れの件数です。棒をタップするとその時間帯のキャッシュ切れが下に表示され、横にドラッグすると拡大します。原因をタップするとチャートでの表示・非表示を切り替え、「原因」表の行をタップするとその原因だけを表示します。",
        legend: "チャートに表示する原因",
        allHidden: "すべての原因を非表示にしています。下の原因を選ぶと再び表示します。",
        unrecorded: "すべてのデバイスでは記録されていない期間です"
      },
      markers: {
        title: "バージョン",
        item: "{{devices}} で {{time}} に初めて確認"
      },
      causes: {
        title: "原因",
        cause: "原因",
        count: "件数",
        written: "書き込んだトークン",
        fromGateway_other: "ゲートウェイが説明したもの {{count}} 件"
      },
      devices: {
        title: "デバイス"
      },
      list: {
        title_other: "キャッシュ切れ {{count}} 件",
        details: "詳細",
        toggle: "{{time}} のキャッシュ切れの詳細を表示",
        time: "日時",
        cause: "原因",
        written: "書き込み",
        device: "デバイス",
        change: "変わったもの",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "デバイス",
        pluginVersion: "cache-notice のバージョン",
        model: "モデル",
        tokens: "トークン",
        tokensValue: "読み込み {{read}} · 書き込み {{write}}",
        hit: "ヒット率",
        advisor: "アドバイザー呼び出し",
        project: "プロジェクト",
        cause: "原因",
        sourceLocal: "会話記録から",
        sourceGateway: "ゲートウェイから",
        localCause: "会話記録での原因",
        push: "プッシュ",
        responseId: "応答 ID",
        responseModel: "ゲートウェイのモデル",
        cacheTtl: "キャッシュの有効期間",
        client: "クライアント",
        account: "アカウント",
        accountChanged: "アカウント変更"
      },
      cause: {
        expired: {
          label: "期限切れ",
          description: "キャッシュの有効期間より長い時間が経ちました。"
        },
        compaction: {
          label: "圧縮",
          description: "会話が圧縮されました。"
        },
        tools: {
          label: "ツール変更",
          description: "Claude Code がツールを読み込んだり外したりしたため、プロンプトが書き直されました。"
        },
        model: {
          label: "モデル変更",
          description: "前の応答は別のモデルを使っていました。"
        },
        effort: {
          label: "effort 変更",
          description: "2 つの応答で effort のレベルが違いました。"
        },
        account: {
          label: "アカウント変更",
          description: "ゲートウェイがリクエストを上流の別アカウントに送りました。"
        },
        system: {
          label: "システムプロンプト変更",
          description: "システムプロンプトが前のリクエストと違いました。"
        },
        edited: {
          label: "会話の編集",
          description: "以前のメッセージが前のリクエストと違いました。"
        },
        first: {
          label: "以前のキャッシュなし",
          description: "このプロンプトをキャッシュした以前の応答がありませんでした。"
        },
        unchanged: {
          label: "リクエスト変化なし",
          description: "Claude Code は前回と同じツール、システムプロンプト、設定、過去のメッセージを送りましたが、キャッシュがありませんでした。ゲートウェイがアカウントを切り替えたときのように、Claude Code の外でキャッシュが失われました。"
        },
        unknown: {
          label: "原因不明",
          description: "会話記録にはキャッシュ切れの理由が見つかりませんでした。"
        }
      }
    },
    devices: {
      title: "デバイス",
      pairing: {
        title: "このデバイスとペアリング",
        help: "ほかのデバイスからこのデバイスを管理するには、ここでコードを表示し、そのデバイスの「デバイス」画面で入力してください。",
        hidden: "ほかのデバイスはまだこのデバイスに接続できません。Tailnet か LAN をオンにしてください。",
        show: "ペアリングコードを表示",
        showNew: "新しいコードを表示",
        codeLabel: "ペアリングコード {{code}}",
        expiresIn: "あと {{time}} で期限切れ",
        expired: "このコードは期限切れです。"
      },
      exposure: {
        title: "ほかのデバイスからこのデバイスを見つけられるようにする",
        on: "オン",
        applying: "適用しています…",
        active: "ほかのデバイスがこのデバイスに接続できます。",
        activeAt: "接続先: {{url}}",
        tailnet: {
          label: "Tailnet",
          help: "tailnet 内のデバイスが tailscale serve を通じて HTTPS でこのデバイスに接続します。"
        },
        lan: {
          label: "LAN",
          help: "ローカルネットワークでポート 47831 を開き、mDNS でこのデバイスを通知します。",
          warning: "LAN の通信は暗号化されません。同じネットワークにいる人なら誰でも、デバイス間でやり取りする内容を読めます。Tailnet をおすすめします。"
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "ローカルネットワーク",
        available: "利用可能",
        discoveredAt: "最終検索: {{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "アドレスなし"
      },
      list: {
        title: "デバイス",
        discover: "検索",
        discovering: "デバイスを探しています…",
        failed: "デバイスを読み込めませんでした: {{error}}",
        empty: "ほかのデバイスが見つかりません。もう一方のデバイスで Tailnet か LAN をオンにしてから、もう一度検索してください。",
        name: "デバイス",
        route: "アドレス",
        version: "バージョン",
        status: "状態",
        lastSeen: "最終確認",
        actions: "操作",
        thisDevice: "このデバイス",
        paired: "ペアリング済み",
        running: "実行中",
        reachable: "接続可能",
        unreachable: "接続できません",
        never: "なし",
        pair: "ペアリング",
        unpair: "ペアリング解除"
      },
      pair: {
        title: "{{name}} とペアリング",
        help: "{{name}} に表示されている 6 桁のコードを入力してください。コードはそのデバイスの「デバイス」画面で表示するか、そのデバイスで /cache-notice:pair を実行して表示します。",
        codeLabel: "ペアリングコード",
        codeFormat: "6 桁のコードを入力してください。",
        submit: "ペアリング",
        done: "{{name}} とペアリングしました"
      },
      unpair: {
        title: "{{name}} とのペアリングを解除しますか？",
        body: "両方のデバイスがペアリングを忘れます。{{name}} をもう一度管理するには、新しいコードが必要です。",
        confirm: "はい、解除します",
        done: "{{name}} とのペアリングを解除しました",
        doneLocal: "このデバイスで {{name}} とのペアリングを解除しました。そのデバイスに接続できなかったため（{{reason}}）、そちらにはまだこのデバイスが残っています。"
      }
    },
    status: {
      title: "インストール状態",
      plugin: "プラグイン {{version}}",
      t3Missing: "T3 Code の設定が見つかりませんでした。",
      failed: "インストール状態を読み取れませんでした: {{error}}"
    },
    zgap: {
      title: "ZGAP 接続",
      gateway: "ゲートウェイ",
      loading: "ZGAP 接続を確認しています…",
      readFailed: "ZGAP 接続を確認できませんでした: {{error}}",
      pollFailed: "サインイン状態を確認できませんでした。再試行しています。（{{error}}）",
      help: "ZGAP を接続すると、アカウントの切り替えなど、ゲートウェイだけが知っている原因を履歴で確認できます。ダッシュボードが送るのはメッセージ ID と時刻だけで、会話の内容は送りません。",
      connect: "ZGAP を接続",
      connectAgain: "もう一度接続",
      pendingHelp: "サインインページを開き、Claude Code のリクエストに使うアカウントで承認してください。ページにも同じコードが表示されます。",
      codeLabel: "サインインコード {{code}}",
      expiresIn: "あと {{time}} で期限切れ",
      open: "サインインページを開く",
      waiting: "承認を待っています",
      connectedHelp: "このデバイスはサインイン済みです。履歴にゲートウェイからの原因が加わります。",
      disconnect: "切断",
      disconnectedToast: "ZGAP を切断しました",
      connectedToast: "ZGAP を接続しました",
      expired: "ZGAP のサインインが期限切れです。ゲートウェイからの原因を見るには、もう一度接続してください。",
      peer: "ZGAP はデバイスごとに、そのデバイスのダッシュボードで接続します。そのデバイスのダッシュボードを開いて接続してください。",
      state: {
        off: "未接続",
        pending: "承認待ち",
        connected: "接続済み",
        expired: "期限切れ"
      }
    },
    sessions: {
      title: "セッション",
      help: "各デバイスの Claude Code セッションごとにチャット行の表示を上書きします。履歴、集計、プッシュ通知には影響しません。セッション内で /cache-notice:session を実行しても変更できます。",
      refresh: "更新",
      loading: "セッションを読み込んでいます…",
      failed: "セッションを読み込めませんでした: {{error}}",
      empty: "最近のセッションがまだありません。Claude Code セッションを開始または続行するか、セッション内で /cache-notice:session を実行してください。",
      unknownProject: "不明なプロジェクト",
      defaultValue: "デフォルト（{{value}}）",
      resetRow: "{{name}} の上書き設定をリセット",
      resetDone: "{{name}} はデフォルトのチャット通知設定を使うようになりました",
      globalOff: "通知を表示が全体でオフになっているため、再びオンにするまでどのセッションにもチャット行は表示されません。",
      globalOffSome: "{{devices}} で通知を表示がオフになっているため、再びオンにするまでそれらのデバイスのセッションにはチャット行が表示されません。",
      unreachable: "{{name}} に接続できませんでした: {{reason}}。このデバイスのセッションは表示されていません。",
      openNotices: "チャットの通知を開く"
    }
  },
  cli: {
    usage: "使い方: /cache-notice:dashboard [stop | status | url]、/cache-notice:pair、/cache-notice:t3 install | uninstall | status、または /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "ダッシュボードサーバーは macOS、Linux、Windows でのみ動作します。チャットの通知はこのシステムでも使えます。",
    on: "オン",
    off: "オフ",
    dashboard: {
      url: "ダッシュボード: {{url}}",
      notAnswering: "ダッシュボードサーバーが {{seconds}} 秒以内に応答しませんでした。{{log}} を確認してください。",
      openFailed: "ブラウザを開けませんでした。上のアドレスを自分で開いてください。",
      stopped: "ダッシュボードサーバーを停止しました。次の Claude Code セッションの開始時に再び起動します。",
      stoppedManual: "ダッシュボードサーバーを停止しました。自動起動がオフなので、停止したままです。",
      noAddress: "ダッシュボードのアドレスはまだありません。/cache-notice:dashboard で起動してください。"
    },
    status: {
      autoStart: "自動起動: {{value}}",
      service: "サービス: {{value}}",
      server: "サーバー: {{value}}",
      address: "アドレス: {{url}}",
      registered: "登録済み",
      notRegistered: "未登録",
      running: "実行中（バージョン {{version}}、プロセス {{pid}}）",
      runningOld: "古いプラグインのバージョンで実行中（プロセス {{pid}}）。次のセッションで再起動します",
      stopped: "停止中"
    },
    t3: {
      notFound: "{{path}} に T3 Code の設定が見つかりませんでした。",
      installed: "T3 Code は次のインスタンスで Claude を {{wrapper}} 経由で起動します: {{instances}}。",
      installedProgram: "T3 Code はインスタンス {{instance}} で Claude を {{wrapper}} 経由で起動します。ラッパーは元のプログラムをそのまま実行します: {{program}}。",
      unchanged: "ラッパーを使える T3 Code の Claude インスタンスは、すべてすでにラッパーを使っています。",
      custom: "ラッパーが実行できないプログラムを使っているため変更しませんでした: {{instances}}。",
      uninstalled: "次のインスタンスの Claude 実行ファイルのパスを元に戻しました: {{instances}}。",
      nothing: "ラッパーを使っている T3 Code の Claude インスタンスはありません。",
      wrapper: "ラッパー {{path}}: {{state}}",
      present: "インストール済み",
      absent: "未インストール",
      instance: "T3 “{{name}}”",
      instanceOff: "T3 “{{name}}”（オフ）",
      restarts: 'T3 Code はこれらのインスタンスの Claude セッションを今すぐ再起動します。実行中だったターンは "The provider event stream closed unexpectedly" で失敗するので、そのスレッドにメッセージを送って続けてください。'
    },
    pair: {
      code: "{{name}} のペアリングコード: {{code}}",
      expires_other: "{{count}} 分以内にもう一方のデバイスの「デバイス」画面で入力してください。コードは一度だけ使えます。",
      hidden: "ほかのデバイスはまだこのデバイスに接続できません。ダッシュボードの「デバイス」画面で Tailnet か LAN をオンにしてください。"
    },
    session: {
      usage: "使い方: /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "現在のセッション ID を取得できませんでした。Claude Code セッション内で /cache-notice:session を実行してください。",
      unknownOption: "不明なオプション: {{name}}。lines、tools、final、または reset を指定してください。",
      invalidValue: "{{name}}: {{allowed}} のいずれかである必要があります",
      header: "セッション: {{id}}",
      line: "{{label}}: {{value}}（{{source}}）",
      sourceSession: "このセッション",
      sourceDefault: "デフォルト",
      globalOff: "通知を表示が全体でオフになっています。チャット行を表示するにはダッシュボードでオンにしてください。"
    }
  },
  fleet: {
    error: {
      since: "since: 2026-12-11T09:00:00Z のような ISO 8601 の時刻を指定してください",
      notFound: "前回の検索でそのデバイスは見つかりませんでした。もう一度検索してから試してください。",
      notPaired: "そのデバイスはこのデバイスとペアリングされていません。",
      unreachable: "{{name}} に接続できません: {{reason}}",
      peer: "{{name}} が要求を拒否しました: {{reason}}",
      protocol: "{{name}} はプロトコル {{protocol}}、このデバイスは {{expected}} を使っています。両方のデバイスで cache-notice を更新してください。",
      code: "code: もう一方のデバイスに表示された 6 桁のコードを入力してください",
      targets: "targets: デバイス ID を一度ずつ並べてください。このデバイスは self です",
      badAnswer: "{{name}} からこのバージョンでは解釈できない応答が返りました。",
      noStatus: "{{name}} の cache-notice はインストール状態を返さない古いバージョンです。そのデバイスの cache-notice を更新してください。",
      noSessions: "{{name}} の cache-notice はセッションを共有しない古いバージョンです。そのデバイスの cache-notice を更新してください。"
    },
    reason: {
      timeout: "時間内に応答がありません",
      noRoute: "既知のアドレスがありません",
      noSessions: "セッションを共有しない古いバージョンの cache-notice です"
    },
    source: {
      missing: "Tailscale がインストールされていません。",
      stopped: "Tailscale が動作していません ({{detail}})。",
      failed: "Tailscale の状態を読み取れませんでした: {{detail}}",
      mdnsFailed: "ローカルネットワークの検索に失敗しました: {{detail}}"
    },
    exposure: {
      lanFailed: "ローカルネットワークのポートを開けませんでした: {{reason}}",
      mdnsFailed: "ローカルネットワークにこのデバイスを通知できませんでした: {{reason}}",
      tailscaleFailed: "tailscale serve に失敗しました: {{reason}}"
    }
  },
  peer: {
    error: {
      identity: "ペアリング要求にはデバイス ID とデバイス名が必要です。",
      noCode: "そのデバイスに有効なペアリングコードがありません。そのデバイスで新しいコードを表示してください。",
      wrongCode: "ペアリングコードが違います。残りの試行回数: {{left}}。",
      locked: "間違いが多すぎたため、そのコードは使えなくなりました。そのデバイスで新しいコードを表示してください。",
      unauthorized: "そのデバイスはこのペアリングを認識していません。2 台をもう一度ペアリングしてください。"
    }
  },
  zgap: {
    error: {
      url: "{{key}}: https のアドレスを指定してください（http は 127.0.0.1 と localhost のみ）。ユーザー名、クエリ、フラグメントは使えません",
      connect: "{{url}} で ZGAP のサインインを開始できません: {{reason}}"
    },
    reason: {
      timeout: "ゲートウェイが {{seconds}} 秒以内に応答しませんでした",
      network: "ゲートウェイに接続できません（{{detail}}）",
      gateway: "ゲートウェイが HTTP {{status}}（{{error}}）を返しました",
      migrating: "ゲートウェイがリクエスト履歴を移行中です。しばらくしてからもう一度お試しください。",
      expired: "ZGAP のサインインが期限切れです。もう一度接続してください。",
      codeExpired: "サインインコードが承認される前に期限切れになりました。もう一度接続してください。",
      badAnswer: "ゲートウェイがこのバージョンでは解釈できない応答を返しました",
      internal: "ZGAP の接続情報を読み取れません。切断してからもう一度接続してください。"
    }
  }
};

// locales/ko.json
var ko_default = {
  language: {
    name: "한국어"
  },
  line: {
    advisor: "검토자",
    broke: "캐시 깨짐: {{cause}}",
    low: "적중 낮음: {{cause}}",
    responses_other: "응답 {{count}}"
  },
  cause: {
    expired: "만료 {{gap}} > {{lifetime}}",
    compaction: "대화 압축됨",
    system: "시스템 프롬프트 바뀜",
    tools: "도구 {{names}}",
    model: "모델 {{from}}→{{to}}",
    effort: "effort {{from}}→{{to}}",
    first: "이전 캐시 없음",
    unchanged: "요청 변화 없음",
    unknown: "원인 모름"
  },
  status: {
    kept: "캐시 유지",
    low: "적중 낮음",
    broke: "캐시 깨짐"
  },
  duration: {
    d: "{{value}}일",
    h: "{{value}}시간",
    m: "{{value}}분",
    s: "{{value}}초",
    pair: "{{first}} {{second}}"
  },
  push: {
    defaultTitle: "프롬프트 캐시 깨짐 · {project}",
    testProject: "테스트 푸시"
  },
  error: {
    notObject: "설정은 객체여야 합니다",
    unknownKeys: "알 수 없는 설정: {{keys}}",
    boolean: "{{key}}: true 또는 false여야 합니다",
    oneOf: "{{key}}: {{allowed}} 중 하나여야 합니다",
    integerRange: "{{key}}: {{min}}~{{max}} 사이의 정수여야 합니다",
    httpUrl: "{{key}}: http(s) 서버 주소여야 합니다",
    ntfyTopic: "{{key}}: 영문·숫자·-·_로 된 1~64자여야 합니다",
    ignoreModels: "{{key}}: 200자 이하 글을 50개까지 넣을 수 있습니다",
    causes: "{{key}}: {{allowed}} 중에서만 원인을 고르세요",
    ntfyToken: "ntfyToken: 공백 없는 200자 이하 토큰이어야 합니다",
    bodyTooLarge: "요청 본문이 너무 큽니다",
    bodyNotJson: "요청 본문이 JSON이 아닙니다",
    pushFailed: "ntfy 푸시 실패: {{reason}}",
    text: "{{key}}: 글이어야 합니다",
    required: "{{key}}: 비워 둘 수 없습니다",
    textLength: "{{key}}: {{max}}자 이하로 입력하세요",
    unknownPlaceholder: "{{key}}: 알 수 없는 자리 표시 {{name}}",
    chips: "{{key}}: {{allowed}} 중 하나 이상을 한 번씩만 고르세요",
    unknownChip: "{{key}}: 알 수 없는 항목 {{name}}",
    tags: "{{key}}: 공백과 쉼표 없이 64자 이하 태그를 10개까지 넣을 수 있습니다",
    group: "{{key}}: 객체여야 합니다",
    ntfyTopicRequired: "푸시 알림을 켜기 전에 ntfy 토픽을 정하세요",
    sessionId: "sessionId: 영문·숫자·.·-·_로 된 1~128자여야 합니다"
  },
  dash: {
    title: "cache-notice 대시보드",
    boot: {
      loading: "대시보드를 불러오는 중…",
      failed: "대시보드를 불러오지 못했어요: {{error}}"
    },
    common: {
      retry: "다시 시도",
      cancel: "취소",
      close: "닫기",
      dismiss: "닫기",
      on: "켬",
      off: "끔",
      none: "없음",
      yes: "예",
      no: "아니요",
      undo: "실행 취소"
    },
    nav: {
      label: "주 메뉴",
      open: "메뉴 열기",
      settings: "설정",
      sessions: "세션",
      push: "푸시 알림",
      report: "리포트",
      devices: "기기"
    },
    tab: {
      settings: "설정",
      sessions: "세션",
      push: "푸시",
      report: "리포트",
      devices: "기기"
    },
    device: {
      thisDevice: "이 기기",
      thisNamed: "이 기기 ({{name}})",
      unreachableNamed: "{{name}} (연결 안 됨)",
      unknown: "알 수 없는 기기",
      loadingSettings: "설정을 불러오는 중…",
      loadFailed: "{{name}}의 설정을 불러오지 못했어요: {{error}}"
    },
    scope: {
      label: "설정을 적용할 기기",
      all: "모든 기기 ({{count}}대)",
      loadFailed: "여기서 바꾼 설정은 {{name}}에 적용되지 않아요. 설정을 불러오지 못했어요: {{error}}",
      previewUses: "미리보기는 {{name}}의 설정을 써요."
    },
    field: {
      integer: "{{min}}~{{max}} 사이의 정수를 입력하세요.",
      lines: "한 줄에 {{length}}자 이하로, {{lines}}줄까지 쓸 수 있어요.",
      url: "https://로 시작하는 웹 주소를 입력하세요."
    },
    settings: {
      title: "설정",
      search: "설정 검색",
      searchPlaceholder: "설정 검색",
      categories: "설정 분류",
      allCategories: "전체 설정",
      results_other: "설정 {{count}}개를 찾았어요",
      noResults: "“{{query}}”에 맞는 설정이 없어요.",
      category: {
        notices: "채팅 알림",
        appearance: "화면",
        rule: "깨짐 판정 기준",
        dashboard: "대시보드와 기록",
        gateway: "ZGAP 게이트웨이"
      },
      changedCount_other: "{{count}}개 변경됨",
      showChanged: "바꾼 설정 보기",
      changedTitle: "바꾼 설정",
      changedEmpty: "모든 설정이 기본값이에요. 설정을 바꾸면 여기에 나타나요.",
      modified: "변경됨",
      mixed: "기기마다 다름",
      eachDevice: "기기별 값: {{list}}",
      named: "{{name}}: {{text}}",
      applyFrom: "모든 기기에 적용",
      appliedFrom: "모든 기기의 {{label}}을(를) {{name}}의 값으로 맞췄어요",
      saving: "저장하는 중…",
      saved: "저장됨",
      resetDone: "{{label}}을(를) 기본값으로 되돌렸어요",
      result: {
        rejected: "거부됨",
        unreachable: "연결 안 됨"
      },
      default: "기본값: {{value}}",
      reset: "{{label}}을(를) 기본값({{value}})으로 되돌리기",
      thisBrowser: "이 브라우저",
      unsupported: "{{name}}에는 아직 이 설정이 없어요. 바꾸려면 그 기기의 cache-notice를 업데이트하세요.",
      blocked: {
        enabled: "알림 표시를 켜야 바꿀 수 있어요.",
        responseLines: "응답마다 채팅 줄을 끔이 아닌 값으로 정해야 바꿀 수 있어요."
      },
      file: "설정 파일: {{path}}",
      preview: {
        title: "채팅 미리보기",
        note: "이 설정으로 보이는 예시 응답",
        empty: "채팅에 아무것도 나타나지 않아요."
      },
      field: {
        enabled: {
          label: "알림 표시",
          help: "채팅의 모든 캐시 알림을 켜거나 꺼요.",
          keywords: "켜기 끄기 사용 알림 채팅 enable"
        },
        responseLines: {
          label: "응답마다 채팅 줄",
          help: "어떤 응답에 채팅 줄을 붙일지 정해요.",
          keywords: "줄 모든 응답 깨짐 line",
          option: {
            breaks: "캐시가 깨졌을 때만",
            all: "모든 응답",
            off: "끔"
          }
        },
        notifyOnToolResponses: {
          label: "도구를 호출한 응답",
          help: "도구 실행이 끝난 뒤 줄을 보여 줘요.",
          keywords: "도구 훅 tool"
        },
        notifyOnFinalResponse: {
          label: "턴의 마지막 응답",
          help: "답변 직후 줄을 보여 줘요.",
          keywords: "마지막 답변 훅 stop"
        },
        turnSummary: {
          label: "턴 요약",
          help: "턴 전체를 요약한 📊 줄과, 도구 호출 뒤의 📈 줄이에요.",
          keywords: "요약 턴 합계 summary",
          option: {
            off: "끔",
            end: "턴이 끝날 때",
            every: "도구 호출 때마다도"
          }
        },
        theme: {
          label: "테마",
          help: "이 대시보드의 색이에요.",
          keywords: "다크 라이트 어두운 밝은 야간 모드 색 theme dark",
          option: {
            system: "시스템",
            light: "라이트",
            dark: "다크"
          }
        },
        language: {
          label: "언어",
          help: "대시보드, 채팅 줄, 푸시 알림의 언어예요.",
          keywords: "언어 번역 language"
        },
        format: {
          label: "줄 형식",
          help: "간단히는 상태, 적중률, 쓴 토큰, 원인만 보여 줘요.",
          keywords: "형식 간단 자세히 format",
          option: {
            detailed: "자세히",
            compact: "간단히"
          }
        },
        breakBelowPercent: {
          label: "재사용 기준",
          help: "재사용할 수 있던 캐시에서 이 비율보다 적게 다시 읽으면 깨짐으로 봐요.",
          keywords: "기준 비율 재사용 퍼센트 threshold"
        },
        minReusableTokens: {
          label: "최소 재사용 토큰",
          help: "재사용할 수 있는 캐시가 이보다 작으면 판정하지 않아요.",
          keywords: "최소 토큰 작은 프롬프트"
        },
        minRewrittenTokens: {
          label: "최소 다시 쓴 토큰",
          help: "응답이 캐시에 이보다 적게 쓰면 알리지 않아요.",
          keywords: "최소 쓴 토큰"
        },
        ignoreModels: {
          label: "무시할 모델",
          help: "한 줄에 하나씩 적어요. 모델 ID에 이 글자가 들어 있으면 알리지 않아요.",
          keywords: "무시 모델 제외 ignore",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "깨짐으로 보지 않을 원인",
          help: "체크한 원인으로 캐시가 깨진 응답은 🔴 대신 🟡로 보여 주고, 푸시하거나 기록하지 않아요.",
          keywords: "제외 무시 원인 압축 대화 압축 exclude ignore cause compaction"
        },
        history: {
          label: "기록 남기기",
          help: "리포트에 쓸 깨짐을 기록해요. 이 기기는 깨짐을 90일 동안 보관해요.",
          keywords: "기록 리포트 로그 history"
        },
        autoStart: {
          label: "대시보드 자동 시작",
          help: "Claude Code 세션을 시작할 때마다 대시보드 서버를 등록해요.",
          keywords: "서버 시작 실행 서비스 백그라운드"
        },
        zgapUrl: {
          label: "게이트웨이 주소",
          help: "깨짐 원인을 알려 주는 ZGAP 게이트웨이 주소예요. 바꾸면 그 기기의 ZGAP 연결이 끊겨요.",
          keywords: "zgap 게이트웨이 주소 url 프록시 계정 로그인"
        }
      }
    },
    push: {
      title: "푸시 알림",
      delivery: "보내기",
      message: "메시지",
      chipsHelp: "채팅 줄에서 보낼 부분을 고르고 순서를 정하세요.",
      placeholders: "자리표시자: 누르면 넣을 수 있어요",
      moveUp: "{{name}}을(를) 위로 옮기기",
      moveDown: "{{name}}을(를) 아래로 옮기기",
      field: {
        pushNotification: {
          label: "푸시 보내기",
          help: "ntfy 앱에서 {{url}}을(를) 구독하세요.",
          helpNoTopic: "🔴 깨짐을 ntfy로 휴대폰에 보내요. 먼저 토픽을 정하세요.",
          option: {
            off: "끔",
            final: "마지막 응답만",
            all: "모든 응답"
          }
        },
        ntfyServer: {
          label: "ntfy 서버",
          help: "직접 운영하는 서버가 있으면 주소를 입력하세요."
        },
        ntfyTopic: {
          label: "ntfy 토픽",
          help: "공개 서버에서는 토픽 이름을 아는 누구나 읽을 수 있어요.",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "본문",
          help: "채팅 줄의 부분을 고르거나 본문을 직접 써요.",
          option: {
            chips: "부분 고르기",
            template: "템플릿"
          }
        },
        body: {
          label: "본문 템플릿",
          help: "자리표시자로 메시지를 써요."
        },
        title: {
          label: "제목",
          help: "비워 두면 그 기기의 언어로 된 기본 제목을 써요."
        },
        tags: {
          label: "태그",
          help: "쉼표로 구분한 ntfy 태그예요. ntfy는 아는 태그를 이모지로 보여 줘요."
        },
        priority: {
          label: "우선순위",
          help: "휴대폰이 얼마나 강하게 알릴지 정해요."
        }
      },
      priority: {
        "1": "최저",
        "2": "낮음",
        "3": "보통",
        "4": "높음",
        "5": "긴급"
      },
      chip: {
        status: "상태",
        hit: "적중률",
        read: "읽은 토큰",
        write: "쓴 토큰",
        ttl: "캐시 수명",
        since: "이전 응답 후 시간",
        model: "모델",
        advisor: "검토자 호출",
        cause: "원인",
        project: "프로젝트",
        host: "기기"
      },
      placeholder: {
        status: "상태 이모지",
        statusText: "상태 글자",
        hit: "적중률",
        read: "캐시에서 읽은 토큰",
        write: "캐시에 쓴 토큰",
        ttl: "이 응답이 쓴 캐시의 수명",
        since: "이전 응답 후 시간",
        model: "모델",
        advisor: '응답이 검토자를 불렀으면 "검토자"',
        cause: "원인",
        project: "프로젝트 폴더 이름",
        host: "기기 이름",
        line: "채팅 줄 전체"
      },
      error: {
        required: "본문을 쓰거나 부분 고르기로 바꾸세요.",
        length: "{{max}}자 이하로 쓰세요.",
        placeholder: "{{name}}은(는) 자리표시자가 아니에요. 목록에서 고르세요.",
        server: "http:// 또는 https:// 주소를 입력하세요.",
        topic: "영문, 숫자, -, _로 1~64자를 쓰세요.",
        tags: "공백 없이 64자 이하인 태그를 10개까지 쓰세요."
      },
      token: {
        label: "ntfy 액세스 토큰",
        help: "로그인이 필요한 서버에 써요. 이 기기에만 저장되고 다시 보여 주지 않아요.",
        peer: "{{name}}의 대시보드에서 직접 정하세요. 토큰은 기기 사이를 오가지 않아요.",
        set: "설정됨",
        notSet: "설정 안 됨",
        save: "토큰 저장",
        clear: "지우기",
        saved: "토큰을 저장했어요",
        cleared: "토큰을 지웠어요"
      },
      preview: {
        title: "알림 미리보기",
        note: "{{language}}로 본 예시 깨짐",
        now: "지금",
        priority: "우선순위 {{level}} · {{name}}"
      },
      test: {
        button: "테스트 푸시 보내기",
        sent: "{{url}}(으)로 테스트 푸시를 보냈어요",
        peer: "테스트 푸시는 이 기기에서만 보낼 수 있어요. {{name}}의 대시보드에서 시험하세요.",
        noTopic: "먼저 ntfy 토픽을 설정하세요."
      }
    },
    report: {
      title: "리포트",
      window: "기간",
      windowOption: {
        "6h": "6시간",
        "24h": "24시간",
        "2d": "2일",
        "3d": "3일",
        "4d": "4일",
        "5d": "5일",
        "6d": "6일",
        "7d": "7일"
      },
      windowLong: {
        "6h": "최근 6시간",
        "24h": "최근 24시간",
        "2d": "최근 2일",
        "3d": "최근 3일",
        "4d": "최근 4일",
        "5d": "최근 5일",
        "6d": "최근 6일",
        "7d": "최근 7일"
      },
      refresh: "새로고침",
      loading: "리포트를 불러오는 중…",
      failed: "리포트를 불러오지 못했어요: {{error}}",
      responses_other: "응답",
      breaks_other: "깨짐",
      breakRate: "깨짐 비율",
      rateUnavailable: "이 기간의 응답 수와 깨짐 비율은 보여 줄 수 없어요. {{reasons}}",
      countedSince: "{{name}}의 응답 집계는 {{time}}부터만 있어요.",
      notCounted: "{{name}}에는 아직 집계된 응답이 없어요.",
      countsUnknown: "{{name}}의 버전은 집계를 언제 시작했는지 알려 주지 않아요.",
      unreachable: "{{name}}에 연결하지 못했어요: {{reason}}. 이 기기의 깨짐은 빠져 있어요.",
      partial: "깨짐 {{total}}개 중 {{shown}}개를 보여 줘요. 기록을 끈 기기는 깨짐을 보관하지 않아요.",
      empty: "{{window}} 동안 캐시가 깨지지 않았어요.",
      emptyRange: "이 범위에는 깨짐이 없어요.",
      tokensWritten: "{{value}} 토큰 씀",
      fromGateway: "게이트웨이",
      advisor: "검토자",
      gateway: {
        connected: "ZGAP: 연결됨 · 대화 기록과 게이트웨이로 원인 판단",
        off: "ZGAP: 꺼짐 · 대화 기록만으로 원인 판단",
        unreachable: "ZGAP: 연결 불가 · 대화 기록만으로 원인 판단 · {{reason}}",
        error: "ZGAP: 오류 · 대화 기록만으로 원인 판단 · {{reason}}",
        connect: "ZGAP 연결",
        settings: "ZGAP 설정 열기"
      },
      chart: {
        title: "시간별 깨짐",
        reset: "전체 보기",
        label_other: "{{from}}부터 {{to}}까지 깨짐 {{count}}개를 쓴 토큰으로 나타낸 산점도",
        barsLabel: "{{from}}부터 {{to}}까지 시간 칸마다 쓴 토큰을 원인별로 쌓은 막대 차트",
        bar_other: "{{time}}: 깨짐 {{count}}개, 토큰 {{written}}개 씀",
        barUnrecorded: "{{time}}: 모든 기기에서 기록되지는 않았어요",
        unit: "{{unit}} 토큰",
        tokens: "토큰",
        copy: "복사",
        copied: "복사됨",
        copyFailed: "복사 실패",
        credit: "cache-notice로 측정: {{url}}",
        helpMouse: "막대 하나는 그 시간 칸에 쓴 토큰을 원인별로 쌓은 것이고, 막대 아래 줄은 깨짐 수예요. 막대를 누르면 그 시간의 깨짐이 아래에 보이고, 차트를 가로로 끌면 확대돼요. 원인을 누르면 차트에서 숨기거나 다시 표시하고, 원인 표의 행을 누르면 그 원인만 보여요.",
        helpTouch: "막대 하나는 그 시간 칸에 쓴 토큰을 원인별로 쌓은 것이고, 막대 아래 줄은 깨짐 수예요. 막대를 탭하면 그 시간의 깨짐이 아래에 보이고, 옆으로 끌면 확대돼요. 원인을 탭하면 차트에서 숨기거나 다시 표시하고, 원인 표의 행을 탭하면 그 원인만 보여요.",
        legend: "차트에 표시할 원인",
        allHidden: "모든 원인을 숨겼어요. 아래에서 원인을 눌러 다시 표시하세요.",
        unrecorded: "모든 기기에서 기록되지는 않은 구간이에요"
      },
      markers: {
        title: "버전",
        item: "{{devices}}에서 {{time}}에 처음 보임"
      },
      causes: {
        title: "원인",
        cause: "원인",
        count: "깨짐",
        written: "쓴 토큰",
        fromGateway_other: "게이트웨이가 설명한 깨짐 {{count}}개"
      },
      devices: {
        title: "기기"
      },
      list: {
        title_other: "깨짐 {{count}}개",
        details: "자세히",
        toggle: "{{time}} 깨짐 자세히 보기",
        time: "시각",
        cause: "원인",
        written: "쓴 토큰",
        device: "기기",
        change: "바뀐 것",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "기기",
        pluginVersion: "cache-notice 버전",
        model: "모델",
        tokens: "토큰",
        tokensValue: "{{read}} 읽음 · {{write}} 씀",
        hit: "적중률",
        advisor: "검토자 호출",
        project: "프로젝트",
        cause: "원인",
        sourceLocal: "대화 기록 기준",
        sourceGateway: "게이트웨이 기준",
        localCause: "대화 기록의 원인",
        push: "푸시",
        responseId: "응답 ID",
        responseModel: "게이트웨이 모델",
        cacheTtl: "캐시 수명",
        client: "클라이언트",
        account: "계정",
        accountChanged: "계정 바뀜"
      },
      cause: {
        expired: {
          label: "만료",
          description: "캐시 수명보다 오래 지났어요."
        },
        compaction: {
          label: "압축",
          description: "대화가 압축됐어요."
        },
        tools: {
          label: "도구 바뀜",
          description: "Claude Code가 도구를 불러오거나 빼서 프롬프트가 다시 쓰였어요."
        },
        model: {
          label: "모델 바뀜",
          description: "이전 응답이 다른 모델을 썼어요."
        },
        effort: {
          label: "effort 바뀜",
          description: "두 응답의 effort 수준이 달랐어요."
        },
        account: {
          label: "계정 바뀜",
          description: "게이트웨이가 요청을 다른 upstream 계정으로 보냈어요."
        },
        system: {
          label: "시스템 프롬프트 바뀜",
          description: "시스템 프롬프트가 이전 요청과 달랐어요."
        },
        edited: {
          label: "대화 편집됨",
          description: "앞선 메시지가 이전 요청과 달랐어요."
        },
        first: {
          label: "이전 캐시 없음",
          description: "프롬프트를 캐시한 이전 응답이 없었어요."
        },
        unchanged: {
          label: "요청 변화 없음",
          description: "Claude Code가 이전과 같은 도구, 시스템 프롬프트, 설정, 이전 메시지를 보냈는데도 캐시가 없었어요. 게이트웨이가 계정을 바꾼 경우처럼 Claude Code 밖에서 캐시가 사라졌어요."
        },
        unknown: {
          label: "원인 불명",
          description: "대화 기록에서 깨진 이유를 찾지 못했어요."
        }
      }
    },
    devices: {
      title: "기기",
      pairing: {
        title: "이 기기와 페어링",
        help: "다른 기기에서 이 기기를 관리하려면, 여기서 코드를 띄우고 다른 기기의 기기 화면에 입력하세요.",
        hidden: "다른 기기가 아직 이 기기에 연결할 수 없어요. Tailnet이나 LAN을 켜세요.",
        show: "페어링 코드 보기",
        showNew: "새 코드 보기",
        codeLabel: "페어링 코드 {{code}}",
        expiresIn: "{{time}} 후 만료",
        expired: "코드가 만료됐어요."
      },
      exposure: {
        title: "다른 기기가 이 기기를 찾게 하기",
        on: "켜짐",
        applying: "적용하는 중…",
        active: "다른 기기가 이 기기에 연결할 수 있어요.",
        activeAt: "연결 주소: {{url}}",
        tailnet: {
          label: "Tailnet",
          help: "tailnet 안의 기기가 tailscale serve를 거쳐 HTTPS로 이 기기에 연결해요."
        },
        lan: {
          label: "LAN",
          help: "로컬 네트워크에 47831 포트를 열고 mDNS로 이 기기를 알려요.",
          warning: "LAN 통신은 암호화되지 않아요. 같은 네트워크의 누구나 기기끼리 주고받는 내용을 볼 수 있어요. Tailnet을 권장해요."
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "로컬 네트워크",
        available: "사용 가능",
        discoveredAt: "마지막 검색: {{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "주소 없음"
      },
      list: {
        title: "기기 목록",
        discover: "검색",
        discovering: "기기를 찾는 중…",
        failed: "기기 목록을 불러오지 못했어요: {{error}}",
        empty: "다른 기기를 찾지 못했어요. 다른 기기에서 Tailnet이나 LAN을 켠 뒤 다시 검색하세요.",
        name: "기기",
        route: "주소",
        version: "버전",
        status: "상태",
        lastSeen: "마지막 확인",
        actions: "작업",
        thisDevice: "이 기기",
        paired: "페어링됨",
        running: "실행 중",
        reachable: "연결됨",
        unreachable: "연결 안 됨",
        never: "없음",
        pair: "페어링",
        unpair: "페어링 해제"
      },
      pair: {
        title: "{{name}}와(과) 페어링",
        help: "{{name}}에 보이는 6자리 코드를 입력하세요. 그 기기의 기기 화면에서 코드를 띄우거나, 그 기기에서 /cache-notice:pair를 실행하세요.",
        codeLabel: "페어링 코드",
        codeFormat: "코드 6자리를 입력하세요.",
        submit: "페어링",
        done: "{{name}}와(과) 페어링했어요"
      },
      unpair: {
        title: "{{name}}의 페어링을 해제할까요?",
        body: "두 기기 모두 페어링을 잊어요. {{name}}을(를) 다시 관리하려면 새 코드가 필요해요.",
        confirm: "네, 해제할게요",
        done: "{{name}}의 페어링을 해제했어요",
        doneLocal: "이 기기에서 {{name}}의 페어링을 해제했어요. 그 기기에 연결하지 못해서({{reason}}) 그쪽에는 아직 이 기기가 남아 있어요."
      }
    },
    status: {
      title: "설치 상태",
      plugin: "플러그인 {{version}}",
      t3Missing: "T3 Code 설정을 찾지 못했어요.",
      failed: "설치 상태를 읽지 못했어요: {{error}}"
    },
    zgap: {
      title: "ZGAP 연결",
      gateway: "게이트웨이",
      loading: "ZGAP 연결을 확인하는 중…",
      readFailed: "ZGAP 연결을 확인하지 못했어요: {{error}}",
      pollFailed: "로그인 상태를 확인하지 못해 다시 시도하고 있어요. ({{error}})",
      help: "ZGAP을 연결하면 계정 변경처럼 게이트웨이만 아는 원인을 깨짐 기록에서 볼 수 있어요. 대시보드는 메시지 ID와 시각만 보내고, 대화 내용은 보내지 않아요.",
      connect: "ZGAP 연결",
      connectAgain: "다시 연결",
      pendingHelp: "로그인 페이지를 열고 Claude Code 요청에 쓰는 계정으로 승인하세요. 페이지에도 같은 코드가 보여요.",
      codeLabel: "로그인 코드 {{code}}",
      expiresIn: "{{time}} 후 만료",
      open: "로그인 페이지 열기",
      waiting: "승인을 기다리는 중",
      connectedHelp: "이 기기는 로그인되어 있어요. 깨짐 기록에 게이트웨이가 알려 준 원인이 더해져요.",
      disconnect: "연결 끊기",
      disconnectedToast: "ZGAP 연결을 끊었어요",
      connectedToast: "ZGAP을 연결했어요",
      expired: "ZGAP 로그인이 만료됐어요. 게이트웨이가 알려 주는 원인을 보려면 다시 연결하세요.",
      peer: "ZGAP은 기기마다 자기 대시보드에서 연결해요. 그 기기의 대시보드를 열어 연결하세요.",
      state: {
        off: "연결 안 됨",
        pending: "승인 대기",
        connected: "연결됨",
        expired: "만료됨"
      }
    },
    sessions: {
      title: "세션",
      help: "기기들의 Claude Code 세션마다 채팅 줄 표시를 따로 정해요. 기록, 집계, 푸시 알림에는 영향을 주지 않아요. 세션 안에서 /cache-notice:session으로도 바꿀 수 있어요.",
      refresh: "새로고침",
      loading: "세션을 불러오는 중…",
      failed: "세션 목록을 불러오지 못했어요: {{error}}",
      empty: "아직 최근 세션을 찾지 못했어요. Claude Code 세션을 시작하거나 이어 가거나, 세션 안에서 /cache-notice:session을 실행하세요.",
      unknownProject: "알 수 없는 프로젝트",
      defaultValue: "기본값 ({{value}})",
      resetRow: "{{name}}의 세션 설정 되돌리기",
      resetDone: "{{name}}이(가) 이제 기본 채팅 알림 설정을 따라요",
      globalOff: "알림 표시가 전역으로 꺼져 있어서, 다시 켜기 전까지는 어느 세션에도 채팅 줄이 나타나지 않아요.",
      globalOffSome: "{{devices}}에서 알림 표시가 꺼져 있어서, 다시 켜기 전까지는 해당 기기의 세션에 채팅 줄이 나타나지 않아요.",
      unreachable: "{{name}}에 연결하지 못했어요: {{reason}}. 이 기기의 세션은 빠져 있어요.",
      openNotices: "채팅 알림 열기"
    }
  },
  cli: {
    usage: "사용법: /cache-notice:dashboard [stop | status | url], /cache-notice:pair, /cache-notice:t3 install | uninstall | status 또는 /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "대시보드 서버는 macOS, Linux, Windows에서만 실행됩니다. 채팅 알림은 이 시스템에서도 동작합니다.",
    on: "켜짐",
    off: "꺼짐",
    dashboard: {
      url: "대시보드: {{url}}",
      notAnswering: "대시보드 서버가 {{seconds}}초 안에 응답하지 않았습니다. {{log}}를 확인하세요.",
      openFailed: "브라우저를 열지 못했습니다. 위 주소를 직접 여세요.",
      stopped: "대시보드 서버를 멈췄습니다. 다음 Claude Code 세션이 시작될 때 다시 켜집니다.",
      stoppedManual: "대시보드 서버를 멈췄습니다. 자동 시작이 꺼져 있으므로 계속 멈춰 있습니다.",
      noAddress: "대시보드 주소가 아직 없습니다. /cache-notice:dashboard로 서버를 시작하세요."
    },
    status: {
      autoStart: "자동 시작: {{value}}",
      service: "서비스: {{value}}",
      server: "서버: {{value}}",
      address: "주소: {{url}}",
      registered: "등록됨",
      notRegistered: "등록되지 않음",
      running: "실행 중(버전 {{version}}, 프로세스 {{pid}})",
      runningOld: "이전 플러그인 버전으로 실행 중(프로세스 {{pid}}). 다음 세션에서 다시 시작합니다",
      stopped: "실행 중이 아님"
    },
    t3: {
      notFound: "T3 Code 설정을 {{path}}에서 찾지 못했습니다.",
      installed: "이제 T3 Code가 다음 인스턴스에서 Claude를 {{wrapper}}로 실행합니다: {{instances}}.",
      installedProgram: "이제 T3 Code가 {{instance}} 인스턴스에서 Claude를 {{wrapper}}로 실행합니다. wrapper는 기존 프로그램을 그대로 실행합니다: {{program}}.",
      unchanged: "wrapper를 쓸 수 있는 T3 Code의 Claude 인스턴스는 모두 이미 wrapper를 씁니다.",
      custom: "wrapper가 실행할 수 없는 프로그램을 쓰고 있어 바꾸지 않았습니다: {{instances}}.",
      uninstalled: "다음 인스턴스의 Claude 실행 파일 경로를 되돌렸습니다: {{instances}}.",
      nothing: "wrapper를 쓰는 T3 Code의 Claude 인스턴스가 없습니다.",
      wrapper: "wrapper {{path}}: {{state}}",
      present: "설치됨",
      absent: "설치되지 않음",
      instance: "T3 “{{name}}”",
      instanceOff: "T3 “{{name}}” (꺼짐)",
      restarts: 'T3 Code가 이 인스턴스들의 Claude 세션을 지금 다시 시작합니다. 진행 중이던 턴은 "The provider event stream closed unexpectedly" 오류로 끝나므로, 그 스레드에 메시지를 보내 이어 가세요.'
    },
    pair: {
      code: "{{name}}의 페어링 코드: {{code}}",
      expires_other: "{{count}}분 안에 다른 기기의 기기 화면에 입력하세요. 코드는 한 번만 쓸 수 있습니다.",
      hidden: "다른 기기가 아직 이 기기에 접속할 수 없습니다. 대시보드의 기기 화면에서 Tailnet이나 LAN을 켜세요."
    },
    session: {
      usage: "사용법: /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "현재 세션 ID를 찾지 못했습니다. Claude Code 세션 안에서 /cache-notice:session을 실행하세요.",
      unknownOption: "알 수 없는 옵션: {{name}}. lines, tools, final 또는 reset을 쓰세요.",
      invalidValue: "{{name}}: {{allowed}} 중 하나여야 합니다",
      header: "세션: {{id}}",
      line: "{{label}}: {{value}} ({{source}})",
      sourceSession: "이 세션",
      sourceDefault: "기본 설정",
      globalOff: "알림 표시가 전역으로 꺼져 있습니다. 채팅 줄을 보려면 대시보드에서 켜세요."
    }
  },
  fleet: {
    error: {
      since: "since: 2026-12-11T09:00:00Z 같은 ISO 8601 시각을 쓰세요",
      notFound: "마지막 검색에서 그 기기를 찾지 못했습니다. 다시 검색한 뒤 시도하세요.",
      notPaired: "그 기기는 이 기기와 페어링되어 있지 않습니다.",
      unreachable: "{{name}}에 접속할 수 없습니다: {{reason}}",
      peer: "{{name}}이(가) 요청을 거부했습니다: {{reason}}",
      protocol: "{{name}}은(는) 프로토콜 {{protocol}}, 이 기기는 {{expected}}을(를) 씁니다. 두 기기의 cache-notice를 모두 업데이트하세요.",
      code: "code: 다른 기기에 표시된 6자리 코드를 입력하세요",
      targets: "targets: 기기 ID를 한 번씩 나열하세요. 이 기기는 self입니다",
      badAnswer: "{{name}}이(가) 이 버전이 이해하지 못하는 응답을 보냈습니다.",
      noStatus: "{{name}}의 cache-notice는 설치 상태를 알려 주지 않는 이전 버전입니다. 그 기기의 cache-notice를 업데이트하세요.",
      noSessions: "{{name}}의 cache-notice는 세션을 공유하지 않는 이전 버전입니다. 그 기기의 cache-notice를 업데이트하세요."
    },
    reason: {
      timeout: "제때 응답이 없음",
      noRoute: "알려진 주소가 없음",
      noSessions: "세션을 공유하지 않는 이전 버전입니다"
    },
    source: {
      missing: "Tailscale이 설치되어 있지 않습니다.",
      stopped: "Tailscale이 실행 중이 아닙니다 ({{detail}}).",
      failed: "Tailscale 상태를 읽지 못했습니다: {{detail}}",
      mdnsFailed: "로컬 네트워크 검색에 실패했습니다: {{detail}}"
    },
    exposure: {
      lanFailed: "로컬 네트워크 포트를 열지 못했습니다: {{reason}}",
      mdnsFailed: "로컬 네트워크에 이 기기를 알리지 못했습니다: {{reason}}",
      tailscaleFailed: "tailscale serve 실패: {{reason}}"
    }
  },
  peer: {
    error: {
      identity: "페어링 요청에는 기기 ID와 기기 이름이 필요합니다.",
      noCode: "그 기기에 유효한 페어링 코드가 없습니다. 그 기기에서 새 코드를 띄우세요.",
      wrongCode: "페어링 코드가 틀렸습니다. 남은 시도: {{left}}.",
      locked: "틀린 코드가 너무 많아 그 코드는 더 이상 쓸 수 없습니다. 그 기기에서 새 코드를 띄우세요.",
      unauthorized: "그 기기가 이 페어링을 모릅니다. 두 기기를 다시 페어링하세요."
    }
  },
  zgap: {
    error: {
      url: "{{key}}: https 주소여야 합니다(http는 127.0.0.1과 localhost만). 사용자 이름, 쿼리, 프래그먼트는 넣을 수 없습니다",
      connect: "{{url}}에서 ZGAP 로그인을 시작할 수 없습니다: {{reason}}"
    },
    reason: {
      timeout: "게이트웨이가 {{seconds}}초 안에 응답하지 않았습니다",
      network: "게이트웨이에 접속할 수 없습니다({{detail}})",
      gateway: "게이트웨이가 HTTP {{status}}({{error}})로 응답했습니다",
      migrating: "게이트웨이가 요청 기록을 옮기는 중입니다. 나중에 다시 시도하세요.",
      expired: "ZGAP 로그인이 만료됐습니다. 다시 연결하세요.",
      codeExpired: "로그인 코드가 승인되기 전에 만료됐습니다. 다시 연결하세요.",
      badAnswer: "게이트웨이가 이 버전이 이해하지 못하는 응답을 보냈습니다",
      internal: "ZGAP 연결 정보를 읽을 수 없습니다. 연결을 끊고 다시 연결하세요."
    }
  }
};

// locales/zh-CN.json
var zh_CN_default = {
  language: {
    name: "简体中文"
  },
  line: {
    advisor: "顾问",
    broke: "缓存失效：{{cause}}",
    low: "命中率低：{{cause}}",
    responses_other: "{{count}} 次响应"
  },
  cause: {
    expired: "已过期 {{gap}} > {{lifetime}}",
    compaction: "对话已压缩",
    system: "系统提示已变化",
    tools: "工具 {{names}}",
    model: "模型 {{from}}→{{to}}",
    effort: "effort {{from}}→{{to}}",
    first: "此前没有缓存",
    unchanged: "请求未变",
    unknown: "原因不明"
  },
  status: {
    kept: "缓存保持",
    low: "命中率低",
    broke: "缓存失效"
  },
  duration: {
    d: "{{value}}天",
    h: "{{value}}小时",
    m: "{{value}}分钟",
    s: "{{value}}秒",
    pair: "{{first}}{{second}}"
  },
  push: {
    defaultTitle: "提示缓存失效 · {project}",
    testProject: "测试推送"
  },
  error: {
    notObject: "设置必须是一个对象",
    unknownKeys: "未知设置：{{keys}}",
    boolean: "{{key}}：必须是 true 或 false",
    oneOf: "{{key}}：必须是 {{allowed}} 之一",
    integerRange: "{{key}}：必须是 {{min}} 到 {{max}} 之间的整数",
    httpUrl: "{{key}}：必须是 http(s) 服务器地址",
    ntfyTopic: "{{key}}：只能使用 1 到 64 个字母、数字、- 或 _",
    ignoreModels: "{{key}}：最多 50 项，每项不超过 200 个字符",
    causes: "{{key}}：只能选择 {{allowed}} 中的原因",
    ntfyToken: "ntfyToken：必须是不含空格、不超过 200 个字符的令牌",
    bodyTooLarge: "请求正文过大",
    bodyNotJson: "请求正文不是 JSON",
    pushFailed: "ntfy 推送失败：{{reason}}",
    text: "{{key}}：必须是文本",
    required: "{{key}}：不能为空",
    textLength: "{{key}}：最多 {{max}} 个字符",
    unknownPlaceholder: "{{key}}：未知占位符 {{name}}",
    chips: "{{key}}：从 {{allowed}} 中选择一项或多项，每项最多一次",
    unknownChip: "{{key}}：未知项目 {{name}}",
    tags: "{{key}}：最多 10 个标签，每个不超过 64 个字符，不能含空格或逗号",
    group: "{{key}}：必须是一个对象",
    ntfyTopicRequired: "开启推送通知前，请先设置 ntfy 主题",
    sessionId: "sessionId：必须为 1 到 128 个字母、数字、.、- 或 _"
  },
  dash: {
    title: "cache-notice 仪表板",
    boot: {
      loading: "正在加载仪表板…",
      failed: "无法加载仪表板：{{error}}"
    },
    common: {
      retry: "重试",
      cancel: "取消",
      close: "关闭",
      dismiss: "关闭",
      on: "开启",
      off: "关闭",
      none: "无",
      yes: "是",
      no: "否",
      undo: "撤销"
    },
    nav: {
      label: "主菜单",
      open: "打开菜单",
      settings: "设置",
      sessions: "会话",
      push: "推送通知",
      report: "报告",
      devices: "设备"
    },
    tab: {
      settings: "设置",
      sessions: "会话",
      push: "推送",
      report: "报告",
      devices: "设备"
    },
    device: {
      thisDevice: "本设备",
      thisNamed: "本设备（{{name}}）",
      unreachableNamed: "{{name}}（无法连接）",
      unknown: "未知设备",
      loadingSettings: "正在加载设置…",
      loadFailed: "无法加载 {{name}} 的设置：{{error}}"
    },
    scope: {
      label: "设置应用到",
      all: "所有设备（{{count}} 台）",
      loadFailed: "此处的更改不会应用到 {{name}}。无法加载它的设置：{{error}}",
      previewUses: "预览使用 {{name}} 的设置。"
    },
    field: {
      integer: "请输入 {{min}} 到 {{max}} 之间的整数。",
      lines: "最多 {{lines}} 行，每行不超过 {{length}} 个字符。",
      url: "请输入以 https:// 开头的网址。"
    },
    settings: {
      title: "设置",
      search: "搜索设置",
      searchPlaceholder: "搜索设置",
      categories: "设置分类",
      allCategories: "全部设置",
      results_other: "找到 {{count}} 项设置",
      noResults: "没有与“{{query}}”匹配的设置。",
      category: {
        notices: "聊天提醒",
        appearance: "外观",
        rule: "失效判定规则",
        dashboard: "仪表板和记录",
        gateway: "ZGAP 网关"
      },
      changedCount_other: "已更改 {{count}} 项",
      showChanged: "显示已更改的设置",
      changedTitle: "已更改的设置",
      changedEmpty: "所有设置都是默认值。你更改的设置会显示在这里。",
      modified: "已更改",
      mixed: "不一致",
      eachDevice: "各设备：{{list}}",
      named: "{{name}}：{{text}}",
      applyFrom: "应用到所有设备",
      appliedFrom: "已将所有设备的“{{label}}”设为 {{name}} 的值",
      saving: "正在保存…",
      saved: "已保存",
      resetDone: "已将“{{label}}”恢复为默认值",
      result: {
        rejected: "被拒绝",
        unreachable: "无法连接"
      },
      default: "默认值：{{value}}",
      reset: "将“{{label}}”恢复为默认值（{{value}}）",
      thisBrowser: "此浏览器",
      unsupported: "{{name}} 还没有这项设置。请在该设备上更新 cache-notice 后再更改。",
      blocked: {
        enabled: "开启“显示提醒”后才能更改。",
        responseLines: "把“每次响应的聊天行”设为“关闭”以外的选项后才能更改。"
      },
      file: "设置文件：{{path}}",
      preview: {
        title: "聊天预览",
        note: "使用这些设置时的示例响应",
        empty: "聊天中不会显示任何内容。"
      },
      field: {
        enabled: {
          label: "显示提醒",
          help: "开启或关闭聊天中的所有缓存提醒。",
          keywords: "开启 关闭 启用 禁用 提醒 聊天 enable disable on off chat"
        },
        responseLines: {
          label: "每次响应的聊天行",
          help: "选择哪些响应在聊天中显示一行。",
          keywords: "行 每次 失效 全部 line every break all",
          option: {
            breaks: "仅在缓存失效时",
            all: "所有响应",
            off: "关闭"
          }
        },
        notifyOnToolResponses: {
          label: "调用工具的响应",
          help: "在工具执行完成后显示这一行。",
          keywords: "工具 钩子 tool posttoolbatch hook"
        },
        notifyOnFinalResponse: {
          label: "本轮的最后一次响应",
          help: "紧跟在回答之后显示这一行。",
          keywords: "最后 回答 钩子 final stop hook answer"
        },
        turnSummary: {
          label: "本轮摘要",
          help: "汇总整轮的 📊 行，以及工具调用后的 📈 行。",
          keywords: "摘要 本轮 合计 summary turn total",
          option: {
            off: "关闭",
            end: "本轮结束时",
            every: "每次工具调用后也显示"
          }
        },
        theme: {
          label: "主题",
          help: "此仪表板的配色。",
          keywords: "深色 浅色 夜间 模式 颜色 dark light night mode color",
          option: {
            system: "跟随系统",
            light: "浅色",
            dark: "深色"
          }
        },
        language: {
          label: "语言",
          help: "仪表板、聊天行和推送通知使用的语言。",
          keywords: "语言 翻译 language locale translation"
        },
        format: {
          label: "行格式",
          help: "简洁只显示状态、命中率、写入的 token 和原因。",
          keywords: "格式 简洁 详细 format compact detailed short",
          option: {
            detailed: "详细",
            compact: "简洁"
          }
        },
        breakBelowPercent: {
          label: "复用率阈值",
          help: "如果响应重新读取的缓存少于可复用缓存的这个比例，就视为缓存失效。",
          keywords: "阈值 百分比 复用 规则 threshold percent reuse rule"
        },
        minReusableTokens: {
          label: "最小可复用 token 数",
          help: "可复用缓存小于此值时不做判定。",
          keywords: "最小 token 提示 minimum tokens small prompt"
        },
        minRewrittenTokens: {
          label: "最小重写 token 数",
          help: "响应写入缓存的量少于此值时不提醒。",
          keywords: "最小 写入 token minimum written tokens"
        },
        ignoreModels: {
          label: "忽略的模型",
          help: "每行一个。模型 ID 包含这段文字时不提醒。",
          keywords: "忽略 模型 排除 跳过 ignore model skip exclude",
          placeholder: "haiku"
        },
        excludeCauses: {
          label: "不算作失效的原因",
          help: "因勾选的原因导致缓存失效的响应显示为 🟡 而不是 🔴，不推送，也不记录。",
          keywords: "排除 忽略 原因 压缩 对话压缩 exclude ignore cause compaction"
        },
        history: {
          label: "保留记录",
          help: "记录缓存失效，供报告使用。本设备保留 90 天内的失效。",
          keywords: "记录 报告 日志 history record report log"
        },
        autoStart: {
          label: "自动启动仪表板",
          help: "每次 Claude Code 会话开始时注册仪表板服务器。",
          keywords: "服务器 启动 服务 后台 server start launch service background"
        },
        zgapUrl: {
          label: "网关地址",
          help: "用于说明失效原因的 ZGAP 网关地址。更改后，该设备会断开 ZGAP 连接。",
          keywords: "zgap 网关 地址 url 代理 账号 登录"
        }
      }
    },
    push: {
      title: "推送通知",
      delivery: "发送",
      message: "消息",
      chipsHelp: "勾选聊天行中要发送的部分，并调整顺序。",
      placeholders: "占位符：点击即可插入",
      moveUp: "上移“{{name}}”",
      moveDown: "下移“{{name}}”",
      field: {
        pushNotification: {
          label: "发送推送",
          help: "请在 ntfy 应用中订阅 {{url}}。",
          helpNoTopic: "通过 ntfy 把 🔴 缓存失效推送到手机。请先设置主题。",
          option: {
            off: "关闭",
            final: "仅最后一次响应",
            all: "所有响应"
          }
        },
        ntfyServer: {
          label: "ntfy 服务器",
          help: "如果你自己运行服务器，请填写它的地址。"
        },
        ntfyTopic: {
          label: "ntfy 主题",
          help: "在公共服务器上，任何知道主题名称的人都能读取。",
          placeholder: "my-cache-alerts"
        },
        mode: {
          label: "正文",
          help: "选择聊天行中的部分，或自己编写正文。",
          option: {
            chips: "选择部分",
            template: "模板"
          }
        },
        body: {
          label: "正文模板",
          help: "用占位符编写消息。"
        },
        title: {
          label: "标题",
          help: "留空时使用该设备语言的默认标题。"
        },
        tags: {
          label: "标签",
          help: "ntfy 标签，用逗号分隔。ntfy 会把已知标签显示为表情符号。"
        },
        priority: {
          label: "优先级",
          help: "手机提醒你的强度。"
        }
      },
      priority: {
        "1": "最低",
        "2": "低",
        "3": "默认",
        "4": "高",
        "5": "紧急"
      },
      chip: {
        status: "状态",
        hit: "命中率",
        read: "读取的 token",
        write: "写入的 token",
        ttl: "缓存有效期",
        since: "距上次的时间",
        model: "模型",
        advisor: "顾问调用",
        cause: "原因",
        project: "项目",
        host: "设备"
      },
      placeholder: {
        status: "状态表情",
        statusText: "状态文字",
        hit: "命中率",
        read: "从缓存读取的 token",
        write: "写入缓存的 token",
        ttl: "本次响应写入的缓存有效期",
        since: "距上一次响应的时间",
        model: "模型",
        advisor: "响应调用了顾问时为“顾问”",
        cause: "原因",
        project: "项目文件夹名称",
        host: "设备名称",
        line: "完整的聊天行"
      },
      error: {
        required: "请编写正文，或切换到“选择部分”。",
        length: "最多 {{max}} 个字符。",
        placeholder: "{{name}} 不是占位符。请从列表中选择。",
        server: "请输入 http:// 或 https:// 地址。",
        topic: "只能使用 1 到 64 个字母、数字、- 或 _。",
        tags: "最多 10 个标签，每个不超过 64 个字符，不能含空格。"
      },
      token: {
        label: "ntfy 访问令牌",
        help: "用于需要登录的服务器。它只保存在本设备上，之后不会再显示。",
        peer: "请在 {{name}} 自己的仪表板上设置令牌。令牌不会在设备之间传输。",
        set: "已设置",
        notSet: "未设置",
        save: "保存令牌",
        clear: "清除",
        saved: "令牌已保存",
        cleared: "令牌已清除"
      },
      preview: {
        title: "通知预览",
        note: "{{language}}的缓存失效示例",
        now: "现在",
        priority: "优先级 {{level}} · {{name}}"
      },
      test: {
        button: "发送测试推送",
        sent: "已向 {{url}} 发送测试推送",
        peer: "测试推送只能从本设备发送。要在 {{name}} 上测试，请打开它的仪表板。",
        noTopic: "请先设置 ntfy 主题。"
      }
    },
    report: {
      title: "报告",
      window: "时间范围",
      windowOption: {
        "6h": "6 小时",
        "24h": "24 小时",
        "2d": "2 天",
        "3d": "3 天",
        "4d": "4 天",
        "5d": "5 天",
        "6d": "6 天",
        "7d": "7 天"
      },
      windowLong: {
        "6h": "最近 6 小时",
        "24h": "最近 24 小时",
        "2d": "最近 2 天",
        "3d": "最近 3 天",
        "4d": "最近 4 天",
        "5d": "最近 5 天",
        "6d": "最近 6 天",
        "7d": "最近 7 天"
      },
      refresh: "刷新",
      loading: "正在加载报告…",
      failed: "无法加载报告：{{error}}",
      responses_other: "次响应",
      breaks_other: "次失效",
      breakRate: "失效率",
      rateUnavailable: "无法显示此时间段的响应数和失效率。{{reasons}}",
      countedSince: "{{name}} 只统计了 {{time}} 之后的响应。",
      notCounted: "{{name}} 还没有统计任何响应。",
      countsUnknown: "{{name}} 运行的旧版本不报告开始统计的时间。",
      unreachable: "无法连接 {{name}}：{{reason}}。缺少该设备的失效记录。",
      partial: "列表显示 {{total}} 次失效中的 {{shown}} 次。关闭记录的设备不保留任何失效。",
      empty: "{{window}}内没有缓存失效。",
      emptyRange: "此范围内没有失效。",
      tokensWritten: "写入 {{value}} token",
      fromGateway: "网关",
      advisor: "顾问",
      gateway: {
        connected: "ZGAP：已连接 · 原因来自对话记录和网关",
        off: "ZGAP：关闭 · 原因只来自对话记录",
        unreachable: "ZGAP：无法连接 · 原因只来自对话记录 · {{reason}}",
        error: "ZGAP：出错 · 原因只来自对话记录 · {{reason}}",
        connect: "连接 ZGAP",
        settings: "打开 ZGAP 设置"
      },
      chart: {
        title: "失效随时间分布",
        reset: "显示全部",
        label_other: "{{from}} 至 {{to}} 的 {{count}} 次失效散点图，按写入的 token 数绘制",
        barsLabel: "{{from}} 至 {{to}} 每个时段写入的 token 柱状图，按原因堆叠",
        bar_other: "{{time}}：{{count}} 次失效，写入 {{written}} token",
        barUnrecorded: "{{time}}：并非所有设备都有记录",
        unit: "token（{{unit}}）",
        tokens: "token",
        copy: "复制",
        copied: "已复制",
        copyFailed: "复制失败",
        credit: "由 cache-notice 统计：{{url}}",
        helpMouse: "每根柱子是该时段按原因堆叠的写入 token，柱子下方一行是失效次数。点击柱子可在下方查看该时段的失效，在图表上横向拖动即可放大。点击某个原因可在图表中隐藏或显示它，点击“原因”表中的行则只显示该原因。",
        helpTouch: "每根柱子是该时段按原因堆叠的写入 token，柱子下方一行是失效次数。轻点柱子可在下方查看该时段的失效，横向拖动即可放大。轻点某个原因可在图表中隐藏或显示它，轻点“原因”表中的行则只显示该原因。",
        legend: "图表中显示的原因",
        allHidden: "所有原因均已隐藏。点击下方的原因即可重新显示。",
        unrecorded: "并非所有设备都有记录的时段"
      },
      markers: {
        title: "版本",
        item: "{{time}} 首次出现于 {{devices}}"
      },
      causes: {
        title: "原因",
        cause: "原因",
        count: "失效次数",
        written: "写入的 token",
        fromGateway_other: "{{count}} 次由网关解释"
      },
      devices: {
        title: "设备"
      },
      list: {
        title_other: "{{count}} 次失效",
        details: "详情",
        toggle: "显示 {{time}} 那次失效的详情",
        time: "时间",
        cause: "原因",
        written: "写入",
        device: "设备",
        change: "变化内容",
        pluginVersion: "cache-notice {{version}}"
      },
      detail: {
        device: "设备",
        pluginVersion: "cache-notice 版本",
        model: "模型",
        tokens: "Token",
        tokensValue: "读取 {{read}} · 写入 {{write}}",
        hit: "命中率",
        advisor: "调用顾问",
        project: "项目",
        cause: "原因",
        sourceLocal: "来自对话记录",
        sourceGateway: "来自网关",
        localCause: "对话记录中的原因",
        push: "推送",
        responseId: "响应 ID",
        responseModel: "网关模型",
        cacheTtl: "缓存有效期",
        client: "客户端",
        account: "账号",
        accountChanged: "账号已切换"
      },
      cause: {
        expired: {
          label: "已过期",
          description: "间隔时间超过了缓存有效期。"
        },
        compaction: {
          label: "已压缩",
          description: "对话已被压缩。"
        },
        tools: {
          label: "工具变化",
          description: "Claude Code 加载或移除了工具，提示因此被重写。"
        },
        model: {
          label: "模型变化",
          description: "上一次响应使用了其他模型。"
        },
        effort: {
          label: "effort 变化",
          description: "两次响应使用的 effort 级别不同。"
        },
        account: {
          label: "账号变化",
          description: "网关把请求发送到了另一个上游账号。"
        },
        system: {
          label: "系统提示变化",
          description: "系统提示与上一次请求不同。"
        },
        edited: {
          label: "对话被编辑",
          description: "之前的消息与上一次请求不同。"
        },
        first: {
          label: "此前没有缓存",
          description: "之前没有响应缓存过这段提示。"
        },
        unchanged: {
          label: "请求未变",
          description: "Claude Code 发送的工具、系统提示、设置和之前的消息都与上次相同，但缓存已经不在了。缓存是在 Claude Code 之外丢失的，例如网关切换了账号。"
        },
        unknown: {
          label: "原因不明",
          description: "对话记录中没有能解释这次失效的内容。"
        }
      }
    },
    devices: {
      title: "设备",
      pairing: {
        title: "与本设备配对",
        help: "要从另一台设备管理本设备，请在这里显示配对码，然后在另一台设备的“设备”页面输入。",
        hidden: "其他设备暂时无法连接到本设备。请打开 Tailnet 或 LAN。",
        show: "显示配对码",
        showNew: "显示新配对码",
        codeLabel: "配对码 {{code}}",
        expiresIn: "{{time}} 后过期",
        expired: "此配对码已过期。"
      },
      exposure: {
        title: "让其他设备找到本设备",
        on: "已开启",
        applying: "正在应用…",
        active: "其他设备可以连接到本设备。",
        activeAt: "连接地址：{{url}}",
        tailnet: {
          label: "Tailnet",
          help: "你的 tailnet 中的设备通过 tailscale serve 以 HTTPS 连接到本设备。"
        },
        lan: {
          label: "LAN",
          help: "在本地网络上打开端口 47831，并通过 mDNS 广播本设备。",
          warning: "LAN 流量不加密。网络中的任何人都能看到设备之间交换的内容。建议使用 Tailnet。"
        }
      },
      sources: {
        tailnet: "Tailnet",
        lan: "本地网络",
        available: "可用",
        discoveredAt: "上次搜索：{{time}}"
      },
      route: {
        tailnet: "Tailnet",
        lan: "LAN",
        none: "无地址"
      },
      list: {
        title: "设备",
        discover: "发现",
        discovering: "正在查找设备…",
        failed: "无法加载设备：{{error}}",
        empty: "没有找到其他设备。请在另一台设备上打开 Tailnet 或 LAN，然后重新发现。",
        name: "设备",
        route: "地址",
        version: "版本",
        status: "状态",
        lastSeen: "最后在线",
        actions: "操作",
        thisDevice: "本设备",
        paired: "已配对",
        running: "运行中",
        reachable: "可连接",
        unreachable: "无法连接",
        never: "从未",
        pair: "配对",
        unpair: "取消配对"
      },
      pair: {
        title: "与 {{name}} 配对",
        help: "输入 {{name}} 上显示的 6 位配对码。在该设备的“设备”页面显示配对码，或在该设备上运行 /cache-notice:pair。",
        codeLabel: "配对码",
        codeFormat: "请输入 6 位数字配对码。",
        submit: "配对",
        done: "已与 {{name}} 配对"
      },
      unpair: {
        title: "取消与 {{name}} 的配对？",
        body: "两台设备都会忘记这次配对。要再次管理 {{name}}，需要新的配对码。",
        confirm: "是，取消配对",
        done: "已取消与 {{name}} 的配对",
        doneLocal: "已在本设备上取消与 {{name}} 的配对。由于无法连接该设备（{{reason}}），它仍会列出本设备。"
      }
    },
    status: {
      title: "安装状态",
      plugin: "插件 {{version}}",
      t3Missing: "未找到 T3 Code 设置。",
      failed: "无法读取安装状态：{{error}}"
    },
    zgap: {
      title: "ZGAP 连接",
      gateway: "网关",
      loading: "正在检查 ZGAP 连接…",
      readFailed: "无法检查 ZGAP 连接：{{error}}",
      pollFailed: "无法检查登录状态，正在重试。（{{error}}）",
      help: "连接 ZGAP 后，失效记录可以显示只有网关知道的原因，例如账号切换。仪表板只发送消息 ID 和时间，不发送对话内容。",
      connect: "连接 ZGAP",
      connectAgain: "重新连接",
      pendingHelp: "打开登录页面，用 Claude Code 请求所用的账号批准。页面上会显示相同的代码。",
      codeLabel: "登录代码 {{code}}",
      expiresIn: "{{time}} 后过期",
      open: "打开登录页面",
      waiting: "正在等待批准",
      connectedHelp: "此设备已登录。失效记录会加入网关提供的原因。",
      disconnect: "断开连接",
      disconnectedToast: "已断开 ZGAP",
      connectedToast: "已连接 ZGAP",
      expired: "ZGAP 登录已过期。要查看网关提供的原因，请重新连接。",
      peer: "每台设备都在自己的仪表板上连接 ZGAP。请打开该设备的仪表板进行连接。",
      state: {
        off: "未连接",
        pending: "等待批准",
        connected: "已连接",
        expired: "已过期"
      }
    },
    sessions: {
      title: "会话",
      help: "为各个设备上的单个 Claude Code 会话覆盖聊天行显示。历史记录、计数和推送通知不受影响。也可以在会话中运行 /cache-notice:session。",
      refresh: "刷新",
      loading: "正在加载会话…",
      failed: "无法加载会话：{{error}}",
      empty: "还没有最近的会话。请开始或继续一个 Claude Code 会话，或在会话中运行 /cache-notice:session。",
      unknownProject: "未知项目",
      defaultValue: "默认（{{value}}）",
      resetRow: "重置 {{name}} 的会话设置",
      resetDone: "{{name}} 现在遵循默认聊天提醒设置",
      globalOff: "显示提醒已全局关闭，重新开启前任何会话都不会显示聊天行。",
      globalOffSome: "{{devices}} 上的显示提醒已关闭，重新开启前这些设备上的会话不会显示聊天行。",
      unreachable: "无法连接 {{name}}：{{reason}}。该设备的会话未显示。",
      openNotices: "打开聊天提醒"
    }
  },
  cli: {
    usage: "用法：/cache-notice:dashboard [stop | status | url]、/cache-notice:pair、/cache-notice:t3 install | uninstall | status，或 /cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
    unsupported: "仪表板服务器只能在 macOS、Linux 和 Windows 上运行。在这个系统上，聊天提醒仍然可用。",
    on: "开",
    off: "关",
    dashboard: {
      url: "仪表板：{{url}}",
      notAnswering: "仪表板服务器在 {{seconds}} 秒内没有响应。请查看 {{log}}。",
      openFailed: "无法打开浏览器。请自行打开上面的地址。",
      stopped: "已停止仪表板服务器。下一个 Claude Code 会话开始时会再次启动。",
      stoppedManual: "已停止仪表板服务器。自动启动已关闭，所以它会保持停止。",
      noAddress: "仪表板还没有地址。请运行 /cache-notice:dashboard 启动它。"
    },
    status: {
      autoStart: "自动启动：{{value}}",
      service: "服务：{{value}}",
      server: "服务器：{{value}}",
      address: "地址：{{url}}",
      registered: "已注册",
      notRegistered: "未注册",
      running: "运行中（版本 {{version}}，进程 {{pid}}）",
      runningOld: "正在运行较旧的插件版本（进程 {{pid}}），下一个会话开始时会重新启动",
      stopped: "未运行"
    },
    t3: {
      notFound: "在 {{path}} 未找到 T3 Code 设置。",
      installed: "T3 Code 现在通过 {{wrapper}} 为以下实例启动 Claude：{{instances}}。",
      installedProgram: "T3 Code 现在通过 {{wrapper}} 为实例 {{instance}} 启动 Claude。包装器仍运行原来的程序：{{program}}。",
      unchanged: "T3 Code 中所有可以使用包装器的 Claude 实例都已在使用包装器。",
      custom: "这些实例使用的程序无法由包装器运行，因此未更改：{{instances}}。",
      uninstalled: "已恢复以下实例的 Claude 可执行文件路径：{{instances}}。",
      nothing: "T3 Code 中没有使用包装器的 Claude 实例。",
      wrapper: "包装器 {{path}}：{{state}}",
      present: "已安装",
      absent: "未安装",
      instance: "T3 “{{name}}”",
      instanceOff: "T3 “{{name}}”（已关闭）",
      restarts: 'T3 Code 会立即重启这些实例的 Claude 会话。正在运行的回合会以 "The provider event stream closed unexpectedly" 失败，请在该线程中发送消息以继续。'
    },
    pair: {
      code: "{{name}} 的配对码：{{code}}",
      expires_other: "请在 {{count}} 分钟内在另一台设备的“设备”页面输入。此码只能使用一次。",
      hidden: "其他设备暂时无法连接到本设备。请在仪表板的“设备”页面打开 Tailnet 或 LAN。"
    },
    session: {
      usage: "用法：/cache-notice:session [lines off|breaks|all|default] [tools on|off|default] [final on|off|default] | reset",
      noSession: "找不到当前会话 ID。请在 Claude Code 会话内运行 /cache-notice:session。",
      unknownOption: "未知选项：{{name}}。请使用 lines、tools、final 或 reset。",
      invalidValue: "{{name}}：必须是 {{allowed}} 之一",
      header: "会话：{{id}}",
      line: "{{label}}：{{value}}（{{source}}）",
      sourceSession: "此会话",
      sourceDefault: "默认",
      globalOff: "显示提醒已全局关闭；请在仪表板中开启以显示聊天行。"
    }
  },
  fleet: {
    error: {
      since: "since：请使用 ISO 8601 时间，例如 2026-12-11T09:00:00Z",
      notFound: "上次发现中没有该设备。请重新发现后再试。",
      notPaired: "该设备未与本设备配对。",
      unreachable: "无法连接 {{name}}：{{reason}}",
      peer: "{{name}} 拒绝了请求：{{reason}}",
      protocol: "{{name}} 使用协议 {{protocol}}，本设备使用 {{expected}}。请在两台设备上都更新 cache-notice。",
      code: "code：请输入另一台设备上显示的 6 位数字码",
      targets: "targets：每个设备 ID 只列一次，本设备用 self",
      badAnswer: "{{name}} 返回了此版本无法理解的应答。",
      noStatus: "{{name}} 上的 cache-notice 是旧版本，不会报告安装状态。请在该设备上更新 cache-notice。",
      noSessions: "{{name}} 上的 cache-notice 是旧版本，不会共享会话。请在该设备上更新 cache-notice。"
    },
    reason: {
      timeout: "未及时应答",
      noRoute: "没有已知地址",
      noSessions: "正在运行不共享会话的旧版 cache-notice"
    },
    source: {
      missing: "未安装 Tailscale。",
      stopped: "Tailscale 未运行（{{detail}}）。",
      failed: "无法读取 Tailscale 状态：{{detail}}",
      mdnsFailed: "本地网络发现失败：{{detail}}"
    },
    exposure: {
      lanFailed: "无法打开本地网络端口：{{reason}}",
      mdnsFailed: "无法在本地网络中广播本设备：{{reason}}",
      tailscaleFailed: "tailscale serve 失败：{{reason}}"
    }
  },
  peer: {
    error: {
      identity: "配对请求需要设备 ID 和设备名称。",
      noCode: "该设备没有有效的配对码。请在该设备上显示新的配对码。",
      wrongCode: "配对码错误。剩余次数：{{left}}。",
      locked: "错误次数过多，该配对码已失效。请在该设备上显示新的配对码。",
      unauthorized: "该设备不认识此配对。请重新配对两台设备。"
    }
  },
  zgap: {
    error: {
      url: "{{key}}：必须是 https 地址（只有 127.0.0.1 和 localhost 可以用 http），且不能包含用户名、查询参数或片段",
      connect: "无法在 {{url}} 开始 ZGAP 登录：{{reason}}"
    },
    reason: {
      timeout: "网关在 {{seconds}} 秒内没有应答",
      network: "无法连接网关（{{detail}}）",
      gateway: "网关返回 HTTP {{status}}（{{error}}）",
      migrating: "网关正在迁移请求记录。请稍后再试。",
      expired: "ZGAP 登录已过期。请重新连接。",
      codeExpired: "登录码在批准前已过期。请重新连接。",
      badAnswer: "网关返回了此版本无法识别的应答",
      internal: "无法读取 ZGAP 连接信息。请断开后重新连接。"
    }
  }
};

// src/i18n.mjs
var LOCALES = Object.freeze({ en: en_default, ko: ko_default, "zh-CN": zh_CN_default, ja: ja_default, es: es_default, de: de_default, fr: fr_default });
var LANGUAGES = Object.freeze(Object.keys(LOCALES));
var DEFAULT_LANGUAGE = "en";
var i18n = instance.createInstance();
await i18n.init({
  resources: Object.fromEntries(LANGUAGES.map((language) => [language, { translation: LOCALES[language] }])),
  lng: DEFAULT_LANGUAGE,
  fallbackLng: false,
  initAsync: false,
  interpolation: { escapeValue: false }
});
var translator = (language) => i18n.getFixedT(language);
var hasMessage = (key) => typeof key.split(".").reduce((node, part) => node?.[part], LOCALES[DEFAULT_LANGUAGE]) === "string";

// src/marks.mjs
var STATUS_MARKS = Object.freeze({ kept: "🟢", low: "🟡", broke: "🔴" });
var TURN_MARKS = Object.freeze({ final: "📊", running: "📈" });
var LINE_PREFIXES = Object.freeze([...Object.values(STATUS_MARKS), ...Object.values(TURN_MARKS)]);

// src/lines.mjs
var SEPARATOR = " ｜ ";
var CHIP_IDS = Object.freeze(["status", "hit", "read", "write", "ttl", "since", "model", "advisor", "cause", "project", "host"]);
var CHAT_CHIPS = Object.freeze({
  detailed: Object.freeze(["status", "hit", "read", "write", "ttl", "since", "model", "advisor", "cause"]),
  compact: Object.freeze(["status", "hit", "write", "advisor", "cause"])
});
var count = new Intl.NumberFormat("en-US");
var compactCount = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
var DURATION_UNITS = [["d", 86400], ["h", 3600], ["m", 60], ["s", 1]];
function durationText(ms, t2) {
  const seconds = Math.floor(ms / 1e3);
  const largest = DURATION_UNITS.findIndex(([, size2]) => seconds >= size2);
  const index = largest === -1 ? DURATION_UNITS.length - 1 : largest;
  const [unit, size] = DURATION_UNITS[index];
  const first = t2(`duration.${unit}`, { value: Math.floor(seconds / size) });
  const next = DURATION_UNITS[index + 1];
  const rest = next ? Math.floor(seconds % size / next[1]) : 0;
  return rest ? t2("duration.pair", { first, second: t2(`duration.${next[0]}`, { value: rest }) }) : first;
}
var shortModel = (model) => model.replace(/^anthropic\//i, "").replace(/(^|[/-])claude-/gi, "$1");
function causeText(cause, language) {
  const t2 = translator(language);
  const params = causeEntry(cause.kind).params(cause, { duration: (ms) => durationText(ms, t2), model: shortModel });
  return t2(`cause.${cause.kind}`, params);
}
function lineFormat({ format, language }) {
  const detailed = format === "detailed";
  return { detailed, language, t: translator(language), tokens: detailed ? count : compactCount };
}
var CHIPS = {
  status: (stats) => STATUS_MARKS[stats.status],
  hit: (stats) => `${stats.hit}%`,
  read: (stats, context, { tokens }) => `📥 ${tokens.format(stats.read)}`,
  write: (stats, context, { tokens }) => `✍️ ${tokens.format(stats.write)}`,
  ttl: (stats, context, { t: t2 }) => stats.ttl === null ? null : `⏳ ${durationText(stats.ttl, t2)}`,
  since: (stats, context, { t: t2 }) => stats.since === null ? null : `⏱ ${durationText(stats.since, t2)}`,
  model: (stats) => shortModel(stats.model),
  advisor: (stats, context, { t: t2 }) => stats.advisor ? `🔍 ${t2("line.advisor")}` : null,
  cause: (stats, context, { detailed, language, t: t2 }) => {
    if (!stats.cause) return null;
    const cause = causeText(stats.cause, language);
    return detailed ? t2(`line.${stats.status}`, { cause }) : cause;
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

// src/template.mjs
var PLACEHOLDERS = Object.freeze(["status", "statusText", "hit", "read", "write", "ttl", "since", "model", "advisor", "cause", "project", "host", "line"]);
var PLACEHOLDER = /\{([A-Za-z]+)\}/g;
var placeholderNames = (template2) => [...template2.matchAll(PLACEHOLDER)].map((match) => match[1]);
var unknownPlaceholders = (template2) => [...new Set(placeholderNames(template2).filter((name) => !PLACEHOLDERS.includes(name)))];
var renderTemplate = (template2, values) => template2.replace(PLACEHOLDER, (match, name) => Object.hasOwn(values, name) ? values[name] : match);

// src/settings.mjs
var FORMATS = Object.freeze(["detailed", "compact"]);
var PUSH_NOTIFICATIONS = Object.freeze(["off", "final", "all"]);
var RESPONSE_LINES = Object.freeze(["breaks", "all", "off"]);
var TURN_SUMMARIES = Object.freeze(["off", "end", "every"]);
var PUSH_MODES = Object.freeze(["chips", "template"]);
var NTFY_TOPIC = /^[A-Za-z0-9_-]{1,64}$/;
var NTFY_TAG = /^[^,\s]{1,64}$/;
var MAX_TOKENS = 1e8;
var TITLE_MAX = 250;
var BODY_MAX = 2e3;
var deepFreeze = (value) => {
  if (typeof value === "object" && value !== null) for (const child of Object.values(Object.freeze(value))) deepFreeze(child);
  return value;
};
var DEFAULT_SETTINGS = deepFreeze({
  enabled: true,
  notifyOnToolResponses: true,
  notifyOnFinalResponse: true,
  responseLines: "breaks",
  turnSummary: "off",
  breakBelowPercent: CACHE_REUSE_RULE.minReusePercent,
  minReusableTokens: CACHE_REUSE_RULE.minReusableTokens,
  minRewrittenTokens: 0,
  ignoreModels: [],
  excludeCauses: [],
  format: "detailed",
  language: DEFAULT_LANGUAGE,
  pushNotification: "off",
  ntfyServer: "https://ntfy.sh",
  ntfyTopic: "",
  history: true,
  pushFormat: { mode: "chips", chips: [...CHAT_CHIPS.detailed], title: "", body: "{line}", tags: ["warning"], priority: 3 },
  server: { autoStart: true, tailnet: false, lan: false },
  zgap: { url: "https://ai-proxy.zz.gg" }
});
var SettingsError = class extends Error {
  constructor(code, params = {}, { unknownKeys = null } = {}) {
    super(translator(DEFAULT_LANGUAGE)(code, params));
    this.name = "SettingsError";
    this.code = code;
    this.params = params;
    this.unknownKeys = unknownKeys;
  }
};
var isPlainObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function boolean(value, key) {
  if (typeof value !== "boolean") throw new SettingsError("error.boolean", { key });
  return value;
}
var oneOf = (allowed) => (value, key) => {
  if (!allowed.includes(value)) throw new SettingsError("error.oneOf", { key, allowed: allowed.join(", ") });
  return value;
};
var integerIn = (min, max) => (value, key) => {
  if (!Number.isInteger(value) || value < min || value > max) throw new SettingsError("error.integerRange", { key, min, max });
  return value;
};
var template = ({ min, max }) => (value, key) => {
  if (typeof value !== "string") throw new SettingsError("error.text", { key });
  if (value.trim().length < min) throw new SettingsError("error.required", { key });
  if (value.length > max) throw new SettingsError("error.textLength", { key, max });
  const [unknown] = unknownPlaceholders(value);
  if (unknown) throw new SettingsError("error.unknownPlaceholder", { key, name: `{${unknown}}` });
  return value;
};
function chips(value, key) {
  if (!Array.isArray(value)) throw new SettingsError("error.chips", { key, allowed: CHIP_IDS.join(", ") });
  const unknown = value.find((id) => !CHIP_IDS.includes(id));
  if (unknown !== void 0) throw new SettingsError("error.unknownChip", { key, name: String(unknown) });
  if (value.length === 0 || new Set(value).size !== value.length) throw new SettingsError("error.chips", { key, allowed: CHIP_IDS.join(", ") });
  return [...value];
}
function tags(value, key) {
  if (!Array.isArray(value) || value.length > 10 || !value.every((tag) => typeof tag === "string" && NTFY_TAG.test(tag))) {
    throw new SettingsError("error.tags", { key });
  }
  return [...value];
}
var LOOPBACK_HOSTS = /* @__PURE__ */ new Set(["127.0.0.1", "localhost", "[::1]"]);
function gatewayUrl(value, key) {
  let url = null;
  try {
    url = typeof value === "string" ? new URL(value.trim()) : null;
  } catch {
    url = null;
  }
  const secure = url?.protocol === "https:" || url?.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname);
  if (!url || !secure || url.username || url.password || url.search || url.hash) throw new SettingsError("zgap.error.url", { key });
  return url.href.replace(/\/+$/, "");
}
var group = (validators) => (value, key) => {
  if (!isPlainObject(value)) throw new SettingsError("error.group", { key });
  const unknown = Object.keys(value).filter((name) => !(name in validators)).map((name) => `${key}.${name}`);
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const defaults = DEFAULT_SETTINGS[key];
  return Object.fromEntries(Object.entries(validators).map(([name, validate]) => [name, validate(value[name] ?? defaults[name], `${key}.${name}`)]));
};
var VALIDATORS = {
  enabled: boolean,
  notifyOnToolResponses: boolean,
  notifyOnFinalResponse: boolean,
  responseLines: oneOf(RESPONSE_LINES),
  turnSummary: oneOf(TURN_SUMMARIES),
  breakBelowPercent: integerIn(1, 100),
  minReusableTokens: integerIn(0, MAX_TOKENS),
  minRewrittenTokens: integerIn(0, MAX_TOKENS),
  ignoreModels: (value, key) => {
    if (!Array.isArray(value) || value.length > 50 || !value.every((item) => typeof item === "string" && item.length <= 200)) {
      throw new SettingsError("error.ignoreModels", { key });
    }
    return [...new Set(value.map((item) => item.trim()).filter(Boolean))];
  },
  excludeCauses: (value, key) => {
    if (!Array.isArray(value) || !value.every((kind) => CAUSE_KINDS.includes(kind))) throw new SettingsError("error.causes", { key, allowed: CAUSE_KINDS.join(", ") });
    return CAUSE_KINDS.filter((kind) => value.includes(kind));
  },
  format: oneOf(FORMATS),
  language: oneOf(LANGUAGES),
  pushNotification: oneOf(PUSH_NOTIFICATIONS),
  ntfyServer: (value, key) => {
    let url = null;
    try {
      url = typeof value === "string" ? new URL(value.trim()) : null;
    } catch {
      url = null;
    }
    if (!url || !["http:", "https:"].includes(url.protocol) || url.search || url.hash) throw new SettingsError("error.httpUrl", { key });
    return url.href.replace(/\/+$/, "");
  },
  ntfyTopic: (value, key) => {
    if (typeof value !== "string" || value.trim() !== "" && !NTFY_TOPIC.test(value.trim())) throw new SettingsError("error.ntfyTopic", { key });
    return value.trim();
  },
  history: boolean,
  pushFormat: group({
    mode: oneOf(PUSH_MODES),
    chips,
    title: template({ min: 0, max: TITLE_MAX }),
    body: template({ min: 1, max: BODY_MAX }),
    tags,
    priority: integerIn(1, 5)
  }),
  server: group({ autoStart: boolean, tailnet: boolean, lan: boolean }),
  zgap: group({ url: gatewayUrl })
};
function normalizeSettings(input) {
  if (!isPlainObject(input)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(input).filter((key) => !(key in VALIDATORS));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const settings = Object.fromEntries(Object.entries(VALIDATORS).map(([key, validate]) => [key, validate(input[key] ?? DEFAULT_SETTINGS[key], key)]));
  if (settings.pushNotification !== "off" && settings.ntfyTopic === "") throw new SettingsError("error.ntfyTopicRequired");
  return settings;
}
function applyPatch(current, patch) {
  if (!isPlainObject(patch)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(patch).filter((key) => !(key in VALIDATORS));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const merged = Object.entries(patch).map(([key, value]) => [key, isPlainObject(current[key]) && isPlainObject(value) ? { ...current[key], ...value } : value]);
  return normalizeSettings({ ...current, ...Object.fromEntries(merged) });
}
var SETTINGS_KEYS = Object.freeze(Object.keys(VALIDATORS));
var SESSION_OVERRIDE_KEYS = Object.freeze(["responseLines", "notifyOnToolResponses", "notifyOnFinalResponse"]);
function normalizeSessionOverrides(input) {
  if (!isPlainObject(input)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(input).filter((key) => !SESSION_OVERRIDE_KEYS.includes(key));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  const overrides = {};
  for (const key of SESSION_OVERRIDE_KEYS) {
    if (input[key] !== void 0 && input[key] !== null) overrides[key] = VALIDATORS[key](input[key], key);
  }
  return overrides;
}
function patchSessionOverrides(current, patch) {
  if (!isPlainObject(patch)) throw new SettingsError("error.notObject");
  const unknown = Object.keys(patch).filter((key) => !SESSION_OVERRIDE_KEYS.includes(key));
  if (unknown.length) throw new SettingsError("error.unknownKeys", { keys: unknown.join(", ") }, { unknownKeys: unknown });
  return normalizeSessionOverrides({ ...normalizeSessionOverrides(current), ...patch });
}
var saveSettings = (file, patch) => writeSettings(applyPatch(readSettings(file), patch), file);
function readSettings(file) {
  if (!fs5.existsSync(file)) return normalizeSettings({});
  return normalizeSettings(JSON.parse(fs5.readFileSync(file, "utf8")));
}
function writeSettings(settings, file) {
  const normalized = normalizeSettings(settings);
  writeFileAtomic(file, `${JSON.stringify(normalized, null, 2)}
`);
  return normalized;
}
function readNtfyToken(file) {
  return fs5.existsSync(file) ? fs5.readFileSync(file, "utf8").trim() || null : null;
}
function writeNtfyToken(token, file) {
  if (token === null) {
    fs5.rmSync(file, { force: true });
    return;
  }
  if (typeof token !== "string" || !/^[\x21-\x7e]{1,200}$/.test(token.trim())) throw new SettingsError("error.ntfyToken");
  writeFileAtomic(file, `${token.trim()}
`);
}

// src/session.mjs
function systemContext({ platform = process.platform, home = os.homedir(), env = process.env, uid = process.getuid?.(), run, wait: wait2, node } = {}) {
  return { platform, home, env, uid, run, wait: wait2, node };
}

// src/t3.mjs
import fs6 from "node:fs";
import path5 from "node:path";
var T3_WRAPPER_NAME = "cache-notice-t3";
var PROGRAM_WRAPPER_PREFIX = `${T3_WRAPPER_NAME}-`;
function t3Paths(home, platform) {
  const settings = path5.join(home, ".t3", "userdata", "settings.json");
  const bin = path5.join(home, ".local", "bin");
  const installed = path5.join(bin, T3_WRAPPER_NAME);
  return { settings, bin, installed, wrapper: platform === "win32" ? path5.join(installed, `${T3_WRAPPER_NAME}.cmd`) : installed };
}
var isProgramWrapper = (files, binaryPath) => typeof binaryPath === "string" && path5.dirname(binaryPath) === files.bin && path5.basename(binaryPath).startsWith(PROGRAM_WRAPPER_PREFIX);
var isWrapper = (files, binaryPath) => binaryPath === files.wrapper || isProgramWrapper(files, binaryPath);
var claudeInstances = (t3Settings) => Object.entries(t3Settings.providerInstances ?? {}).filter(([, instance2]) => instance2.driver === "claudeAgent");
function t3Status({ home, platform }) {
  const files = t3Paths(home, platform);
  const t3Settings = readJsonFile(files.settings);
  return {
    settingsPath: files.settings,
    wrapper: files.wrapper,
    wrapperInstalled: fs6.existsSync(files.wrapper),
    instances: t3Settings ? claudeInstances(t3Settings).map(([id, instance2]) => ({
      id,
      name: instance2.displayName ?? id,
      enabled: instance2.enabled !== false,
      binaryPath: instance2.config?.binaryPath || "claude",
      wrapped: isWrapper(files, instance2.config?.binaryPath)
    })) : null
  };
}

// src/zgap.mjs
import { createHash as createHash3, randomBytes as randomBytes4 } from "node:crypto";
import fs7 from "node:fs";
import os2 from "node:os";
var ZGAP_CLIENT = "cache-notice";
var LOOKUP_PATH = "/v1/dashboard/cache-events/lookup";
var LOOKUP_BATCH = 200;
var CALL_TIMEOUT_MS = 5e3;
var CACHE_MS = 10 * 6e4;
var DEVICE_GRANT = "urn:ietf:params:oauth:grant-type:device_code";
var DEFAULT_INTERVAL_MS = 5e3;
var SLOW_DOWN_MS = 5e3;
var REFRESH_AHEAD_MS = 6e4;
var LOCK_STALE_MS2 = 3e4;
var LOCK_WAIT_MS2 = 2 * CALL_TIMEOUT_MS;
var ERROR_CODE = /^[a-z_]{1,64}$/;
var SYSTEM_INFO_LIMITS = Object.freeze({ hostname: 255, os_name: 32, os_version: 128, os_arch: 32 });
var GatewayFailure = class extends Error {
  constructor(mode, code, params = {}) {
    super(code);
    this.name = "GatewayFailure";
    this.mode = mode;
    this.reason = { code, params };
  }
};
var EXPIRED = () => new GatewayFailure("error", "zgap.reason.expired");
var NOT_CONNECTED = () => new GatewayFailure("off", "");
var bounded = (value, limit) => String(value).replace(/[\u0000-\u001f\u007f-\u009f]/gu, "").trim().slice(0, limit) || "unknown";
var systemInfo = () => Object.fromEntries(Object.entries({ hostname: os2.hostname(), os_name: os2.type(), os_version: os2.release(), os_arch: os2.arch() }).map(([key, value]) => [key, bounded(value, SYSTEM_INFO_LIMITS[key])]));
var iso = (ms) => new Date(ms).toISOString();
var parseJson = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
function tokensFrom(body, now) {
  const { access_token: access, refresh_token: refresh, expires_in: accessSeconds, refresh_expires_in: refreshSeconds } = body ?? {};
  if (typeof access !== "string" || !access || typeof refresh !== "string" || !refresh || !(accessSeconds > 0)) return null;
  return {
    accessToken: access,
    refreshToken: refresh,
    accessExpiresAt: iso(now + accessSeconds * 1e3),
    refreshExpiresAt: refreshSeconds > 0 ? iso(now + refreshSeconds * 1e3) : null
  };
}
function answerFailure({ status, body }) {
  const code = typeof body?.error === "string" && ERROR_CODE.test(body.error) ? body.error : "—";
  if (status === 503 && code === "source_migration_pending") return new GatewayFailure("error", "zgap.reason.migrating");
  return new GatewayFailure("error", "zgap.reason.gateway", { status: String(status), error: code });
}
var withReasonText = ({ reason, ...rest }, t2) => ({ ...rest, ...reason ? { reason: t2(reason.code, reason.params) } : {} });
var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms).unref());
function createZgap({ paths, fetch: fetch2 = globalThis.fetch, now = Date.now, log = () => {
}, timeoutMs = CALL_TIMEOUT_MS, sleep = wait }) {
  const cache = /* @__PURE__ */ new Map();
  let pending = null;
  let lastFailure = null;
  function readRecord() {
    try {
      return readJsonFile(paths.zgap);
    } catch (error) {
      if (error instanceof SyntaxError) throw new Error(`${paths.zgap} is not valid JSON`);
      throw error;
    }
  }
  const writeRecord = (record) => writeFileAtomic(paths.zgap, `${JSON.stringify(record, null, 2)}
`);
  const locked = (task) => withFileLock(paths.zgapLock, task, { waitMs: LOCK_WAIT_MS2, staleMs: LOCK_STALE_MS2 });
  async function post(base, route, body, token) {
    try {
      const response = await fetch2(`${base}${route}`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json", ...token ? { authorization: `Bearer ${token}` } : {} },
        body: JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(timeoutMs)
      });
      return { status: response.status, body: parseJson(await response.text()) };
    } catch (error) {
      if (error.name === "TimeoutError") throw new GatewayFailure("unreachable", "zgap.reason.timeout", { seconds: String(timeoutMs / 1e3) });
      throw new GatewayFailure("unreachable", "zgap.reason.network", { detail: String(error.cause?.code ?? error.cause?.message ?? error.message) });
    }
  }
  function forget() {
    pending = null;
    cache.clear();
    fs7.rmSync(paths.zgap, { force: true });
  }
  async function reconcile(url) {
    if (pending && pending.url !== url) pending = null;
    const record = readRecord();
    if (!record || record.url === url) return;
    await locked(() => {
      if (readRecord()?.url !== url) forget();
    });
  }
  async function status(url) {
    await reconcile(url);
    if (pending && now() >= pending.expiresAt) finish(pending, { code: "zgap.reason.codeExpired", params: {} });
    if (pending) return { state: "pending", url, verificationUri: pending.verificationUri, userCode: pending.userCode, pendingExpiresAt: iso(pending.expiresAt) };
    const record = readRecord();
    if (record) return { state: record.accessToken ? "connected" : "expired", url };
    return { state: "off", url, ...lastFailure ? { reason: lastFailure } : {} };
  }
  function finish(flow, failure) {
    if (pending !== flow) return;
    pending = null;
    lastFailure = failure;
  }
  async function poll(flow) {
    while (pending === flow) {
      await sleep(flow.intervalMs);
      if (pending !== flow) return;
      if (now() >= flow.expiresAt) return finish(flow, { code: "zgap.reason.codeExpired", params: {} });
      let answer;
      try {
        answer = await post(flow.url, "/cli/oauth/token", { grant_type: DEVICE_GRANT, client_id: ZGAP_CLIENT, device_code: flow.deviceCode, code_verifier: flow.verifier });
      } catch (failure) {
        if (!(failure instanceof GatewayFailure)) throw failure;
        log(`ZGAP sign-in check failed, trying again: ${failure.reason.params.detail ?? failure.reason.code}`);
        continue;
      }
      if (pending !== flow) return;
      const error = answer.body?.error;
      if (answer.status === 200) {
        const tokens = tokensFrom(answer.body, now());
        if (!tokens) return finish(flow, { code: "zgap.reason.badAnswer", params: {} });
        await locked(() => {
          if (pending === flow) writeRecord({ url: flow.url, ...tokens, connectedAt: iso(now()) });
        });
        cache.clear();
        return finish(flow, null);
      }
      if (error === "authorization_pending") continue;
      if (error === "slow_down") {
        flow.intervalMs += SLOW_DOWN_MS;
        continue;
      }
      if (error === "expired_token") return finish(flow, { code: "zgap.reason.codeExpired", params: {} });
      return finish(flow, answerFailure(answer).reason);
    }
  }
  async function connect(url) {
    await reconcile(url);
    if (pending && now() < pending.expiresAt) return status(url);
    const verifier = randomBytes4(32).toString("base64url");
    const answer = await post(url, "/cli/oauth/device_authorization", {
      client_id: ZGAP_CLIENT,
      code_challenge: createHash3("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
      device_id: ensureDevice(paths).zgapDeviceId,
      system_info: systemInfo()
    });
    if (answer.status !== 200) throw answerFailure(answer);
    const { device_code: deviceCode, user_code: userCode, verification_uri: uri, verification_uri_complete: complete, expires_in: expiresIn, interval } = answer.body ?? {};
    const verificationUri = typeof complete === "string" ? complete : uri;
    if (typeof deviceCode !== "string" || typeof userCode !== "string" || !/^https?:\/\//.test(verificationUri ?? "") || !(expiresIn > 0)) {
      throw new GatewayFailure("error", "zgap.reason.badAnswer");
    }
    const flow = { url, deviceCode, verifier, userCode, verificationUri, expiresAt: now() + expiresIn * 1e3, intervalMs: interval > 0 ? interval * 1e3 : DEFAULT_INTERVAL_MS };
    pending = flow;
    lastFailure = null;
    poll(flow).catch((error) => {
      log(`ZGAP sign-in stopped: ${error.message}`);
      finish(flow, { code: "zgap.reason.internal", params: {} });
    });
    return status(url);
  }
  async function disconnect() {
    pending = null;
    lastFailure = null;
    await locked(forget);
  }
  async function refreshed(staleToken) {
    return locked(async () => {
      const record = readRecord();
      if (!record) throw NOT_CONNECTED();
      if (!record.accessToken) throw EXPIRED();
      if (record.accessToken !== staleToken) return record.accessToken;
      const answer = await post(record.url, "/cli/oauth/token", { grant_type: "refresh_token", client_id: ZGAP_CLIENT, refresh_token: record.refreshToken });
      if (answer.status === 200) {
        const tokens = tokensFrom(answer.body, now());
        if (!tokens) throw new GatewayFailure("error", "zgap.reason.badAnswer");
        writeRecord({ ...record, ...tokens });
        return tokens.accessToken;
      }
      if (answer.body?.error === "invalid_grant") {
        writeRecord({ url: record.url, expiredAt: iso(now()) });
        cache.clear();
        throw EXPIRED();
      }
      throw answerFailure(answer);
    });
  }
  async function accessToken() {
    const record = readRecord();
    if (!record) throw NOT_CONNECTED();
    if (!record.accessToken) throw EXPIRED();
    return Date.parse(record.accessExpiresAt) - now() > REFRESH_AHEAD_MS ? record.accessToken : refreshed(record.accessToken);
  }
  async function lookupBatch(url, batch, since) {
    let token = await accessToken();
    let answer = await post(url, LOOKUP_PATH, { responseIds: batch, since }, token);
    if (answer.status === 401) {
      token = await refreshed(token);
      answer = await post(url, LOOKUP_PATH, { responseIds: batch, since }, token);
    }
    if (answer.status !== 200 || !Array.isArray(answer.body?.events)) throw answerFailure(answer);
    return answer.body.events.filter((event) => typeof event?.responseId === "string");
  }
  function failureView(error) {
    if (error instanceof GatewayFailure) return { mode: error.mode, ...error.mode === "off" ? {} : { reason: error.reason } };
    log(`ZGAP lookup failed: ${error.message}`);
    return { mode: "error", reason: { code: "zgap.reason.internal", params: {} } };
  }
  async function lookup(url, responseIds, since) {
    try {
      await reconcile(url);
      const record = readRecord();
      if (!record) return { mode: "off", events: /* @__PURE__ */ new Map() };
      if (!record.accessToken) throw EXPIRED();
    } catch (error) {
      return { ...failureView(error), events: /* @__PURE__ */ new Map() };
    }
    const at = now();
    for (const [id, hit] of cache) if (at - hit.at >= CACHE_MS) cache.delete(id);
    const events = /* @__PURE__ */ new Map();
    const missing = [];
    for (const id of new Set(responseIds)) {
      const hit = cache.get(id);
      if (!hit) missing.push(id);
      else if (hit.event) events.set(id, hit.event);
    }
    const batches = Array.from({ length: Math.ceil(missing.length / LOOKUP_BATCH) }, (_, index) => missing.slice(index * LOOKUP_BATCH, (index + 1) * LOOKUP_BATCH));
    const results = await Promise.allSettled(batches.map((batch) => lookupBatch(url, batch, since)));
    let failure = null;
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        failure ??= failureView(result.reason);
        return;
      }
      const found = new Map(result.value.map((event) => [event.responseId, event]));
      for (const id of batches[index]) {
        const event = found.get(id) ?? null;
        cache.set(id, { at: now(), event });
        if (event) events.set(id, event);
      }
    });
    return { ...failure ?? { mode: "connected" }, events };
  }
  return {
    status,
    connect,
    disconnect,
    lookup,
    stop: () => {
      pending = null;
    }
  };
}

// src/server/app.mjs
import fs10 from "node:fs";
import http from "node:http";
import path9 from "node:path";

// src/push.mjs
import os3 from "node:os";
import path6 from "node:path";
var PUSH_TIMEOUT_MS = 3e3;
var pushContext = (cwd, hostname = os3.hostname()) => ({ project: cwd ? path6.basename(cwd) : null, host: hostname.split(".")[0] || null });
async function sendPush({ ntfyServer, ntfyTopic }, content, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const body = JSON.stringify({ topic: ntfyTopic, ...content });
  const response = await fetch(`${ntfyServer}/`, { method: "POST", headers, body, signal: AbortSignal.timeout(PUSH_TIMEOUT_MS) });
  if (response.ok) return;
  const reason = await response.json().then((error) => error?.error, () => null);
  throw new Error(`ntfy answered HTTP ${response.status}${reason ? ` (${reason})` : ""}`);
}

// src/push-content.mjs
var MISSING = "—";
function placeholderValues(stats, context, settings) {
  const { t: t2, tokens } = lineFormat(settings);
  return {
    status: STATUS_MARKS[stats.status],
    statusText: t2(`status.${stats.status}`),
    hit: `${stats.hit}%`,
    read: tokens.format(stats.read),
    write: tokens.format(stats.write),
    ttl: stats.ttl === null ? MISSING : durationText(stats.ttl, t2),
    since: stats.since === null ? MISSING : durationText(stats.since, t2),
    model: shortModel(stats.model),
    advisor: stats.advisor ? t2("line.advisor") : MISSING,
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
  return { title: renderTemplate(titleTemplate(settings), values), message, tags: [...pushFormat.tags], priority: pushFormat.priority };
}

// src/server/http.mjs
var BODY_LIMIT = 64 * 1024;
var HEADERS = Object.freeze({
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY"
});
function listen(server, port2, host) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port2, host, () => {
      server.off("error", reject);
      resolve(server.address().port);
    });
  });
}
function close(server, { force = false } = {}) {
  return new Promise((resolve) => {
    server.close(() => resolve());
    if (force) server.closeAllConnections();
  });
}
function send(response, status, body, type = "application/json; charset=utf-8") {
  response.writeHead(status, { ...HEADERS, "Content-Type": type });
  response.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > BODY_LIMIT) throw new SettingsError("error.bodyTooLarge");
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new SettingsError("error.bodyNotJson");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw new SettingsError("error.notObject");
  return body;
}
function requestUrl(request) {
  try {
    return new URL(request.url, "http://localhost");
  } catch {
    return null;
  }
}
function decodeSegment(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}
var escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function router(table) {
  const routes = Object.entries(table).map(([key, handler]) => {
    const [method, pattern] = key.split(" ");
    const names = [];
    const source = pattern.split("/").map((part) => {
      if (!part.startsWith(":")) return escapeRegex(part);
      names.push(part.slice(1));
      return "([^/]+)";
    }).join("/");
    return { method, regex: new RegExp(`^${source}$`), names, handler };
  });
  return (method, route) => {
    for (const { method: wanted, regex, names, handler } of routes) {
      const match = wanted === method ? regex.exec(route) : null;
      if (!match) continue;
      const values = match.slice(1).map(decodeSegment);
      if (values.includes(null)) return null;
      return { handler, params: Object.fromEntries(names.map((name, index) => [name, values[index]])) };
    }
    return null;
  };
}
var ApiError = class extends Error {
  constructor(status, code, params = {}, extra = {}) {
    super(code);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.params = params;
    this.extra = extra;
  }
};
function errorReply(error, t2) {
  if (error instanceof ApiError) return [error.status, { error: t2(error.code, error.params), code: error.code, params: error.params, ...error.extra }];
  if (!(error instanceof SettingsError)) return [500, { error: error.message }];
  const body = { error: t2(error.code, error.params), code: error.code, params: error.params };
  return error.unknownKeys ? [422, { ...body, unknownKeys: error.unknownKeys }] : [400, body];
}
function sinceParam(url) {
  const value = url.searchParams.get("since");
  if (value === null) return null;
  const time = /^\d{4}-\d{2}-\d{2}T/.test(value) ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(time)) throw new ApiError(400, "fleet.error.since");
  return time;
}

// src/counts.mjs
var RETENTION_MS = 90 * 864e5;
var hourKey = (ms) => new Date(ms).toISOString().slice(0, 13);
function readCounts(file, since) {
  const first = since === null ? "" : hourKey(since);
  const hours = Object.entries(readJsonFile(file) ?? {}).sort(([a], [b]) => a < b ? -1 : 1);
  return { counts: Object.fromEntries(hours.filter(([hour]) => hour >= first)), countedFrom: hours[0]?.[0] ?? null };
}

// src/history.mjs
import fs8 from "node:fs";
import path7 from "node:path";
var HISTORY_VERSION = 1;
var SEED_CAUSES = {
  expired: (reason) => ({ kind: "expired", gapMs: reason.gap, lifetimeMs: reason.lifetime }),
  compacted: () => ({ kind: "compaction" }),
  model: (reason) => ({ kind: "model", from: reason.from, to: reason.to }),
  effort: (reason) => ({ kind: "effort", from: reason.from, to: reason.to }),
  new: () => ({ kind: "first" })
};
function migrateSeedEntry(entry, device) {
  return {
    v: HISTORY_VERSION,
    at: new Date(entry.at).toISOString(),
    device,
    session: null,
    responseId: entry.responseId ?? null,
    model: entry.model ?? null,
    read: entry.read ?? null,
    write: entry.write ?? null,
    input: null,
    hit: entry.hit ?? null,
    cause: SEED_CAUSES[entry.reason?.kind]?.(entry.reason) ?? { kind: "unknown" },
    project: entry.cwd ? path7.basename(entry.cwd) : null,
    push: entry.push ?? "off"
  };
}
var serialize = (entries) => entries.length ? `${entries.map((entry) => JSON.stringify(entry)).join("\n")}
` : "";
function loadEntries(file, device) {
  if (!fs8.existsSync(file)) return [];
  const entries = fs8.readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line));
  if (entries.every((entry) => entry.v === HISTORY_VERSION)) return entries;
  const migrated = entries.map((entry) => entry.v === HISTORY_VERSION ? entry : migrateSeedEntry(entry, device));
  writeFileAtomic(file, serialize(migrated));
  return migrated;
}
function readHistory(file, since, device) {
  const entries = loadEntries(file, device);
  const oldest = entries.reduce((min, entry) => Math.min(min, Date.parse(entry.at)), Infinity);
  return {
    entries: entries.filter((entry) => since === null || Date.parse(entry.at) >= since).reverse(),
    recordedFrom: Number.isFinite(oldest) ? new Date(oldest).toISOString() : null
  };
}

// src/sessions.mjs
import fs9 from "node:fs";
import path8 from "node:path";
var SESSION_VERSION = 1;
var PLAIN_TTL_MS = 7 * 864e5;
var OVERRIDDEN_TTL_MS = 30 * 864e5;
var MAX_SESSIONS = 200;
var SESSION_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
var META_SUFFIX = ".meta.json";
var OVERRIDES_SUFFIX = ".overrides.json";
var isSessionId = (value) => typeof value === "string" && SESSION_ID.test(value) && !value.includes("..");
var metaPath = (dir2, id) => path8.join(dir2, `${id}${META_SUFFIX}`);
var overridesPath = (dir2, id) => path8.join(dir2, `${id}${OVERRIDES_SUFFIX}`);
var cleanText = (value) => typeof value === "string" && value.trim() ? value.trim() : null;
var validIso = (value) => typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;
function readMeta(file) {
  try {
    if (!fs9.existsSync(file)) return null;
    const parsed = JSON.parse(fs9.readFileSync(file, "utf8"));
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
function readOverridesFile(file) {
  if (!fs9.existsSync(file)) return { updatedAt: null, overrides: {} };
  const parsed = JSON.parse(fs9.readFileSync(file, "utf8"));
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new SettingsError("error.notObject");
  const raw = parsed.overrides === void 0 ? {} : parsed.overrides;
  return { updatedAt: validIso(parsed.updatedAt), overrides: normalizeSessionOverrides(raw) };
}
function safeReadOverridesFile(file) {
  try {
    return readOverridesFile(file);
  } catch {
    return { updatedAt: null, overrides: {} };
  }
}
function writeSessionOverrides(dir2, sessionId, patch, { now = Date.now } = {}) {
  if (!isSessionId(sessionId)) throw new SettingsError("error.sessionId");
  const file = overridesPath(dir2, sessionId);
  const current = readOverridesFile(file).overrides;
  const next = patchSessionOverrides(current, patch);
  if (Object.keys(next).length === 0) {
    fs9.rmSync(file, { force: true });
    return {};
  }
  const payload = { v: SESSION_VERSION, updatedAt: new Date(now()).toISOString(), overrides: next };
  writeFileAtomic(file, `${JSON.stringify(payload, null, 2)}
`);
  return next;
}
function buildSession(id, meta, overridesRecord) {
  const updatedAt = overridesRecord.updatedAt;
  const firstSeenAt = validIso(meta?.firstSeenAt) ?? updatedAt ?? null;
  const lastSeenAt = validIso(meta?.lastSeenAt) ?? updatedAt ?? null;
  return {
    id,
    project: cleanText(meta?.project) ?? null,
    gitBranch: cleanText(meta?.gitBranch) ?? null,
    model: cleanText(meta?.model) ?? null,
    firstSeenAt,
    lastSeenAt,
    updatedAt,
    overrides: overridesRecord.overrides
  };
}
function readSession(dir2, sessionId) {
  if (!isSessionId(sessionId)) throw new SettingsError("error.sessionId");
  return buildSession(sessionId, readMeta(metaPath(dir2, sessionId)), readOverridesFile(overridesPath(dir2, sessionId)));
}
function sessionIdsIn(dir2) {
  if (!fs9.existsSync(dir2)) return [];
  const ids = /* @__PURE__ */ new Set();
  for (const name of fs9.readdirSync(dir2)) {
    const stem = name.endsWith(META_SUFFIX) ? name.slice(0, -META_SUFFIX.length) : name.endsWith(OVERRIDES_SUFFIX) ? name.slice(0, -OVERRIDES_SUFFIX.length) : null;
    if (stem && isSessionId(stem)) ids.add(stem);
  }
  return [...ids];
}
function fileMtime(file) {
  try {
    return fs9.statSync(file).mtimeMs;
  } catch {
    return 0;
  }
}
function activityMsOf(dir2, id, meta, overridesRecord) {
  const fromMeta = validIso(meta?.lastSeenAt) ? Date.parse(meta.lastSeenAt) : 0;
  const fromOverrides = overridesRecord.updatedAt ? Date.parse(overridesRecord.updatedAt) : 0;
  const recorded = Math.max(fromMeta, fromOverrides);
  return recorded > 0 ? recorded : Math.max(fileMtime(metaPath(dir2, id)), fileMtime(overridesPath(dir2, id)));
}
function pruneSessions(dir2, { now = Date.now } = {}) {
  const ids = sessionIdsIn(dir2);
  if (!ids.length) return 0;
  const current = now();
  const kept = [];
  let removed = 0;
  const removeFiles = (id) => {
    fs9.rmSync(metaPath(dir2, id), { force: true });
    fs9.rmSync(overridesPath(dir2, id), { force: true });
    removed += 1;
  };
  for (const id of ids) {
    const meta = readMeta(metaPath(dir2, id));
    const overridesRecord = safeReadOverridesFile(overridesPath(dir2, id));
    const hasOverrides = Object.keys(overridesRecord.overrides).length > 0;
    const activity = activityMsOf(dir2, id, meta, overridesRecord);
    const ttl = hasOverrides ? OVERRIDDEN_TTL_MS : PLAIN_TTL_MS;
    if (current - activity > ttl) removeFiles(id);
    else kept.push({ id, hasOverrides, activity });
  }
  if (kept.length > MAX_SESSIONS) {
    kept.sort((a, b) => Number(b.hasOverrides) - Number(a.hasOverrides) || b.activity - a.activity || a.id.localeCompare(b.id));
    for (const extra of kept.slice(MAX_SESSIONS)) removeFiles(extra.id);
  }
  return removed;
}
function sessionDefaults(settings) {
  return {
    enabled: settings.enabled,
    responseLines: settings.responseLines,
    notifyOnToolResponses: settings.notifyOnToolResponses,
    notifyOnFinalResponse: settings.notifyOnFinalResponse
  };
}
function listSessions(dir2, { now = Date.now, prune = false } = {}) {
  if (prune) pruneSessions(dir2, { now });
  const ids = sessionIdsIn(dir2);
  const sessions = [];
  for (const id of ids) {
    const meta = readMeta(metaPath(dir2, id));
    const overridesRecord = safeReadOverridesFile(overridesPath(dir2, id));
    if (!meta && Object.keys(overridesRecord.overrides).length === 0) continue;
    sessions.push(buildSession(id, meta, overridesRecord));
  }
  const sortTime = (session) => Date.parse(session.lastSeenAt ?? "") || 0;
  return sessions.sort((a, b) => sortTime(b) - sortTime(a) || a.id.localeCompare(b.id));
}

// src/server/peer-api.mjs
var PEER_PREFIX = "/peer/v1/";
var OPEN_ROUTES = /* @__PURE__ */ new Set(["GET hello", "POST pair"]);
var NO_TOKEN = newToken();
function createPeerApi({ identity, paths, pairing, ownUrls, save, status, now = Date.now }) {
  const t2 = translator(DEFAULT_LANGUAGE);
  function caller(request) {
    const id = request.headers["x-cache-notice-device"];
    const token = /^Bearer (\S+)$/.exec(request.headers.authorization ?? "")?.[1] ?? "";
    const peer = isDeviceId(id) ? findPeer(paths.peers, id) : null;
    if (!sameSecret(token, peer?.token ?? NO_TOKEN) || !peer) throw new ApiError(401, "peer.error.unauthorized");
    return peer;
  }
  const routes = router({
    "GET hello": () => ({ app: APP, version: identity.version, protocol: PROTOCOL, id: identity.id, name: identity.name }),
    "POST pair": async ({ request }) => {
      const body = await readJson(request);
      const name = deviceName(body.name);
      if (!isDeviceId(body.id) || body.id === identity.id || name === null) throw new ApiError(400, "peer.error.identity");
      const redeemed = pairing.redeem(body.code);
      if (!redeemed.ok) throw new ApiError(403, `peer.error.${redeemed.reason}`, redeemed.left === void 0 ? {} : { left: redeemed.left });
      const peer = savePeer(paths.peers, { id: body.id, name, urls: routesFrom(body.urls), token: newToken(), pairedAt: new Date(now()).toISOString() });
      return { token: peer.token, id: identity.id, name: identity.name, urls: ownUrls() };
    },
    "DELETE pair": ({ peer }) => ({ removed: forgetPeer(paths.peers, peer.id) }),
    "GET settings": () => ({
      settings: readSettings(paths.settings),
      ntfyTokenSet: readNtfyToken(paths.ntfyToken) !== null,
      version: identity.version,
      protocol: PROTOCOL,
      keys: SETTINGS_KEYS
    }),
    "PATCH settings": async ({ request, response }) => ({ settings: save((await readJson(request)).patch, response) }),
    "GET history": ({ url }) => {
      const history = readHistory(paths.history, sinceParam(url), identity.id);
      return { ...history, recordedFrom: readSettings(paths.settings).history ? history.recordedFrom : null };
    },
    "GET counts": ({ url }) => readCounts(paths.counts, sinceParam(url)),
    "GET status": () => status(),
    "GET sessions": () => ({
      sessions: listSessions(paths.sessions, { now, prune: true }),
      defaults: sessionDefaults(readSettings(paths.settings))
    }),
    "PATCH sessions/:id": async ({ request, params }) => {
      writeSessionOverrides(paths.sessions, params.id, (await readJson(request)).patch, { now });
      return { session: readSession(paths.sessions, params.id) };
    }
  });
  return async function handlePeer(request, response, url) {
    if (request.headers.origin !== void 0) return send(response, 403, { error: "browsers may not call the peer API" });
    const route = url.pathname.slice(PEER_PREFIX.length);
    const found = routes(request.method, route);
    if (!found) return send(response, 404, { error: "not found" });
    const hasBody = request.method === "POST" || request.method === "PATCH";
    if (hasBody && !String(request.headers["content-type"] ?? "").startsWith("application/json")) return send(response, 415, { error: "the body must be application/json" });
    try {
      const peer = OPEN_ROUTES.has(`${request.method} ${route}`) ? null : caller(request);
      return send(response, 200, await found.handler({ request, response, url, params: found.params, peer }));
    } catch (error) {
      return send(response, ...errorReply(error, t2));
    }
  };
}

// src/server/samples.mjs
var SAMPLE_KEPT = Object.freeze({ model: "claude-opus-5-5", read: 751960, write: 560, ttl: 36e5, hit: 99.9, since: 8e3, advisor: true, status: "kept", cause: null });
var SAMPLE_LOW = Object.freeze({ model: "claude-opus-5-5", read: 22634, write: 78515, ttl: 3e5, hit: 22.3, since: 75e4, advisor: false, status: "low", cause: { kind: "expired", gapMs: 75e4, lifetimeMs: 3e5 } });
var SAMPLE_BROKE = Object.freeze({ model: "claude-opus-5-5", read: 4e3, write: 2e5, ttl: 36e5, hit: 1.9, since: 95e3, advisor: false, status: "broke", cause: { kind: "effort", from: "xhigh", to: "high" } });
var SAMPLE_RUNNING = Object.freeze({ responses: 3, read: 22e5, write: 21e4, hit: 91.2, status: "kept", broke: 1, duration: 95e3 });
var SAMPLE_TURN = Object.freeze({ responses: 7, read: 63e5, write: 245e3, hit: 96.3, status: "kept", broke: 1, duration: 252e3 });

// src/server/app.mjs
var CONTENT_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
});
var hostName = (host) => String(host ?? "").replace(/:\d+$/, "").toLowerCase();
function allowedHost(host) {
  const name = hostName(host);
  return name === "127.0.0.1" || name === "localhost" || name.endsWith(".ts.net");
}
var pageOrigin = (host) => `${hostName(host).endsWith(".ts.net") ? "https" : "http"}://${String(host).toLowerCase()}`;
function staticFile(webRoot, route) {
  const segments = (route === "" ? "index.html" : route).split("/").map(decodeSegment);
  if (segments.some((segment) => !segment || segment === "." || segment === ".." || /[\\/]/.test(segment))) return null;
  const file = path9.join(webRoot, ...segments);
  return fs10.existsSync(file) && fs10.statSync(file).isFile() ? file : null;
}
function createLocalServer({ device, paths, webRoot, status, push = sendPush, hostname, handlePeer, fleet = {}, zgap, save = (patch) => saveSettings(paths.settings, patch), now = Date.now }) {
  const tokenState = () => ({ ntfyTokenSet: readNtfyToken(paths.ntfyToken) !== null });
  const api = router({
    "GET api/settings": ({ settings, t: t2 }) => ({
      settings,
      defaults: DEFAULT_SETTINGS,
      languages: LANGUAGES.map((code) => ({ code, name: translator(code)("language.name") })),
      chips: CHIP_IDS,
      placeholders: PLACEHOLDERS,
      defaultTitle: t2("push.defaultTitle"),
      ...tokenState()
    }),
    "PATCH api/settings": async ({ request, response }) => ({ settings: save((await readJson(request)).patch, response) }),
    "PUT api/ntfy-token": async ({ request }) => {
      writeNtfyToken((await readJson(request)).token ?? null, paths.ntfyToken);
      return tokenState();
    },
    "GET api/status": () => status(),
    "POST api/test-push": async ({ settings, t: t2 }) => {
      if (settings.ntfyTopic === "") throw new SettingsError("error.ntfyTopicRequired");
      const content = pushContent(SAMPLE_BROKE, { ...pushContext(null, hostname), project: t2("push.testProject") }, settings);
      try {
        await push(settings, content, readNtfyToken(paths.ntfyToken));
      } catch (error) {
        return [502, { error: t2("error.pushFailed", { reason: error.message }) }];
      }
      return { sent: true, url: `${settings.ntfyServer}/${settings.ntfyTopic}` };
    },
    "GET api/zgap": async ({ settings, t: t2 }) => withReasonText(await zgap.status(settings.zgap.url), t2),
    "POST api/zgap/connect": async ({ settings, t: t2 }) => {
      try {
        return withReasonText(await zgap.connect(settings.zgap.url), t2);
      } catch (error) {
        if (error instanceof GatewayFailure) throw new ApiError(502, "zgap.error.connect", { url: settings.zgap.url, reason: t2(error.reason.code, error.reason.params) });
        throw error;
      }
    },
    "POST api/zgap/disconnect": async ({ settings, t: t2 }) => {
      await zgap.disconnect();
      return withReasonText(await zgap.status(settings.zgap.url), t2);
    },
    ...fleet
  });
  return http.createServer(async (request, response) => {
    const host = request.headers.host;
    if (!allowedHost(host)) return send(response, 403, { error: "host not allowed" });
    const url = requestUrl(request);
    if (!url) return send(response, 400, { error: "bad request" });
    if (url.pathname.startsWith(PEER_PREFIX)) return handlePeer ? handlePeer(request, response, url) : send(response, 404, { error: "not found" });
    const [, given = "", ...rest] = url.pathname.split("/");
    if (!sameSecret(given, device.urlKey)) return send(response, 404, { error: "not found" });
    if (rest.length === 0) {
      response.writeHead(308, { ...HEADERS, Location: `${url.pathname}/` });
      return response.end();
    }
    const reading = request.method === "GET" || request.method === "HEAD";
    if (!reading && String(request.headers.origin ?? "").toLowerCase() !== pageOrigin(host)) return send(response, 403, { error: "origin not allowed" });
    const route = rest.join("/");
    let language = DEFAULT_LANGUAGE;
    try {
      if (!route.startsWith("api/")) {
        if (!reading) return send(response, 405, { error: "method not allowed" });
        const file = staticFile(webRoot, route);
        if (!file) return send(response, 404, { error: "not found" });
        return send(response, 200, fs10.readFileSync(file), CONTENT_TYPES[path9.extname(file)] ?? "application/octet-stream");
      }
      const found = api(request.method, route);
      if (!found) return send(response, 404, { error: "not found" });
      const settings = readSettings(paths.settings);
      language = settings.language;
      const result = await found.handler({ request, response, url, params: found.params, settings, t: translator(language) });
      return Array.isArray(result) ? send(response, ...result) : send(response, 200, result);
    } catch (error) {
      return send(response, ...errorReply(error, translator(language)));
    }
  });
}

// src/server/exposure.mjs
import fs11 from "node:fs";
import http2 from "node:http";

// src/mdns.mjs
var import_bonjour_service = __toESM(require_dist(), 1);
import net from "node:net";
import os4 from "node:os";
var BROWSE_MS = 2e3;
var instanceName = (id) => `${APP}-${id}`;
function closeQuietly(bonjour) {
  return new Promise((resolve) => {
    try {
      bonjour.destroy(() => resolve());
    } catch {
      resolve();
    }
  });
}
function open(options, onError) {
  const bonjour = new import_bonjour_service.Bonjour(options, onError);
  bonjour.server.mdns.on("error", onError);
  return bonjour;
}
function advertise({ id, name, port: port2, options = {}, onError }) {
  const bonjour = open(options, onError);
  bonjour.publish({ name: instanceName(id), type: APP, port: port2, host: `${instanceName(id)}.local`, txt: { id, v: String(PROTOCOL), name }, disableIPv6: true, probe: false });
  return {
    stop: () => new Promise((resolve) => bonjour.unpublishAll(() => closeQuietly(bonjour).then(resolve)))
  };
}
function browse({ options = {}, durationMs = BROWSE_MS } = {}) {
  return new Promise((resolve, reject) => {
    let failure = null;
    const bonjour = open(options, (error) => {
      failure ??= error;
    });
    const browser = bonjour.find({ type: APP });
    setTimeout(async () => {
      browser.stop();
      const found = browser.services.map((service) => ({
        id: service.txt?.id ?? null,
        port: service.port,
        addresses: [...new Set([service.referer?.address, ...service.addresses].filter((address) => net.isIPv4(address ?? "")))]
      }));
      await closeQuietly(bonjour);
      if (failure) reject(failure);
      else resolve(found);
    }, durationMs);
  });
}
function lanAddress(host) {
  if (host !== "0.0.0.0") return host;
  for (const addresses of Object.values(os4.networkInterfaces())) {
    const found = addresses?.find((address) => address.family === "IPv4" && !address.internal && address.mac !== "00:00:00:00:00:00");
    if (found) return found.address;
  }
  return null;
}

// src/server/exposure.mjs
var OFF = Object.freeze({ enabled: false, active: false, url: null, error: null });
var outcome = (steady, text, change = false) => ({ steady, text, change });
var failed = (reason) => outcome(`failed, ${reason}`, `failed, ${reason}`);
function createExposure({ paths, identity, port: port2, lanPort: lanPort2, lanHost, mdns, run, handlePeer, log }) {
  const state = { tailnet: OFF, lan: OFF };
  let lan = null;
  let queue = Promise.resolve();
  let started = false;
  const reported = { tailnet: null, lan: null };
  function report(kind, result) {
    if (!result.change && reported[kind] === result.steady) return;
    reported[kind] = result.steady;
    log(`cache-notice ${kind} exposure: ${result.text}`);
  }
  async function openLan() {
    const server = http2.createServer((request, response) => {
      const url = requestUrl(request);
      if (url?.pathname.startsWith(PEER_PREFIX)) return handlePeer(request, response, url);
      return send(response, 404, { error: "not found" });
    });
    const bound = await listen(server, lanPort2, lanHost);
    const advert = advertise({
      id: identity.id,
      name: identity.name,
      port: bound,
      options: mdns,
      onError: (error) => {
        log(`cache-notice mDNS advertisement failed: ${errorText(error)}`);
        state.lan = { ...state.lan, error: { code: "fleet.exposure.mdnsFailed", params: { reason: error.message } } };
      }
    });
    lan = { server, advert };
    const address = lanAddress(lanHost);
    state.lan = { enabled: true, active: true, url: address ? `http://${address}:${bound}` : null, error: null };
    return outcome("on", `applied, listening on ${lanHost}:${bound}`, true);
  }
  async function closeLan() {
    const current = lan;
    lan = null;
    state.lan = OFF;
    await current.advert.stop();
    await close(current.server);
    return outcome("off", "removed", true);
  }
  function applyLan(wanted) {
    if (wanted !== (lan !== null)) return wanted ? openLan() : closeLan();
    return wanted ? outcome("on", "already present") : outcome("off", "off");
  }
  async function applyTailnet(wanted) {
    if (!wanted) {
      state.tailnet = OFF;
      if (!fs11.existsSync(paths.tailnetServe)) return outcome("off", "off");
      await removeServe(run, port2);
      fs11.rmSync(paths.tailnetServe, { force: true });
      return outcome("off", `removed, tailscale serve for port ${port2} is off`, true);
    }
    const status = await tailnetStatus(run);
    if (!status.available) {
      state.tailnet = { ...OFF, enabled: true, error: { code: `fleet.source.${status.reason}`, params: { detail: status.detail ?? "" } } };
      return failed(`tailscale is ${status.reason}${status.detail ? `: ${status.detail}` : ""}`);
    }
    const present = await serveInstalled(run, port2);
    if (!present) await addServe(run, port2);
    writeFileAtomic(paths.tailnetServe, `${JSON.stringify({ port: port2 })}
`);
    state.tailnet = { enabled: true, active: true, url: status.self ? `https://${status.self}:${port2}` : null, error: null };
    return present ? outcome("on", `already present, tailscale serve for port ${port2}`) : outcome("on", `applied, tailscale serve for port ${port2}`, true);
  }
  async function step(kind, wanted, action, failure) {
    try {
      report(kind, await action());
    } catch (error) {
      report(kind, failed(error.message));
      state[kind] = { ...state[kind], enabled: wanted, active: kind === "lan" && lan !== null, error: { code: failure, params: { reason: error.message } } };
    }
  }
  async function apply() {
    let wanted;
    try {
      wanted = readSettings(paths.settings).server;
    } catch (error) {
      log(`cache-notice could not read the settings to apply network exposure: ${errorText(error)}`);
      return;
    }
    const atStart = !started;
    started = true;
    if (atStart) log(`cache-notice network exposure: applying the saved settings at start (tailnet ${wanted.tailnet ? "on" : "off"}, LAN ${wanted.lan ? "on" : "off"})`);
    await step("lan", wanted.lan, () => applyLan(wanted.lan), "fleet.exposure.lanFailed");
    await step("tailnet", wanted.tailnet, () => applyTailnet(wanted.tailnet), "fleet.exposure.tailscaleFailed");
    if (atStart) log("cache-notice network exposure: finished applying the saved settings at start");
  }
  return {
    reconcile() {
      queue = queue.then(apply).catch((error) => log(`cache-notice could not apply network exposure: ${errorText(error)}`));
      return queue;
    },
    settled: () => queue,
    state: () => ({ tailnet: { ...state.tailnet }, lan: { ...state.lan } }),
    ownUrls: () => Object.fromEntries(Object.entries(state).filter(([, kind]) => kind.active && kind.url).map(([name, kind]) => [name, kind.url])),
    async removeTailnetForUninstall() {
      try {
        await removeServe(run, port2);
      } catch (error) {
        log(`cache-notice could not remove its tailscale serve entry: ${errorText(error)}`);
      }
    },
    async stop() {
      await queue;
      if (lan) await closeLan();
    }
  };
}

// src/gateway-causes.mjs
var EXPLAINED_BY_GATEWAY = /* @__PURE__ */ new Set(["unknown", "first", "unchanged"]);
var REQUEST_LEAD_MS = 60 * 6e4;
var prefixFields = ({ prefixChanges }) => typeof prefixChanges === "string" ? prefixChanges.split(",").filter(Boolean) : [];
var systemPromptField = (field) => field === "system" || Number(/^system\.(\d+)$/.exec(field)?.[1] ?? 0) >= 1;
var named = (key, value) => typeof value === "string" && value !== "" ? { [key]: value } : {};
var GATEWAY_CAUSES = Object.freeze([
  {
    kind: "tools",
    fact: (event) => prefixFields(event).includes("tools") ? {} : null
  },
  {
    kind: "system",
    fact: (event) => prefixFields(event).some(systemPromptField) ? {} : null
  },
  {
    kind: "edited",
    fact: ({ sharedMessageCount: shared, prevMessageCount: previous }) => Number.isInteger(shared) && Number.isInteger(previous) && shared < previous - 1 ? {} : null
  },
  {
    kind: "effort",
    fact: ({ prevTopEffort: from, topEffort: to }) => typeof from === "string" && typeof to === "string" && from !== to ? { ...named("from", from), ...named("to", to) } : null
  }
]);
function gatewayCauses(event) {
  if (event.accountChanged === true) return [{ kind: "account", ...named("from", event.prevAccount), ...named("to", event.account) }];
  return GATEWAY_CAUSES.flatMap(({ kind, fact }) => {
    const found = fact(event);
    return found ? [{ kind, ...found }] : [];
  });
}
function gatewayDetail(event, localCause) {
  return {
    accountChanged: typeof event.accountChanged === "boolean" ? event.accountChanged : null,
    ..."account" in event ? { account: event.account ?? null } : {},
    ..."prevAccount" in event ? { prevAccount: event.prevAccount ?? null } : {},
    causes: EXPLAINED_BY_GATEWAY.has(localCause?.kind) ? gatewayCauses(event) : [],
    responseModel: event.responseModel ?? null,
    cacheTtl: event.cacheTtl ?? null,
    clientTool: event.clientTool ?? null,
    clientVersion: event.clientVersion ?? null
  };
}
async function enrichHistory(entries, since, lookup) {
  const ids = entries.map((entry) => entry.responseId).filter((id) => typeof id === "string" && id !== "");
  const start = since ?? Math.min(...entries.map((entry) => Date.parse(entry.at)));
  const { events, ...gateway } = await lookup(ids, ids.length ? new Date(start - REQUEST_LEAD_MS).toISOString() : null);
  return {
    entries: entries.map((entry) => events.has(entry.responseId) ? { ...entry, gateway: gatewayDetail(events.get(entry.responseId), entry.cause) } : entry),
    gateway
  };
}

// src/server/fleet.mjs
var DISCOVERY_TTL_MS = 3e4;
var PROBE_TIMEOUT_MS = 1500;
var PROBE_CONCURRENCY = 8;
var PEER_TIMEOUT_MS = 5e3;
var RESPONSE_LIMIT = 4 * 1024 * 1024;
var REMOTE_MESSAGE = /^(error|peer\.error)\./;
var HOUR_KEY = /^\d{4}-\d{2}-\d{2}T\d{2}$/;
function limiter(size) {
  let running = 0;
  const waiting = [];
  const next = () => {
    if (running >= size || waiting.length === 0) return;
    running += 1;
    const { task, resolve, reject } = waiting.shift();
    task().then(resolve, reject).finally(() => {
      running -= 1;
      next();
    });
  };
  return (task) => new Promise((resolve, reject) => {
    waiting.push({ task, resolve, reject });
    next();
  });
}
async function readLimited(response) {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.length;
    if (size > RESPONSE_LIMIT) throw new Error(`the answer is larger than ${RESPONSE_LIMIT} bytes`);
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
var iso2 = (ms) => new Date(ms).toISOString();
var plainParams = (params) => Object.fromEntries(Object.entries(params ?? {}).filter(([, value]) => ["string", "number"].includes(typeof value)));
var knownCause = (cause) => typeof cause?.kind === "string" && (cause.kind === "unknown" || CAUSES.some(({ kind }) => kind === cause.kind));
function causeTextOrUnknown(cause, language) {
  if (knownCause(cause)) {
    try {
      return causeText(cause, language);
    } catch {
      return causeText({ kind: "unknown" }, language);
    }
  }
  return causeText({ kind: "unknown" }, language);
}
var validEntry = (entry) => typeof entry === "object" && entry !== null && typeof entry.at === "string" && !Number.isNaN(Date.parse(entry.at));
var validBucket = (bucket) => Number.isInteger(bucket?.responses) && Number.isInteger(bucket?.breaks) && bucket.responses >= 0 && bucket.breaks >= 0;
var validCounts = (counts) => Object.fromEntries(Object.entries(typeof counts === "object" && counts !== null ? counts : {}).filter(([hour, bucket]) => HOUR_KEY.test(hour) && validBucket(bucket)));
var validRecordedFrom = (at) => at === null || typeof at === "string" && !Number.isNaN(Date.parse(at)) ? at : void 0;
var validCountedFrom = (hour) => hour === null || typeof hour === "string" && HOUR_KEY.test(hour) ? hour : void 0;
var RESPONSE_LINES2 = /* @__PURE__ */ new Set(["breaks", "all", "off"]);
var validIsoOrNull = (value) => typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;
var validTextOrNull = (value) => typeof value === "string" && value.trim() ? value.trim() : null;
function validSessionDefaults(defaults) {
  if (typeof defaults !== "object" || defaults === null || Array.isArray(defaults)) return null;
  if (typeof defaults.enabled !== "boolean" || !RESPONSE_LINES2.has(defaults.responseLines)) return null;
  if (typeof defaults.notifyOnToolResponses !== "boolean" || typeof defaults.notifyOnFinalResponse !== "boolean") return null;
  return {
    enabled: defaults.enabled,
    responseLines: defaults.responseLines,
    notifyOnToolResponses: defaults.notifyOnToolResponses,
    notifyOnFinalResponse: defaults.notifyOnFinalResponse
  };
}
function validRemoteOverrides(raw) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const out = {};
  if (RESPONSE_LINES2.has(raw.responseLines)) out.responseLines = raw.responseLines;
  if (typeof raw.notifyOnToolResponses === "boolean") out.notifyOnToolResponses = raw.notifyOnToolResponses;
  if (typeof raw.notifyOnFinalResponse === "boolean") out.notifyOnFinalResponse = raw.notifyOnFinalResponse;
  return out;
}
function validRemoteSession(entry) {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry) || !isSessionId(entry.id)) return null;
  const overrides = validRemoteOverrides(entry.overrides);
  if (!overrides) return null;
  return {
    id: entry.id,
    project: validTextOrNull(entry.project),
    gitBranch: validTextOrNull(entry.gitBranch),
    model: validTextOrNull(entry.model),
    firstSeenAt: validIsoOrNull(entry.firstSeenAt),
    lastSeenAt: validIsoOrNull(entry.lastSeenAt),
    updatedAt: validIsoOrNull(entry.updatedAt),
    overrides
  };
}
function readRemoteSessions(body) {
  if (!Array.isArray(body?.sessions)) return null;
  const defaults = validSessionDefaults(body.defaults);
  if (!defaults) return null;
  return { sessions: body.sessions.map(validRemoteSession).filter(Boolean), defaults };
}
var sessionSortTime = (session) => Date.parse(session.lastSeenAt ?? "") || 0;
function createFleet({ identity, paths, pairing, ownUrls, exposureState, save, run, fetch: fetch2, mdns, browseMs, zgap, now = Date.now }) {
  const lastSeen = /* @__PURE__ */ new Map();
  let cache = null;
  let discovering = null;
  async function getJson(url, init2, timeoutMs) {
    const response = await fetch2(url, { ...init2, redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
    return { status: response.status, body: await readLimited(response) };
  }
  const networkReason = (error, t2) => error.name === "TimeoutError" ? t2("fleet.reason.timeout") : String(error.cause?.code ?? error.cause?.message ?? error.message);
  async function hello(url) {
    try {
      const { status, body } = await getJson(`${url}/peer/v1/hello`, {}, PROBE_TIMEOUT_MS);
      if (status !== 200 || body?.app !== APP || !isDeviceId(body.id)) return null;
      return {
        id: body.id,
        name: deviceName(body.name) ?? body.id.slice(0, 8),
        version: typeof body.version === "string" ? body.version : null,
        protocol: Number.isInteger(body.protocol) ? body.protocol : null
      };
    } catch {
      return null;
    }
  }
  async function discover() {
    const found = /* @__PURE__ */ new Map();
    const probed = /* @__PURE__ */ new Set();
    const schedule = limiter(PROBE_CONCURRENCY);
    const probe = (kind, url) => {
      if (probed.has(url)) return null;
      probed.add(url);
      return schedule(async () => {
        const answer = await hello(url);
        if (!answer || answer.id === identity.id) return;
        const device = found.get(answer.id) ?? { ...answer, routes: {} };
        device.routes[kind] ??= url;
        found.set(answer.id, device);
      });
    };
    const pairedProbes = readPeers(paths.peers).flatMap((peer) => ROUTE_KINDS.filter((kind) => peer.urls?.[kind]).map((kind) => probe(kind, peer.urls[kind])));
    const tailnet = tailnetStatus(run).then(async (status) => {
      if (status.available) await Promise.all(status.hosts.map((host) => probe("tailnet", `https://${host}:${SERVER_PORT}`)));
      return status;
    });
    const lan = browse({ options: mdns, durationMs: browseMs }).then(
      async (services) => {
        const others = services.filter((service) => service.id !== identity.id);
        await Promise.all(others.flatMap((service) => service.addresses.map((address) => probe("lan", `http://${address}:${service.port}`))));
        return { available: true };
      },
      (error) => ({ available: false, reason: "mdnsFailed", detail: error.message })
    );
    const [tailnetSource, lanSource] = await Promise.all([tailnet, lan, ...pairedProbes]);
    const at = now();
    for (const id of found.keys()) lastSeen.set(id, at);
    for (const peer of readPeers(paths.peers)) {
      const routes = { ...peer.urls, ...found.get(peer.id)?.routes };
      if (JSON.stringify(routes) !== JSON.stringify(peer.urls)) savePeer(paths.peers, { ...peer, urls: routes });
    }
    cache = { at, devices: found, sources: { tailnet: tailnetSource, lan: lanSource } };
    return cache;
  }
  const rediscover = () => discovering ??= discover().finally(() => discovering = null);
  const current = () => cache && now() - cache.at < DISCOVERY_TTL_MS ? cache : rediscover();
  const routesFor = async (peer) => (selectRoute(peer.urls) ? cache : await current())?.devices.get(peer.id)?.routes ?? peer.urls;
  function deviceRow(id, seen, peer) {
    const routes = seen?.routes ?? peer?.urls ?? {};
    return {
      id,
      name: seen?.name ?? peer.name,
      self: false,
      routes,
      route: selectRoute(routes)?.kind ?? null,
      version: seen?.version ?? null,
      protocol: seen?.protocol ?? null,
      paired: Boolean(peer),
      pairedAt: peer?.pairedAt ?? null,
      reachable: Boolean(seen),
      lastSeen: lastSeen.has(id) ? iso2(lastSeen.get(id)) : null
    };
  }
  function sourceView(source, t2) {
    if (source.available) return { available: true };
    return { available: false, reason: source.reason, message: t2(`fleet.source.${source.reason}`, { detail: source.detail ?? "" }) };
  }
  function view(found, t2) {
    const peers = readPeers(paths.peers);
    const ids = [.../* @__PURE__ */ new Set([...peers.map((peer) => peer.id), ...found.devices.keys()])];
    const others = ids.map((id) => deviceRow(id, found.devices.get(id), peers.find((peer) => peer.id === id)));
    others.sort((a, b) => Number(b.paired) - Number(a.paired) || a.name.localeCompare(b.name));
    const routes = ownUrls();
    const self = { id: identity.id, name: identity.name, self: true, routes, route: selectRoute(routes)?.kind ?? null, version: identity.version, protocol: PROTOCOL, paired: false, pairedAt: null, reachable: true, lastSeen: iso2(now()) };
    const exposure = Object.fromEntries(Object.entries(exposureState()).map(([kind, state]) => [kind, { ...state, error: state.error && t2(state.error.code, state.error.params) }]));
    return { devices: [self, ...others], sources: { tailnet: sourceView(found.sources.tailnet, t2), lan: sourceView(found.sources.lan, t2) }, exposure, discoveredAt: iso2(found.at) };
  }
  async function callPeer(peer, method, route, body, t2) {
    const target = selectRoute(await routesFor(peer));
    if (!target) return { unreachable: t2("fleet.reason.noRoute") };
    const headers = { authorization: `Bearer ${peer.token}`, "x-cache-notice-device": identity.id, ...body === void 0 ? {} : { "content-type": "application/json" } };
    try {
      return await getJson(`${target.url}/peer/v1/${route}`, { method, headers, body: body === void 0 ? void 0 : JSON.stringify(body) }, PEER_TIMEOUT_MS);
    } catch (error) {
      return { unreachable: networkReason(error, t2) };
    }
  }
  function remoteReason({ status, body }, t2) {
    if (typeof body?.code === "string" && REMOTE_MESSAGE.test(body.code) && hasMessage(body.code)) return t2(body.code, plainParams(body.params));
    return typeof body?.error === "string" ? body.error : `HTTP ${status}`;
  }
  const unknownKeysOf = (body) => Array.isArray(body?.unknownKeys) ? { unknownKeys: body.unknownKeys.filter((key) => typeof key === "string") } : {};
  function outcome2(peer, answer, t2) {
    const device = { id: peer.id, name: peer.name };
    if (answer.unreachable !== void 0) return { ...device, result: "unreachable", reason: answer.unreachable };
    if (answer.status === 200) return { ...device, result: "ok", settings: answer.body?.settings ?? null };
    return { ...device, result: "rejected", reason: remoteReason(answer, t2), ...unknownKeysOf(answer.body) };
  }
  function answerOrThrow(peer, answer, t2) {
    const result = outcome2(peer, answer, t2);
    if (result.result === "ok") return answer.body;
    if (result.result === "unreachable") throw new ApiError(502, "fleet.error.unreachable", { name: peer.name, reason: result.reason });
    const status = [400, 422].includes(answer.status) ? answer.status : answer.status < 500 ? 409 : 502;
    throw new ApiError(status, "fleet.error.peer", { name: peer.name, reason: result.reason }, unknownKeysOf(answer.body));
  }
  function pairedPeer(id) {
    const peer = isDeviceId(id) ? findPeer(paths.peers, id) : null;
    if (!peer) throw new ApiError(404, "fleet.error.notPaired");
    return peer;
  }
  function applySelf(patch, response, t2) {
    const device = { id: identity.id, name: identity.name, self: true };
    try {
      return { ...device, result: "ok", settings: save(patch, response) };
    } catch (error) {
      if (!(error instanceof SettingsError)) throw error;
      return { ...device, result: "rejected", reason: t2(error.code, error.params), ...error.unknownKeys ? { unknownKeys: error.unknownKeys } : {} };
    }
  }
  async function applyTo(target, patch, response, t2) {
    if (target === "self" || target === identity.id) return applySelf(patch, response, t2);
    const peer = isDeviceId(target) ? findPeer(paths.peers, target) : null;
    if (!peer) return { id: target, name: null, result: "rejected", reason: t2("fleet.error.notPaired") };
    return outcome2(peer, await callPeer(peer, "PATCH", "settings", { patch }, t2), t2);
  }
  async function fromEveryDevice(route, since, own, read, t2) {
    const query = since === null ? route : `${route}?since=${encodeURIComponent(iso2(since))}`;
    const peers = readPeers(paths.peers);
    const answers = await Promise.all(peers.map((peer) => callPeer(peer, "GET", query, void 0, t2)));
    const devices = [{ id: identity.id, name: identity.name, self: true, data: own }];
    const unreachable = [];
    answers.forEach((answer, index) => {
      const peer = peers[index];
      const data2 = answer.status === 200 ? read(answer.body) : null;
      if (data2 === null) unreachable.push({ id: peer.id, name: peer.name, reason: answer.unreachable ?? remoteReason(answer, t2) });
      else devices.push({ id: peer.id, name: peer.name, self: false, data: data2 });
    });
    return { devices, unreachable };
  }
  async function pair({ request, t: t2 }) {
    const body = await readJson(request);
    if (typeof body.code !== "string" || !PAIRING_CODE.test(body.code)) throw new ApiError(400, "fleet.error.code");
    const seen = isDeviceId(body.id) ? (await current()).devices.get(body.id) : null;
    if (!seen) throw new ApiError(404, "fleet.error.notFound");
    if (seen.protocol !== PROTOCOL) throw new ApiError(409, "fleet.error.protocol", { name: seen.name, protocol: String(seen.protocol), expected: String(PROTOCOL) });
    const target = selectRoute(seen.routes);
    let answer;
    try {
      const payload = { code: body.code, id: identity.id, name: identity.name, urls: ownUrls() };
      answer = await getJson(`${target.url}/peer/v1/pair`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }, PEER_TIMEOUT_MS);
    } catch (error) {
      throw new ApiError(502, "fleet.error.unreachable", { name: seen.name, reason: networkReason(error, t2) });
    }
    if (answer.status !== 200) answerOrThrow(seen, answer, t2);
    if (answer.body?.id !== seen.id || !isToken(answer.body.token)) throw new ApiError(502, "fleet.error.badAnswer", { name: seen.name });
    const peer = savePeer(paths.peers, {
      id: seen.id,
      name: deviceName(answer.body.name) ?? seen.name,
      urls: { ...routesFrom(answer.body.urls), ...seen.routes },
      token: answer.body.token,
      pairedAt: iso2(now())
    });
    return { device: deviceRow(peer.id, seen, peer) };
  }
  return {
    "GET api/fleet": async ({ t: t2 }) => view(await current(), t2),
    "POST api/fleet/discover": async ({ t: t2 }) => view(await rediscover(), t2),
    "POST api/fleet/pair": pair,
    "DELETE api/fleet/peers/:id": async ({ params, t: t2 }) => {
      const peer = pairedPeer(params.id);
      const result = outcome2(peer, await callPeer(peer, "DELETE", "pair", void 0, t2), t2);
      forgetPeer(paths.peers, peer.id);
      return { removed: true, peer: result.result, ...result.reason === void 0 ? {} : { reason: result.reason } };
    },
    "GET api/fleet/peers/:id/settings": async ({ params, t: t2 }) => {
      const peer = pairedPeer(params.id);
      return answerOrThrow(peer, await callPeer(peer, "GET", "settings", void 0, t2), t2);
    },
    "PATCH api/fleet/peers/:id/settings": async ({ request, params, t: t2 }) => {
      const peer = pairedPeer(params.id);
      const { patch } = await readJson(request);
      return answerOrThrow(peer, await callPeer(peer, "PATCH", "settings", { patch }, t2), t2);
    },
    "GET api/fleet/peers/:id/status": async ({ params, t: t2 }) => {
      const peer = pairedPeer(params.id);
      const answer = await callPeer(peer, "GET", "status", void 0, t2);
      if (answer.status === 404) throw new ApiError(409, "fleet.error.noStatus", { name: peer.name });
      return answerOrThrow(peer, answer, t2);
    },
    "POST api/fleet/apply": async ({ request, response, t: t2 }) => {
      const { targets, patch } = await readJson(request);
      if (!Array.isArray(targets) || targets.length === 0 || !targets.every((target) => typeof target === "string") || new Set(targets).size !== targets.length) {
        throw new ApiError(400, "fleet.error.targets");
      }
      return { results: await Promise.all(targets.map((target) => applyTo(target, patch, response, t2))) };
    },
    "GET api/fleet/history": async ({ url, settings, t: t2 }) => {
      const since = sinceParam(url);
      const read = (body) => Array.isArray(body?.entries) ? { entries: body.entries.filter(validEntry), recordedFrom: validRecordedFrom(body.recordedFrom) } : null;
      const own = readHistory(paths.history, since, identity.id);
      const { devices, unreachable } = await fromEveryDevice("history", since, { ...own, recordedFrom: settings.history ? own.recordedFrom : null }, read, t2);
      const merged = devices.flatMap(({ id, name, data: data2 }) => data2.entries.map((entry) => ({ ...entry, device: id, deviceName: name, causeText: causeTextOrUnknown(entry.cause, settings.language) }))).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
      const { entries, gateway } = await enrichHistory(merged, since, (ids, from) => zgap.lookup(settings.zgap.url, ids, from));
      return { entries, devices: devices.map(({ id, name, self, data: data2 }) => ({ id, name, self, entries: data2.entries.length, recordedFrom: data2.recordedFrom })), unreachable, gateway: withReasonText(gateway, t2) };
    },
    "GET api/fleet/counts": async ({ url, t: t2 }) => {
      const since = sinceParam(url);
      const read = (body) => typeof body?.counts === "object" && body.counts !== null ? { counts: validCounts(body.counts), countedFrom: validCountedFrom(body.countedFrom) } : null;
      const { devices, unreachable } = await fromEveryDevice("counts", since, readCounts(paths.counts, since), read, t2);
      const total = {};
      for (const { data: data2 } of devices) {
        for (const [hour, bucket] of Object.entries(data2.counts)) {
          const sum = total[hour] ?? { responses: 0, breaks: 0 };
          total[hour] = { responses: sum.responses + bucket.responses, breaks: sum.breaks + bucket.breaks };
        }
      }
      return { devices: devices.map(({ id, name, self, data: data2 }) => ({ id, name, self, ...data2 })), total, unreachable };
    },
    "GET api/fleet/sessions": async ({ url, settings, t: t2 }) => {
      const target = url.searchParams.get("device") || null;
      const includeSelf = target === null || target === "self" || target === identity.id;
      const peers = target === null ? readPeers(paths.peers) : includeSelf ? [] : [pairedPeer(target)];
      const devices = includeSelf ? [{ id: identity.id, name: identity.name, self: true, data: { sessions: listSessions(paths.sessions, { now, prune: true }), defaults: sessionDefaults(settings) } }] : [];
      const answers = await Promise.all(peers.map((peer) => callPeer(peer, "GET", "sessions", void 0, t2)));
      const unreachable = [];
      answers.forEach((answer, index) => {
        const peer = peers[index];
        if (answer.status === 200) {
          const data2 = readRemoteSessions(answer.body);
          if (data2) devices.push({ id: peer.id, name: peer.name, self: false, data: data2 });
          else unreachable.push({ id: peer.id, name: peer.name, reason: t2("fleet.error.badAnswer", { name: peer.name }) });
        } else if (answer.status === 404) {
          unreachable.push({ id: peer.id, name: peer.name, reason: t2("fleet.reason.noSessions") });
        } else {
          unreachable.push({ id: peer.id, name: peer.name, reason: answer.unreachable ?? remoteReason(answer, t2) });
        }
      });
      const sessions = devices.flatMap(({ id, name, self, data: data2 }) => data2.sessions.map((session) => ({ ...session, device: id, deviceName: name, self }))).sort((a, b) => sessionSortTime(b) - sessionSortTime(a) || a.deviceName.localeCompare(b.deviceName) || a.id.localeCompare(b.id));
      return {
        sessions,
        devices: devices.map(({ id, name, self, data: data2 }) => ({ id, name, self, sessions: data2.sessions.length, defaults: data2.defaults })),
        unreachable
      };
    },
    "PATCH api/fleet/sessions/:device/:id": async ({ request, params, t: t2 }) => {
      if (!isSessionId(params.id)) throw new SettingsError("error.sessionId");
      const { patch } = await readJson(request);
      if (params.device === "self" || params.device === identity.id) {
        writeSessionOverrides(paths.sessions, params.id, patch, { now });
        return { session: { ...readSession(paths.sessions, params.id), device: identity.id, deviceName: identity.name, self: true } };
      }
      const peer = pairedPeer(params.device);
      const answer = await callPeer(peer, "PATCH", `sessions/${encodeURIComponent(params.id)}`, { patch }, t2);
      if (answer.status === 404) throw new ApiError(409, "fleet.error.noSessions", { name: peer.name });
      const body = answerOrThrow(peer, answer, t2);
      const session = validRemoteSession(body?.session);
      if (!session) throw new ApiError(502, "fleet.error.badAnswer", { name: peer.name });
      return { session: { ...session, device: peer.id, deviceName: peer.name, self: false } };
    },
    "POST api/pairing-code": () => ({ ...pairing.issue(), name: identity.name, exposed: Object.keys(ownUrls()).length > 0 })
  };
}

// src/server/run.mjs
var DATA_POLL_MS = 6e4;
var logLine = (message) => console.error(`${(/* @__PURE__ */ new Date()).toISOString()} ${message}`);
var hostDeviceName = (hostname = os5.hostname()) => deviceName(hostname.replace(/\.local$/i, "")) ?? "cache-notice";
async function startServer({
  paths,
  root: root2,
  port: port2,
  lanPort: lanPort2 = LAN_PORT,
  lanHost = "0.0.0.0",
  name = hostDeviceName(),
  system = systemContext(),
  pollMs = DATA_POLL_MS,
  onGone = () => {
  },
  log = logLine,
  fetch: fetch2 = globalThis.fetch,
  mdns = {},
  browseMs,
  now = Date.now
}) {
  const device = ensureDevice(paths);
  const version = pluginVersion(root2);
  const identity = { id: device.id, name, version };
  const run = system.run ?? runCommandAsync;
  const pairing = createPairing({ now });
  let exposure = null;
  const save = (patch, response) => {
    const settings = saveSettings(paths.settings, patch);
    response.once("finish", () => exposure.reconcile());
    return settings;
  };
  const ownUrls = () => exposure.ownUrls();
  const status = () => ({ version, root: root2, settings: paths.settings, t3: t3Status({ home: system.home, platform: system.platform }) });
  const handlePeer = createPeerApi({ identity, paths, pairing, ownUrls, save, status, now });
  const zgap = createZgap({ paths, fetch: fetch2, now, log });
  const fleet = createFleet({ identity, paths, pairing, ownUrls, exposureState: () => exposure.state(), save, run, fetch: fetch2, mdns, browseMs, zgap, now });
  const server = createLocalServer({
    device,
    paths,
    webRoot: path10.join(root2, "dist", "web"),
    status,
    handlePeer,
    fleet,
    zgap,
    save,
    now
  });
  const bound = await listen(server, port2, "127.0.0.1");
  exposure = createExposure({ paths, identity, port: bound, lanPort: lanPort2, lanHost, mdns, run, handlePeer, log });
  writeFileAtomic(paths.serverState, `${JSON.stringify({ pid: process.pid, root: root2, version, port: bound, startedAt: (/* @__PURE__ */ new Date()).toISOString() }, null, 2)}
`);
  exposure.reconcile();
  let watcher = null;
  let cleaning = false;
  const stop = async () => {
    clearInterval(watcher);
    zgap.stop();
    await exposure.stop();
    if (readServerState(paths)?.pid === process.pid) fs12.rmSync(paths.serverState, { force: true });
    await close(server, { force: true });
  };
  watcher = setInterval(async () => {
    if (cleaning || fs12.existsSync(paths.currentRoot)) return;
    cleaning = true;
    try {
      const service = createService({ ...system, paths });
      if (service?.owned()) {
        await exposure.removeTailnetForUninstall();
        service.unregister({ self: true });
      } else log(`cache-notice self-cleanup: the registered service does not run ${paths.serverLauncher}, so the service and the tailscale serve entry are left alone`);
    } catch (error) {
      log(`cache-notice self-cleanup failed, trying again in ${pollMs / 1e3} s: ${errorText(error)}`);
      cleaning = false;
      return;
    }
    await stop();
    onGone();
  }, pollMs);
  return { port: bound, urlKey: device.urlKey, id: device.id, version, stop, settled: () => exposure.settled() };
}

// src/server/main.mjs
var data = optionValue(process.argv, "--data");
var port = Number(optionValue(process.argv, "--port") ?? SERVER_PORT);
var lanPort = Number(optionValue(process.argv, "--lan-port") ?? LAN_PORT);
var logFile = optionValue(process.argv, "--log");
var validPort = (value) => Number.isInteger(value) && value >= 0 && value <= 65535;
if (data === null || !validPort(port) || !validPort(lanPort)) {
  console.error("usage: server.mjs --data <dir> [--port <port>] [--lan-port <port>] [--log <file>]");
  process.exit(2);
}
var appendLine = (line) => {
  try {
    fs13.appendFileSync(logFile, `${line}
`, { mode: 384 });
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
};
var output2 = (print) => (message) => {
  const line = `${(/* @__PURE__ */ new Date()).toISOString()} ${message}`;
  if (logFile === null || !appendLine(line)) print(line);
};
var info = output2(console.log);
var fail = output2(console.error);
if (logFile !== null) process.on("uncaughtExceptionMonitor", (error) => fail(errorText(error)));
var root = findPluginRoot(moduleDir(import.meta.url));
try {
  const running = await startServer({ paths: dataPaths(data), root, port, lanPort, log: fail, onGone: () => process.exit(0) });
  info(`cache-notice ${running.version} listening on 127.0.0.1:${running.port}`);
  const shutdown = () => running.stop().then(() => process.exit(0));
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} catch (error) {
  fail(`cache-notice could not start on 127.0.0.1:${port}: ${error.message}`);
  process.exit(1);
}
