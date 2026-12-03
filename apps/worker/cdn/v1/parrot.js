// ../../node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function e(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var t = {}, n = [], r = () => {}, i = () => !1, a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), o = (e) => e.startsWith("onUpdate:"), s = Object.assign, c = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ee = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), te = 1e4, ne = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > te && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, re = /-\w/g, T = /* @__PURE__ */ ne((e) => e.replace(re, (e) => e.slice(1).toUpperCase())), ie = /\B([A-Z])/g, E = /* @__PURE__ */ ne((e) => e.replace(ie, "-$1").toLowerCase()), ae = /* @__PURE__ */ ne((e) => e.charAt(0).toUpperCase() + e.slice(1)), oe = /* @__PURE__ */ ne((e) => e ? `on${ae(e)}` : ""), D = (e, t) => !Object.is(e, t), O = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, se = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ce = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, le = (e) => {
	let t = g(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, ue, de = () => ue ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function fe(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? ge(r) : fe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var pe = /;(?![^(]*\))/g, me = /:([^]+)/, he = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ge(e) {
	let t = {};
	return e.replace(he, (e) => e.startsWith("/*") ? "" : e).split(pe).forEach((e) => {
		if (e) {
			let n = e.split(me);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function _e(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = _e(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var ve = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", ye = /* @__PURE__ */ e(ve);
ve + "";
function be(e) {
	return !!e || e === "";
}
function xe(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Te(e[i], t[i], n);
	return r;
}
function Se(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Te(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Ce(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? Se(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !Te(e[r], t[r], n)) return !1;
	}
	return Ee(e) === Ee(t);
}
function we(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Te(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? we(e, t, n, xe) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : we(e, t, n, Ce) : String(e) === String(t))));
}
function Ee(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var De = (e) => !!(e && e.__v_isRef === !0), k = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? De(e) ? k(e.value) : JSON.stringify(e, Oe, 2) : String(e), Oe = (e, t) => De(t) ? Oe(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[ke(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => ke(e)) } : _(t) ? ke(t) : v(t) && !d(t) && !C(t) ? String(t) : t, ke = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, A, Ae = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && A && (A.active ? (this.parent = A, this.index = (A.scopes || (A.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = A;
			try {
				return A = this, e();
			} finally {
				A = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = A, A = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (A === this) A = this.prevScope;
			else {
				let e = A;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function je() {
	return A;
}
var j, Me = /* @__PURE__ */ new WeakSet(), Ne = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, A && (A.active ? A.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Me.has(this) && (Me.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Le(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Xe(this), Be(this);
		let e = j, t = Ke;
		j = this, Ke = !0;
		try {
			return this.fn();
		} finally {
			Ve(this), j = e, Ke = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) We(e);
			this.deps = this.depsTail = void 0, Xe(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Me.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		He(this) && this.run();
	}
	get dirty() {
		return He(this);
	}
}, Pe = 0, Fe, Ie;
function Le(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ie, Ie = e) : (e.next = Fe, Fe = e);
}
function Re() {
	Pe++;
}
function ze() {
	if (--Pe > 0) return;
	if (Ie) {
		let e = Ie;
		for (Ie = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Fe;) {
		let t = Fe;
		for (Fe = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function Be(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ve(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), We(r), Ge(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function He(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Ue(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Ue(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ze) || (e.globalVersion = Ze, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !He(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = j, r = Ke;
	j = e, Ke = !0;
	try {
		Be(e);
		let n = e.fn(e._value);
		(t.version === 0 || D(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		j = n, Ke = r, Ve(e), e.flags &= -3;
	}
}
function We(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) We(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ge(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var Ke = !0, qe = [];
function Je() {
	qe.push(Ke), Ke = !1;
}
function Ye() {
	let e = qe.pop();
	Ke = e === void 0 || e;
}
function Xe(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = j;
		j = void 0;
		try {
			t();
		} finally {
			j = e;
		}
	}
}
var Ze = 0, Qe = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, $e = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!j || !Ke || j === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== j) t = this.activeLink = new Qe(j, this), j.deps ? (t.prevDep = j.depsTail, j.depsTail.nextDep = t, j.depsTail = t) : j.deps = j.depsTail = t, et(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = j.depsTail, t.nextDep = void 0, j.depsTail.nextDep = t, j.depsTail = t, j.deps === t && (j.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ze++, this.notify(e);
	}
	notify(e) {
		Re();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			ze();
		}
	}
};
function et(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) et(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var tt = /* @__PURE__ */ new WeakMap(), nt = /* @__PURE__ */ Symbol(""), rt = /* @__PURE__ */ Symbol(""), it = /* @__PURE__ */ Symbol("");
function M(e, t, n) {
	if (Ke && j) {
		let t = tt.get(e);
		t || tt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new $e()), r.map = t, r.key = n), r.track();
	}
}
function at(e, t, n, r, i, a) {
	let o = tt.get(e);
	if (!o) {
		Ze++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Re(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === it || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(it)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(nt)), f(e) && s(o.get(rt)));
				break;
			case "delete":
				i || (s(o.get(nt)), f(e) && s(o.get(rt)));
				break;
			case "set": f(e) && s(o.get(nt));
		}
	}
	ze();
}
function ot(e) {
	let t = /* @__PURE__ */ P(e);
	return t === e || (M(t, "iterate", it), /* @__PURE__ */ N(e)) ? t : /* @__PURE__ */ Gt(e) ? /* @__PURE__ */ Wt(e) ? t.map((e) => Jt(F(e))) : t.map(Jt) : t.map(F);
}
function st(e) {
	return M(e = /* @__PURE__ */ P(e), "iterate", it), e;
}
function ct(e, t) {
	return /* @__PURE__ */ Gt(e) ? Jt(/* @__PURE__ */ Wt(e) ? F(t) : t) : F(t);
}
var lt = {
	__proto__: null,
	[Symbol.iterator]() {
		return ut(this, Symbol.iterator, (e) => ct(this, e));
	},
	concat(...e) {
		return ot(this).concat(...e.map((e) => d(e) ? ot(e) : e));
	},
	entries() {
		return ut(this, "entries", (e) => (e[1] = ct(this, e[1]), e));
	},
	every(e, t) {
		return pt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return pt(this, "filter", e, t, (e) => e.map((e) => ct(this, e)), arguments);
	},
	find(e, t) {
		return pt(this, "find", e, t, (e) => ct(this, e), arguments);
	},
	findIndex(e, t) {
		return pt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return pt(this, "findLast", e, t, (e) => ct(this, e), arguments);
	},
	findLastIndex(e, t) {
		return pt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return pt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return ht(this, "includes", e);
	},
	indexOf(...e) {
		return ht(this, "indexOf", e);
	},
	join(e) {
		return ot(this).join(e);
	},
	lastIndexOf(...e) {
		return ht(this, "lastIndexOf", e);
	},
	map(e, t) {
		return pt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return gt(this, "pop");
	},
	push(...e) {
		return gt(this, "push", e);
	},
	reduce(e, ...t) {
		return mt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return mt(this, "reduceRight", e, t);
	},
	shift() {
		return gt(this, "shift");
	},
	some(e, t) {
		return pt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return gt(this, "splice", e);
	},
	toReversed() {
		return ot(this).toReversed();
	},
	toSorted(e) {
		return ot(this).toSorted(e);
	},
	toSpliced(...e) {
		return ot(this).toSpliced(...e);
	},
	unshift(...e) {
		return gt(this, "unshift", e);
	},
	values() {
		return ut(this, "values", (e) => ct(this, e));
	}
};
function ut(e, t, n) {
	let r = st(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ N(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => dt(a.next(), n), i !== ft[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => dt(a._next(), n);
	}
	return a;
}
function dt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var ft = Array.prototype;
function pt(e, t, n, r, i, a) {
	let o = st(e), s = o !== e && !/* @__PURE__ */ N(e), c = o[t];
	if (c !== ft[t]) {
		let t = c.apply(e, a);
		return s ? F(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, ct(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function mt(e, t, n, r) {
	let i = st(e), a = i !== e && !/* @__PURE__ */ N(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = ct(e, t)), n.call(this, t, ct(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? ct(e, c) : c;
}
function ht(e, t, n) {
	let r = /* @__PURE__ */ P(e);
	M(r, "iterate", it);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Kt(n[0]) ? (n[0] = /* @__PURE__ */ P(n[0]), r[t](...n)) : i;
}
function gt(e, t, n = []) {
	Je(), Re();
	let r = (/* @__PURE__ */ P(e))[t].apply(e, n);
	return ze(), Ye(), r;
}
var _t = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), vt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function yt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ P(this);
	return M(t, "has", e), t.hasOwnProperty(e);
}
var bt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Rt : Lt : i ? It : Ft).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = lt[t])) return e;
			if (t === "hasOwnProperty") return yt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ I(e) ? e : n);
		if ((_(t) ? vt.has(t) : _t(t)) || (r || M(e, "get", t), i)) return o;
		if (/* @__PURE__ */ I(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Ht(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Ht(o) : /* @__PURE__ */ Bt(o) : o;
	}
}, xt = class extends bt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Gt(i);
			if (!/* @__PURE__ */ N(n) && !/* @__PURE__ */ Gt(n) && (i = /* @__PURE__ */ P(i), n = /* @__PURE__ */ P(n)), !a && /* @__PURE__ */ I(i) && !/* @__PURE__ */ I(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ I(e) ? e : r);
		return e === /* @__PURE__ */ P(r) && s && (o ? D(n, i) && at(e, "set", t, n, i) : at(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && at(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && vt.has(t) || M(e, "has", t), n;
	}
	ownKeys(e) {
		return M(e, "iterate", d(e) ? "length" : nt), Reflect.ownKeys(e);
	}
}, St = class extends bt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, Ct = /* @__PURE__ */ new xt(), wt = /* @__PURE__ */ new St(), Tt = /* @__PURE__ */ new xt(!0), Et = (e) => e, Dt = (e) => Reflect.getPrototypeOf(e);
function Ot(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ P(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Et : t ? Jt : F;
		return !t && M(a, "iterate", l ? rt : nt), s(Object.create(u), { next() {
			let { value: e, done: t } = u.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: c ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function kt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function At(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ P(r), a = /* @__PURE__ */ P(n);
			e || (D(n, a) && M(i, "get", n), M(i, "get", a));
			let { has: o } = Dt(i), s = t ? Et : e ? Jt : F;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && M(/* @__PURE__ */ P(t), "iterate", nt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ P(n), i = /* @__PURE__ */ P(t);
			return e || (D(t, i) && M(r, "has", t), M(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ P(a), s = t ? Et : e ? Jt : F;
			return !e && M(o, "iterate", nt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: kt("add"),
		set: kt("set"),
		delete: kt("delete"),
		clear: kt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ P(this), r = Dt(n), i = /* @__PURE__ */ P(e), a = !t && !/* @__PURE__ */ N(e) && !/* @__PURE__ */ Gt(e) ? i : e;
			return r.has.call(n, a) || D(e, a) && r.has.call(n, e) || D(i, a) && r.has.call(n, i) || (n.add(a), at(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ N(n) || /* @__PURE__ */ Gt(n) || (n = /* @__PURE__ */ P(n));
			let r = /* @__PURE__ */ P(this), { has: i, get: a } = Dt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ P(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? D(n, s) && at(r, "set", e, n, s) : at(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ P(this), { has: n, get: r } = Dt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ P(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && at(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ P(this), t = e.size !== 0, n = e.clear();
			return t && at(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Ot(r, e, t);
	}), n;
}
function jt(e, t) {
	let n = At(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var Mt = { get: /* @__PURE__ */ jt(!1, !1) }, Nt = { get: /* @__PURE__ */ jt(!1, !0) }, Pt = { get: /* @__PURE__ */ jt(!0, !1) }, Ft = /* @__PURE__ */ new WeakMap(), It = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ new WeakMap();
function zt(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
	return /* @__PURE__ */ Gt(e) ? e : Ut(e, !1, Ct, Mt, Ft);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return Ut(e, !1, Tt, Nt, It);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return Ut(e, !0, wt, Pt, Lt);
}
function Ut(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = zt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return /* @__PURE__ */ Gt(e) ? /* @__PURE__ */ Wt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function N(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ P(t) : e;
}
function qt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && se(e, "__v_skip", !0), e;
}
var F = (e) => v(e) ? /* @__PURE__ */ Bt(e) : e, Jt = (e) => v(e) ? /* @__PURE__ */ Ht(e) : e;
// @__NO_SIDE_EFFECTS__
function I(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function L(e) {
	return Yt(e, !1);
}
function Yt(e, t) {
	return /* @__PURE__ */ I(e) ? e : new Xt(e, t);
}
var Xt = class {
	constructor(e, t) {
		this.dep = new $e(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ P(e), this._value = t ? e : F(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ N(e) || /* @__PURE__ */ Gt(e);
		e = n ? e : /* @__PURE__ */ P(e), D(e, t) && (this._rawValue = e, this._value = n ? e : F(e), this.dep.trigger());
	}
};
function R(e) {
	return /* @__PURE__ */ I(e) ? e.value : e;
}
var Zt = {
	get: (e, t, n) => t === "__v_raw" ? e : R(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ I(i) && !/* @__PURE__ */ I(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Qt(e) {
	return /* @__PURE__ */ Wt(e) ? e : new Proxy(e, Zt);
}
var $t = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new $e(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ze - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && j !== this) return Le(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Ue(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function en(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new $t(r, i, n);
}
var tn = {}, nn = /* @__PURE__ */ new WeakMap(), rn = void 0;
function an(e, t = !1, n = rn) {
	if (n) {
		let t = nn.get(n);
		t || nn.set(n, t = []), t.push(e);
	}
}
function on(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ N(e) || o === !1 || o === 0 ? sn(e, 1) : sn(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ I(e) ? (g = () => e.value, y = /* @__PURE__ */ N(e)) : /* @__PURE__ */ Wt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Wt(e) || /* @__PURE__ */ N(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ I(e)) return e.value;
		if (/* @__PURE__ */ Wt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			Je();
			try {
				_();
			} finally {
				Ye();
			}
		}
		let t = rn;
		rn = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			rn = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? 1e400 : o;
		g = () => sn(e(), t);
	}
	let x = je(), S = () => {
		m.stop(), x && x.active && c(x.effects, m);
	};
	if (s && n) {
		let e = n;
		n = (...t) => {
			try {
				return e(...t);
			} finally {
				S();
			}
		};
	}
	let C = b ? Array(e.length).fill(tn) : tn, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => D(e, C[t])) : D(t, C))) {
					let e = rn;
					Je();
					try {
						_ && _(), rn = m;
						let e = [
							t,
							C === tn ? void 0 : b && C[0] === tn ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						rn = e, Ye();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Ne(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => an(e, !1, m), _ = m.onStop = () => {
		let e = nn.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			nn.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function sn(e, t = 1e400, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ I(e)) sn(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) sn(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		sn(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) sn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && sn(e[r], t, n);
	}
	return e;
}
// ../../node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function cn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		ln(e, t, n);
	}
}
function z(e, t, n, r) {
	if (h(e)) {
		let i = cn(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			ln(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(z(e[a], t, n, r));
		return i;
	}
}
function ln(e, n, r, i = !0, a = !1) {
	let o = n ? n.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = n && n.appContext.config || t;
	if (n) {
		let t = n.parent, i = n.proxy, o = `https://vuejs.org/error-reference/#runtime-${r}`;
		for (; t;) {
			let n = t.ec;
			if (n && !t.isUnmounted && (!a || t.scope.active)) {
				for (let t = 0; t < n.length; t++) if (n[t](e, i, o) === !1) return;
			}
			t = t.parent;
		}
		if (s) {
			Je(), cn(s, null, 10, [
				e,
				i,
				o
			]), Ye();
			return;
		}
	}
	un(e, r, o, i, c);
}
function un(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var B = [], dn = -1, fn = [], pn = null, mn = 0, hn = /* @__PURE__ */ Promise.resolve(), gn = null;
function _n(e) {
	let t = gn || hn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function vn(e) {
	let t = dn + 1, n = B.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = B[r], a = En(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function yn(e) {
	if (!(e.flags & 1)) {
		let t = En(e), n = B[B.length - 1];
		!n || !(e.flags & 2) && t >= En(n) ? B.push(e) : B.splice(vn(t), 0, e), e.flags |= 1, bn();
	}
}
function bn() {
	gn ||= hn.then(Dn);
}
function xn(e) {
	if (!d(e)) pn && e.id === -1 ? pn.splice(mn + 1, 0, e) : e.flags & 1 || (fn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) fn.push(e[t]);
	bn();
}
function Sn(e, t, n, r = dn + 1) {
	for (; r < B.length; r++) {
		let n = B[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			B.splice(r, 1), r = e ? r - 1 : dn, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Cn(e, t, n = 0) {
	if (fn.length) {
		let e = fn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < fn.length; i++) {
				let a = fn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? fn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => En(e) - En(t));
		if (fn.length = r, pn) {
			for (let e = 0; e < i.length; e++) pn.push(i[e]);
			return;
		}
		for (pn = i, mn = 0; mn < pn.length; mn++) {
			let e = pn[mn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		pn = null, mn = 0;
	}
}
var wn = !1;
function Tn(e, t) {
	if (wn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(fn);
	e(), wn = !0;
	try {
		Sn(void 0, t), Cn(void 0, n, t);
	} finally {
		wn = !1;
	}
}
var En = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function Dn(e) {
	try {
		for (dn = 0; dn < B.length; dn++) {
			let e = B[dn];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), cn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; dn < B.length; dn++) {
			let e = B[dn];
			e && (e.flags &= -2);
		}
		dn = -1, B.length = 0, Cn(e), gn = null, (B.length || fn.length) && Dn(e);
	}
}
var V = null, On = null;
function kn(e) {
	let t = V;
	return V = e, On = e && e.type.__scopeId || null, t;
}
function An(e, t = V, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && qi(-1);
		let i = kn(t), a = Wi.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Wi.length; e > a; e--) Gi();
			kn(i), r._d && qi(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function jn(e, n) {
	if (V === null) return e;
	let r = Oa(V), i = e.dirs ||= [];
	for (let e = 0; e < n.length; e++) {
		let [a, o, s, c = t] = n[e];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && sn(o), i.push({
			dir: a,
			instance: r,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function Mn(e, t, n, r) {
	let i = e;
	if (r === "beforeMount") e._mount = e;
	else if (r === "beforeUpdate") {
		let n = t && t._mount;
		n && (n._latest = e, e._mount = n);
	} else if (r === "mounted") {
		let t = e._latest;
		e._mount = e._latest = void 0, t && (i = t, t._mount = void 0);
	}
	let a = i.dirs, o = t && t.dirs;
	for (let c = 0; c < a.length; c++) {
		let l = a[c];
		o ? l.oldValue = o[c].value : r === "mounted" && l.oldValue !== void 0 && (l = s({}, l, { oldValue: void 0 }));
		let u = l.dir[r];
		u && (Je(), z(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ye());
	}
}
function Nn(e, t) {
	if (Q) {
		let n = Q.provides, r = Q.parent && Q.parent.provides;
		r === n && (n = Q.provides = Object.create(r)), n[e] = t;
	}
}
function Pn(e, t, n = !1) {
	let r = ma();
	if (r || Zr) {
		let i = Zr ? Zr._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var Fn = /* @__PURE__ */ Symbol.for("v-scx"), In = () => Pn(Fn);
function Ln(e, t, n) {
	return Rn(e, t, n);
}
function Rn(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (ba) {
		if (c === "sync") {
			let e = In();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = Q;
	u.call = (e, t, n) => z(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, W(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : yn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = on(e, n, u);
	return ba && (f ? f.push(h) : d && h()), h;
}
function zn(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? Bn(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = _a(this), s = Rn(i, a.bind(r), n);
	return o(), s;
}
function Bn(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Vn = /* @__PURE__ */ Symbol("_vte"), Hn = (e) => e.__isTeleport, Un = /* @__PURE__ */ Symbol("_leaveCb"), Wn = /* @__PURE__ */ Symbol("_enterCb");
function Gn() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return gr(() => {
		e.isMounted = !0;
	}), yr(() => {
		e.isUnmounting = !0;
	}), e;
}
var H = [Function, Array], Kn = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: H,
	onEnter: H,
	onAfterEnter: H,
	onEnterCancelled: H,
	onBeforeLeave: H,
	onLeave: H,
	onAfterLeave: H,
	onLeaveCancelled: H,
	onBeforeAppear: H,
	onAppear: H,
	onAfterAppear: H,
	onAppearCancelled: H
};
function qn(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== K) {
			t = n;
			break;
		}
	}
	return t;
}
function Jn(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function Yn(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = Jn(n, e), S = (e, t) => {
		e && z(e, r, 9, t);
	}, C = (e, t) => {
		let n = t[1];
		S(e, t), d(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, w = {
		mode: a,
		persisted: o,
		beforeEnter(t) {
			let r = s;
			if (!n.isMounted) {
				if (i) r = g || s;
				else return;
			}
			t[Un] && t[Un](!0);
			let a = x[b];
			if (a && Zi(e, a)) {
				let e = a.el[Un];
				if (!e) {
					let t = $n(a);
					e = t && t.el[Un];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(e) {
			if (e[Un]) {
				w.delayedLeave && w.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = _ || c, r = v || l, a = y || u;
				else return;
			}
			let o = !1;
			e[Wn] = (t) => {
				o || (o = !0, S(t ? a : r, [e]), w.delayedLeave && w.delayedLeave(), e[Wn] = void 0);
			};
			let s = e[Wn].bind(null, !1);
			t ? C(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Wn] && t[Wn](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[Un] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[Un] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[Un].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let i = Yn(e, t, n, r);
			return i.afterLeave = () => {
				w.afterLeave && w.afterLeave();
			}, i.delayLeave = (e, t, n) => {
				w.delayLeave ? w.delayLeave(e, t, n) : n();
			}, i.delayedLeave = () => {
				w.delayedLeave && w.delayedLeave();
			}, i;
		}
	};
	return w;
}
function Xn(e) {
	if (!cr(e)) return Hn(e.type) && e.children ? qn(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function Zn(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		Zn(Hn(n.type) && Xn(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && Zn(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === G && d(e.children)) {
		let n = ii(e.children, !1);
		n && Zn(n, t);
	}
}
function Qn(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === G ? (o.patchFlag & 128 && i++, r = r.concat(Qn(o.children, t, s))) : (t || o.type !== K) && r.push(s == null ? o : na(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function $n(e) {
	if (e.component) return $n(e.component.subTree);
	if (e.type === G) {
		let t = d(e.children) && ii(e.children, !1);
		return t ? $n(t) : void 0;
	}
	if (e.type !== K) return e;
}
// @__NO_SIDE_EFFECTS__
function er(e, t) {
	return h(e) ? /* @__PURE__ */ s({ name: e.name }, t, { setup: e }) : e;
}
function tr() {
	let e = ma();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function nr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function rr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var ir = /* @__PURE__ */ new WeakMap();
function ar(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => ar(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (sr(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && ar(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? Oa(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ P(v), b = v === t ? i : (e) => !rr(_, e) && u(y, e), x = (e, t) => !(t && rr(_, t));
	if (m != null && m !== p) {
		if (or(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ I(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) cn(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ I(p);
		if (t || n) {
			let i = () => {
				if (e.f) {
					let n = t ? b(p) ? v[p] : _[p] : x(p) || !e.k ? p.value : _[e.k];
					if (o) d(n) && c(n, s);
					else if (d(n)) n.includes(s) || n.push(s);
					else if (t) _[p] = [s], b(p) && (v[p] = _[p]);
					else {
						let t = [s];
						x(p, e.k) && (p.value = t), e.k && (_[e.k] = t);
					}
				} else t ? (_[p] = l, b(p) && (v[p] = l)) : n && (x(p, e.k) && (p.value = l), e.k && (_[e.k] = l));
			};
			if (l) {
				let t = () => {
					i(), ir.delete(e);
				};
				t.id = -1, ir.set(e, t), W(t, r);
			} else or(e), i();
		}
	}
}
function or(e) {
	let t = ir.get(e);
	t && (t.flags |= 8, ir.delete(e));
}
de().requestIdleCallback, de().cancelIdleCallback;
var sr = (e) => !!e.type.__asyncLoader, cr = (e) => e.type.__isKeepAlive;
function lr(e, t) {
	dr(e, "a", t);
}
function ur(e, t) {
	dr(e, "da", t);
}
function dr(e, t, n = Q) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (pr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) cr(e.parent.vnode) && fr(r, t, n, e), e = e.parent;
	}
}
function fr(e, t, n, r) {
	let i = pr(t, e, r, !0), a = pr("um", () => c(r[t], i), n);
	a.flags = 16;
}
function pr(e, t, n = Q, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Je();
			let i = _a(n), a = z(t, n, e, r);
			return i(), Ye(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var mr = (e) => (t, n = Q) => {
	ba && e !== "sp" || pr(e, (...e) => t(...e), n);
}, hr = mr("bm"), gr = mr("m"), _r = mr("bu"), vr = mr("u"), yr = mr("bum"), br = mr("um"), xr = mr("sp"), Sr = mr("rtg"), Cr = mr("rtc");
function wr(e, t = Q) {
	pr("ec", e, t);
}
var Tr = /* @__PURE__ */ Symbol.for("v-ndc");
function Er(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Wt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ N(e), s = /* @__PURE__ */ Gt(e), e = st(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Jt(F(e[n])) : F(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (v(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
function Dr(e, t, n, r, i, a) {
	if (n ??= {}, V.ce || V.parent && sr(V.parent) && V.parent.ce) {
		let e = a != null && n.key == null ? s({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), J(), Yi(G, null, [Z("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let c = Wi.length;
	J();
	let l;
	try {
		let i = o && Or(o(n)), s = n.key || a || i && i.key;
		l = Yi(G, { key: (s && !_(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Wi.length; e > c; e--) Gi();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && l.scopeId && (l.slotScopeIds = [l.scopeId + "-s"]), l;
}
function Or(e) {
	return e.some((e) => !Xi(e) || !(e.type === K || e.type === G && !Or(e.children))) ? e : null;
}
var kr = (e) => e ? ya(e) ? Oa(e) : kr(e.parent) : null, Ar = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => kr(e.parent),
	$root: (e) => kr(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => zr(e),
	$forceUpdate: (e) => e.f ||= () => {
		yn(e.update);
	},
	$nextTick: (e) => e.n ||= _n.bind(e.proxy),
	$watch: (e) => zn.bind(e)
}), jr = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), Mr = {
	get({ _: e }, n) {
		if (n === "__v_skip") return !0;
		let { ctx: r, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (n[0] !== "$") {
			let e = s[n];
			if (e !== void 0) switch (e) {
				case 1: return i[n];
				case 2: return a[n];
				case 4: return r[n];
				case 3: return o[n];
			}
			else if (jr(i, n)) return s[n] = 1, i[n];
			else if (a !== t && u(a, n)) return s[n] = 2, a[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else Pr && (s[n] = 0);
		}
		let d = Ar[n], f, p;
		if (d) return n === "$attrs" && M(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, n, r) {
		let { data: i, setupState: a, ctx: o } = e;
		return jr(a, n) ? (a[n] = r, !0) : i !== t && u(i, n) ? (i[n] = r, !0) : u(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (o[n] = r, !0);
	},
	has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(r[c] || e !== t && c[0] !== "$" && u(e, c) || jr(n, c) || u(o, c) || u(i, c) || u(Ar, c) || u(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Nr(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var Pr = !0;
function Fr(e) {
	let t = zr(e), n = e.proxy, i = e.ctx;
	Pr = !1, t.beforeCreate && Lr(t.beforeCreate, e, "bc");
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: ee, renderTracked: te, renderTriggered: ne, errorCaptured: re, serverPrefetch: T, expose: ie, inheritAttrs: E, components: ae, directives: oe, filters: D } = t;
	if (u && Ir(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ Bt(t));
	}
	if (Pr = !0, o) for (let e in o) {
		let t = o[e], a = $({
			get: h(t) ? t.bind(n, n) : h(t.get) ? t.get.bind(n, n) : r,
			set: !h(t) && h(t.set) ? t.set.bind(n) : r
		});
		Object.defineProperty(i, e, {
			enumerable: !0,
			configurable: !0,
			get: () => a.value,
			set: (e) => a.value = e
		});
	}
	if (c) for (let e in c) Rr(c[e], i, n, e);
	if (l) {
		let e = h(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			Nn(t, e[t]);
		});
	}
	f && Lr(f, e, "c");
	function O(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (O(hr, p), O(gr, m), O(_r, g), O(vr, _), O(lr, y), O(ur, b), O(wr, re), O(Cr, te), O(Sr, ne), O(yr, S), O(br, w), O(xr, T), d(ie)) {
		if (ie.length) {
			let t = e.exposed ||= {};
			ie.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	ee && e.render === r && (e.render = ee), E != null && (e.inheritAttrs = E), ae && (e.components = ae), oe && (e.directives = oe), T && nr(e);
}
function Ir(e, t, n = r) {
	d(e) && (e = Wr(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? Pn(r.from || n, r.default, !0) : Pn(r.from || n) : Pn(r), /* @__PURE__ */ I(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Lr(e, t, n) {
	z(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Rr(e, t, n, r) {
	let i = r.includes(".") ? Bn(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && Ln(i, n);
	} else if (h(e)) Ln(i, e.bind(n));
	else if (v(e)) {
		if (d(e)) e.forEach((e) => Rr(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && Ln(i, r, e);
		}
	}
}
function zr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Br(c, e, o, !0)), Br(c, t, o)), v(t) && a.set(t, c), c;
}
function Br(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Br(e, a, n, !0), i && i.forEach((t) => Br(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Vr[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var Vr = {
	data: Hr,
	props: Kr,
	emits: Kr,
	methods: Gr,
	computed: Gr,
	beforeCreate: U,
	created: U,
	beforeMount: U,
	mounted: U,
	beforeUpdate: U,
	updated: U,
	beforeDestroy: U,
	beforeUnmount: U,
	destroyed: U,
	unmounted: U,
	activated: U,
	deactivated: U,
	errorCaptured: U,
	serverPrefetch: U,
	components: Gr,
	directives: Gr,
	watch: qr,
	provide: Hr,
	inject: Ur
};
function Hr(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function Ur(e, t) {
	return Gr(Wr(e), Wr(t));
}
function Wr(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function U(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Gr(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Kr(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), Nr(e), Nr(t ?? {})) : t;
}
function qr(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = s(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = U(e[r], t[r]);
	return n;
}
function Jr() {
	return {
		app: null,
		config: {
			isNativeTag: i,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var Yr = 0;
function Xr(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = Jr(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: Yr++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Aa,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && h(e.install) ? (a.add(e), e.install(l, ...t)) : h(e) && (a.add(e), e(l, ...t))), l;
			},
			mixin(e) {
				return i.mixins.includes(e) || i.mixins.push(e), l;
			},
			component(e, t) {
				return t ? (i.components[e] = t, l) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, l) : i.directives[e];
			},
			mount(a, o, s) {
				if (!c) {
					let u = l._ceVNode || Z(n, r);
					return u.appContext = i, s === !0 ? s = "svg" : s === !1 && (s = void 0), o && t ? t(u, a) : e(u, a, s), c = !0, l._container = a, a.__vue_app__ = l, Oa(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				c && (z(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = Zr;
				Zr = l;
				try {
					return e();
				} finally {
					Zr = t;
				}
			}
		};
		return l;
	};
}
var Zr = null, Qr = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${T(t)}Modifiers`] || e[`${E(t)}Modifiers`];
function $r(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && Qr(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ce)));
	let c, l = i[c = oe(n)] || i[c = oe(T(n))];
	!l && o && (l = i[c = oe(E(n))]), l && z(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, z(u, e, 6, a);
	}
}
var ei = /* @__PURE__ */ new WeakMap();
function ti(e, t, n = !1) {
	let r = n ? ei : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = ti(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (v(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o);
}
function ni(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, E(t)) || u(e, t));
}
function ri(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = kn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = aa(u.call(t, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = aa(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), y = t.props ? c : ai(c);
		}
	} catch (t) {
		Wi.length = 0, ln(t, e, 1), v = Z(K);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = oi(y, a)), b = na(b, y, !1, !0));
	}
	return n.dirs && (b = na(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && Zn(Hn(b.type) && Xn(b) || b, n.transition), v = b, kn(_), v;
}
function ii(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Xi(r)) {
			if (r.type !== K || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var ai = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, oi = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function si(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? ci(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (li(o, r, n) && !ni(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || ci(r, o, l) : !!o;
	return !1;
}
function ci(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || li(t, e, a) && !ni(n, a)) return !0;
	}
	return !1;
}
function li(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !Te(r, i) : r !== i;
}
function ui({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var di = {}, fi = () => Object.create(di), pi = (e) => Object.getPrototypeOf(e) === di;
function mi(e, t, n, r = !1) {
	let i = {}, a = fi();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), gi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Vt(i) : e.type.props ? i : a, e.attrs = a;
}
function hi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ P(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (ni(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = T(o);
						i[t] = _i(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		gi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = E(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = _i(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && at(e.attrs, "set", "");
}
function gi(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (ee(t)) continue;
		let l = n[t], d;
		a && u(a, d = T(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : ni(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ P(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = _i(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function _i(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = _a(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === E(n)) && (r = !0));
	}
	return r;
}
var vi = /* @__PURE__ */ new WeakMap();
function yi(e, r, i = !1) {
	let a = i ? vi : r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [], p = !1;
	if (!h(e)) {
		let t = (e) => {
			p = !0;
			let [t, n] = yi(e, r, !0);
			s(l, t), n && f.push(...n);
		};
		!i && r.mixins.length && r.mixins.forEach(t), e.extends && t(e.extends), e.mixins && e.mixins.forEach(t);
	}
	if (!c && !p) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = T(c[e]);
		bi(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = T(e);
		if (bi(t)) {
			let n = c[e], r = l[t] = d(n) || h(n) ? { type: n } : s({}, n), i = r.type, a = !1, o = !0;
			if (d(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = h(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = h(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || u(r, "default")) && f.push(t);
		}
	}
	let m = [l, f];
	return v(e) && a.set(e, m), m;
}
function bi(e) {
	return e[0] !== "$" && !ee(e);
}
var xi = (e) => e === "_" || e === "_ctx" || e === "$stable", Si = (e) => d(e) ? e.map(aa) : [aa(e)], Ci = (e, t, n) => {
	if (t._n) return t;
	let r = An((...e) => Si(t(...e)), n);
	return r._c = !1, r;
}, wi = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (xi(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = Ci(n, i, r);
		else if (i != null) {
			let e = Si(i);
			t[n] = () => e;
		}
	}
}, Ti = (e, t) => {
	let n = Si(t);
	e.slots.default = () => n;
}, Ei = (e, t, n) => {
	for (let r in t) (n || !xi(r)) && (e[r] = t[r]);
}, Di = (e, t, n) => {
	let r = e.slots = fi();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Ei(r, t, n), n && se(r, "_", e, !0)) : wi(t, r);
	} else t && Ti(e, t);
}, Oi = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Ei(a, n, r) : (o = !n.$stable, wi(n, a)), s = n;
	} else n && (Ti(e, n), s = { default: 1 });
	if (o) for (let e in a) !xi(e) && s[e] == null && delete a[e];
}, W = Vi;
function ki(e) {
	return Ai(e);
}
function Ai(e, i) {
	let a = de();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Zi(e, t) && (i = be(e), he(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Hi:
				y(e, t, r, i);
				break;
			case K:
				b(e, t, r, i);
				break;
			case Ui:
				e ?? x(t, r, i, s);
				break;
			case G:
				ae(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? oe(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, Se);
		}
		d != null && a ? ar(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && ar(e.ref, null, o, e, !0);
	}, y = (e, t, n, r) => {
		if (e == null) o(t.el = u(t.children), n, r);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, b = (e, t, n, r) => {
		e == null ? o(t.el = d(t.children || ""), n, r) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, r) => {
		let i;
		for (; e && e !== t;) i = h(e), o(e, n, r), e = i;
		o(t, n, r);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) te(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), T(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, te = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && re(e.children, d, null, r, i, ji(e, a), s, u), _ && Mn(e, null, r, "created"), ne(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !ee(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && la(f, r, e);
		}
		_ && Mn(e, null, r, "beforeMount");
		let v = Ni(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Bi] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && W(() => {
			try {
				f && la(f, r, e), v && g.enter(d), _ && Mn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, ne = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || zi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				ne(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, re = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? oa(e[l]) : aa(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, T = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Mi(r, !1), (g = h.onVnodeBeforeUpdate) && la(g, r, n, e), f && Mn(n, e, r, "beforeUpdate"), r && Mi(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? ie(e.dynamicChildren, d, l, r, i, ji(n, a), o) : s || ue(e, n, l, null, r, i, ji(n, a), o, !1), u > 0) {
			if (u & 16) E(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && E(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && W(() => {
			g && la(g, r, n, e), f && Mn(n, e, r, "updated");
		}, i);
	}, ie = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ri(c), d = u && (c.type === G || !Zi(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, E = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !ee(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (ee(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, ae = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), re(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (ie(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Pi(e, t, !0)) : ue(e, t, n, f, i, a, s, c, l);
	}, oe = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : D(t, n, r, i, a, o, c) : se(e, t, c);
	}, D = (e, t, n, r, i, a, o) => {
		let s = e.component = pa(e, r, i);
		if (cr(e) && (s.ctx.renderer = Se), xa(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ce, o, a), !e.el) {
				let r = s.subTree = Z(K);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ce(s, e, t, n, i, a, o);
	}, se = (e, t, n) => {
		let r = t.component = e.component;
		if (si(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, le(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ce = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Ii(e);
					if (n) {
						t && (t.el = c.el, le(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? W(t, i) : l());
							};
							t.flags = 48, W(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Mi(e, !1), t ? (t.el = c.el, le(e, t, o)) : t = c, n && O(n), (d = t.props && t.props.onVnodeBeforeUpdate) && la(d, s, t, c), Mi(e, !0);
				let f = ri(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Ri(p)), be(p), e, i, a), t.el = f.el, u === null && ui(e, f.el), r && W(r, i), (d = t.props && t.props.onVnodeUpdated) && W(() => la(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = sr(t);
				if (Mi(e, !1), l && O(l), !m && (o = c && c.onVnodeBeforeMount) && la(o, d, t), Mi(e, !0), s && we) {
					let t = () => {
						e.subTree = ri(e), we(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = ri(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && W(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					W(() => la(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && sr(d.vnode) && d.vnode.shapeFlag & 256) && e.a && W(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ne(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => yn(u), Mi(e, !0), l();
	}, le = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, hi(e, t.props, r, n), Oi(e, t.children, n), Je(), Sn(e), Ye();
	}, ue = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				pe(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				fe(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ye(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? pe(l, d, n, r, i, a, o, s, c) : ye(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && re(d, n, r, i, a, o, s, c));
	}, fe = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? oa(t[p]) : aa(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? ye(e, a, o, !0, !1, f) : re(t, r, i, a, o, s, c, l, f);
	}, pe = (e, t, r, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let n = e[u], i = t[u] = l ? oa(t[u]) : aa(t[u]);
			if (Zi(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let n = e[f], i = t[p] = l ? oa(t[p]) : aa(t[p]);
			if (Zi(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, n = e < d ? t[e].el : i;
				for (; u <= p;) v(null, t[u] = l ? oa(t[u]) : aa(t[u]), r, n, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) he(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? oa(t[u]) : aa(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let n = e[u];
				if (y >= b) {
					he(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && Zi(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? he(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Fi(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ri(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? me(n, r, p, 2) : _--);
			}
		}
	}, me = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) me(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, Se);
		else if (c === G) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) me(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Ui) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[Un] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), W(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[Un];
					a._isLeaving && a[Un](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, he = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Je(), ar(s, null, n, e, !0), Ye()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !sr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && la(_, t, e), u & 6) ve(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Mn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, Se, r) : l && !l.hasOnce && (a !== G || d > 0 && d & 64) ? ye(l, t, n, !1, !0) : (a === G && d & 384 || !i && u & 16) && ye(c, t, n), r && ge(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && W(() => {
			_ && la(_, t, e), h && Mn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ge = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === G;
		if (a && !i) {
			_e(n, r);
			return;
		}
		if (t === Ui) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? $n(e) : e, c = () => {
			a ? m(n) && _e(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, _e = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ve = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Li(c), Li(l), r && O(r), i.stop(), a ? (a.flags |= 8, he(o, e, t, n)) : o && (o.transition = e.vnode.transition, he(o, e, t, n)), s && W(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, W(u, t);
	}, ye = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) he(e[o], t, n, r, i);
	}, be = (e) => {
		if (e.shapeFlag & 6) return be(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Vn];
		return n ? h(n) : t;
	}, xe = (e, t, n) => {
		Tn(() => {
			e == null ? t._vnode && he(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : fa());
	}, Se = {
		p: v,
		um: he,
		m: me,
		r: ge,
		mt: D,
		mc: re,
		pc: ue,
		pbc: ie,
		n: be,
		o: e
	}, Ce, we;
	return i && ([Ce, we] = i(Se)), {
		render: xe,
		hydrate: Ce,
		createApp: Xr(xe, Ce)
	};
}
function ji({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Mi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ni(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Pi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = oa(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Pi(t, a)), a.type === Hi && (a.patchFlag === -1 && (a = i[e] = oa(a)), a.el = t.el), a.type === K && !a.el && (a.el = t.el);
	}
}
function Fi(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function Ii(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Ii(t);
}
function Li(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ri(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Ri(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Ri(n.activeBranch) : null;
}
var zi = (e) => e.__isSuspense, Bi = /* @__PURE__ */ Symbol("_deferredEnter");
function Vi(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : xn(e);
}
var G = /* @__PURE__ */ Symbol.for("v-fgt"), Hi = /* @__PURE__ */ Symbol.for("v-txt"), K = /* @__PURE__ */ Symbol.for("v-cmt"), Ui = /* @__PURE__ */ Symbol.for("v-stc"), Wi = [], q = null;
function J(e = !1) {
	Wi.push(q = e ? null : []);
}
function Gi() {
	Wi.pop(), q = Wi[Wi.length - 1] || null;
}
var Ki = 1;
function qi(e, t = !1) {
	Ki += e, e < 0 && q && t && (q.hasOnce = !0);
}
function Ji(e) {
	return e.dynamicChildren = Ki > 0 ? q || n : null, Gi(), Ki > 0 && q && q.push(e), e;
}
function Y(e, t, n, r, i, a) {
	return Ji(X(e, t, n, r, i, a, !0));
}
function Yi(e, t, n, r, i) {
	return Ji(Z(e, t, n, r, i, !0));
}
function Xi(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Zi(e, t) {
	return e.type === t.type && e.key === t.key;
}
var Qi = ({ key: e }) => e ?? null, $i = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ I(e) || h(e) ? {
	i: V,
	r: e,
	k: t,
	f: !!n
} : e);
function X(e, t = null, n = null, r = 0, i = null, a = e === G ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Qi(t),
		ref: t && $i(t),
		scopeId: On,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: V
	};
	return s ? (sa(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), Ki > 0 && !o && q && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && q.push(c), c;
}
var Z = ea;
function ea(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Tr || (e = K), Xi(e)) {
		let r = na(e, t, !0);
		return n && sa(r, n), Ki > 0 && !a && q && (r.shapeFlag & 6 ? q[q.indexOf(e)] = r : q.push(r)), r.patchFlag = -2, r;
	}
	if (ka(e) && (e = e.__vccOpts), t) {
		t = ta(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = _e(e)), v(n) && (/* @__PURE__ */ Kt(n) && !d(n) && (n = s({}, n)), t.style = fe(n));
	}
	let o = g(e) ? 1 : zi(e) ? 128 : Hn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return X(e, t, n, r, i, o, a, !0);
}
function ta(e) {
	return e ? /* @__PURE__ */ Kt(e) ? s({}, e) : pi(e) ? s({}, e[Ta] || e) : e : null;
}
function na(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? ca(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Qi(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat($i(t)) : [a, $i(t)] : $i(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== G ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && na(e.ssContent),
		ssFallback: e.ssFallback && na(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && Zn(u, c.clone(u)), u;
}
function ra(e = " ", t = 0) {
	return Z(Hi, null, e, t);
}
function ia(e = "", t = !1) {
	return t ? (J(), Yi(K, null, e)) : Z(K, null, e);
}
function aa(e) {
	return e == null || typeof e == "boolean" ? Z(K) : d(e) ? Z(G, null, e.slice()) : Xi(e) ? oa(e) : Z(Hi, null, String(e));
}
function oa(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : na(e);
}
function sa(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), sa(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !pi(t) ? t._ctx = V : r === 3 && V && (V.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			sa(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: V
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [ra(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function ca(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = _e([t.class, r.class]));
		else if (e === "style") t.style = fe([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function la(e, t, n, r = null) {
	z(e, t, 7, [n, r]);
}
var ua = /* @__PURE__ */ Jr(), da = 0;
function fa() {
	return da;
}
function pa(e, n, r) {
	let i = e.type, a = (n ? n.appContext : e.appContext) || ua, o = {
		uid: da++,
		vnode: e,
		type: i,
		parent: n,
		appContext: a,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Ae(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: n ? n.provides : Object.create(a.provides),
		ids: n ? n.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: yi(i, a),
		emitsOptions: ti(i, a),
		emit: null,
		emitted: null,
		propsDefaults: t,
		inheritAttrs: i.inheritAttrs,
		ctx: t,
		data: t,
		props: t,
		attrs: t,
		slots: t,
		refs: t,
		setupState: t,
		setupContext: null,
		suspense: r,
		suspenseId: r ? r.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = $r.bind(null, o), e.ce && e.ce(o), o;
}
var Q = null, ma = () => Q || V, ha, ga;
{
	let e = de(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	ha = t("__VUE_INSTANCE_SETTERS__", (e) => Q = e), ga = t("__VUE_SSR_SETTERS__", (e) => ba = e);
}
var _a = (e) => {
	let t = Q;
	return ha(e), e.scope.on(), () => {
		e.scope.off(), ha(t);
	};
}, va = () => {
	Q && Q.scope.off(), ha(null);
};
function ya(e) {
	return e.vnode.shapeFlag & 4;
}
var ba = !1;
function xa(e, t = !1, n = !1) {
	t && ga(t);
	let { props: r, children: i } = e.vnode, a = ya(e);
	mi(e, r, a, t), Di(e, i, n || t);
	let o = a ? Sa(e, t) : void 0;
	return t && ga(!1), o;
}
function Sa(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Mr);
	let { setup: r } = n;
	if (r) {
		Je();
		let n = e.setupContext = r.length > 1 ? Da(e) : null, i = _a(e), a = cn(r, e, 0, [e.props, n]), o = y(a);
		if (Ye(), i(), (o || e.sp) && !sr(e) && nr(e), o) {
			if (a.then(va, va), t) return a.then((n) => {
				ga(!0);
				try {
					Ca(e, n, t);
				} finally {
					ga(!1);
				}
			}).catch((t) => {
				ln(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Ca(e, a, t);
	} else wa(e, t);
}
function Ca(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = Qt(t)), wa(e, n);
}
function wa(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
	{
		let t = _a(e);
		Je();
		try {
			Fr(e);
		} finally {
			Ye(), t();
		}
	}
}
var Ta = /* @__PURE__ */ Symbol(), Ea = { get(e, t) {
	return M(e, "get", ""), t === Ta ? e : e[t];
} };
function Da(e) {
	return {
		attrs: new Proxy(e.attrs, Ea),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Oa(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Qt(qt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Ar) return Ar[n](e);
		},
		has(e, t) {
			return t in e || t in Ar;
		}
	}) : e.proxy;
}
function ka(e) {
	return h(e) && "__vccOpts" in e;
}
var $ = (e, t) => /* @__PURE__ */ en(e, t, ba), Aa = "3.5.46", ja = void 0, Ma = typeof window < "u" && window.trustedTypes;
if (Ma) try {
	ja = /* @__PURE__ */ Ma.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Na = ja ? (e) => ja.createHTML(e) : (e) => e, Pa = "http://www.w3.org/2000/svg", Fa = "http://www.w3.org/1998/Math/MathML", Ia = typeof document < "u" ? document : null, La = Ia && /* @__PURE__ */ Ia.createElement("template"), Ra = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Ia.createElementNS(Pa, e) : t === "mathml" ? Ia.createElementNS(Fa, e) : n ? Ia.createElement(e, { is: n }) : Ia.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Ia.createTextNode(e),
	createComment: (e) => Ia.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Ia.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			La.innerHTML = Na(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = La.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, za = "transition", Ba = "animation", Va = /* @__PURE__ */ Symbol("_vtc"), Ha = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: !0
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
}, Ua = /* @__PURE__ */ s({}, Kn, Ha), Wa = (e, t = []) => {
	d(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, Ga = (e) => e ? d(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function Ka(e) {
	let t = {};
	for (let n in e) n in Ha || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: c = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = c, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = qa(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: ee = b } = t, te = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, Xa(e, t ? d : c), Xa(e, t ? u : o), n && n();
	}, ne = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, Xa(e, f), Xa(e, m), Xa(e, p), t && t();
	}, re = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && te(t, e, n);
		};
		t._enterResolve = o, Wa(i, [t, o]), Za(() => {
			Xa(t, e ? l : a), t._enterResolve === o && (Ya(t, e ? d : c), Ga(i) || $a(t, r, g, o));
		});
	};
	return s(t, {
		onBeforeEnter(e) {
			Wa(v, [e]), Ya(e, a), Ya(e, o);
		},
		onBeforeAppear(e) {
			Wa(C, [e]), Ya(e, l), Ya(e, u);
		},
		onEnter: re(!1),
		onAppear: re(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && ne(e, t);
			};
			e._leaveResolve = n, Ya(e, f), e._enterCancelled ? (Ya(e, p), ro(e)) : (ro(e), Ya(e, p)), Za(() => {
				e._leaveResolve === n && (Xa(e, f), Ya(e, m), Ga(x) || $a(e, r, _, n));
			}), Wa(x, [e, n]);
		},
		onEnterCancelled(e) {
			te(e, !1, void 0, !0), Wa(b, [e]);
		},
		onAppearCancelled(e) {
			te(e, !0, void 0, !0), Wa(ee, [e]);
		},
		onLeaveCancelled(e) {
			ne(e), Wa(S, [e]);
		}
	});
}
function qa(e) {
	if (e == null) return null;
	if (v(e)) return [Ja(e.enter), Ja(e.leave)];
	{
		let t = Ja(e);
		return [t, t];
	}
}
function Ja(e) {
	return le(e);
}
function Ya(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Va] || (e[Va] = /* @__PURE__ */ new Set())).add(t);
}
function Xa(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Va];
	n && (n.delete(t), n.size || (e[Va] = void 0));
}
function Za(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var Qa = 0;
function $a(e, t, n, r) {
	let i = e._endId = ++Qa, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = eo(e, t);
	if (!o) return r();
	let l = o + "end", u = 0, d = () => {
		e.removeEventListener(l, f), a();
	}, f = (t) => {
		t.target === e && ++u >= c && d();
	};
	setTimeout(() => {
		u < c && d();
	}, s + 1), e.addEventListener(l, f);
}
function eo(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${za}Delay`), a = r(`${za}Duration`), o = to(i, a), s = r(`${Ba}Delay`), c = r(`${Ba}Duration`), l = to(s, c), u = null, d = 0, f = 0;
	t === za ? o > 0 && (u = za, d = o, f = a.length) : t === Ba ? l > 0 && (u = Ba, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? za : Ba : null, f = u ? u === za ? a.length : c.length : 0);
	let p = u === za && /\b(?:transform|all)(?:,|$)/.test(r(`${za}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function to(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => no(t) + no(e[n])));
}
function no(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ro(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function io(e, t, n) {
	let r = e[Va];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var ao = /* @__PURE__ */ Symbol("_vod"), oo = /* @__PURE__ */ Symbol("_vsh"), so = /* @__PURE__ */ Symbol(""), co = /(?:^|;)\s*display\s*:/;
function lo(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? fo(r, t, "");
			}
			else for (let e in t) n[e] ?? fo(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? fo(r, i, "") : go(e, i, !g(t) && t ? t[i] : void 0, o) || fo(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[so];
			e && (n += ";" + e), r.cssText = n, a = co.test(n);
		}
	} else t && e.removeAttribute("style");
	ao in e && (i && t === n || (e[ao] = a ? r.display : ""), e[oo] && (r.display = "none"));
}
var uo = /\s*!important$/;
function fo(e, t, n) {
	if (d(n)) n.forEach((n) => fo(e, t, n));
	else if (n ??= "", t.startsWith("--")) uo.test(n) ? e.setProperty(t, n.replace(uo, ""), "important") : e.setProperty(t, n);
	else {
		let r = ho(e, t);
		uo.test(n) ? e.setProperty(E(r), n.replace(uo, ""), "important") : e[r] = n;
	}
}
var po = [
	"Webkit",
	"Moz",
	"ms"
], mo = {};
function ho(e, t) {
	let n = mo[t];
	if (n) return n;
	let r = T(t);
	if (r !== "filter" && r in e) return mo[t] = r;
	r = ae(r);
	for (let n = 0; n < po.length; n++) {
		let i = po[n] + r;
		if (i in e) return mo[t] = i;
	}
	return t;
}
function go(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var _o = "http://www.w3.org/1999/xlink";
function vo(e, t, n, r, i, a = ye(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(_o, t.slice(6, t.length)) : e.setAttributeNS(_o, t, n) : n == null || a && !be(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
}
function yo(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Na(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = be(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function bo(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function xo(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var So = /* @__PURE__ */ Symbol("_vei");
function Co(e, t, n, r, i = null) {
	let a = e[So] || (e[So] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Eo(t);
		r ? bo(e, n, a[t] = Ao(r, i), s) : o && (xo(e, n, o, s), a[t] = void 0);
	}
}
var wo = /(Once|Passive|Capture)$/, To = /^on:?(?:Once|Passive|Capture)$/;
function Eo(e) {
	let t, n;
	for (; (n = e.match(wo)) && !To.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : E(e.slice(2)), t];
}
var Do = 0, Oo = /* @__PURE__ */ Promise.resolve(), ko = () => Do ||= (Oo.then(() => Do = 0), Date.now());
function Ao(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (d(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && z(e, t, 5, a);
			}
		} else z(r, t, 5, [e]);
	};
	return n.value = e, n.attached = ko(), n;
}
var jo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Mo = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? io(e, r, c) : t === "style" ? lo(e, n, r) : a(t) ? o(t) || Co(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : No(e, t, r, c)) ? (yo(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || vo(e, t, r, c, s, t !== "value")) : e._isVueCE && (Po(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? yo(e, T(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), vo(e, t, r, c));
};
function No(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && jo(t) && h(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return jo(t) && g(n) ? !1 : t in e;
}
function Po(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = T(t);
	return Array.isArray(n) ? n.some((e) => T(e) === r) : Object.keys(n).some((e) => T(e) === r);
}
var Fo = {};
// @__NO_SIDE_EFFECTS__
function Io(e, t, n) {
	let r = /* @__PURE__ */ er(e, t);
	C(r) && (r = s({}, r, t));
	class i extends Ro {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var Lo = typeof HTMLElement < "u" ? HTMLElement : class {}, Ro = class e extends Lo {
	constructor(e, t = {}, n = _s) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== _s ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(s({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
	}
	connectedCallback() {
		if (!this.isConnected) return;
		!this.shadowRoot && !this._resolved && this._parseSlots(), this._connected = !0;
		let t = this;
		for (; t &&= t.assignedSlot || t.parentNode || t.host;) if (t instanceof e) {
			this._parent = t;
			break;
		}
		this._instance || (this._resolved ? this._mount(this._def) : t && t._pendingResolve ? this._pendingResolve = t._pendingResolve.then(() => {
			if (this._pendingResolve = void 0, this.isConnected) return this._resolveDef();
		}) : this._resolveDef());
	}
	_setParent(e = this._parent) {
		e && (this._instance.parent = e._instance, this._inheritParentContext(e));
	}
	_inheritParentContext(e = this._parent) {
		e && this._app && Object.setPrototypeOf(this._app._context.provides, e._instance.provides);
	}
	disconnectedCallback() {
		this._connected = !1, _n(() => {
			this._connected || (this._ob &&= (this._ob.disconnect(), null), this._app && this._app.unmount(), this._instance && (this._instance.ce = void 0), this._app = this._instance = null, this._teleportTargets &&= (this._teleportTargets.clear(), void 0));
		});
	}
	_processMutations(e) {
		for (let t of e) this._setAttr(t.attributeName);
	}
	_resolveDef() {
		if (this._pendingResolve) return this._pendingResolve;
		for (let e = 0; e < this.attributes.length; e++) this._setAttr(this.attributes[e].name);
		this._ob = new MutationObserver(this._processMutations.bind(this)), this._ob.observe(this, { attributes: !0 });
		let e = (e, t = !1) => {
			this._resolved = !0, this._pendingResolve = void 0;
			let { props: n, styles: r } = e, i;
			if (n && !d(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = le(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[T(e)] = !0);
			}
			this._numberProps = i, this._resolveProps(e), this.shadowRoot && this._applyStyles(r), this._connected && this._mount(e);
		}, t = this._def.__asyncLoader;
		if (t) return this._pendingResolve = t().then((t) => {
			t.configureApp = this._def.configureApp, e(this._def = t, !0);
		}), this._pendingResolve;
		e(this._def);
	}
	_mount(e) {
		this._app = this._createApp(e), this._inheritParentContext(), e.configureApp && e.configureApp(this._app), this._app._ceVNode = this._createVNode(), this._app.mount(this._root);
		let t = this._instance && this._instance.exposed;
		if (t) for (let e in t) u(this, e) || Object.defineProperty(this, e, { get: () => R(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = d(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(T)) Object.defineProperty(this, e, {
			get() {
				return this._getProp(e);
			},
			set(t) {
				this._setProp(e, t, !0, !this._patching);
			}
		});
	}
	_setAttr(e) {
		if (e.startsWith("data-v-")) return;
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : Fo, r = T(e);
		t && this._numberProps && this._numberProps[r] && (n = le(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === Fo ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(E(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(E(e), t + "") : t || this.removeAttribute(E(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), gs(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = Z(this._def, s(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, C(t[0]) ? s({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), E(e) !== e && t(E(e), n);
			}, this._setParent();
		}), t;
	}
	_applyStyles(e, t, n) {
		if (!e) return;
		if (t) {
			if (t === this._def || this._styleChildren.has(t)) return;
			this._styleChildren.add(t);
		}
		let r = this._nonce, i = this.shadowRoot, a = n ? this._getStyleAnchor(n) || this._getStyleAnchor(this._def) : this._getRootStyleInsertionAnchor(i), o = null;
		for (let s = e.length - 1; s >= 0; s--) {
			let c = document.createElement("style");
			r && c.setAttribute("nonce", r), c.textContent = e[s], i.insertBefore(c, o || a), o = c, s === 0 && (n || this._styleAnchors.set(this._def, c), t && this._styleAnchors.set(t, c));
		}
	}
	_getStyleAnchor(e) {
		if (!e) return null;
		let t = this._styleAnchors.get(e);
		return t && t.parentNode === this.shadowRoot ? t : (t && this._styleAnchors.delete(e), null);
	}
	_getRootStyleInsertionAnchor(e) {
		for (let t = 0; t < e.childNodes.length; t++) {
			let n = e.childNodes[t];
			if (!(n instanceof HTMLStyleElement)) return n;
		}
		return null;
	}
	_parseSlots() {
		let e = this._slots = {}, t;
		for (; t = this.firstChild;) {
			let n = t.nodeType === 1 && t.getAttribute("slot") || "default";
			(e[n] || (e[n] = [])).push(t), this.removeChild(t);
		}
	}
	_renderSlots() {
		let e = this._getSlots(), t = this._instance.type.__scopeId;
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = r.getAttribute("name") || "default", a = this._slots[i], o = r.parentNode;
			if (a) for (let e of a) {
				if (t && e.nodeType === 1) {
					let n = t + "-s", r = document.createTreeWalker(e, 1);
					e.setAttribute(n, "");
					let i;
					for (; i = r.nextNode();) i.setAttribute(n, "");
				}
				o.insertBefore(e, r);
			}
			else for (; r.firstChild;) o.insertBefore(r.firstChild, r);
			o.removeChild(r);
		}
	}
	_getSlots() {
		let e = [this];
		this._teleportTargets && e.push(...this._teleportTargets);
		let t = /* @__PURE__ */ new Set();
		for (let n of e) {
			let e = n.querySelectorAll("slot");
			for (let n = 0; n < e.length; n++) t.add(e[n]);
		}
		return Array.from(t);
	}
	_injectChildStyle(e, t) {
		this._applyStyles(e.styles, e, t);
	}
	_beginPatch() {
		this._patching = !0, this._dirty = !1;
	}
	_endPatch() {
		this._patching = !1, this._dirty && this._instance && this._update();
	}
	_hasShadowRoot() {
		return this._def.shadowRoot !== !1;
	}
	_removeChildStyle(e) {}
};
function zo(e) {
	let t = ma();
	return t && t.ce || null;
}
var Bo = /* @__PURE__ */ new WeakMap(), Vo = /* @__PURE__ */ new WeakMap(), Ho = /* @__PURE__ */ Symbol("_moveCb"), Uo = /* @__PURE__ */ Symbol("_enterCb"), Wo = /* @__PURE__ */ new WeakMap(), Go = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ s({}, Ua, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = ma(), r = Gn(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && es(i[0].el, n.vnode.el, qo(e))), s);
		return vr(() => {
			if (Wo.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = qo(e);
			i.forEach(Ko);
			let r = o && $o(o, n.vnode.el);
			o = void 0, i.forEach((e) => Jo(e, r));
			let a = i.filter(Yo);
			ro(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				Ya(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[Ho] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[Ho] = null, Xa(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ P(e), u = Ka(l), d = l.tag || G;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[oo] && (i.push(t), Zn(t, Yn(t, u, r, n)), Bo.set(t, Xo(t.el)));
			}
			a = t.default ? Qn(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && Zn(t, Yn(t, u, r, n));
			}
			return i.length && (o = Zo(n), Wo.set(n, c)), Z(d, null, a);
		};
	}
});
function Ko(e) {
	let t = e.el;
	t[Ho] && t[Ho](), t[Uo] && t[Uo]();
}
function qo(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function Jo(e, t) {
	Vo.set(e, Xo(e.el, t));
}
function Yo(e) {
	let t = Bo.get(e), n = Vo.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function Xo(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function Zo(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = Wo.get(n);
		if (r) {
			let i = Qo(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(s(Xo(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function Qo(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function $o(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && Xo(n.item, n);
}
function es(e, t, n) {
	let r = e.cloneNode(), i = e[Va];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = eo(r);
	return a.removeChild(r), o;
}
var ts = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => O(t, e) : t;
};
function ns(e) {
	e.target.composing = !0;
}
function rs(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var is = /* @__PURE__ */ Symbol("_assign"), as = /* @__PURE__ */ Symbol("_initialValue");
function os(e, t, n) {
	return t && (e = e.trim()), n && (e = ce(e)), e;
}
var ss = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[as] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[as] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[is] = ts(i);
		let a = r || i.props && i.props.type === "number";
		bo(e, t ? "change" : "input", (t) => {
			t.target.composing || e[is](os(e.value, n, a));
		}), (n || a) && bo(e, "change", () => {
			e.value = os(e.value, n, a);
		}), t || (bo(e, "compositionstart", ns), bo(e, "compositionend", rs), bo(e, "change", rs));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[as];
		delete e[as], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[is](os(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[is] = ts(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ce(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, cs = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], ls = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => cs.some((n) => e[`${n}Key`] && !t.includes(n))
}, us = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = ls[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, ds = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, fs = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = E(n.key);
		if (t.some((e) => e === r || ds[e] === r)) return e(n);
	}));
}, ps = /* @__PURE__ */ s({ patchProp: Mo }, Ra), ms;
function hs() {
	return ms ||= ki(ps);
}
var gs = ((...e) => {
	hs().render(...e);
}), _s = ((...e) => {
	let t = hs().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = ys(e);
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, vs(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function vs(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ys(e) {
	return g(e) ? document.querySelector(e) : e;
}
// src/dom-events.ts
function bs(e, t, n) {
	e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
var xs = [
	"ready",
	"message",
	"unread",
	"presence",
	"status",
	"error"
], Ss = ["token-expiring"], Cs = {
	messageMax: 500,
	nickMax: 40,
	roomMax: 64,
	history: 50,
	authTimeoutMs: 5e3,
	rateWindowMs: 5e3,
	rateMax: 5,
	tokenMaxTtlS: 300,
	refreshLeadS: 60
}, ws = {
	authFailed: 4001,
	tokenExpired: 4002,
	identityChanged: 4003,
	authTimeout: 4004,
	wrongRoom: 4005
}, Ts = [
	"auth_failed",
	"token_expired",
	"rate_limited",
	"too_long",
	"empty",
	"bad_message"
];
function Es(e) {
	try {
		let t = JSON.parse(e);
		return typeof t == "object" && t && !Array.isArray(t) ? t : null;
	} catch {
		return null;
	}
}
var Ds = (e) => typeof e == "string", Os = (e) => typeof e == "number" && Number.isFinite(e);
function ks(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	return Ds(t.id) && Ds(t.nick) && Ds(t.color);
}
function As(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	return Ds(t.id) && ks(t.user) && Ds(t.text) && Os(t.ts) && (t.clientId === void 0 || Ds(t.clientId));
}
function js(e) {
	let t = Es(e);
	if (!t) return null;
	switch (t.type) {
		case "welcome": return ks(t.you) && Array.isArray(t.users) && t.users.every(ks) && Array.isArray(t.history) && t.history.every(As) && Os(t.unread) ? {
			type: "welcome",
			you: t.you,
			users: t.users,
			history: t.history,
			unread: t.unread
		} : null;
		case "joined": return ks(t.user) ? {
			type: "joined",
			user: t.user
		} : null;
		case "left": return Ds(t.userId) ? {
			type: "left",
			userId: t.userId
		} : null;
		case "message": return As(t.message) ? {
			type: "message",
			message: t.message
		} : null;
		case "error": return Ds(t.code) && Ts.includes(t.code) && Ds(t.message) ? {
			type: "error",
			code: t.code,
			message: t.message
		} : null;
		default: return null;
	}
}
function Ms(e) {
	if (typeof e != "string") return {
		ok: !1,
		code: "bad_message"
	};
	let t = e.trim();
	return t.length === 0 ? {
		ok: !1,
		code: "empty"
	} : t.length > Cs.messageMax ? {
		ok: !1,
		code: "too_long"
	} : {
		ok: !0,
		text: t
	};
}
// ../protocol/src/claims.ts
var Ns = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)", Ps = RegExp(`^(?:#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6}|rgb\\(${Ns}, ?${Ns}, ?${Ns}\\)|hsl\\(\\d{1,3}(?:\\.\\d+)?, ?\\d{1,3}(?:\\.\\d+)?%, ?\\d{1,3}(?:\\.\\d+)?%\\))$`), Fs = (e, t) => typeof e == "string" && e.length > 0 && e.length <= t, Is = (e) => typeof e == "number" && Number.isFinite(e);
function Ls(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let t = e;
	if (!Fs(t.iss, 256) || !Fs(t.sub, 128) || !Fs(t.room, Cs.roomMax) || !Fs(t.nick, Cs.nickMax) || typeof t.color != "string" || t.color.length > 64 || !Ps.test(t.color) || t.lang !== void 0 && t.lang !== "en" && t.lang !== "pt-BR" || !Is(t.iat) || !Is(t.exp) || t.exp <= t.iat || t.exp - t.iat > Cs.tokenMaxTtlS) return null;
	let n = {
		iss: t.iss,
		sub: t.sub,
		room: t.room,
		nick: t.nick,
		color: t.color,
		iat: t.iat,
		exp: t.exp
	};
	return t.lang !== void 0 && (n.lang = t.lang), n;
}
function Rs(e) {
	let t = e.split(".");
	if (t.length !== 3 || !t[1]) return null;
	try {
		let e = t[1].replace(/-/g, "+").replace(/_/g, "/"), n = atob(e.padEnd(e.length + (4 - e.length % 4) % 4, "=")), r = Uint8Array.from(n, (e) => e.charCodeAt(0));
		return Ls(JSON.parse(new TextDecoder().decode(r)));
	} catch {
		return null;
	}
}
// src/i18n.ts
var zs = {
	en: {
		placeholder: "Write a message…",
		inputLabel: "Message",
		send: "Send",
		connecting: "Connecting…",
		offline: "Offline, reconnecting…",
		unavailable: "Chat unavailable right now.",
		needsToken: "Chat paused, reconnecting…",
		empty: "No messages yet. Say hi!",
		poweredBy: "powered by Parrot",
		rateLimited: "You're sending too fast. Wait a moment.",
		tooLong: `Message too long (max ${Cs.messageMax} characters).`,
		log: "Chat messages",
		presence: "People online",
		online: (e) => `${e} online`,
		unreadLabel: (e) => `${e} unread messages`,
		emoji: "Emoji",
		emojiSearch: "Search emoji",
		emojiRecent: "Recent",
		emojiCategories: {
			smileys: "Smileys",
			people: "People",
			animals: "Animals and nature",
			food: "Food and drink",
			activities: "Activities",
			objects: "Objects",
			symbols: "Symbols"
		},
		emojiResults: (e) => e === 0 ? "No emoji found" : e === 1 ? "1 emoji" : `${e} emoji`
	},
	"pt-BR": {
		placeholder: "Escreva uma mensagem…",
		inputLabel: "Mensagem",
		send: "Enviar",
		connecting: "Conectando…",
		offline: "Sem conexão, reconectando…",
		unavailable: "Chat indisponível no momento.",
		needsToken: "Chat pausado, reconectando…",
		empty: "Nenhuma mensagem ainda. Diga oi!",
		poweredBy: "powered by Parrot",
		rateLimited: "Você está enviando rápido demais. Aguarde um pouco.",
		tooLong: `Mensagem longa demais (máx. ${Cs.messageMax} caracteres).`,
		log: "Mensagens do chat",
		presence: "Pessoas online",
		online: (e) => `${e} online`,
		unreadLabel: (e) => `${e} mensagens não lidas`,
		emoji: "Emoji",
		emojiSearch: "Buscar emoji",
		emojiRecent: "Recentes",
		emojiCategories: {
			smileys: "Carinhas",
			people: "Pessoas",
			animals: "Animais e natureza",
			food: "Comida e bebida",
			activities: "Atividades",
			objects: "Objetos",
			symbols: "Símbolos"
		},
		emojiResults: (e) => e === 0 ? "Nenhum emoji encontrado" : e === 1 ? "1 emoji" : `${e} emojis`
	}
}, Bs = (e) => e === "en" || e === "pt-BR" ? e : null;
function Vs(e, t, n) {
	return Bs(e) ?? (t ? Bs(Rs(t)?.lang) : null) ?? (n?.toLowerCase().startsWith("pt") ? "pt-BR" : "en");
}
// src/runtime/socket.ts
var Hs = 1, Us = 500, Ws = 1e4;
function Gs(e, t) {
	let n = Us * 2 ** e, r = .8 + t() * .4;
	return Math.min(Math.round(n * r), Ws);
}
var Ks = [
	ws.authFailed,
	ws.tokenExpired,
	ws.identityChanged,
	ws.wrongRoom
], qs = class {
	url;
	Ws;
	timers;
	events;
	ws = null;
	retry = null;
	failures = 0;
	stopped = !1;
	authed = !1;
	constructor(e, t, n, r) {
		this.url = e, this.Ws = t, this.timers = n, this.events = r;
	}
	start() {
		if (this.stopped) return;
		this.authed = !1;
		let e;
		try {
			e = new this.Ws(this.url);
		} catch (e) {
			return e instanceof Error && e.name === "SecurityError" ? this.events.unusable(e) : this.dropped();
		}
		this.ws = e, e.onopen = () => {
			this.ws === e && this.events.open();
		}, e.onmessage = (t) => {
			if (this.ws !== e || typeof t.data != "string") return;
			let n = js(t.data);
			n && this.events.message(n);
		}, e.onclose = (t) => {
			if (this.ws === e) {
				if (this.ws = null, this.authed = !1, Ks.includes(t.code)) return this.events.fatal(t.code);
				this.dropped();
			}
		}, e.onerror = () => {};
	}
	dropped() {
		this.failures++, this.events.drop(this.failures), this.retry = this.timers.setTimeout(() => {
			this.retry = null, this.start();
		}, Gs(this.failures - 1, this.timers.random));
	}
	healthy() {
		this.failures = 0, this.authed = !0;
	}
	get isOpen() {
		return this.ws?.readyState === Hs;
	}
	send(e) {
		return !this.ws || this.ws.readyState !== Hs || e.type !== "auth" && !this.authed ? !1 : (this.ws.send(JSON.stringify(e)), !0);
	}
	stop() {
		this.stopped = !0, this.retry !== null && this.timers.clearTimeout(this.retry), this.retry = null;
		let e = this.ws;
		if (this.ws = null, e) {
			e.onopen = e.onmessage = e.onclose = e.onerror = null;
			try {
				e.close(1e3);
			} catch {}
		}
	}
}, Js = (e) => e.key ?? e.id;
function Ys() {
	return /* @__PURE__ */ Bt(Zs());
}
function Xs(e, t) {
	Object.assign(e, Zs(), { status: t });
}
function Zs() {
	return {
		status: "idle",
		you: null,
		users: [],
		messages: [],
		unread: 0,
		lastReadId: null,
		error: null
	};
}
var Qs = (e) => e.pending === !0 || e.failed === !0;
function $s(e) {
	let t = null;
	for (let n of e) !Qs(n) && (t === null || n.id > t) && (t = n.id);
	return t;
}
function ec(e, t) {
	if (e.messages.some((e) => !Qs(e) && e.id === t.id)) return;
	let n = t.clientId ? e.messages.findIndex((e) => e.pending === !0 && e.clientId === t.clientId && e.user.id === t.user.id) : -1;
	n >= 0 ? e.messages.splice(n, 1, {
		...t,
		key: Js(e.messages[n])
	}) : e.messages.push(t);
}
function tc(e) {
	let t = e.messages.findIndex((e) => e.pending === !0);
	if (t < 0) return;
	let { pending: n, ...r } = e.messages[t];
	e.messages.splice(t, 1, {
		...r,
		failed: !0
	});
}
function nc(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e.messages) !Qs(t) && t.key !== void 0 && n.set(t.id, t.key);
	for (let t of e.messages) t.pending === !0 && t.clientId && n.set(`client:${t.clientId}`, t.id);
	let r = new Set(t.map((e) => e.clientId).filter(Boolean)), i = e.messages.filter((e) => Qs(e) && !(e.clientId && r.has(e.clientId))).map((e) => {
		let { pending: t, ...n } = e;
		return {
			...n,
			failed: !0
		};
	}), a = (e) => {
		let t = n.get(e);
		return n.delete(e), t;
	};
	e.messages = [...t.map((e) => {
		let t = a(e.id) ?? (e.clientId ? a(`client:${e.clientId}`) : void 0);
		return t === void 0 ? e : {
			...e,
			key: t
		};
	}), ...i];
}
// src/runtime/runtime.ts
var rc = 300, ic = [
	"rate_limited",
	"too_long",
	"empty"
];
function ac(e) {
	let t = new URL(e), n = {
		"http:": "ws:",
		"https:": "wss:",
		"ws:": "ws:",
		"wss:": "wss:"
	}[t.protocol];
	if (!n) throw TypeError(`unsupported server URL: ${e}`);
	return `${n}//${t.host}/ws`;
}
function oc(e) {
	if (typeof e?.randomUUID == "function") return e.randomUUID();
	let t = /* @__PURE__ */ new Uint8Array(16);
	if (typeof e?.getRandomValues == "function") e.getRandomValues(t);
	else for (let e = 0; e < 16; e++) t[e] = Math.floor(Math.random() * 256);
	t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
	let n = Array.from(t, (e) => e.toString(16).padStart(2, "0")).join("");
	return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
}
function sc(e) {
	return typeof e != "object" || !e ? e : JSON.parse(JSON.stringify(e));
}
var cc = class {
	deps;
	state = Ys();
	session = null;
	openIds = /* @__PURE__ */ new Set();
	listeners = /* @__PURE__ */ new Map();
	constructor(e) {
		this.deps = e, e.document?.addEventListener("visibilitychange", () => this.syncReading());
	}
	setToken(e, t) {
		if (e === null) {
			this.teardown(), Xs(this.state, "idle"), this.emit("status", "idle");
			return;
		}
		let n = Rs(e);
		if (!n) {
			this.teardown(), Xs(this.state, "needs-token"), this.state.error = "auth_failed", this.emit("status", "needs-token"), this.emit("error", {
				code: "auth_failed",
				message: "invalid token"
			});
			return;
		}
		let r;
		try {
			r = ac(t ?? this.deps.moduleUrl);
		} catch (e) {
			this.teardown(), Xs(this.state, "idle"), this.fail("invalid server URL", e);
			return;
		}
		let i = JSON.stringify([
			n.iss,
			n.room,
			n.sub,
			r
		]), a = this.session;
		if (a && a.key === i) {
			if (a.token === e) return;
			a.token = e, a.exp = n.exp, this.scheduleRefresh(), a.socket ? a.socket.isOpen && a.socket.send({
				type: "auth",
				token: e
			}) : this.connect();
			return;
		}
		this.teardown(), Xs(this.state, "idle");
		let o = new URLSearchParams({
			tenant: n.iss,
			room: n.room
		});
		this.session = {
			key: i,
			url: `${r}?${o}`,
			token: e,
			exp: n.exp,
			socket: null,
			refresh: null,
			read: null
		}, this.scheduleRefresh(), this.connect();
	}
	send(e) {
		let t = Ms(e);
		if (!t.ok) return {
			ok: !1,
			code: t.code
		};
		let n = this.session?.socket, r = this.state.you;
		if (!n?.isOpen || this.state.status !== "online" || !r) return { ok: !1 };
		let i = this.deps.uuid();
		return n.send({
			type: "message",
			text: t.text,
			clientId: i
		}) ? (this.state.messages.push({
			id: `local:${i}`,
			user: r,
			text: t.text,
			ts: this.deps.now(),
			clientId: i,
			pending: !0
		}), { ok: !0 }) : { ok: !1 };
	}
	setOpen(e, t) {
		t ? this.openIds.add(e) : this.openIds.delete(e), this.syncReading();
	}
	on(e, t) {
		let n = this.listeners.get(e);
		return n || this.listeners.set(e, n = /* @__PURE__ */ new Set()), n.add(t), () => n.delete(t);
	}
	emit(e, t) {
		for (let n of [...this.listeners.get(e) ?? []]) try {
			n(sc(t));
		} catch (e) {
			console.error("[parrot] listener failed", e);
		}
	}
	fail(e, t) {
		console.warn(`[parrot] ${e}`, t), this.setStatus("unavailable"), this.emit("error", {
			code: null,
			message: e
		});
	}
	setStatus(e) {
		this.state.status !== e && (this.state.status = e, this.emit("status", e));
	}
	connect() {
		let e = this.session;
		this.setStatus("connecting");
		let t = new qs(e.url, this.deps.WebSocket, this.deps, {
			open: () => t.send({
				type: "auth",
				token: e.token
			}),
			message: (e) => this.onServer(t, e),
			drop: (e) => this.setStatus(e >= 3 ? "unavailable" : "offline"),
			unusable: (t) => {
				e.socket = null, this.clearTimer("refresh"), this.fail("the browser refused the connection", t);
			},
			fatal: () => {
				e.socket = null, this.clearTimer("refresh"), this.setStatus("needs-token"), this.emit("token-expiring", { exp: e.exp });
			}
		});
		e.socket = t, t.start();
	}
	onServer(e, t) {
		let n = this.state;
		switch (t.type) {
			case "welcome":
				e.healthy(), n.you = t.you, n.users = t.users, n.error = null, nc(n, t.history), n.unread = this.reading ? 0 : t.unread, this.setStatus("online"), this.emit("ready", {
					you: t.you,
					users: t.users
				}), this.emit("presence", n.users), this.emit("unread", n.unread), this.reading && this.scheduleRead();
				return;
			case "joined":
				n.users.some((e) => e.id === t.user.id) || (n.users.push(t.user), this.emit("presence", n.users));
				return;
			case "left":
				n.users = n.users.filter((e) => e.id !== t.userId), this.emit("presence", n.users);
				return;
			case "message":
				ec(n, t.message), this.emit("message", t.message), this.reading ? this.scheduleRead() : t.message.user.id !== n.you?.id && (n.unread++, this.emit("unread", n.unread));
				return;
			case "error":
				n.error = t.code, ic.includes(t.code) && tc(n), this.emit("error", {
					code: t.code,
					message: t.message
				});
				return;
		}
	}
	get reading() {
		let e = (this.deps.document?.visibilityState ?? "visible") === "visible";
		return this.openIds.size > 0 && e;
	}
	syncReading() {
		this.reading && this.session && (this.state.unread !== 0 && (this.state.unread = 0, this.emit("unread", 0)), this.scheduleRead());
	}
	scheduleRead() {
		let e = this.session;
		e && (this.clearTimer("read"), e.read = this.deps.setTimeout(() => {
			e.read = null;
			let t = $s(this.state.messages);
			!t || this.state.lastReadId !== null && t <= this.state.lastReadId || e.socket?.send({
				type: "read",
				upTo: t
			}) && (this.state.lastReadId = t);
		}, rc));
	}
	scheduleRefresh() {
		let e = this.session;
		this.clearTimer("refresh");
		let t = (e.exp - Cs.refreshLeadS) * 1e3;
		e.refresh = this.deps.setTimeout(() => {
			e.refresh = null, this.emit("token-expiring", { exp: e.exp });
		}, Math.max(0, t - this.deps.now()));
	}
	clearTimer(e) {
		let t = this.session;
		t && t[e] !== null && (this.deps.clearTimeout(t[e]), t[e] = null);
	}
	teardown() {
		this.session &&= (this.clearTimer("refresh"), this.clearTimer("read"), this.session.socket?.stop(), null);
	}
};
function lc(e) {
	return new cc(e);
}
var uc = null;
function dc() {
	return uc ??= lc({
		WebSocket: globalThis.WebSocket,
		setTimeout: (e, t) => globalThis.setTimeout(e, t),
		clearTimeout: (e) => globalThis.clearTimeout(e),
		now: () => Date.now(),
		random: () => Math.random(),
		uuid: () => oc(globalThis.crypto),
		document: typeof document > "u" ? void 0 : document,
		moduleUrl: import.meta.url
	}), uc;
}
// src/emoji/insert.ts
function fc(e, t, n, r, i) {
	let a = Math.max(0, Math.min(t, n, e.length)), o = Math.min(e.length, Math.max(t, n)), s = e.slice(0, a) + r + e.slice(o);
	return s.trim().length > i ? null : {
		value: s,
		caret: a + r.length
	};
}
// src/emoji/data.ts
var pc = {
	smileys: "😀 grinning smile|😄 smile laugh|😅 sweat relief|🤣 rofl laugh|😂 joy tears|🙂 slight smile|😉 wink|😊 blush happy|😇 angel halo|🥰 love hearts|😍 heart eyes|🤩 star struck|😘 kiss|😋 yum tasty|😜 tongue silly|🤪 zany crazy|🤗 hug thanks|🤫 shush secret|🤔 thinking hmm|🙄 eye roll|😴 sleeping tired|😷 mask sick|🤯 mind blown|🥳 party celebrate|😎 cool sunglasses|🥺 pleading|😢 cry sad|😭 sob crying|😱 scream fear|😡 angry rage|💀 skull dead|💩 poop|👻 ghost|🤖 robot",
	people: "👋 wave hello|✋ hand stop|👌 ok perfect|✌️ victory peace|🤞 fingers crossed|🤘 rock horns|👈 left point|👉 right point|👍 thumbs up|👎 thumbs down|👊 punch bump|👏 clap bravo|🙌 hooray hands|🤝 handshake deal|🙏 pray thanks|💪 muscle strong|🧠 brain smart|👀 eyes look|🙋 raising hand|🤷 shrug|🤦 facepalm|💃 dance|🏃 run",
	animals: "🐶 dog puppy|🐱 cat kitten|🐰 rabbit bunny|🦊 fox|🐻 bear|🐼 panda|🐯 tiger|🦁 lion|🐸 frog|🐧 penguin|🦜 parrot bird|🦄 unicorn|🐝 bee|🦋 butterfly|🐙 octopus|🐳 whale|🦈 shark|🐉 dragon|🌴 palm tree|🍀 clover luck|🌸 blossom flower|🌹 rose|🌻 sunflower|🌙 moon night|⭐ star|☀️ sun sunny|🌈 rainbow|❄️ snowflake cold|🔥 fire hot|🌊 wave ocean",
	food: "🍕 pizza|🍎 apple|🍌 banana|🍇 grapes|🍓 strawberry|🥑 avocado|🌶️ pepper spicy|🍞 bread|🍳 egg breakfast|🍔 burger|🍟 fries|🌮 taco|🍜 ramen noodles|🍣 sushi|🍿 popcorn|🍩 donut|🎂 cake birthday|🍫 chocolate|🍦 ice cream|☕ coffee|🥤 soda drink|🍺 beer|🥂 toast champagne",
	activities: "⚽ soccer football|🏀 basketball|⚾ baseball|🎾 tennis|🛹 skateboard|🏆 trophy win|🥇 gold medal|🎮 game controller|👾 invader game|♟️ chess|🎯 target bullseye|🎨 art paint|🎬 movie film|🎤 microphone sing|🎧 headphones music|🎸 guitar|🎉 party tada|🎈 balloon|🎁 gift present",
	objects: "💡 idea bulb|📱 phone mobile|💻 laptop computer|📷 camera photo|⏳ hourglass wait|📅 calendar date|✏️ pencil|📚 books study|🔒 lock|🔑 key|⚙️ gear settings|💰 money|📦 package box|✉️ mail envelope|🔔 bell|👑 crown|🚀 rocket launch|✈️ airplane travel|🚗 car|🏠 house home",
	symbols: "❤️ heart love|💚 green heart|💙 blue heart|💔 broken heart|💕 hearts love|💯 hundred perfect|💬 speech chat|💤 zzz sleep|✨ sparkles magic|⚡ lightning zap|✅ check done|❌ cross no|❓ question|⚠️ warning|🚫 prohibited no|➕ plus add|🔴 red circle|🟢 green circle|➡️ right arrow|🔄 repeat refresh|🆘 sos help|🎵 music note|🚩 red flag"
}, mc = (e) => e.split("|").map((e) => {
	let [t = "", ...n] = e.split(" ");
	return {
		char: t,
		keywords: n
	};
}), hc = Object.entries(pc).map(([e, t]) => {
	let n = mc(t);
	return {
		id: e,
		icon: n[0].char,
		emoji: n
	};
}), gc = hc.flatMap((e) => e.emoji), _c = new Map(gc.map((e) => [e.char, e])), vc = (e) => _c.get(e);
function yc(e, t = gc) {
	let n = e.toLowerCase().split(/\s+/).filter(Boolean);
	return n.length ? t.filter((e) => n.every((t) => e.char === t || e.keywords.some((e) => e.startsWith(t)))) : [];
}
// src/emoji/recent.ts
var bc = "parrot:emoji-recent";
function xc() {
	try {
		return globalThis.localStorage ?? null;
	} catch {
		return null;
	}
}
function Sc(e) {
	try {
		let t = JSON.parse(e?.getItem("parrot:emoji-recent") ?? "[]");
		return Array.isArray(t) ? t.filter((e) => typeof e == "string" && e.length <= 16).slice(0, 16) : [];
	} catch {
		return [];
	}
}
var Cc = (e, t) => [t, ...e.filter((e) => e !== t)].slice(0, 16);
function wc(e, t) {
	try {
		e?.setItem(bc, JSON.stringify(t));
	} catch {}
}
// src/elements/EmojiPicker.ce.vue?vue&type=script&setup=true&lang.ts
var Tc = ["aria-label"], Ec = [
	"placeholder",
	"aria-label",
	"aria-controls"
], Dc = ["aria-label"], Oc = [
	"aria-selected",
	"aria-controls",
	"aria-label",
	"title",
	"tabindex",
	"onClick"
], kc = { "aria-hidden": "true" }, Ac = ["id", "aria-label"], jc = [
	"aria-label",
	"tabindex",
	"onClick"
], Mc = {
	key: 0,
	class: "none"
}, Nc = {
	class: "visually-hidden",
	"aria-live": "polite"
}, Pc = /*@__PURE__*/ er({
	__name: "EmojiPicker.ce",
	props: {
		t: { type: Object },
		insert: { type: Function }
	},
	emits: ["close"],
	setup(e) {
		let t = e, n = xc(), r = Sc(n), i = r.flatMap((e) => vc(e) ?? []), a = $(() => [...i.length ? [{
			id: "recent",
			icon: "🕘",
			name: t.t.emojiRecent
		}] : [], ...hc.map((e) => ({
			id: e.id,
			icon: e.icon,
			name: t.t.emojiCategories[e.id]
		}))]), o = /* @__PURE__ */ L(a.value[0].id), s = /* @__PURE__ */ L(""), c = /* @__PURE__ */ L(0), l = $(() => s.value.trim() !== ""), u = $(() => l.value ? yc(s.value) : o.value === "recent" ? i : hc.find((e) => e.id === o.value).emoji), d = $(() => l.value ? t.t.emojiSearch : a.value.find((e) => e.id === o.value).name), f = $(() => l.value ? t.t.emojiResults(u.value.length) : ""), p = /* @__PURE__ */ L(null), m = /* @__PURE__ */ L(null), h = tr();
		gr(() => p.value?.focus()), Ln(u, () => {
			c.value = 0, m.value?.scrollTo(0, 0);
		});
		let g = () => [...m.value?.querySelectorAll(".em") ?? []];
		function _(e) {
			if (!m.value?.clientWidth) return 8;
			let t = e.findIndex((t) => t.offsetTop !== e[0].offsetTop);
			return t === -1 ? e.length : t;
		}
		function v(e, t, n, r) {
			return {
				ArrowLeft: t - 1,
				ArrowRight: t + 1,
				ArrowUp: t - r,
				ArrowDown: t + r,
				Home: 0,
				End: n
			}[e];
		}
		function y(e) {
			let t = g(), n = v(e.key, c.value, t.length - 1, _(t));
			if (n !== void 0) {
				if (e.preventDefault(), n < 0 && e.key === "ArrowUp") return p.value?.focus();
				c.value = Math.max(0, Math.min(n, t.length - 1)), t[c.value]?.focus();
			}
		}
		function b(e) {
			e.key === "Enter" ? (e.preventDefault(), l.value && u.value[0] && C(u.value[0])) : e.key === "ArrowDown" && u.value.length && (e.preventDefault(), g()[0]?.focus());
		}
		function x(e) {
			o.value = e, s.value = "";
		}
		function S(e) {
			let t = a.value.map((e) => e.id), n = v(e.key, t.indexOf(o.value), t.length - 1, 0);
			if (n === void 0 || e.key === "ArrowUp" || e.key === "ArrowDown") return;
			e.preventDefault();
			let r = (n + t.length) % t.length;
			x(t[r]), e.currentTarget.children[r].focus();
		}
		function C(e, i = !0) {
			t.insert(e.char, i) && (r = Cc(r, e.char), wc(n, r));
		}
		function w(e, t, n) {
			c.value = t, C(e, n.detail === 0);
		}
		return (t, n) => (J(), Y("div", {
			class: "picker",
			role: "dialog",
			"aria-label": e.t.emoji,
			onKeydown: n[2] ||= fs(us((e) => t.$emit("close"), ["stop", "prevent"]), ["esc"])
		}, [
			jn(X("input", {
				ref_key: "search",
				ref: p,
				"onUpdate:modelValue": n[0] ||= (e) => s.value = e,
				class: "search",
				type: "text",
				autocomplete: "off",
				spellcheck: "false",
				placeholder: e.t.emojiSearch,
				"aria-label": e.t.emojiSearch,
				"aria-controls": R(h),
				onKeydown: b
			}, null, 40, Ec), [[ss, s.value]]),
			X("div", {
				class: "tabs",
				role: "tablist",
				"aria-label": e.t.emoji,
				onKeydown: S
			}, [(J(!0), Y(G, null, Er(a.value, (e) => (J(), Y("button", {
				key: e.id,
				type: "button",
				role: "tab",
				class: _e(["tab", { current: !l.value && e.id === o.value }]),
				"aria-selected": e.id === o.value,
				"aria-controls": R(h),
				"aria-label": e.name,
				title: e.name,
				tabindex: e.id === o.value ? 0 : -1,
				onClick: (t) => x(e.id)
			}, [X("span", kc, k(e.icon), 1)], 10, Oc))), 128))], 40, Dc),
			X("div", {
				id: R(h),
				ref_key: "grid",
				ref: m,
				class: "grid",
				role: "tabpanel",
				"aria-label": d.value,
				onKeydown: y
			}, [(J(!0), Y(G, null, Er(u.value, (e, t) => (J(), Y("button", {
				key: e.char,
				type: "button",
				class: "em",
				"aria-label": e.keywords[0],
				tabindex: t === c.value ? 0 : -1,
				onMousedown: n[1] ||= us(() => {}, ["prevent"]),
				onClick: (n) => w(e, t, n)
			}, k(e.char), 41, jc))), 128)), l.value && !u.value.length ? (J(), Y("p", Mc, k(e.t.emojiResults(0)), 1)) : ia("", !0)], 40, Ac),
			X("p", Nc, k(f.value), 1)
		], 40, Tc));
	}
}), Fc = ".picker{z-index:1;width:min(328px,100% - 24px);max-height:var(--_picker-max,320px);box-sizing:border-box;background:var(--_surface);border-radius:var(--_radius);box-shadow:0 0 0 1px var(--_border), 0 18px 40px -16px #081e1273;flex-direction:column;gap:6px;padding:8px;display:flex;position:absolute;inset-block-end:calc(100% + 6px);inset-inline-end:12px}@keyframes parrot-picker-in{0%{opacity:0;scale:.96}}@media (prefers-reduced-motion:no-preference){.picker{transform-origin:calc(100% - 74px) calc(100% + 40px);animation:parrot-picker-in .16s var(--_ease-out)}}.search{box-sizing:border-box;width:100%;min-height:36px;font:inherit;color:var(--_text);background:var(--_surface-raised);border:1px solid var(--_border);border-radius:calc(var(--_radius) * .6);flex:none;padding:6px 12px;font-size:.93em}.search::placeholder{color:var(--_text-muted)}.tabs{border-bottom:1px solid var(--_border);flex:none;padding-bottom:6px;display:flex}.picker button{width:auto;font:inherit;color:inherit;cursor:pointer;font-family:\"Apple Color Emoji\", \"Segoe UI Emoji\", \"Noto Color Emoji\", var(--_font), sans-serif;background:0 0;border:0;place-items:center;padding:0;display:grid}.tab{border-radius:calc(var(--_radius) * .5);opacity:.6;flex:1 1 0;height:34px;font-size:18px;line-height:1;position:relative}.tab:hover,.tab.current{opacity:1}.tab:hover{background:var(--_surface-raised)}.tab.current:after{content:\"\";background:var(--_accent);border-radius:2px;height:2px;position:absolute;inset:auto 30% -7px}.grid{overscroll-behavior:contain;scrollbar-width:thin;flex:auto;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));grid-auto-rows:36px;align-content:start;height:196px;min-height:72px;display:grid;overflow-y:auto}.em{border-radius:calc(var(--_radius) * .5);height:36px;font-size:22px;line-height:1}.em:hover{background:var(--_surface-raised)}.picker button:focus-visible,.search:focus-visible{outline:var(--_focus-ring);outline-offset:-2px}.none{text-align:center;color:var(--_text-muted);grid-column:1/-1;margin:0;padding:24px 8px;font-size:.87em}", Ic = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, Lc = /*#__PURE__*/ Ic(Pc, [["styles", [Fc]]]), Rc = ["for"], zc = ["id", "placeholder"], Bc = [
	"aria-label",
	"aria-expanded",
	"aria-controls"
], Vc = ["disabled", "aria-label"], Hc = 450, Uc = "input, textarea, button, select, a[href], [tabindex]", Wc = /*#__PURE__*/ Ic(/* @__PURE__ */ er({
	__name: "MessageComposer.ce",
	props: {
		t: { type: Object },
		online: { type: Boolean },
		send: { type: Function },
		emoji: { type: Boolean }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ L(""), r = tr(), i = tr(), a = $(() => n.value.trim().length), o = $(() => t.online && a.value > 0), s = /* @__PURE__ */ L(null), c = /* @__PURE__ */ L(null), l = /* @__PURE__ */ L(null), u = /* @__PURE__ */ L(null), d = /* @__PURE__ */ L(!1), f = /* @__PURE__ */ L();
		function p() {
			o.value && t.send(n.value) && (n.value = "");
		}
		function m(e) {
			if (e.key === "Escape" && d.value) return _(!1);
			e.key !== "Enter" || e.shiftKey || e.isComposing || (e.preventDefault(), p());
		}
		function h(e, t) {
			let r = c.value;
			if (!r) return !1;
			let i = fc(n.value, r.selectionStart, r.selectionEnd, e, Cs.messageMax);
			return i ? (n.value = i.value, _n(() => {
				t || r.focus(), r.setSelectionRange(i.caret, i.caret);
			}), !0) : !1;
		}
		function g() {
			let e = s.value?.parentElement?.getBoundingClientRect(), t = s.value?.getBoundingClientRect().top;
			e?.height && t !== void 0 && (f.value = `${Math.max(120, Math.floor(t - e.top - 14))}px`);
		}
		function _(e) {
			d.value = !1, e && l.value?.focus();
		}
		function v() {
			if (d.value) return _(!0);
			g(), d.value = !0;
		}
		function y(e) {
			let t = e.composedPath(), n = u.value?.$el;
			if (n && t.includes(n) || t.includes(l.value)) return;
			let r = s.value?.getRootNode(), i = !!n && n.contains(r?.activeElement ?? null), a = t.some((e) => e instanceof Element && e.matches(Uc));
			_(i && !a);
		}
		return Ln(d, (e) => {
			e ? (document.addEventListener("pointerdown", y, !0), window.addEventListener("resize", g)) : (document.removeEventListener("pointerdown", y, !0), window.removeEventListener("resize", g));
		}), Ln(() => t.emoji, (e) => !e && (d.value = !1)), br(() => d.value = !1), (t, g) => (J(), Y("form", {
			ref_key: "form",
			ref: s,
			part: "composer",
			class: "composer",
			style: fe(f.value && { "--_picker-max": f.value }),
			onSubmit: us(p, ["prevent"])
		}, [
			X("label", {
				class: "visually-hidden",
				for: R(r)
			}, k(e.t.inputLabel), 9, Rc),
			jn(X("textarea", {
				id: R(r),
				ref_key: "input",
				ref: c,
				"onUpdate:modelValue": g[0] ||= (e) => n.value = e,
				part: "input",
				rows: "1",
				placeholder: e.t.placeholder,
				onKeydown: m
			}, null, 40, zc), [[ss, n.value]]),
			a.value > Hc ? (J(), Y("span", {
				key: 0,
				class: _e(["counter", { over: a.value > R(Cs).messageMax }]),
				"aria-live": "polite"
			}, k(a.value) + "/" + k(R(Cs).messageMax), 3)) : ia("", !0),
			e.emoji ? (J(), Y(G, { key: 1 }, [X("button", {
				ref_key: "emojiButton",
				ref: l,
				type: "button",
				class: "emoji-button",
				"aria-label": e.t.emoji,
				"aria-haspopup": "dialog",
				"aria-expanded": d.value,
				"aria-controls": d.value ? R(i) : void 0,
				onClick: v
			}, [...g[2] ||= [X("svg", {
				width: "22",
				height: "22",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.8",
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
				"aria-hidden": "true"
			}, [
				X("circle", {
					cx: "12",
					cy: "12",
					r: "9"
				}),
				X("path", { d: "M8.5 14.5a4.5 4.5 0 0 0 7 0" }),
				X("path", {
					d: "M9 9.5h.01M15 9.5h.01",
					"stroke-width": "2.6"
				})
			], -1)]], 8, Bc), d.value ? (J(), Yi(Lc, {
				key: 0,
				id: R(i),
				ref_key: "picker",
				ref: u,
				t: e.t,
				insert: h,
				onClose: g[1] ||= (e) => _(!0)
			}, null, 8, ["id", "t"])) : ia("", !0)], 64)) : ia("", !0),
			X("button", {
				type: "submit",
				part: "send-button",
				disabled: !o.value,
				"aria-label": e.t.send
			}, [Dr(t.$slots, "send-icon")], 8, Vc)
		], 36));
	}
}), [["styles", [".composer{border-top:1px solid var(--_border);align-items:flex-end;gap:8px;padding:12px;display:flex;position:relative}textarea{box-sizing:border-box;resize:none;min-width:0;min-height:44px;font:inherit;color:var(--_text);background:var(--_surface-raised);border:1px solid var(--_border);field-sizing:content;border-radius:22px;flex:auto;max-height:8lh;padding:10px 16px;line-height:1.45}textarea::placeholder{color:var(--_text-muted)}.counter{color:var(--_text-muted);align-self:center;font-size:.8em}.counter.over{color:var(--_danger)}.composer>button{width:44px;height:44px;font:inherit;cursor:pointer;color:var(--_accent-text);background:var(--_accent);border:0;border-radius:50%;flex:none;place-items:center;padding:0;display:grid}@media (prefers-reduced-motion:no-preference){.composer>button{transition:transform .16s var(--_ease-out)}.composer>button:active:not(:disabled){transform:scale(.92)}}.composer>button:disabled{cursor:not-allowed;opacity:.5}.composer>.emoji-button{color:var(--_text-muted);background:0 0}.composer>.emoji-button:hover,.composer>.emoji-button[aria-expanded=true]{color:var(--_text);background:var(--_surface-raised)}textarea:focus-visible,.composer>button:focus-visible{outline:var(--_focus-ring);outline-offset:2px}.visually-hidden{clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}"]]]), Gc = ["aria-label"], Kc = ["part"], qc = { class: "meta" }, Jc = ["datetime"], Yc = {
	part: "text",
	class: "text"
}, Xc = /*#__PURE__*/ Ic(/* @__PURE__ */ er({
	__name: "MessageList.ce",
	props: {
		messages: { type: Array },
		youId: { type: [String, null] },
		lang: { type: String },
		label: { type: String }
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ L(null);
		Ln(() => t.messages.length, async () => {
			let e = n.value;
			if (!e) return;
			let t = e.scrollHeight - e.scrollTop - e.clientHeight < 24;
			await _n(), t && (e.scrollTop = e.scrollHeight);
		});
		let r = (e) => new Intl.DateTimeFormat(t.lang, {
			hour: "2-digit",
			minute: "2-digit"
		}).format(e);
		return (t, i) => (J(), Y("div", {
			ref_key: "list",
			ref: n,
			class: "messages",
			part: "messages",
			role: "log",
			"aria-live": "polite",
			"aria-label": e.label
		}, [e.messages.length === 0 ? Dr(t.$slots, "empty", {}, void 0, void 0, 0) : (J(), Yi(Go, {
			key: 1,
			tag: "ol",
			name: "enter"
		}, {
			default: An(() => [(J(!0), Y(G, null, Er(e.messages, (t) => (J(), Y("li", {
				key: R(Js)(t),
				part: t.user.id === e.youId ? "message message-own" : "message",
				class: _e({
					own: t.user.id === e.youId,
					pending: t.pending,
					failed: t.failed
				})
			}, [X("span", qc, [X("span", {
				part: "author",
				class: "author",
				style: fe(t.user.id === e.youId ? void 0 : { color: t.user.color })
			}, k(t.user.nick), 5), X("time", {
				part: "time",
				datetime: new Date(t.ts).toISOString()
			}, k(r(t.ts)), 9, Jc)]), X("span", Yc, k(t.text), 1)], 10, Kc))), 128))]),
			_: 1
		}))], 8, Gc));
	}
}), [["styles", [".messages{flex:auto;min-height:0;padding:16px;overflow-y:auto}@media (prefers-reduced-motion:no-preference){.messages{scroll-behavior:smooth}}ol{gap:var(--_gap);flex-direction:column;margin:0;padding:0;list-style:none;display:flex}li{flex-direction:column;align-self:flex-start;align-items:flex-start;max-width:82%;display:flex}li.own{align-self:flex-end;align-items:flex-end}li.pending{opacity:.6}.meta{align-items:baseline;gap:6px;margin:0 4px 4px;font-size:.83em;display:flex}.author{font-weight:600}time{color:var(--_text-muted)}.text{color:var(--_text);background:var(--_other-bubble);border-radius:var(--_radius) var(--_radius) var(--_radius) calc(var(--_radius) * .35);white-space:pre-wrap;overflow-wrap:anywhere;padding:9px 13px}.own .text{color:var(--_accent-text);background:var(--_own-bubble);border-radius:var(--_radius) var(--_radius) calc(var(--_radius) * .35) var(--_radius)}.failed .text{outline:1px solid var(--_danger);outline-offset:1px}@media (prefers-reduced-motion:no-preference){.enter-enter-active{transition:opacity .46s var(--_ease-out), transform .46s var(--_ease-out)}.enter-enter-from{opacity:0;transform:translateY(10px)scale(.97)}}"]]]), Zc = typeof Intl < "u" && "Segmenter" in Intl ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : null;
function Qc(e) {
	let t = e.trim();
	return (Zc ? Array.from(Zc.segment(t), (e) => e.segment) : Array.from(t)).slice(0, 2).join("").toUpperCase();
}
// src/elements/logo.ts
var $c = {
	viewBox: "0 0 74 84",
	head: {
		cx: 33.74828,
		cy: 32.54834,
		rx: 25.048723,
		ry: 14.849242
	},
	body: "m 56.109375,0 c 0,1.99557e-4 -0.0017,0.359375 -0.361328,0.359375 -0.3597,0.359697 -0.358725,0.7203781 -1.078125,1.0800781 l -1.080078,1.078125 c -0.7192,0.35961 -1.437175,0.7204682 -1.796875,1.0800782 -0.7193,0.35966 -1.439003,0.7182799 -2.158203,1.4374999 -0.7193,0.35965 -1.798278,0.7204282 -2.517579,1.0800782 -0.719299,0.71928 -1.798178,1.4390881 -2.517578,1.7988281 -1.079,0.71935 -1.797953,1.437215 -2.876953,1.796875 -2.1579,1.0789605 -4.316609,1.7982785 -6.474609,2.5175785 -2.1578,1.079 -3.955706,1.439003 -5.753906,2.158203 -6.1144,1.079 -11.871075,3.596984 -16.546875,6.833984 7.9129,6.1146 22.660156,20.142153 22.660156,39.564453 0,0 -0.458075,-0.06326 -1.234375,-0.06836 C 34.750447,60.802397 35.1259,60.8961 35.5,61 c -3.5286,0 -6.388434,0.514662 -8.677734,1.476562 -2.0058,1.0136 -4.061807,2.592569 -5.816407,5.042969 C 19.946859,69.355931 19.308,71.536 19,74 c -2.5732,3.4309 -3.690269,4.886462 -4.355469,5.726562 -2.4167,3.356601 -2.416015,3.359375 -2.416015,3.359375 26.6159,-5.035399 26.615234,-5.037109 26.615234,-5.037109 3.9562,0 7.553891,-0.719603 11.150391,-2.158203 h 0.720703 c 13.3078,-4.6758 23.019531,-16.543663 23.019531,-29.851563 -1e-4,-7.9128 -3.237713,-15.106628 -8.632813,-20.861328 0.3597,0 0.718425,3.25e-4 1.078125,-0.359375 1.079001,-0.3597 2.159182,-0.720053 3.238282,-1.439453 0.7193,-0.7193 1.798503,-1.438803 2.158203,-2.158203 0.3596,-0.3596 0.716797,-0.720478 0.716797,-1.080078 0.3597,-0.3597 0.361328,-0.718425 0.361328,-1.078125 0.3594,-0.3597 0.35935,-1.079853 0.71875,-1.439453 v -0.359375 c -0.6766,-0.3383 -0.71635,-0.358175 -0.71875,-0.359375 h -0.361328 c -0.3596,2e-4 -0.7184,0.359375 -1.4375,0.359375 -0.3598,0.3595 -1.0779,0.359375 -1.4375,0.359375 -0.7194,0.3597 -1.438903,0.361328 -2.158203,0.361328 h -2.519532 c -1.079,0.3597 -1.797953,0.359375 -2.876953,0.359375 -1.0788,0 -1.798053,0.359375 -2.876953,0.359375 h -1.787109 c 1.433319,-1e-6 2.510207,-6.74e-4 3.945312,-0.359375 1.079,-0.3598 2.516703,-1.079528 3.595703,-1.798828 1.0789,-0.3597 1.800232,-1.079203 2.519532,-2.158203 1.0789,-0.7193 1.437275,-1.438578 1.796875,-2.517578 0.3597,-0.3597 0.361003,-0.720378 0.720703,-1.080078 V 9.7109375 c 0.3596,-0.71925 0.357422,-1.0797831 0.357422,-1.4394531 v -0.71875 h -1.078125 c -0.3596,0.35965 -0.7182,0.35911 -1.4375,0.71875 -0.3597,0.35956 -0.720254,0.3610931 -1.439454,0.7207031 -0.629499,0.31469 -1.259171,0.3537694 -1.888671,0.5996094 l -0.539063,0.2382812 c -0.6296,0.2460199 -1.259172,0.2867629 -1.888672,0.6015629 -1.0788,0 -1.798153,0.357197 -2.876953,0.716797 -0.7193,0 -1.797953,0.720478 -2.876953,1.080078 -1.0788,0.3596 -2.157528,0.35925 -3.236328,0.71875 -1.079,0.3597 -2.518656,0.361103 -3.597656,0.720703 0.7192,-0.3597 1.077775,-0.718525 1.796875,-1.078125 1.0791,-0.7194 2.159606,-1.438903 2.878906,-2.158203 0.7193,-1.0789904 1.438903,-2.1595666 2.158203,-2.8789066 0.3596,-1.07886 0.718525,-2.1576432 1.078125,-2.8769532 V 2.1582031 c 0,-0.71923 1.25e-4,-1.077907 -0.359375,-1.43749998 V 0 Z M 44.009766,23 c 2.178956,0.02026 4.440843,0.533109 6.746093,1.419922 1.8039,0.694 2.703466,2.719537 2.009766,4.523437 -0.6941,1.8039 -2.717484,2.703666 -4.521484,2.009766 -2.811,-1.0813 -4.731341,-1.117456 -6.056641,-0.722656 -1.2665,0.3775 -2.510647,1.304178 -3.685547,3.267578 -0.9925,1.6585 -3.140228,2.197378 -4.798828,1.205078 -1.6584,-0.9927 -2.197578,-3.142181 -1.205078,-4.800781 1.8249,-3.0495 4.331553,-5.37996 7.689453,-6.38086 C 41.424813,23.152747 42.702392,22.987844 44.009766,23 Z",
	wing: "M12.9482 21.2207C20.8611 27.3352 35.6074 41.3627 35.6074 60.7852C35.5962 60.7836 35.2813 60.7392 34.7393 60.7217C27.5701 58.3348 17.2468 61.333 15.6641 72.3945C6.17503 66.4875 0 57.0348 0 46.0381C5.11667e-05 35.9673 5.03545 27.3352 12.9482 21.2207ZM15.7998 31.6006C14.7208 30.1619 13.2819 29.4428 12.5625 30.1621C12.203 30.5219 12.9221 31.96 14.001 33.3984C15.08 34.8371 16.5189 35.5572 17.2383 34.8379C17.5979 34.4783 17.2383 33.0392 15.7998 31.6006Z"
}, el = ["lang"], tl = { part: "header" }, nl = { class: "head" }, rl = {
	key: 0,
	class: "room"
}, il = {
	key: 1,
	class: "status"
}, al = {
	key: 2,
	class: "faces",
	"aria-hidden": "true"
}, ol = {
	key: 0,
	part: "banner",
	class: "banner",
	role: "status"
}, sl = {
	part: "empty",
	class: "empty"
}, cl = {
	part: "powered-by",
	class: "powered-by"
}, ll = ["viewBox"], ul = ["d"], dl = ["d"], fl = /*@__PURE__*/ er({
	__name: "ParrotChat.ce",
	props: {
		token: { type: String },
		open: { type: [Boolean, String] },
		server: { type: String },
		emoji: { type: String }
	},
	setup(e) {
		let t = e, n = zo(), r = dc(), i = r.state, a = Symbol("parrot-chat"), o = /* @__PURE__ */ L(null), s = [...xs, ...Ss].map((e) => r.on(e, (t) => bs(n, `parrot:${e}`, t)));
		s.push(r.on("error", (e) => {
			let t = e.code;
			(t === "rate_limited" || t === "too_long") && (o.value = t);
		})), Ln(() => [t.token, t.server], ([e, t], n) => {
			e ? r.setToken(e, t || void 0) : n?.[0] && r.setToken(null);
		}, { immediate: !0 }), Ln(() => t.open, (e) => r.setOpen(a, e !== void 0 && e !== !1 && e !== "false"), { immediate: !0 });
		let c = !1;
		gr(() => {
			c = !0, i.status === "online" && queueMicrotask(() => {
				c && i.status === "online" && bs(n, "parrot:ready", sc({
					you: i.you,
					users: i.users
				}));
			});
		}), br(() => {
			c = !1, r.setOpen(a, !1), u.disconnect();
			for (let e of s) e();
		});
		let l = /* @__PURE__ */ L(n.getAttribute("lang")), u = new MutationObserver(() => {
			l.value = n.getAttribute("lang");
		});
		u.observe(n, {
			attributes: !0,
			attributeFilter: ["lang"]
		});
		let d = $(() => Vs(l.value, t.token, document.documentElement.lang)), f = $(() => zs[d.value]), p = $(() => {
			switch (i.status) {
				case "connecting": return f.value.connecting;
				case "offline": return f.value.offline;
				case "unavailable": return f.value.unavailable;
				case "needs-token": return f.value.needsToken;
			}
			return o.value === "rate_limited" ? f.value.rateLimited : o.value === "too_long" ? f.value.tooLong : null;
		}), m = $(() => t.token ? Rs(t.token)?.room ?? null : null), h = $(() => i.status === "online"), g = $(() => t.emoji !== "off"), _ = $(() => i.users.slice(0, 3));
		function v(e) {
			let t = r.send(e);
			return t.ok ? o.value = null : t.code === "too_long" && (o.value = "too_long"), t.ok;
		}
		return (e, t) => (J(), Y("section", {
			class: "chat",
			lang: d.value
		}, [
			X("header", tl, [Dr(e.$slots, "header", {}, () => [X("div", nl, [
				m.value ? (J(), Y("span", rl, k(m.value), 1)) : ia("", !0),
				h.value ? (J(), Y("span", il, k(f.value.online(R(i).users.length)), 1)) : ia("", !0),
				h.value && _.value.length ? (J(), Y("span", al, [(J(!0), Y(G, null, Er(_.value, (e) => (J(), Y("span", {
					key: e.id,
					class: "face",
					style: fe({ background: e.color })
				}, k(R(Qc)(e.nick)), 5))), 128))])) : ia("", !0)
			])])]),
			p.value ? (J(), Y("p", ol, k(p.value), 1)) : ia("", !0),
			Z(Xc, {
				messages: R(i).messages,
				"you-id": R(i).you?.id ?? null,
				lang: d.value,
				label: f.value.log
			}, {
				empty: An(() => [X("div", sl, [Dr(e.$slots, "empty", {}, () => [ra(k(f.value.empty), 1)])])]),
				_: 3
			}, 8, [
				"messages",
				"you-id",
				"lang",
				"label"
			]),
			Z(Wc, {
				t: f.value,
				online: h.value,
				send: v,
				emoji: g.value
			}, {
				"send-icon": An(() => [Dr(e.$slots, "send-icon", {}, () => [t[0] ||= X("svg", {
					class: "send-icon",
					width: "18",
					height: "18",
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "2.4",
					"stroke-linecap": "round",
					"stroke-linejoin": "round",
					"aria-hidden": "true"
				}, [X("path", { d: "M5 12h14M13 6l6 6-6 6" })], -1)])]),
				_: 3
			}, 8, [
				"t",
				"online",
				"emoji"
			]),
			X("small", cl, [(J(), Y("svg", {
				class: "logo",
				viewBox: R($c).viewBox,
				"aria-hidden": "true"
			}, [
				X("ellipse", ca(R($c).head, { fill: "#2f4858" }), null, 16),
				X("path", {
					d: R($c).body,
					fill: "#15985d"
				}, null, 8, ul),
				X("path", {
					d: R($c).wing,
					fill: "#f7e382"
				}, null, 8, dl)
			], 8, ll)), ra(" " + k(f.value.poweredBy), 1)])
		], 8, el));
	}
}), pl = ":host{--_font:var(--parrot-font);--_font-size:var(--parrot-font-size);--_text:var(--parrot-text,light-dark(#18221c,#eef1ec));--_text-muted:var(--parrot-text-muted,light-dark(#657269,#9aa89e));--_surface:var(--parrot-surface,light-dark(#fff,#18211b));--_surface-raised:var(--parrot-surface-raised,light-dark(#f1f3f0,#243029));--_border:var(--parrot-border,light-dark(#e3e7e2,#2e3a32));--_accent:var(--parrot-accent,light-dark(#117f4c,#2fb574));--_accent-text:var(--parrot-accent-text,light-dark(#fff,#0f1a13));--_own-bubble:var(--parrot-own-bubble,var(--_accent));--_other-bubble:var(--parrot-other-bubble,var(--_surface-raised));--_radius:var(--parrot-radius,16px);--_gap:var(--parrot-gap,.625rem);--_shadow:var(--parrot-shadow,0 30px 60px -30px #081e128c);--_focus-ring:var(--parrot-focus-ring,2px solid var(--_accent));--_danger:var(--parrot-danger,light-dark(#c84c40,#e4574a));--_beak:#f7e382;--_beak-text:#2a2410;--_online:#2fb574;--_ease-out:cubic-bezier(.23, 1, .32, 1);display:block}", ml = /* @__PURE__ */ Io(/* @__PURE__ */ Ic(fl, [["styles", [pl, ".chat{box-sizing:border-box;height:100%;font-family:var(--_font);font-size:var(--_font-size);color:var(--_text);background:var(--_surface);border-radius:calc(var(--_radius) + 6px);box-shadow:0 0 0 1px var(--_border), var(--_shadow);flex-direction:column;line-height:1.45;display:flex;overflow:hidden}[part=header]{border-bottom:1px solid var(--_border)}.head{align-items:center;gap:12px;min-height:24px;padding:14px 16px;display:flex}.room{text-overflow:ellipsis;white-space:nowrap;font-weight:600;overflow:hidden}.status{color:var(--_text-muted);white-space:nowrap;align-items:center;gap:6px;font-size:.87em;display:flex}.status:before{content:\"\";background:var(--_online);width:8px;height:8px;box-shadow:0 0 0 3px color-mix(in srgb, var(--_online) 20%, transparent);border-radius:50%}.faces{margin-inline-start:auto;display:flex}.face{color:#fff;width:24px;height:24px;box-shadow:0 0 0 2px var(--_surface);border-radius:50%;place-items:center;font-size:11px;font-weight:700;line-height:1;display:grid}.face+.face{margin-inline-start:-7px}.banner{padding:calc(var(--_gap) / 2) 16px;color:var(--_text-muted);background:var(--_surface-raised);border-bottom:1px solid var(--_border);margin:0;font-size:.85em}.empty{padding:var(--_gap);text-align:center;color:var(--_text-muted)}.powered-by{color:var(--_text-muted);justify-content:center;align-items:center;gap:6px;padding:0 0 10px;font-size:.77em;display:flex}.logo{flex:none;width:11px;height:13px}"]]]));
// src/elements/use-fragment.ts
function hl(e) {
	let t = zo(), n = dc(), r = n.state, i = xs.map((e) => n.on(e, (n) => bs(t, `parrot:${e}`, n)));
	Ln(() => [e.token, e.server], ([e, t], r) => {
		e ? n.setToken(e, t || void 0) : r?.[0] && n.setToken(null);
	}, { immediate: !0 });
	let a = !1;
	gr(() => {
		a = !0, r.status === "online" && queueMicrotask(() => {
			a && r.status === "online" && bs(t, "parrot:ready", sc({
				you: r.you,
				users: r.users
			}));
		});
	});
	let o = /* @__PURE__ */ L(t.getAttribute("lang")), s = new MutationObserver(() => {
		o.value = t.getAttribute("lang");
	});
	return s.observe(t, {
		attributes: !0,
		attributeFilter: ["lang"]
	}), br(() => {
		a = !1;
		for (let e of i) e();
		s.disconnect();
	}), {
		state: r,
		lang: $(() => Vs(o.value, e.token, document.documentElement.lang))
	};
}
// src/elements/ParrotPresence.ce.vue?vue&type=script&setup=true&lang.ts
var gl = ["lang", "aria-label"], _l = ["title"], vl = ["data-initials"], yl = {
	class: "initials",
	"aria-hidden": "true"
}, bl = { class: "visually-hidden" }, xl = /* @__PURE__ */ Io(/* @__PURE__ */ Ic(/* @__PURE__ */ er({
	__name: "ParrotPresence.ce",
	props: {
		layout: { type: String },
		token: { type: String },
		server: { type: String }
	},
	setup(e) {
		let t = e, { state: n, lang: r } = hl(t), i = $(() => t.layout === "avatars"), a = $(() => zs[r.value]);
		return (e, t) => (J(), Y("ul", {
			class: _e(["presence", { avatars: i.value }]),
			lang: R(r),
			"aria-label": a.value.presence
		}, [(J(!0), Y(G, null, Er(R(n).users, (e) => (J(), Y("li", {
			key: e.id,
			part: "presence-item",
			title: e.nick
		}, [X("span", {
			class: "dot",
			"aria-hidden": "true",
			"data-initials": R(Qc)(e.nick),
			style: fe({ background: e.color })
		}, null, 12, vl), i.value ? (J(), Y(G, { key: 0 }, [X("span", yl, k(R(Qc)(e.nick)), 1), X("span", bl, k(e.nick), 1)], 64)) : (J(), Y(G, { key: 1 }, [ra(k(e.nick), 1)], 64))], 8, _l))), 128))], 10, gl));
	}
}), [["styles", [pl, ".presence{gap:calc(var(--_gap) / 2);font-family:var(--_font);font-size:var(--_font-size);color:var(--_text);flex-direction:column;margin:0;padding:0;list-style:none;display:flex}li{align-items:center;gap:8px;display:flex}.dot{color:#fff;width:26px;height:26px;box-shadow:0 0 0 2px var(--_surface);border-radius:50%;flex:none;place-items:center;display:grid}.dot:before{content:attr(data-initials);font-size:11px;font-weight:700;line-height:1}.presence.avatars{flex-flow:wrap;gap:0}.avatars li{isolation:isolate;color:#fff;justify-content:center;width:26px;height:26px;font-size:11px;font-weight:700;line-height:1;position:relative}.avatars li+li{margin-inline-start:-7px}.avatars .dot{z-index:-1;width:auto;height:auto;position:absolute;inset:0}.avatars .dot:before{content:none}.visually-hidden{clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}"]]])), Sl = ["hidden", "aria-label"], Cl = [
	["parrot-chat", ml],
	["parrot-unread-badge", /* @__PURE__ */ Io(/* @__PURE__ */ Ic(/* @__PURE__ */ er({
		__name: "ParrotUnreadBadge.ce",
		props: {
			max: { type: [Number, String] },
			token: { type: String },
			server: { type: String }
		},
		setup(e) {
			let t = e, { state: n, lang: r } = hl(t), i = $(() => {
				let e = Number(t.max);
				return Number.isFinite(e) && e >= 1 ? Math.floor(e) : 99;
			}), a = $(() => `${n.unread > i.value ? `${i.value}+` : n.unread}`), o = $(() => zs[r.value].unreadLabel(n.unread));
			return (e, t) => (J(), Y("span", {
				part: "badge",
				class: "badge",
				role: "status",
				hidden: R(n).unread === 0,
				"aria-label": o.value
			}, k(a.value), 9, Sl));
		}
	}), [["styles", [pl, ":host{display:inline-block}.badge{box-sizing:border-box;min-width:24px;height:24px;font-family:var(--_font);font-size:var(--_font-size,13px);text-align:center;color:var(--_beak-text);background:var(--_beak);border-radius:999px;padding:0 7px;font-weight:700;line-height:24px;display:inline-block}.badge[hidden]{display:none}"]]]))],
	["parrot-presence", xl]
];
function wl() {
	for (let [e, t] of Cl) if (customElements.get(e)) console.warn("[parrot] already registered, keeping the first copy", {
		name: e,
		version: "1.1.0"
	});
	else try {
		customElements.define(e, t);
	} catch (t) {
		console.warn("[parrot] could not register", {
			name: e,
			err: t
		});
	}
}
// src/contract.ts
var Tl = {
	elements: {
		"parrot-chat": {
			attributes: [
				"token",
				"open",
				"lang",
				"server",
				"emoji"
			],
			parts: [
				"header",
				"messages",
				"message",
				"message-own",
				"author",
				"text",
				"time",
				"composer",
				"input",
				"send-button",
				"banner",
				"empty",
				"powered-by"
			],
			slots: [
				"header",
				"empty",
				"send-icon"
			]
		},
		"parrot-unread-badge": {
			attributes: [
				"max",
				"token",
				"server"
			],
			parts: ["badge"],
			slots: []
		},
		"parrot-presence": {
			attributes: [
				"layout",
				"token",
				"server"
			],
			parts: ["presence-item"],
			slots: []
		}
	},
	events: [
		"parrot:ready",
		"parrot:message",
		"parrot:unread",
		"parrot:presence",
		"parrot:status",
		"parrot:error",
		"parrot:token-expiring"
	],
	statuses: [
		"idle",
		"connecting",
		"online",
		"offline",
		"unavailable",
		"needs-token"
	],
	tokens: [
		"--parrot-font",
		"--parrot-font-size",
		"--parrot-text",
		"--parrot-text-muted",
		"--parrot-surface",
		"--parrot-surface-raised",
		"--parrot-border",
		"--parrot-accent",
		"--parrot-accent-text",
		"--parrot-own-bubble",
		"--parrot-other-bubble",
		"--parrot-radius",
		"--parrot-gap",
		"--parrot-shadow",
		"--parrot-focus-ring",
		"--parrot-danger"
	]
};
// src/parrot.ts
wl();
export { Tl as CONTRACT, ml as ParrotChatElement, bs as emitParrot, dc as getRuntime };
