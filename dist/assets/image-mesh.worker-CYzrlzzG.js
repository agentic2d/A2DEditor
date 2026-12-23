(function () {
    "use strict";
    const Lu = (function () {
        const ta = {};
        return (function () { typeof ta != "object" && (Object.defineProperty(Object.prototype, "__magic__", { get: function () { return this; }, configurable: !0 }), __magic__.globalThis = __magic__, delete Object.prototype.__magic__); })(), typeof Math.imul > "u" && (Math.imul = function (q, M) { return (q & 4294901760) * (M & 65535) + (q & 65535) * (M | 0) | 0; }), typeof ArrayBuffer.isView > "u" && (ArrayBuffer.isView = function (N) { return N != null && N.__proto__ != null && N.__proto__.__proto__ === Int8Array.prototype.__proto__; }), typeof Array.prototype.fill > "u" && Object.defineProperty(Array.prototype, "fill", { value: function (N) {
                if (this == null)
                    throw new TypeError("this is null or not defined");
                for (var q = Object(this), M = q.length >>> 0, se = arguments[1], T = se >> 0, kt = T < 0 ? Math.max(M + T, 0) : Math.min(T, M), aa = arguments[2], qt = aa === void 0 ? M : aa >> 0, ka = qt < 0 ? Math.max(M + qt, 0) : Math.min(qt, M); kt < ka;)
                    q[kt] = N, kt++;
                return q;
            } }), [Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (N) { typeof N.prototype.fill > "u" && Object.defineProperty(N.prototype, "fill", { value: Array.prototype.fill }); }), typeof Math.clz32 > "u" && (Math.clz32 = (function (N, q) { return function (M) { var se = M >>> 0; return se === 0 ? 32 : 31 - (N(se) / q | 0) | 0; }; })(Math.log, Math.LN2)), typeof Math.hypot > "u" && (Math.hypot = function () {
            for (var N = 0, q = arguments.length, M = 0; M < q; M++) {
                if (arguments[M] === 1 / 0 || arguments[M] === -1 / 0)
                    return 1 / 0;
                N += arguments[M] * arguments[M];
            }
            return Math.sqrt(N);
        }), (function (N) { ta["kotlin-kotlin-stdlib"] = N(typeof ta["kotlin-kotlin-stdlib"] > "u" ? {} : ta["kotlin-kotlin-stdlib"]); })(function (N) {
            var q = Math.imul, M = ArrayBuffer.isView, se = Math.clz32;
            pt(kt, "CharSequence"), pt(aa, "Comparable"), ur(qt, "Number"), ur(te), ur(wv, "Char", H, H, [aa]), pt(me, "Collection"), pt(Et, "List", H, H, [me]), pt(Aa, "Entry"), pt(qa, "Map"), pt(la, "Set", H, H, [me]), Na(Es), ur(ae, "Enum", H, H, [aa]), Na(m_), ur(Kr, "Long", H, qt, [aa]), pt(j_, "FunctionAdapter"), pt(pi, "Comparator"), I_(rv, "Unit"), ur(J, "AbstractCollection", H, H, [me]), ur(Qt, "AbstractMutableCollection", H, J, [me]), ur(f_, "IteratorImpl"), ur(N_, "ListIteratorImpl", H, f_), ur(sa, "AbstractMutableList", H, Qt, [Et, me]), ur(or, "AbstractMap", H, H, [qa]), ur(Ft, "AbstractMutableMap", H, or, [qa]), ur(ca, "AbstractMutableSet", H, Qt, [la, me]), Na(yi), pt(Xn, "RandomAccess"), ur(ke, "ArrayList", an, sa, [Et, me, Xn]), ur(Nt, "HashMap", nv, Ft, [qa]), ur(Ya, "HashMapKeys", H, ca, [la, me]), ur(Qe, "HashMapValues", H, Qt, [me]), ur(nt, "HashMapEntrySetBase", H, ca, [la, me]), ur($_, "HashMapEntrySet", H, nt), ur(k_), ur(zt, "HashMapKeysDefault", H, ca), ur(fe), ur(Ke, "HashMapValuesDefault", H, Qt), ur(xa, "HashSet", sn, ca, [la, me]), Na(es), ur(Sa, "Itr"), ur(r1, "KeysItr", H, Sa), ur(Ra, "ValuesItr", H, Sa), ur(ji, "EntriesItr", H, Sa), ur(F_, "EntryRef", H, H, [Aa]);
            function T(r) {
                var e;
                r: {
                    var n;
                    if (Rr(r, me) ? n = r.isEmpty_y1axqb_k$() : n = !1, n) {
                        e = !0;
                        break r;
                    }
                    for (var f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                        var l = f.next_20eer_k$(), w = l, D;
                        if (w != null && Rr(w, Aa) ? D = this.containsOtherEntry_yvdc55_k$(w) : D = !1, !D) {
                            e = !1;
                            break r;
                        }
                    }
                    e = !0;
                }
                return e;
            }
            pt(ts, "InternalMap"), ur(Oe, "InternalHashMap", Hn, H, [ts]), ur(hn, "LinkedHashMap", e1, Nt, [qa]), ur(pa, "LinkedHashSet", Mi, xa, [la, me]), ur(cn, "Exception", $s, Error), ur(Ct, "RuntimeException", us, cn), ur($n, "UnsupportedOperationException", da, Ct), ur(kn, "IllegalStateException", qi, Ct), ur(ln, "IllegalArgumentException", ge, Ct), ur(_, "NoSuchElementException", ot, Ct), ur($, "IndexOutOfBoundsException", v, Ct), ur(g, "ArithmeticException", o, Ct), ur(z, "ConcurrentModificationException", y, Ct), ur(E, "NoWhenBranchMatchedException", j, Ct), ur(I, "NullPointerException", A, Ct), ur(L, "ClassCastException", S, Ct), ur(G, "KClassImpl"), ur(U, "PrimitiveKClassImpl", H, G), I_(W, "NothingKClassImpl", H, G), ur(tr, "StringBuilder", X, H, [kt]), ur(rr, "AbstractIterator"), ur(ar, "IteratorImpl"), ur(mr, "ListIteratorImpl", H, ar), Na(sr), ur(V, "AbstractList", H, J, [Et]), ur($r), ur(kr), Na(pr), ur(br, "AbstractSet", H, J, [la]), ur(lr, H, H, br), ur(vr, H, H, J), Na(Mr), Na(Vr), ur(zr, "ArrayDeque", Tr, sa), I_(Lr, "EmptyList", H, H, [Et, Xn]), I_(Jr, "EmptyIterator"), ur(he, "IndexedValue"), ur(qe, "IndexingIterable"), ur(Ze, "IndexingIterator"), pt(Ee, "MapWithDefault", H, H, [qa]), ur(Je, "IntIterator"), ur(Ve), ur(Be, "ReversedListReadOnly", H, V), ur(We), ur(rt, "FilteringSequence"), ur(vt), ur(mt, "FlatteningSequence"), ur(Pt, "DistinctSequence"), ur(Ht, "DistinctIterator", H, rr), I_(Fe, "EmptySet", H, H, [la]), I_(Rt, "NaturalOrderComparator", H, H, [pi]), ur(Xe, "EnumEntriesList", H, V, [Et, Xn]), Na(c_), ur(At, "IntProgression"), pt(ma, "ClosedRange"), ur(Se, "IntRange", H, At, [ma]), ur($a, "IntProgressionIterator", H, Je), Na(Da), pt(ct, "ClosedFloatingPointRange", H, H, [ma]), ur(ra, "ClosedFloatRange", H, H, [ct]), ur(ea, "Pair"), ur(ja, "Triple");
            function kt() { }
            function aa() { }
            function qt() { }
            function ka(r) { return at(r, is(r.length)); }
            function Sr(r, e, n, f, l, w, D) { return e = e === H ? ", " : e, n = n === H ? "" : n, f = f === H ? "" : f, l = l === H ? -1 : l, w = w === H ? "..." : w, D = D === H ? null : D, st(r, X(), e, n, f, l, w, D).toString(); }
            function _a(r, e, n, f, l, w, D) { return e = e === H ? ", " : e, n = n === H ? "" : n, f = f === H ? "" : f, l = l === H ? -1 : l, w = w === H ? "..." : w, D = D === H ? null : D, ce(r, X(), e, n, f, l, w, D).toString(); }
            function Re(r, e, n, f, l, w, D) { return e = e === H ? ", " : e, n = n === H ? "" : n, f = f === H ? "" : f, l = l === H ? -1 : l, w = w === H ? "..." : w, D = D === H ? null : D, Bt(r, X(), e, n, f, l, w, D).toString(); }
            function W_(r) { return new Se(0, u1(r)); }
            function Ma(r) {
                switch (r.length) {
                    case 0: return ie();
                    case 1: return en(r[0]);
                    default: return ov(r);
                }
            }
            function d_(r) {
                if (r.length === 0)
                    throw a("Array is empty.");
                return r[hr(r)];
            }
            function cr(r) { return new Se(0, hr(r)); }
            function ps(r) {
                if (r.length === 0)
                    throw a("Array is empty.");
                return r[0];
            }
            function gt(r) { var e = F1(r); return Ln(e), On(e); }
            function tt(r) {
                if (r.length === 0)
                    return r;
                var e = new Int32Array(r.length), n = u1(r), f = 0;
                if (f <= n)
                    do {
                        var l = f;
                        f = f + 1 | 0, e[n - l | 0] = r[l];
                    } while (l !== n);
                return e;
            }
            function ds(r) {
                for (var e = 0, n = 0, f = 0, l = r.length; f < l;) {
                    var w = r[f];
                    f = f + 1 | 0, e = e + w, n = n + 1 | 0;
                }
                return n === 0 ? NaN : e / n;
            }
            function ov(r) {
                for (var e = ft(r.length), n = 0, f = r.length; n < f;) {
                    var l = r[n];
                    n = n + 1 | 0, e.add_utx5q5_k$(l);
                }
                return e;
            }
            function y_(r, e) { return 0 <= e && e <= (r.length - 1 | 0) ? r[e] : null; }
            function X_(r) { return r.length - 1 | 0; }
            function at(r, e) {
                for (var n = 0, f = r.length; n < f;) {
                    var l = r[n];
                    n = n + 1 | 0, e.add_utx5q5_k$(l);
                }
                return e;
            }
            function st(r, e, n, f, l, w, D, B) {
                n = n === H ? ", " : n, f = f === H ? "" : f, l = l === H ? "" : l, w = w === H ? -1 : w, D = D === H ? "..." : D, B = B === H ? null : B, e.append_jgojdo_k$(f);
                var er = 0, fr = 0, Ar = r.length;
                r: for (; fr < Ar;) {
                    var Cr = r[fr];
                    if (fr = fr + 1 | 0, er = er + 1 | 0, er > 1 && e.append_jgojdo_k$(n), w < 0 || er <= w)
                        B != null ? e.append_jgojdo_k$(B(Cr)) : e.append_jgojdo_k$(Cr.toString());
                    else
                        break r;
                }
                return w >= 0 && er > w && e.append_jgojdo_k$(D), e.append_jgojdo_k$(l), e;
            }
            function ce(r, e, n, f, l, w, D, B) {
                n = n === H ? ", " : n, f = f === H ? "" : f, l = l === H ? "" : l, w = w === H ? -1 : w, D = D === H ? "..." : D, B = B === H ? null : B, e.append_jgojdo_k$(f);
                var er = 0, fr = 0, Ar = r.length;
                r: for (; fr < Ar;) {
                    var Cr = r[fr];
                    if (fr = fr + 1 | 0, er = er + 1 | 0, er > 1 && e.append_jgojdo_k$(n), w < 0 || er <= w)
                        B != null ? e.append_jgojdo_k$(B(Cr)) : e.append_jgojdo_k$(Cr.toString());
                    else
                        break r;
                }
                return w >= 0 && er > w && e.append_jgojdo_k$(D), e.append_jgojdo_k$(l), e;
            }
            function Bt(r, e, n, f, l, w, D, B) {
                n = n === H ? ", " : n, f = f === H ? "" : f, l = l === H ? "" : l, w = w === H ? -1 : w, D = D === H ? "..." : D, B = B === H ? null : B, e.append_jgojdo_k$(f);
                var er = 0, fr = 0, Ar = r.length;
                r: for (; fr < Ar;) {
                    var Cr = r[fr];
                    if (fr = fr + 1 | 0, er = er + 1 | 0, er > 1 && e.append_jgojdo_k$(n), w < 0 || er <= w)
                        Oa(e, Cr, B);
                    else
                        break r;
                }
                return w >= 0 && er > w && e.append_jgojdo_k$(D), e.append_jgojdo_k$(l), e;
            }
            function u1(r) { return r.length - 1 | 0; }
            function hr(r) { return r.length - 1 | 0; }
            function ys(r, e) {
                if (e == null) {
                    var n = 0, f = r.length - 1 | 0;
                    if (n <= f)
                        do {
                            var l = n;
                            if (n = n + 1 | 0, r[l] == null)
                                return l;
                        } while (n <= f);
                }
                else {
                    var w = 0, D = r.length - 1 | 0;
                    if (w <= D)
                        do {
                            var B = w;
                            if (w = w + 1 | 0, de(e, r[B]))
                                return B;
                        } while (w <= D);
                }
                return -1;
            }
            function t_(r, e, n, f, l, w, D) { return e = e === H ? ", " : e, n = n === H ? "" : n, f = f === H ? "" : f, l = l === H ? -1 : l, w = w === H ? "..." : w, D = D === H ? null : D, bs(r, X(), e, n, f, l, w, D).toString(); }
            function bs(r, e, n, f, l, w, D, B) {
                n = n === H ? ", " : n, f = f === H ? "" : f, l = l === H ? "" : l, w = w === H ? -1 : w, D = D === H ? "..." : D, B = B === H ? null : B, e.append_jgojdo_k$(f);
                var er = 0, fr = r.iterator_jk1svi_k$();
                r: for (; fr.hasNext_bitz1p_k$();) {
                    var Ar = fr.next_20eer_k$();
                    if (er = er + 1 | 0, er > 1 && e.append_jgojdo_k$(n), w < 0 || er <= w)
                        Oa(e, Ar, B);
                    else
                        break r;
                }
                return w >= 0 && er > w && e.append_jgojdo_k$(D), e.append_jgojdo_k$(l), e;
            }
            function Wt(r) {
                if (Rr(r, me)) {
                    var e;
                    switch (r.get_size_woubt6_k$()) {
                        case 0:
                            e = ie();
                            break;
                        case 1:
                            var n;
                            Rr(r, Et) ? n = r.get_c1px32_k$(0) : n = r.iterator_jk1svi_k$().next_20eer_k$(), e = en(n);
                            break;
                        default:
                            e = wt(r);
                            break;
                    }
                    return e;
                }
                return le(Pe(r));
            }
            function wr(r, e) { var n = ft(r.get_size_woubt6_k$() + 1 | 0); return n.addAll_h3ej1q_k$(r), n.add_utx5q5_k$(e), n; }
            function Q(r) {
                for (var e = $i(r.get_size_woubt6_k$()), n = 0, f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                    var l = f.next_20eer_k$(), w = n;
                    n = w + 1 | 0, e[w] = l;
                }
                return e;
            }
            function Ye(r) {
                if (Rr(r, me)) {
                    if (r.get_size_woubt6_k$() <= 1)
                        return Wt(r);
                    var e = Ca(r), n = Dn(e) ? e : _t();
                    return Ln(n), On(n);
                }
                var f = Pe(r);
                return K1(f), f;
            }
            function Hi(r) {
                var e;
                switch (r.get_size_woubt6_k$()) {
                    case 0: throw a("List is empty.");
                    case 1:
                        e = r.get_c1px32_k$(0);
                        break;
                    default: throw ht("List has more than one element.");
                }
                return e;
            }
            function b_(r) { return new qe(js(r)); }
            function f1(r) {
                if (r.isEmpty_y1axqb_k$())
                    throw a("List is empty.");
                return r.get_c1px32_k$(Gr(r));
            }
            function si(r, e) {
                if (Rr(e, me)) {
                    var n = ft(r.get_size_woubt6_k$() + e.get_size_woubt6_k$() | 0);
                    return n.addAll_h3ej1q_k$(r), n.addAll_h3ej1q_k$(e), n;
                }
                else {
                    var f = ne(r);
                    return Le(f, e), f;
                }
            }
            function z_(r) { return Wt(l1(r)); }
            function Xt(r, e) {
                for (var n = r.iterator_jk1svi_k$(), f = e.iterator_jk1svi_k$(), l = Ne(r, 10), w = Ne(e, 10), D = Math.min(l, w), B = ft(D); n.hasNext_bitz1p_k$() && f.hasNext_bitz1p_k$();) {
                    var er = n.next_20eer_k$(), fr = f.next_20eer_k$(), Ar = Zn(er, fr);
                    B.add_utx5q5_k$(Ar);
                }
                return B;
            }
            function zs(r) {
                if (r.isEmpty_y1axqb_k$())
                    throw a("List is empty.");
                return r.get_c1px32_k$(0);
            }
            function ee(r) {
                for (var e = 0, n = 0, f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                    var l = f.next_20eer_k$();
                    e = e + l, n = n + 1 | 0, W1(n);
                }
                return n === 0 ? NaN : e / n;
            }
            function Wr(r) {
                var e;
                r: {
                    var n = r.iterator_jk1svi_k$();
                    if (!n.hasNext_bitz1p_k$()) {
                        e = ie();
                        break r;
                    }
                    for (var f = an(), l = n.next_20eer_k$(); n.hasNext_bitz1p_k$();) {
                        var w = n.next_20eer_k$(), D = l, B = Zn(D, w);
                        f.add_utx5q5_k$(B), l = w;
                    }
                    e = f;
                }
                return e;
            }
            function Ie(r) {
                for (var e = new Int32Array(r.get_size_woubt6_k$()), n = 0, f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                    var l = f.next_20eer_k$(), w = n;
                    n = w + 1 | 0, e[w] = l;
                }
                return e;
            }
            function h1(r) {
                if (Rr(r, me)) {
                    var e;
                    switch (r.get_size_woubt6_k$()) {
                        case 0:
                            e = ba();
                            break;
                        case 1:
                            var n;
                            Rr(r, Et) ? n = r.get_c1px32_k$(0) : n = r.iterator_jk1svi_k$().next_20eer_k$(), e = ev(n);
                            break;
                        default:
                            e = Ga(r, is(r.get_size_woubt6_k$()));
                            break;
                    }
                    return e;
                }
                return Ut(Ga(r, Mi()));
            }
            function wt(r) { return ne(r); }
            function Y_(r, e) {
                if (!(e >= 0)) {
                    var n = "Requested element count " + e + " is less than zero.";
                    throw ht(Tt(n));
                }
                if (e === 0)
                    return Wt(r);
                var f;
                if (Rr(r, me)) {
                    var l = r.get_size_woubt6_k$() - e | 0;
                    if (l <= 0)
                        return ie();
                    if (l === 1)
                        return en(k1(r));
                    if (f = ft(l), Rr(r, Et)) {
                        if (Rr(r, Xn)) {
                            var w = e, D = r.get_size_woubt6_k$();
                            if (w < D)
                                do {
                                    var B = w;
                                    w = w + 1 | 0, f.add_utx5q5_k$(r.get_c1px32_k$(B));
                                } while (w < D);
                        }
                        else
                            for (var er = r.listIterator_70e65o_k$(e); er.hasNext_bitz1p_k$();) {
                                var fr = er.next_20eer_k$();
                                f.add_utx5q5_k$(fr);
                            }
                        return f;
                    }
                }
                else
                    f = an();
                for (var Ar = 0, Cr = r.iterator_jk1svi_k$(); Cr.hasNext_bitz1p_k$();) {
                    var gr = Cr.next_20eer_k$();
                    Ar >= e ? f.add_utx5q5_k$(gr) : Ar = Ar + 1 | 0;
                }
                return le(f);
            }
            function $1(r) { return new te(r); }
            function Pe(r) { return Rr(r, me) ? wt(r) : Ga(r, an()); }
            function De(r, e) {
                if (Rr(r, me)) {
                    if (r.get_size_woubt6_k$() <= 1)
                        return Wt(r);
                    var n = Ca(r), f = Dn(n) ? n : _t();
                    return Ov(f, e), On(f);
                }
                var l = Pe(r);
                return tv(l, e), l;
            }
            function k1(r) {
                if (Rr(r, Et))
                    return f1(r);
                var e = r.iterator_jk1svi_k$();
                if (!e.hasNext_bitz1p_k$())
                    throw a("Collection is empty.");
                for (var n = e.next_20eer_k$(); e.hasNext_bitz1p_k$();)
                    n = e.next_20eer_k$();
                return n;
            }
            function ms(r) {
                var e;
                if (Rr(r, me) ? e = r.get_size_woubt6_k$() <= 1 : e = !1, e)
                    return Wt(r);
                var n = Pe(r);
                return H1(n), n;
            }
            function Ga(r, e) {
                for (var n = r.iterator_jk1svi_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$();
                    e.add_utx5q5_k$(f);
                }
                return e;
            }
            function l1(r) { var e; return Rr(r, me) ? e = Wn(r) : e = Ga(r, Mi()), e; }
            function js(r) { return function () { return r.iterator_jk1svi_k$(); }; }
            function te(r) { this.$this_asSequence_1 = r; }
            h(te).iterator_jk1svi_k$ = function () { return this.$this_asSequence_1.iterator_jk1svi_k$(); };
            function ui(r, e) { return e <= -2147483648 ? Mt().EMPTY_1 : Sn(r, e - 1 | 0); }
            function Ms(r, e) { return Qn(e > 0, e), Va.fromClosedRange_y6bqsv_k$(r.first_1, r.last_1, r.step_1 > 0 ? e : -e | 0); }
            function fi(r, e) { return r < e ? e : r; }
            function o1(r, e, n) {
                if (e > n)
                    throw ht("Cannot coerce value to an empty range: maximum " + n + " is less than minimum " + e + ".");
                return r < e ? e : r > n ? n : r;
            }
            function cv(r, e) {
                if (e.isEmpty_y1axqb_k$())
                    throw ht("Cannot coerce value to an empty range: " + Tt(e) + ".");
                return e.lessThanOrEquals_r7k2jg_k$(r, e.get_start_iypx6h_k$()) && !e.lessThanOrEquals_r7k2jg_k$(e.get_start_iypx6h_k$(), r) ? e.get_start_iypx6h_k$() : e.lessThanOrEquals_r7k2jg_k$(e.get_endInclusive_r07xpi_k$(), r) && !e.lessThanOrEquals_r7k2jg_k$(r, e.get_endInclusive_r07xpi_k$()) ? e.get_endInclusive_r07xpi_k$() : r;
            }
            function Lt(r, e) {
                if (Rr(e, ct))
                    return cv(r, e);
                if (e.isEmpty_y1axqb_k$())
                    throw ht("Cannot coerce value to an empty range: " + Tt(e) + ".");
                return r < e.get_start_iypx6h_k$() ? e.get_start_iypx6h_k$() : r > e.get_endInclusive_r07xpi_k$() ? e.get_endInclusive_r07xpi_k$() : r;
            }
            function Ka(r, e) { return r < e ? e : r; }
            function xv(r, e, n) {
                if (e > n)
                    throw ht("Cannot coerce value to an empty range: maximum " + n + " is less than minimum " + e + ".");
                return r < e ? e : r > n ? n : r;
            }
            function c1(r) { return Va.fromClosedRange_y6bqsv_k$(r.last_1, r.first_1, -r.step_1 | 0); }
            function x1(r, e) { return r > e ? e : r; }
            function hi(r, e) { return r < e ? e : r; }
            function As(r, e) { return r > e ? e : r; }
            function qs(r) { return a_(r, yn); }
            function Ba(r, e) { return new rt(r, !0, e); }
            function Ui(r, e) { return new mt(r, e, St()); }
            function a_(r, e) { return new Pt(r, e); }
            function yn(r) { return r; }
            function g1(r) { return r; }
            function bn(r) { return r; }
            function gv(r) { return String.fromCharCode(r); }
            function wv() { }
            function Et() { }
            function me() { }
            function Aa() { }
            function qa() { }
            function la() { }
            function Es() { }
            function ae(r, e) { this.name_1 = r, this.ordinal_1 = e; }
            h(ae).compareTo_30rs7w_k$ = function (r) { return ci(this.ordinal_1, r.ordinal_1); }, h(ae).compareTo_hpufkf_k$ = function (r) { return this.compareTo_30rs7w_k$(r instanceof ae ? r : _t()); }, h(ae).equals = function (r) { return this === r; }, h(ae).hashCode = function () { return En(this); }, h(ae).toString = function () { return this.name_1; };
            function ut(r) { var e = r == null ? null : Tt(r); return e ?? "null"; }
            function m_() { Q_ = this, this.MIN_VALUE_1 = new Kr(0, -2147483648), this.MAX_VALUE_1 = new Kr(-1, 2147483647), this.SIZE_BYTES_1 = 8, this.SIZE_BITS_1 = 64; }
            var Q_;
            function na() { return Q_ == null && new m_, Q_; }
            function Kr(r, e) { na(), qt.call(this), this.low_1 = r, this.high_1 = e; }
            h(Kr).compareTo_222nlo_k$ = function (r) { return li(this, r); }, h(Kr).compareTo_hpufkf_k$ = function (r) { return this.compareTo_222nlo_k$(r instanceof Kr ? r : _t()); }, h(Kr).toString = function () { return n_(this, 10); }, h(Kr).equals = function (r) { var e; return r instanceof Kr ? e = Yt(this, r) : e = !1, e; }, h(Kr).hashCode = function () { return q1(this); }, h(Kr).valueOf = function () { return q_(this); };
            function Gi(r) { var e; return r < 0 ? e = -r : e = r, e; }
            function j_() { }
            function $i(r) { var e = "BooleanArray", n = ki(Array(r), !1); return n.$type$ = e, n; }
            function ki(r, e) {
                var n = 0, f = r.length - 1 | 0;
                if (n <= f)
                    do {
                        var l = n;
                        n = n + 1 | 0, r[l] = e;
                    } while (l !== f);
                return r;
            }
            function Ki(r) { var e = "LongArray", n = ki(Array(r), new Kr(0, 0)); return n.$type$ = e, n; }
            function Is(r) { var e = "BooleanArray", n = r.slice(); return n.$type$ = e, n; }
            function M_() { return jn(), zn; }
            var zn;
            function mn() { return jn(), w1; }
            var w1;
            function Bi() { return jn(), Z_; }
            var Z_;
            function A_() { return jn(), p1; }
            var p1;
            function d1() { return jn(), pv; }
            var pv;
            function Wi(r) { return jn(), (r | 0) === r ? O1(r) : (mn()[0] = r, q(Bi()[d1()], 31) + Bi()[A_()] | 0); }
            var Xi;
            function jn() { Xi || (Xi = !0, zn = new ArrayBuffer(8), w1 = new Float64Array(M_()), new Float32Array(M_()), Z_ = new Int32Array(M_()), mn()[0] = -1, p1 = Bi()[0] !== 0 ? 1 : 0, pv = 1 - A_() | 0); }
            function __() { return $e(), y1; }
            var y1;
            function Yi() { return $e(), b1; }
            var b1;
            function dv() { return $e(), z1; }
            var z1;
            function m1() { return $e(), j1; }
            var j1;
            function Ea() { return $e(), yv; }
            var yv;
            function M1() { return $e(), A1; }
            var A1;
            function li(r, e) {
                if ($e(), Yt(r, e))
                    return 0;
                var n = oa(r), f = oa(e);
                return n && !f ? -1 : !n && f ? 1 : oa(An(r, e)) ? -1 : 1;
            }
            function Mn(r) { return $e(), r.low_1; }
            function q_(r) { return $e(), r.high_1 * 4294967296 + Ns(r); }
            function n_(r, e) {
                if ($e(), v_(r))
                    return "0";
                if (oa(r))
                    if (Yt(r, Ea())) {
                        var n = i_(e), f = ia(r, n), l = Mn(An(Ia(f, n), r)), w = n_(f, e);
                        return w + l.toString(e);
                    }
                    else
                        return "-" + n_(lt(r), e);
                for (var D = 9, B = oi(Math.pow(e, D)), er = r, fr = "";;) {
                    var Ar = ia(er, B), Cr = Mn(An(er, Ia(Ar, B))), gr = Cr.toString(e);
                    if (er = Ar, v_(er))
                        return gr + fr;
                    for (; gr.length < D;)
                        gr = "0" + gr;
                    fr = gr + fr;
                }
            }
            function Yt(r, e) { return $e(), r.high_1 === e.high_1 && r.low_1 === e.low_1; }
            function q1(r) { return $e(), r.low_1 ^ r.high_1; }
            function i_(r) { return $e(), new Kr(r, r < 0 ? -1 : 0); }
            function oa(r) { return $e(), r.high_1 < 0; }
            function An(r, e) { return $e(), J_(r, lt(e)); }
            function Ns(r) { return $e(), r.low_1 >= 0 ? r.low_1 : 4294967296 + r.low_1; }
            function v_(r) { return $e(), r.high_1 === 0 && r.low_1 === 0; }
            function Ia(r, e) {
                if ($e(), v_(r))
                    return __();
                if (v_(e))
                    return __();
                if (Yt(r, Ea()))
                    return E1(e) ? Ea() : __();
                if (Yt(e, Ea()))
                    return E1(r) ? Ea() : __();
                if (oa(r)) {
                    var n;
                    return oa(e) ? n = Ia(lt(r), lt(e)) : n = lt(Ia(lt(r), e)), n;
                }
                else if (oa(e))
                    return lt(Ia(r, lt(e)));
                if (Wa(r, M1()) && Wa(e, M1()))
                    return oi(q_(r) * q_(e));
                var f = r.high_1 >>> 16 | 0, l = r.high_1 & 65535, w = r.low_1 >>> 16 | 0, D = r.low_1 & 65535, B = e.high_1 >>> 16 | 0, er = e.high_1 & 65535, fr = e.low_1 >>> 16 | 0, Ar = e.low_1 & 65535, Cr = 0, gr = 0, re = 0, xt = 0;
                return xt = xt + q(D, Ar) | 0, re = re + (xt >>> 16 | 0) | 0, xt = xt & 65535, re = re + q(w, Ar) | 0, gr = gr + (re >>> 16 | 0) | 0, re = re & 65535, re = re + q(D, fr) | 0, gr = gr + (re >>> 16 | 0) | 0, re = re & 65535, gr = gr + q(l, Ar) | 0, Cr = Cr + (gr >>> 16 | 0) | 0, gr = gr & 65535, gr = gr + q(w, fr) | 0, Cr = Cr + (gr >>> 16 | 0) | 0, gr = gr & 65535, gr = gr + q(D, er) | 0, Cr = Cr + (gr >>> 16 | 0) | 0, gr = gr & 65535, Cr = Cr + (((q(f, Ar) + q(l, fr) | 0) + q(w, er) | 0) + q(D, B) | 0) | 0, Cr = Cr & 65535, new Kr(re << 16 | xt, Cr << 16 | gr);
            }
            function lt(r) { return $e(), J_(qn(r), new Kr(1, 0)); }
            function oi(r) {
                if ($e(), Lv(r))
                    return __();
                if (r <= -9223372036854776e3)
                    return Ea();
                if (r + 1 >= 9223372036854776e3)
                    return m1();
                if (r < 0)
                    return lt(oi(-r));
                var e = 4294967296, n = r % e | 0, f = r / e | 0;
                return new Kr(n, f);
            }
            function J_(r, e) { $e(); var n = r.high_1 >>> 16 | 0, f = r.high_1 & 65535, l = r.low_1 >>> 16 | 0, w = r.low_1 & 65535, D = e.high_1 >>> 16 | 0, B = e.high_1 & 65535, er = e.low_1 >>> 16 | 0, fr = e.low_1 & 65535, Ar = 0, Cr = 0, gr = 0, re = 0; return re = re + (w + fr | 0) | 0, gr = gr + (re >>> 16 | 0) | 0, re = re & 65535, gr = gr + (l + er | 0) | 0, Cr = Cr + (gr >>> 16 | 0) | 0, gr = gr & 65535, Cr = Cr + (f + B | 0) | 0, Ar = Ar + (Cr >>> 16 | 0) | 0, Cr = Cr & 65535, Ar = Ar + (n + D | 0) | 0, Ar = Ar & 65535, new Kr(gr << 16 | re, Ar << 16 | Cr); }
            function E1(r) { return $e(), (r.low_1 & 1) === 1; }
            function Wa(r, e) { return $e(), li(r, e) < 0; }
            function qn(r) { return $e(), new Kr(~r.low_1, ~r.high_1); }
            function ia(r, e) {
                if ($e(), v_(e))
                    throw ks("division by zero");
                if (v_(r))
                    return __();
                if (Yt(r, Ea())) {
                    if (Yt(e, Yi()) || Yt(e, dv()))
                        return Ea();
                    if (Yt(e, Ea()))
                        return Yi();
                    var n = Qi(r, 1), f = bv(ia(n, e), 1);
                    if (Yt(f, __()))
                        return oa(e) ? Yi() : dv();
                    var l = An(r, Ia(e, f));
                    return J_(f, ia(l, e));
                }
                else if (Yt(e, Ea()))
                    return __();
                if (oa(r)) {
                    var w;
                    return oa(e) ? w = ia(lt(r), lt(e)) : w = lt(ia(lt(r), e)), w;
                }
                else if (oa(e))
                    return lt(ia(r, lt(e)));
                for (var D = __(), B = r; s_(B, e);) {
                    for (var er = q_(B) / q_(e), fr = Math.max(1, Math.floor(er)), Ar = Math.ceil(Math.log(fr) / Math.LN2), Cr = Ar <= 48 ? 1 : Math.pow(2, Ar - 48), gr = oi(fr), re = Ia(gr, e); oa(re) || Cs(re, B);)
                        fr = fr - Cr, gr = oi(fr), re = Ia(gr, e);
                    v_(gr) && (gr = Yi()), D = J_(D, gr), B = An(B, re);
                }
                return D;
            }
            function Qi(r, e) { $e(); var n = e & 63; return n === 0 ? r : n < 32 ? new Kr(r.low_1 >>> n | 0 | r.high_1 << (32 - n | 0), r.high_1 >> n) : new Kr(r.high_1 >> (n - 32 | 0), r.high_1 >= 0 ? 0 : -1); }
            function bv(r, e) { $e(); var n = e & 63; return n === 0 ? r : n < 32 ? new Kr(r.low_1 << n, r.high_1 << n | (r.low_1 >>> (32 - n | 0) | 0)) : new Kr(0, r.low_1 << (n - 32 | 0)); }
            function Cs(r, e) { return $e(), li(r, e) > 0; }
            function s_(r, e) { return $e(), li(r, e) >= 0; }
            function zv(r, e) { return $e(), new Kr(r.low_1 & e.low_1, r.high_1 & e.high_1); }
            function I1(r, e) { return $e(), new Kr(r.low_1 | e.low_1, r.high_1 | e.high_1); }
            function mv(r, e) { return $e(), new Kr(r.low_1 ^ e.low_1, r.high_1 ^ e.high_1); }
            function Ss(r, e) {
                $e();
                var n = e & 63;
                if (n === 0)
                    return r;
                if (n < 32)
                    return new Kr(r.low_1 >>> n | 0 | r.high_1 << (32 - n | 0), r.high_1 >>> n | 0);
                var f;
                return n === 32 ? f = new Kr(r.high_1, 0) : f = new Kr(r.high_1 >>> (n - 32 | 0) | 0, 0), f;
            }
            function N1(r) { return $e(), pe(r) && r.$type$ === "LongArray"; }
            function Rs(r) { return $e(), r != null ? N1(r) : !1; }
            var Zi;
            function $e() {
                if (!Zi) {
                    Zi = !0, y1 = i_(0), b1 = i_(1), z1 = i_(-1), j1 = new Kr(-1, 2147483647), yv = new Kr(0, -2147483648), A1 = i_(16777216);
                    var r = Array;
                    new U(r, "LongArray", Rs);
                }
            }
            function Ds(r) {
                var e = r;
                if (e == null)
                    return 0;
                var n = 1, f = 0, l = e.length;
                if (f < l)
                    do {
                        var w = f;
                        f = f + 1 | 0, n = q(n, 31) + bt(e[w]) | 0;
                    } while (f < l);
                return n;
            }
            function Os(r, e) {
                var n = r, f = e;
                if (n === f)
                    return !0;
                if (n == null || f == null || !L1(f) || n.length != f.length)
                    return !1;
                var l = 0, w = n.length;
                if (l < w)
                    do {
                        var D = l;
                        if (l = l + 1 | 0, !de(n[D], f[D]))
                            return !1;
                    } while (l < w);
                return !0;
            }
            function Ls(r) { return Re(r, ", ", "[", "]", H, H, Ts); }
            function Ts(r) { return Tt(r); }
            function ci(r, e) {
                var n;
                switch (typeof r) {
                    case "number":
                        var f;
                        typeof e == "number" ? f = C1(r, e) : e instanceof Kr ? f = C1(r, q_(e)) : f = jv(r, e), n = f;
                        break;
                    case "string":
                    case "boolean":
                    case "bigint":
                        n = jv(r, e);
                        break;
                    default:
                        n = Fs(r, e);
                        break;
                }
                return n;
            }
            function C1(r, e) {
                var n;
                if (r < e)
                    n = -1;
                else if (r > e)
                    n = 1;
                else if (r === e) {
                    var f;
                    if (r !== 0)
                        f = 0;
                    else {
                        var l = 1 / r, w;
                        l === 1 / e ? w = 0 : l < 0 ? w = -1 : w = 1, f = w;
                    }
                    n = f;
                }
                else
                    r !== r ? n = e !== e ? 0 : 1 : n = -1;
                return n;
            }
            function jv(r, e) { return r < e ? -1 : r > e ? 1 : 0; }
            function Fs(r, e) { return r.compareTo_hpufkf_k$(e); }
            function En(r) { return Mv(r); }
            function Mv(r) {
                if (!("kotlinHashCodeValue$" in r)) {
                    var e = Av(), n = new Object;
                    n.value = e, n.enumerable = !1, Object.defineProperty(r, "kotlinHashCodeValue$", n);
                }
                return r.kotlinHashCodeValue$;
            }
            function Av() { return Math.random() * 4294967296 | 0; }
            function bt(r) {
                if (r == null)
                    return 0;
                var e = typeof r, n;
                switch (e) {
                    case "object":
                        n = typeof r.hashCode == "function" ? r.hashCode() : Mv(r);
                        break;
                    case "function":
                        n = Rn(r) ? Ji(r) : Mv(r);
                        break;
                    case "number":
                        n = Wi(r);
                        break;
                    case "boolean":
                        n = xi(r);
                        break;
                    case "string":
                        n = S1(String(r));
                        break;
                    case "bigint":
                        n = Ps(r);
                        break;
                    case "symbol":
                        n = Hs(r);
                        break;
                    default:
                        n = (function () { throw new Error("Unexpected typeof `" + e + "`"); })();
                        break;
                }
                return n;
            }
            function de(r, e) {
                if (r == null)
                    return e == null;
                if (e == null)
                    return !1;
                if (typeof r == "object" && typeof r.equals == "function")
                    return r.equals(e);
                if (r !== r)
                    return e !== e;
                if (typeof r == "number" && typeof e == "number") {
                    var n;
                    if (r === e) {
                        var f;
                        if (r !== 0)
                            f = !0;
                        else {
                            var l = 1 / r;
                            f = l === 1 / e;
                        }
                        n = f;
                    }
                    else
                        n = !1;
                    return n;
                }
                if (Rn(r) && Rn(e)) {
                    if (r === e)
                        return !0;
                    if (r.$id != e.$id || r.$flags != e.$flags || r.$arity != e.$arity)
                        return !1;
                    if (r.$bound == null && e.$bound == null || r.$bound === e.$bound)
                        return !0;
                    if (!pe(r.$bound) || !pe(e.$bound))
                        return !1;
                    var w = r.$bound, D = e.$bound;
                    return Os(w, D);
                }
                return r === e;
            }
            function Tt(r) { var e; return r == null ? e = "null" : L1(r) ? e = "[...]" : typeof r.toString != "function" ? e = In(r) : e = r.toString(), e; }
            function _e(r) { return r = r === H ? null : r, Object.create(r); }
            function Ji(r) {
                var e = r.$flags;
                e = q(31, e) + bt(r.$id) | 0;
                var n = q(31, e), f = r.$arity;
                e = n + (f ?? -1) | 0;
                var l = r.$bound;
                if (l != null && pe(l)) {
                    var w = l;
                    e = q(31, e) + Ds(w) | 0;
                }
                return e;
            }
            function xi(r) { return r ? 1231 : 1237; }
            function S1(r) {
                var e = 0, n = r.length, f = 0, l = n - 1 | 0;
                if (f <= l)
                    do {
                        var w = f;
                        f = f + 1 | 0;
                        var D = r.charCodeAt(w);
                        e = q(e, 31) + D | 0;
                    } while (w !== l);
                return e;
            }
            function Ps(r) {
                var e = BigInt(32), n = BigInt(4294967295), f = Gi(r), l = 0, w;
                r < 0 ? w = -1 : w = 1;
                var D = w;
                r: for (;;) {
                    if (f == 0)
                        break r;
                    var B = f & n, er = Number(B);
                    l = q(31, l) + er | 0, f = f >> e;
                }
                return q(l, D);
            }
            function Hs(r) {
                var e = qv(r) ? Ev() : Iv(), n = e.get(r);
                if (n !== H)
                    return n;
                var f = Av();
                return e.set(r, f), f;
            }
            function In(r) { return Object.prototype.toString.call(r); }
            function qv(r) { return Symbol.keyFor(r) != H; }
            function Ev() { return Nv === H && (Nv = new Map), Nv; }
            function Iv() { return Cv === H && (Cv = new WeakMap), Cv; }
            var Nv, Cv;
            function ue(r, e) { Error.captureStackTrace != null ? Error.captureStackTrace(r, e) : r.stack = new Error().stack; }
            function h(r) { return r.prototype; }
            function E_(r, e) {
                var n;
                if (Sv(r)) {
                    var f;
                    if (Sv(e))
                        f = r;
                    else {
                        var l = null;
                        f = l ?? H;
                    }
                    n = f;
                }
                else
                    n = r ?? H;
                return n;
            }
            function Sv(r) { return r === H; }
            function V_(r, e, n) { Nn(r, "message", E_(e, n)), Nn(r, "cause", n), Nn(r, "name", Object.getPrototypeOf(r).constructor.name); }
            function Nn(r, e, n) { Object.defineProperty(r, e, { configurable: !0, writable: !0, value: n }); }
            function R1() { throw j(); }
            function D1() { throw A(); }
            function _t() { throw S(); }
            function It(r) { var e; return r == null ? D1() : e = r, e; }
            function gi(r, e, n, f, l, w) { var D = H; return { kind: r, simpleName: e, associatedObjectKey: f, associatedObjects: l, suspendArity: w, $kClass$: D, defaultConstructor: n }; }
            function ur(r, e, n, f, l, w, D, B) { var er = "class"; rn(er, r, e, n, f, l, w, D, B); }
            function rn(r, e, n, f, l, w, D, B, er) {
                l != null && (e.prototype = Object.create(l.prototype), e.prototype.constructor = e);
                var fr = gi(r, n, f, B, er, D);
                e.$metadata$ = fr;
                var Ar = e.prototype;
                if (w != null)
                    for (var Cr = 0, gr = w.length; Cr < gr;) {
                        var re = w[Cr];
                        Cr = Cr + 1 | 0, Object.assign(Ar, re.prototype), Ar[re.Symbol] = !0;
                    }
                r === "interface" && (e.Symbol = Us());
            }
            function Us() { return "#__interface_" + Gs(); }
            function Gs() { return Cn === H && (Cn = 0), Cn = Cn + 1 | 0, Cn; }
            var Cn;
            function I_(r, e, n, f, l, w, D, B) { var er = "object"; rn(er, r, e, n, f, l, w, D, B); }
            function pt(r, e, n, f, l, w, D, B) { var er = "interface"; rn(er, r, e, n, f, l, w, D, B); }
            function Na(r, e, n, f) { I_(r, "Companion", H, e, n, f, H, H); }
            function Ks(r) { return r << 24 >> 24; }
            function O1(r) { var e; return r instanceof Kr ? e = Mn(r) : e = Bs(r), e; }
            function Bs(r) { var e; return r > 2147483647 ? e = 2147483647 : r < -2147483648 ? e = -2147483648 : e = r | 0, e; }
            function Sn(r, e) { return new Se(r, e); }
            function Ws(r, e, n, f, l, w) { return r.callableName = l, r.$flags = n, r.$arity = e, r.$id = f, r.$bound = w, r; }
            function L1(r) { return pe(r) || M(r); }
            function Rn(r) { return typeof r == "function" && r.$flags != null && r.$arity != null; }
            function pe(r) { return Array.isArray(r); }
            function Rr(r, e) { return r[e.Symbol] === !0; }
            function Dn(r) { var e; return pe(r) ? e = !r.$type$ : e = !1, e; }
            function Rv(r) { var e; return typeof r == "number" ? e = !0 : e = r instanceof Kr, e; }
            function Vi(r) { var e = typeof r; return e === "string" || e === "boolean" || Rv(r) || Rr(r, aa); }
            function T1(r) { return typeof r == "string" || Rr(r, kt); }
            var H;
            function On(r) { return new ke(r); }
            function Dv(r, e) {
                if (!(e >= 0)) {
                    var n = "Invalid new array size: " + e + ".";
                    throw ht(Tt(n));
                }
                var f = r.length, l;
                if (e < 16 || f < 16)
                    l = O(r, new Int32Array(e));
                else if (e > f) {
                    var w = new Int32Array(e);
                    w.set(r), l = w;
                }
                else
                    l = r.slice(0, e);
                return l;
            }
            function F1(r) { return [].slice.call(r); }
            function Ln(r) { r.length > 1 && _v(r); }
            function Ov(r, e) { r.length > 1 && _n(r, e); }
            function wi(r, e, n, f) { n = n === H ? 0 : n, f = f === H ? r.length : f, nr.checkRangeIndexes_mmy49x_k$(n, f, r.length), r.fill(e, n, f); }
            function P1(r, e) {
                if (!(e >= 0)) {
                    var n = "Invalid new array size: " + e + ".";
                    throw ht(Tt(n));
                }
                return F(r, e, null);
            }
            function H1(r) {
                var e = (r.get_size_woubt6_k$() / 2 | 0) - 1 | 0;
                if (e < 0)
                    return va;
                var n = Gr(r), f = 0;
                if (f <= e)
                    do {
                        var l = f;
                        f = f + 1 | 0;
                        var w = r.get_c1px32_k$(l);
                        r.set_82063s_k$(l, r.get_c1px32_k$(n)), r.set_82063s_k$(n, w), n = n - 1 | 0;
                    } while (l !== e);
            }
            function pi() { }
            function U1(r) {
                for (var e = e1(), n = r.sourceIterator_2zqxcn_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$(), l = r.keyOf_d1fr09_k$(f), w = e.get_wei43m_k$(l), D = (w == null && !e.containsKey_aw81wo_k$(l) ? 0 : w) + 1 | 0;
                    e.put_4fpzoq_k$(l, D);
                }
                return e;
            }
            function Lv(r) { return r !== r; }
            function Xs(r) { return !di(r) && !Tv(r); }
            function Ys(r) { return !Tn(r) && !Lv(r); }
            function G1(r) { var e; return r === 0 ? e = 0 : e = 1 << (31 - se(r) | 0), e; }
            function di(r) { return r === 1 / 0 || r === -1 / 0; }
            function Tv(r) { return r !== r; }
            function Tn(r) { return r === 1 / 0 || r === -1 / 0; }
            function rv() { }
            h(rv).toString = function () { return "kotlin.Unit"; };
            var va;
            function Fv(r) { return ve(r); }
            function Qs(r, e) { return e; }
            function Zs(r, e) { return Array(e); }
            function K1(r) { B1(r, yt()); }
            function en(r) { var e = [r]; return new ke(e); }
            function ev(r) { return fa([r]); }
            function tv(r, e) { B1(r, e); }
            function xe(r, e, n, f, l) {
                nr.checkRangeIndexes_mmy49x_k$(f, l, r.length);
                var w = l - f | 0;
                if (nr.checkRangeIndexes_mmy49x_k$(n, n + w | 0, e.length), M(e) && M(r)) {
                    var D = r.subarray(f, l);
                    e.set(D, n);
                }
                else if (r !== e || n <= f) {
                    var B = 0;
                    if (B < w)
                        do {
                            var er = B;
                            B = B + 1 | 0, e[n + er | 0] = r[f + er | 0];
                        } while (B < w);
                }
                else {
                    var fr = w - 1 | 0;
                    if (0 <= fr)
                        do {
                            var Ar = fr;
                            fr = fr + -1 | 0, e[n + Ar | 0] = r[f + Ar | 0];
                        } while (0 <= fr);
                }
            }
            function tn(r) { return r; }
            function B1(r, e) {
                if (r.get_size_woubt6_k$() <= 1)
                    return va;
                var n = Ca(r);
                _n(n, e);
                var f = 0, l = n.length;
                if (f < l)
                    do {
                        var w = f;
                        f = f + 1 | 0, r.set_82063s_k$(w, n[w]);
                    } while (f < l);
            }
            function Ca(r) { var e; return r.toArray !== void 0 ? e = r.toArray() : e = Fv(r), e; }
            function W1(r) { return r < 0 && oe(), r; }
            function u_(r) { return r < 0 && ze(), r; }
            function Qt() { J.call(this); }
            h(Qt).remove_cedx0m_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var e = this.iterator_jk1svi_k$(); e.hasNext_bitz1p_k$();)
                    if (de(e.next_20eer_k$(), r))
                        return e.remove_ldkf9o_k$(), !0;
                return !1;
            }, h(Qt).addAll_h3ej1q_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var e = !1, n = r.iterator_jk1svi_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$();
                    this.add_utx5q5_k$(f) && (e = !0);
                }
                return e;
            }, h(Qt).toJSON = function () { return this.toArray(); }, h(Qt).checkIsMutable_jn1ih0_k$ = function () { };
            function f_(r) { this.$this_1 = r, this.index_1 = 0, this.last_1 = -1; }
            h(f_).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, h(f_).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw ot();
                var r = this, e = this.index_1;
                return this.index_1 = e + 1 | 0, r.last_1 = e, this.$this_1.get_c1px32_k$(this.last_1);
            }, h(f_).remove_ldkf9o_k$ = function () {
                if (this.last_1 === -1) {
                    var r = "Call next() or previous() before removing element from the iterator.";
                    throw Ei(Tt(r));
                }
                this.$this_1.removeAt_6niowx_k$(this.last_1), this.index_1 = this.last_1, this.last_1 = -1;
            };
            function N_(r, e) { this.$this_2 = r, f_.call(this, r), nr.checkPositionIndex_w4k0on_k$(e, this.$this_2.get_size_woubt6_k$()), this.index_1 = e; }
            h(N_).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, h(N_).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw ot();
                var r = this;
                return this.index_1 = this.index_1 - 1 | 0, r.last_1 = this.index_1, this.$this_2.get_c1px32_k$(this.last_1);
            };
            function sa() { Qt.call(this), this.modCount_1 = 0; }
            h(sa).add_utx5q5_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.add_dl6gt3_k$(this.get_size_woubt6_k$(), r), !0; }, h(sa).addAll_h0epyi_k$ = function (r, e) {
                nr.checkPositionIndex_w4k0on_k$(r, this.get_size_woubt6_k$()), this.checkIsMutable_jn1ih0_k$();
                for (var n = r, f = !1, l = e.iterator_jk1svi_k$(); l.hasNext_bitz1p_k$();) {
                    var w = l.next_20eer_k$(), D = n;
                    n = D + 1 | 0, this.add_dl6gt3_k$(D, w), f = !0;
                }
                return f;
            }, h(sa).iterator_jk1svi_k$ = function () { return new f_(this); }, h(sa).contains_aljjnj_k$ = function (r) { return this.indexOf_si1fv9_k$(r) >= 0; }, h(sa).indexOf_si1fv9_k$ = function (r) {
                var e;
                r: {
                    for (var n = 0, f = this.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                        var l = f.next_20eer_k$();
                        if (de(l, r)) {
                            e = n;
                            break r;
                        }
                        n = n + 1 | 0;
                    }
                    e = -1;
                }
                return e;
            }, h(sa).listIterator_70e65o_k$ = function (r) { return new N_(this, r); }, h(sa).equals = function (r) { return r === this ? !0 : r != null && Rr(r, Et) ? nr.orderedEquals_jt170c_k$(this, r) : !1; }, h(sa).hashCode = function () { return nr.orderedHashCode_srkix_k$(this); };
            function Ft() { or.call(this), this.keysView_1 = null, this.valuesView_1 = null; }
            h(Ft).createKeysView_aa1bmb_k$ = function () { return new zt(this); }, h(Ft).createValuesView_4isqvv_k$ = function () { return new Ke(this); }, h(Ft).get_keys_wop4xp_k$ = function () {
                var r = this.keysView_1, e;
                if (r == null) {
                    var n = this.createKeysView_aa1bmb_k$();
                    this.keysView_1 = n, e = n;
                }
                else
                    e = r;
                return e;
            }, h(Ft).get_values_ksazhn_k$ = function () {
                var r = this.valuesView_1, e;
                if (r == null) {
                    var n = this.createValuesView_4isqvv_k$();
                    this.valuesView_1 = n, e = n;
                }
                else
                    e = r;
                return e;
            }, h(Ft).remove_gppy8k_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                for (var e = this.get_entries_p20ztl_k$().iterator_jk1svi_k$(); e.hasNext_bitz1p_k$();) {
                    var n = e.next_20eer_k$(), f = n.get_key_18j28a_k$();
                    if (de(r, f)) {
                        var l = n.get_value_j01efc_k$();
                        return e.remove_ldkf9o_k$(), l;
                    }
                }
                return null;
            }, h(Ft).checkIsMutable_jn1ih0_k$ = function () { };
            function ca() { Qt.call(this); }
            h(ca).equals = function (r) { return r === this ? !0 : r != null && Rr(r, la) ? Er.setEquals_mjzluv_k$(this, r) : !1; }, h(ca).hashCode = function () { return Er.unorderedHashCode_8c2ypq_k$(this); };
            function X1(r) {
                if (!(r >= 0)) {
                    var e = "capacity must be non-negative.";
                    throw ht(Tt(e));
                }
                return Array(r);
            }
            function Y1(r, e, n) { r.fill(null, e, n); }
            function Q1(r, e) { return P1(r, e); }
            function Z1(r, e) { r[e] = null; }
            function yi() { Pv = this; var r = this, e = ft(0); e.isReadOnly_1 = !0, r.Empty_1 = e; }
            var Pv;
            function J1() { return Pv == null && new yi, Pv; }
            function Js(r) { var e = []; return ke.call(r, e), r; }
            function an() { return Js(_e(h(ke))); }
            function V1(r, e) {
                var n = [];
                if (ke.call(e, n), !(r >= 0)) {
                    var f = "Negative initial capacity: " + r;
                    throw ht(Tt(f));
                }
                return e;
            }
            function ft(r) { return V1(r, _e(h(ke))); }
            function Zt(r, e) { var n = Ca(r); return ke.call(e, n), e; }
            function ne(r) { return Zt(r, _e(h(ke))); }
            function Me(r, e) { var n = r.get_size_woubt6_k$(); return r.array_1.length = r.get_size_woubt6_k$() + e | 0, n; }
            function h_(r, e) { return nr.checkElementIndex_s0yg86_k$(e, r.get_size_woubt6_k$()), e; }
            function Xa(r, e) { return nr.checkPositionIndex_w4k0on_k$(e, r.get_size_woubt6_k$()), e; }
            function ke(r) { J1(), sa.call(this), this.array_1 = r, this.isReadOnly_1 = !1; }
            h(ke).get_size_woubt6_k$ = function () { return this.array_1.length; }, h(ke).get_c1px32_k$ = function (r) { return this.array_1[h_(this, r)]; }, h(ke).set_82063s_k$ = function (r, e) { this.checkIsMutable_jn1ih0_k$(), h_(this, r); var n = this.array_1[r]; return this.array_1[r] = e, n; }, h(ke).add_utx5q5_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.array_1.push(r), this.modCount_1 = this.modCount_1 + 1 | 0, !0; }, h(ke).add_dl6gt3_k$ = function (r, e) { this.checkIsMutable_jn1ih0_k$(), this.array_1.splice(Xa(this, r), 0, e), this.modCount_1 = this.modCount_1 + 1 | 0; }, h(ke).addAll_h3ej1q_k$ = function (r) {
                if (this.checkIsMutable_jn1ih0_k$(), r.isEmpty_y1axqb_k$())
                    return !1;
                for (var e = Me(this, r.get_size_woubt6_k$()), n = 0, f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                    var l = f.next_20eer_k$(), w = n;
                    n = w + 1 | 0;
                    var D = u_(w);
                    this.array_1[e + D | 0] = l;
                }
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, h(ke).addAll_h0epyi_k$ = function (r, e) {
                if (this.checkIsMutable_jn1ih0_k$(), Xa(this, r), r === this.get_size_woubt6_k$())
                    return this.addAll_h3ej1q_k$(e);
                if (e.isEmpty_y1axqb_k$())
                    return !1;
                var n = this.array_1.splice(r);
                this.addAll_h3ej1q_k$(e);
                var f = Me(this, n.length), l = n.length, w = 0;
                if (w < l)
                    do {
                        var D = w;
                        w = w + 1 | 0, this.array_1[f + D | 0] = n[D];
                    } while (w < l);
                return this.modCount_1 = this.modCount_1 + 1 | 0, !0;
            }, h(ke).removeAt_6niowx_k$ = function (r) { this.checkIsMutable_jn1ih0_k$(), h_(this, r), this.modCount_1 = this.modCount_1 + 1 | 0; var e; return r === Gr(this) ? e = this.array_1.pop() : e = this.array_1.splice(r, 1)[0], e; }, h(ke).remove_cedx0m_k$ = function (r) {
                this.checkIsMutable_jn1ih0_k$();
                var e = 0, n = this.array_1.length - 1 | 0;
                if (e <= n)
                    do {
                        var f = e;
                        if (e = e + 1 | 0, de(this.array_1[f], r))
                            return this.array_1.splice(f, 1), this.modCount_1 = this.modCount_1 + 1 | 0, !0;
                    } while (e <= n);
                return !1;
            }, h(ke).indexOf_si1fv9_k$ = function (r) { return ys(this.array_1, r); }, h(ke).toString = function () { return Ls(this.array_1); }, h(ke).toArray_jjyjqa_k$ = function () { return [].slice.call(this.array_1); }, h(ke).toArray = function () { return this.toArray_jjyjqa_k$(); }, h(ke).checkIsMutable_jn1ih0_k$ = function () {
                if (this.isReadOnly_1)
                    throw da();
            };
            var av;
            function _n(r, e) {
                if (Fn()) {
                    var n = nn(e);
                    r.sort(n);
                }
                else
                    Pn(r, 0, X_(r), e);
            }
            function _v(r) {
                if (Fn()) {
                    var e = C_;
                    r.sort(e);
                }
                else
                    Pn(r, 0, X_(r), yt());
            }
            function Fn() {
                var r = av;
                if (r != null)
                    return r;
                av = !1;
                var e = [], n = 0;
                if (n < 600)
                    do {
                        var f = n;
                        n = n + 1 | 0, e.push(f);
                    } while (n < 600);
                var l = vn;
                e.sort(l);
                var w = 1, D = e.length;
                if (w < D)
                    do {
                        var B = w;
                        w = w + 1 | 0;
                        var er = e[B - 1 | 0], fr = e[B];
                        if ((er & 3) === (fr & 3) && er >= fr)
                            return !1;
                    } while (w < D);
                return av = !0, !0;
            }
            function Pn(r, e, n, f) {
                var l = r.length, w = Array(l), D = Hv(r, w, e, n, f);
                if (D !== r) {
                    var B = e;
                    if (B <= n)
                        do {
                            var er = B;
                            B = B + 1 | 0, r[er] = D[er];
                        } while (er !== n);
                }
            }
            function Hv(r, e, n, f, l) {
                if (n === f)
                    return r;
                var w = (n + f | 0) / 2 | 0, D = Hv(r, e, n, w, l), B = Hv(r, e, w + 1 | 0, f, l), er = D === e ? r : e, fr = n, Ar = w + 1 | 0, Cr = n;
                if (Cr <= f)
                    do {
                        var gr = Cr;
                        if (Cr = Cr + 1 | 0, fr <= w && Ar <= f) {
                            var re = D[fr], xt = B[Ar];
                            l.compare(re, xt) <= 0 ? (er[gr] = re, fr = fr + 1 | 0) : (er[gr] = xt, Ar = Ar + 1 | 0);
                        }
                        else
                            fr <= w ? (er[gr] = D[fr], fr = fr + 1 | 0) : (er[gr] = B[Ar], Ar = Ar + 1 | 0);
                    } while (gr !== f);
                return er;
            }
            function nn(r) { return function (e, n) { return r.compare(e, n); }; }
            function C_(r, e) { return ci(r, e); }
            function vn(r, e) { return (r & 3) - (e & 3) | 0; }
            function Uv(r, e) { return Ft.call(e), Nt.call(e), e.internalMap_1 = r, e; }
            function S_(r) { return Uv(Hn(), r), r; }
            function nv() { return S_(_e(h(Nt))); }
            function R_(r, e, n) { return Uv(Gn(r, e), n), n; }
            function Gv(r, e) { return R_(r, 1, e), e; }
            h(Nt).containsKey_aw81wo_k$ = function (r) { return this.internalMap_1.contains_vbgn2f_k$(r); }, h(Nt).containsValue_yf2ykl_k$ = function (r) { return this.internalMap_1.containsValue_yf2ykl_k$(r); }, h(Nt).createKeysView_aa1bmb_k$ = function () { return new Ya(this.internalMap_1); }, h(Nt).createValuesView_4isqvv_k$ = function () { return new Qe(this.internalMap_1); }, h(Nt).get_entries_p20ztl_k$ = function () {
                var r = this.entriesView_1, e;
                if (r == null) {
                    var n = new $_(this.internalMap_1);
                    this.entriesView_1 = n, e = n;
                }
                else
                    e = r;
                return e;
            }, h(Nt).get_wei43m_k$ = function (r) { return this.internalMap_1.get_wei43m_k$(r); }, h(Nt).put_4fpzoq_k$ = function (r, e) { return this.internalMap_1.put_4fpzoq_k$(r, e); }, h(Nt).remove_gppy8k_k$ = function (r) { return this.internalMap_1.remove_gppy8k_k$(r); }, h(Nt).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function Nt() { this.entriesView_1 = null; }
            function Ya(r) { ca.call(this), this.backing_1 = r; }
            h(Ya).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, h(Ya).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, h(Ya).contains_aljjnj_k$ = function (r) { return this.backing_1.contains_vbgn2f_k$(r); }, h(Ya).add_utx5q5_k$ = function (r) { throw da(); }, h(Ya).addAll_h3ej1q_k$ = function (r) { throw da(); }, h(Ya).remove_cedx0m_k$ = function (r) { return this.backing_1.removeKey_ijmwbh_k$(r); }, h(Ya).iterator_jk1svi_k$ = function () { return this.backing_1.keysIterator_mjslfm_k$(); }, h(Ya).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function Qe(r) { Qt.call(this), this.backing_1 = r; }
            h(Qe).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, h(Qe).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, h(Qe).contains_m22g8e_k$ = function (r) { return this.backing_1.containsValue_yf2ykl_k$(r); }, h(Qe).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, h(Qe).add_sqnzo4_k$ = function (r) { throw da(); }, h(Qe).add_utx5q5_k$ = function (r) { return this.add_sqnzo4_k$(r); }, h(Qe).addAll_h3ejgd_k$ = function (r) { throw da(); }, h(Qe).addAll_h3ej1q_k$ = function (r) { return this.addAll_h3ejgd_k$(r); }, h(Qe).iterator_jk1svi_k$ = function () { return this.backing_1.valuesIterator_3ptos0_k$(); }, h(Qe).remove_xv0fr_k$ = function (r) { return this.backing_1.removeValue_ccp5hc_k$(r); }, h(Qe).remove_cedx0m_k$ = function (r) { return this.remove_xv0fr_k$(r); }, h(Qe).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function $_(r) { nt.call(this, r); }
            h($_).iterator_jk1svi_k$ = function () { return this.backing_1.entriesIterator_or017i_k$(); };
            function nt(r) { ca.call(this), this.backing_1 = r; }
            h(nt).get_size_woubt6_k$ = function () { return this.backing_1.get_size_woubt6_k$(); }, h(nt).isEmpty_y1axqb_k$ = function () { return this.backing_1.get_size_woubt6_k$() === 0; }, h(nt).contains_pftbw2_k$ = function (r) { return this.backing_1.containsEntry_jg6xfi_k$(r); }, h(nt).contains_aljjnj_k$ = function (r) { return r != null && Rr(r, Aa) ? this.contains_pftbw2_k$(r != null && Rr(r, Aa) ? r : _t()) : !1; }, h(nt).add_k8z7xs_k$ = function (r) { throw da(); }, h(nt).add_utx5q5_k$ = function (r) { return this.add_k8z7xs_k$(r != null && Rr(r, Aa) ? r : _t()); }, h(nt).addAll_h3ej1q_k$ = function (r) { throw da(); }, h(nt).remove_z40ynn_k$ = function (r) { return this.backing_1.removeEntry_dxtz15_k$(r); }, h(nt).remove_cedx0m_k$ = function (r) { return r != null && Rr(r, Aa) ? this.remove_z40ynn_k$(r != null && Rr(r, Aa) ? r : _t()) : !1; }, h(nt).containsAll_bwkf3g_k$ = function (r) { return this.backing_1.containsAllEntries_m9iqdx_k$(r); }, h(nt).checkIsMutable_jn1ih0_k$ = function () { return this.backing_1.checkIsMutable_h5js84_k$(); };
            function k_(r) { this.$entryIterator_1 = r; }
            h(k_).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, h(k_).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); }, h(k_).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function zt(r) { ca.call(this), this.backingMap_1 = r; }
            h(zt).add_b330zt_k$ = function (r) { throw a1("Add is not supported on keys"); }, h(zt).add_utx5q5_k$ = function (r) { return this.add_b330zt_k$(r); }, h(zt).contains_vbgn2f_k$ = function (r) { return this.backingMap_1.containsKey_aw81wo_k$(r); }, h(zt).contains_aljjnj_k$ = function (r) { return this.contains_vbgn2f_k$(r); }, h(zt).iterator_jk1svi_k$ = function () { var r = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new k_(r); }, h(zt).remove_gppy8k_k$ = function (r) { return this.checkIsMutable_jn1ih0_k$(), this.backingMap_1.containsKey_aw81wo_k$(r) ? (this.backingMap_1.remove_gppy8k_k$(r), !0) : !1; }, h(zt).remove_cedx0m_k$ = function (r) { return this.remove_gppy8k_k$(r); }, h(zt).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, h(zt).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function fe(r) { this.$entryIterator_1 = r; }
            h(fe).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, h(fe).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); }, h(fe).remove_ldkf9o_k$ = function () { return this.$entryIterator_1.remove_ldkf9o_k$(); };
            function Ke(r) { Qt.call(this), this.backingMap_1 = r; }
            h(Ke).add_sqnzo4_k$ = function (r) { throw a1("Add is not supported on values"); }, h(Ke).add_utx5q5_k$ = function (r) { return this.add_sqnzo4_k$(r); }, h(Ke).contains_m22g8e_k$ = function (r) { return this.backingMap_1.containsValue_yf2ykl_k$(r); }, h(Ke).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, h(Ke).iterator_jk1svi_k$ = function () { var r = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new fe(r); }, h(Ke).get_size_woubt6_k$ = function () { return this.backingMap_1.get_size_woubt6_k$(); }, h(Ke).checkIsMutable_jn1ih0_k$ = function () { return this.backingMap_1.checkIsMutable_jn1ih0_k$(); };
            function je(r, e) { return ca.call(e), xa.call(e), e.internalMap_1 = r, e; }
            function Kv(r) { return je(Hn(), r), r; }
            function sn() { return Kv(_e(h(xa))); }
            function bi(r, e) {
                je(Un(r.get_size_woubt6_k$()), e);
                for (var n = r.iterator_jk1svi_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$();
                    e.internalMap_1.put_4fpzoq_k$(f, !0);
                }
                return e;
            }
            function Bv(r, e, n) { return je(Gn(r, e), n), n; }
            function l_(r, e) { return Bv(r, 1, e), e; }
            function Wv(r) { return l_(r, _e(h(xa))); }
            h(xa).add_utx5q5_k$ = function (r) { return this.internalMap_1.put_4fpzoq_k$(r, !0) == null; }, h(xa).contains_aljjnj_k$ = function (r) { return this.internalMap_1.contains_vbgn2f_k$(r); }, h(xa).isEmpty_y1axqb_k$ = function () { return this.internalMap_1.get_size_woubt6_k$() === 0; }, h(xa).iterator_jk1svi_k$ = function () { return this.internalMap_1.keysIterator_mjslfm_k$(); }, h(xa).remove_cedx0m_k$ = function (r) { return this.internalMap_1.remove_gppy8k_k$(r) != null; }, h(xa).get_size_woubt6_k$ = function () { return this.internalMap_1.get_size_woubt6_k$(); };
            function xa() { }
            function Xv(r, e) { return G1(q(fi(e, 1), 3)); }
            function Yv(r, e) { return se(e) + 1 | 0; }
            function Qv(r) {
                if (r.map_1.modCount_1 !== r.expectedModCount_1)
                    throw m("The backing map has been modified after this entry was obtained.");
            }
            function Zv(r) { return D_(8, r), r; }
            function Hn() { return Zv(_e(h(Oe))); }
            function D_(r, e) { return Oe.call(e, X1(r), null, new Int32Array(r), new Int32Array(Xv(mi, r)), 2, 0), e; }
            function Un(r) { return D_(r, _e(h(Oe))); }
            function Jv(r, e, n) { return D_(r, n), n; }
            function Gn(r, e) { return Jv(r, e, _e(h(Oe))); }
            function un(r) { return r.keysArray_1.length; }
            function Qa(r) { return r.hashArray_1.length; }
            function Za(r) { r.modCount_1 = r.modCount_1 + 1 | 0; }
            function Jt(r, e) { ga(r, e) ? O_(r, !0) : wa(r, r.length_1 + e | 0); }
            function ga(r, e) { var n = un(r) - r.length_1 | 0, f = r.length_1 - r.get_size_woubt6_k$() | 0; return n < e && (f + n | 0) >= e && f >= (un(r) / 4 | 0); }
            function wa(r, e) {
                if (e < 0)
                    throw fs("too many elements");
                if (e > un(r)) {
                    var n = nr.newCapacity_k5ozfy_k$(un(r), e);
                    r.keysArray_1 = Q1(r.keysArray_1, n);
                    var f = r, l = r.valuesArray_1;
                    f.valuesArray_1 = l == null ? null : Q1(l, n), r.presenceArray_1 = Dv(r.presenceArray_1, n);
                    var w = Xv(mi, n);
                    w > Qa(r) && L_(r, w);
                }
            }
            function Vv(r) {
                var e = r.valuesArray_1;
                if (e != null)
                    return e;
                var n = X1(un(r));
                return r.valuesArray_1 = n, n;
            }
            function zi(r, e) { return e == null ? 0 : q(bt(e), -1640531527) >>> r.hashShift_1 | 0; }
            function O_(r, e) {
                for (var n = 0, f = 0, l = r.valuesArray_1; n < r.length_1;) {
                    var w = r.presenceArray_1[n];
                    w >= 0 && (r.keysArray_1[f] = r.keysArray_1[n], l != null && (l[f] = l[n]), e && (r.presenceArray_1[f] = w, r.hashArray_1[w] = f + 1 | 0), f = f + 1 | 0), n = n + 1 | 0;
                }
                Y1(r.keysArray_1, f, r.length_1), l == null || Y1(l, f, r.length_1), r.length_1 = f;
            }
            function L_(r, e) {
                Za(r), r.length_1 > r._size_1 && O_(r, !1), r.hashArray_1 = new Int32Array(e), r.hashShift_1 = Yv(mi, e);
                for (var n = 0; n < r.length_1;) {
                    var f = n;
                    if (n = f + 1 | 0, !o_(r, f))
                        throw Ei("This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?");
                }
            }
            function o_(r, e) {
                for (var n = zi(r, r.keysArray_1[e]), f = r.maxProbeDistance_1;;) {
                    var l = r.hashArray_1[n];
                    if (l === 0)
                        return r.hashArray_1[n] = e + 1 | 0, r.presenceArray_1[e] = n, !0;
                    if (f = f - 1 | 0, f < 0)
                        return !1;
                    var w = n;
                    n = w - 1 | 0, w === 0 && (n = Qa(r) - 1 | 0);
                }
            }
            function Kn(r, e) {
                for (var n = zi(r, e), f = r.maxProbeDistance_1;;) {
                    var l = r.hashArray_1[n];
                    if (l === 0)
                        return -1;
                    if (de(r.keysArray_1[l - 1 | 0], e))
                        return l - 1 | 0;
                    if (f = f - 1 | 0, f < 0)
                        return -1;
                    var w = n;
                    n = w - 1 | 0, w === 0 && (n = Qa(r) - 1 | 0);
                }
            }
            function T_(r, e) {
                var n = r.length_1;
                r: for (;;) {
                    if (n = n - 1 | 0, !(n >= 0))
                        break r;
                    if (r.presenceArray_1[n] >= 0 && de(It(r.valuesArray_1)[n], e))
                        return n;
                }
                return -1;
            }
            function rs(r, e) {
                r.checkIsMutable_h5js84_k$();
                r: for (;;)
                    for (var n = zi(r, e), f = x1(q(r.maxProbeDistance_1, 2), Qa(r) / 2 | 0), l = 0;;) {
                        var w = r.hashArray_1[n];
                        if (w === 0) {
                            if (r.length_1 >= un(r)) {
                                Jt(r, 1);
                                continue r;
                            }
                            var D = r.length_1;
                            r.length_1 = D + 1 | 0;
                            var B = D;
                            return r.keysArray_1[B] = e, r.presenceArray_1[B] = n, r.hashArray_1[n] = B + 1 | 0, r._size_1 = r._size_1 + 1 | 0, Za(r), l > r.maxProbeDistance_1 && (r.maxProbeDistance_1 = l), B;
                        }
                        if (de(r.keysArray_1[w - 1 | 0], e))
                            return -w | 0;
                        if (l = l + 1 | 0, l > f) {
                            L_(r, q(Qa(r), 2));
                            continue r;
                        }
                        var er = n;
                        n = er - 1 | 0, er === 0 && (n = Qa(r) - 1 | 0);
                    }
            }
            function fn(r, e) { Z1(r.keysArray_1, e); var n = r.valuesArray_1; n == null || Z1(n, e), Vs(r, r.presenceArray_1[e]), r.presenceArray_1[e] = -1, r._size_1 = r._size_1 - 1 | 0, Za(r); }
            function Vs(r, e) {
                for (var n = e, f = e, l = 0;;) {
                    var w = n;
                    n = w - 1 | 0, w === 0 && (n = Qa(r) - 1 | 0);
                    var D = r.hashArray_1[n];
                    if (l = l + 1 | 0, l > r.maxProbeDistance_1 || D === 0)
                        return r.hashArray_1[f] = 0, va;
                    var B = zi(r, r.keysArray_1[D - 1 | 0]);
                    ((B - n | 0) & (Qa(r) - 1 | 0)) >= l && (r.hashArray_1[f] = D, r.presenceArray_1[D - 1 | 0] = f, f = n, l = 0);
                }
            }
            function iv(r, e) { return r._size_1 === e.get_size_woubt6_k$() && r.containsAllEntries_m9iqdx_k$(e.get_entries_p20ztl_k$()); }
            function es() { this.MAGIC_1 = -1640531527, this.INITIAL_CAPACITY_1 = 8, this.INITIAL_MAX_PROBE_DISTANCE_1 = 2, this.TOMBSTONE_1 = -1; }
            var mi;
            function Sa(r) { this.map_1 = r, this.index_1 = 0, this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1, this.initNext_evzkid_k$(); }
            h(Sa).initNext_evzkid_k$ = function () {
                for (; this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0;)
                    this.index_1 = this.index_1 + 1 | 0;
            }, h(Sa).hasNext_bitz1p_k$ = function () { return this.index_1 < this.map_1.length_1; }, h(Sa).remove_ldkf9o_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.lastIndex_1 === -1) {
                    var r = "Call next() before removing element from the iterator.";
                    throw Ei(Tt(r));
                }
                this.map_1.checkIsMutable_h5js84_k$(), fn(this.map_1, this.lastIndex_1), this.lastIndex_1 = -1, this.expectedModCount_1 = this.map_1.modCount_1;
            }, h(Sa).checkForComodification_o4dljl_k$ = function () {
                if (this.map_1.modCount_1 !== this.expectedModCount_1)
                    throw y();
            };
            function r1(r) { Sa.call(this, r); }
            h(r1).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw ot();
                var r = this, e = this.index_1;
                this.index_1 = e + 1 | 0, r.lastIndex_1 = e;
                var n = this.map_1.keysArray_1[this.lastIndex_1];
                return this.initNext_evzkid_k$(), n;
            };
            function Ra(r) { Sa.call(this, r); }
            h(Ra).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw ot();
                var r = this, e = this.index_1;
                this.index_1 = e + 1 | 0, r.lastIndex_1 = e;
                var n = It(this.map_1.valuesArray_1)[this.lastIndex_1];
                return this.initNext_evzkid_k$(), n;
            };
            function ji(r) { Sa.call(this, r); }
            h(ji).next_20eer_k$ = function () {
                if (this.checkForComodification_o4dljl_k$(), this.index_1 >= this.map_1.length_1)
                    throw ot();
                var r = this, e = this.index_1;
                this.index_1 = e + 1 | 0, r.lastIndex_1 = e;
                var n = new F_(this.map_1, this.lastIndex_1);
                return this.initNext_evzkid_k$(), n;
            }, h(ji).nextHashCode_b13whm_k$ = function () {
                if (this.index_1 >= this.map_1.length_1)
                    throw ot();
                var r = this, e = this.index_1;
                this.index_1 = e + 1 | 0, r.lastIndex_1 = e;
                var n = this.map_1.keysArray_1[this.lastIndex_1], f = n == null ? null : bt(n), l = f ?? 0, w = It(this.map_1.valuesArray_1)[this.lastIndex_1], D = w == null ? null : bt(w), B = l ^ (D ?? 0);
                return this.initNext_evzkid_k$(), B;
            }, h(ji).nextAppendString_konuli_k$ = function (r) {
                if (this.index_1 >= this.map_1.length_1)
                    throw ot();
                var e = this, n = this.index_1;
                this.index_1 = n + 1 | 0, e.lastIndex_1 = n;
                var f = this.map_1.keysArray_1[this.lastIndex_1];
                de(f, this.map_1) ? r.append_22ad7x_k$("(this Map)") : r.append_t8pm91_k$(f), r.append_58al37_k$(61);
                var l = It(this.map_1.valuesArray_1)[this.lastIndex_1];
                de(l, this.map_1) ? r.append_22ad7x_k$("(this Map)") : r.append_t8pm91_k$(l), this.initNext_evzkid_k$();
            };
            function F_(r, e) { this.map_1 = r, this.index_1 = e, this.expectedModCount_1 = this.map_1.modCount_1; }
            h(F_).get_key_18j28a_k$ = function () { return Qv(this), this.map_1.keysArray_1[this.index_1]; }, h(F_).get_value_j01efc_k$ = function () { return Qv(this), It(this.map_1.valuesArray_1)[this.index_1]; }, h(F_).equals = function (r) { var e, n; return r != null && Rr(r, Aa) ? n = de(r.get_key_18j28a_k$(), this.get_key_18j28a_k$()) : n = !1, n ? e = de(r.get_value_j01efc_k$(), this.get_value_j01efc_k$()) : e = !1, e; }, h(F_).hashCode = function () { var r = this.get_key_18j28a_k$(), e = r == null ? null : bt(r), n = e ?? 0, f = this.get_value_j01efc_k$(), l = f == null ? null : bt(f); return n ^ (l ?? 0); }, h(F_).toString = function () { return ut(this.get_key_18j28a_k$()) + "=" + ut(this.get_value_j01efc_k$()); };
            function Oe(r, e, n, f, l, w) { this.keysArray_1 = r, this.valuesArray_1 = e, this.presenceArray_1 = n, this.hashArray_1 = f, this.maxProbeDistance_1 = l, this.length_1 = w, this.hashShift_1 = Yv(mi, Qa(this)), this.modCount_1 = 0, this._size_1 = 0, this.isReadOnly_1 = !1; }
            h(Oe).get_size_woubt6_k$ = function () { return this._size_1; }, h(Oe).containsValue_yf2ykl_k$ = function (r) { return T_(this, r) >= 0; }, h(Oe).get_wei43m_k$ = function (r) { var e = Kn(this, r); return e < 0 ? null : It(this.valuesArray_1)[e]; }, h(Oe).contains_vbgn2f_k$ = function (r) { return Kn(this, r) >= 0; }, h(Oe).put_4fpzoq_k$ = function (r, e) {
                var n = rs(this, r), f = Vv(this);
                if (n < 0) {
                    var l = f[(-n | 0) - 1 | 0];
                    return f[(-n | 0) - 1 | 0] = e, l;
                }
                else
                    return f[n] = e, null;
            }, h(Oe).remove_gppy8k_k$ = function (r) {
                this.checkIsMutable_h5js84_k$();
                var e = Kn(this, r);
                if (e < 0)
                    return null;
                var n = It(this.valuesArray_1)[e];
                return fn(this, e), n;
            }, h(Oe).equals = function (r) {
                var e;
                if (r === this)
                    e = !0;
                else {
                    var n;
                    r != null && Rr(r, qa) ? n = iv(this, r) : n = !1, e = n;
                }
                return e;
            }, h(Oe).hashCode = function () {
                for (var r = 0, e = this.entriesIterator_or017i_k$(); e.hasNext_bitz1p_k$();)
                    r = r + e.nextHashCode_b13whm_k$() | 0;
                return r;
            }, h(Oe).toString = function () {
                var r = K(2 + q(this._size_1, 3) | 0);
                r.append_22ad7x_k$("{");
                for (var e = 0, n = this.entriesIterator_or017i_k$(); n.hasNext_bitz1p_k$();)
                    e > 0 && r.append_22ad7x_k$(", "), n.nextAppendString_konuli_k$(r), e = e + 1 | 0;
                return r.append_22ad7x_k$("}"), r.toString();
            }, h(Oe).checkIsMutable_h5js84_k$ = function () {
                if (this.isReadOnly_1)
                    throw da();
            }, h(Oe).removeKey_ijmwbh_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var e = Kn(this, r); return e < 0 ? !1 : (fn(this, e), !0); }, h(Oe).containsEntry_jg6xfi_k$ = function (r) { var e = Kn(this, r.get_key_18j28a_k$()); return e < 0 ? !1 : de(It(this.valuesArray_1)[e], r.get_value_j01efc_k$()); }, h(Oe).containsOtherEntry_yvdc55_k$ = function (r) { return this.containsEntry_jg6xfi_k$(Rr(r, Aa) ? r : _t()); }, h(Oe).removeEntry_dxtz15_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var e = Kn(this, r.get_key_18j28a_k$()); return e < 0 || !de(It(this.valuesArray_1)[e], r.get_value_j01efc_k$()) ? !1 : (fn(this, e), !0); }, h(Oe).removeValue_ccp5hc_k$ = function (r) { this.checkIsMutable_h5js84_k$(); var e = T_(this, r); return e < 0 ? !1 : (fn(this, e), !0); }, h(Oe).keysIterator_mjslfm_k$ = function () { return new r1(this); }, h(Oe).valuesIterator_3ptos0_k$ = function () { return new Ra(this); }, h(Oe).entriesIterator_or017i_k$ = function () { return new ji(this); };
            function ts() { }
            function Bn(r) { return S_(r), hn.call(r), r; }
            function e1() { return Bn(_e(h(hn))); }
            function ru(r, e) { return Gv(r, e), hn.call(e), e; }
            function as(r) { return ru(r, _e(h(hn))); }
            h(hn).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function hn() { }
            function _s(r) { return Kv(r), pa.call(r), r; }
            function Mi() { return _s(_e(h(pa))); }
            function eu(r, e) { return bi(r, e), pa.call(e), e; }
            function Wn(r) { return eu(r, _e(h(pa))); }
            function P_(r, e, n) { return Bv(r, e, n), pa.call(n), n; }
            function ns(r, e) { return P_(r, 1, e), e; }
            function is(r) { return ns(r, _e(h(pa))); }
            h(pa).checkIsMutable_jn1ih0_k$ = function () { return this.internalMap_1.checkIsMutable_h5js84_k$(); };
            function pa() { }
            function Xn() { }
            function t1(r) { return ua(r), $n.call(r), r; }
            function da() { var r = t1(_e(h($n))); return ue(r, da), r; }
            function vs(r, e) { return ya(r, e), $n.call(e), e; }
            function a1(r) { var e = vs(r, _e(h($n))); return ue(e, a1), e; }
            function $n() { ue(this, $n); }
            function Ai(r) { return ua(r), kn.call(r), r; }
            function qi() { var r = Ai(_e(h(kn))); return ue(r, qi), r; }
            function tu(r, e) { return ya(r, e), kn.call(e), e; }
            function Ei(r) { var e = tu(r, _e(h(kn))); return ue(e, Ei), e; }
            function kn() { ue(this, kn); }
            function Ii(r) { return ua(r), ln.call(r), r; }
            function ge() { var r = Ii(_e(h(ln))); return ue(r, ge), r; }
            function ss(r, e) { return ya(r, e), ln.call(e), e; }
            function ht(r) { var e = ss(r, _e(h(ln))); return ue(e, ht), e; }
            function ln() { ue(this, ln); }
            function ua(r) { return hs(r), Ct.call(r), r; }
            function us() { var r = ua(_e(h(Ct))); return ue(r, us), r; }
            function ya(r, e) { return on(r, e), Ct.call(e), e; }
            function fs(r) { var e = ya(r, _e(h(Ct))); return ue(e, fs), e; }
            function Ct() { ue(this, Ct); }
            function hs(r) { return V_(r), cn.call(r), r; }
            function $s() { var r = hs(_e(h(cn))); return ue(r, $s), r; }
            function on(r, e) { return V_(e, r), cn.call(e), e; }
            function ks(r) { var e = on(r, _e(h(cn))); return ue(e, ks), e; }
            function cn() { ue(this, cn); }
            function Yn(r) { return ua(r), _.call(r), r; }
            function ot() { var r = Yn(_e(h(_))); return ue(r, ot), r; }
            function t(r, e) { return ya(r, e), _.call(e), e; }
            function a(r) { var e = t(r, _e(h(_))); return ue(e, a), e; }
            function _() { ue(this, _); }
            function i(r) { return ua(r), $.call(r), r; }
            function v() { var r = i(_e(h($))); return ue(r, v), r; }
            function s(r, e) { return ya(r, e), $.call(e), e; }
            function u(r) { var e = s(r, _e(h($))); return ue(e, u), e; }
            function $() { ue(this, $); }
            function k(r) { return ua(r), g.call(r), r; }
            function o() { var r = k(_e(h(g))); return ue(r, o), r; }
            function p(r, e) { return ya(r, e), g.call(e), e; }
            function x(r) { var e = p(r, _e(h(g))); return ue(e, x), e; }
            function g() { ue(this, g); }
            function c(r) { return ua(r), z.call(r), r; }
            function y() { var r = c(_e(h(z))); return ue(r, y), r; }
            function b(r, e) { return ya(r, e), z.call(e), e; }
            function m(r) { var e = b(r, _e(h(z))); return ue(e, m), e; }
            function z() { ue(this, z); }
            function d(r) { return ua(r), E.call(r), r; }
            function j() { var r = d(_e(h(E))); return ue(r, j), r; }
            function E() { ue(this, E); }
            function C(r) { return ua(r), I.call(r), r; }
            function A() { var r = C(_e(h(I))); return ue(r, A), r; }
            function I() { ue(this, I); }
            function R(r) { return ua(r), L.call(r), r; }
            function S() { var r = R(_e(h(L))); return ue(r, S), r; }
            function L() { ue(this, L); }
            function O(r, e) {
                for (var n = r.length, f = e.length, l = 0, w = e; l < n && l < f;) {
                    var D = l, B = l;
                    l = B + 1 | 0, w[D] = r[B];
                }
                return e;
            }
            function F(r, e, n) {
                var f = r.slice(0, e);
                r.$type$ !== void 0 && (f.$type$ = r.$type$);
                var l = r.length;
                if (e > l)
                    for (f.length = e; l < e;) {
                        var w = l;
                        l = w + 1 | 0, f[w] = n;
                    }
                return f;
            }
            function P(r) {
                if (r % .5 !== 0)
                    return Math.round(r);
                var e = Math.floor(r), n;
                return e % 2 === 0 ? n = e : n = Math.ceil(r), n;
            }
            function U(r, e, n) { G.call(this), this.jClass_1 = r, this.givenSimpleName_1 = e, this.isInstanceFunction_1 = n; }
            h(U).get_jClass_i6cf5d_k$ = function () { return this.jClass_1; }, h(U).equals = function (r) { return r instanceof U ? h(G).equals.call(this, r) && this.givenSimpleName_1 === r.givenSimpleName_1 : !1; }, h(U).get_simpleName_r6f8py_k$ = function () { return this.givenSimpleName_1; };
            function G() { }
            h(G).equals = function (r) { var e; return r instanceof W ? e = !1 : r instanceof G ? e = de(this.get_jClass_i6cf5d_k$(), r.get_jClass_i6cf5d_k$()) : e = !1, e; }, h(G).hashCode = function () { var r = this.get_simpleName_r6f8py_k$(), e = r == null ? null : S1(r); return e ?? 0; }, h(G).toString = function () { return "class " + this.get_simpleName_r6f8py_k$(); };
            function W() { }
            function Z(r, e) { return Y(e), e; }
            function K(r) { return Z(r, _e(h(tr))); }
            function Y(r) { return tr.call(r, ""), r; }
            function X() { return Y(_e(h(tr))); }
            function tr(r) { this.string_1 = r; }
            h(tr).append_58al37_k$ = function (r) { return this.string_1 = this.string_1 + gv(r), this; }, h(tr).append_jgojdo_k$ = function (r) { return this.string_1 = this.string_1 + ut(r), this; }, h(tr).append_t8pm91_k$ = function (r) { return this.string_1 = this.string_1 + ut(r), this; }, h(tr).append_22ad7x_k$ = function (r) { var e = this, n = this.string_1; return e.string_1 = n + (r ?? "null"), this; }, h(tr).toString = function () { return this.string_1; };
            function _r(r) { return function (e) { return e === r ? "(this Collection)" : ut(e); }; }
            function J() { }
            h(J).contains_aljjnj_k$ = function (r) {
                var e;
                r: {
                    var n;
                    if (Rr(this, me) ? n = this.isEmpty_y1axqb_k$() : n = !1, n) {
                        e = !1;
                        break r;
                    }
                    for (var f = this.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                        var l = f.next_20eer_k$();
                        if (de(l, r)) {
                            e = !0;
                            break r;
                        }
                    }
                    e = !1;
                }
                return e;
            }, h(J).containsAll_bwkf3g_k$ = function (r) {
                var e;
                r: {
                    var n;
                    if (Rr(r, me) ? n = r.isEmpty_y1axqb_k$() : n = !1, n) {
                        e = !0;
                        break r;
                    }
                    for (var f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                        var l = f.next_20eer_k$();
                        if (!this.contains_aljjnj_k$(l)) {
                            e = !1;
                            break r;
                        }
                    }
                    e = !0;
                }
                return e;
            }, h(J).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, h(J).toString = function () { return t_(this, ", ", "[", "]", H, H, _r(this)); }, h(J).toArray = function () { return Fv(this); };
            function ir(r) { return r.state_1 = 3, r.computeNext_o8do8q_k$(), r.state_1 === 1; }
            function rr() { this.state_1 = 0, this.nextValue_1 = null; }
            h(rr).hasNext_bitz1p_k$ = function () {
                var r;
                switch (this.state_1) {
                    case 2:
                        r = !1;
                        break;
                    case 1:
                        r = !0;
                        break;
                    case 0:
                        r = ir(this);
                        break;
                    default: throw ht("hasNext called when the iterator is in the FAILED state.");
                }
                return r;
            }, h(rr).next_20eer_k$ = function () {
                if (this.state_1 === 1)
                    return this.state_1 = 0, this.nextValue_1;
                if (this.state_1 === 2 || !ir(this))
                    throw ot();
                return this.state_1 = 0, this.nextValue_1;
            }, h(rr).setNext_vbbbu2_k$ = function (r) { this.nextValue_1 = r, this.state_1 = 1; }, h(rr).done_wskjm6_k$ = function () { this.state_1 = 2; };
            function ar(r) { this.$this_1 = r, this.index_1 = 0; }
            h(ar).hasNext_bitz1p_k$ = function () { return this.index_1 < this.$this_1.get_size_woubt6_k$(); }, h(ar).next_20eer_k$ = function () {
                if (!this.hasNext_bitz1p_k$())
                    throw ot();
                var r = this.index_1;
                return this.index_1 = r + 1 | 0, this.$this_1.get_c1px32_k$(r);
            };
            function mr(r, e) { this.$this_2 = r, ar.call(this, r), nr.checkPositionIndex_w4k0on_k$(e, this.$this_2.get_size_woubt6_k$()), this.index_1 = e; }
            h(mr).hasPrevious_qh0629_k$ = function () { return this.index_1 > 0; }, h(mr).previous_l2dfd5_k$ = function () {
                if (!this.hasPrevious_qh0629_k$())
                    throw ot();
                return this.index_1 = this.index_1 - 1 | 0, this.$this_2.get_c1px32_k$(this.index_1);
            };
            function sr() { this.maxArraySize_1 = 2147483639; }
            h(sr).checkElementIndex_s0yg86_k$ = function (r, e) {
                if (r < 0 || r >= e)
                    throw u("index: " + r + ", size: " + e);
            }, h(sr).checkPositionIndex_w4k0on_k$ = function (r, e) {
                if (r < 0 || r > e)
                    throw u("index: " + r + ", size: " + e);
            }, h(sr).checkRangeIndexes_mmy49x_k$ = function (r, e, n) {
                if (r < 0 || e > n)
                    throw u("fromIndex: " + r + ", toIndex: " + e + ", size: " + n);
                if (r > e)
                    throw ht("fromIndex: " + r + " > toIndex: " + e);
            }, h(sr).newCapacity_k5ozfy_k$ = function (r, e) { var n = r + (r >> 1) | 0; return (n - e | 0) < 0 && (n = e), (n - 2147483639 | 0) > 0 && (n = e > 2147483639 ? 2147483647 : 2147483639), n; }, h(sr).orderedHashCode_srkix_k$ = function (r) {
                for (var e = 1, n = r.iterator_jk1svi_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$(), l = q(31, e), w = f == null ? null : bt(f);
                    e = l + (w ?? 0) | 0;
                }
                return e;
            }, h(sr).orderedEquals_jt170c_k$ = function (r, e) {
                if (r.get_size_woubt6_k$() !== e.get_size_woubt6_k$())
                    return !1;
                for (var n = e.iterator_jk1svi_k$(), f = r.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                    var l = f.next_20eer_k$(), w = n.next_20eer_k$();
                    if (!de(l, w))
                        return !1;
                }
                return !0;
            };
            var nr;
            function V() { J.call(this); }
            h(V).iterator_jk1svi_k$ = function () { return new ar(this); }, h(V).indexOf_si1fv9_k$ = function (r) {
                var e;
                r: {
                    for (var n = 0, f = this.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                        var l = f.next_20eer_k$();
                        if (de(l, r)) {
                            e = n;
                            break r;
                        }
                        n = n + 1 | 0;
                    }
                    e = -1;
                }
                return e;
            }, h(V).listIterator_70e65o_k$ = function (r) { return new mr(this, r); }, h(V).equals = function (r) { return r === this ? !0 : r != null && Rr(r, Et) ? nr.orderedEquals_jt170c_k$(this, r) : !1; }, h(V).hashCode = function () { return nr.orderedHashCode_srkix_k$(this); };
            function $r(r) { this.$entryIterator_1 = r; }
            h($r).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, h($r).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$(); };
            function kr(r) { this.$entryIterator_1 = r; }
            h(kr).hasNext_bitz1p_k$ = function () { return this.$entryIterator_1.hasNext_bitz1p_k$(); }, h(kr).next_20eer_k$ = function () { return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$(); };
            function qr(r, e) { return dr(r, e.get_key_18j28a_k$()) + "=" + dr(r, e.get_value_j01efc_k$()); }
            function dr(r, e) { return e === r ? "(this Map)" : ut(e); }
            function yr(r, e) {
                var n = r.get_entries_p20ztl_k$(), f;
                r: {
                    for (var l = n.iterator_jk1svi_k$(); l.hasNext_bitz1p_k$();) {
                        var w = l.next_20eer_k$();
                        if (de(w.get_key_18j28a_k$(), e)) {
                            f = w;
                            break r;
                        }
                    }
                    f = null;
                }
                return f;
            }
            function pr() { }
            function lr(r) { this.this$0__1 = r, br.call(this); }
            h(lr).contains_vbgn2f_k$ = function (r) { return this.this$0__1.containsKey_aw81wo_k$(r); }, h(lr).contains_aljjnj_k$ = function (r) { return this.contains_vbgn2f_k$(r); }, h(lr).iterator_jk1svi_k$ = function () { var r = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new $r(r); }, h(lr).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function xr(r) { return function (e) { return qr(r, e); }; }
            function vr(r) { this.this$0__1 = r, J.call(this); }
            h(vr).contains_m22g8e_k$ = function (r) { return this.this$0__1.containsValue_yf2ykl_k$(r); }, h(vr).contains_aljjnj_k$ = function (r) { return this.contains_m22g8e_k$(r); }, h(vr).iterator_jk1svi_k$ = function () { var r = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$(); return new kr(r); }, h(vr).get_size_woubt6_k$ = function () { return this.this$0__1.get_size_woubt6_k$(); };
            function or() { this._keys_1 = null, this._values_1 = null; }
            h(or).containsKey_aw81wo_k$ = function (r) { return yr(this, r) != null; }, h(or).containsValue_yf2ykl_k$ = function (r) {
                var e = this.get_entries_p20ztl_k$(), n;
                r: {
                    var f;
                    if (Rr(e, me) ? f = e.isEmpty_y1axqb_k$() : f = !1, f) {
                        n = !1;
                        break r;
                    }
                    for (var l = e.iterator_jk1svi_k$(); l.hasNext_bitz1p_k$();) {
                        var w = l.next_20eer_k$();
                        if (de(w.get_value_j01efc_k$(), r)) {
                            n = !0;
                            break r;
                        }
                    }
                    n = !1;
                }
                return n;
            }, h(or).containsEntry_50dpfo_k$ = function (r) {
                if (!(r != null && Rr(r, Aa)))
                    return !1;
                var e = r.get_key_18j28a_k$(), n = r.get_value_j01efc_k$(), f = (Rr(this, qa) ? this : _t()).get_wei43m_k$(e);
                if (!de(n, f))
                    return !1;
                var l;
                return f == null ? l = !(Rr(this, qa) ? this : _t()).containsKey_aw81wo_k$(e) : l = !1, !l;
            }, h(or).equals = function (r) {
                if (r === this)
                    return !0;
                if (!(r != null && Rr(r, qa)) || this.get_size_woubt6_k$() !== r.get_size_woubt6_k$())
                    return !1;
                var e = r.get_entries_p20ztl_k$(), n;
                r: {
                    var f;
                    if (Rr(e, me) ? f = e.isEmpty_y1axqb_k$() : f = !1, f) {
                        n = !0;
                        break r;
                    }
                    for (var l = e.iterator_jk1svi_k$(); l.hasNext_bitz1p_k$();) {
                        var w = l.next_20eer_k$();
                        if (!this.containsEntry_50dpfo_k$(w)) {
                            n = !1;
                            break r;
                        }
                    }
                    n = !0;
                }
                return n;
            }, h(or).get_wei43m_k$ = function (r) { var e = yr(this, r); return e == null ? null : e.get_value_j01efc_k$(); }, h(or).hashCode = function () { return bt(this.get_entries_p20ztl_k$()); }, h(or).isEmpty_y1axqb_k$ = function () { return this.get_size_woubt6_k$() === 0; }, h(or).get_size_woubt6_k$ = function () { return this.get_entries_p20ztl_k$().get_size_woubt6_k$(); }, h(or).get_keys_wop4xp_k$ = function () {
                if (this._keys_1 == null) {
                    var r = this;
                    r._keys_1 = new lr(this);
                }
                return It(this._keys_1);
            }, h(or).toString = function () { var r = this.get_entries_p20ztl_k$(); return t_(r, ", ", "{", "}", H, H, xr(this)); }, h(or).get_values_ksazhn_k$ = function () {
                if (this._values_1 == null) {
                    var r = this;
                    r._values_1 = new vr(this);
                }
                return It(this._values_1);
            };
            function Mr() { }
            h(Mr).unorderedHashCode_8c2ypq_k$ = function (r) {
                for (var e = 0, n = r.iterator_jk1svi_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$(), l = e, w = f == null ? null : bt(f);
                    e = l + (w ?? 0) | 0;
                }
                return e;
            }, h(Mr).setEquals_mjzluv_k$ = function (r, e) { return r.get_size_woubt6_k$() !== e.get_size_woubt6_k$() ? !1 : r.containsAll_bwkf3g_k$(e); };
            var Er;
            function br() { J.call(this); }
            h(br).equals = function (r) { return r === this ? !0 : r != null && Rr(r, la) ? Er.setEquals_mjzluv_k$(this, r) : !1; }, h(br).hashCode = function () { return Er.unorderedHashCode_8c2ypq_k$(this); };
            function Ir(r) { return sa.call(r), zr.call(r), r.elementData_1 = Qr().emptyElementData_1, r; }
            function Tr() { return Ir(_e(h(zr))); }
            function Nr(r, e) {
                if (e < 0)
                    throw Ei("Deque is too big.");
                if (e <= r.elementData_1.length)
                    return va;
                if (r.elementData_1 === Qr().emptyElementData_1) {
                    var n = r, f = fi(e, 10);
                    return n.elementData_1 = Array(f), va;
                }
                var l = nr.newCapacity_k5ozfy_k$(r.elementData_1.length, e);
                Dr(r, l);
            }
            function Dr(r, e) { var n = Array(e), f = r.elementData_1, l = r.head_1, w = r.elementData_1.length; xe(f, n, 0, l, w); var D = r.elementData_1, B = r.elementData_1.length - r.head_1 | 0, er = r.head_1; xe(D, n, B, 0, er), r.head_1 = 0, r.elementData_1 = n; }
            function jr(r, e) { return e >= r.elementData_1.length ? e - r.elementData_1.length | 0 : e; }
            function Xr(r, e) { return e < 0 ? e + r.elementData_1.length | 0 : e; }
            function Fr(r, e) { return e === X_(r.elementData_1) ? 0 : e + 1 | 0; }
            function Pr(r, e) { return e === 0 ? X_(r.elementData_1) : e - 1 | 0; }
            function Or(r, e, n) {
                var f = n.iterator_jk1svi_k$(), l = e, w = r.elementData_1.length;
                if (l < w)
                    r: do {
                        var D = l;
                        if (l = l + 1 | 0, !f.hasNext_bitz1p_k$())
                            break r;
                        r.elementData_1[D] = f.next_20eer_k$();
                    } while (l < w);
                var B = 0, er = r.head_1;
                if (B < er)
                    r: do {
                        var fr = B;
                        if (B = B + 1 | 0, !f.hasNext_bitz1p_k$())
                            break r;
                        r.elementData_1[fr] = f.next_20eer_k$();
                    } while (B < er);
                r.size_1 = r.size_1 + n.get_size_woubt6_k$() | 0;
            }
            function Hr(r, e, n) { e < n ? wi(r.elementData_1, null, e, n) : (wi(r.elementData_1, null, e, r.elementData_1.length), wi(r.elementData_1, null, 0, n)); }
            function Ur(r) { r.modCount_1 = r.modCount_1 + 1 | 0; }
            function Vr() { Yr = this; var r = this; r.emptyElementData_1 = [], this.defaultMinCapacity_1 = 10; }
            var Yr;
            function Qr() { return Yr == null && new Vr, Yr; }
            h(zr).get_size_woubt6_k$ = function () { return this.size_1; }, h(zr).isEmpty_y1axqb_k$ = function () { return this.size_1 === 0; }, h(zr).addFirst_7io6zl_k$ = function (r) { Ur(this), Nr(this, this.size_1 + 1 | 0), this.head_1 = Pr(this, this.head_1), this.elementData_1[this.head_1] = r, this.size_1 = this.size_1 + 1 | 0; }, h(zr).addLast_gaaijb_k$ = function (r) { Ur(this), Nr(this, this.size_1 + 1 | 0); var e = this.elementData_1, n = this.size_1; e[jr(this, this.head_1 + n | 0)] = r, this.size_1 = this.size_1 + 1 | 0; }, h(zr).removeFirst_58pi0k_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw a("ArrayDeque is empty.");
                Ur(this);
                var r = this.head_1, e = this.elementData_1[r];
                return this.elementData_1[this.head_1] = null, this.head_1 = Fr(this, this.head_1), this.size_1 = this.size_1 - 1 | 0, e;
            }, h(zr).removeLast_i5wx8a_k$ = function () {
                if (this.isEmpty_y1axqb_k$())
                    throw a("ArrayDeque is empty.");
                Ur(this);
                var r = Gr(this), e = jr(this, this.head_1 + r | 0), n = this.elementData_1[e];
                return this.elementData_1[e] = null, this.size_1 = this.size_1 - 1 | 0, n;
            }, h(zr).add_utx5q5_k$ = function (r) { return this.addLast_gaaijb_k$(r), !0; }, h(zr).add_dl6gt3_k$ = function (r, e) {
                if (nr.checkPositionIndex_w4k0on_k$(r, this.size_1), r === this.size_1)
                    return this.addLast_gaaijb_k$(e), va;
                if (r === 0)
                    return this.addFirst_7io6zl_k$(e), va;
                Ur(this), Nr(this, this.size_1 + 1 | 0);
                var n = jr(this, this.head_1 + r | 0);
                if (r < (this.size_1 + 1 | 0) >> 1) {
                    var f = Pr(this, n), l = Pr(this, this.head_1);
                    if (f >= this.head_1) {
                        this.elementData_1[l] = this.elementData_1[this.head_1];
                        var w = this.elementData_1, D = this.elementData_1, B = this.head_1, er = this.head_1 + 1 | 0, fr = f + 1 | 0;
                        xe(w, D, B, er, fr);
                    }
                    else {
                        var Ar = this.elementData_1, Cr = this.elementData_1, gr = this.head_1 - 1 | 0, re = this.head_1, xt = this.elementData_1.length;
                        xe(Ar, Cr, gr, re, xt), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var La = this.elementData_1, Gt = this.elementData_1, Ta = f + 1 | 0;
                        xe(La, Gt, 0, 1, Ta);
                    }
                    this.elementData_1[f] = e, this.head_1 = l;
                }
                else {
                    var U_ = this.size_1, Kt = jr(this, this.head_1 + U_ | 0);
                    if (n < Kt) {
                        var Fa = this.elementData_1, r_ = this.elementData_1, e_ = n + 1 | 0;
                        xe(Fa, r_, e_, n, Kt);
                    }
                    else {
                        var Pa = this.elementData_1, G_ = this.elementData_1;
                        xe(Pa, G_, 1, 0, Kt), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var gn = this.elementData_1, x_ = this.elementData_1, Ha = n + 1 | 0, g_ = this.elementData_1.length - 1 | 0;
                        xe(gn, x_, Ha, n, g_);
                    }
                    this.elementData_1[n] = e;
                }
                this.size_1 = this.size_1 + 1 | 0;
            }, h(zr).addAll_h3ej1q_k$ = function (r) {
                if (r.isEmpty_y1axqb_k$())
                    return !1;
                Ur(this), Nr(this, this.size_1 + r.get_size_woubt6_k$() | 0);
                var e = this.size_1, n = jr(this, this.head_1 + e | 0);
                return Or(this, n, r), !0;
            }, h(zr).addAll_h0epyi_k$ = function (r, e) {
                if (nr.checkPositionIndex_w4k0on_k$(r, this.size_1), e.isEmpty_y1axqb_k$())
                    return !1;
                if (r === this.size_1)
                    return this.addAll_h3ej1q_k$(e);
                Ur(this), Nr(this, this.size_1 + e.get_size_woubt6_k$() | 0);
                var n = this.size_1, f = jr(this, this.head_1 + n | 0), l = jr(this, this.head_1 + r | 0), w = e.get_size_woubt6_k$();
                if (r < (this.size_1 + 1 | 0) >> 1) {
                    var D = this.head_1 - w | 0;
                    if (l >= this.head_1)
                        if (D >= 0) {
                            var B = this.elementData_1, er = this.elementData_1, fr = D, Ar = this.head_1;
                            xe(B, er, fr, Ar, l);
                        }
                        else {
                            D = D + this.elementData_1.length | 0;
                            var Cr = l - this.head_1 | 0, gr = this.elementData_1.length - D | 0;
                            if (gr >= Cr) {
                                var re = this.elementData_1, xt = this.elementData_1, La = D, Gt = this.head_1;
                                xe(re, xt, La, Gt, l);
                            }
                            else {
                                var Ta = this.elementData_1, U_ = this.elementData_1, Kt = D, Fa = this.head_1, r_ = this.head_1 + gr | 0;
                                xe(Ta, U_, Kt, Fa, r_);
                                var e_ = this.elementData_1, Pa = this.elementData_1, G_ = this.head_1 + gr | 0;
                                xe(e_, Pa, 0, G_, l);
                            }
                        }
                    else {
                        var gn = this.elementData_1, x_ = this.elementData_1, Ha = D, g_ = this.head_1, Ni = this.elementData_1.length;
                        if (xe(gn, x_, Ha, g_, Ni), w >= l) {
                            var Jn = this.elementData_1, Ci = this.elementData_1, Si = this.elementData_1.length - w | 0;
                            xe(Jn, Ci, Si, 0, l);
                        }
                        else {
                            var K_ = this.elementData_1, Vn = this.elementData_1, wn = this.elementData_1.length - w | 0;
                            xe(K_, Vn, wn, 0, w);
                            var Ri = this.elementData_1, vv = this.elementData_1;
                            xe(Ri, vv, 0, w, l);
                        }
                    }
                    this.head_1 = D, Or(this, Xr(this, l - w | 0), e);
                }
                else {
                    var w_ = l + w | 0;
                    if (l < f)
                        if ((f + w | 0) <= this.elementData_1.length) {
                            var B_ = this.elementData_1, pn = this.elementData_1;
                            xe(B_, pn, w_, l, f);
                        }
                        else if (w_ >= this.elementData_1.length) {
                            var p_ = this.elementData_1, ri = this.elementData_1, Di = w_ - this.elementData_1.length | 0;
                            xe(p_, ri, Di, l, f);
                        }
                        else {
                            var Oi = (f + w | 0) - this.elementData_1.length | 0, Li = this.elementData_1, sv = this.elementData_1, Ua = f - Oi | 0;
                            xe(Li, sv, 0, Ua, f);
                            var Ti = this.elementData_1, ei = this.elementData_1, _1 = f - Oi | 0;
                            xe(Ti, ei, w_, l, _1);
                        }
                    else {
                        var n1 = this.elementData_1, uv = this.elementData_1;
                        if (xe(n1, uv, w, 0, f), w_ >= this.elementData_1.length) {
                            var ti = this.elementData_1, ai = this.elementData_1, _i = w_ - this.elementData_1.length | 0, ni = this.elementData_1.length;
                            xe(ti, ai, _i, l, ni);
                        }
                        else {
                            var dn = this.elementData_1, ii = this.elementData_1, fv = this.elementData_1.length - w | 0, hv = this.elementData_1.length;
                            xe(dn, ii, 0, fv, hv);
                            var $v = this.elementData_1, au = this.elementData_1, ls = this.elementData_1.length - w | 0;
                            xe($v, au, w_, l, ls);
                        }
                    }
                    Or(this, l, e);
                }
                return !0;
            }, h(zr).get_c1px32_k$ = function (r) { nr.checkElementIndex_s0yg86_k$(r, this.size_1); var e = jr(this, this.head_1 + r | 0); return this.elementData_1[e]; }, h(zr).set_82063s_k$ = function (r, e) { nr.checkElementIndex_s0yg86_k$(r, this.size_1); var n = jr(this, this.head_1 + r | 0), f = this.elementData_1[n]; return this.elementData_1[n] = e, f; }, h(zr).contains_aljjnj_k$ = function (r) { return this.indexOf_si1fv9_k$(r) !== -1; }, h(zr).indexOf_si1fv9_k$ = function (r) {
                var e = this.size_1, n = jr(this, this.head_1 + e | 0);
                if (this.head_1 < n) {
                    var f = this.head_1;
                    if (f < n)
                        do {
                            var l = f;
                            if (f = f + 1 | 0, de(r, this.elementData_1[l]))
                                return l - this.head_1 | 0;
                        } while (f < n);
                }
                else {
                    var w;
                    if (this.isEmpty_y1axqb_k$() ? w = !1 : w = this.head_1 >= n, w) {
                        var D = this.head_1, B = this.elementData_1.length;
                        if (D < B)
                            do {
                                var er = D;
                                if (D = D + 1 | 0, de(r, this.elementData_1[er]))
                                    return er - this.head_1 | 0;
                            } while (D < B);
                        var fr = 0;
                        if (fr < n)
                            do {
                                var Ar = fr;
                                if (fr = fr + 1 | 0, de(r, this.elementData_1[Ar]))
                                    return (Ar + this.elementData_1.length | 0) - this.head_1 | 0;
                            } while (fr < n);
                    }
                }
                return -1;
            }, h(zr).remove_cedx0m_k$ = function (r) { var e = this.indexOf_si1fv9_k$(r); return e === -1 ? !1 : (this.removeAt_6niowx_k$(e), !0); }, h(zr).removeAt_6niowx_k$ = function (r) {
                if (nr.checkElementIndex_s0yg86_k$(r, this.size_1), r === Gr(this))
                    return this.removeLast_i5wx8a_k$();
                if (r === 0)
                    return this.removeFirst_58pi0k_k$();
                Ur(this);
                var e = jr(this, this.head_1 + r | 0), n = this.elementData_1[e];
                if (r < this.size_1 >> 1) {
                    if (e >= this.head_1) {
                        var f = this.elementData_1, l = this.elementData_1, w = this.head_1 + 1 | 0, D = this.head_1;
                        xe(f, l, w, D, e);
                    }
                    else {
                        var B = this.elementData_1, er = this.elementData_1;
                        xe(B, er, 1, 0, e), this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                        var fr = this.elementData_1, Ar = this.elementData_1, Cr = this.head_1 + 1 | 0, gr = this.head_1, re = this.elementData_1.length - 1 | 0;
                        xe(fr, Ar, Cr, gr, re);
                    }
                    this.elementData_1[this.head_1] = null, this.head_1 = Fr(this, this.head_1);
                }
                else {
                    var xt = Gr(this), La = jr(this, this.head_1 + xt | 0);
                    if (e <= La) {
                        var Gt = this.elementData_1, Ta = this.elementData_1, U_ = e + 1 | 0, Kt = La + 1 | 0;
                        xe(Gt, Ta, e, U_, Kt);
                    }
                    else {
                        var Fa = this.elementData_1, r_ = this.elementData_1, e_ = e + 1 | 0, Pa = this.elementData_1.length;
                        xe(Fa, r_, e, e_, Pa), this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                        var G_ = this.elementData_1, gn = this.elementData_1, x_ = La + 1 | 0;
                        xe(G_, gn, 0, 1, x_);
                    }
                    this.elementData_1[La] = null;
                }
                return this.size_1 = this.size_1 - 1 | 0, n;
            }, h(zr).clear_j9egeb_k$ = function () {
                if (!this.isEmpty_y1axqb_k$()) {
                    Ur(this);
                    var r = this.size_1, e = jr(this, this.head_1 + r | 0);
                    Hr(this, this.head_1, e);
                }
                this.head_1 = 0, this.size_1 = 0;
            }, h(zr).toArray_6cwqme_k$ = function (r) {
                var e = r.length >= this.size_1 ? r : Zs(r, this.size_1), n = Dn(e) ? e : _t(), f = this.size_1, l = jr(this, this.head_1 + f | 0);
                if (this.head_1 < l) {
                    var w = this.elementData_1, D = this.head_1;
                    xe(w, n, 0, D, l);
                }
                else if (!this.isEmpty_y1axqb_k$()) {
                    var B = this.elementData_1, er = this.head_1, fr = this.elementData_1.length;
                    xe(B, n, 0, er, fr);
                    var Ar = this.elementData_1, Cr = this.elementData_1.length - this.head_1 | 0;
                    xe(Ar, n, Cr, 0, l);
                }
                var gr = Qs(this.size_1, n);
                return Dn(gr) ? gr : _t();
            }, h(zr).toArray_jjyjqa_k$ = function () { var r = this.size_1, e = Array(r); return this.toArray_6cwqme_k$(e); }, h(zr).toArray = function () { return this.toArray_jjyjqa_k$(); };
            function zr() { Qr(), this.head_1 = 0, this.size_1 = 0; }
            function ve(r) {
                if (r.isEmpty_y1axqb_k$())
                    return [];
                for (var e = r.get_size_woubt6_k$(), n = Array(e), f = r.iterator_jk1svi_k$(), l = 0; f.hasNext_bitz1p_k$();) {
                    var w = l;
                    l = w + 1 | 0, n[w] = f.next_20eer_k$();
                }
                return n;
            }
            function Zr(r) { return r.length > 0 ? On(r) : ie(); }
            function ie() { return Br(); }
            function Gr(r) { return r.get_size_woubt6_k$() - 1 | 0; }
            function ye(r) { return Sn(0, r.get_size_woubt6_k$() - 1 | 0); }
            function Lr() { we = this, this.serialVersionUID_1 = new Kr(-1478467534, -1720727600); }
            h(Lr).equals = function (r) { var e; return r != null && Rr(r, Et) ? e = r.isEmpty_y1axqb_k$() : e = !1, e; }, h(Lr).hashCode = function () { return 1; }, h(Lr).toString = function () { return "[]"; }, h(Lr).get_size_woubt6_k$ = function () { return 0; }, h(Lr).isEmpty_y1axqb_k$ = function () { return !0; }, h(Lr).contains_a7ux40_k$ = function (r) { return !1; }, h(Lr).contains_aljjnj_k$ = function (r) { return !1; }, h(Lr).get_c1px32_k$ = function (r) { throw u("Empty list doesn't contain element at index " + r + "."); }, h(Lr).indexOf_31ms1i_k$ = function (r) { return -1; }, h(Lr).indexOf_si1fv9_k$ = function (r) { return -1; }, h(Lr).iterator_jk1svi_k$ = function () { return be; }, h(Lr).listIterator_70e65o_k$ = function (r) {
                if (r !== 0)
                    throw u("Index: " + r);
                return be;
            };
            var we;
            function Br() { return we == null && new Lr, we; }
            function Jr() { }
            h(Jr).hasNext_bitz1p_k$ = function () { return !1; }, h(Jr).hasPrevious_qh0629_k$ = function () { return !1; }, h(Jr).next_20eer_k$ = function () { throw ot(); }, h(Jr).previous_l2dfd5_k$ = function () { throw ot(); };
            var be;
            function le(r) {
                switch (r.get_size_woubt6_k$()) {
                    case 0: return ie();
                    case 1: return en(r.get_c1px32_k$(0));
                    default: return r;
                }
            }
            function oe() { throw x("Count overflow has happened."); }
            function ze() { throw x("Index overflow has happened."); }
            function he(r, e) { this.index_1 = r, this.value_1 = e; }
            h(he).component1_7eebsc_k$ = function () { return this.index_1; }, h(he).component2_7eebsb_k$ = function () { return this.value_1; }, h(he).toString = function () { return "IndexedValue(index=" + this.index_1 + ", value=" + ut(this.value_1) + ")"; }, h(he).hashCode = function () { var r = this.index_1; return r = q(r, 31) + (this.value_1 == null ? 0 : bt(this.value_1)) | 0, r; }, h(he).equals = function (r) { return this === r ? !0 : !(!(r instanceof he) || this.index_1 !== r.index_1 || !de(this.value_1, r.value_1)); };
            function Ae(r) {
                for (var e = an(), n = r.iterator_jk1svi_k$(); n.hasNext_bitz1p_k$();) {
                    var f = n.next_20eer_k$();
                    Le(e, f);
                }
                return e;
            }
            function qe(r) { this.iteratorFactory_1 = r; }
            h(qe).iterator_jk1svi_k$ = function () { return new Ze(this.iteratorFactory_1()); };
            function Ne(r, e) { var n; return Rr(r, me) ? n = r.get_size_woubt6_k$() : n = e, n; }
            function Ze(r) { this.iterator_1 = r, this.index_1 = 0; }
            h(Ze).hasNext_bitz1p_k$ = function () { return this.iterator_1.hasNext_bitz1p_k$(); }, h(Ze).next_20eer_k$ = function () { var r = this.index_1; return this.index_1 = r + 1 | 0, new he(u_(r), this.iterator_1.next_20eer_k$()); };
            function He(r, e) {
                if (Rr(r, Ee))
                    return r.getOrImplicitDefault_figf1n_k$(e);
                var n;
                r: {
                    var f = r.get_wei43m_k$(e);
                    if (f == null && !r.containsKey_aw81wo_k$(e))
                        throw a("Key " + ut(e) + " is missing in the map.");
                    n = f;
                    break r;
                }
                return n;
            }
            function Ee() { }
            function Ue(r, e) { return He(r, e); }
            function Le(r, e) {
                if (Rr(e, me))
                    return r.addAll_h3ej1q_k$(e);
                for (var n = !1, f = e.iterator_jk1svi_k$(); f.hasNext_bitz1p_k$();) {
                    var l = f.next_20eer_k$();
                    r.add_utx5q5_k$(l) && (n = !0);
                }
                return n;
            }
            function Je() { }
            h(Je).next_20eer_k$ = function () { return this.nextInt_ujorgc_k$(); };
            function Te(r) { return new Be(r); }
            function Ve(r, e) { this.this$0__1 = r, this.delegateIterator_1 = r.delegate_1.listIterator_70e65o_k$(Ce(r, e)); }
            h(Ve).hasNext_bitz1p_k$ = function () { return this.delegateIterator_1.hasPrevious_qh0629_k$(); }, h(Ve).hasPrevious_qh0629_k$ = function () { return this.delegateIterator_1.hasNext_bitz1p_k$(); }, h(Ve).next_20eer_k$ = function () { return this.delegateIterator_1.previous_l2dfd5_k$(); }, h(Ve).previous_l2dfd5_k$ = function () { return this.delegateIterator_1.next_20eer_k$(); };
            function Be(r) { V.call(this), this.delegate_1 = r; }
            h(Be).get_size_woubt6_k$ = function () { return this.delegate_1.get_size_woubt6_k$(); }, h(Be).get_c1px32_k$ = function (r) { return this.delegate_1.get_c1px32_k$(et(this, r)); }, h(Be).iterator_jk1svi_k$ = function () { return this.listIterator_70e65o_k$(0); }, h(Be).listIterator_70e65o_k$ = function (r) { return new Ve(this, r); };
            function et(r, e) {
                var n;
                if (0 <= e && e <= Gr(r))
                    n = Gr(r) - e | 0;
                else
                    throw u("Element index " + e + " must be in range [" + Sn(0, Gr(r)).toString() + "].");
                return n;
            }
            function Ce(r, e) {
                var n;
                if (0 <= e && e <= r.get_size_woubt6_k$())
                    n = r.get_size_woubt6_k$() - e | 0;
                else
                    throw u("Position index " + e + " must be in range [" + Sn(0, r.get_size_woubt6_k$()).toString() + "].");
                return n;
            }
            function St() { return Ws(function (r) { return r.iterator_jk1svi_k$(); }, 1, 0, 0, "iterator"); }
            function it(r) {
                for (; r.iterator_1.hasNext_bitz1p_k$();) {
                    var e = r.iterator_1.next_20eer_k$();
                    if (r.this$0__1.predicate_1(e) === r.this$0__1.sendWhen_1)
                        return r.nextItem_1 = e, r.nextState_1 = 1, va;
                }
                r.nextState_1 = 0;
            }
            function We(r) { this.this$0__1 = r, this.iterator_1 = r.sequence_1.iterator_jk1svi_k$(), this.nextState_1 = -1, this.nextItem_1 = null; }
            h(We).next_20eer_k$ = function () {
                if (this.nextState_1 === -1 && it(this), this.nextState_1 === 0)
                    throw ot();
                var r = this.nextItem_1;
                return this.nextItem_1 = null, this.nextState_1 = -1, r;
            }, h(We).hasNext_bitz1p_k$ = function () { return this.nextState_1 === -1 && it(this), this.nextState_1 === 1; };
            function rt(r, e, n) { e = e === H ? !0 : e, this.sequence_1 = r, this.sendWhen_1 = e, this.predicate_1 = n; }
            h(rt).iterator_jk1svi_k$ = function () { return new We(this); };
            function $t(r) {
                var e = r.itemIterator_1;
                if (e != null && e.hasNext_bitz1p_k$())
                    return r.state_1 = 1, !0;
                for (; r.iterator_1.hasNext_bitz1p_k$();) {
                    var n = r.iterator_1.next_20eer_k$(), f = r.this$0__1.iterator_1(r.this$0__1.transformer_1(n));
                    if (f.hasNext_bitz1p_k$())
                        return r.itemIterator_1 = f, r.state_1 = 1, !0;
                }
                return r.state_1 = 2, r.itemIterator_1 = null, !1;
            }
            function vt(r) { this.this$0__1 = r, this.iterator_1 = r.sequence_1.iterator_jk1svi_k$(), this.itemIterator_1 = null, this.state_1 = 0; }
            h(vt).next_20eer_k$ = function () {
                if (this.state_1 === 2 || this.state_1 === 0 && !$t(this))
                    throw ot();
                return this.state_1 = 0, It(this.itemIterator_1).next_20eer_k$();
            }, h(vt).hasNext_bitz1p_k$ = function () { return this.state_1 === 1 ? !0 : this.state_1 === 2 ? !1 : $t(this); };
            function mt(r, e, n) { this.sequence_1 = r, this.transformer_1 = e, this.iterator_1 = n; }
            h(mt).iterator_jk1svi_k$ = function () { return new vt(this); };
            function Pt(r, e) { this.source_1 = r, this.keySelector_1 = e; }
            h(Pt).iterator_jk1svi_k$ = function () { return new Ht(this.source_1.iterator_jk1svi_k$(), this.keySelector_1); };
            function Ht(r, e) { rr.call(this), this.source_1 = r, this.keySelector_1 = e, this.observed_1 = sn(); }
            h(Ht).computeNext_o8do8q_k$ = function () {
                for (; this.source_1.hasNext_bitz1p_k$();) {
                    var r = this.source_1.next_20eer_k$(), e = this.keySelector_1(r);
                    if (this.observed_1.add_utx5q5_k$(e))
                        return this.setNext_vbbbu2_k$(r), va;
                }
                this.done_wskjm6_k$();
            };
            function ba() { return jt(); }
            function fa(r) { return at(r, Wv(r.length)); }
            function Ut(r) {
                switch (r.get_size_woubt6_k$()) {
                    case 0: return ba();
                    case 1: return ev(r.iterator_jk1svi_k$().next_20eer_k$());
                    default: return r;
                }
            }
            function Fe() { dt = this, this.serialVersionUID_1 = new Kr(1993859828, 793161749); }
            h(Fe).equals = function (r) { var e; return r != null && Rr(r, la) ? e = r.isEmpty_y1axqb_k$() : e = !1, e; }, h(Fe).hashCode = function () { return 0; }, h(Fe).toString = function () { return "[]"; }, h(Fe).get_size_woubt6_k$ = function () { return 0; }, h(Fe).isEmpty_y1axqb_k$ = function () { return !0; }, h(Fe).contains_a7ux40_k$ = function (r) { return !1; }, h(Fe).contains_aljjnj_k$ = function (r) { return !1; }, h(Fe).containsAll_4yme17_k$ = function (r) { return r.isEmpty_y1axqb_k$(); }, h(Fe).containsAll_bwkf3g_k$ = function (r) { return this.containsAll_4yme17_k$(r); }, h(Fe).iterator_jk1svi_k$ = function () { return be; };
            var dt;
            function jt() { return dt == null && new Fe, dt; }
            function Vt(r, e) { return r == null ? e == null ? 0 : -1 : e == null ? 1 : ci(r != null && Vi(r) ? r : _t(), e); }
            function yt() { var r = ha; return Rr(r, pi) ? r : _t(); }
            function Rt() { }
            h(Rt).compare_ftmrut_k$ = function (r, e) { return ci(r, e); }, h(Rt).compare = function (r, e) { var n = r != null && Vi(r) ? r : _t(); return this.compare_ftmrut_k$(n, e != null && Vi(e) ? e : _t()); };
            var ha;
            function Xe(r) { V.call(this), this.entries_1 = r; }
            h(Xe).get_size_woubt6_k$ = function () { return this.entries_1.length; }, h(Xe).get_c1px32_k$ = function (r) { return nr.checkElementIndex_s0yg86_k$(r, this.entries_1.length), this.entries_1[r]; }, h(Xe).contains_qvgeh3_k$ = function (r) {
                if (r === null)
                    return !1;
                var e = y_(this.entries_1, r.ordinal_1);
                return e === r;
            }, h(Xe).contains_aljjnj_k$ = function (r) { return r instanceof ae ? this.contains_qvgeh3_k$(r instanceof ae ? r : _t()) : !1; }, h(Xe).indexOf_cbd19f_k$ = function (r) {
                if (r === null)
                    return -1;
                var e = r.ordinal_1, n = y_(this.entries_1, e);
                return n === r ? e : -1;
            }, h(Xe).indexOf_si1fv9_k$ = function (r) { return r instanceof ae ? this.indexOf_cbd19f_k$(r instanceof ae ? r : _t()) : -1; };
            function za(r) { return new Xe(r); }
            function H_(r, e, n) {
                var f;
                if (n > 0)
                    f = r >= e ? e : e - Dt(e, r, n) | 0;
                else if (n < 0)
                    f = r <= e ? e : e + Dt(r, e, -n | 0) | 0;
                else
                    throw ht("Step is zero.");
                return f;
            }
            function Dt(r, e, n) { return Ja(Ja(r, n) - Ja(e, n) | 0, n); }
            function Ja(r, e) { var n = r % e | 0; return n >= 0 ? n : n + e | 0; }
            function c_() { Ge = this, this.EMPTY_1 = new Se(1, 0); }
            var Ge;
            function Mt() { return Ge == null && new c_, Ge; }
            function Se(r, e) { Mt(), At.call(this, r, e, 1); }
            h(Se).get_start_iypx6h_k$ = function () { return this.first_1; }, h(Se).get_endInclusive_r07xpi_k$ = function () { return this.last_1; }, h(Se).isEmpty_y1axqb_k$ = function () { return this.first_1 > this.last_1; }, h(Se).equals = function (r) { var e; return r instanceof Se ? e = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this.first_1 === r.first_1 && this.last_1 === r.last_1 : e = !1, e; }, h(Se).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : q(31, this.first_1) + this.last_1 | 0; }, h(Se).toString = function () { return "" + this.first_1 + ".." + this.last_1; };
            function $a(r, e, n) { Je.call(this), this.step_1 = n, this.finalElement_1 = e, this.hasNext_1 = this.step_1 > 0 ? r <= e : r >= e, this.next_1 = this.hasNext_1 ? r : this.finalElement_1; }
            h($a).hasNext_bitz1p_k$ = function () { return this.hasNext_1; }, h($a).nextInt_ujorgc_k$ = function () {
                var r = this.next_1;
                if (r === this.finalElement_1) {
                    if (!this.hasNext_1)
                        throw ot();
                    this.hasNext_1 = !1;
                }
                else
                    this.next_1 = this.next_1 + this.step_1 | 0;
                return r;
            };
            function Da() { }
            h(Da).fromClosedRange_y6bqsv_k$ = function (r, e, n) { return new At(r, e, n); };
            var Va;
            function At(r, e, n) {
                if (n === 0)
                    throw ht("Step must be non-zero.");
                if (n === -2147483648)
                    throw ht("Step must be greater than Int.MIN_VALUE to avoid overflow on negation.");
                this.first_1 = r, this.last_1 = H_(r, e, n), this.step_1 = n;
            }
            h(At).iterator_jk1svi_k$ = function () { return new $a(this.first_1, this.last_1, this.step_1); }, h(At).isEmpty_y1axqb_k$ = function () { return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1; }, h(At).equals = function (r) { var e; return r instanceof At ? e = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this.first_1 === r.first_1 && this.last_1 === r.last_1 && this.step_1 === r.step_1 : e = !1, e; }, h(At).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : q(31, q(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0; }, h(At).toString = function () { return this.step_1 > 0 ? "" + this.first_1 + ".." + this.last_1 + " step " + this.step_1 : "" + this.first_1 + " downTo " + this.last_1 + " step " + (-this.step_1 | 0); };
            function ma() { }
            function ct() { }
            function xn(r, e) { return new ra(r, e); }
            function Qn(r, e) {
                if (!r)
                    throw ht("Step must be positive, was: " + Tt(e) + ".");
            }
            function ra(r, e) { this._start_1 = r, this._endInclusive_1 = e; }
            h(ra).get_start_iypx6h_k$ = function () { return this._start_1; }, h(ra).get_endInclusive_r07xpi_k$ = function () { return this._endInclusive_1; }, h(ra).lessThanOrEquals_wu9zzw_k$ = function (r, e) { return r <= e; }, h(ra).lessThanOrEquals_r7k2jg_k$ = function (r, e) { var n = typeof r == "number" ? r : _t(); return this.lessThanOrEquals_wu9zzw_k$(n, typeof e == "number" ? e : _t()); }, h(ra).isEmpty_y1axqb_k$ = function () { return !(this._start_1 <= this._endInclusive_1); }, h(ra).equals = function (r) { var e; return r instanceof ra ? e = this.isEmpty_y1axqb_k$() && r.isEmpty_y1axqb_k$() || this._start_1 === r._start_1 && this._endInclusive_1 === r._endInclusive_1 : e = !1, e; }, h(ra).hashCode = function () { return this.isEmpty_y1axqb_k$() ? -1 : q(31, Wi(this._start_1)) + Wi(this._endInclusive_1) | 0; }, h(ra).toString = function () { return "" + this._start_1 + ".." + this._endInclusive_1; };
            function Oa(r, e, n) { n != null ? r.append_jgojdo_k$(n(e)) : e == null || T1(e) ? r.append_jgojdo_k$(e) : e instanceof wv ? r.append_58al37_k$(e.value_1) : r.append_jgojdo_k$(Tt(e)); }
            function ea(r, e) { this.first_1 = r, this.second_1 = e; }
            h(ea).toString = function () { return "(" + ut(this.first_1) + ", " + ut(this.second_1) + ")"; }, h(ea).component1_7eebsc_k$ = function () { return this.first_1; }, h(ea).component2_7eebsb_k$ = function () { return this.second_1; }, h(ea).hashCode = function () { var r = this.first_1 == null ? 0 : bt(this.first_1); return r = q(r, 31) + (this.second_1 == null ? 0 : bt(this.second_1)) | 0, r; }, h(ea).equals = function (r) { return this === r ? !0 : !(!(r instanceof ea) || !de(this.first_1, r.first_1) || !de(this.second_1, r.second_1)); };
            function Zn(r, e) { return new ea(r, e); }
            function ja(r, e, n) { this.first_1 = r, this.second_1 = e, this.third_1 = n; }
            return h(ja).toString = function () { return "(" + ut(this.first_1) + ", " + ut(this.second_1) + ", " + ut(this.third_1) + ")"; }, h(ja).component1_7eebsc_k$ = function () { return this.first_1; }, h(ja).component2_7eebsb_k$ = function () { return this.second_1; }, h(ja).component3_7eebsa_k$ = function () { return this.third_1; }, h(ja).hashCode = function () { var r = this.first_1 == null ? 0 : bt(this.first_1); return r = q(r, 31) + (this.second_1 == null ? 0 : bt(this.second_1)) | 0, r = q(r, 31) + (this.third_1 == null ? 0 : bt(this.third_1)) | 0, r; }, h(ja).equals = function (r) { return this === r ? !0 : !(!(r instanceof ja) || !de(this.first_1, r.first_1) || !de(this.second_1, r.second_1) || !de(this.third_1, r.third_1)); }, h(Oe).containsAllEntries_m9iqdx_k$ = T, va = new rv, av = null, mi = new es, nr = new sr, Er = new Mr, be = new Jr, ha = new Rt, Va = new Da, N.$_$ = N.$_$ || {}, N.$_$.a = H, N.$_$.b = va, N.$_$.c = Tr, N.$_$.d = ft, N.$_$.e = an, N.$_$.f = nv, N.$_$.g = sn, N.$_$.h = as, N.$_$.i = e1, N.$_$.j = Mi, N.$_$.k = ht, N.$_$.l = ot, N.$_$.m = me, N.$_$.n = qa, N.$_$.o = Le, N.$_$.p = xe, N.$_$.q = Te, N.$_$.r = $1, N.$_$.s = ds, N.$_$.t = ee, N.$_$.u = W1, N.$_$.v = u_, N.$_$.w = Ne, N.$_$.x = Dv, N.$_$.y = z_, N.$_$.z = Y_, N.$_$.a1 = U1, N.$_$.b1 = ie, N.$_$.c1 = zs, N.$_$.d1 = ps, N.$_$.e1 = Ae, N.$_$.f1 = Ue, N.$_$.g1 = W_, N.$_$.h1 = cr, N.$_$.i1 = ye, N.$_$.j1 = _a, N.$_$.k1 = Sr, N.$_$.l1 = t_, N.$_$.m1 = Gr, N.$_$.n1 = f1, N.$_$.o1 = d_, N.$_$.p1 = en, N.$_$.q1 = Zr, N.$_$.r1 = tn, N.$_$.s1 = si, N.$_$.t1 = wr, N.$_$.u1 = tt, N.$_$.v1 = ms, N.$_$.w1 = Hi, N.$_$.x1 = De, N.$_$.y1 = gt, N.$_$.z1 = Ye, N.$_$.a2 = Q, N.$_$.b2 = Ie, N.$_$.c2 = Ma, N.$_$.d2 = Wt, N.$_$.e2 = wt, N.$_$.f2 = Pe, N.$_$.g2 = ka, N.$_$.h2 = h1, N.$_$.i2 = b_, N.$_$.j2 = Wr, N.$_$.k2 = Xt, N.$_$.l2 = Vt, N.$_$.m2 = za, N.$_$.n2 = J_, N.$_$.o2 = zv, N.$_$.p2 = I1, N.$_$.q2 = mv, N.$_$.r2 = li, N.$_$.s2 = Mn, N.$_$.t2 = Yt, N.$_$.u2 = i_, N.$_$.v2 = Ia, N.$_$.w2 = bv, N.$_$.x2 = Ss, N.$_$.y2 = Qi, N.$_$.z2 = An, N.$_$.a3 = q_, N.$_$.b3 = j_, N.$_$.c3 = Is, N.$_$.d3 = $i, N.$_$.e3 = ci, N.$_$.f3 = de, N.$_$.g3 = Wi, N.$_$.h3 = bt, N.$_$.i3 = ur, N.$_$.j3 = Na, N.$_$.k3 = I_, N.$_$.l3 = Rr, N.$_$.m3 = Ki, N.$_$.n3 = Sn, N.$_$.o3 = O1, N.$_$.p3 = h, N.$_$.q3 = Ks, N.$_$.r3 = Tt, N.$_$.s3 = P, N.$_$.t3 = Ka, N.$_$.u3 = fi, N.$_$.v3 = hi, N.$_$.w3 = As, N.$_$.x3 = x1, N.$_$.y3 = xv, N.$_$.z3 = o1, N.$_$.a4 = Lt, N.$_$.b4 = cv, N.$_$.c4 = xn, N.$_$.d4 = c1, N.$_$.e4 = Ms, N.$_$.f4 = ui, N.$_$.g4 = qs, N.$_$.h4 = Ba, N.$_$.i4 = Ui, N.$_$.j4 = pi, N.$_$.k4 = ae, N.$_$.l4 = Kr, N.$_$.m4 = _t, N.$_$.n4 = ja, N.$_$.o4 = Ys, N.$_$.p4 = Xs, N.$_$.q4 = R1, N.$_$.r4 = Zn, N;
        }), (function (N) {
            {
                if (typeof ta["kotlin-kotlin-stdlib"] > "u")
                    throw new Error("Error loading module 'umamo-reference'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'umamo-reference'.");
                ta["umamo-reference"] = N(typeof ta["umamo-reference"] > "u" ? {} : ta["umamo-reference"], ta["kotlin-kotlin-stdlib"]);
            }
        })(function (N, q) {
            var M = Math.imul, se = Math.hypot, T = q.$_$.p3, kt = q.$_$.k3, aa = q.$_$.g2, qt = q.$_$.b, ka = q.$_$.z1, Sr = q.$_$.i3, _a = q.$_$.q3, Re = q.$_$.r3, W_ = q.$_$.k, Ma = q.$_$.k1, d_ = q.$_$.j1, cr = q.$_$.a, ps = q.$_$.l1, gt = q.$_$.l4, tt = q.$_$.v2, ds = q.$_$.x2, ov = q.$_$.s2, y_ = q.$_$.t2, X_ = q.$_$.m3, at = q.$_$.b1, st = q.$_$.h3, ce = q.$_$.f3, Bt = q.$_$.z3, u1 = q.$_$.k2, hr = q.$_$.w, ys = q.$_$.r1, t_ = q.$_$.u3, bs = q.$_$.h, Wt = q.$_$.r4, wr = q.$_$.e, Q = q.$_$.d, Ye = q.$_$.i1, Hi = q.$_$.e3, b_ = q.$_$.v, f1 = q.$_$.a4, si = q.$_$.q4, z_ = q.$_$.p1, Xt = q.$_$.s1, zs = q.$_$.i2, ee = q.$_$.m, Wr = q.$_$.l3, Ie = q.$_$.o, h1 = q.$_$.w1, wt = q.$_$.q1, Y_ = q.$_$.c1, $1 = q.$_$.t, Pe = q.$_$.l, De = q.$_$.t3, k1 = q.$_$.y, ms = q.$_$.j2, Ga = q.$_$.m1, l1 = q.$_$.f4, js = q.$_$.e4, te = q.$_$.o3, ui = q.$_$.n1, Ms = q.$_$.d4, fi = q.$_$.b2, o1 = q.$_$.g1, cv = q.$_$.h2, Lt = q.$_$.y3, Ka = q.$_$.e2, xv = q.$_$.a1, c1 = q.$_$.c2, x1 = q.$_$.a2, hi = q.$_$.g, As = q.$_$.m4, qs = q.$_$.n, Ba = q.$_$.f, Ui = q.$_$.j, a_ = q.$_$.e1, yn = q.$_$.z, g1 = q.$_$.x1, bn = q.$_$.d3, gv = q.$_$.o1, wv = q.$_$.i, Et = q.$_$.r, me = q.$_$.i4, Aa = q.$_$.h4, qa = q.$_$.g4, la = q.$_$.q, Es = q.$_$.f2, ae = q.$_$.u2, ut = q.$_$.w2, m_ = q.$_$.o2, Q_ = q.$_$.p2, na = q.$_$.g3, Kr = q.$_$.p4, Gi = q.$_$.b4, j_ = q.$_$.a3, $i = q.$_$.b3, ki = q.$_$.j4, Ki = q.$_$.l2, Is = q.$_$.q2, M_ = q.$_$.r2, zn = q.$_$.x3, mn = q.$_$.c4, w1 = q.$_$.w3, Bi = q.$_$.m2, Z_ = q.$_$.k4, A_ = q.$_$.j3, p1 = q.$_$.n3, d1 = q.$_$.p, pv = q.$_$.v1, Wi = q.$_$.t1, Xi = q.$_$.c3, jn = q.$_$.d1, __ = q.$_$.y1, y1 = q.$_$.h1, Yi = q.$_$.o4, b1 = q.$_$.y2, dv = q.$_$.c, z1 = q.$_$.s3, m1 = q.$_$.d2, j1 = q.$_$.u, Ea = q.$_$.f1, yv = q.$_$.s, M1 = q.$_$.n4, A1 = q.$_$.u1, li = q.$_$.v3, Mn = q.$_$.x, q_ = q.$_$.z2, n_ = q.$_$.n2;
            kt(Yt, "Math"), Sr(i_, "ReferenceSortedSet"), Sr(v_, "Candidates"), Sr(Ia, "Poisson"), Sr(lt, "Structured"), Sr(Wa, "Result"), Sr(qn, "Cubic"), Sr(ia, "Domain"), Sr(Qi, "SolidAlphaMask"), Sr(s_, "BandedMesh"), Sr(xi, "EdgeIndex"), Sr(In, "FillCandidate"), Sr(h, "sam$kotlin_Comparator$0", cr, cr, [ki, $i]), Sr(E_, "sam$kotlin_Comparator$0", cr, cr, [ki, $i]), Sr(It), Sr(rn), Sr(pt), kt(Rn, "AdaptiveMeshGenerator"), Sr(Rr, "Result"), kt(Rv, "AlphaEdgePreprocessor"), Sr(T1, "ReducedAlpha"), kt(On, "MeshResolution"), kt(Ln, "MeshWrap"), Sr(Tn, "MeshFillAlgorithm", cr, Z_), Sr(tv, "MeshEdgeMode", cr, Z_), A_(xe), Sr(tn, "PoissonFillParameters", tn), A_(B1), Sr(Ca, "LatticeFillParameters", Ca), A_(W1), Sr(u_, "PavingFillParameters", u_), kt(Qt, "MeshFillRanges"), A_(sa), Sr(Ft, "MeshFillParameters", Ft), kt(ft, "EdgeBandBuilder"), Sr(ne, "Point"), Sr(Me, "Triangle"), Sr(h_, "Edge"), Sr(Xa, "LocalMesh"), A_(Hv), Sr(nn, "SegmentGrid"), Sr(l_, "SegmentIndex"), Sr(Hn, "Kind", cr, Z_), Sr(D_, "Region"), Sr(Un, "Layout"), Sr(Jv, "Options"), Sr(Gn, "SizingField"), Sr(Za, "LatticeTriangle"), Sr(O_, "RightTriangle"), Sr(L_, "LatticeEdge"), Sr(T_, "EquilateralTriangle"), Sr(Ra, "RowStep"), kt(Ii, "StructuredMeshFill"), Sr(ss, "AlphaAnalysis"), Sr(ht, "AlphaContour"), Sr(ua, "AlphaMask"), A_(us), Sr(ya, "ContourPointBuffer", ya), A_($s), Sr(on, "IntStack", on), Sr(Yn, "LayerBounds");
            function Yt() { this.PI_1 = 3.141592653589793; }
            T(Yt).toRadians_sjqwz3_k$ = function (t) { return t * .017453292519943295; };
            var q1;
            function i_(t) { this.entries_1 = aa(t); }
            T(i_).plusAssign_b6hx6c_k$ = function (t) { this.entries_1.add_utx5q5_k$(t); }, T(i_).toList_edfyo7_k$ = function () { return ka(this.entries_1); };
            function oa(t) { return new i_(t.slice()); }
            function An(t, a, _, i, v, s) {
                for (var u = pe, $ = 0, k = _.length, o = new Int8Array(k); $ < k;) {
                    var p = $;
                    o[p] = _a(_[p]), $ = $ + 1 | 0;
                }
                var x = u.generate$default_jgojso_k$(t, a, o, 1, i, i, 0, Zs().get_c1px32_k$(v), i / 3, Ys().get_c1px32_k$(s)), g;
                r: if (x == null) {
                    var c = "Required value was null.";
                    throw W_(Re(c));
                }
                else {
                    g = x;
                    break r;
                }
                var y = g, b = Ma(y.positions_1, ","), m = d_(y.indices_1, ",");
                return '{"positions":[' + b + '],"indices":[' + m + '],"boundaryLoops":[' + ps(y.boundaryLoops_1, ",", cr, cr, cr, cr, Ns) + "]}";
            }
            function Ns(t) { return "[" + d_(t, ",") + "]"; }
            function v_(t, a, _) { this.points_1 = t, this.spacing_1 = a, this.unit_1 = _; }
            function Ia(t, a, _) { this.parameters_1 = t, this.spacing_1 = a, this.unit_1 = _; }
            function lt(t, a, _, i) { this.kind_1 = t, this.options_1 = a, this.spacing_1 = _, this.unit_1 = i; }
            function oi(t, a) {
                for (var _ = 16; _ < M(a, 2);)
                    _ = _ << 1;
                return _;
            }
            function J_(t, a, _, i) {
                for (var v = tt(a, new gt(2135587861, -1640531527)), s = ov(ds(v, 32)) & (_.length - 1 | 0); i[s] >= 0 && !y_(_[s], a);)
                    s = (s + 1 | 0) & (_.length - 1 | 0);
                return s;
            }
            function E1(t) {
                var a = t.keys_1, _ = t.ids_1;
                t.keys_1 = X_(M(a.length, 2));
                for (var i = t, v = 0, s = t.keys_1.length, u = new Int32Array(s); v < s;)
                    u[v] = -1, v = v + 1 | 0;
                i.ids_1 = u;
                var $ = 0, k = a.length - 1 | 0;
                if ($ <= k)
                    do {
                        var o = $;
                        if ($ = $ + 1 | 0, _[o] >= 0) {
                            var p = J_(t, a[o], t.keys_1, t.ids_1);
                            t.keys_1[p] = a[o], t.ids_1[p] = _[o];
                        }
                    } while ($ <= k);
            }
            function Wa(t, a, _, i, v, s) { i = i === cr ? at() : i, v = v === cr ? at() : v, s = s === cr ? at() : s, this.positions_1 = t, this.indices_1 = a, this.boundaryLoops_1 = _, this.middleLoops_1 = i, this.innerLoops_1 = v, this.spinePaths_1 = s; }
            T(Wa).copy_pjdeho_k$ = function (t, a, _, i, v, s) { return new Wa(t, a, _, i, v, s); }, T(Wa).copy$default_321fji_k$ = function (t, a, _, i, v, s, u) { return t = t === cr ? this.positions_1 : t, a = a === cr ? this.indices_1 : a, _ = _ === cr ? this.boundaryLoops_1 : _, i = i === cr ? this.middleLoops_1 : i, v = v === cr ? this.innerLoops_1 : v, s = s === cr ? this.spinePaths_1 : s, u === cr ? this.copy_pjdeho_k$(t, a, _, i, v, s) : u.copy_pjdeho_k$.call(this, t, a, _, i, v, s); }, T(Wa).toString = function () { return "Result(positions=" + Re(this.positions_1) + ", indices=" + Re(this.indices_1) + ", boundaryLoops=" + Re(this.boundaryLoops_1) + ", middleLoops=" + Re(this.middleLoops_1) + ", innerLoops=" + Re(this.innerLoops_1) + ", spinePaths=" + Re(this.spinePaths_1) + ")"; }, T(Wa).hashCode = function () { var t = st(this.positions_1); return t = M(t, 31) + st(this.indices_1) | 0, t = M(t, 31) + st(this.boundaryLoops_1) | 0, t = M(t, 31) + st(this.middleLoops_1) | 0, t = M(t, 31) + st(this.innerLoops_1) | 0, t = M(t, 31) + st(this.spinePaths_1) | 0, t; }, T(Wa).equals = function (t) { return this === t ? !0 : !(!(t instanceof Wa) || !ce(this.positions_1, t.positions_1) || !ce(this.indices_1, t.indices_1) || !ce(this.boundaryLoops_1, t.boundaryLoops_1) || !ce(this.middleLoops_1, t.middleLoops_1) || !ce(this.innerLoops_1, t.innerLoops_1) || !ce(this.spinePaths_1, t.spinePaths_1)); };
            function qn(t, a, _, i) { this.p0__1 = t, this.c1__1 = a, this.c2__1 = _, this.p1__1 = i; }
            T(qn).toString = function () { return "Cubic(p0=" + this.p0__1.toString() + ", c1=" + this.c1__1.toString() + ", c2=" + this.c2__1.toString() + ", p1=" + this.p1__1.toString() + ")"; }, T(qn).hashCode = function () { var t = this.p0__1.hashCode(); return t = M(t, 31) + this.c1__1.hashCode() | 0, t = M(t, 31) + this.c2__1.hashCode() | 0, t = M(t, 31) + this.p1__1.hashCode() | 0, t; }, T(qn).equals = function (t) { return this === t ? !0 : !(!(t instanceof qn) || !this.p0__1.equals(t.p0__1) || !this.c1__1.equals(t.c1__1) || !this.c2__1.equals(t.c2__1) || !this.p1__1.equals(t.p1__1)); };
            function ia(t, a, _) { this.raw_1 = t, this.guides_1 = a, this.interleaved_1 = _; }
            T(ia).toString = function () { return "Domain(raw=" + Re(this.raw_1) + ", guides=" + Re(this.guides_1) + ", interleaved=" + Re(this.interleaved_1) + ")"; }, T(ia).hashCode = function () { var t = st(this.raw_1); return t = M(t, 31) + st(this.guides_1) | 0, t = M(t, 31) + st(this.interleaved_1) | 0, t; }, T(ia).equals = function (t) { return this === t ? !0 : !(!(t instanceof ia) || !ce(this.raw_1, t.raw_1) || !ce(this.guides_1, t.guides_1) || !ce(this.interleaved_1, t.interleaved_1)); };
            function Qi(t, a, _) { this.width_1 = t, this.height_1 = a, this.rgba_1 = _; }
            T(Qi).isSolid_2dxgyn_k$ = function (t, a) { return (0 <= t ? t < this.width_1 : !1) && (0 <= a ? a < this.height_1 : !1) && (this.rgba_1[M(M(a, this.width_1) + t | 0, 4) + 3 | 0] & 255) !== 0; };
            function bv(t, a, _, i, v, s, u, $, k, o, p, x, g, c, y) {
                y = y === cr ? 0 : y;
                var b = Bt(v, 1, 255), m = Vi.process_qf7m5l_k$(a, _, i, b), z = m == null ? null : m.rgba_1, d = z ?? new Int8Array(i.length), j = 0, E = M(a, _);
                if (j < E)
                    do {
                        var C = j;
                        j = j + 1 | 0;
                        var A = M(C, 4) + 3 | 0, I = i[A] & 255;
                        if (I < b)
                            d[A] = 0;
                        else {
                            var R = m == null ? null : m.hardThreshold_1;
                            I >= (R ?? b) && (d[A] = -1);
                        }
                    } while (j < E);
                y > 0 && wi().close_kdh6em_k$(a, _, d, y);
                var S = ln(a, _, d, 1, .35), L;
                if (S == null)
                    return null;
                L = S;
                var O = L, F = ln(a, _, d, 1, 1), P = F == null ? null : F.contours_1, U;
                if (P == null)
                    return null;
                U = P;
                for (var G = U, W = u1(O.contours_1, G), Z = t_(ys(hr(W, 10)), 16), K = bs(Z), Y = W.iterator_jk1svi_k$(); Y.hasNext_bitz1p_k$();) {
                    var X = Y.next_20eer_k$(), tr = X.component1_7eebsc_k$(), _r = X.component2_7eebsb_k$(), J = Wt(tr.points_1, _r.points_1);
                    K.put_4fpzoq_k$(J.first_1, J.second_1);
                }
                for (var ir = K, rr = O.contours_1, ar = wr(), mr = rr.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                    var sr = mr.next_20eer_k$();
                    !sr.isHole_1 && sr.points_1.length >= 6 && ar.add_utx5q5_k$(sr);
                }
                var nr = ar;
                if (nr.isEmpty_y1axqb_k$())
                    return null;
                for (var V = Q(hr(nr, 10)), $r = nr.iterator_jk1svi_k$(); $r.hasNext_bitz1p_k$();) {
                    var kr = $r.next_20eer_k$(), qr = ue(pe, kr.points_1);
                    V.add_utx5q5_k$(qr);
                }
                var dr = V, yr = Ye(dr), pr;
                r: {
                    var lr = yr.iterator_jk1svi_k$();
                    if (!lr.hasNext_bitz1p_k$()) {
                        pr = null;
                        break r;
                    }
                    var xr = lr.next_20eer_k$();
                    if (!lr.hasNext_bitz1p_k$()) {
                        pr = xr;
                        break r;
                    }
                    var vr = xr, or = dr.get_c1px32_k$(vr);
                    do {
                        var Mr = lr.next_20eer_k$(), Er = dr.get_c1px32_k$(Mr);
                        Hi(or, Er) < 0 && (xr = Mr, or = Er);
                    } while (lr.hasNext_bitz1p_k$());
                    pr = xr;
                }
                var br = pr, Ir;
                if (br == null)
                    return null;
                Ir = br;
                for (var Tr = Ir, Nr = 6 * c * c, Dr = 24 * c * c, jr = dr.get_c1px32_k$(Tr) * 2e-4, Xr = Math.min(Dr, jr), Fr = Math.max(Nr, Xr), Pr = wr(), Or = 0, Hr = nr.iterator_jk1svi_k$(); Hr.hasNext_bitz1p_k$();) {
                    var Ur = Hr.next_20eer_k$(), Vr = Or;
                    Or = Vr + 1 | 0;
                    var Yr = b_(Vr);
                    (Yr === Tr || dr.get_c1px32_k$(Yr) >= Fr) && Pr.add_utx5q5_k$(Ur);
                }
                var Qr = Pr;
                if (Qr.isEmpty_y1axqb_k$())
                    return null;
                for (var zr = new Qi(a, _, d), ve = a * _ / (1200 * .8660254037844386), Zr = Math.sqrt(ve), ie = 6 * c, Gr = Math.max(ie, s), ye = 6 * c, Lr = Math.max(ye, u), we = Math.max(Lr, Zr), Br = Q(hr(Qr, 10)), Jr = Qr.iterator_jk1svi_k$(); Jr.hasNext_bitz1p_k$();) {
                    var be = Jr.next_20eer_k$(), le = be.points_1;
                    Br.add_utx5q5_k$(le);
                }
                for (var oe = Br, ze = 0, he = oe.get_size_woubt6_k$(), Ae = Array(he); ze < he;)
                    Ae[ze] = wr(), ze = ze + 1 | 0;
                for (var qe = Ae, Ne = O.contours_1, Ze = wr(), He = Ne.iterator_jk1svi_k$(); He.hasNext_bitz1p_k$();) {
                    var Ee = He.next_20eer_k$();
                    Ee.isHole_1 && Ee.points_1.length >= 6 && (c <= 1 || ue(pe, Ee.points_1) >= 2 * c * c) && Ze.add_utx5q5_k$(Ee);
                }
                var Ue = Ze.iterator_jk1svi_k$();
                r: for (; Ue.hasNext_bitz1p_k$();) {
                    var Le = Ue.next_20eer_k$(), Je = new ne(Le.points_1[0], Le.points_1[1]), Te = Ye(oe), Ve = wr(), Be = Te.first_1, et = Te.last_1;
                    if (Be <= et)
                        do {
                            var Ce = Be;
                            Be = Be + 1 | 0;
                            var St = Ce;
                            vn(Je, mv(pe, oe.get_c1px32_k$(St))) && Ve.add_utx5q5_k$(Ce);
                        } while (Ce !== et);
                    var it;
                    e: {
                        var We = Ve.iterator_jk1svi_k$();
                        if (!We.hasNext_bitz1p_k$()) {
                            it = null;
                            break e;
                        }
                        var rt = We.next_20eer_k$();
                        if (!We.hasNext_bitz1p_k$()) {
                            it = rt;
                            break e;
                        }
                        var $t = rt, vt = ue(pe, oe.get_c1px32_k$($t));
                        do {
                            var mt = We.next_20eer_k$(), Pt = ue(pe, oe.get_c1px32_k$(mt));
                            Hi(vt, Pt) > 0 && (rt = mt, vt = Pt);
                        } while (We.hasNext_bitz1p_k$());
                        it = rt;
                    }
                    var Ht = it, ba;
                    if (Ht == null)
                        continue r;
                    ba = Ht;
                    var fa = ba, Ut = qe[fa], Fe = Le.points_1;
                    Ut.add_utx5q5_k$(Fe);
                }
                var dt;
                switch (p.ordinal_1) {
                    case 0:
                        dt = new Ia(g.poisson_1, we, c);
                        break;
                    case 2:
                        dt = new v_(Hs(t, zr, we), we, c);
                        break;
                    case 1:
                        dt = new lt(tu(), Sv(g.quadtree_1), we, c);
                        break;
                    case 3:
                        dt = new lt(Ei(), Sv(g.fractal_1), we, c);
                        break;
                    case 4:
                        var jt = g.paving_1;
                        dt = new lt(kn(), new Jv(qv(pe, jt.edgeRatio_1), Ev(pe, jt.gradation_1), cr, f1(jt.maxRows_1, N_().maxRows_1)), we, c);
                        break;
                    default:
                        si();
                        break;
                }
                var Vt = dt, yt = wr(), Rt = wr(), ha = wr(), Xe = wr(), za = wr(), H_ = wr(), Dt = wr(), Ja = Ye(oe), c_ = Q(hr(Ja, 10)), Ge = Ja.first_1, Mt = Ja.last_1;
                if (Ge <= Mt)
                    do {
                        var Se = Ge;
                        Ge = Ge + 1 | 0;
                        for (var $a = Se, Da = Xt(z_(oe.get_c1px32_k$($a)), qe[$a]), Va = Q(hr(Da, 10)), At = 0, ma = Da.iterator_jk1svi_k$(); ma.hasNext_bitz1p_k$();) {
                            var ct = ma.next_20eer_k$(), xn = At;
                            At = xn + 1 | 0;
                            var Qn = b_(xn), ra = av(mv(pe, ct), Qn === 0);
                            Va.add_utx5q5_k$(ra);
                        }
                        for (var Oa = Va, ea = Q(hr(Da, 10)), Zn = 0, ja = Da.iterator_jk1svi_k$(); ja.hasNext_bitz1p_k$();) {
                            var r = ja.next_20eer_k$(), e = Zn;
                            Zn = e + 1 | 0;
                            var n = b_(e), f = Zt, l = pe, w = ir.get_wei43m_k$(r), D = f.orientInterleaved_y4fxqo_k$(Ls(l, w ?? r, Gr, c), n === 0);
                            ea.add_utx5q5_k$(D);
                        }
                        for (var B = ea, er = B, fr = Q(hr(er, 10)), Ar = er.iterator_jk1svi_k$(); Ar.hasNext_bitz1p_k$();) {
                            var Cr = Ar.next_20eer_k$(), gr = Zt.stations_q0n09y_k$(Cr);
                            fr.add_utx5q5_k$(gr);
                        }
                        var re = fr;
                        if (!C_(re)) {
                            re = Oa;
                            for (var xt = Q(hr(Oa, 10)), La = Oa.iterator_jk1svi_k$(); La.hasNext_bitz1p_k$();) {
                                var Gt = La.next_20eer_k$(), Ta = Zt.interleave_sjs30i_k$(Gt);
                                xt.add_utx5q5_k$(Ta);
                            }
                            B = xt;
                        }
                        var U_ = new ia(Oa, re, B);
                        c_.add_utx5q5_k$(U_);
                    } while (Se !== Mt);
                for (var Kt = c_, Fa = Q(hr(Kt, 10)), r_ = 0, e_ = Kt.iterator_jk1svi_k$(); e_.hasNext_bitz1p_k$();) {
                    var Pa = e_.next_20eer_k$(), G_ = r_;
                    r_ = G_ + 1 | 0;
                    var gn = b_(G_), x_ = zs(Kt), Ha;
                    r: {
                        var g_;
                        if (Wr(x_, ee) ? g_ = x_.isEmpty_y1axqb_k$() : g_ = !1, g_) {
                            Ha = !1;
                            break r;
                        }
                        for (var Ni = x_.iterator_jk1svi_k$(); Ni.hasNext_bitz1p_k$();) {
                            var Jn = Ni.next_20eer_k$(), Ci = Jn.component1_7eebsc_k$(), Si = Jn.component2_7eebsb_k$(), K_;
                            if (Ci !== gn) {
                                var Vn = Pa.guides_1, wn;
                                e: {
                                    var Ri;
                                    if (Wr(Vn, ee) ? Ri = Vn.isEmpty_y1axqb_k$() : Ri = !1, Ri) {
                                        wn = !1;
                                        break e;
                                    }
                                    for (var vv = Vn.iterator_jk1svi_k$(); vv.hasNext_bitz1p_k$();) {
                                        var w_ = vv.next_20eer_k$(), B_ = Xt(Si.raw_1, Si.guides_1), pn;
                                        t: {
                                            var p_;
                                            if (Wr(B_, ee) ? p_ = B_.isEmpty_y1axqb_k$() : p_ = !1, p_) {
                                                pn = !1;
                                                break t;
                                            }
                                            for (var ri = B_.iterator_jk1svi_k$(); ri.hasNext_bitz1p_k$();) {
                                                var Di = ri.next_20eer_k$();
                                                if (_v(w_, Di)) {
                                                    pn = !0;
                                                    break t;
                                                }
                                            }
                                            pn = !1;
                                        }
                                        if (pn) {
                                            wn = !0;
                                            break e;
                                        }
                                    }
                                    wn = !1;
                                }
                                K_ = wn;
                            }
                            else
                                K_ = !1;
                            if (K_) {
                                Ha = !0;
                                break r;
                            }
                        }
                        Ha = !1;
                    }
                    var Oi = Ha, Li;
                    if (Oi) {
                        for (var sv = Pa.raw_1, Ua = Q(hr(sv, 10)), Ti = sv.iterator_jk1svi_k$(); Ti.hasNext_bitz1p_k$();) {
                            var ei = Ti.next_20eer_k$(), _1 = Zt.interleave_sjs30i_k$(ei);
                            Ua.add_utx5q5_k$(_1);
                        }
                        Li = new ia(Pa.raw_1, Pa.raw_1, Ua);
                    }
                    else
                        Li = Pa;
                    var n1 = Li;
                    Fa.add_utx5q5_k$(n1);
                }
                for (var uv = Fa, ti = uv.iterator_jk1svi_k$(), ai = 0; ti.hasNext_bitz1p_k$();) {
                    var _i = ai;
                    ai = ai + 1 | 0;
                    for (var ni = ti.next_20eer_k$(), dn = ni.raw_1, ii = ni.guides_1, fv = wr(), hv = 0, $v = uv.iterator_jk1svi_k$(); $v.hasNext_bitz1p_k$();) {
                        var au = $v.next_20eer_k$(), ls = hv;
                        hv = ls + 1 | 0, b_(ls) !== _i && fv.add_utx5q5_k$(au);
                    }
                    for (var Fi = fv, lu = wr(), ou = Fi.iterator_jk1svi_k$(); ou.hasNext_bitz1p_k$();) {
                        var cu = ou.next_20eer_k$(), Fu = Xt(cu.raw_1, cu.guides_1);
                        Ie(lu, Fu);
                    }
                    var i1 = lu, Ot = null;
                    if (dn.get_size_woubt6_k$() === 1) {
                        var xu = new Float64Array([1, .5, .25, 0]), os = 0, Pu = xu.length;
                        r: for (; os < Pu;) {
                            var _u = xu[os];
                            os = os + 1 | 0;
                            var gu = _u < .5 ? .25 : 1, nu = I1(t, h1(dn), i1, Gr, _u, gu, x, c);
                            if (nu != null && V_(Fi, Dt, nu)) {
                                Ot = nu;
                                break r;
                            }
                            if (x) {
                                var iu = I1(t, h1(dn), i1, Gr, _u, gu, !1, c);
                                if (iu != null && V_(Fi, Dt, iu)) {
                                    Ot = iu;
                                    break r;
                                }
                            }
                        }
                    }
                    if (Ot == null && !k.equals(yi())) {
                        var wu = new Float64Array([1, .6, .35]), cs = 0, Hu = wu.length;
                        r: for (; cs < Hu;) {
                            var Uu = wu[cs];
                            cs = cs + 1 | 0;
                            var vu = Rs(t, ni, Vt, o * Uu, k, i1);
                            if (vu != null && V_(Fi, Dt, vu)) {
                                Ot = vu;
                                break r;
                            }
                        }
                    }
                    var pu = new Float64Array([1, .5, .25, .125, .0625]), xs = 0, Gu = pu.length;
                    r: for (; xs < Gu;) {
                        var du = pu[xs];
                        if (xs = xs + 1 | 0, Ot != null)
                            break r;
                        var su = N1(t, ii, Vt, du, i1, $, x);
                        if (su != null && V_(Fi, Dt, su))
                            Ot = su;
                        else if (x) {
                            var uu = N1(t, ii, Vt, du, i1, $, !1);
                            uu != null && V_(Fi, Dt, uu) && (Ot = uu);
                        }
                    }
                    if (Ot == null) {
                        var yu = wt([ii, dn]).iterator_jk1svi_k$();
                        r: for (; yu.hasNext_bitz1p_k$();) {
                            for (var fu = yu.next_20eer_k$(), hu = { _v: 0 }, bu = Q(hr(fu, 10)), zu = fu.iterator_jk1svi_k$(); zu.hasNext_bitz1p_k$();) {
                                for (var mu = zu.next_20eer_k$(), gs = 0, ju = mu.get_size_woubt6_k$(), Mu = new Int32Array(ju); gs < ju;) {
                                    var Au = gs;
                                    Mu[Au] = hu._v + Au | 0, gs = gs + 1 | 0;
                                }
                                hu._v = hu._v + mu.get_size_woubt6_k$() | 0, bu.add_utx5q5_k$(Mu);
                            }
                            var Ku = bu, qu = (x ? wt([!0, !1]) : z_(!1)).iterator_jk1svi_k$();
                            e: for (; qu.hasNext_bitz1p_k$();) {
                                var Bu = qu.next_20eer_k$(), Eu = Zi(t, fu, Vt, Bu), Iu;
                                if (Eu == null)
                                    continue e;
                                Iu = Eu;
                                var Wu = Iu, Nu = new s_(Wu, Ku, at(), at());
                                if (V_(Fi, Dt, Nu, !0)) {
                                    Ot = Nu;
                                    break e;
                                }
                            }
                            if (Ot != null)
                                break r;
                        }
                    }
                    if (Ot == null)
                        return null;
                    var Xu = Ot;
                    Dt.add_utx5q5_k$(Xu);
                    var Pi = yt.get_size_woubt6_k$(), Yu = Ot.mesh_1.points_1;
                    Ie(yt, Yu);
                    for (var Cu = Ot.mesh_1.triangles_1, Su = Q(hr(Cu, 10)), Ru = Cu.iterator_jk1svi_k$(); Ru.hasNext_bitz1p_k$();) {
                        var $u = Ru.next_20eer_k$(), Qu = new Me($u.a_1 + Pi | 0, $u.b_1 + Pi | 0, $u.c_1 + Pi | 0);
                        Su.add_utx5q5_k$(Qu);
                    }
                    Ie(Rt, Su);
                    var Zu = Nn(Pi, Ot.boundaries_1);
                    Ie(ha, Zu);
                    var Ju = Nn(Pi, Ot.middle_1);
                    Ie(Xe, Ju);
                    var Vu = Nn(Pi, Ot.inner_1);
                    Ie(za, Vu);
                    var rf = Nn(Pi, Ot.spines_1);
                    Ie(H_, rf);
                }
                if (Rt.isEmpty_y1axqb_k$() || yt.get_size_woubt6_k$() >= 65535)
                    return null;
                var ku = new Float32Array(M(yt.get_size_woubt6_k$(), 2)), v1 = 0, Du = yt.get_size_woubt6_k$() - 1 | 0;
                if (v1 <= Du)
                    do {
                        var ws = v1;
                        v1 = v1 + 1 | 0, ku[M(ws, 2)] = yt.get_c1px32_k$(ws).x_1, ku[M(ws, 2) + 1 | 0] = yt.get_c1px32_k$(ws).y_1;
                    } while (v1 <= Du);
                var kv = new Int32Array(M(Rt.get_size_woubt6_k$(), 3)), s1 = 0, Ou = Rt.get_size_woubt6_k$() - 1 | 0;
                if (s1 <= Ou)
                    do {
                        var lv = s1;
                        s1 = s1 + 1 | 0;
                        var vi = Rt.get_c1px32_k$(lv);
                        kv[M(lv, 3)] = vi.a_1, je(yt.get_c1px32_k$(vi.a_1), yt.get_c1px32_k$(vi.b_1), yt.get_c1px32_k$(vi.c_1)) < 0 ? (kv[M(lv, 3) + 1 | 0] = vi.b_1, kv[M(lv, 3) + 2 | 0] = vi.c_1) : (kv[M(lv, 3) + 1 | 0] = vi.c_1, kv[M(lv, 3) + 2 | 0] = vi.b_1);
                    } while (s1 <= Ou);
                return new Wa(ku, kv, ha, Xe, za, H_);
            }
            function Cs(t, a, _) {
                for (var i = _, v = 0, s = a.positions_1.length, u = new Float32Array(s); v < s;) {
                    var $ = v;
                    u[$] = a.positions_1[$] * i, v = v + 1 | 0;
                }
                return a.copy$default_321fji_k$(u);
            }
            function s_(t, a, _, i, v) { v = v === cr ? at() : v, this.mesh_1 = t, this.boundaries_1 = a, this.middle_1 = _, this.inner_1 = i, this.spines_1 = v; }
            T(s_).toString = function () { return "BandedMesh(mesh=" + this.mesh_1.toString() + ", boundaries=" + Re(this.boundaries_1) + ", middle=" + Re(this.middle_1) + ", inner=" + Re(this.inner_1) + ", spines=" + Re(this.spines_1) + ")"; }, T(s_).hashCode = function () { var t = this.mesh_1.hashCode(); return t = M(t, 31) + st(this.boundaries_1) | 0, t = M(t, 31) + st(this.middle_1) | 0, t = M(t, 31) + st(this.inner_1) | 0, t = M(t, 31) + st(this.spines_1) | 0, t; }, T(s_).equals = function (t) { return this === t ? !0 : !(!(t instanceof s_) || !this.mesh_1.equals(t.mesh_1) || !ce(this.boundaries_1, t.boundaries_1) || !ce(this.middle_1, t.middle_1) || !ce(this.inner_1, t.inner_1) || !ce(this.spines_1, t.spines_1)); };
            function zv(t, a, _, i) {
                i = i === cr ? !1 : i;
                var v;
                r: {
                    var s;
                    if (Wr(a, ee) ? s = a.isEmpty_y1axqb_k$() : s = !1, s) {
                        v = !1;
                        break r;
                    }
                    for (var u = a.iterator_jk1svi_k$(); u.hasNext_bitz1p_k$();) {
                        var $ = u.next_20eer_k$(), k;
                        e: {
                            var o;
                            if (Wr(_, ee) ? o = _.isEmpty_y1axqb_k$() : o = !1, o) {
                                k = !1;
                                break e;
                            }
                            for (var p = _.iterator_jk1svi_k$(); p.hasNext_bitz1p_k$();) {
                                var x = p.next_20eer_k$(), g;
                                if (!i)
                                    g = _v($, x);
                                else {
                                    var c = Ye($), y;
                                    t: {
                                        var b;
                                        if (Wr(c, ee) ? b = c.isEmpty_y1axqb_k$() : b = !1, b) {
                                            y = !1;
                                            break t;
                                        }
                                        var m = c.first_1, z = c.last_1;
                                        if (m <= z)
                                            do {
                                                var d = m;
                                                m = m + 1 | 0;
                                                var j = d, E = Ye(x), C;
                                                a: {
                                                    var A;
                                                    if (Wr(E, ee) ? A = E.isEmpty_y1axqb_k$() : A = !1, A) {
                                                        C = !1;
                                                        break a;
                                                    }
                                                    var I = E.first_1, R = E.last_1;
                                                    if (I <= R)
                                                        do {
                                                            var S = I;
                                                            I = I + 1 | 0;
                                                            var L = S;
                                                            if (Nt($.get_c1px32_k$(j), $.get_c1px32_k$((j + 1 | 0) % $.get_size_woubt6_k$() | 0), x.get_c1px32_k$(L), x.get_c1px32_k$((L + 1 | 0) % x.get_size_woubt6_k$() | 0))) {
                                                                C = !0;
                                                                break a;
                                                            }
                                                        } while (S !== R);
                                                    C = !1;
                                                }
                                                if (C) {
                                                    y = !0;
                                                    break t;
                                                }
                                            } while (d !== z);
                                        y = !1;
                                    }
                                    g = y;
                                }
                                if (g) {
                                    k = !0;
                                    break e;
                                }
                            }
                            k = !1;
                        }
                        if (k) {
                            v = !0;
                            break r;
                        }
                    }
                    v = !1;
                }
                if (v)
                    return !0;
                var O, F = Y_(a), P;
                r: {
                    var U;
                    if (Wr(F, ee) ? U = F.isEmpty_y1axqb_k$() : U = !1, U) {
                        P = !1;
                        break r;
                    }
                    for (var G = F.iterator_jk1svi_k$(); G.hasNext_bitz1p_k$();) {
                        var W = G.next_20eer_k$();
                        if (R1(W, _)) {
                            P = !0;
                            break r;
                        }
                    }
                    P = !1;
                }
                if (P)
                    O = !0;
                else {
                    var Z = Y_(_), K;
                    r: {
                        var Y;
                        if (Wr(Z, ee) ? Y = Z.isEmpty_y1axqb_k$() : Y = !1, Y) {
                            K = !1;
                            break r;
                        }
                        for (var X = Z.iterator_jk1svi_k$(); X.hasNext_bitz1p_k$();) {
                            var tr = X.next_20eer_k$();
                            if (R1(tr, a)) {
                                K = !0;
                                break r;
                            }
                        }
                        K = !1;
                    }
                    O = K;
                }
                return O;
            }
            function I1(t, a, _, i, v, s, u, $) {
                for (var k = Q(hr(a, 10)), o = a.iterator_jk1svi_k$(); o.hasNext_bitz1p_k$();) {
                    var p = o.next_20eer_k$(), x = p.x_1;
                    k.add_utx5q5_k$(x);
                }
                for (var g = $1(k), c = Q(hr(a, 10)), y = a.iterator_jk1svi_k$(); y.hasNext_bitz1p_k$();) {
                    var b = y.next_20eer_k$(), m = b.y_1;
                    c.add_utx5q5_k$(m);
                }
                for (var z = $1(c), d = 0, j = a.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                    var E = j.next_20eer_k$(), C = d;
                    d = C + (E.x_1 - g) * (E.x_1 - g);
                }
                for (var A = d, I = 0, R = a.iterator_jk1svi_k$(); R.hasNext_bitz1p_k$();) {
                    var S = R.next_20eer_k$(), L = I;
                    I = L + (S.y_1 - z) * (S.y_1 - z);
                }
                for (var O = I, F = 0, P = a.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                    var U = P.next_20eer_k$(), G = F;
                    F = G + (U.x_1 - g) * (U.y_1 - z);
                }
                var W = F, Z = 2 * W, K = A - O, Y = Math.atan2(Z, K) * .5, X, tr = Math.sin(Y);
                if (Math.abs(tr) < .08)
                    X = 0;
                else {
                    var _r = Math.cos(Y);
                    Math.abs(_r) < .08 ? X = 1.5707963267948966 : X = Y;
                }
                for (var J = X, ir = Math.cos(J), rr = Math.sin(J), ar = Q(hr(a, 10)), mr = a.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                    var sr = mr.next_20eer_k$(), nr = new ne(sr.x_1 * ir + sr.y_1 * rr, -sr.x_1 * rr + sr.y_1 * ir);
                    ar.add_utx5q5_k$(nr);
                }
                var V = ar, $r = V.iterator_jk1svi_k$();
                if (!$r.hasNext_bitz1p_k$())
                    throw Pe();
                for (var kr = $r.next_20eer_k$().x_1; $r.hasNext_bitz1p_k$();) {
                    var qr = $r.next_20eer_k$().x_1, dr = kr;
                    kr = Math.min(dr, qr);
                }
                var yr = kr, pr = V.iterator_jk1svi_k$();
                if (!pr.hasNext_bitz1p_k$())
                    throw Pe();
                for (var lr = pr.next_20eer_k$().x_1; pr.hasNext_bitz1p_k$();) {
                    var xr = pr.next_20eer_k$().x_1, vr = lr;
                    lr = Math.max(vr, xr);
                }
                var or = lr, Mr = or - yr, Er = $_(a), br = Math.abs(Er) / (2 * De(Mr, 1e-8));
                if (br <= 0 || Mr < br * 7 || br > i * .45)
                    return null;
                for (var Ir = Q(hr(V, 10)), Tr = V.iterator_jk1svi_k$(); Tr.hasNext_bitz1p_k$();) {
                    var Nr = Tr.next_20eer_k$(), Dr = Nr.x_1;
                    Ir.add_utx5q5_k$(Dr);
                }
                var jr = ka(k1(Ir)), Xr = ms(jr), Fr;
                r: {
                    var Pr;
                    if (Wr(Xr, ee) ? Pr = Xr.isEmpty_y1axqb_k$() : Pr = !1, Pr) {
                        Fr = !1;
                        break r;
                    }
                    for (var Or = Xr.iterator_jk1svi_k$(); Or.hasNext_bitz1p_k$();) {
                        var Hr = Or.next_20eer_k$(), Ur = Hr.component1_7eebsc_k$(), Vr = Hr.component2_7eebsb_k$(), Yr;
                        if (Vr - Ur <= 1e-6)
                            Yr = !1;
                        else {
                            var Qr = D1(V, (Ur + Vr) * .5), zr;
                            if (Qr.get_size_woubt6_k$() < 2 || (Qr.get_size_woubt6_k$() % 2 | 0) !== 0)
                                zr = !0;
                            else {
                                var ve = js(l1(1, Ga(Qr)), 2), Zr;
                                e: {
                                    var ie;
                                    if (Wr(ve, ee) ? ie = ve.isEmpty_y1axqb_k$() : ie = !1, ie) {
                                        Zr = !1;
                                        break e;
                                    }
                                    var Gr = ve.first_1, ye = ve.last_1, Lr = ve.step_1;
                                    if (Lr > 0 && Gr <= ye || Lr < 0 && ye <= Gr)
                                        do {
                                            var we = Gr;
                                            Gr = Gr + Lr | 0;
                                            var Br = we;
                                            if (Qr.get_c1px32_k$(Br + 1 | 0) - Qr.get_c1px32_k$(Br) > .75 * $) {
                                                Zr = !0;
                                                break e;
                                            }
                                        } while (we !== ye);
                                    Zr = !1;
                                }
                                zr = Zr;
                            }
                            Yr = zr;
                        }
                        if (Yr) {
                            Fr = !0;
                            break r;
                        }
                    }
                    Fr = !1;
                }
                if (Fr)
                    return null;
                var Jr = a.iterator_jk1svi_k$();
                if (!Jr.hasNext_bitz1p_k$())
                    throw Pe();
                var be = Jr.next_20eer_k$(), le;
                r: {
                    var oe = _.iterator_jk1svi_k$();
                    if (!oe.hasNext_bitz1p_k$()) {
                        le = null;
                        break r;
                    }
                    for (var ze = oe.next_20eer_k$(), he = R_(be, ze), Ae = Math.sqrt(he); oe.hasNext_bitz1p_k$();) {
                        var qe = oe.next_20eer_k$(), Ne = R_(be, qe), Ze = Math.sqrt(Ne), He = Ae;
                        Ae = Math.min(He, Ze);
                    }
                    le = Ae;
                }
                for (var Ee = le, Ue = Ee ?? 1 / 0; Jr.hasNext_bitz1p_k$();) {
                    var Le = Jr.next_20eer_k$(), Je;
                    r: {
                        var Te = _.iterator_jk1svi_k$();
                        if (!Te.hasNext_bitz1p_k$()) {
                            Je = null;
                            break r;
                        }
                        for (var Ve = Te.next_20eer_k$(), Be = R_(Le, Ve), et = Math.sqrt(Be); Te.hasNext_bitz1p_k$();) {
                            var Ce = Te.next_20eer_k$(), St = R_(Le, Ce), it = Math.sqrt(St), We = et;
                            et = Math.min(We, it);
                        }
                        Je = et;
                    }
                    var rt = Je, $t = rt ?? 1 / 0, vt = Ue;
                    Ue = Math.min(vt, $t);
                }
                var mt = Ue, Pt = 6 * $, Ht = i * .16, ba = Math.min(Pt, Ht), fa = mt * .24, Ut = Math.min(ba, fa) * v, Fe = i * .5, dt = 3 * $, jt = (br + Ut * 2) * 1.25, Vt = Math.max(dt, jt), yt = Math.min(Fe, Vt) * s, Rt = Mr / yt, ha = Math.ceil(Rt), Xe = Bt(te(ha), 2, 480), za = Xe + 1 | 0, H_ = Q(za), Dt = 0;
                if (Dt < za)
                    do {
                        var Ja = Dt;
                        Dt = Dt + 1 | 0;
                        var c_ = yr + Mr * Ja / Xe;
                        H_.add_utx5q5_k$(c_);
                    } while (Dt < za);
                var Ge = H_, Mt = new Float64Array(Ge.get_size_woubt6_k$()), Se = new Float64Array(Ge.get_size_woubt6_k$()), $a = 0, Da = Ge.get_size_woubt6_k$() - 1 | 0;
                if ($a <= Da)
                    do {
                        var Va = $a;
                        $a = $a + 1 | 0;
                        var At = D1(V, Ge.get_c1px32_k$(Va));
                        if (At.isEmpty_y1axqb_k$())
                            return null;
                        Mt[Va] = Y_(At), Se[Va] = ui(At);
                    } while ($a <= Da);
                var ma = 0;
                if (ma < Xe)
                    do {
                        var ct = ma;
                        ma = ma + 1 | 0;
                        var xn = 0, Qn = 0, ra = V.iterator_jk1svi_k$();
                        r: for (; ra.hasNext_bitz1p_k$();) {
                            var Oa = ra.next_20eer_k$();
                            if (Oa.x_1 < Ge.get_c1px32_k$(ct) || Oa.x_1 > Ge.get_c1px32_k$(ct + 1 | 0))
                                continue r;
                            var ea = (Oa.x_1 - Ge.get_c1px32_k$(ct)) / (Ge.get_c1px32_k$(ct + 1 | 0) - Ge.get_c1px32_k$(ct)), Zn = xn, ja = Mt[ct] * (1 - ea) + Mt[ct + 1 | 0] * ea - Oa.y_1;
                            xn = Math.max(Zn, ja);
                            var r = Qn, e = Oa.y_1 - Se[ct] * (1 - ea) - Se[ct + 1 | 0] * ea;
                            Qn = Math.max(r, e);
                        }
                        Mt[ct] = Mt[ct] - xn;
                        var n = ct + 1 | 0;
                        Mt[n] = Mt[n] - xn, Se[ct] = Se[ct] + Qn;
                        var f = ct + 1 | 0;
                        Se[f] = Se[f] + Qn;
                    } while (ma < Xe);
                var l = wr(), w = 0, D = Ge.get_size_woubt6_k$() - 1 | 0;
                if (w <= D)
                    do {
                        var B = w;
                        w = w + 1 | 0;
                        for (var er = (Mt[B] + Se[B]) * .5, fr = (Se[B] - Mt[B]) * .5 + Ut, Ar = .25 * $, Cr = Math.max(fr, Ar), gr = wt([-1, 1]).iterator_jk1svi_k$(); gr.hasNext_bitz1p_k$();) {
                            var re = gr.next_20eer_k$(), xt = er + Cr * re, La = ke(new ne(Ge.get_c1px32_k$(B) * ir - xt * rr, Ge.get_c1px32_k$(B) * rr + xt * ir));
                            l.add_utx5q5_k$(La);
                        }
                    } while (w <= D);
                var Gt = wr(), Ta = 0;
                if (Ta < Xe)
                    do {
                        var U_ = Ta;
                        Ta = Ta + 1 | 0;
                        var Kt = M(U_, 2), Fa = Kt + 2 | 0, r_ = Fa + 1 | 0, e_ = Kt + 1 | 0;
                        if ((U_ % 2 | 0) === 0) {
                            var Pa = new Me(Kt, Fa, r_);
                            Gt.add_utx5q5_k$(Pa);
                            var G_ = new Me(Kt, r_, e_);
                            Gt.add_utx5q5_k$(G_);
                        }
                        else {
                            var gn = new Me(Kt, Fa, e_);
                            Gt.add_utx5q5_k$(gn);
                            var x_ = new Me(Fa, r_, e_);
                            Gt.add_utx5q5_k$(x_);
                        }
                    } while (Ta < Xe);
                var Ha;
                r: {
                    var g_;
                    if (Wr(Gt, ee) ? g_ = Gt.isEmpty_y1axqb_k$() : g_ = !1, g_) {
                        Ha = !1;
                        break r;
                    }
                    for (var Ni = Gt.iterator_jk1svi_k$(); Ni.hasNext_bitz1p_k$();) {
                        var Jn = Ni.next_20eer_k$();
                        if (je(l.get_c1px32_k$(Jn.a_1), l.get_c1px32_k$(Jn.b_1), l.get_c1px32_k$(Jn.c_1)) <= 1e-5) {
                            Ha = !0;
                            break r;
                        }
                    }
                    Ha = !1;
                }
                if (Ha)
                    return null;
                var Ci = Ye(Ge), Si = Q(hr(Ci, 10)), K_ = Ci.first_1, Vn = Ci.last_1;
                if (K_ <= Vn)
                    do {
                        var wn = K_;
                        K_ = K_ + 1 | 0;
                        var Ri = wn, vv = M(Ri, 2);
                        Si.add_utx5q5_k$(vv);
                    } while (wn !== Vn);
                var w_ = Si, B_ = Ms(Ye(Ge)), pn = Q(hr(B_, 10)), p_ = B_.first_1, ri = B_.last_1, Di = B_.step_1;
                if (Di > 0 && p_ <= ri || Di < 0 && ri <= p_)
                    do {
                        var Oi = p_;
                        p_ = p_ + Di | 0;
                        var Li = Oi, sv = M(Li, 2) + 1 | 0;
                        pn.add_utx5q5_k$(sv);
                    } while (Oi !== ri);
                for (var Ua = fi(Xt(w_, pn)), Ti = Q(Ua.length), ei = 0, _1 = Ua.length; ei < _1;) {
                    var n1 = Ua[ei];
                    ei = ei + 1 | 0;
                    var uv = l.get_c1px32_k$(n1);
                    Ti.add_utx5q5_k$(uv);
                }
                if (!C_(z_(Ti)))
                    return null;
                if (u) {
                    var ti = o1(Ua), ai = Q(hr(ti, 10)), _i = ti.first_1, ni = ti.last_1;
                    if (_i <= ni)
                        do {
                            var dn = _i;
                            _i = _i + 1 | 0;
                            var ii = dn, fv = zt(Ua[ii], Ua[(ii + 1 | 0) % Ua.length | 0]);
                            ai.add_utx5q5_k$(fv);
                        } while (dn !== ni);
                    var hv = cv(ai), $v = l.get_size_woubt6_k$();
                    if (!Av(t, l, Gt, hv, _t($v)))
                        return null;
                }
                return new s_(new Xa(l, Gt), z_(Ua), at(), at());
            }
            function mv(t, a) {
                var _ = a.length / 2 | 0, i = Q(_), v = 0;
                if (v < _)
                    do {
                        var s = v;
                        v = v + 1 | 0;
                        var u = new ne(a[M(s, 2)], a[M(s, 2) + 1 | 0]);
                        i.add_utx5q5_k$(u);
                    } while (v < _);
                return i;
            }
            function Ss(t, a, _, i) {
                var v = Ye(a), s = Q(hr(v, 10)), u = v.first_1, $ = v.last_1;
                if (u <= $)
                    do {
                        var k = u;
                        u = u + 1 | 0;
                        for (var o = k, p = a.get_c1px32_k$(((o + a.get_size_woubt6_k$() | 0) - 1 | 0) % a.get_size_woubt6_k$() | 0), x = a.get_c1px32_k$(o), g = a.get_c1px32_k$((o + 1 | 0) % a.get_size_woubt6_k$() | 0), c = De(fe(p, x), 1e-8), y = De(fe(x, g), 1e-8), b = -(x.y_1 - p.y_1) / c - (g.y_1 - x.y_1) / y, m = (x.x_1 - p.x_1) / c + (g.x_1 - x.x_1) / y, z = se(b, m), d = De(z, 1e-8), j = wr(), E = i.iterator_jk1svi_k$(); E.hasNext_bitz1p_k$();) {
                            var C = E.next_20eer_k$();
                            C !== a && j.add_utx5q5_k$(C);
                        }
                        var A;
                        r: {
                            var I = j.iterator_jk1svi_k$();
                            if (!I.hasNext_bitz1p_k$()) {
                                A = null;
                                break r;
                            }
                            for (var R = I.next_20eer_k$(), S = R_(x, R), L = Math.sqrt(S); I.hasNext_bitz1p_k$();) {
                                var O = I.next_20eer_k$(), F = R_(x, O), P = Math.sqrt(F), U = L;
                                L = Math.min(U, P);
                            }
                            A = L;
                        }
                        var G = A, W = G ?? 1 / 0, Z = Math.min(c, y), K = Math.min(Z, W) * .3, Y = Lt(_, -K, K), X = ke(new ne(x.x_1 + b / d * Y, x.y_1 + m / d * Y));
                        s.add_utx5q5_k$(X);
                    } while (k !== $);
                return s;
            }
            function N1(t, a, _, i, v, s, u) {
                var $ = s * i, k;
                if ($ > 1e-4) {
                    for (var o = Q(hr(a, 10)), p = a.iterator_jk1svi_k$(); p.hasNext_bitz1p_k$();) {
                        var x = p.next_20eer_k$(), g = Ss(pe, x, -$, Xt(a, v));
                        o.add_utx5q5_k$(g);
                    }
                    k = o;
                }
                else
                    k = a;
                var c = k;
                if (!C_(c))
                    return null;
                var y = Zi(t, c, _, u), b;
                if (y == null)
                    return null;
                b = y;
                for (var m = b, z = { _v: 0 }, d = Q(hr(c, 10)), j = c.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                    for (var E = j.next_20eer_k$(), C = 0, A = E.get_size_woubt6_k$(), I = new Int32Array(A); C < A;) {
                        var R = C;
                        I[R] = z._v + R | 0, C = C + 1 | 0;
                    }
                    z._v = z._v + E.get_size_woubt6_k$() | 0, d.add_utx5q5_k$(I);
                }
                var S = d;
                return new s_(m, S, at(), at());
            }
            function Rs(t, a, _, i, v, s) {
                var u = Zt.build_hz8kn9_k$(a.interleaved_1, v, i, s), $;
                if (u == null)
                    return null;
                $ = u;
                for (var k = $, o = Zt.rowStaggered_et5rm9_k$(v), p = Q(hr(k, 10)), x = k.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                    var g = x.next_20eer_k$(), c = ui(g);
                    p.add_utx5q5_k$(c);
                }
                var y = Zi(t, p, _, !1), b;
                if (y == null)
                    return null;
                b = y;
                for (var m = b, z = Ka(m.points_1), d = Ka(m.triangles_1), j = { _v: 0 }, E = Q(hr(k, 10)), C = k.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                    for (var A = C.next_20eer_k$(), I = 0, R = ui(A).get_size_woubt6_k$(), S = new Int32Array(R); I < R;) {
                        var L = I;
                        S[L] = j._v + L | 0, I = I + 1 | 0;
                    }
                    j._v = j._v + S.length | 0, E.add_utx5q5_k$(S);
                }
                for (var O = E, F = Q(hr(k, 10)), P = 0, U = k.iterator_jk1svi_k$(); U.hasNext_bitz1p_k$();) {
                    var G = U.next_20eer_k$(), W = P;
                    P = W + 1 | 0;
                    var Z = b_(W), K = Ye(G), Y = Q(hr(K, 10)), X = K.first_1, tr = K.last_1;
                    if (X <= tr)
                        do {
                            var _r = X;
                            X = X + 1 | 0;
                            var J = _r, ir;
                            if (J === Ga(G))
                                ir = O.get_c1px32_k$(Z);
                            else {
                                for (var rr = 0, ar = G.get_c1px32_k$(J).get_size_woubt6_k$(), mr = new Int32Array(ar); rr < ar;) {
                                    var sr = rr;
                                    z.add_utx5q5_k$(G.get_c1px32_k$(J).get_c1px32_k$(sr)), mr[sr] = Ga(z), rr = rr + 1 | 0;
                                }
                                ir = mr;
                            }
                            var nr = ir;
                            Y.add_utx5q5_k$(nr);
                        } while (_r !== tr);
                    F.add_utx5q5_k$(Y);
                }
                for (var V = F, $r = V.iterator_jk1svi_k$(); $r.hasNext_bitz1p_k$();) {
                    var kr = $r.next_20eer_k$(), qr = Zt.stripTriangles_rmzodi_k$(kr, o);
                    Ie(d, qr);
                }
                var dr;
                r: {
                    var yr;
                    if (Wr(d, ee) ? yr = d.isEmpty_y1axqb_k$() : yr = !1, yr) {
                        dr = !1;
                        break r;
                    }
                    for (var pr = d.iterator_jk1svi_k$(); pr.hasNext_bitz1p_k$();) {
                        var lr = pr.next_20eer_k$(), xr = je(z.get_c1px32_k$(lr.a_1), z.get_c1px32_k$(lr.b_1), z.get_c1px32_k$(lr.c_1));
                        if (Math.abs(xr) <= 1e-8) {
                            dr = !0;
                            break r;
                        }
                    }
                    dr = !1;
                }
                if (dr)
                    return null;
                for (var vr = Q(hr(V, 10)), or = V.iterator_jk1svi_k$(); or.hasNext_bitz1p_k$();) {
                    var Mr = or.next_20eer_k$(), Er = Y_(Mr);
                    vr.add_utx5q5_k$(Er);
                }
                for (var br = vr, Ir = wr(), Tr = d.iterator_jk1svi_k$(); Tr.hasNext_bitz1p_k$();) {
                    var Nr = Tr.next_20eer_k$(), Dr = nt(Nr);
                    Ie(Ir, Dr);
                }
                for (var jr = new It(Ir), Xr = xv(jr), Fr = wr(), Pr = br.iterator_jk1svi_k$(); Pr.hasNext_bitz1p_k$();) {
                    var Or = Pr.next_20eer_k$(), Hr = o1(Or), Ur = Q(hr(Hr, 10)), Vr = Hr.first_1, Yr = Hr.last_1;
                    if (Vr <= Yr)
                        do {
                            var Qr = Vr;
                            Vr = Vr + 1 | 0;
                            var zr = Qr, ve = zt(Or[zr], Or[(zr + 1 | 0) % Or.length | 0]);
                            Ur.add_utx5q5_k$(ve);
                        } while (Qr !== Yr);
                    var Zr = Ur;
                    Ie(Fr, Zr);
                }
                var ie = cv(Fr), Gr;
                r: {
                    if (Xr.isEmpty_y1axqb_k$()) {
                        Gr = !1;
                        break r;
                    }
                    for (var ye = Xr.get_entries_p20ztl_k$().iterator_jk1svi_k$(); ye.hasNext_bitz1p_k$();) {
                        var Lr = ye.next_20eer_k$(), we = Lr.get_key_18j28a_k$(), Br = Lr.get_value_j01efc_k$();
                        if (Br !== (ie.contains_aljjnj_k$(we) ? 1 : 2)) {
                            Gr = !0;
                            break r;
                        }
                    }
                    Gr = !1;
                }
                if (Gr)
                    return null;
                var Jr;
                if (v.equals(J1())) {
                    for (var be = Q(hr(V, 10)), le = V.iterator_jk1svi_k$(); le.hasNext_bitz1p_k$();) {
                        var oe = le.next_20eer_k$(), ze = oe.get_c1px32_k$(1);
                        be.add_utx5q5_k$(ze);
                    }
                    Jr = be;
                }
                else
                    Jr = at();
                var he = Jr;
                return new s_(new Xa(z, d), br, he, O);
            }
            function Zi(t, a, _, i) { var v; return _ instanceof v_ ? v = En(t, a, _.points_1, _.spacing_1, i, cr, _.unit_1) : _ instanceof Ia ? v = C_(a) ? En(t, a, Nv(t, a, _.parameters_1, _.spacing_1, _.unit_1), _.spacing_1, i, cr, _.unit_1) : null : _ instanceof lt ? v = $e(t, a, _, i) : si(), v; }
            function $e(t, a, _, i) {
                if (!C_(a))
                    return null;
                for (var v = ge.layout_wrt6m0_k$(_.kind_1, a, _.spacing_1, _.options_1), s = _.options_1.edgeRatio_1, u = Math.ceil(s), $ = te(u) + 2 | 0, k = Math.max(4, $), o = wr(), p = a.iterator_jk1svi_k$(); p.hasNext_bitz1p_k$();) {
                    var x = p.next_20eer_k$(), g = Ye(x), c = Q(hr(g, 10)), y = g.first_1, b = g.last_1;
                    if (y <= b)
                        do {
                            var m = y;
                            y = y + 1 | 0;
                            var z = m, d = fe(x.get_c1px32_k$(z), x.get_c1px32_k$((z + 1 | 0) % x.get_size_woubt6_k$() | 0));
                            c.add_utx5q5_k$(d);
                        } while (m !== b);
                    var j = c;
                    Ie(o, j);
                }
                var E = ka(o), C = E.get_c1px32_k$(E.get_size_woubt6_k$() / 2 | 0);
                if (v == null)
                    return gi(a, v, _, i);
                for (var A = 0, I = a.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                    var R = I.next_20eer_k$(), S = A;
                    A = S + R.get_size_woubt6_k$() | 0;
                }
                for (var L = A, O = Ka(v.points_1), F = Ka(v.triangles_1), P = v.regions_1.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                    for (var U = P.next_20eer_k$(), G = U.loops_1, W = Q(hr(G, 10)), Z = G.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                        for (var K = Z.next_20eer_k$(), Y = Q(K.length), X = 0, tr = K.length; X < tr;) {
                            var _r = K[X];
                            X = X + 1 | 0;
                            var J = O.get_c1px32_k$(_r);
                            Y.add_utx5q5_k$(J);
                        }
                        W.add_utx5q5_k$(Y);
                    }
                    for (var ir = W, rr = U.loops_1, ar = wr(), mr = rr.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                        var sr = mr.next_20eer_k$(), nr = c1(sr);
                        Ie(ar, nr);
                    }
                    for (var V = ar, $r = Q(hr(V, 10)), kr = V.iterator_jk1svi_k$(); kr.hasNext_bitz1p_k$();) {
                        var qr = kr.next_20eer_k$(), dr = i && qr < L;
                        $r.add_utx5q5_k$(dr);
                    }
                    var yr = x1($r), pr = U.candidates_1, lr = pr, xr;
                    r: {
                        for (var vr = 0, or = yr.length; vr < or;) {
                            var Mr = yr[vr];
                            if (vr = vr + 1 | 0, Mr) {
                                xr = !0;
                                break r;
                            }
                        }
                        xr = !1;
                    }
                    var Er = En(t, ir, lr, U.spacing_1, xr, yr, _.unit_1), br;
                    if (Er == null)
                        return gi(a, v, _, i);
                    br = Er;
                    var Ir = br, Tr = 0;
                    if (Tr < 3)
                        r: do {
                            Tr = Tr + 1 | 0;
                            var Nr = Ir, Dr = U.spacing_1 * .8660254037844386, jr = Ds(t, Nr, k, Dr, C, ur(V, L));
                            if (jr.isEmpty_y1axqb_k$())
                                break r;
                            pr = Xt(pr, jr);
                            var Xr = pr, Fr;
                            e: {
                                for (var Pr = 0, Or = yr.length; Pr < Or;) {
                                    var Hr = yr[Pr];
                                    if (Pr = Pr + 1 | 0, Hr) {
                                        Fr = !0;
                                        break e;
                                    }
                                }
                                Fr = !1;
                            }
                            var Ur = En(t, ir, Xr, U.spacing_1, Fr, yr, _.unit_1), Vr;
                            if (Ur == null)
                                break r;
                            Vr = Ur, Ir = Vr;
                        } while (Tr < 3);
                    for (var Yr = new Int32Array(Ir.points_1.get_size_woubt6_k$()), Qr = 0, zr = U.loops_1.iterator_jk1svi_k$(); zr.hasNext_bitz1p_k$();)
                        for (var ve = zr.next_20eer_k$(), Zr = 0, ie = ve.length; Zr < ie;) {
                            var Gr = ve[Zr];
                            Zr = Zr + 1 | 0;
                            var ye = Qr;
                            Qr = ye + 1 | 0, Yr[ye] = Gr;
                        }
                    var Lr = Qr, we = Ir.points_1.get_size_woubt6_k$();
                    if (Lr < we)
                        do {
                            var Br = Lr;
                            Lr = Lr + 1 | 0;
                            var Jr = Ir.points_1.get_c1px32_k$(Br);
                            O.add_utx5q5_k$(Jr), Yr[Br] = Ga(O);
                        } while (Lr < we);
                    for (var be = Ir.triangles_1, le = Q(hr(be, 10)), oe = be.iterator_jk1svi_k$(); oe.hasNext_bitz1p_k$();) {
                        var ze = oe.next_20eer_k$(), he = new Me(Yr[ze.a_1], Yr[ze.b_1], Yr[ze.c_1]);
                        le.add_utx5q5_k$(he);
                    }
                    Ie(F, le);
                }
                var Ae;
                r: {
                    var qe;
                    if (Wr(F, ee) ? qe = F.isEmpty_y1axqb_k$() : qe = !1, qe) {
                        Ae = !1;
                        break r;
                    }
                    for (var Ne = F.iterator_jk1svi_k$(); Ne.hasNext_bitz1p_k$();) {
                        var Ze = Ne.next_20eer_k$(), He = je(O.get_c1px32_k$(Ze.a_1), O.get_c1px32_k$(Ze.b_1), O.get_c1px32_k$(Ze.c_1));
                        if (Math.abs(He) <= 1e-8) {
                            Ae = !0;
                            break r;
                        }
                    }
                    Ae = !1;
                }
                if (Ae)
                    return gi(a, v, _, i);
                for (var Ee = 0, Ue = hi(), Le = a.iterator_jk1svi_k$(); Le.hasNext_bitz1p_k$();) {
                    var Je = Le.next_20eer_k$(), Te = 0, Ve = Je.get_size_woubt6_k$() - 1 | 0;
                    if (Te <= Ve)
                        do {
                            var Be = Te;
                            Te = Te + 1 | 0;
                            var et = zt(Ee + Be | 0, Ee + ((Be + 1 | 0) % Je.get_size_woubt6_k$() | 0) | 0);
                            Ue.add_utx5q5_k$(et);
                        } while (Te <= Ve);
                    Ee = Ee + Je.get_size_woubt6_k$() | 0;
                }
                for (var Ce = wr(), St = F.iterator_jk1svi_k$(); St.hasNext_bitz1p_k$();) {
                    var it = St.next_20eer_k$(), We = nt(it);
                    Ie(Ce, We);
                }
                var rt = new rn(Ce), $t = xv(rt), vt, mt;
                r: {
                    if ($t.isEmpty_y1axqb_k$()) {
                        mt = !1;
                        break r;
                    }
                    for (var Pt = $t.get_entries_p20ztl_k$().iterator_jk1svi_k$(); Pt.hasNext_bitz1p_k$();) {
                        var Ht = Pt.next_20eer_k$(), ba = Ht.get_key_18j28a_k$(), fa = Ht.get_value_j01efc_k$();
                        if (fa !== (Ue.contains_aljjnj_k$(ba) ? 1 : 2)) {
                            mt = !0;
                            break r;
                        }
                    }
                    mt = !1;
                }
                if (mt)
                    vt = !0;
                else {
                    var Ut;
                    r: {
                        var Fe;
                        if (Wr(Ue, ee) ? Fe = Ue.isEmpty_y1axqb_k$() : Fe = !1, Fe) {
                            Ut = !1;
                            break r;
                        }
                        for (var dt = Ue.iterator_jk1svi_k$(); dt.hasNext_bitz1p_k$();) {
                            var jt = dt.next_20eer_k$();
                            if (!(Wr($t, qs) ? $t : As()).containsKey_aw81wo_k$(jt)) {
                                Ut = !0;
                                break r;
                            }
                        }
                        Ut = !1;
                    }
                    vt = Ut;
                }
                return vt || ((O.get_size_woubt6_k$() - $t.get_size_woubt6_k$() | 0) + F.get_size_woubt6_k$() | 0) !== (2 - a.get_size_woubt6_k$() | 0) ? gi(a, v, _, i) : new Xa(O, F);
            }
            function Ds(t, a, _, i, v, s) {
                for (var u = Ba(), $ = a.triangles_1.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();)
                    for (var k = $.next_20eer_k$(), o = new Int32Array([k.a_1, k.b_1, k.c_1]), p = 0, x = o.length; p < x;) {
                        var g = o[p];
                        p = p + 1 | 0;
                        var c = u.get_wei43m_k$(g), y;
                        if (c == null) {
                            var b = Ui();
                            u.put_4fpzoq_k$(g, b), y = b;
                        }
                        else
                            y = c;
                        var m = y, z = wt([k.a_1, k.b_1, k.c_1]);
                        Ie(m, z);
                    }
                for (var d = wr(), j = u.get_entries_p20ztl_k$().iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                    var E = j.next_20eer_k$(), C;
                    r: {
                        var A = E.get_key_18j28a_k$(), I = E.get_value_j01efc_k$();
                        if (s(A)) {
                            C = null;
                            break r;
                        }
                        for (var R = wr(), S = I.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                            var L = S.next_20eer_k$();
                            s(L) && R.add_utx5q5_k$(L);
                        }
                        var O = R;
                        if (O.get_size_woubt6_k$() <= _) {
                            C = null;
                            break r;
                        }
                        for (var F = 0, P = O.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                            var U = P.next_20eer_k$(), G = F;
                            F = G + a.points_1.get_c1px32_k$(U).x_1;
                        }
                        for (var W = F / O.get_size_woubt6_k$(), Z = 0, K = O.iterator_jk1svi_k$(); K.hasNext_bitz1p_k$();) {
                            var Y = K.next_20eer_k$(), X = Z;
                            Z = X + a.points_1.get_c1px32_k$(Y).y_1;
                        }
                        var tr = Z, _r = new ne(W, tr / O.get_size_woubt6_k$()), J = fe(_r, a.points_1.get_c1px32_k$(A)), ir = J * .5, rr = Math.min(i, ir);
                        if (rr < v) {
                            C = null;
                            break r;
                        }
                        C = Qe(_r, a.points_1.get_c1px32_k$(A), rr / J);
                    }
                    var ar = C;
                    ar == null || d.add_utx5q5_k$(ar);
                }
                return d;
            }
            function Os(t, a) {
                for (var _ = a_(a), i = 0, v = Q(hr(a, 10)), s = a.iterator_jk1svi_k$(); s.hasNext_bitz1p_k$();) {
                    var u = s.next_20eer_k$(), $ = u.get_size_woubt6_k$(), k = Q($), o = 0;
                    if (o < $)
                        do {
                            var p = o;
                            o = o + 1 | 0;
                            var x = i + p | 0;
                            k.add_utx5q5_k$(x);
                        } while (o < $);
                    i = i + u.get_size_woubt6_k$() | 0, v.add_utx5q5_k$(k);
                }
                for (var g = v, c = Ka(Y_(g)), y = yn(g, 1), b = Us(_), m = new h(b), z = g1(y, m).iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                    var d = z.next_20eer_k$(), j;
                    r: {
                        var E = d.iterator_jk1svi_k$();
                        if (!E.hasNext_bitz1p_k$())
                            throw Pe();
                        var C = E.next_20eer_k$();
                        if (!E.hasNext_bitz1p_k$()) {
                            j = C;
                            break r;
                        }
                        var A = C, I = _.get_c1px32_k$(A).x_1;
                        do {
                            var R = E.next_20eer_k$(), S = _.get_c1px32_k$(R).x_1;
                            Hi(I, S) < 0 && (C = R, I = S);
                        } while (E.hasNext_bitz1p_k$());
                        j = C;
                    }
                    var L = j, O = _.get_c1px32_k$(L), F = k1(c), P = Gs(O, _), U = new h(P), G = g1(F, U), W;
                    r: {
                        for (var Z = G.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                            var K = Z.next_20eer_k$(), Y = _.get_c1px32_k$(K), X;
                            if (_n(Qe(O, Y, .5), a)) {
                                var tr = Xt(g, z_(c)), _r;
                                e: {
                                    var J;
                                    if (Wr(tr, ee) ? J = tr.isEmpty_y1axqb_k$() : J = !1, J) {
                                        _r = !0;
                                        break e;
                                    }
                                    for (var ir = tr.iterator_jk1svi_k$(); ir.hasNext_bitz1p_k$();) {
                                        var rr = ir.next_20eer_k$(), ar = Ye(rr), mr;
                                        t: {
                                            var sr;
                                            if (Wr(ar, ee) ? sr = ar.isEmpty_y1axqb_k$() : sr = !1, sr) {
                                                mr = !0;
                                                break t;
                                            }
                                            var nr = ar.first_1, V = ar.last_1;
                                            if (nr <= V)
                                                do {
                                                    var $r = nr;
                                                    nr = nr + 1 | 0;
                                                    var kr = $r, qr = rr.get_c1px32_k$(kr), dr = rr.get_c1px32_k$((kr + 1 | 0) % rr.get_size_woubt6_k$() | 0);
                                                    if (!(!Nt(O, Y, _.get_c1px32_k$(qr), _.get_c1px32_k$(dr)) && (qr === L || qr === K || !S_(_.get_c1px32_k$(qr), O, Y)) && (dr === L || dr === K || !S_(_.get_c1px32_k$(dr), O, Y)))) {
                                                        mr = !1;
                                                        break t;
                                                    }
                                                } while ($r !== V);
                                            mr = !0;
                                        }
                                        if (!mr) {
                                            _r = !1;
                                            break e;
                                        }
                                    }
                                    _r = !0;
                                }
                                X = _r;
                            }
                            else
                                X = !1;
                            if (X) {
                                W = K;
                                break r;
                            }
                        }
                        W = null;
                    }
                    var yr = W, pr;
                    if (yr == null)
                        return null;
                    pr = yr;
                    var lr = pr, xr = c.indexOf_si1fv9_k$(lr), vr = d.indexOf_si1fv9_k$(L), or = d.get_size_woubt6_k$(), Mr = Q(or), Er = 0;
                    if (Er < or)
                        do {
                            var br = Er;
                            Er = Er + 1 | 0;
                            var Ir = d.get_c1px32_k$((vr + br | 0) % d.get_size_woubt6_k$() | 0);
                            Mr.add_utx5q5_k$(Ir);
                        } while (Er < or);
                    var Tr = Xt(Mr, wt([L, lr]));
                    c.addAll_h0epyi_k$(xr + 1 | 0, Tr);
                }
                return c;
            }
            function Ls(t, a, _, i) {
                var v = a.length / 2 | 0, s = Q(v), u = 0;
                if (u < v)
                    do {
                        var $ = u;
                        u = u + 1 | 0;
                        var k = new ne(a[M($, 2)], a[M($, 2) + 1 | 0]);
                        s.add_utx5q5_k$(k);
                    } while (u < v);
                var o = s, p = 0;
                if (p < 2)
                    do
                        p = p + 1 | 0, o = Ts(pe, o);
                    while (p < 2);
                for (var x = new Float64Array([1, .55, .25, 0]), g = 0, c = x.length; g < c;) {
                    var y = x[g];
                    g = g + 1 | 0;
                    var b = ci(t, o, _, y, i), m = Ye(b), z;
                    r: {
                        var d;
                        if (Wr(m, ee) ? d = m.isEmpty_y1axqb_k$() : d = !1, d) {
                            z = !1;
                            break r;
                        }
                        var j = m.first_1, E = m.last_1;
                        if (j <= E)
                            do {
                                var C = j;
                                j = j + 1 | 0;
                                var A = C;
                                if (fe(b.get_c1px32_k$(A), b.get_c1px32_k$((A + 1 | 0) % b.get_size_woubt6_k$() | 0)) < .075) {
                                    z = !0;
                                    break r;
                                }
                            } while (C !== E);
                        z = !1;
                    }
                    var I = z;
                    if (b.get_size_woubt6_k$() >= 6 && !I && !Gv(b))
                        return b;
                }
                return Zt.interleave_sjs30i_k$(mv(t, a));
            }
            function Ts(t, a) {
                if (a.get_size_woubt6_k$() < 3)
                    return a;
                var _ = a.get_size_woubt6_k$(), i = Q(_), v = 0;
                if (v < _)
                    do {
                        var s = v;
                        v = v + 1 | 0;
                        var u = a.get_c1px32_k$(((s - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0), $ = a.get_c1px32_k$(s), k = a.get_c1px32_k$((s + 1 | 0) % a.get_size_woubt6_k$() | 0), o = $.x_1 - u.x_1, p = $.y_1 - u.y_1, x = k.x_1 - $.x_1, g = k.y_1 - $.y_1, c = se(o, p), y = De(c, 1e-8), b = se(x, g), m = De(b, 1e-8), z = Lt((o * x + p * g) / (y * m), -1, 1), d = Math.acos(z) / 3.141592653589793, j = (u.x_1 + $.x_1 * 2 + k.x_1) * .25, E = (u.y_1 + $.y_1 * 2 + k.y_1) * .25, C = j - $.x_1, A = E - $.y_1, I = se(C, A), R = .55 * (1 - d * .62), S;
                        I > R && I > 1e-8 ? S = R / I : S = 1;
                        var L = S, O = new ne($.x_1 + C * L, $.y_1 + A * L);
                        i.add_utx5q5_k$(O);
                    } while (v < _);
                return i;
            }
            function ci(t, a, _, i, v) {
                if (a.get_size_woubt6_k$() < 3)
                    return at();
                var s = a.get_size_woubt6_k$(), u = Q(s), $ = 0;
                if ($ < s)
                    do {
                        var k = $;
                        $ = $ + 1 | 0;
                        var o = a.get_c1px32_k$(((k - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0), p = a.get_c1px32_k$((k + 1 | 0) % a.get_size_woubt6_k$() | 0), x = p.x_1 - o.x_1, g = p.y_1 - o.y_1, c = se(x, g), y = De(c, 1e-8), b = new ne((p.x_1 - o.x_1) / y, (p.y_1 - o.y_1) / y);
                        u.add_utx5q5_k$(b);
                    } while ($ < s);
                for (var m = u, z = 0, d = a.get_size_woubt6_k$(), j = new Float64Array(d); z < d;) {
                    var E = z, C = a.get_c1px32_k$(((E - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0), A = a.get_c1px32_k$(E), I = a.get_c1px32_k$((E + 1 | 0) % a.get_size_woubt6_k$() | 0), R = A.x_1 - C.x_1, S = A.y_1 - C.y_1, L = I.x_1 - A.x_1, O = I.y_1 - A.y_1, F = se(R, S), P = De(F, 1e-8), U = se(L, O), G = De(U, 1e-8), W = Lt((R * L + S * O) / (P * G), -1, 1), Z = Math.acos(W), K = Z / 3.141592653589793;
                    j[E] = Math.min(P, G) * .24 * (1 - K * .8) * i, z = z + 1 | 0;
                }
                for (var Y = j, X = 10 * v, tr = 3.5 * v, _r = _ * .14, J = Math.max(tr, _r), ir = Math.min(X, J), rr = 0, ar = a.get_size_woubt6_k$(), mr = new Float64Array(ar); rr < ar;) {
                    var sr = rr;
                    mr[sr] = C1(pe, a, sr, ir), rr = rr + 1 | 0;
                }
                for (var nr = mr, V = 0, $r = a.get_size_woubt6_k$(), kr = bn($r); V < $r;) {
                    var qr = V;
                    kr[qr] = nr[qr] >= 1.2, V = V + 1 | 0;
                }
                var dr = kr, yr = a.get_size_woubt6_k$(), pr = Q(yr), lr = 0;
                if (lr < yr)
                    do {
                        var xr = lr;
                        lr = lr + 1 | 0;
                        var vr = (xr + 1 | 0) % a.get_size_woubt6_k$() | 0, or = a.get_c1px32_k$(vr).x_1 - a.get_c1px32_k$(xr).x_1, Mr = a.get_c1px32_k$(vr).y_1 - a.get_c1px32_k$(xr).y_1, Er = se(or, Mr), br = Y[xr], Ir = Er / 3, Tr = Math.min(br, Ir), Nr = Y[vr], Dr = Er / 3, jr = Math.min(Nr, Dr), Xr = dr[xr] ? Cn(a.get_c1px32_k$(xr), a.get_c1px32_k$(vr)) : m.get_c1px32_k$(xr), Fr = dr[vr] ? Cn(a.get_c1px32_k$(xr), a.get_c1px32_k$(vr)) : m.get_c1px32_k$(vr), Pr = new qn(a.get_c1px32_k$(xr), new ne(a.get_c1px32_k$(xr).x_1 + Xr.x_1 * Tr, a.get_c1px32_k$(xr).y_1 + Xr.y_1 * Tr), new ne(a.get_c1px32_k$(vr).x_1 - Fr.x_1 * jr, a.get_c1px32_k$(vr).y_1 - Fr.y_1 * jr), a.get_c1px32_k$(vr));
                        pr.add_utx5q5_k$(Pr);
                    } while (lr < yr);
                for (var Or = pr, Hr = wr(), Ur = new Int32Array(Or.get_size_woubt6_k$()), Vr = Or.iterator_jk1svi_k$(), Yr = 0; Vr.hasNext_bitz1p_k$();) {
                    var Qr = Yr;
                    Yr = Yr + 1 | 0;
                    var zr = Vr.next_20eer_k$();
                    Ur[Qr] = Hr.get_size_woubt6_k$();
                    var ve = fe(zr.p0__1, zr.c1__1) + fe(zr.c1__1, zr.c2__1) + fe(zr.c2__1, zr.p1__1), Zr = 1.25 * v, ie = 3 * v, Gr = _ * .08, ye = Math.min(ie, Gr), Lr = Math.max(Zr, ye), we = ve / Lr, Br = Math.ceil(we), Jr = Bt(te(Br), 6, 128), be = 0;
                    if (be < Jr)
                        do {
                            var le = be;
                            be = be + 1 | 0;
                            var oe = Cv(t, zr, le / Jr);
                            Hr.add_utx5q5_k$(oe);
                        } while (be < Jr);
                }
                if (Hr.get_size_woubt6_k$() < 3)
                    return at();
                for (var ze = 0, he = Hr.get_size_woubt6_k$(), Ae = new Float64Array(he); ze < he;) {
                    var qe = ze, Ne = Hr.get_c1px32_k$(((qe - 1 | 0) + Hr.get_size_woubt6_k$() | 0) % Hr.get_size_woubt6_k$() | 0), Ze = Hr.get_c1px32_k$(qe), He = Hr.get_c1px32_k$((qe + 1 | 0) % Hr.get_size_woubt6_k$() | 0), Ee = Ze.x_1 - Ne.x_1, Ue = Ze.y_1 - Ne.y_1, Le = He.x_1 - Ze.x_1, Je = He.y_1 - Ze.y_1, Te = se(Ee, Ue), Ve = De(Te, 1e-8), Be = se(Le, Je), et = De(Be, 1e-8), Ce = Lt((Ee * Le + Ue * Je) / (Ve * et), -1, 1), St = Math.acos(Ce), it = (Ve + et) * .5, We = St / it, rt;
                    if (We <= 1e-7)
                        rt = _;
                    else {
                        var $t = 6.8 * v / We;
                        rt = Math.sqrt($t);
                    }
                    var vt = rt, mt = 3.5 * v, Pt = _ / 12, Ht = Math.max(mt, Pt), ba = Lt(vt, Ht, _);
                    Ae[qe] = Lt(_ / ba, 1, 12), ze = ze + 1 | 0;
                }
                var fa = Ae, Ut = new Float64Array(Hr.get_size_woubt6_k$() + 1 | 0), Fe = 0, dt = Hr.get_size_woubt6_k$() - 1 | 0;
                if (Fe <= dt)
                    do {
                        var jt = Fe;
                        Fe = Fe + 1 | 0;
                        var Vt = (jt + 1 | 0) % Hr.get_size_woubt6_k$() | 0, yt = (fa[jt] + fa[Vt]) * .5;
                        Ut[jt + 1 | 0] = Ut[jt] + fe(Hr.get_c1px32_k$(jt), Hr.get_c1px32_k$(Vt)) * yt;
                    } while (Fe <= dt);
                var Rt = oa([0]), ha = 0, Xe = a.get_size_woubt6_k$() - 1 | 0;
                if (ha <= Xe)
                    do {
                        var za = ha;
                        ha = ha + 1 | 0, nr[za] >= .7 && Rt.plusAssign_b6hx6c_k$(Ur[za]);
                    } while (ha <= Xe);
                return jv(t, Hr, Ut, Rt.toList_edfyo7_k$(), _);
            }
            function C1(t, a, _, i) {
                for (var v = _, s = 0, u = 0; s < i && u < (a.get_size_woubt6_k$() - 1 | 0);) {
                    var $ = ((v - 1 | 0) + a.get_size_woubt6_k$() | 0) % a.get_size_woubt6_k$() | 0;
                    s = s + fe(a.get_c1px32_k$(v), a.get_c1px32_k$($)), v = $, u = u + 1 | 0;
                }
                var k = _, o = 0;
                for (u = 0; o < i && u < (a.get_size_woubt6_k$() - 1 | 0);) {
                    var p = (k + 1 | 0) % a.get_size_woubt6_k$() | 0;
                    o = o + fe(a.get_c1px32_k$(k), a.get_c1px32_k$(p)), k = p, u = u + 1 | 0;
                }
                var x = a.get_c1px32_k$(_), g = x.x_1 - a.get_c1px32_k$(v).x_1, c = x.y_1 - a.get_c1px32_k$(v).y_1, y = a.get_c1px32_k$(k).x_1 - x.x_1, b = a.get_c1px32_k$(k).y_1 - x.y_1, m = se(g, c), z = De(m, 1e-8), d = se(y, b), j = De(d, 1e-8), E = Lt((g * y + c * b) / (z * j), -1, 1);
                return Math.acos(E);
            }
            function jv(t, a, _, i, v) {
                var s = gv(_);
                if (s <= 1e-8)
                    return at();
                var u = wr(), $ = 0, k = 0, o = i.get_size_woubt6_k$() - 1 | 0;
                if (k <= o)
                    do {
                        var p = k;
                        k = k + 1 | 0;
                        var x = i.get_c1px32_k$(p), g = i.get_c1px32_k$((p + 1 | 0) % i.get_size_woubt6_k$() | 0), c = _[x], y = g > x ? _[g] : s + _[g], b = De(y - c, 1e-8), m = b / v, z = Math.ceil(m), d = t_(te(z), i.get_size_woubt6_k$() === 1 ? 3 : 1);
                        $ = $ + d | 0;
                        var j = 0, E = M(d, 2);
                        if (j < E)
                            do {
                                var C = j;
                                j = j + 1 | 0;
                                var A = c + b * C / M(d, 2), I = Fs(t, a, _, A);
                                u.add_utx5q5_k$(I);
                            } while (j < E);
                    } while (k <= o);
                if ($ > 480 && i.get_size_woubt6_k$() < 480) {
                    var R = $ / 480, S = Math.max(1.1, R);
                    return jv(t, a, _, i, v * S);
                }
                return u;
            }
            function Fs(t, a, _, i) {
                for (var v = gv(_), s = (i % v + v) % v, u = 0, $ = a.get_size_woubt6_k$() - 1 | 0; u < $;) {
                    var k = ((u + $ | 0) + 1 | 0) >>> 1 | 0;
                    _[k] <= s ? u = k : $ = k - 1 | 0;
                }
                var o = (u + 1 | 0) % a.get_size_woubt6_k$() | 0, p = De(_[u + 1 | 0] - _[u], 1e-8);
                return Qe(a.get_c1px32_k$(u), a.get_c1px32_k$(o), (s - _[u]) / p);
            }
            function En(t, a, _, i, v, s, u) {
                if (s = s === cr ? null : s, u = u === cr ? 1 : u, !C_(a))
                    return null;
                var $ = Ka(a_(a)), k = Os(t, a), o;
                if (k == null)
                    return null;
                o = k;
                for (var p = o, x = Q(hr(p, 10)), g = p.iterator_jk1svi_k$(); g.hasNext_bitz1p_k$();) {
                    var c = g.next_20eer_k$(), y = $.get_c1px32_k$(c);
                    x.add_utx5q5_k$(y);
                }
                var b = de(t, x), m;
                if (b == null)
                    m = null;
                else {
                    for (var z = Q(hr(b, 10)), d = b.iterator_jk1svi_k$(); d.hasNext_bitz1p_k$();) {
                        var j = d.next_20eer_k$(), E = new Me(p.get_c1px32_k$(j.a_1), p.get_c1px32_k$(j.b_1), p.get_c1px32_k$(j.c_1));
                        z.add_utx5q5_k$(E);
                    }
                    m = z;
                }
                var C = m, A = C == null ? null : Ka(C), I;
                if (A == null)
                    return null;
                I = A;
                for (var R = I, S = 0, L = Ui(), O = a.iterator_jk1svi_k$(); O.hasNext_bitz1p_k$();) {
                    var F = O.next_20eer_k$(), P = 0, U = F.get_size_woubt6_k$() - 1 | 0;
                    if (P <= U)
                        do {
                            var G = P;
                            P = P + 1 | 0;
                            var W = zt(S + G | 0, S + ((G + 1 | 0) % F.get_size_woubt6_k$() | 0) | 0);
                            L.add_utx5q5_k$(W);
                        } while (P <= U);
                    S = S + F.get_size_woubt6_k$() | 0;
                }
                for (var Z = _.iterator_jk1svi_k$(); Z.hasNext_bitz1p_k$();) {
                    var K = Z.next_20eer_k$(), Y;
                    if (_n(K, a)) {
                        var X;
                        r: {
                            var tr;
                            if (Wr(a, ee) ? tr = a.isEmpty_y1axqb_k$() : tr = !1, tr) {
                                X = !0;
                                break r;
                            }
                            for (var _r = a.iterator_jk1svi_k$(); _r.hasNext_bitz1p_k$();) {
                                var J = _r.next_20eer_k$();
                                if (!(R_(K, J) > u * u)) {
                                    X = !1;
                                    break r;
                                }
                            }
                            X = !0;
                        }
                        Y = X;
                    }
                    else
                        Y = !1;
                    Y && Tt(t, K, $, R);
                }
                for (var ir = 0, rr = a.iterator_jk1svi_k$(); rr.hasNext_bitz1p_k$();) {
                    var ar = rr.next_20eer_k$(), mr = ir;
                    ir = mr + ar.get_size_woubt6_k$() | 0;
                }
                var sr = ir, nr = I_(sr, s);
                _e(t, $, R, L, nr, v);
                var V = 512, $r = 0;
                if ($r < 4)
                    r: do {
                        if ($r = $r + 1 | 0, V <= 0)
                            break r;
                        var kr = Mv(t, $, R, L, i, V);
                        if (kr === 0)
                            break r;
                        V = V - kr | 0, _e(t, $, R, L, nr, v);
                    } while ($r < 4);
                if (v && !Av(t, $, R, L, nr))
                    return null;
                var qr;
                r: {
                    var dr;
                    if (Wr(R, ee) ? dr = R.isEmpty_y1axqb_k$() : dr = !1, dr) {
                        qr = !1;
                        break r;
                    }
                    for (var yr = R.iterator_jk1svi_k$(); yr.hasNext_bitz1p_k$();) {
                        var pr = yr.next_20eer_k$(), lr = je($.get_c1px32_k$(pr.a_1), $.get_c1px32_k$(pr.b_1), $.get_c1px32_k$(pr.c_1));
                        if (Math.abs(lr) <= 1e-8) {
                            qr = !0;
                            break r;
                        }
                    }
                    qr = !1;
                }
                if (qr)
                    return null;
                for (var xr = wr(), vr = R.iterator_jk1svi_k$(); vr.hasNext_bitz1p_k$();) {
                    var or = vr.next_20eer_k$(), Mr = nt(or);
                    Ie(xr, Mr);
                }
                for (var Er = new pt(xr), br = xv(Er), Ir, Tr = wv(), Nr = br.get_entries_p20ztl_k$().iterator_jk1svi_k$(); Nr.hasNext_bitz1p_k$();) {
                    var Dr = Nr.next_20eer_k$();
                    Dr.get_value_j01efc_k$() === 1 && Tr.put_4fpzoq_k$(Dr.get_key_18j28a_k$(), Dr.get_value_j01efc_k$());
                }
                if (!ce(Tr.get_keys_wop4xp_k$(), L))
                    Ir = !0;
                else {
                    var jr = br.get_values_ksazhn_k$(), Xr;
                    r: {
                        var Fr;
                        if (Wr(jr, ee) ? Fr = jr.isEmpty_y1axqb_k$() : Fr = !1, Fr) {
                            Xr = !1;
                            break r;
                        }
                        for (var Pr = jr.iterator_jk1svi_k$(); Pr.hasNext_bitz1p_k$();) {
                            var Or = Pr.next_20eer_k$();
                            if (!(1 <= Or && Or <= 2)) {
                                Xr = !0;
                                break r;
                            }
                        }
                        Xr = !1;
                    }
                    Ir = Xr;
                }
                return Ir || (($.get_size_woubt6_k$() - br.get_size_woubt6_k$() | 0) + R.get_size_woubt6_k$() | 0) !== (2 - a.get_size_woubt6_k$() | 0) ? null : new Xa($, R);
            }
            function Mv(t, a, _, i, v, s) {
                if (s <= 0)
                    return 0;
                var u = v * v * 1.72 * 1.72, $ = 0;
                r: for (; $ < s;) {
                    var k = Et(_), o = me(k, Na), p = qa(Aa(o, Ks(i))), x;
                    e: {
                        var g = p.iterator_jk1svi_k$();
                        if (!g.hasNext_bitz1p_k$()) {
                            x = null;
                            break e;
                        }
                        var c = g.next_20eer_k$();
                        if (!g.hasNext_bitz1p_k$()) {
                            x = c;
                            break e;
                        }
                        var y = c, b = Ke(a.get_c1px32_k$(y.low_1), a.get_c1px32_k$(y.high_1));
                        do {
                            var m = g.next_20eer_k$(), z = Ke(a.get_c1px32_k$(m.low_1), a.get_c1px32_k$(m.high_1));
                            Hi(b, z) < 0 && (c = m, b = z);
                        } while (g.hasNext_bitz1p_k$());
                        x = c;
                    }
                    var d = x, j;
                    if (d == null)
                        break r;
                    j = d;
                    var E = j, C = Ke(a.get_c1px32_k$(E.low_1), a.get_c1px32_k$(E.high_1));
                    if (C <= u)
                        break r;
                    var A = Qe(a.get_c1px32_k$(E.low_1), a.get_c1px32_k$(E.high_1), .5);
                    if (!Tt(t, A, a, _))
                        break r;
                    $ = $ + 1 | 0;
                }
                return $;
            }
            function Av(t, a, _, i, v) {
                for (;;) {
                    var s = Et(_), u = me(s, O1), $;
                    r: {
                        for (var k = u.iterator_jk1svi_k$(); k.hasNext_bitz1p_k$();) {
                            var o = k.next_20eer_k$();
                            if (v(o.low_1) && v(o.high_1) && !i.contains_aljjnj_k$(o)) {
                                $ = o;
                                break r;
                            }
                        }
                        $ = null;
                    }
                    var p = $, x;
                    if (p == null)
                        return !0;
                    x = p;
                    var g = x;
                    if (!bt(t, g, a, _))
                        return !1;
                }
            }
            function bt(t, a, _, i) {
                var v = ke(Qe(_.get_c1px32_k$(a.low_1), _.get_c1px32_k$(a.high_1), .5)), s;
                r: {
                    var u;
                    if (Wr(_, ee) ? u = _.isEmpty_y1axqb_k$() : u = !1, u) {
                        s = !1;
                        break r;
                    }
                    for (var $ = _.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                        var k = $.next_20eer_k$();
                        if (Ke(k, v) < 1e-8) {
                            s = !0;
                            break r;
                        }
                    }
                    s = !1;
                }
                if (s)
                    return !1;
                var o = Ye(i), p = wr(), x = o.first_1, g = o.last_1;
                if (x <= g)
                    do {
                        var c = x;
                        x = x + 1 | 0;
                        var y = c;
                        nt(i.get_c1px32_k$(y)).contains_aljjnj_k$(a) && p.add_utx5q5_k$(c);
                    } while (c !== g);
                var b = p;
                if (b.isEmpty_y1axqb_k$())
                    return !1;
                for (var m = _.get_size_woubt6_k$(), z = wr(), d = b.iterator_jk1svi_k$(); d.hasNext_bitz1p_k$();) {
                    var j = d.next_20eer_k$(), E = k_(i.get_c1px32_k$(j), a), C = wt([new Me(a.low_1, m, E), new Me(m, a.high_1, E)]);
                    Ie(z, C);
                }
                var A = z;
                _.add_utx5q5_k$(v);
                var I;
                r: {
                    var R;
                    if (Wr(A, ee) ? R = A.isEmpty_y1axqb_k$() : R = !1, R) {
                        I = !1;
                        break r;
                    }
                    for (var S = A.iterator_jk1svi_k$(); S.hasNext_bitz1p_k$();) {
                        var L = S.next_20eer_k$(), O = je(_.get_c1px32_k$(L.a_1), _.get_c1px32_k$(L.b_1), _.get_c1px32_k$(L.c_1));
                        if (Math.abs(O) < 1e-5) {
                            I = !0;
                            break r;
                        }
                    }
                    I = !1;
                }
                if (I)
                    return _.removeAt_6niowx_k$(m), !1;
                for (var F = la(b).iterator_jk1svi_k$(); F.hasNext_bitz1p_k$();) {
                    var P = F.next_20eer_k$();
                    i.removeAt_6niowx_k$(P);
                }
                return Ie(i, A), !0;
            }
            function de(t, a) {
                if (a.get_size_woubt6_k$() < 3)
                    return null;
                var _ = $_(a) >= 0 ? 1 : -1, i = Es(Ye(a)), v = wr(), s = M(a.get_size_woubt6_k$(), a.get_size_woubt6_k$()), u = 0;
                r: for (;;) {
                    var $;
                    if (i.get_size_woubt6_k$() > 3) {
                        var k = s;
                        s = k - 1 | 0, $ = k > 0;
                    }
                    else
                        $ = !1;
                    if (!$)
                        break r;
                    var o = !1, p = 0, x = i.get_size_woubt6_k$() - 1 | 0;
                    if (p <= x)
                        e: do {
                            var g = p;
                            p = p + 1 | 0;
                            var c = (u + g | 0) % i.get_size_woubt6_k$() | 0, y = i.get_c1px32_k$(((c - 1 | 0) + i.get_size_woubt6_k$() | 0) % i.get_size_woubt6_k$() | 0), b = i.get_c1px32_k$(c), m = i.get_c1px32_k$((c + 1 | 0) % i.get_size_woubt6_k$() | 0);
                            if (je(a.get_c1px32_k$(y), a.get_c1px32_k$(b), a.get_c1px32_k$(m)) * _ <= 1e-8)
                                continue e;
                            var z = !1, d = i.iterator_jk1svi_k$();
                            t: for (; d.hasNext_bitz1p_k$();) {
                                var j = d.next_20eer_k$();
                                if (a.get_c1px32_k$(j).equals(a.get_c1px32_k$(y)) || a.get_c1px32_k$(j).equals(a.get_c1px32_k$(b)) || a.get_c1px32_k$(j).equals(a.get_c1px32_k$(m)))
                                    continue t;
                                if (Uv(a.get_c1px32_k$(j), a.get_c1px32_k$(y), a.get_c1px32_k$(b), a.get_c1px32_k$(m))) {
                                    z = !0;
                                    break t;
                                }
                            }
                            if (z)
                                continue e;
                            var E = new Me(y, b, m);
                            v.add_utx5q5_k$(E), i.removeAt_6niowx_k$(c), u = ((c - 1 | 0) + i.get_size_woubt6_k$() | 0) % i.get_size_woubt6_k$() | 0, o = !0;
                            break e;
                        } while (p <= x);
                    if (!o)
                        return null;
                }
                var C;
                if (i.get_size_woubt6_k$() === 3) {
                    var A = je(a.get_c1px32_k$(i.get_c1px32_k$(0)), a.get_c1px32_k$(i.get_c1px32_k$(1)), a.get_c1px32_k$(i.get_c1px32_k$(2)));
                    C = Math.abs(A) > 1e-8;
                }
                else
                    C = !1;
                if (C) {
                    var I = new Me(i.get_c1px32_k$(0), i.get_c1px32_k$(1), i.get_c1px32_k$(2));
                    v.add_utx5q5_k$(I);
                }
                var R;
                return v.isEmpty_y1axqb_k$() ? R = null : R = v, R;
            }
            function Tt(t, a, _, i) {
                var v = ke(a), s;
                r: {
                    var u;
                    if (Wr(_, ee) ? u = _.isEmpty_y1axqb_k$() : u = !1, u) {
                        s = !1;
                        break r;
                    }
                    for (var $ = _.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                        var k = $.next_20eer_k$();
                        if (Ke(k, v) < 1e-8) {
                            s = !0;
                            break r;
                        }
                    }
                    s = !1;
                }
                if (s)
                    return !1;
                var o;
                r: {
                    for (var p = 0, x = i.iterator_jk1svi_k$(); x.hasNext_bitz1p_k$();) {
                        var g = x.next_20eer_k$();
                        if (Uv(v, _.get_c1px32_k$(g.a_1), _.get_c1px32_k$(g.b_1), _.get_c1px32_k$(g.c_1))) {
                            o = p;
                            break r;
                        }
                        p = p + 1 | 0;
                    }
                    o = -1;
                }
                var c = o;
                if (c < 0)
                    return !1;
                var y = i.get_c1px32_k$(c), b = nt(y), m;
                r: {
                    for (var z = b.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var d = z.next_20eer_k$();
                        if (S_(v, _.get_c1px32_k$(d.low_1), _.get_c1px32_k$(d.high_1))) {
                            m = d;
                            break r;
                        }
                    }
                    m = null;
                }
                var j = m, E = _.get_size_woubt6_k$();
                if (j == null) {
                    var C;
                    r: {
                        var A;
                        if (Wr(b, ee) ? A = b.isEmpty_y1axqb_k$() : A = !1, A) {
                            C = !1;
                            break r;
                        }
                        for (var I = b.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                            var R = I.next_20eer_k$(), S = je(_.get_c1px32_k$(R.low_1), _.get_c1px32_k$(R.high_1), v);
                            if (Math.abs(S) < 1e-5) {
                                C = !0;
                                break r;
                            }
                        }
                        C = !1;
                    }
                    if (C)
                        return !1;
                    _.add_utx5q5_k$(v), i.removeAt_6niowx_k$(c);
                    var L = new Me(y.a_1, y.b_1, E);
                    i.add_utx5q5_k$(L);
                    var O = new Me(y.b_1, y.c_1, E);
                    i.add_utx5q5_k$(O);
                    var F = new Me(y.c_1, y.a_1, E);
                    return i.add_utx5q5_k$(F), !0;
                }
                var P = Ye(i), U = wr(), G = P.first_1, W = P.last_1;
                if (G <= W)
                    do {
                        var Z = G;
                        G = G + 1 | 0;
                        var K = Z;
                        nt(i.get_c1px32_k$(K)).contains_aljjnj_k$(j) && U.add_utx5q5_k$(Z);
                    } while (Z !== W);
                for (var Y = U, X = Q(hr(Y, 10)), tr = Y.iterator_jk1svi_k$(); tr.hasNext_bitz1p_k$();) {
                    var _r = tr.next_20eer_k$(), J = i.get_c1px32_k$(_r);
                    X.add_utx5q5_k$(J);
                }
                var ir = X, rr;
                r: {
                    var ar;
                    if (Wr(ir, ee) ? ar = ir.isEmpty_y1axqb_k$() : ar = !1, ar) {
                        rr = !1;
                        break r;
                    }
                    for (var mr = ir.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                        var sr = mr.next_20eer_k$(), nr = _.get_c1px32_k$(k_(sr, j)), V, $r = je(_.get_c1px32_k$(j.low_1), v, nr);
                        if (Math.abs($r) < 1e-5)
                            V = !0;
                        else {
                            var kr = je(v, _.get_c1px32_k$(j.high_1), nr);
                            V = Math.abs(kr) < 1e-5;
                        }
                        if (V) {
                            rr = !0;
                            break r;
                        }
                    }
                    rr = !1;
                }
                if (rr)
                    return !1;
                _.add_utx5q5_k$(v);
                for (var qr = la(Y).iterator_jk1svi_k$(); qr.hasNext_bitz1p_k$();) {
                    var dr = qr.next_20eer_k$();
                    i.removeAt_6niowx_k$(dr);
                }
                for (var yr = ir.iterator_jk1svi_k$(); yr.hasNext_bitz1p_k$();) {
                    var pr = yr.next_20eer_k$(), lr = k_(pr, j), xr = new Me(j.low_1, E, lr);
                    i.add_utx5q5_k$(xr);
                    var vr = new Me(E, j.high_1, lr);
                    i.add_utx5q5_k$(vr);
                }
                return !0;
            }
            function _e(t, a, _, i, v, s) {
                var u;
                v === cr ? u = Bs : u = v, v = u, s = s === cr ? !1 : s;
                for (var $ = Bt(M(_.get_size_woubt6_k$(), 2), 32, 512), k = new xi(i.get_size_woubt6_k$()), o = i.iterator_jk1svi_k$(); o.hasNext_bitz1p_k$();) {
                    var p = o.next_20eer_k$();
                    k.add_47dnct_k$(Ji(t, p.low_1, p.high_1));
                }
                var x = 0;
                if (x < $)
                    do {
                        x = x + 1 | 0;
                        var g = _.get_size_woubt6_k$(), c = new xi(M(g, 3)), y = new Int32Array(M(g, 3)), b = new Int32Array(M(g, 3)), m = new Int32Array(M(g, 3)), z = new Int32Array(M(g, 3)), d = new Int32Array(M(g, 3)), j = 0;
                        if (j < g)
                            do {
                                var E = j;
                                j = j + 1 | 0;
                                var C = _.get_c1px32_k$(E), A = 0;
                                if (A < 3)
                                    do {
                                        var I = A;
                                        A = A + 1 | 0;
                                        var R;
                                        switch (I) {
                                            case 0:
                                                R = C.a_1;
                                                break;
                                            case 1:
                                                R = C.b_1;
                                                break;
                                            default:
                                                R = C.c_1;
                                                break;
                                        }
                                        var S;
                                        switch (I) {
                                            case 0:
                                                S = C.b_1;
                                                break;
                                            case 1:
                                                S = C.c_1;
                                                break;
                                            default:
                                                S = C.a_1;
                                                break;
                                        }
                                        var L = R, O = S, F = Math.min(L, O), P = R, U = S, G = Math.max(P, U), W = c.add_47dnct_k$(Ji(pe, F, G));
                                        d[W] === 0 ? (y[W] = F, b[W] = G, m[W] = E) : d[W] === 1 && (z[W] = E), d[W] = d[W] + 1 | 0;
                                    } while (A < 3);
                            } while (j < g);
                        var Z = bn(g), K = 0, Y = 0, X = c.size_1;
                        if (Y < X)
                            r: do {
                                var tr = Y;
                                if (Y = Y + 1 | 0, d[tr] !== 2 || k.contains_f9h079_k$(Ji(pe, y[tr], b[tr])))
                                    continue r;
                                var _r = new h_(y[tr], b[tr]), J = m[tr], ir = z[tr];
                                if (Z[J] || Z[ir])
                                    continue r;
                                var rr = k_(_.get_c1px32_k$(J), _r), ar = k_(_.get_c1px32_k$(ir), _r);
                                if (rr === ar)
                                    continue r;
                                var mr = pe, sr = Math.min(rr, ar), nr = Math.max(rr, ar), V = Ji(mr, sr, nr);
                                if (k.contains_f9h079_k$(V) || c.contains_f9h079_k$(V))
                                    continue r;
                                var $r, kr;
                                if (s ? kr = v(Math.min(rr, ar)) : kr = !1, kr ? $r = v(Math.max(rr, ar)) : $r = !1, $r || !S1(pe, _r, rr, ar, a))
                                    continue r;
                                var qr = s && v(_r.low_1) && v(_r.high_1);
                                if (!qr && !Ps(pe, a.get_c1px32_k$(ar), _r.low_1, _r.high_1, rr, a))
                                    continue r;
                                _.set_82063s_k$(J, new Me(rr, ar, _r.low_1)), _.set_82063s_k$(ir, new Me(ar, rr, _r.high_1)), Z[J] = !0, Z[ir] = !0, K = K + 1 | 0;
                            } while (Y < X);
                        if (K === 0)
                            return qt;
                    } while (x < $);
            }
            function Ji(t, a, _) { return Q_(ut(ae(a), 32), m_(ae(_), new gt(-1, 0))); }
            function xi(t) {
                this.keys_1 = X_(oi(this, t));
                for (var a = this, _ = 0, i = this.keys_1.length, v = new Int32Array(i); _ < i;)
                    v[_] = -1, _ = _ + 1 | 0;
                a.ids_1 = v, this.size_1 = 0;
            }
            T(xi).add_47dnct_k$ = function (t) {
                M(this.size_1 + 1 | 0, 2) > this.keys_1.length && E1(this);
                var a = J_(this, t, this.keys_1, this.ids_1);
                if (this.ids_1[a] >= 0)
                    return this.ids_1[a];
                this.keys_1[a] = t, this.ids_1[a] = this.size_1;
                var _ = this.size_1;
                return this.size_1 = _ + 1 | 0, _;
            }, T(xi).contains_f9h079_k$ = function (t) { return this.ids_1[J_(this, t, this.keys_1, this.ids_1)] >= 0; };
            function S1(t, a, _, i, v) { var s = je(v.get_c1px32_k$(a.low_1), v.get_c1px32_k$(a.high_1), v.get_c1px32_k$(_)), u = je(v.get_c1px32_k$(a.low_1), v.get_c1px32_k$(a.high_1), v.get_c1px32_k$(i)), $ = je(v.get_c1px32_k$(_), v.get_c1px32_k$(i), v.get_c1px32_k$(a.low_1)), k = je(v.get_c1px32_k$(_), v.get_c1px32_k$(i), v.get_c1px32_k$(a.high_1)); return s * u < -1e-8 && $ * k < -1e-8; }
            function Ps(t, a, _, i, v, s) {
                var u = s.get_c1px32_k$(_), $ = s.get_c1px32_k$(i), k = s.get_c1px32_k$(v), o = 2 * (u.x_1 * ($.y_1 - k.y_1) + $.x_1 * (k.y_1 - u.y_1) + k.x_1 * (u.y_1 - $.y_1));
                if (Math.abs(o) < 1e-8)
                    return !1;
                var p = u.x_1 * u.x_1 + u.y_1 * u.y_1, x = $.x_1 * $.x_1 + $.y_1 * $.y_1, g = k.x_1 * k.x_1 + k.y_1 * k.y_1, c = (p * ($.y_1 - k.y_1) + x * (k.y_1 - u.y_1) + g * (u.y_1 - $.y_1)) / o, y = (p * (k.x_1 - $.x_1) + x * (u.x_1 - k.x_1) + g * ($.x_1 - u.x_1)) / o, b = Ke(new ne(c, y), u), m = Ke(new ne(c, y), a), z = b * 1e-10;
                return m < b - Math.max(1e-7, z);
            }
            function Hs(t, a, _) {
                for (var i = wr(), v = _ * .8660254037844386, s = 0, u = a.height_1 * .5, $ = v * .5, k = Math.min(u, $); k < a.height_1;) {
                    for (var o = _ * .5 + ((s & 1) === 0 ? 0 : _ * .5); o < a.width_1;) {
                        var p = o, x = Math.floor(p), g = te(x), c = k, y = Math.floor(c);
                        if (a.isSolid_2dxgyn_k$(g, te(y))) {
                            var b = new ne(o, k);
                            i.add_utx5q5_k$(b);
                        }
                        o = o + _;
                    }
                    s = s + 1 | 0, k = k + v;
                }
                return i;
            }
            function In(t, a, _) { this.point_1 = t, this.radius_1 = a, this.priority_1 = _; }
            T(In).toString = function () { return "FillCandidate(point=" + this.point_1.toString() + ", radius=" + this.radius_1 + ", priority=" + this.priority_1 + ")"; }, T(In).hashCode = function () { var t = this.point_1.hashCode(); return t = M(t, 31) + na(this.radius_1) | 0, t = M(t, 31) + na(this.priority_1) | 0, t; }, T(In).equals = function (t) { return this === t ? !0 : !(!(t instanceof In) || !this.point_1.equals(t.point_1) || !ce(this.radius_1, t.radius_1) || !ce(this.priority_1, t.priority_1)); };
            function qv(t, a) { var _; Kr(a) ? _ = a : _ = null; var i = _; return Gi(i ?? 2, N_().edgeRatio_1); }
            function Ev(t, a) { var _; Kr(a) ? _ = a : _ = null; var i = _; return Gi(i ?? 1, N_().gradation_1); }
            function Iv(t, a, _, i) { var v = (M(a, 521288629) + M(_, 1597334677) | 0) + M(i, 73244475) | 0; return v = M(v ^ (v >>> 16 | 0), 73244475), v = M(v ^ (v >>> 16 | 0), 73244475), j_(m_(ae(v ^ (v >>> 16 | 0)), new gt(-1, 0))) / 4294967296; }
            function Nv(t, a, _, i, v) {
                for (var s = wr(), u = a.iterator_jk1svi_k$(); u.hasNext_bitz1p_k$();) {
                    var $ = u.next_20eer_k$(), k = Ye($), o = Q(hr(k, 10)), p = k.first_1, x = k.last_1;
                    if (p <= x)
                        do {
                            var g = p;
                            p = p + 1 | 0;
                            var c = g, y = fe($.get_c1px32_k$(c), $.get_c1px32_k$((c + 1 | 0) % $.get_size_woubt6_k$() | 0));
                            o.add_utx5q5_k$(y);
                        } while (g !== x);
                    var b = o;
                    Ie(s, b);
                }
                var m = ka(s), z = De(m.get_c1px32_k$(m.get_size_woubt6_k$() / 2 | 0), 2 * v), d = z * qv(t, _.edgeRatio_1), j = 4 * v, E = 4 * v, C = Math.max(E, i), A = Lt(d, j, C), I = Ev(t, _.gradation_1), R = _.jitter_1, S;
                Kr(R) ? S = R : S = null;
                var L = S, O = Gi(L ?? .45, N_().jitter_1), F = A * .8660254037844386, P = new l_(a, A), U = a_(a), G = A * .72, W = wr(), Z = U.iterator_jk1svi_k$();
                if (!Z.hasNext_bitz1p_k$())
                    throw Pe();
                for (var K = Z.next_20eer_k$().y_1; Z.hasNext_bitz1p_k$();) {
                    var Y = Z.next_20eer_k$().y_1, X = K;
                    K = Math.min(X, Y);
                }
                var tr = K / G, _r = Math.floor(tr), J = te(_r), ir = U.iterator_jk1svi_k$();
                if (!ir.hasNext_bitz1p_k$())
                    throw Pe();
                for (var rr = ir.next_20eer_k$().y_1; ir.hasNext_bitz1p_k$();) {
                    var ar = ir.next_20eer_k$().y_1, mr = rr;
                    rr = Math.max(mr, ar);
                }
                var sr = rr / G, nr = Math.ceil(sr), V = te(nr);
                if (J <= V)
                    do {
                        var $r = J;
                        J = J + 1 | 0;
                        var kr = U.iterator_jk1svi_k$();
                        if (!kr.hasNext_bitz1p_k$())
                            throw Pe();
                        for (var qr = kr.next_20eer_k$().x_1; kr.hasNext_bitz1p_k$();) {
                            var dr = kr.next_20eer_k$().x_1, yr = qr;
                            qr = Math.min(yr, dr);
                        }
                        var pr = qr / G, lr = Math.floor(pr), xr = te(lr), vr = U.iterator_jk1svi_k$();
                        if (!vr.hasNext_bitz1p_k$())
                            throw Pe();
                        for (var or = vr.next_20eer_k$().x_1; vr.hasNext_bitz1p_k$();) {
                            var Mr = vr.next_20eer_k$().x_1, Er = or;
                            or = Math.max(Er, Mr);
                        }
                        var br = or / G, Ir = Math.ceil(br), Tr = te(Ir);
                        if (xr <= Tr)
                            r: do {
                                var Nr = xr;
                                xr = xr + 1 | 0;
                                var Dr = (Nr + .5 + (Iv(t, Nr, $r, 1) - .5) * O) * G, jr = ($r + .5 + (Iv(t, Nr, $r, 2) - .5) * O) * G, Xr = new ne(Dr, jr);
                                if (!_n(Xr, a))
                                    continue r;
                                var Fr = P.distance_enor6e_k$(Xr);
                                if (Fr < F * .8)
                                    continue r;
                                var Pr = Fr - F, Or = A + I * Math.max(0, Pr), Hr = Math.max(A, i), Ur = Lt(Or, A, Hr), Vr = new In(Xr, Ur, Iv(t, Nr, $r, 3));
                                W.add_utx5q5_k$(Vr);
                            } while (Nr !== Tr);
                    } while ($r !== V);
                var Yr = A / 1.4142135623730951, Qr = Math.max(A, i) / Yr, zr = Math.ceil(Qr), ve = te(zr) + 1 | 0, Zr = wr(), ie = Ba(), Gr = Ws, ye = new E_(Gr), Lr = L1(ye), we = new E_(Lr), Br = g1(W, we).iterator_jk1svi_k$();
                r: for (; Br.hasNext_bitz1p_k$();) {
                    var Jr = Br.next_20eer_k$();
                    if (Zr.get_size_woubt6_k$() >= 1200)
                        break r;
                    var be = Jr.point_1.x_1 / Yr, le = Math.floor(be), oe = te(le), ze = Jr.point_1.y_1 / Yr, he = Math.floor(ze), Ae = te(he), qe = !0, Ne = -ve | 0;
                    if (Ne <= ve)
                        do {
                            var Ze = Ne;
                            Ne = Ne + 1 | 0;
                            var He = -ve | 0;
                            if (He <= ve)
                                do {
                                    var Ee = He;
                                    He = He + 1 | 0;
                                    for (var Ue = ie.get_wei43m_k$(Sn(oe + Ee | 0, Ae + Ze | 0)), Le = (Ue ?? at()).iterator_jk1svi_k$(); Le.hasNext_bitz1p_k$();) {
                                        var Je = Le.next_20eer_k$(), Te = Zr.get_c1px32_k$(Je), Ve = (Jr.radius_1 + Te.radius_1) * .5;
                                        Ke(Jr.point_1, Te.point_1) < Ve * Ve && (qe = !1);
                                    }
                                } while (Ee !== ve);
                        } while (Ze !== ve);
                    if (!qe)
                        continue r;
                    var Be = Sn(oe, Ae), et = ie.get_wei43m_k$(Be), Ce;
                    if (et == null) {
                        var St = wr();
                        ie.put_4fpzoq_k$(Be, St), Ce = St;
                    }
                    else
                        Ce = et;
                    var it = Ce, We = Zr.get_size_woubt6_k$();
                    it.add_utx5q5_k$(We), Zr.add_utx5q5_k$(Jr);
                }
                for (var rt = Q(hr(Zr, 10)), $t = Zr.iterator_jk1svi_k$(); $t.hasNext_bitz1p_k$();) {
                    var vt = $t.next_20eer_k$(), mt = vt.point_1;
                    rt.add_utx5q5_k$(mt);
                }
                return rt;
            }
            function Cv(t, a, _) { var i = 1 - _, v = i * i * i, s = 3 * i * i * _, u = 3 * i * _ * _, $ = _ * _ * _; return new ne(a.p0__1.x_1 * v + a.c1__1.x_1 * s + a.c2__1.x_1 * u + a.p1__1.x_1 * $, a.p0__1.y_1 * v + a.c1__1.y_1 * s + a.c2__1.y_1 * u + a.p1__1.y_1 * $); }
            function ue(t, a) {
                var _ = 0, i = a.length / 2 | 0, v = 0;
                if (v < i)
                    do {
                        var s = v;
                        v = v + 1 | 0;
                        var u = (s + 1 | 0) % i | 0;
                        _ = _ + (a[M(s, 2)] * a[M(u, 2) + 1 | 0] - a[M(u, 2)] * a[M(s, 2) + 1 | 0]);
                    } while (v < i);
                var $ = _;
                return Math.abs($) * .5;
            }
            function h(t) { this.function_1 = t; }
            T(h).compare_bczr_k$ = function (t, a) { return this.function_1(t, a); }, T(h).compare = function (t, a) { return this.compare_bczr_k$(t, a); }, T(h).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, T(h).equals = function (t) {
                var a;
                if (t != null && Wr(t, ki)) {
                    var _;
                    t != null && Wr(t, $i) ? _ = ce(this.getFunctionDelegate_jtodtf_k$(), t.getFunctionDelegate_jtodtf_k$()) : _ = !1, a = _;
                }
                else
                    a = !1;
                return a;
            }, T(h).hashCode = function () { return st(this.getFunctionDelegate_jtodtf_k$()); };
            function E_(t) { this.function_1 = t; }
            T(E_).compare_bczr_k$ = function (t, a) { return this.function_1(t, a); }, T(E_).compare = function (t, a) { return this.compare_bczr_k$(t, a); }, T(E_).getFunctionDelegate_jtodtf_k$ = function () { return this.function_1; }, T(E_).equals = function (t) {
                var a;
                if (t != null && Wr(t, ki)) {
                    var _;
                    t != null && Wr(t, $i) ? _ = ce(this.getFunctionDelegate_jtodtf_k$(), t.getFunctionDelegate_jtodtf_k$()) : _ = !1, a = _;
                }
                else
                    a = !1;
                return a;
            }, T(E_).hashCode = function () { return st(this.getFunctionDelegate_jtodtf_k$()); };
            function Sv(t) { var a = qv(pe, t.edgeRatio_1), _ = Ev(pe, t.gradation_1), i = q1, v = t.angle_1, s; Kr(v) ? s = v : s = null; var u = s; return new Jv(a, _, i.toRadians_sjqwz3_k$(Gi(u ?? 0, N_().angle_1))); }
            function V_(t, a, _, i) {
                i = i === cr ? !1 : i;
                for (var v = _.boundaries_1, s = Q(hr(v, 10)), u = v.iterator_jk1svi_k$(); u.hasNext_bitz1p_k$();) {
                    for (var $ = u.next_20eer_k$(), k = Q($.length), o = 0, p = $.length; o < p;) {
                        var x = $[o];
                        o = o + 1 | 0;
                        var g = _.mesh_1.points_1.get_c1px32_k$(x);
                        k.add_utx5q5_k$(g);
                    }
                    s.add_utx5q5_k$(k);
                }
                var c = s, y, b;
                r: {
                    var m;
                    if (Wr(t, ee) ? m = t.isEmpty_y1axqb_k$() : m = !1, m) {
                        b = !0;
                        break r;
                    }
                    for (var z = t.iterator_jk1svi_k$(); z.hasNext_bitz1p_k$();) {
                        var d = z.next_20eer_k$();
                        if (zv(pe, c, d.raw_1, i) || zv(pe, c, d.guides_1, i)) {
                            b = !1;
                            break r;
                        }
                    }
                    b = !0;
                }
                if (b) {
                    var j;
                    r: {
                        var E;
                        if (Wr(a, ee) ? E = a.isEmpty_y1axqb_k$() : E = !1, E) {
                            j = !0;
                            break r;
                        }
                        for (var C = a.iterator_jk1svi_k$(); C.hasNext_bitz1p_k$();) {
                            for (var A = C.next_20eer_k$(), I = pe, R = A.boundaries_1, S = Q(hr(R, 10)), L = R.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                                for (var O = L.next_20eer_k$(), F = Q(O.length), P = 0, U = O.length; P < U;) {
                                    var G = O[P];
                                    P = P + 1 | 0;
                                    var W = A.mesh_1.points_1.get_c1px32_k$(G);
                                    F.add_utx5q5_k$(W);
                                }
                                S.add_utx5q5_k$(F);
                            }
                            if (zv(I, c, S, i)) {
                                j = !1;
                                break r;
                            }
                        }
                        j = !0;
                    }
                    y = j;
                }
                else
                    y = !1;
                return y;
            }
            function Nn(t, a) {
                for (var _ = Q(hr(a, 10)), i = a.iterator_jk1svi_k$(); i.hasNext_bitz1p_k$();) {
                    for (var v = i.next_20eer_k$(), s = 0, u = v.length, $ = new Int32Array(u); s < u;) {
                        var k = s;
                        $[k] = v[k] + t | 0, s = s + 1 | 0;
                    }
                    _.add_utx5q5_k$($);
                }
                return _;
            }
            function R1(t, a) {
                var _;
                if (_n(t, a)) {
                    var i;
                    r: {
                        var v;
                        if (Wr(a, ee) ? v = a.isEmpty_y1axqb_k$() : v = !1, v) {
                            i = !0;
                            break r;
                        }
                        for (var s = a.iterator_jk1svi_k$(); s.hasNext_bitz1p_k$();) {
                            var u = s.next_20eer_k$();
                            if (!(R_(t, u) > 1e-12)) {
                                i = !1;
                                break r;
                            }
                        }
                        i = !0;
                    }
                    _ = i;
                }
                else
                    _ = !1;
                return _;
            }
            function D1(t, a) {
                var _ = wr(), i = 0, v = t.get_size_woubt6_k$() - 1 | 0;
                if (i <= v)
                    r: do {
                        var s = i;
                        i = i + 1 | 0;
                        var u = t.get_c1px32_k$(s), $ = t.get_c1px32_k$((s + 1 | 0) % t.get_size_woubt6_k$() | 0), k, o = u.x_1, p = $.x_1;
                        if (a < Math.min(o, p) - 1e-7)
                            k = !0;
                        else {
                            var x = u.x_1, g = $.x_1;
                            k = a > Math.max(x, g) + 1e-7;
                        }
                        if (k)
                            continue r;
                        var c = u.x_1 - $.x_1;
                        if (Math.abs(c) < 1e-8) {
                            var y = u.y_1;
                            _.add_utx5q5_k$(y);
                            var b = $.y_1;
                            _.add_utx5q5_k$(b);
                        }
                        else {
                            var m = u.y_1 + Lt((a - u.x_1) / ($.x_1 - u.x_1), 0, 1) * ($.y_1 - u.y_1);
                            _.add_utx5q5_k$(m);
                        }
                    } while (i <= v);
                for (var z = wr(), d = ka(_).iterator_jk1svi_k$(); d.hasNext_bitz1p_k$();) {
                    var j = d.next_20eer_k$();
                    (z.isEmpty_y1axqb_k$() || j - ui(z) > 1e-6) && z.add_utx5q5_k$(j);
                }
                return z;
            }
            function _t(t) { return function (a) { return a < t; }; }
            function It(t) { this.$this_1 = t; }
            T(It).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, T(It).keyOf_qdhuon_k$ = function (t) { return t; }, T(It).keyOf_d1fr09_k$ = function (t) { return this.keyOf_qdhuon_k$(t); };
            function gi(t, a, _, i) { var v = pe, s = a == null ? null : a.interior_1, u = s ?? at(), $ = En(v, t, u, _.spacing_1, i, cr, _.unit_1); return $ ?? En(pe, t, at(), _.spacing_1, i, cr, _.unit_1); }
            function ur(t, a) { return function (_) { return _ < t.get_size_woubt6_k$() && t.get_c1px32_k$(_) < a; }; }
            function rn(t) { this.$this_1 = t; }
            T(rn).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, T(rn).keyOf_qdhuon_k$ = function (t) { return t; }, T(rn).keyOf_d1fr09_k$ = function (t) { return this.keyOf_qdhuon_k$(t); };
            function Us(t) {
                return function (a, _) {
                    var i = _.iterator_jk1svi_k$();
                    if (!i.hasNext_bitz1p_k$())
                        throw Pe();
                    for (var v = i.next_20eer_k$(), s = t.get_c1px32_k$(v).x_1; i.hasNext_bitz1p_k$();) {
                        var u = i.next_20eer_k$(), $ = t.get_c1px32_k$(u).x_1, k = s;
                        s = Math.max(k, $);
                    }
                    var o = s, p = a.iterator_jk1svi_k$();
                    if (!p.hasNext_bitz1p_k$())
                        throw Pe();
                    for (var x = p.next_20eer_k$(), g = t.get_c1px32_k$(x).x_1; p.hasNext_bitz1p_k$();) {
                        var c = p.next_20eer_k$(), y = t.get_c1px32_k$(c).x_1, b = g;
                        g = Math.max(b, y);
                    }
                    var m = g;
                    return Ki(o, m);
                };
            }
            function Gs(t, a) { return function (_, i) { var v = Ke(t, a.get_c1px32_k$(_)), s = Ke(t, a.get_c1px32_k$(i)); return Ki(v, s); }; }
            function Cn(t, a) { var _ = a.x_1 - t.x_1, i = a.y_1 - t.y_1, v = se(_, i), s = De(v, 1e-8); return new ne((a.x_1 - t.x_1) / s, (a.y_1 - t.y_1) / s); }
            function I_(t, a) { return function (_) { return _ < t && (a == null || a[_]); }; }
            function pt(t) { this.$this_1 = t; }
            T(pt).sourceIterator_2zqxcn_k$ = function () { return this.$this_1.iterator_jk1svi_k$(); }, T(pt).keyOf_qdhuon_k$ = function (t) { return t; }, T(pt).keyOf_d1fr09_k$ = function (t) { return this.keyOf_qdhuon_k$(t); };
            function Na(t) { return Et(nt(t)); }
            function Ks(t) { return function (a) { return !t.contains_aljjnj_k$(a); }; }
            function O1(t) { return Et(nt(t)); }
            function Bs(t) { return !1; }
            function Sn(t, a) { return Is(ut(ae(t), 32), m_(ae(a), new gt(-1, 0))); }
            function Ws(t, a) { var _ = t.radius_1, i = a.radius_1; return Ki(_, i); }
            function L1(t) {
                return function (a, _) {
                    var i = t.compare(a, _), v;
                    if (i !== 0)
                        v = i;
                    else {
                        var s = a.priority_1, u = _.priority_1;
                        v = Ki(s, u);
                    }
                    return v;
                };
            }
            function Rn() { this.FILTER_PASSES_1 = 2, this.FILTER_MAX_OFFSET_1 = .55, this.CURVE_CHORD_ERROR_1 = .85, this.MAX_CONTOUR_FAN_1 = 4, this.POISSON_RIM_TOLERANCE_1 = .8, this.SQRT3_2__1 = .8660254037844386, this.FAN_REPAIR_PASSES_1 = 3, this.CORNER_TURN_1 = 1.2, this.MAX_CURVE_DENSITY_1 = 12, this.MAX_BOUNDARY_POINTS_PER_LOOP_1 = 480, this.MAX_QUALITY_REFINEMENT_POINTS_1 = 512, this.MAX_INTERIOR_SAMPLES_1 = 1200, this.MAX_INTERNAL_EDGE_FACTOR_1 = 1.72; }
            T(Rn).generate_3vrhsf_k$ = function (t, a, _, i, v, s, u, $, k, o, p, x, g, c, y) {
                var b, m, z, d, j, E;
                if (t <= 0 || a <= 0)
                    E = !0;
                else {
                    var C = ae(t), A = tt(C, ae(a)), I = tt(A, ae(4));
                    E = M_(I, ae(_.length)) > 0;
                }
                if (E ? j = !0 : j = !Kr(v), j ? d = !0 : d = !Kr(s), d ? z = !0 : z = !Kr(u), z ? m = !0 : m = !Kr(k), m ? b = !0 : b = k < 0, b)
                    return null;
                var R = Kr(c) && c > 1 ? c : 1, S = Dv.reduce_harxjw_k$(t, a, _, R > 1 ? g / R : g);
                if (S != null) {
                    var L = g / S.scale_1, O = bv(pe, S.width_1, S.height_1, S.rgba_1, i, v * L, s * L, u * L, $, k * L, o, p, x, L, wi().radius_skxq5c_k$(y, L));
                    return O == null ? null : Cs(pe, O, S.scale_1);
                }
                var F;
                R > 1 ? F = Math.max(1, g) : F = 1;
                var P = F;
                return bv(this, t, a, _, i, v * P, s * P, u * P, $, k * P, o, p, x, P, wi().radius_skxq5c_k$(y, P));
            }, T(Rn).generate$default_jgojso_k$ = function (t, a, _, i, v, s, u, $, k, o, p, x, g, c, y, b) {
                s = s === cr ? v * 1.35 : s;
                var m;
                if (u === cr) {
                    var z = v * .1, d = Math.max(.8, z);
                    m = Math.min(2.75, d);
                }
                else
                    m = u;
                return u = m, $ = $ === cr ? yi() : $, k = k === cr ? 10 : k, o = o === cr ? ca() : o, p = p === cr ? !1 : p, x = x === cr ? new Ft : x, g = g === cr ? 1 : g, c = c === cr ? 1 : c, y = y === cr ? 0 : y, b === cr ? this.generate_3vrhsf_k$(t, a, _, i, v, s, u, $, k, o, p, x, g, c, y) : b.generate_3vrhsf_k$.call(this, t, a, _, i, v, s, u, $, k, o, p, x, g, c, y);
            };
            var pe;
            function Rr(t, a, _) { this.rgba_1 = t, this.hardThreshold_1 = a, this.opaquePixels_1 = _; }
            T(Rr).toString = function () { return "Result(rgba=" + Re(this.rgba_1) + ", hardThreshold=" + this.hardThreshold_1 + ", opaquePixels=" + this.opaquePixels_1 + ")"; }, T(Rr).hashCode = function () { var t = st(this.rgba_1); return t = M(t, 31) + this.hardThreshold_1 | 0, t = M(t, 31) + this.opaquePixels_1 | 0, t; }, T(Rr).equals = function (t) { return this === t ? !0 : !(!(t instanceof Rr) || !ce(this.rgba_1, t.rgba_1) || this.hardThreshold_1 !== t.hardThreshold_1 || this.opaquePixels_1 !== t.opaquePixels_1); };
            function Dn(t, a, _, i) { return t[M(M(i, a) + _ | 0, 4) + 3 | 0] & 255; }
            function Rv() { }
            T(Rv).process_qf7m5l_k$ = function (t, a, _, i) {
                if (t <= 0 || a <= 0)
                    return null;
                var v = M(t, a), s = new Int8Array(v), u = new Int8Array(v), $ = 0;
                if ($ < a)
                    do {
                        var k = $;
                        $ = $ + 1 | 0;
                        var o = 0;
                        if (o < t)
                            do {
                                var p = o;
                                o = o + 1 | 0;
                                var x = p - 1 | 0, g = Math.max(0, x), c = Dn(_, t, g, k), y = Dn(_, t, p, k), b = Dn(_, t, zn(p + 1 | 0, t - 1 | 0), k);
                                s[M(k, t) + p | 0] = _a((((c + M(y, 2) | 0) + b | 0) + 2 | 0) / 4 | 0);
                            } while (o < t);
                    } while ($ < a);
                var m = new Int32Array(256), z = 0, d = 0;
                if (d < a)
                    do {
                        var j = d;
                        d = d + 1 | 0;
                        var E = j - 1 | 0, C = Math.max(0, E), A = zn(j + 1 | 0, a - 1 | 0), I = 0;
                        if (I < t)
                            do {
                                var R = I;
                                I = I + 1 | 0;
                                var S = ((((s[M(C, t) + R | 0] & 255) + M(s[M(j, t) + R | 0] & 255, 2) | 0) + (s[M(A, t) + R | 0] & 255) | 0) + 2 | 0) / 4 | 0;
                                u[M(j, t) + R | 0] = _a(S), S > 0 && (m[S] = m[S] + 1 | 0, z = z + 1 | 0);
                            } while (I < t);
                    } while (d < a);
                if (z === 0)
                    return null;
                var L = z * .95, O = Math.ceil(L), F = t_(te(O), 1), P = 0, U = 255, G = 1;
                if (G <= 255)
                    r: do {
                        var W = G;
                        if (G = G + 1 | 0, P = P + m[W] | 0, P >= F) {
                            U = W;
                            break r;
                        }
                    } while (G <= 255);
                var Z = Bt(i, 1, 255), K = te(U * .45 + .5), Y = Math.max(Z, K), X = new Int8Array(M(v, 4)), tr = 0, _r = 0;
                if (_r < v)
                    do {
                        var J = _r;
                        _r = _r + 1 | 0, (u[J] & 255) >= Y && (X[M(J, 4) + 3 | 0] = -1, tr = tr + 1 | 0);
                    } while (_r < v);
                return tr === 0 ? null : new Rr(X, Y, tr);
            };
            var Vi;
            function T1(t, a, _, i) { this.width_1 = t, this.height_1 = a, this.rgba_1 = _, this.scale_1 = i; }
            function H(t, a, _) {
                var i = new Int32Array(M(a + 1 | 0, 2)), v = 0;
                if (v < a)
                    do {
                        var s = v;
                        v = v + 1 | 0;
                        var u = s * t, $ = Math.floor(u), k = Bt(te($), 0, _ - 1 | 0), o = (s + 1 | 0) * t, p = Math.ceil(o), x = Bt(te(p), k + 1 | 0, _);
                        i[M(s, 2)] = k, i[M(s, 2) + 1 | 0] = x;
                    } while (v < a);
                return i;
            }
            function On() { this.REFERENCE_SIDE_1 = 2048, this.MIN_REDUCTION_1 = 1.05, this.MAX_DETAIL_1 = 4, this.MAX_WORKING_PIXELS_1 = 1048576; }
            T(On).reduce_harxjw_k$ = function (t, a, _, i) {
                if (!Kr(i) || i < 1.05 || t <= 0 || a <= 0)
                    return null;
                var v = i, s = t / v, u = Math.ceil(s), $ = te(u), k = Math.max(1, $), o = a / v, p = Math.ceil(o), x = te(p), g = Math.max(1, x), c = H(v, k, t), y = H(v, g, a), b = new Int8Array(M(k, a)), m = 0;
                if (m < a)
                    do {
                        var z = m;
                        m = m + 1 | 0;
                        var d = M(z, t), j = 0;
                        if (j < k)
                            do {
                                var E = j;
                                j = j + 1 | 0;
                                var C = 0, A = c[M(E, 2)], I = c[M(E, 2) + 1 | 0];
                                if (A < I)
                                    r: do {
                                        var R = A;
                                        A = A + 1 | 0;
                                        var S = _[M(d + R | 0, 4) + 3 | 0] & 255;
                                        if (S > C && (C = S, C === 255))
                                            break r;
                                    } while (A < I);
                                b[M(z, k) + E | 0] = _a(C);
                            } while (j < k);
                    } while (m < a);
                var L = new Int8Array(M(M(k, g), 4)), O = 0;
                if (O < g)
                    do {
                        var F = O;
                        O = O + 1 | 0;
                        var P = y[M(F, 2)], U = y[M(F, 2) + 1 | 0], G = 0;
                        if (G < k)
                            do {
                                var W = G;
                                G = G + 1 | 0;
                                var Z = 0, K = P;
                                if (K < U)
                                    r: do {
                                        var Y = K;
                                        K = K + 1 | 0;
                                        var X = b[M(Y, k) + W | 0] & 255;
                                        if (X > Z && (Z = X, Z === 255))
                                            break r;
                                    } while (K < U);
                                L[M(M(F, k) + W | 0, 4) + 3 | 0] = _a(Z);
                            } while (G < k);
                    } while (O < g);
                return new T1(k, g, L, v);
            };
            var Dv;
            function F1(t, a, _, i) { return (a[i] + i * i - (a[_] + _ * _)) / (2 * (i - _ | 0)); }
            function Ln() { Ov = this, this.range_1 = mn(0, 64), this.INF_1 = 536870911; }
            T(Ln).radius_skxq5c_k$ = function (t, a) { return !Kr(t) || t <= 0 ? 0 : w1(t, this.range_1.get_endInclusive_r07xpi_k$()) * a / 2; }, T(Ln).close_kdh6em_k$ = function (t, a, _, i) {
                if (!(i >= .5) || t <= 0 || a <= 0)
                    return !1;
                var v = Math.ceil(i), s = te(v) + 1 | 0, u = t + M(s, 2) | 0, $ = a + M(s, 2) | 0, k = bn(M(u, $)), o = !1, p = 0;
                if (p < a)
                    do {
                        var x = p;
                        p = p + 1 | 0;
                        var g = M(x + s | 0, u) + s | 0, c = 0;
                        if (c < t)
                            do {
                                var y = c;
                                c = c + 1 | 0, _[M(M(x, t) + y | 0, 4) + 3 | 0] !== 0 && (k[g + y | 0] = !0, o = !0);
                            } while (c < t);
                    } while (p < a);
                if (!o)
                    return !1;
                for (var b = i * i, m = this.squaredDistance_tnqrzu_k$(u, $, k), z = 0, d = M(u, $), j = bn(d); z < d;) {
                    var E = z;
                    j[E] = m[E] > b, z = z + 1 | 0;
                }
                var C = j, A = this.squaredDistance_tnqrzu_k$(u, $, C), I = !1, R = 0;
                if (R < a)
                    do {
                        var S = R;
                        R = R + 1 | 0;
                        var L = M(S + s | 0, u) + s | 0, O = 0;
                        if (O < t)
                            do {
                                var F = O;
                                O = O + 1 | 0;
                                var P = M(M(S, t) + F | 0, 4) + 3 | 0;
                                _[P] === 0 && A[L + F | 0] > b && (_[P] = -1, I = !0);
                            } while (O < t);
                    } while (R < a);
                return I;
            }, T(Ln).squaredDistance_tnqrzu_k$ = function (t, a, _) {
                var i = new Int32Array(M(t, a)), v = 0;
                if (v < t)
                    do {
                        var s = v;
                        v = v + 1 | 0;
                        var u = -1, $ = 0;
                        if ($ < a)
                            do {
                                var k = $;
                                $ = $ + 1 | 0;
                                var o = M(k, t) + s | 0;
                                _[o] && (u = k), i[o] = u < 0 ? 536870911 : k - u | 0;
                            } while ($ < a);
                        u = -1;
                        var p = a - 1 | 0;
                        if (0 <= p)
                            do {
                                var x = p;
                                p = p + -1 | 0;
                                var g = M(x, t) + s | 0;
                                _[g] && (u = x), u >= 0 && (u - x | 0) < i[g] && (i[g] = u - x | 0);
                            } while (0 <= p);
                        var c = 0;
                        if (c < a)
                            do {
                                var y = c;
                                c = c + 1 | 0;
                                var b = M(y, t) + s | 0, m = i[b];
                                i[b] = m >= 536870911 ? 536870911 : M(m, m);
                            } while (c < a);
                    } while (v < t);
                var z = new Int32Array(t), d = new Int32Array(t), j = new Float64Array(t + 1 | 0), E = 0;
                if (E < a)
                    r: do {
                        var C = E;
                        E = E + 1 | 0;
                        var A = M(C, t), I = 0;
                        if (I < t)
                            do {
                                var R = I;
                                I = I + 1 | 0, z[R] = i[A + R | 0];
                            } while (I < t);
                        var S = -1, L = 0;
                        if (L < t)
                            e: do {
                                var O = L;
                                if (L = L + 1 | 0, z[O] >= 536870911)
                                    continue e;
                                if (S < 0) {
                                    S = 0, d[0] = O, j[0] = -1 / 0, j[1] = 1 / 0;
                                    continue e;
                                }
                                var F = F1(this, z, d[S], O);
                                t: for (; F <= j[S];) {
                                    if (S = S - 1 | 0, S < 0)
                                        break t;
                                    F = F1(this, z, d[S], O);
                                }
                                S < 0 ? (S = 0, d[0] = O, j[0] = -1 / 0) : (S = S + 1 | 0, d[S] = O, j[S] = F), j[S + 1 | 0] = 1 / 0;
                            } while (L < t);
                        if (S < 0)
                            continue r;
                        var P = 0, U = 0;
                        if (U < t)
                            do {
                                var G = U;
                                for (U = U + 1 | 0; j[P + 1 | 0] < G;)
                                    P = P + 1 | 0;
                                var W = G - d[P] | 0, Z = A + G | 0, K = M(W, W) + z[d[P]] | 0, Y = Math.max(0, K);
                                i[Z] = zn(Y, 536870911);
                            } while (U < t);
                    } while (E < a);
                return i;
            };
            var Ov;
            function wi() { return Ov == null && new Ln, Ov; }
            var P1, H1, pi, U1, Lv;
            function Xs() { return [ca(), X1(), Y1(), Q1(), Z1()]; }
            function Ys() { return Tv == null && (Tv = Bi(Xs())), Tv; }
            var G1;
            function di() {
                if (G1)
                    return qt;
                G1 = !0, P1 = new Tn("GRADED_POISSON", 0), H1 = new Tn("ADAPTIVE_QUADTREE", 1), pi = new Tn("SIMPLE_TRIANGLES", 2), U1 = new Tn("TRIANGLE_FRACTAL", 3), Lv = new Tn("CONTOUR_PAVING", 4);
            }
            var Tv;
            function Tn(t, a) { Z_.call(this, t, a); }
            var rv, va, Fv;
            function Qs() { return [yi(), Pv(), J1()]; }
            function Zs() { return ev == null && (ev = Bi(Qs())), ev; }
            var K1;
            function en() {
                if (K1)
                    return qt;
                K1 = !0, rv = new tv("SINGLE", 0), va = new tv("DOUBLE", 1), Fv = new tv("TRIPLE", 2);
            }
            var ev;
            function tv(t, a) { Z_.call(this, t, a); }
            function xe() { }
            function tn(t, a, _) { t = t === cr ? 2 : t, a = a === cr ? 1 : a, _ = _ === cr ? .45 : _, this.edgeRatio_1 = t, this.gradation_1 = a, this.jitter_1 = _; }
            T(tn).toString = function () { return "PoissonFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", jitter=" + this.jitter_1 + ")"; }, T(tn).hashCode = function () { var t = na(this.edgeRatio_1); return t = M(t, 31) + na(this.gradation_1) | 0, t = M(t, 31) + na(this.jitter_1) | 0, t; }, T(tn).equals = function (t) { return this === t ? !0 : !(!(t instanceof tn) || !ce(this.edgeRatio_1, t.edgeRatio_1) || !ce(this.gradation_1, t.gradation_1) || !ce(this.jitter_1, t.jitter_1)); };
            function B1() { }
            function Ca(t, a, _) { t = t === cr ? 2 : t, a = a === cr ? 1 : a, _ = _ === cr ? 0 : _, this.edgeRatio_1 = t, this.gradation_1 = a, this.angle_1 = _; }
            T(Ca).toString = function () { return "LatticeFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", angle=" + this.angle_1 + ")"; }, T(Ca).hashCode = function () { var t = na(this.edgeRatio_1); return t = M(t, 31) + na(this.gradation_1) | 0, t = M(t, 31) + na(this.angle_1) | 0, t; }, T(Ca).equals = function (t) { return this === t ? !0 : !(!(t instanceof Ca) || !ce(this.edgeRatio_1, t.edgeRatio_1) || !ce(this.gradation_1, t.gradation_1) || !ce(this.angle_1, t.angle_1)); };
            function W1() { }
            function u_(t, a, _) { t = t === cr ? 2 : t, a = a === cr ? 1 : a, _ = _ === cr ? 12 : _, this.edgeRatio_1 = t, this.gradation_1 = a, this.maxRows_1 = _; }
            T(u_).toString = function () { return "PavingFillParameters(edgeRatio=" + this.edgeRatio_1 + ", gradation=" + this.gradation_1 + ", maxRows=" + this.maxRows_1 + ")"; }, T(u_).hashCode = function () { var t = na(this.edgeRatio_1); return t = M(t, 31) + na(this.gradation_1) | 0, t = M(t, 31) + this.maxRows_1 | 0, t; }, T(u_).equals = function (t) { return this === t ? !0 : !(!(t instanceof u_) || !ce(this.edgeRatio_1, t.edgeRatio_1) || !ce(this.gradation_1, t.gradation_1) || this.maxRows_1 !== t.maxRows_1); };
            function Qt() { f_ = this, this.edgeRatio_1 = mn(1, 4), this.gradation_1 = mn(.25, 4), this.jitter_1 = mn(0, 1), this.angle_1 = mn(0, 90), this.maxRows_1 = p1(0, 24); }
            var f_;
            function N_() { return f_ == null && new Qt, f_; }
            function sa() { }
            function Ft(t, a, _, i) { t = t === cr ? new tn : t, a = a === cr ? new Ca : a, _ = _ === cr ? new Ca(cr, 2) : _, i = i === cr ? new u_ : i, this.poisson_1 = t, this.quadtree_1 = a, this.fractal_1 = _, this.paving_1 = i; }
            T(Ft).toString = function () { return "MeshFillParameters(poisson=" + this.poisson_1.toString() + ", quadtree=" + this.quadtree_1.toString() + ", fractal=" + this.fractal_1.toString() + ", paving=" + this.paving_1.toString() + ")"; }, T(Ft).hashCode = function () { var t = this.poisson_1.hashCode(); return t = M(t, 31) + this.quadtree_1.hashCode() | 0, t = M(t, 31) + this.fractal_1.hashCode() | 0, t = M(t, 31) + this.paving_1.hashCode() | 0, t; }, T(Ft).equals = function (t) { return this === t ? !0 : !(!(t instanceof Ft) || !this.poisson_1.equals(t.poisson_1) || !this.quadtree_1.equals(t.quadtree_1) || !this.fractal_1.equals(t.fractal_1) || !this.paving_1.equals(t.paving_1)); };
            function ca() { return di(), P1; }
            function X1() { return di(), H1; }
            function Y1() { return di(), pi; }
            function Q1() { return di(), U1; }
            function Z1() { return di(), Lv; }
            function yi() { return en(), rv; }
            function Pv() { return en(), va; }
            function J1() { return en(), Fv; }
            function Js(t, a, _, i) {
                var v = a.length, s = a.slice(), u = _.slice(), $ = 0;
                if ($ < v)
                    r: do {
                        var k = $;
                        if ($ = $ + 1 | 0, !i[k])
                            continue r;
                        var o = ((k - 1 | 0) + v | 0) % v | 0, p = (k + 1 | 0) % v | 0, x = a[o] + a[k] * 2 + a[p], g = _[o] + _[k] * 2 + _[p], c = se(x, g);
                        c > 1e-9 && (s[k] = x / c, u[k] = g / c);
                    } while ($ < v);
                var y = s.length, b = s;
                d1(b, a, 0, 0, y);
                var m = u.length, z = u;
                d1(z, _, 0, 0, m);
            }
            function an(t, a, _, i) {
                for (var v = a_(a), s = { _v: 0 }, u = Q(hr(a, 10)), $ = a.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    for (var k = $.next_20eer_k$(), o = 0, p = k.get_size_woubt6_k$(), x = new Int32Array(p); o < p;) {
                        var g = o;
                        x[g] = s._v + g | 0, o = o + 1 | 0;
                    }
                    s._v = s._v + k.get_size_woubt6_k$() | 0, u.add_utx5q5_k$(x);
                }
                var c = u, y = new Int32Array(v.get_size_woubt6_k$()), b = 0, m = a.get_size_woubt6_k$() - 1 | 0;
                if (b <= m)
                    do {
                        var z = b;
                        b = b + 1 | 0;
                        var d = 0, j = c.get_c1px32_k$(z).length - 1 | 0;
                        if (d <= j)
                            do {
                                var E = d;
                                d = d + 1 | 0, y[c.get_c1px32_k$(z)[E]] = M(E, 2) + (_[z] ? 1 : 0) | 0;
                            } while (d <= j);
                    } while (b <= m);
                for (var C = Ui(), A = t.stripTriangles_rmzodi_k$(c, _).iterator_jk1svi_k$(); A.hasNext_bitz1p_k$();) {
                    var I = A.next_20eer_k$(), R = v.get_c1px32_k$(I.a_1), S = v.get_c1px32_k$(I.b_1), L = v.get_c1px32_k$(I.c_1), O = Ke(R, S), F = Ke(S, L), P = Ke(L, R), U = Math.max(F, P), G = Math.max(O, U), W = je(R, S, L), Z = G * i;
                    if (W <= Math.max(1e-8, Z)) {
                        var K = y[I.a_1];
                        C.add_utx5q5_k$(K);
                        var Y = y[I.b_1];
                        C.add_utx5q5_k$(Y);
                        var X = y[I.c_1];
                        C.add_utx5q5_k$(X);
                    }
                }
                return C;
            }
            function V1(t, a) {
                for (var _ = bn(t), i = a.iterator_jk1svi_k$(); i.hasNext_bitz1p_k$();) {
                    var v = i.next_20eer_k$(), s = -3;
                    if (s <= 3)
                        do {
                            var u = s;
                            s = s + 1 | 0, _[(((v + u | 0) % t | 0) + t | 0) % t | 0] = !0;
                        } while (s <= 3);
                }
                return _;
            }
            function ft() { this.THICKNESS_SHARE_1 = .45, this.WIDTH_SLOPE_1 = .4, this.FOLD_ITERATIONS_1 = 16, this.FOLD_REACH_1 = 3, this.FOLD_SHRINK_1 = .75, this.SLIVER_RATIO_1 = .2, this.FOLD_RATIO_1 = 1e-4, this.MIN_OUTWARD_1 = 2, this.MIN_OUTWARD_SHARE_1 = .3, this.NARROW_SCALE_1 = .35, this.NARROW_FRACTION_1 = .3; }
            T(ft).interleave_sjs30i_k$ = function (t) {
                var a = Ye(t), _ = wr(), i = a.first_1, v = a.last_1;
                if (i <= v)
                    do {
                        var s = i;
                        i = i + 1 | 0;
                        var u = s, $ = wt([t.get_c1px32_k$(u), ke(Qe(t.get_c1px32_k$(u), t.get_c1px32_k$((u + 1 | 0) % t.get_size_woubt6_k$() | 0), .5))]);
                        Ie(_, $);
                    } while (s !== v);
                return _;
            }, T(ft).orientInterleaved_y4fxqo_k$ = function (t, a) {
                if ($_(t) > 0 === a) {
                    for (var _ = Q(hr(t, 10)), i = t.iterator_jk1svi_k$(); i.hasNext_bitz1p_k$();) {
                        var v = i.next_20eer_k$(), s = ke(v);
                        _.add_utx5q5_k$(s);
                    }
                    return _;
                }
                for (var u = pv(t), $ = Wi(yn(u, 1), Y_(u)), k = Q(hr($, 10)), o = $.iterator_jk1svi_k$(); o.hasNext_bitz1p_k$();) {
                    var p = o.next_20eer_k$(), x = ke(p);
                    k.add_utx5q5_k$(x);
                }
                return k;
            }, T(ft).stations_q0n09y_k$ = function (t) {
                for (var a = wr(), _ = 0, i = t.iterator_jk1svi_k$(); i.hasNext_bitz1p_k$();) {
                    var v = i.next_20eer_k$(), s = _;
                    _ = s + 1 | 0, (b_(s) % 2 | 0) === 0 && a.add_utx5q5_k$(v);
                }
                return a;
            }, T(ft).rowOffsets_c7y14t_k$ = function (t, a) {
                var _;
                switch (t.ordinal_1) {
                    case 0:
                        _ = new Float64Array([0]);
                        break;
                    case 1:
                        _ = new Float64Array([-a * .5, a * .5]);
                        break;
                    case 2:
                        _ = new Float64Array([-a, 0, a]);
                        break;
                    default:
                        si();
                        break;
                }
                return _;
            }, T(ft).rowStaggered_et5rm9_k$ = function (t) {
                var a;
                switch (t.ordinal_1) {
                    case 0:
                        a = Xi([!1]);
                        break;
                    case 1:
                        a = Xi([!1, !0]);
                        break;
                    case 2:
                        a = Xi([!1, !0, !1]);
                        break;
                    default:
                        si();
                        break;
                }
                return a;
            }, T(ft).build_hz8kn9_k$ = function (t, a, _, i) {
                var v;
                if (a.equals(yi()) || _ <= .001)
                    v = !0;
                else {
                    var s;
                    r: {
                        var u;
                        if (Wr(t, ee) ? u = t.isEmpty_y1axqb_k$() : u = !1, u) {
                            s = !1;
                            break r;
                        }
                        for (var $ = t.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                            var k = $.next_20eer_k$();
                            if (k.get_size_woubt6_k$() < 6 || (k.get_size_woubt6_k$() % 2 | 0) !== 0) {
                                s = !0;
                                break r;
                            }
                        }
                        s = !1;
                    }
                    v = s;
                }
                if (v)
                    return null;
                for (var o = this.rowOffsets_c7y14t_k$(a, _), p = this.rowStaggered_et5rm9_k$(a), x = -jn(o), g = gv(o), c = new l_(t, _), y = i.isEmpty_y1axqb_k$() ? null : new l_(i, _), b = wr(), m = t.iterator_jk1svi_k$(); m.hasNext_bitz1p_k$();) {
                    for (var z = m.next_20eer_k$(), d = z.get_size_woubt6_k$(), j = this.smoothedNormals$default_5qrp5l_k$(z), E = j.component1_7eebsc_k$(), C = j.component2_7eebsb_k$(), A = 0, I = new Float64Array(d); A < d;) {
                        var R = A;
                        I[R] = fe(z.get_c1px32_k$(R), z.get_c1px32_k$((R + 1 | 0) % d | 0)), A = A + 1 | 0;
                    }
                    for (var S = I, L = new Float64Array(d), O = new Float64Array(d), F = __(S).get_c1px32_k$(d / 2 | 0) * 2, P = .3 * F, U = Math.max(2, P), G = Math.min(x, U), W = 0, Z = new Float64Array(d); W < d;)
                        Z[W] = 1, W = W + 1 | 0;
                    var K = Z, Y = new Float64Array(d), X = null, tr = null, _r = (x + g) / .45 * 1.01 + 1e-6, J = 0;
                    if (J <= 16)
                        r: do {
                            var ir = J;
                            J = J + 1 | 0;
                            var rr = 0;
                            if (rr < d)
                                do {
                                    var ar = rr;
                                    rr = rr + 1 | 0;
                                    var mr = z.get_c1px32_k$(ar);
                                    L[ar] = .45 * c.rayDistance_wtp2i6_k$(mr, E[ar], C[ar], _r);
                                    var sr = .45 * c.rayDistance_wtp2i6_k$(mr, -E[ar], -C[ar], _r);
                                    if (y != null) {
                                        var nr = sr, V = .45 * y.rayDistance_wtp2i6_k$(mr, -E[ar], -C[ar], _r);
                                        sr = Math.min(nr, V);
                                    }
                                    O[ar] = sr;
                                } while (rr < d);
                            for (var $r = 0, kr = new Float64Array(d); $r < d;) {
                                var qr = $r, dr = O[qr], yr = Math.min(x, dr);
                                kr[qr] = Math.max(yr, G) * K[qr], $r = $r + 1 | 0;
                            }
                            var pr = kr;
                            this.minSmooth_pw27yc_k$(pr, S, .4);
                            for (var lr = 0, xr = new Float64Array(d); lr < d;) {
                                var vr = lr, or = pr[vr] - O[vr];
                                xr[vr] = Math.max(0, or), lr = lr + 1 | 0;
                            }
                            var Mr = xr, Er = Mr.slice();
                            this.maxSmooth_lfr7y_k$(Mr, S, .4);
                            var br = 0;
                            if (br < d)
                                do {
                                    var Ir = br;
                                    br = br + 1 | 0;
                                    var Tr = Er[Ir], Nr = Mr[Ir], Dr = L[Ir] - g, jr = Math.max(0, Dr), Xr = Math.min(Nr, jr);
                                    Mr[Ir] = Math.max(Tr, Xr);
                                } while (br < d);
                            for (var Fr = 0, Pr = new Float64Array(d); Fr < d;) {
                                var Or = Fr, Hr = (L[Or] - Mr[Or]) / g, Ur = Math.min(1, Hr);
                                Pr[Or] = De(Ur, 0) * K[Or], Fr = Fr + 1 | 0;
                            }
                            Y = Pr, this.minSmooth_pw27yc_k$(Y, S, .4 / g);
                            var Vr = y1(o), Yr = Q(hr(Vr, 10)), Qr = Vr.first_1, zr = Vr.last_1;
                            if (Qr <= zr)
                                do {
                                    var ve = Qr;
                                    Qr = Qr + 1 | 0;
                                    var Zr = ve, ie = p[Zr] ? 1 : 0, Gr = d / 2 | 0, ye = Q(Gr), Lr = 0;
                                    if (Lr < Gr)
                                        do {
                                            var we = Lr;
                                            Lr = Lr + 1 | 0;
                                            var Br = M(we, 2) + ie | 0, Jr = o[Zr] < 0 ? o[Zr] / x * pr[Br] : o[Zr] * Y[Br], be = Mr[Br] + Jr, le = ke(new ne(z.get_c1px32_k$(Br).x_1 + E[Br] * be, z.get_c1px32_k$(Br).y_1 + C[Br] * be));
                                            ye.add_utx5q5_k$(le);
                                        } while (Lr < Gr);
                                    Yr.add_utx5q5_k$(ye);
                                } while (ve !== zr);
                            var oe = Yr, ze = an(this, oe, p, .2);
                            if (ze.isEmpty_y1axqb_k$()) {
                                X = oe;
                                break r;
                            }
                            var he = an(this, oe, p, 1e-4);
                            he.isEmpty_y1axqb_k$() && (tr = oe);
                            var Ae = V1(d, ze), qe = 0;
                            if (qe < 2)
                                do
                                    qe = qe + 1 | 0, Js(Zt, E, C, Ae);
                                while (qe < 2);
                            var Ne;
                            if ((ir % 2 | 0) === 1 ? Ne = !he.isEmpty_y1axqb_k$() : Ne = !1, Ne) {
                                var Ze = V1(d, he), He = 0;
                                if (He < d)
                                    do {
                                        var Ee = He;
                                        He = He + 1 | 0, Ze[Ee] && (K[Ee] = K[Ee] * .75);
                                    } while (He < d);
                            }
                        } while (J <= 16);
                    var Ue = X;
                    if (X = Ue ?? tr, X == null)
                        return null;
                    for (var Le = 0, Je = Y, Te = 0, Ve = Je.length; Te < Ve;) {
                        var Be = Je[Te];
                        Te = Te + 1 | 0, Be < .35 && (Le = Le + 1 | 0);
                    }
                    if (Le > d * .3)
                        return null;
                    var et = X;
                    b.add_utx5q5_k$(et);
                }
                var Ce = 0, St = o.length - 1 | 0;
                if (Ce <= St)
                    do {
                        var it = Ce;
                        Ce = Ce + 1 | 0;
                        for (var We = Q(hr(b, 10)), rt = b.iterator_jk1svi_k$(); rt.hasNext_bitz1p_k$();) {
                            var $t = rt.next_20eer_k$(), vt = $t.get_c1px32_k$(it);
                            We.add_utx5q5_k$(vt);
                        }
                        if (!C_(We))
                            return null;
                    } while (Ce <= St);
                return b;
            }, T(ft).stripTriangles_rmzodi_k$ = function (t, a) {
                var _ = wr(), i = 0, v = Ga(t);
                if (i < v)
                    do {
                        var s = i;
                        i = i + 1 | 0;
                        for (var u = t.get_c1px32_k$(s + 1 | 0).length, $ = 0, k = new Int32Array(u); $ < u;) {
                            var o = $;
                            k[o] = a[s] ? ((o - 1 | 0) + u | 0) % u | 0 : o, $ = $ + 1 | 0;
                        }
                        var p = k, x = this.zipRows_5apa29_k$(t.get_c1px32_k$(s), t.get_c1px32_k$(s + 1 | 0), p);
                        Ie(_, x);
                    } while (i < v);
                return _;
            }, T(ft).zipRows_5apa29_k$ = function (t, a, _) {
                var i = t.length, v = a.length, s = wr(), u = 0;
                if (u < v)
                    do {
                        var $ = u;
                        u = u + 1 | 0;
                        var k = _[$], o = (((_[($ + 1 | 0) % v | 0] - k | 0) % i | 0) + i | 0) % i | 0;
                        o === 0 && (o = i);
                        var p = k + ((o + 1 | 0) / 2 | 0) | 0, x = k, g = k + o | 0;
                        if (x < g)
                            do {
                                var c = x;
                                x = x + 1 | 0;
                                var y = c < p ? a[$] : a[($ + 1 | 0) % v | 0], b = new Me(t[c % i | 0], t[(c + 1 | 0) % i | 0], y);
                                s.add_utx5q5_k$(b);
                            } while (x < g);
                        var m = new Me(t[p % i | 0], a[($ + 1 | 0) % v | 0], a[$]);
                        s.add_utx5q5_k$(m);
                    } while (u < v);
                return s;
            }, T(ft).smoothedNormals_3j97ky_k$ = function (t, a) {
                var _ = t.get_size_woubt6_k$(), i = { _v: new Float64Array(_) }, v = { _v: new Float64Array(_) }, s = 0;
                if (s < _)
                    do {
                        var u = s;
                        s = s + 1 | 0;
                        var $ = t.get_c1px32_k$(((u - 1 | 0) + _ | 0) % _ | 0), k = t.get_c1px32_k$((u + 1 | 0) % _ | 0), o = k.x_1 - $.x_1, p = k.y_1 - $.y_1, x = se(o, p), g = De(x, 1e-8);
                        i._v[u] = (k.x_1 - $.x_1) / g, v._v[u] = (k.y_1 - $.y_1) / g;
                    } while (s < _);
                var c = 0;
                if (c < a)
                    do {
                        c = c + 1 | 0;
                        var y = new Float64Array(_), b = new Float64Array(_), m = 0;
                        if (m < _)
                            do {
                                var z = m;
                                m = m + 1 | 0;
                                var d = ((z - 1 | 0) + _ | 0) % _ | 0, j = (z + 1 | 0) % _ | 0, E = i._v[d] + i._v[z] * 2 + i._v[j], C = v._v[d] + v._v[z] * 2 + v._v[j], A = se(E, C);
                                A < 1e-9 ? (y[z] = i._v[z], b[z] = v._v[z]) : (y[z] = E / A, b[z] = C / A);
                            } while (m < _);
                        i._v = y, v._v = b;
                    } while (c < a);
                for (var I = 0, R = new Float64Array(_); I < _;) {
                    var S = I;
                    R[S] = -v._v[S], I = I + 1 | 0;
                }
                for (var L = 0, O = new Float64Array(_); L < _;) {
                    var F = L;
                    O[F] = i._v[F], L = L + 1 | 0;
                }
                return Wt(R, O);
            }, T(ft).smoothedNormals$default_5qrp5l_k$ = function (t, a, _) { return a = a === cr ? 2 : a, _ === cr ? this.smoothedNormals_3j97ky_k$(t, a) : _.smoothedNormals_3j97ky_k$.call(this, t, a); }, T(ft).minSmooth_pw27yc_k$ = function (t, a, _) {
                var i = t.length, v = 0;
                if (v < 2)
                    do {
                        v = v + 1 | 0;
                        var s = 1;
                        if (s <= i)
                            do {
                                var u = s;
                                s = s + 1 | 0;
                                var $ = u % i | 0, k = u - 1 | 0, o = t[$], p = t[k] + _ * a[k];
                                t[$] = Math.min(o, p);
                            } while (u !== i);
                        var x = i - 1 | 0;
                        if (0 <= x)
                            do {
                                var g = x;
                                x = x + -1 | 0;
                                var c = (g + 1 | 0) % i | 0, y = t[g], b = t[c] + _ * a[g];
                                t[g] = Math.min(y, b);
                            } while (0 <= x);
                    } while (v < 2);
            }, T(ft).maxSmooth_lfr7y_k$ = function (t, a, _) {
                var i = t.length, v = 0;
                if (v < 2)
                    do {
                        v = v + 1 | 0;
                        var s = 1;
                        if (s <= i)
                            do {
                                var u = s;
                                s = s + 1 | 0;
                                var $ = u % i | 0, k = u - 1 | 0, o = t[$], p = t[k] - _ * a[k];
                                t[$] = Math.max(o, p);
                            } while (u !== i);
                        var x = i - 1 | 0;
                        if (0 <= x)
                            do {
                                var g = x;
                                x = x + -1 | 0;
                                var c = (g + 1 | 0) % i | 0, y = t[g], b = t[c] - _ * a[g];
                                t[g] = Math.max(y, b);
                            } while (0 <= x);
                    } while (v < 2);
            };
            var Zt;
            function ne(t, a) { this.x_1 = t, this.y_1 = a; }
            T(ne).toString = function () { return "Point(x=" + this.x_1 + ", y=" + this.y_1 + ")"; }, T(ne).hashCode = function () { var t = na(this.x_1); return t = M(t, 31) + na(this.y_1) | 0, t; }, T(ne).equals = function (t) { return this === t ? !0 : !(!(t instanceof ne) || !ce(this.x_1, t.x_1) || !ce(this.y_1, t.y_1)); };
            function Me(t, a, _) { this.a_1 = t, this.b_1 = a, this.c_1 = _; }
            T(Me).toString = function () { return "Triangle(a=" + this.a_1 + ", b=" + this.b_1 + ", c=" + this.c_1 + ")"; }, T(Me).hashCode = function () { var t = this.a_1; return t = M(t, 31) + this.b_1 | 0, t = M(t, 31) + this.c_1 | 0, t; }, T(Me).equals = function (t) { return this === t ? !0 : !(!(t instanceof Me) || this.a_1 !== t.a_1 || this.b_1 !== t.b_1 || this.c_1 !== t.c_1); };
            function h_(t, a) { this.low_1 = t, this.high_1 = a; }
            T(h_).toString = function () { return "Edge(low=" + this.low_1 + ", high=" + this.high_1 + ")"; }, T(h_).hashCode = function () { var t = this.low_1; return t = M(t, 31) + this.high_1 | 0, t; }, T(h_).equals = function (t) { return this === t ? !0 : !(!(t instanceof h_) || this.low_1 !== t.low_1 || this.high_1 !== t.high_1); };
            function Xa(t, a) { this.points_1 = t, this.triangles_1 = a; }
            T(Xa).toString = function () { return "LocalMesh(points=" + Re(this.points_1) + ", triangles=" + Re(this.triangles_1) + ")"; }, T(Xa).hashCode = function () { var t = st(this.points_1); return t = M(t, 31) + st(this.triangles_1) | 0, t; }, T(Xa).equals = function (t) { return this === t ? !0 : !(!(t instanceof Xa) || !ce(this.points_1, t.points_1) || !ce(this.triangles_1, t.triangles_1)); };
            function ke(t) { return new ne(t.x_1, t.y_1); }
            function av(t, a) {
                for (var _ = $_(t) > 0 === a ? t : pv(t), i = Q(hr(_, 10)), v = _.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var s = v.next_20eer_k$(), u = ke(s);
                    i.add_utx5q5_k$(u);
                }
                return i;
            }
            function _n(t, a) {
                var _;
                if (vn(t, Y_(a))) {
                    var i = yn(a, 1), v;
                    r: {
                        var s;
                        if (Wr(i, ee) ? s = i.isEmpty_y1axqb_k$() : s = !1, s) {
                            v = !0;
                            break r;
                        }
                        for (var u = i.iterator_jk1svi_k$(); u.hasNext_bitz1p_k$();) {
                            var $ = u.next_20eer_k$();
                            if (vn(t, $)) {
                                v = !1;
                                break r;
                            }
                        }
                        v = !0;
                    }
                    _ = v;
                }
                else
                    _ = !1;
                return _;
            }
            function _v(t, a) {
                if (t.isEmpty_y1axqb_k$() || a.isEmpty_y1axqb_k$())
                    return !1;
                var _ = new nn(a), i = Ye(t), v;
                r: {
                    var s;
                    if (Wr(i, ee) ? s = i.isEmpty_y1axqb_k$() : s = !1, s) {
                        v = !1;
                        break r;
                    }
                    var u = i.first_1, $ = i.last_1;
                    if (u <= $)
                        do {
                            var k = u;
                            u = u + 1 | 0;
                            var o = k, p = t.get_c1px32_k$(o), x = t.get_c1px32_k$((o + 1 | 0) % t.get_size_woubt6_k$() | 0), g = p.x_1, c = x.x_1, y = Math.min(g, c), b = p.y_1, m = x.y_1, z = Math.min(b, m), d = p.x_1, j = x.x_1, E = Math.max(d, j), C = p.y_1, A = x.y_1, I = Math.max(C, A), R;
                            e: {
                                var S = _.columnOf_s8nawp_k$(y - 1e-5), L = _.columnOf_s8nawp_k$(E + 1e-5), O = _.rowOf_3xk8eb_k$(z - 1e-5), F = _.rowOf_3xk8eb_k$(I + 1e-5), P = O;
                                if (P <= F)
                                    do {
                                        var U = P;
                                        P = P + 1 | 0;
                                        var G = S;
                                        if (G <= L)
                                            do {
                                                var W = G;
                                                G = G + 1 | 0;
                                                for (var Z = _.bucket_1dg40o_k$(M(U, _.get_columnCount_s7j9ue_k$()) + W | 0), K = 0, Y = Z.length; K < Y;) {
                                                    var X = Z[K];
                                                    K = K + 1 | 0;
                                                    var tr = a.get_c1px32_k$(X), _r = a.get_c1px32_k$((X + 1 | 0) % a.get_size_woubt6_k$() | 0);
                                                    if (Nt(p, x, tr, _r) || S_(p, tr, _r) || S_(x, tr, _r) || S_(tr, p, x) || S_(_r, p, x)) {
                                                        R = !0;
                                                        break e;
                                                    }
                                                }
                                            } while (W !== L);
                                    } while (U !== F);
                                R = !1;
                            }
                            if (R) {
                                v = !0;
                                break r;
                            }
                        } while (k !== $);
                    v = !1;
                }
                return v;
            }
            function Fn(t, a) { var _ = (a - t.minX_1) / t.cell_1, i = Math.floor(_); return Bt(te(i), 0, t.columns_1 - 1 | 0); }
            function Pn(t, a) { var _ = (a - t.minY_1) / t.cell_1, i = Math.floor(_); return Bt(te(i), 0, t.rows_1 - 1 | 0); }
            function Hv() { this.SLACK_1 = 1e-5; }
            function nn(t) {
                this.loop_1 = t;
                var a = 1 / 0, _ = 1 / 0, i = -1 / 0, v = -1 / 0, s = 0, u = 0, $ = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (u <= $)
                    do {
                        var k = u;
                        u = u + 1 | 0;
                        var o = this.loop_1.get_c1px32_k$(k), p = a, x = o.x_1;
                        a = Math.min(p, x);
                        var g = _, c = o.y_1;
                        _ = Math.min(g, c);
                        var y = i, b = o.x_1;
                        i = Math.max(y, b);
                        var m = v, z = o.y_1;
                        v = Math.max(m, z), s = s + fe(o, this.loop_1.get_c1px32_k$((k + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0));
                    } while (u <= $);
                this.minX_1 = a - 1e-5, this.minY_1 = _ - 1e-5;
                var d = i - a, j = v - _, E = Math.max(d, j) + 1e-5 * 2, C = this, A = s / t_(this.loop_1.get_size_woubt6_k$(), 1) * 2, I = E / 64, R = Math.max(A, I);
                C.cell_1 = De(R, .001);
                var S = this, L = (i + 1e-5 - this.minX_1) / this.cell_1, O = Math.floor(L);
                S.columns_1 = Bt(te(O) + 1 | 0, 1, 65);
                var F = this, P = (v + 1e-5 - this.minY_1) / this.cell_1, U = Math.floor(P);
                F.rows_1 = Bt(te(U) + 1 | 0, 1, 65);
                var G = new Int32Array(M(this.columns_1, this.rows_1)), W = 0, Z = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (W <= Z)
                    do {
                        var K = W;
                        W = W + 1 | 0;
                        var Y = this.loop_1.get_c1px32_k$(K), X = this.loop_1.get_c1px32_k$((K + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), tr = Y.x_1, _r = X.x_1, J = Math.min(tr, _r), ir = Fn(this, J - 1e-5), rr = Y.x_1, ar = X.x_1, mr = Math.max(rr, ar), sr = Fn(this, mr + 1e-5), nr = Y.y_1, V = X.y_1, $r = Math.min(nr, V), kr = Pn(this, $r - 1e-5), qr = Y.y_1, dr = X.y_1, yr = Math.max(qr, dr), pr = Pn(this, yr + 1e-5), lr = kr;
                        if (lr <= pr)
                            do {
                                var xr = lr;
                                lr = lr + 1 | 0;
                                var vr = ir;
                                if (vr <= sr)
                                    do {
                                        var or = vr;
                                        vr = vr + 1 | 0;
                                        var Mr = M(xr, this.columns_1) + or | 0;
                                        G[Mr] = G[Mr] + 1 | 0;
                                    } while (or !== sr);
                            } while (xr !== pr);
                    } while (W <= Z);
                for (var Er = 0, br = G.length, Ir = Array(br); Er < br;) {
                    var Tr = Er;
                    Ir[Tr] = new Int32Array(G[Tr]), Er = Er + 1 | 0;
                }
                var Nr = Ir, Dr = new Int32Array(G.length), jr = 0, Xr = this.loop_1.get_size_woubt6_k$() - 1 | 0;
                if (jr <= Xr)
                    do {
                        var Fr = jr;
                        jr = jr + 1 | 0;
                        var Pr = this.loop_1.get_c1px32_k$(Fr), Or = this.loop_1.get_c1px32_k$((Fr + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0), Hr = Pr.x_1, Ur = Or.x_1, Vr = Math.min(Hr, Ur), Yr = Fn(this, Vr - 1e-5), Qr = Pr.x_1, zr = Or.x_1, ve = Math.max(Qr, zr), Zr = Fn(this, ve + 1e-5), ie = Pr.y_1, Gr = Or.y_1, ye = Math.min(ie, Gr), Lr = Pn(this, ye - 1e-5), we = Pr.y_1, Br = Or.y_1, Jr = Math.max(we, Br), be = Pn(this, Jr + 1e-5), le = Lr;
                        if (le <= be)
                            do {
                                var oe = le;
                                le = le + 1 | 0;
                                var ze = Yr;
                                if (ze <= Zr)
                                    do {
                                        var he = ze;
                                        ze = ze + 1 | 0;
                                        var Ae = M(oe, this.columns_1) + he | 0, qe = Nr[Ae], Ne = Dr[Ae];
                                        Dr[Ae] = Ne + 1 | 0, qe[Ne] = Fr;
                                    } while (he !== Zr);
                            } while (oe !== be);
                    } while (jr <= Xr);
                this.buckets_1 = Nr;
            }
            T(nn).get_columnCount_s7j9ue_k$ = function () { return this.columns_1; }, T(nn).columnOf_s8nawp_k$ = function (t) { return Fn(this, t); }, T(nn).rowOf_3xk8eb_k$ = function (t) { return Pn(this, t); }, T(nn).bucket_1dg40o_k$ = function (t) { return this.buckets_1[t]; };
            function C_(t) {
                var a;
                if (t.isEmpty_y1axqb_k$())
                    a = !0;
                else {
                    var _;
                    r: {
                        var i;
                        if (Wr(t, ee) ? i = t.isEmpty_y1axqb_k$() : i = !1, i) {
                            _ = !1;
                            break r;
                        }
                        for (var v = t.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                            var s = v.next_20eer_k$(), u, $;
                            if (s.get_size_woubt6_k$() < 3)
                                $ = !0;
                            else {
                                var k = $_(s);
                                $ = Math.abs(k) < 1e-6;
                            }
                            if ($ ? u = !0 : u = Gv(s), u) {
                                _ = !0;
                                break r;
                            }
                        }
                        _ = !1;
                    }
                    a = _;
                }
                if (a)
                    return !1;
                var o = 0, p = t.get_size_woubt6_k$() - 1 | 0;
                if (o <= p)
                    do {
                        var x = o;
                        o = o + 1 | 0;
                        var g = 0;
                        if (g < x)
                            do {
                                var c = g;
                                if (g = g + 1 | 0, _v(t.get_c1px32_k$(x), t.get_c1px32_k$(c)) || c === 0 && !vn(t.get_c1px32_k$(x).get_c1px32_k$(0), t.get_c1px32_k$(0)) || c > 0 && (vn(t.get_c1px32_k$(x).get_c1px32_k$(0), t.get_c1px32_k$(c)) || vn(t.get_c1px32_k$(c).get_c1px32_k$(0), t.get_c1px32_k$(x))))
                                    return !1;
                            } while (g < x);
                    } while (o <= p);
                return !0;
            }
            function vn(t, a) {
                for (var _ = !1, i = ui(a), v = a.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var s = v.next_20eer_k$();
                    if (s.y_1 > t.y_1 != i.y_1 > t.y_1) {
                        var u = (i.x_1 - s.x_1) * (t.y_1 - s.y_1) / (i.y_1 - s.y_1) + s.x_1;
                        t.x_1 < u && (_ = !_);
                    }
                    i = s;
                }
                return _;
            }
            function Uv(t, a, _, i) { var v = je(a, _, t), s = je(_, i, t), u = je(i, a, t), $ = v < -1e-8 || s < -1e-8 || u < -1e-8, k = v > 1e-8 || s > 1e-8 || u > 1e-8; return !($ && k); }
            function S_(t, a, _) {
                var i = De(fe(a, _), 1e-8), v = je(a, _, t);
                if (Math.abs(v) / i > 1e-7)
                    return !1;
                var s, u, $, k = a.x_1, o = _.x_1, p = Math.min(k, o);
                if (t.x_1 >= p - 1e-7) {
                    var x = a.x_1, g = _.x_1, c = Math.max(x, g);
                    $ = t.x_1 <= c + 1e-7;
                }
                else
                    $ = !1;
                if ($) {
                    var y = a.y_1, b = _.y_1, m = Math.min(y, b);
                    u = t.y_1 >= m - 1e-7;
                }
                else
                    u = !1;
                if (u) {
                    var z = a.y_1, d = _.y_1, j = Math.max(z, d);
                    s = t.y_1 <= j + 1e-7;
                }
                else
                    s = !1;
                return s;
            }
            function nv(t, a, _) { var i = _.x_1 - a.x_1, v = _.y_1 - a.y_1, s = i * i + v * v, u; s <= 1e-8 ? u = 0 : u = ((t.x_1 - a.x_1) * i + (t.y_1 - a.y_1) * v) / s; var $ = Lt(u, 0, 1), k = a.x_1 + i * $ - t.x_1, o = a.y_1 + v * $ - t.y_1; return k * k + o * o; }
            function R_(t, a) {
                var _ = 1 / 0, i = 0, v = a.get_size_woubt6_k$() - 1 | 0;
                if (i <= v)
                    do {
                        var s = i;
                        i = i + 1 | 0;
                        var u = _, $ = nv(t, a.get_c1px32_k$(s), a.get_c1px32_k$((s + 1 | 0) % a.get_size_woubt6_k$() | 0));
                        _ = Math.min(u, $);
                    } while (i <= v);
                return _;
            }
            function Gv(t) {
                if (t.get_size_woubt6_k$() < 4)
                    return !1;
                var a = new nn(t), _ = 0, i = t.get_size_woubt6_k$() - 1 | 0;
                if (_ <= i)
                    do {
                        var v = _;
                        _ = _ + 1 | 0;
                        var s = (v + 1 | 0) % t.get_size_woubt6_k$() | 0, u = t.get_c1px32_k$(v), $ = t.get_c1px32_k$(s), k = u.x_1, o = $.x_1, p = Math.min(k, o), x = u.y_1, g = $.y_1, c = Math.min(x, g), y = u.x_1, b = $.x_1, m = Math.max(y, b), z = u.y_1, d = $.y_1, j = Math.max(z, d), E;
                        r: {
                            var C = a.columnOf_s8nawp_k$(p - 1e-5), A = a.columnOf_s8nawp_k$(m + 1e-5), I = a.rowOf_3xk8eb_k$(c - 1e-5), R = a.rowOf_3xk8eb_k$(j + 1e-5), S = I;
                            if (S <= R)
                                do {
                                    var L = S;
                                    S = S + 1 | 0;
                                    var O = C;
                                    if (O <= A)
                                        do {
                                            var F = O;
                                            O = O + 1 | 0;
                                            for (var P = a.bucket_1dg40o_k$(M(L, a.get_columnCount_s7j9ue_k$()) + F | 0), U = 0, G = P.length; U < G;) {
                                                var W = P[U];
                                                U = U + 1 | 0;
                                                var Z;
                                                e: {
                                                    if (W <= v) {
                                                        Z = !1;
                                                        break e;
                                                    }
                                                    var K = (W + 1 | 0) % t.get_size_woubt6_k$() | 0;
                                                    if (s === W || K === v) {
                                                        Z = !1;
                                                        break e;
                                                    }
                                                    if (v === 0 && K === 0) {
                                                        Z = !1;
                                                        break e;
                                                    }
                                                    Z = Nt(t.get_c1px32_k$(v), t.get_c1px32_k$(s), t.get_c1px32_k$(W), t.get_c1px32_k$(K));
                                                }
                                                if (Z) {
                                                    E = !0;
                                                    break r;
                                                }
                                            }
                                        } while (F !== A);
                                } while (L !== R);
                            E = !1;
                        }
                        if (E)
                            return !0;
                    } while (_ <= i);
                return !1;
            }
            function Nt(t, a, _, i) { var v = je(t, a, _), s = je(t, a, i), u = je(_, i, t), $ = je(_, i, a); return v * s < -1e-8 && u * $ < -1e-8; }
            function Ya(t, a, _, i, v) {
                var s = v.x_1 - i.x_1, u = v.y_1 - i.y_1, $ = a * u - _ * s;
                if (Math.abs($) < 1e-12)
                    return 1 / 0;
                var k = i.x_1 - t.x_1, o = i.y_1 - t.y_1, p = (k * u - o * s) / $, x = (k * _ - o * a) / $;
                return p > 1e-6 && x >= -1e-9 && x <= 1.000000001 ? p : 1 / 0;
            }
            function Qe(t, a, _) { return new ne(t.x_1 + (a.x_1 - t.x_1) * _, t.y_1 + (a.y_1 - t.y_1) * _); }
            function $_(t) {
                var a = 0, _ = 0, i = t.get_size_woubt6_k$() - 1 | 0;
                if (_ <= i)
                    do {
                        var v = _;
                        _ = _ + 1 | 0;
                        var s = (v + 1 | 0) % t.get_size_woubt6_k$() | 0;
                        a = a + (t.get_c1px32_k$(v).x_1 * t.get_c1px32_k$(s).y_1 - t.get_c1px32_k$(s).x_1 * t.get_c1px32_k$(v).y_1);
                    } while (_ <= i);
                return a;
            }
            function nt(t) { return wt([zt(t.a_1, t.b_1), zt(t.b_1, t.c_1), zt(t.c_1, t.a_1)]); }
            function k_(t, a) { return t.a_1 !== a.low_1 && t.a_1 !== a.high_1 ? t.a_1 : t.b_1 !== a.low_1 && t.b_1 !== a.high_1 ? t.b_1 : t.c_1; }
            function zt(t, a) { var _ = Math.min(t, a), i = Math.max(t, a); return new h_(_, i); }
            function fe(t, a) { var _ = t.x_1 - a.x_1, i = t.y_1 - a.y_1; return se(_, i); }
            function Ke(t, a) { var _ = t.x_1 - a.x_1, i = t.y_1 - a.y_1; return _ * _ + i * i; }
            function je(t, a, _) { return (a.x_1 - t.x_1) * (_.y_1 - t.y_1) - (a.y_1 - t.y_1) * (_.x_1 - t.x_1); }
            function Kv(t, a, _) { var i = fe(t, a), v = fe(a, _), s = fe(_, t), u = Wv(v, i, s), $ = Wv(s, i, v), k = Wv(i, v, s), o = Math.min($, k); return Math.min(u, o); }
            function sn(t, a) { var _ = (a - t.minX_1) / t.cell_1, i = Math.floor(_); return Bt(te(i), 0, t.columns_1 - 1 | 0); }
            function bi(t, a) { var _ = (a - t.minY_1) / t.cell_1, i = Math.floor(_); return Bt(te(i), 0, t.rows_1 - 1 | 0); }
            function Bv(t, a, _, i, v, s) {
                var u = t.starts_1.get_c1px32_k$(s), $ = t.ends_1.get_c1px32_k$(s);
                if (nv(a, u, $) < 1e-10)
                    return qt;
                var k = _._v, o = Ya(a, i, v, u, $);
                _._v = Math.min(k, o);
            }
            function l_(t, a) {
                var _ = this;
                _.starts_1 = wr();
                var i = this;
                i.ends_1 = wr();
                for (var v = t.iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var s = v.next_20eer_k$(), u = 0, $ = s.get_size_woubt6_k$() - 1 | 0;
                    if (u <= $)
                        do {
                            var k = u;
                            u = u + 1 | 0;
                            var o = this.starts_1, p = s.get_c1px32_k$(k);
                            o.add_utx5q5_k$(p);
                            var x = this.ends_1, g = s.get_c1px32_k$((k + 1 | 0) % s.get_size_woubt6_k$() | 0);
                            x.add_utx5q5_k$(g);
                        } while (u <= $);
                }
                var c = a_(t), y = this, b;
                r: {
                    var m = c.iterator_jk1svi_k$();
                    if (!m.hasNext_bitz1p_k$()) {
                        b = null;
                        break r;
                    }
                    for (var z = m.next_20eer_k$().x_1; m.hasNext_bitz1p_k$();) {
                        var d = m.next_20eer_k$().x_1, j = z;
                        z = Math.min(j, d);
                    }
                    b = z;
                }
                var E = b;
                y.minX_1 = E ?? 0;
                var C = this, A;
                r: {
                    var I = c.iterator_jk1svi_k$();
                    if (!I.hasNext_bitz1p_k$()) {
                        A = null;
                        break r;
                    }
                    for (var R = I.next_20eer_k$().y_1; I.hasNext_bitz1p_k$();) {
                        var S = I.next_20eer_k$().y_1, L = R;
                        R = Math.min(L, S);
                    }
                    A = R;
                }
                var O = A;
                C.minY_1 = O ?? 0;
                var F;
                r: {
                    var P = c.iterator_jk1svi_k$();
                    if (!P.hasNext_bitz1p_k$()) {
                        F = null;
                        break r;
                    }
                    for (var U = P.next_20eer_k$().x_1; P.hasNext_bitz1p_k$();) {
                        var G = P.next_20eer_k$().x_1, W = U;
                        U = Math.max(W, G);
                    }
                    F = U;
                }
                var Z = F, K = Z ?? 1, Y;
                r: {
                    var X = c.iterator_jk1svi_k$();
                    if (!X.hasNext_bitz1p_k$()) {
                        Y = null;
                        break r;
                    }
                    for (var tr = X.next_20eer_k$().y_1; X.hasNext_bitz1p_k$();) {
                        var _r = X.next_20eer_k$().y_1, J = tr;
                        tr = Math.max(J, _r);
                    }
                    Y = tr;
                }
                var ir = Y, rr = ir ?? 1, ar = K - this.minX_1, mr = rr - this.minY_1, sr = Math.max(ar, mr), nr = De(sr, 1), V = this, $r = nr / 256, kr = Math.max(a, $r);
                V.cell_1 = De(kr, 1);
                var qr = this, dr = (K - this.minX_1) / this.cell_1, yr = Math.ceil(dr);
                qr.columns_1 = t_(te(yr) + 1 | 0, 1);
                var pr = this, lr = (rr - this.minY_1) / this.cell_1, xr = Math.ceil(lr);
                pr.rows_1 = t_(te(xr) + 1 | 0, 1);
                for (var vr = 0, or = M(this.columns_1, this.rows_1), Mr = Array(or); vr < or;)
                    Mr[vr] = wr(), vr = vr + 1 | 0;
                var Er = Mr, br = 0, Ir = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                if (br <= Ir)
                    do {
                        var Tr = br;
                        br = br + 1 | 0;
                        var Nr = this.starts_1.get_c1px32_k$(Tr), Dr = this.ends_1.get_c1px32_k$(Tr), jr = Nr.x_1, Xr = Dr.x_1, Fr = Math.min(jr, Xr), Pr = sn(this, Fr), Or = Nr.x_1, Hr = Dr.x_1, Ur = Math.max(Or, Hr), Vr = sn(this, Ur), Yr = Nr.y_1, Qr = Dr.y_1, zr = Math.min(Yr, Qr), ve = bi(this, zr), Zr = Nr.y_1, ie = Dr.y_1, Gr = Math.max(Zr, ie), ye = bi(this, Gr), Lr = ve;
                        if (Lr <= ye)
                            do {
                                var we = Lr;
                                Lr = Lr + 1 | 0;
                                var Br = Pr;
                                if (Br <= Vr)
                                    do {
                                        var Jr = Br;
                                        Br = Br + 1 | 0, Er[M(we, this.columns_1) + Jr | 0].add_utx5q5_k$(Tr);
                                    } while (Jr !== Vr);
                            } while (we !== ye);
                    } while (br <= Ir);
                for (var be = this, le = 0, oe = Er.length, ze = Array(oe); le < oe;) {
                    var he = le;
                    ze[he] = fi(Er[he]), le = le + 1 | 0;
                }
                be.buckets_1 = ze;
            }
            T(l_).distance_enor6e_k$ = function (t) {
                if (this.starts_1.isEmpty_y1axqb_k$())
                    return 1 / 0;
                var a = sn(this, t.x_1), _ = bi(this, t.y_1), i = this.minX_1 - t.x_1, v = t.x_1 - (this.minX_1 + this.columns_1 * this.cell_1), s = Math.max(i, v), u = this.minY_1 - t.y_1, $ = t.y_1 - (this.minY_1 + this.rows_1 * this.cell_1), k = Math.max(u, $), o = Math.max(s, k), p = De(o, 0), x = 1 / 0, g = this.columns_1, c = this.rows_1, y = Math.max(g, c), b = 0;
                if (b <= y)
                    r: do {
                        var m = b;
                        b = b + 1 | 0;
                        var z;
                        if (x < 1 / 0) {
                            var d = x;
                            z = Math.sqrt(d) <= p + t_(m - 1 | 0, 0) * this.cell_1;
                        }
                        else
                            z = !1;
                        if (z)
                            break r;
                        var j = _ - m | 0, E = _ + m | 0;
                        if (j <= E)
                            e: do {
                                var C = j;
                                if (j = j + 1 | 0, C < 0 || C >= this.rows_1)
                                    continue e;
                                for (var A = C === (_ - m | 0) || C === (_ + m | 0), I = a - m | 0; I <= (a + m | 0);) {
                                    if (0 <= I && I < this.columns_1)
                                        for (var R = this.buckets_1[M(C, this.columns_1) + I | 0], S = 0, L = R.length; S < L;) {
                                            var O = R[S];
                                            S = S + 1 | 0;
                                            var F = x, P = nv(t, this.starts_1.get_c1px32_k$(O), this.ends_1.get_c1px32_k$(O));
                                            x = Math.min(F, P);
                                        }
                                    I = I + (A || m === 0 ? 1 : M(2, m)) | 0;
                                }
                            } while (C !== E);
                    } while (m !== y);
                var U = x;
                return Math.sqrt(U);
            }, T(l_).rayDistance_wtp2i6_k$ = function (t, a, _, i) {
                var v = { _v: 1 / 0 };
                if (!Yi(i)) {
                    var s = 0, u = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                    if (s <= u)
                        do {
                            var $ = s;
                            s = s + 1 | 0, Bv(this, t, v, a, _, $);
                        } while (s <= u);
                    return v._v;
                }
                if (this.starts_1.isEmpty_y1axqb_k$() || t.x_1 + i < this.minX_1 || t.y_1 + i < this.minY_1 || t.x_1 - i > this.minX_1 + this.columns_1 * this.cell_1 || t.y_1 - i > this.minY_1 + this.rows_1 * this.cell_1)
                    return v._v;
                var k = sn(this, t.x_1 - i), o = sn(this, t.x_1 + i), p = bi(this, t.y_1 - i), x = bi(this, t.y_1 + i), g = p;
                if (g <= x)
                    do {
                        var c = g;
                        g = g + 1 | 0;
                        var y = k;
                        if (y <= o)
                            do {
                                var b = y;
                                y = y + 1 | 0;
                                for (var m = this.buckets_1[M(c, this.columns_1) + b | 0], z = 0, d = m.length; z < d;) {
                                    var j = m[z];
                                    z = z + 1 | 0, Bv(this, t, v, a, _, j);
                                }
                            } while (b !== o);
                    } while (c !== x);
                return v._v;
            };
            function Wv(t, a, _) {
                if (a <= 1e-8 || _ <= 1e-8)
                    return 0;
                var i = Lt((a * a + _ * _ - t * t) / (2 * a * _), -1, 1);
                return Math.acos(i);
            }
            var xa, Xv, Yv, Qv;
            function Zv() {
                if (Qv)
                    return qt;
                Qv = !0, xa = new Hn("QUADTREE", 0), Xv = new Hn("TRIANGLE_FRACTAL", 1), Yv = new Hn("CONTOUR_PAVING", 2);
            }
            function Hn(t, a) { Z_.call(this, t, a); }
            function D_(t, a, _) { this.loops_1 = t, this.candidates_1 = a, this.spacing_1 = _; }
            function Un(t, a, _, i) { this.points_1 = t, this.triangles_1 = a, this.regions_1 = _, this.interior_1 = i; }
            function Jv(t, a, _, i) { _ = _ === cr ? 0 : _, i = i === cr ? 24 : i, this.edgeRatio_1 = t, this.gradation_1 = a, this.angle_1 = _, this.maxRows_1 = i; }
            function Gn(t, a, _, i, v) { this.loops_1 = t, this.fine_1 = a, this.first_1 = _, this.coarse_1 = i, this.gradation_1 = v, this.index_1 = new l_(this.loops_1, this.fine_1); }
            T(Gn).distance_enor6e_k$ = function (t) { return this.index_1.distance_enor6e_k$(t); }, T(Gn).inside_xxxi33_k$ = function (t) { return _n(t, this.loops_1); }, T(Gn).target_nopobv_k$ = function (t) { return Lt(this.first_1 + this.gradation_1 * t, this.first_1, this.coarse_1); };
            function un(t, a, _, i) {
                for (var v = wr(), s = a.iterator_jk1svi_k$(); s.hasNext_bitz1p_k$();) {
                    var u = s.next_20eer_k$(), $ = Ye(u), k = Q(hr($, 10)), o = $.first_1, p = $.last_1;
                    if (o <= p)
                        do {
                            var x = o;
                            o = o + 1 | 0;
                            var g = x, c = fe(u.get_c1px32_k$(g), u.get_c1px32_k$((g + 1 | 0) % u.get_size_woubt6_k$() | 0));
                            k.add_utx5q5_k$(c);
                        } while (x !== p);
                    var y = k;
                    Ie(v, y);
                }
                var b = ka(v), m = De(b.get_c1px32_k$(b.get_size_woubt6_k$() / 2 | 0), 2), z = Math.max(_, m);
                return new Gn(a, m, Lt(m * i.edgeRatio_1, m, z), z, i.gradation_1);
            }
            function Qa(t, a, _, i, v) {
                var s = un(t, _, i, v), u;
                switch (a.ordinal_1) {
                    case 0:
                        u = fn(t, s, Kn(t, s));
                        break;
                    case 1:
                        u = fn(t, s, rs(t, s));
                        break;
                    case 2:
                        u = r1(t, s, v);
                        break;
                    default:
                        si();
                        break;
                }
                return u;
            }
            function Za(t, a, _, i) { this.a_1 = t, this.b_1 = a, this.c_1 = _, this.size_1 = i; }
            function Jt(t, a, _) { return Q_(ut(ae(a), 32), m_(ae(_), new gt(-1, 0))); }
            function ga(t, a) { return ov(b1(a, 32)); }
            function wa(t, a) { return ov(a); }
            function Vv(t, a) {
                var _ = a_(a), i = _.iterator_jk1svi_k$();
                if (!i.hasNext_bitz1p_k$())
                    throw Pe();
                for (var v = i.next_20eer_k$().x_1; i.hasNext_bitz1p_k$();) {
                    var s = i.next_20eer_k$().x_1, u = v;
                    v = Math.min(u, s);
                }
                var $ = v, k = _.iterator_jk1svi_k$();
                if (!k.hasNext_bitz1p_k$())
                    throw Pe();
                for (var o = k.next_20eer_k$().y_1; k.hasNext_bitz1p_k$();) {
                    var p = k.next_20eer_k$().y_1, x = o;
                    o = Math.min(x, p);
                }
                var g = o, c = _.iterator_jk1svi_k$();
                if (!c.hasNext_bitz1p_k$())
                    throw Pe();
                for (var y = c.next_20eer_k$().x_1; c.hasNext_bitz1p_k$();) {
                    var b = c.next_20eer_k$().x_1, m = y;
                    y = Math.max(m, b);
                }
                var z = y, d = _.iterator_jk1svi_k$();
                if (!d.hasNext_bitz1p_k$())
                    throw Pe();
                for (var j = d.next_20eer_k$().y_1; d.hasNext_bitz1p_k$();) {
                    var E = d.next_20eer_k$().y_1, C = j;
                    j = Math.max(C, E);
                }
                var A = j;
                return new Float64Array([$, g, z, A]);
            }
            function zi(t, a, _, i, v, s, u) {
                if (s <= u * 1.0001)
                    return !1;
                var $ = new ne((_.x_1 + i.x_1 + v.x_1) / 3, (_.y_1 + i.y_1 + v.y_1) / 3), k = fe($, _), o = fe($, i), p = fe($, v), x = Math.max(o, p), g = Math.max(k, x), c = a.distance_enor6e_k$($), y = a.inside_xxxi33_k$($);
                if (!y && c > g)
                    return !1;
                var b;
                if (y) {
                    var m = c - g * .5;
                    b = Math.max(0, m);
                }
                else
                    b = 0;
                var z = b;
                return s > a.target_nopobv_k$(z) * 1.0001;
            }
            function O_(t, a, _) { this.apex_1 = t, this.left_1 = a, this.right_1 = _, this.leaf_1 = !0; }
            function L_(t, a) { this.low_1 = t, this.high_1 = a; }
            T(L_).toString = function () { return "LatticeEdge(low=" + this.low_1.toString() + ", high=" + this.high_1.toString() + ")"; }, T(L_).hashCode = function () { var t = this.low_1.hashCode(); return t = M(t, 31) + this.high_1.hashCode() | 0, t; }, T(L_).equals = function (t) { return this === t ? !0 : !(!(t instanceof L_) || !y_(this.low_1, t.low_1) || !y_(this.high_1, t.high_1)); };
            function o_(t, a, _) { return M_(a, _) < 0 ? new L_(a, _) : new L_(_, a); }
            function Kn(t, a) {
                var _ = Vv(t, a.loops_1), i = _[0], v = _[1], s = _[2], u = _[3], $ = a.coarse_1 / a.first_1, k = Math.log($), o = k / Math.log(2), p = Math.floor(o), x = te(p), g = Math.max(0, x), c = zn(g, 10), y = 1 << (c + 1 | 0), b = a.coarse_1 / y, m = (s - i) / a.coarse_1, z = Math.ceil(m), d = te(z), j = Math.max(1, d), E = (u - v) / a.coarse_1, C = Math.ceil(E), A = te(C), I = Math.max(1, A), R = i - (j * a.coarse_1 - (s - i)) * .5, S = v - (I * a.coarse_1 - (u - v)) * .5, L = ts(R, b, S), O = Ba(), F = wr(), P = dv(), U = 0;
                if (U < I)
                    do {
                        var G = U;
                        U = U + 1 | 0;
                        var W = 0;
                        if (W < j)
                            do {
                                var Z = W;
                                W = W + 1 | 0;
                                var K = M(Z, y), Y = M(G, y), X = Jt(t, K, Y), tr = Jt(t, K + y | 0, Y), _r = Jt(t, K + y | 0, Y + y | 0), J = Jt(t, K, Y + y | 0);
                                ((Z + G | 0) % 2 | 0) === 0 ? (Bn(F, P, O, new O_(tr, X, _r)), Bn(F, P, O, new O_(J, _r, X))) : (Bn(F, P, O, new O_(X, J, tr)), Bn(F, P, O, new O_(_r, tr, J)));
                            } while (W < j);
                    } while (U < I);
                r: for (;;) {
                    if (P.isEmpty_y1axqb_k$())
                        break r;
                    var ir = P.removeFirst_58pi0k_k$();
                    if (!ir.leaf_1)
                        continue r;
                    var rr = L(ir.apex_1);
                    zi(t, a, rr, L(ir.left_1), L(ir.right_1), fe(rr, L(ir.left_1)), a.first_1) && Mi(F, O, P, ir);
                }
                for (var ar = wr(), mr = F.iterator_jk1svi_k$(); mr.hasNext_bitz1p_k$();) {
                    var sr = mr.next_20eer_k$();
                    sr.leaf_1 && ar.add_utx5q5_k$(sr);
                }
                for (var nr = Q(hr(ar, 10)), V = ar.iterator_jk1svi_k$(); V.hasNext_bitz1p_k$();) {
                    var $r = V.next_20eer_k$(), kr = new Za($r.apex_1, $r.left_1, $r.right_1, fe(L($r.apex_1), L($r.left_1)));
                    nr.add_utx5q5_k$(kr);
                }
                var qr = nr;
                return Wt(qr, L);
            }
            function T_(t, a, _, i) { this.a_1 = t, this.b_1 = a, this.c_1 = _, this.size_1 = i; }
            function rs(t, a) {
                var _ = Vv(t, a.loops_1), i = a.coarse_1 / a.first_1, v = Math.log(i), s = Math.log(2), u = te(z1(v / s)), $ = Math.max(0, u), k = zn($, 10), o = 1 << k, p = a.coarse_1 / o, x = a.coarse_1 * .8660254037844386, g = (_[3] - _[1]) / x, c = Math.ceil(g), y = te(c), b = Math.max(1, y), m = _[1] - (b * x - (_[3] - _[1])) * .5, z = _[0], d = eu(z, p, m), j = hi(), E = Ui(), C = dv(), A = _[2] - _[0], I = -1;
                if (I <= b)
                    do {
                        var R = I;
                        I = I + 1 | 0;
                        var S = M(R, o), L = (-S | 0) * .5 / o, O = Math.floor(L), F = te(O) - 1 | 0, P = (A / p - S * .5) / o, U = Math.ceil(P), G = te(U) + 1 | 0, W = F;
                        if (W <= G)
                            do {
                                var Z = W;
                                W = W + 1 | 0;
                                var K = M(Z, o);
                                Wn(E, C, j, new T_(Jt(t, K, S), Jt(t, K + o | 0, S), Jt(t, K, S + o | 0), o)), Wn(E, C, j, new T_(Jt(t, K + o | 0, S), Jt(t, K + o | 0, S + o | 0), Jt(t, K, S + o | 0), o));
                            } while (Z !== G);
                    } while (R !== b);
                r: for (;;) {
                    var Y;
                    if (C.isEmpty_y1axqb_k$() ? Y = !1 : Y = E.get_size_woubt6_k$() < 24e3, !Y)
                        break r;
                    var X = C.removeFirst_58pi0k_k$();
                    if (!E.contains_aljjnj_k$(X) || X.size_1 < 2)
                        continue r;
                    zi(t, a, d(X.a_1), d(X.b_1), d(X.c_1), X.size_1 * p, a.first_1 * 1.4142135623730951) && ns(E, C, j, X);
                }
                C.clear_j9egeb_k$();
                do {
                    var tr = !1, _r = m1(E).iterator_jk1svi_k$();
                    r: for (; _r.hasNext_bitz1p_k$();) {
                        var J = _r.next_20eer_k$();
                        if (!E.contains_aljjnj_k$(J) || J.size_1 < 2 || E.get_size_woubt6_k$() >= 24e3)
                            continue r;
                        var ir = 0, rr = !1, ar = is(J).iterator_jk1svi_k$();
                        e: for (; ar.hasNext_bitz1p_k$();) {
                            var mr = ar.next_20eer_k$(), sr = mr.component1_7eebsc_k$(), nr = mr.component2_7eebsb_k$();
                            if (!j.contains_aljjnj_k$(P_(sr, nr)))
                                continue e;
                            if (ir = ir + 1 | 0, (J.size_1 % 4 | 0) === 0) {
                                var V = (ga(t, nr) - ga(t, sr) | 0) / 4 | 0, $r = (wa(t, nr) - wa(t, sr) | 0) / 4 | 0;
                                (j.contains_aljjnj_k$(Jt(t, ga(t, sr) + V | 0, wa(t, sr) + $r | 0)) || j.contains_aljjnj_k$(Jt(t, ga(t, sr) + M(V, 3) | 0, wa(t, sr) + M($r, 3) | 0))) && (rr = !0);
                            }
                        }
                        (rr || ir === 3) && (ns(E, C, j, J), tr = !0);
                    }
                } while (tr);
                for (var kr = wr(), qr = E.iterator_jk1svi_k$(); qr.hasNext_bitz1p_k$();) {
                    var dr = qr.next_20eer_k$(), yr = dr.size_1 * p, pr = wt([dr.a_1, dr.b_1, dr.c_1]), lr;
                    if (dr.size_1 < 2) {
                        var xr = Q(3), vr = 0;
                        if (vr < 3)
                            do
                                vr = vr + 1 | 0, xr.add_utx5q5_k$(!1);
                            while (vr < 3);
                        lr = xr;
                    }
                    else {
                        var or = Q(3), Mr = 0;
                        if (Mr < 3)
                            do {
                                var Er = Mr;
                                Mr = Mr + 1 | 0;
                                var br = j.contains_aljjnj_k$(P_(pr.get_c1px32_k$(Er), pr.get_c1px32_k$((Er + 1 | 0) % 3 | 0)));
                                or.add_utx5q5_k$(br);
                            } while (Mr < 3);
                        lr = or;
                    }
                    var Ir = lr, Tr;
                    r: {
                        var Nr;
                        if (Wr(Ir, ee) ? Nr = Ir.isEmpty_y1axqb_k$() : Nr = !1, Nr) {
                            Tr = 0;
                            break r;
                        }
                        for (var Dr = 0, jr = Ir.iterator_jk1svi_k$(); jr.hasNext_bitz1p_k$();) {
                            var Xr = jr.next_20eer_k$();
                            Xr && (Dr = Dr + 1 | 0, j1(Dr));
                        }
                        Tr = Dr;
                    }
                    switch (Tr) {
                        case 0:
                            var Fr = new Za(dr.a_1, dr.b_1, dr.c_1, yr);
                            kr.add_utx5q5_k$(Fr);
                            break;
                        case 1:
                            var Pr = Ir.indexOf_si1fv9_k$(!0), Or = pr.get_c1px32_k$(Pr), Hr = pr.get_c1px32_k$((Pr + 1 | 0) % 3 | 0), Ur = pr.get_c1px32_k$((Pr + 2 | 0) % 3 | 0), Vr = P_(Or, Hr), Yr = new Za(Or, Vr, Ur, yr * .5);
                            kr.add_utx5q5_k$(Yr);
                            var Qr = new Za(Vr, Hr, Ur, yr * .5);
                            kr.add_utx5q5_k$(Qr);
                            break;
                        default:
                            var zr = Ir.indexOf_si1fv9_k$(!1), ve = pr.get_c1px32_k$(zr), Zr = pr.get_c1px32_k$((zr + 1 | 0) % 3 | 0), ie = pr.get_c1px32_k$((zr + 2 | 0) % 3 | 0), Gr = P_(Zr, ie), ye = P_(ie, ve), Lr = new Za(ie, ye, Gr, yr * .5);
                            kr.add_utx5q5_k$(Lr);
                            var we = new Za(ye, ve, Zr, yr * .5);
                            kr.add_utx5q5_k$(we);
                            var Br = new Za(ye, Zr, Gr, yr * .5);
                            kr.add_utx5q5_k$(Br);
                            break;
                    }
                }
                return Wt(kr, d);
            }
            function fn(t, a, _) {
                var i = _.component1_7eebsc_k$(), v = _.component2_7eebsb_k$(), s = Ba(), u = Ba(), $ = Ba(), k = wr(), o = wr(), p = i.iterator_jk1svi_k$();
                r: for (; p.hasNext_bitz1p_k$();) {
                    var x = p.next_20eer_k$(), g = .6 * x.size_1;
                    if (t1(u, s, v, a, x.a_1) < g || t1(u, s, v, a, x.b_1) < g || t1(u, s, v, a, x.c_1) < g)
                        continue r;
                    var c = pa(s, v, x.a_1), y = pa(s, v, x.b_1), b = pa(s, v, x.c_1), m = wt([Qe(c, y, .5), Qe(y, b, .5), Qe(b, c, .5), new ne((c.x_1 + y.x_1 + b.x_1) / 3, (c.y_1 + y.y_1 + b.y_1) / 3)]), z;
                    e: {
                        var d;
                        if (Wr(m, ee) ? d = m.isEmpty_y1axqb_k$() : d = !1, d) {
                            z = !1;
                            break e;
                        }
                        for (var j = m.iterator_jk1svi_k$(); j.hasNext_bitz1p_k$();) {
                            var E = j.next_20eer_k$();
                            if (Xn(a, E) < g * .5) {
                                z = !0;
                                break e;
                            }
                        }
                        z = !1;
                    }
                    if (z)
                        continue r;
                    for (var C = wt([x.a_1, x.b_1, x.c_1]), A = Q(hr(C, 10)), I = C.iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                        var R = I.next_20eer_k$(), S = $.get_wei43m_k$(R), L;
                        if (S == null) {
                            var O = pa(s, v, R);
                            k.add_utx5q5_k$(O);
                            var F = Ga(k);
                            $.put_4fpzoq_k$(R, F), L = F;
                        }
                        else
                            L = S;
                        var P = L;
                        A.add_utx5q5_k$(P);
                    }
                    var U = A, G;
                    je(c, y, b) > 0 ? G = new Int32Array([U.get_c1px32_k$(0), U.get_c1px32_k$(1), U.get_c1px32_k$(2)]) : G = new Int32Array([U.get_c1px32_k$(0), U.get_c1px32_k$(2), U.get_c1px32_k$(1)]);
                    var W = G;
                    o.add_utx5q5_k$(W);
                }
                for (var Z = a_(a.loops_1), K = { _v: 0 }, Y = a.loops_1, X = Q(hr(Y, 10)), tr = Y.iterator_jk1svi_k$(); tr.hasNext_bitz1p_k$();) {
                    for (var _r = tr.next_20eer_k$(), J = 0, ir = _r.get_size_woubt6_k$(), rr = new Int32Array(ir); J < ir;) {
                        var ar = J;
                        rr[ar] = K._v + ar | 0, J = J + 1 | 0;
                    }
                    K._v = K._v + _r.get_size_woubt6_k$() | 0, X.add_utx5q5_k$(rr);
                }
                var mr = X, sr = Vs(t, o);
                if (sr.isEmpty_y1axqb_k$())
                    return new Un(Z, at(), z_(new D_(mr, at(), a.fine_1)), k);
                for (var nr = Ba(), V = Ka(Z), $r = Q(hr(sr, 10)), kr = sr.iterator_jk1svi_k$(); kr.hasNext_bitz1p_k$();) {
                    var qr = kr.next_20eer_k$(), dr = new Me(da(nr, V, k, qr[0]), da(nr, V, k, qr[1]), da(nr, V, k, qr[2]));
                    $r.add_utx5q5_k$(dr);
                }
                for (var yr = $r, pr = Q(hr(yr, 10)), lr = yr.iterator_jk1svi_k$(); lr.hasNext_bitz1p_k$();) {
                    var xr = lr.next_20eer_k$(), vr = new Int32Array([xr.a_1, xr.b_1, xr.c_1]);
                    pr.add_utx5q5_k$(vr);
                }
                var or = mi(t, pr), Mr;
                if (or == null)
                    return null;
                Mr = or;
                var Er = Mr;
                es(t, V, yr, Er, a);
                var br = Sa(t, V, mr, Er), Ir;
                if (br == null)
                    return null;
                Ir = br;
                for (var Tr = Ir, Nr = Q(hr(Tr, 10)), Dr = Tr.iterator_jk1svi_k$(); Dr.hasNext_bitz1p_k$();) {
                    for (var jr = Dr.next_20eer_k$(), Xr = ge, Fr = Q(hr(jr, 10)), Pr = jr.iterator_jk1svi_k$(); Pr.hasNext_bitz1p_k$();) {
                        for (var Or = Pr.next_20eer_k$(), Hr = Q(Or.length), Ur = 0, Vr = Or.length; Ur < Vr;) {
                            var Yr = Or[Ur];
                            Ur = Ur + 1 | 0;
                            var Qr = V.get_c1px32_k$(Yr);
                            Hr.add_utx5q5_k$(Qr);
                        }
                        Fr.add_utx5q5_k$(Hr);
                    }
                    var zr = new D_(jr, Xr.hexLattice_4y830_k$(Fr, a.first_1, 1), a.first_1);
                    Nr.add_utx5q5_k$(zr);
                }
                return new Un(V, yr, Nr, k);
            }
            function Vs(t, a) {
                var _ = a, i = 0;
                if (i < 64)
                    do {
                        i = i + 1 | 0;
                        for (var v = hi(), s = _.iterator_jk1svi_k$(); s.hasNext_bitz1p_k$();) {
                            var u = s.next_20eer_k$(), $ = 0;
                            if ($ <= 2)
                                do {
                                    var k = $;
                                    $ = $ + 1 | 0;
                                    var o = iv(ge, u[k], u[(k + 1 | 0) % 3 | 0]);
                                    v.add_utx5q5_k$(o);
                                } while ($ <= 2);
                        }
                        for (var p = Ba(), x = new Int32Array(_.get_size_woubt6_k$()), g = _.iterator_jk1svi_k$(), c = 0; g.hasNext_bitz1p_k$();) {
                            var y = c;
                            c = c + 1 | 0;
                            var b = g.next_20eer_k$(), m = 0;
                            if (m <= 2)
                                do {
                                    var z = m;
                                    m = m + 1 | 0;
                                    var d = b[z], j = b[(z + 1 | 0) % 3 | 0];
                                    if (!v.contains_aljjnj_k$(iv(ge, j, d))) {
                                        x[y] = x[y] + 1 | 0;
                                        var E = p.get_wei43m_k$(d), C = (E ?? 0) + 1 | 0;
                                        p.put_4fpzoq_k$(d, C);
                                    }
                                } while (m <= 2);
                        }
                        for (var A = wv(), I = p.get_entries_p20ztl_k$().iterator_jk1svi_k$(); I.hasNext_bitz1p_k$();) {
                            var R = I.next_20eer_k$();
                            R.get_value_j01efc_k$() > 1 && A.put_4fpzoq_k$(R.get_key_18j28a_k$(), R.get_value_j01efc_k$());
                        }
                        for (var S = A.get_keys_wop4xp_k$(), L = _, O = wr(), F = 0, P = L.iterator_jk1svi_k$(); P.hasNext_bitz1p_k$();) {
                            var U = P.next_20eer_k$(), G = F;
                            F = G + 1 | 0;
                            var W = b_(G), Z;
                            if (x[W] < 3) {
                                var K;
                                if (x[W] > 0) {
                                    var Y;
                                    r: {
                                        for (var X = 0, tr = U.length; X < tr;) {
                                            var _r = U[X];
                                            if (X = X + 1 | 0, S.contains_aljjnj_k$(_r)) {
                                                Y = !0;
                                                break r;
                                            }
                                        }
                                        Y = !1;
                                    }
                                    K = Y;
                                }
                                else
                                    K = !1;
                                Z = !K;
                            }
                            else
                                Z = !1;
                            Z && O.add_utx5q5_k$(U);
                        }
                        var J = O;
                        if (J.get_size_woubt6_k$() === _.get_size_woubt6_k$())
                            return _;
                        _ = J;
                    } while (i < 64);
                return _;
            }
            function iv(t, a, _) { return Q_(ut(ae(a), 32), m_(ae(_), new gt(-1, 0))); }
            function es(t, a, _, i, v) {
                for (var s = Ba(), u = _.iterator_jk1svi_k$(); u.hasNext_bitz1p_k$();)
                    for (var $ = u.next_20eer_k$(), k = new Int32Array([$.a_1, $.b_1, $.c_1]), o = 0, p = k.length; o < p;) {
                        var x = k[o];
                        o = o + 1 | 0;
                        var g = s.get_wei43m_k$(x), c;
                        if (g == null) {
                            var y = wr();
                            s.put_4fpzoq_k$(x, y), c = y;
                        }
                        else
                            c = g;
                        c.add_utx5q5_k$($);
                    }
                var b = 0;
                if (b < 2)
                    do {
                        b = b + 1 | 0;
                        for (var m = i.iterator_jk1svi_k$(); m.hasNext_bitz1p_k$();) {
                            var z = m.next_20eer_k$(), d = 0, j = z.length;
                            r: for (; d < j;) {
                                var E = d, C = z[d];
                                d = d + 1 | 0;
                                var A = a.get_c1px32_k$(C), I = v.distance_enor6e_k$(A), R = .8660254037844386 * .5 * (fe(A, a.get_c1px32_k$(z[(E + 1 | 0) % z.length | 0])) + fe(A, a.get_c1px32_k$(z[((E - 1 | 0) + z.length | 0) % z.length | 0]))), S = v.distance_enor6e_k$(new ne(A.x_1 + .5, A.y_1)) - v.distance_enor6e_k$(new ne(A.x_1 - .5, A.y_1)), L = v.distance_enor6e_k$(new ne(A.x_1, A.y_1 + .5)) - v.distance_enor6e_k$(new ne(A.x_1, A.y_1 - .5)), O = se(S, L);
                                if (O < 1e-6)
                                    continue r;
                                var F = Ea(s, C).iterator_jk1svi_k$();
                                if (!F.hasNext_bitz1p_k$())
                                    throw Pe();
                                for (var P = F.next_20eer_k$(), U = wt([P.a_1, P.b_1, P.c_1]), G = wr(), W = U.iterator_jk1svi_k$(); W.hasNext_bitz1p_k$();) {
                                    var Z = W.next_20eer_k$();
                                    Z !== C && G.add_utx5q5_k$(Z);
                                }
                                var K = G.iterator_jk1svi_k$();
                                if (!K.hasNext_bitz1p_k$())
                                    throw Pe();
                                for (var Y = K.next_20eer_k$(), X = fe(a.get_c1px32_k$(Y), A); K.hasNext_bitz1p_k$();) {
                                    var tr = K.next_20eer_k$(), _r = fe(a.get_c1px32_k$(tr), A), J = X;
                                    X = Math.min(J, _r);
                                }
                                for (var ir = X; F.hasNext_bitz1p_k$();) {
                                    for (var rr = F.next_20eer_k$(), ar = wt([rr.a_1, rr.b_1, rr.c_1]), mr = wr(), sr = ar.iterator_jk1svi_k$(); sr.hasNext_bitz1p_k$();) {
                                        var nr = sr.next_20eer_k$();
                                        nr !== C && mr.add_utx5q5_k$(nr);
                                    }
                                    var V = mr.iterator_jk1svi_k$();
                                    if (!V.hasNext_bitz1p_k$())
                                        throw Pe();
                                    for (var $r = V.next_20eer_k$(), kr = fe(a.get_c1px32_k$($r), A); V.hasNext_bitz1p_k$();) {
                                        var qr = V.next_20eer_k$(), dr = fe(a.get_c1px32_k$(qr), A), yr = kr;
                                        kr = Math.min(yr, dr);
                                    }
                                    var pr = kr, lr = ir;
                                    ir = Math.min(lr, pr);
                                }
                                var xr = ir, vr = .4 * xr, or = Lt(R - I, -vr, vr), Mr = 0;
                                if (Mr < 4)
                                    e: do {
                                        Mr = Mr + 1 | 0;
                                        var Er = or;
                                        if (Math.abs(Er) < .25)
                                            break e;
                                        var br = ke(new ne(A.x_1 + S / O * or, A.y_1 + L / O * or));
                                        if (a1(v, s, a, C, br, R)) {
                                            a.set_82063s_k$(C, br);
                                            break e;
                                        }
                                        or = or * .5;
                                    } while (Mr < 4);
                            }
                        }
                    } while (b < 2);
            }
            function mi(t, a) {
                for (var _ = hi(), i = a.iterator_jk1svi_k$(); i.hasNext_bitz1p_k$();) {
                    var v = i.next_20eer_k$(), s = 0;
                    if (s <= 2)
                        do {
                            var u = s;
                            s = s + 1 | 0;
                            var $ = iv(t, v[u], v[(u + 1 | 0) % 3 | 0]);
                            _.add_utx5q5_k$($);
                        } while (s <= 2);
                }
                for (var k = Ba(), o = a.iterator_jk1svi_k$(); o.hasNext_bitz1p_k$();) {
                    var p = o.next_20eer_k$(), x = 0;
                    if (x <= 2)
                        do {
                            var g = x;
                            x = x + 1 | 0;
                            var c = p[g], y = p[(g + 1 | 0) % 3 | 0];
                            if (!_.contains_aljjnj_k$(iv(t, y, c)) && k.put_4fpzoq_k$(c, y) != null)
                                return null;
                        } while (x <= 2);
                }
                var b = wr(), m = hi(), z = k.get_keys_wop4xp_k$().iterator_jk1svi_k$();
                r: for (; z.hasNext_bitz1p_k$();) {
                    var d = z.next_20eer_k$();
                    if (m.contains_aljjnj_k$(d))
                        continue r;
                    for (var j = wr(), E = d; !m.contains_aljjnj_k$(E);) {
                        var C = E;
                        m.add_utx5q5_k$(C);
                        var A = E;
                        j.add_utx5q5_k$(A);
                        var I = k.get_wei43m_k$(E), R;
                        if (I == null)
                            return null;
                        R = I, E = R;
                    }
                    if (E !== d || j.get_size_woubt6_k$() < 3)
                        return null;
                    var S = fi(j);
                    b.add_utx5q5_k$(S);
                }
                return b;
            }
            function Sa(t, a, _, i) {
                for (var v = Xt(_, i), s = Q(hr(v, 10)), u = v.iterator_jk1svi_k$(); u.hasNext_bitz1p_k$();) {
                    for (var $ = u.next_20eer_k$(), k = Q($.length), o = 0, p = $.length; o < p;) {
                        var x = $[o];
                        o = o + 1 | 0;
                        var g = a.get_c1px32_k$(x);
                        k.add_utx5q5_k$(g);
                    }
                    s.add_utx5q5_k$(k);
                }
                for (var c = s, y = Q(hr(c, 10)), b = c.iterator_jk1svi_k$(); b.hasNext_bitz1p_k$();) {
                    var m = b.next_20eer_k$(), z = $_(m);
                    y.add_utx5q5_k$(z);
                }
                for (var d = y, j = 0, E = v.get_size_woubt6_k$(), C = new Int32Array(E); j < E;)
                    C[j] = -1, j = j + 1 | 0;
                var A = C, I = 0, R = v.get_size_woubt6_k$() - 1 | 0;
                if (I <= R)
                    do {
                        var S = I;
                        I = I + 1 | 0;
                        var L = -1, O = 0, F = v.get_size_woubt6_k$() - 1 | 0;
                        if (O <= F)
                            r: do {
                                var P = O;
                                O = O + 1 | 0;
                                var U;
                                if (S === P)
                                    U = !0;
                                else {
                                    var G = d.get_c1px32_k$(P), W = Math.abs(G), Z = d.get_c1px32_k$(S);
                                    U = W <= Math.abs(Z);
                                }
                                if (U || !vn(c.get_c1px32_k$(S).get_c1px32_k$(0), c.get_c1px32_k$(P)))
                                    continue r;
                                var K;
                                if (L < 0)
                                    K = !0;
                                else {
                                    var Y = d.get_c1px32_k$(P), X = Math.abs(Y), tr = d.get_c1px32_k$(L);
                                    K = X < Math.abs(tr);
                                }
                                K && (L = P);
                            } while (O <= F);
                        A[S] = L;
                    } while (I <= R);
                var _r = Ye(v), J;
                r: {
                    var ir;
                    if (Wr(_r, ee) ? ir = _r.isEmpty_y1axqb_k$() : ir = !1, ir) {
                        J = !1;
                        break r;
                    }
                    var rr = _r.first_1, ar = _r.last_1;
                    if (rr <= ar)
                        do {
                            var mr = rr;
                            rr = rr + 1 | 0;
                            var sr = mr;
                            if (!Ai(_, d, sr) && (A[sr] < 0 || !Ai(_, d, A[sr]))) {
                                J = !0;
                                break r;
                            }
                        } while (mr !== ar);
                    J = !1;
                }
                if (J)
                    return null;
                var nr = Ye(v), V;
                r: {
                    var $r;
                    if (Wr(nr, ee) ? $r = nr.isEmpty_y1axqb_k$() : $r = !1, $r) {
                        V = !1;
                        break r;
                    }
                    var kr = nr.first_1, qr = nr.last_1;
                    if (kr <= qr)
                        do {
                            var dr = kr;
                            kr = kr + 1 | 0;
                            var yr = dr;
                            if (yr > 0 && Ai(_, d, yr) && (A[yr] < 0 || Ai(_, d, A[yr]))) {
                                V = !0;
                                break r;
                            }
                        } while (dr !== qr);
                    V = !1;
                }
                if (V)
                    return null;
                var pr = Ye(v), lr = wr(), xr = pr.first_1, vr = pr.last_1;
                if (xr <= vr)
                    do {
                        var or = xr;
                        xr = xr + 1 | 0;
                        var Mr = or;
                        Ai(_, d, Mr) && lr.add_utx5q5_k$(or);
                    } while (or !== vr);
                for (var Er = Q(hr(lr, 10)), br = lr.iterator_jk1svi_k$(); br.hasNext_bitz1p_k$();) {
                    var Ir = br.next_20eer_k$(), Tr = z_($n(d, v, Ir, !0)), Nr = Ye(v), Dr = wr(), jr = Nr.first_1, Xr = Nr.last_1;
                    if (jr <= Xr)
                        do {
                            var Fr = jr;
                            jr = jr + 1 | 0, A[Fr] === Ir && Dr.add_utx5q5_k$(Fr);
                        } while (Fr !== Xr);
                    for (var Pr = Q(hr(Dr, 10)), Or = Dr.iterator_jk1svi_k$(); Or.hasNext_bitz1p_k$();) {
                        var Hr = Or.next_20eer_k$(), Ur = $n(d, v, Hr, !1);
                        Pr.add_utx5q5_k$(Ur);
                    }
                    var Vr = Xt(Tr, Pr);
                    Er.add_utx5q5_k$(Vr);
                }
                return Er;
            }
            function r1(t, a, _) {
                for (var i = Ka(a_(a.loops_1)), v = { _v: 0 }, s = a.loops_1, u = Q(hr(s, 10)), $ = s.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                    for (var k = $.next_20eer_k$(), o = 0, p = k.get_size_woubt6_k$(), x = new Int32Array(p); o < p;) {
                        var g = o;
                        x[g] = v._v + g | 0, o = o + 1 | 0;
                    }
                    v._v = v._v + k.get_size_woubt6_k$() | 0, u.add_utx5q5_k$(x);
                }
                for (var c = Ka(u), y = new Float64Array(c.get_size_woubt6_k$()), b = 0, m = c.get_size_woubt6_k$(), z = bn(m); b < m;)
                    z[b] = !0, b = b + 1 | 0;
                var d = z, j = wr(), E = Bt(_.maxRows_1, 0, 24), C = 0;
                if (C < E)
                    do {
                        C = C + 1 | 0;
                        r: {
                            var A;
                            e: {
                                for (var I = 0, R = d.length; I < R;) {
                                    var S = d[I];
                                    if (I = I + 1 | 0, S) {
                                        A = !1;
                                        break e;
                                    }
                                }
                                A = !0;
                            }
                            if (A)
                                break r;
                            var L = 0, O = c.get_size_woubt6_k$() - 1 | 0;
                            if (L <= O)
                                e: do {
                                    var F = L;
                                    if (L = L + 1 | 0, !d[F])
                                        continue e;
                                    var P = c.get_c1px32_k$(F), U = ji(ge, a, i, c, F, y[F]);
                                    if (U == null) {
                                        d[F] = !1;
                                        continue e;
                                    }
                                    for (var G = U.component1_7eebsc_k$(), W = U.component2_7eebsb_k$(), Z = U.component3_7eebsa_k$(), K = 0, Y = G.get_size_woubt6_k$(), X = new Int32Array(Y); K < Y;) {
                                        var tr = K;
                                        X[tr] = i.get_size_woubt6_k$() + tr | 0, K = K + 1 | 0;
                                    }
                                    var _r = X;
                                    Ie(i, G);
                                    var J = Zt.zipRows_5apa29_k$(P, _r, W);
                                    Ie(j, J), c.set_82063s_k$(F, _r), y[F] = y[F] + Z;
                                } while (L <= O);
                        }
                    } while (C < E);
                for (var ir = Q(hr(c, 10)), rr = c.iterator_jk1svi_k$(); rr.hasNext_bitz1p_k$();) {
                    for (var ar = rr.next_20eer_k$(), mr = Q(ar.length), sr = 0, nr = ar.length; sr < nr;) {
                        var V = ar[sr];
                        sr = sr + 1 | 0;
                        var $r = i.get_c1px32_k$(V);
                        mr.add_utx5q5_k$($r);
                    }
                    ir.add_utx5q5_k$(mr);
                }
                var kr = ir;
                if (!C_(kr))
                    return null;
                for (var qr = 0, dr = a.loops_1.iterator_jk1svi_k$(); dr.hasNext_bitz1p_k$();) {
                    var yr = dr.next_20eer_k$(), pr = qr;
                    qr = pr + yr.get_size_woubt6_k$() | 0;
                }
                var lr = qr, xr = yn(i, lr), vr = un(t, kr, a.coarse_1, _), or = fn(t, vr, rs(t, vr));
                if (or == null) {
                    var Mr = t.hexLattice$default_75mfjf_k$(kr, vr.coarse_1);
                    return new Un(i, j, z_(new D_(m1(c), Mr, vr.first_1)), Xt(xr, Mr));
                }
                for (var Er = wr(), br = c.iterator_jk1svi_k$(); br.hasNext_bitz1p_k$();) {
                    var Ir = br.next_20eer_k$(), Tr = c1(Ir);
                    Ie(Er, Tr);
                }
                var Nr = Er, Dr = i.get_size_woubt6_k$() - Nr.get_size_woubt6_k$() | 0, jr = yn(or.points_1, Nr.get_size_woubt6_k$());
                Ie(i, jr);
                for (var Xr = or.triangles_1, Fr = Q(hr(Xr, 10)), Pr = Xr.iterator_jk1svi_k$(); Pr.hasNext_bitz1p_k$();) {
                    var Or = Pr.next_20eer_k$(), Hr = new Me(qi(Nr, Dr, Or.a_1), qi(Nr, Dr, Or.b_1), qi(Nr, Dr, Or.c_1));
                    Fr.add_utx5q5_k$(Hr);
                }
                Ie(j, Fr);
                for (var Ur = or.regions_1, Vr = Q(hr(Ur, 10)), Yr = Ur.iterator_jk1svi_k$(); Yr.hasNext_bitz1p_k$();) {
                    for (var Qr = Yr.next_20eer_k$(), zr = Qr.loops_1, ve = Q(hr(zr, 10)), Zr = zr.iterator_jk1svi_k$(); Zr.hasNext_bitz1p_k$();) {
                        for (var ie = Zr.next_20eer_k$(), Gr = 0, ye = ie.length, Lr = new Int32Array(ye); Gr < ye;) {
                            var we = Gr;
                            Lr[we] = qi(Nr, Dr, ie[we]), Gr = Gr + 1 | 0;
                        }
                        ve.add_utx5q5_k$(Lr);
                    }
                    var Br = new D_(ve, Qr.candidates_1, Qr.spacing_1);
                    Vr.add_utx5q5_k$(Br);
                }
                var Jr = Vr;
                return new Un(i, j, Jr, Xt(xr, or.interior_1));
            }
            function Ra(t, a, _) { this.positions_1 = t, this.anchors_1 = a, this.step_1 = _; }
            T(Ra).component1_7eebsc_k$ = function () { return this.positions_1; }, T(Ra).component2_7eebsb_k$ = function () { return this.anchors_1; }, T(Ra).component3_7eebsa_k$ = function () { return this.step_1; }, T(Ra).toString = function () { return "RowStep(positions=" + Re(this.positions_1) + ", anchors=" + Re(this.anchors_1) + ", step=" + this.step_1 + ")"; }, T(Ra).hashCode = function () { var t = st(this.positions_1); return t = M(t, 31) + st(this.anchors_1) | 0, t = M(t, 31) + na(this.step_1) | 0, t; }, T(Ra).equals = function (t) { return this === t ? !0 : !(!(t instanceof Ra) || !ce(this.positions_1, t.positions_1) || !ce(this.anchors_1, t.anchors_1) || !ce(this.step_1, t.step_1)); };
            function ji(t, a, _, i, v, s) {
                for (var u = i.get_c1px32_k$(v), $ = Q(u.length), k = 0, o = u.length; k < o;) {
                    var p = u[k];
                    k = k + 1 | 0;
                    var x = _.get_c1px32_k$(p);
                    $.add_utx5q5_k$(x);
                }
                var g = $, c = g.get_size_woubt6_k$();
                if (c < 6)
                    return null;
                for (var y = 0, b = new Float64Array(c); y < c;) {
                    var m = y;
                    b[m] = fe(g.get_c1px32_k$(m), g.get_c1px32_k$((m + 1 | 0) % c | 0)), y = y + 1 | 0;
                }
                var z = b, d = yv(z), j = a.target_nopobv_k$(s), E = c >= 12 && j >= d * 1.41 && d * 2 <= a.coarse_1 * 1.41;
                if (!E && j >= a.coarse_1 * .95)
                    return null;
                var C = E ? 2 * .8660254037844386 : .8660254037844386, A = Zt, I = 2 * C * C, R = Math.ceil(I), S = te(R), L = Math.max(2, S), O = A.smoothedNormals_3j97ky_k$(g, L), F = O.component1_7eebsc_k$(), P = O.component2_7eebsb_k$(), U, G, W, Z;
                if (E) {
                    for (var K = c / 2 | 0, Y = 0, X = new Int32Array(K); Y < K;) {
                        var tr = Y;
                        X[tr] = (M(2, tr) + 1 | 0) % c | 0, Y = Y + 1 | 0;
                    }
                    U = X;
                    for (var _r = U, J = Q(_r.length), ir = 0, rr = _r.length; ir < rr;) {
                        var ar = _r[ir];
                        ir = ir + 1 | 0;
                        var mr = g.get_c1px32_k$(ar);
                        J.add_utx5q5_k$(mr);
                    }
                    G = J;
                    for (var sr = U, nr = Q(sr.length), V = 0, $r = sr.length; V < $r;) {
                        var kr = sr[V];
                        V = V + 1 | 0;
                        var qr = Wt(F[kr], P[kr]);
                        nr.add_utx5q5_k$(qr);
                    }
                    W = nr;
                    for (var dr = 0, yr = new Float64Array(K); dr < K;) {
                        var pr = dr, lr = U[pr], xr = (z[((lr - 1 | 0) + c | 0) % c | 0] + z[lr]) * .5;
                        yr[pr] = 1.7320508075688772 * (xr + d) * .5, dr = dr + 1 | 0;
                    }
                    Z = yr;
                }
                else {
                    for (var vr = 0, or = new Int32Array(c); vr < c;) {
                        var Mr = vr;
                        or[Mr] = Mr, vr = vr + 1 | 0;
                    }
                    U = or;
                    var Er = Q(c), br = 0;
                    if (br < c)
                        do {
                            var Ir = br;
                            br = br + 1 | 0;
                            var Tr = Qe(g.get_c1px32_k$(Ir), g.get_c1px32_k$((Ir + 1 | 0) % c | 0), .5);
                            Er.add_utx5q5_k$(Tr);
                        } while (br < c);
                    G = Er;
                    var Nr = Q(c), Dr = 0;
                    if (Dr < c)
                        do {
                            var jr = Dr;
                            Dr = Dr + 1 | 0;
                            var Xr = F[jr] + F[(jr + 1 | 0) % c | 0], Fr = P[jr] + P[(jr + 1 | 0) % c | 0], Pr = se(Xr, Fr), Or = De(Pr, 1e-9), Hr = Wt(Xr / Or, Fr / Or);
                            Nr.add_utx5q5_k$(Hr);
                        } while (Dr < c);
                    W = Nr;
                    for (var Ur = 0, Vr = new Float64Array(c); Ur < c;) {
                        var Yr = Ur;
                        Vr[Yr] = .8660254037844386 * (z[Yr] + d) * .5, Ur = Ur + 1 | 0;
                    }
                    Z = Vr;
                }
                for (var Qr = Q(hr(i, 10)), zr = i.iterator_jk1svi_k$(); zr.hasNext_bitz1p_k$();) {
                    for (var ve = zr.next_20eer_k$(), Zr = Q(ve.length), ie = 0, Gr = ve.length; ie < Gr;) {
                        var ye = ve[ie];
                        ie = ie + 1 | 0;
                        var Lr = _.get_c1px32_k$(ye);
                        Zr.add_utx5q5_k$(Lr);
                    }
                    Qr.add_utx5q5_k$(Zr);
                }
                for (var we = new l_(Qr, d), Br = G.get_size_woubt6_k$(), Jr = 0, be = new Float64Array(Br); Jr < Br;) {
                    var le = Jr, oe = Z[le], ze = .45 * we.rayDistance_wtp2i6_k$(G.get_c1px32_k$(le), W.get_c1px32_k$(le).first_1, W.get_c1px32_k$(le).second_1, Z[le] / .45 * 1.01 + 1e-6);
                    be[le] = Math.min(oe, ze), Jr = Jr + 1 | 0;
                }
                for (var he = be, Ae = 0, qe = new Float64Array(Br); Ae < Br;) {
                    var Ne = Ae;
                    qe[Ne] = fe(G.get_c1px32_k$(Ne), G.get_c1px32_k$((Ne + 1 | 0) % Br | 0)), Ae = Ae + 1 | 0;
                }
                var Ze = qe;
                Zt.minSmooth_pw27yc_k$(he, Ze, .4);
                var He = l1(0, Br), Ee;
                r: {
                    var Ue;
                    if (Wr(He, ee) ? Ue = He.isEmpty_y1axqb_k$() : Ue = !1, Ue) {
                        Ee = !1;
                        break r;
                    }
                    var Le = He.first_1, Je = He.last_1;
                    if (Le <= Je)
                        do {
                            var Te = Le;
                            Le = Le + 1 | 0;
                            var Ve = Te;
                            if (he[Ve] < Z[Ve] * .6) {
                                Ee = !0;
                                break r;
                            }
                        } while (Te !== Je);
                    Ee = !1;
                }
                if (Ee)
                    return null;
                var Be = Q(Br), et = 0;
                if (et < Br)
                    do {
                        var Ce = et;
                        et = et + 1 | 0;
                        var St = ke(new ne(G.get_c1px32_k$(Ce).x_1 + W.get_c1px32_k$(Ce).first_1 * he[Ce], G.get_c1px32_k$(Ce).y_1 + W.get_c1px32_k$(Ce).second_1 * he[Ce]));
                        Be.add_utx5q5_k$(St);
                    } while (et < Br);
                var it = Be, We;
                if (Gv(it))
                    We = !0;
                else {
                    var rt = $_(it);
                    We = Math.abs(rt) < 1e-6;
                }
                if (We)
                    return null;
                for (var $t = i.iterator_jk1svi_k$(), vt = 0; $t.hasNext_bitz1p_k$();) {
                    var mt = vt;
                    vt = vt + 1 | 0;
                    var Pt = $t.next_20eer_k$(), Ht;
                    if (mt !== v) {
                        for (var ba = Q(Pt.length), fa = 0, Ut = Pt.length; fa < Ut;) {
                            var Fe = Pt[fa];
                            fa = fa + 1 | 0;
                            var dt = _.get_c1px32_k$(Fe);
                            ba.add_utx5q5_k$(dt);
                        }
                        Ht = _v(it, ba);
                    }
                    else
                        Ht = !1;
                    if (Ht)
                        return null;
                }
                for (var jt = Xt(g, it), Vt = 0, yt = new Int32Array(c); Vt < c;) {
                    var Rt = Vt;
                    yt[Rt] = Rt, Vt = Vt + 1 | 0;
                }
                for (var ha = yt, Xe = 0, za = new Int32Array(Br); Xe < Br;) {
                    var H_ = Xe;
                    za[H_] = c + H_ | 0, Xe = Xe + 1 | 0;
                }
                for (var Dt = za, Ja = Zt.zipRows_5apa29_k$(ha, Dt, U).iterator_jk1svi_k$(); Ja.hasNext_bitz1p_k$();) {
                    var c_ = Ja.next_20eer_k$(), Ge = jt.get_c1px32_k$(c_.a_1), Mt = jt.get_c1px32_k$(c_.b_1), Se = jt.get_c1px32_k$(c_.c_1), $a = Ke(Ge, Mt), Da = Ke(Mt, Se), Va = Ke(Se, Ge), At = Math.max(Da, Va), ma = Math.max($a, At);
                    if (je(Ge, Mt, Se) <= ma * .08)
                        return null;
                }
                return new Ra(it, U, yv(he));
            }
            function F_(t, a, _) { var i = Math.cos(_), v = Math.sin(_), s = a.x_1 - t.x_1, u = a.y_1 - t.y_1; return new ne(t.x_1 + s * i - u * v, t.y_1 + s * v + u * i); }
            function Oe(t, a, _) { return ke(F_(a, _, t.angle_1)); }
            function ts(t, a, _) { return function (i) { return new ne(t + ga(ge, i) * a, _ + wa(ge, i) * a); }; }
            function Bn(t, a, _, i) {
                t.add_utx5q5_k$(i), a.add_utx5q5_k$(i);
                for (var v = wt([o_(ge, i.apex_1, i.left_1), o_(ge, i.apex_1, i.right_1), o_(ge, i.left_1, i.right_1)]).iterator_jk1svi_k$(); v.hasNext_bitz1p_k$();) {
                    var s = v.next_20eer_k$(), u = _.get_wei43m_k$(s), $;
                    if (u == null) {
                        var k = wr();
                        _.put_4fpzoq_k$(s, k), $ = k;
                    }
                    else
                        $ = u;
                    $.add_utx5q5_k$(i);
                }
            }
            function e1(t, a) {
                a.leaf_1 = !1;
                for (var _ = wt([o_(ge, a.apex_1, a.left_1), o_(ge, a.apex_1, a.right_1), o_(ge, a.left_1, a.right_1)]).iterator_jk1svi_k$(); _.hasNext_bitz1p_k$();) {
                    var i = _.next_20eer_k$(), v = t.get_wei43m_k$(i);
                    v?.remove_cedx0m_k$(a);
                }
            }
            function ru(t) { return ((ga(ge, t.left_1) + ga(ge, t.right_1) | 0) % 2 | 0) === 0 && ((wa(ge, t.left_1) + wa(ge, t.right_1) | 0) % 2 | 0) === 0; }
            function as(t, a) {
                var _ = t.get_wei43m_k$(o_(ge, a.left_1, a.right_1)), i;
                if (_ == null)
                    i = null;
                else {
                    var v;
                    r: {
                        for (var s = _.iterator_jk1svi_k$(); s.hasNext_bitz1p_k$();) {
                            var u = s.next_20eer_k$();
                            if (u !== a && u.leaf_1) {
                                v = u;
                                break r;
                            }
                        }
                        v = null;
                    }
                    i = v;
                }
                return i;
            }
            function hn(t, a) { return o_(ge, t.left_1, t.right_1).equals(o_(ge, a.left_1, a.right_1)); }
            function _s(t, a, _, i) { var v = Jt(ge, (ga(ge, i.left_1) + ga(ge, i.right_1) | 0) / 2 | 0, (wa(ge, i.left_1) + wa(ge, i.right_1) | 0) / 2 | 0); e1(t, i), Bn(a, _, t, new O_(v, i.left_1, i.apex_1)), Bn(a, _, t, new O_(v, i.apex_1, i.right_1)); }
            function Mi(t, a, _, i, v) {
                if (v = v === cr ? 0 : v, !i.leaf_1)
                    return !0;
                if (!ru(i) || v > 64 || t.get_size_woubt6_k$() > 24e3)
                    return !1;
                var s = as(a, i);
                return s != null && !hn(i, s) && (!Mi(t, a, _, s, v + 1 | 0) || (s = as(a, i), s != null && !hn(i, s))) ? !1 : (_s(a, t, _, i), s != null && _s(a, t, _, s), !0);
            }
            function eu(t, a, _) { return function (i) { var v = ga(ge, i), s = wa(ge, i); return new ne(t + (v + s * .5) * a, _ + s * .8660254037844386 * a); }; }
            function Wn(t, a, _, i) { t.add_utx5q5_k$(i), a.add_utx5q5_k$(i); var v = i.a_1; _.add_utx5q5_k$(v); var s = i.b_1; _.add_utx5q5_k$(s); var u = i.c_1; _.add_utx5q5_k$(u); }
            function P_(t, a) { return Jt(ge, (ga(ge, t) + ga(ge, a) | 0) / 2 | 0, (wa(ge, t) + wa(ge, a) | 0) / 2 | 0); }
            function ns(t, a, _, i) { t.remove_cedx0m_k$(i); var v = P_(i.a_1, i.b_1), s = P_(i.b_1, i.c_1), u = P_(i.c_1, i.a_1), $ = i.size_1 / 2 | 0; Wn(t, a, _, new T_(i.a_1, v, u, $)), Wn(t, a, _, new T_(v, i.b_1, s, $)), Wn(t, a, _, new T_(u, s, i.c_1, $)), Wn(t, a, _, new T_(s, u, v, $)); }
            function is(t) { return wt([Wt(t.a_1, t.b_1), Wt(t.b_1, t.c_1), Wt(t.c_1, t.a_1)]); }
            function pa(t, a, _) {
                var i = t.get_wei43m_k$(_), v;
                if (i == null) {
                    var s = ke(a(_));
                    t.put_4fpzoq_k$(_, s), v = s;
                }
                else
                    v = i;
                return v;
            }
            function Xn(t, a) { return t.inside_xxxi33_k$(a) ? t.distance_enor6e_k$(a) : -1; }
            function t1(t, a, _, i, v) {
                var s = t.get_wei43m_k$(v), u;
                if (s == null) {
                    var $ = Xn(i, pa(a, _, v));
                    t.put_4fpzoq_k$(v, $), u = $;
                }
                else
                    u = s;
                return u;
            }
            function da(t, a, _, i) {
                var v = t.get_wei43m_k$(i), s;
                if (v == null) {
                    var u = _.get_c1px32_k$(i);
                    a.add_utx5q5_k$(u);
                    var $ = Ga(a);
                    t.put_4fpzoq_k$(i, $), s = $;
                }
                else
                    s = v;
                return s;
            }
            function vs(t, a, _, i) { return new M1(a.a_1 === _ ? i : t.get_c1px32_k$(a.a_1), a.b_1 === _ ? i : t.get_c1px32_k$(a.b_1), a.c_1 === _ ? i : t.get_c1px32_k$(a.c_1)); }
            function a1(t, a, _, i, v, s) {
                if (!t.inside_xxxi33_k$(v) || t.distance_enor6e_k$(v) < .5 * s)
                    return !1;
                var u = Ea(a, i), $;
                r: {
                    var k;
                    if (Wr(u, ee) ? k = u.isEmpty_y1axqb_k$() : k = !1, k) {
                        $ = !0;
                        break r;
                    }
                    for (var o = u.iterator_jk1svi_k$(); o.hasNext_bitz1p_k$();) {
                        var p = o.next_20eer_k$(), x = vs(_, p, i, v), g = x.component1_7eebsc_k$(), c = x.component2_7eebsb_k$(), y = x.component3_7eebsa_k$(), b = vs(_, p, i, _.get_c1px32_k$(i)), m = b.component1_7eebsc_k$(), z = b.component2_7eebsb_k$(), d = b.component3_7eebsa_k$(), j;
                        if (je(g, c, y) > 1e-8) {
                            var E = Kv(g, c, y), C = Kv(m, z, d);
                            j = E >= Math.min(.35, C);
                        }
                        else
                            j = !1;
                        if (!j) {
                            $ = !1;
                            break r;
                        }
                    }
                    $ = !0;
                }
                return $;
            }
            function $n(t, a, _, i) { return t.get_c1px32_k$(_) > 0 === i ? a.get_c1px32_k$(_) : A1(a.get_c1px32_k$(_)); }
            function Ai(t, a, _) { return _ === 0 || _ >= t.get_size_woubt6_k$() && a.get_c1px32_k$(_) < 0; }
            function qi(t, a, _) { return _ < t.get_size_woubt6_k$() ? t.get_c1px32_k$(_) : _ + a | 0; }
            function tu() { return Zv(), xa; }
            function Ei() { return Zv(), Xv; }
            function kn() { return Zv(), Yv; }
            function Ii() { this.CLEARANCE_1 = .6, this.RIM_REACH_1 = .4, this.RIM_PASSES_1 = 2, this.RIM_MIN_ANGLE_1 = .35, this.GAP_CLEARANCE_1 = 1, this.SQRT3_2__1 = .8660254037844386, this.SQRT2__1 = 1.4142135623730951, this.MAX_CORE_TRIANGLES_1 = 24e3, this.MAX_ROWS_1 = 24; }
            T(Ii).layout_wrt6m0_k$ = function (t, a, _, i) {
                var v;
                if (a.isEmpty_y1axqb_k$())
                    v = !0;
                else {
                    var s;
                    r: {
                        var u;
                        if (Wr(a, ee) ? u = a.isEmpty_y1axqb_k$() : u = !1, u) {
                            s = !1;
                            break r;
                        }
                        for (var $ = a.iterator_jk1svi_k$(); $.hasNext_bitz1p_k$();) {
                            var k = $.next_20eer_k$();
                            if (k.get_size_woubt6_k$() < 3) {
                                s = !0;
                                break r;
                            }
                        }
                        s = !1;
                    }
                    v = s;
                }
                if (v)
                    return null;
                var o;
                if (t.equals(kn()))
                    o = !0;
                else {
                    var p = i.angle_1;
                    o = Math.abs(p) < 1e-9;
                }
                if (o)
                    return Qa(this, t, a, _, i);
                var x = a_(a), g = x.iterator_jk1svi_k$();
                if (!g.hasNext_bitz1p_k$())
                    throw Pe();
                for (var c = g.next_20eer_k$().x_1; g.hasNext_bitz1p_k$();) {
                    var y = g.next_20eer_k$().x_1, b = c;
                    c = Math.min(b, y);
                }
                var m = c, z = x.iterator_jk1svi_k$();
                if (!z.hasNext_bitz1p_k$())
                    throw Pe();
                for (var d = z.next_20eer_k$().x_1; z.hasNext_bitz1p_k$();) {
                    var j = z.next_20eer_k$().x_1, E = d;
                    d = Math.max(E, j);
                }
                var C = (m + d) * .5, A = x.iterator_jk1svi_k$();
                if (!A.hasNext_bitz1p_k$())
                    throw Pe();
                for (var I = A.next_20eer_k$().y_1; A.hasNext_bitz1p_k$();) {
                    var R = A.next_20eer_k$().y_1, S = I;
                    I = Math.min(S, R);
                }
                var L = I, O = x.iterator_jk1svi_k$();
                if (!O.hasNext_bitz1p_k$())
                    throw Pe();
                for (var F = O.next_20eer_k$().y_1; O.hasNext_bitz1p_k$();) {
                    var P = O.next_20eer_k$().y_1, U = F;
                    F = Math.max(U, P);
                }
                for (var G = F, W = new ne(C, (L + G) * .5), Z = Q(hr(a, 10)), K = a.iterator_jk1svi_k$(); K.hasNext_bitz1p_k$();) {
                    for (var Y = K.next_20eer_k$(), X = Q(hr(Y, 10)), tr = Y.iterator_jk1svi_k$(); tr.hasNext_bitz1p_k$();) {
                        var _r = tr.next_20eer_k$(), J = F_(W, _r, -i.angle_1);
                        X.add_utx5q5_k$(J);
                    }
                    Z.add_utx5q5_k$(X);
                }
                var ir = Qa(this, t, Z, _, i), rr;
                if (ir == null)
                    return null;
                rr = ir;
                for (var ar = rr, mr = x.get_size_woubt6_k$(), sr = yn(ar.points_1, mr), nr = Q(hr(sr, 10)), V = sr.iterator_jk1svi_k$(); V.hasNext_bitz1p_k$();) {
                    var $r = V.next_20eer_k$(), kr = Oe(i, W, $r);
                    nr.add_utx5q5_k$(kr);
                }
                for (var qr = Xt(x, nr), dr = ar.regions_1, yr = Q(hr(dr, 10)), pr = dr.iterator_jk1svi_k$(); pr.hasNext_bitz1p_k$();) {
                    for (var lr = pr.next_20eer_k$(), xr = lr.candidates_1, vr = Q(hr(xr, 10)), or = xr.iterator_jk1svi_k$(); or.hasNext_bitz1p_k$();) {
                        var Mr = or.next_20eer_k$(), Er = Oe(i, W, Mr);
                        vr.add_utx5q5_k$(Er);
                    }
                    var br = new D_(lr.loops_1, vr, lr.spacing_1);
                    yr.add_utx5q5_k$(br);
                }
                for (var Ir = yr, Tr = ar.interior_1, Nr = Q(hr(Tr, 10)), Dr = Tr.iterator_jk1svi_k$(); Dr.hasNext_bitz1p_k$();) {
                    var jr = Dr.next_20eer_k$(), Xr = Oe(i, W, jr);
                    Nr.add_utx5q5_k$(Xr);
                }
                return new Un(qr, ar.triangles_1, Ir, Nr);
            }, T(Ii).hexLattice_4y830_k$ = function (t, a, _) {
                if (a <= 0)
                    return at();
                var i = Vv(this, t), v = new l_(t, a), s = a * .8660254037844386, u = wr(), $ = (i[3] - i[1]) / s, k = Math.floor($), o = te(k), p = i[1] + (i[3] - i[1] - o * s) * .5, x = 0;
                if (x <= o)
                    do {
                        var g = x;
                        x = x + 1 | 0;
                        for (var c = p + g * s, y = i[0] + ((g % 2 | 0) === 0 ? 0 : a * .5); y <= i[2];) {
                            var b = new ne(y, c);
                            _n(b, t) && v.distance_enor6e_k$(b) >= _ * a && u.add_utx5q5_k$(b), y = y + a;
                        }
                    } while (g !== o);
                return u;
            }, T(Ii).hexLattice$default_75mfjf_k$ = function (t, a, _, i) { return _ = _ === cr ? .6 : _, i === cr ? this.hexLattice_4y830_k$(t, a, _) : i.hexLattice_4y830_k$.call(this, t, a, _); };
            var ge;
            function ss(t, a, _) { this.opaqueBounds_1 = t, this.opaquePixelCount_1 = a, this.contours_1 = _; }
            function ht(t, a) { this.points_1 = t, this.isHole_1 = a; }
            function ln(t, a, _, i, v) {
                if (i = i === cr ? 1 : i, v = v === cr ? 1 : v, t <= 0 || a <= 0)
                    return null;
                if (!y_(ae(_.length), tt(tt(ae(t), ae(a)), new gt(4, 0)))) {
                    var s = "rgba size " + _.length + " does not match " + t + " x " + a + " x 4";
                    throw W_(Re(s));
                }
                if (!(1 <= i && i <= 255)) {
                    var u = "alphaThreshold must be in 1..255 (0 marks everything opaque, 256 nothing): " + i;
                    throw W_(Re(u));
                }
                var $ = li(v, 0), k = M(t, a), o = X_((k + 63 | 0) >>> 6 | 0), p = 0, x = 2147483647, g = -1, c = 2147483647, y = -1, b = 0, m = 0;
                if (m < a)
                    do {
                        var z = m;
                        m = m + 1 | 0;
                        var d = 0;
                        if (d < t)
                            do {
                                var j = d;
                                d = d + 1 | 0;
                                var E = _[M(b, 4) + 3 | 0] & 255;
                                E >= i && (p = p + 1 | 0, o[b >>> 6 | 0] = Q_(o[b >>> 6 | 0], ut(new gt(1, 0), b & 63)), z < x && (x = z), z > g && (g = z), j < c && (c = j), j > y && (y = j)), b = b + 1 | 0;
                            } while (d < t);
                    } while (m < a);
                if (p === 0)
                    return null;
                var C = new Yn(c, x, (y - c | 0) + 1 | 0, (g - x | 0) + 1 | 0), A = new ua(t, a, o), I = Ct(A, C), R;
                if ($ > 0) {
                    for (var S = Q(hr(I, 10)), L = I.iterator_jk1svi_k$(); L.hasNext_bitz1p_k$();) {
                        var O = L.next_20eer_k$(), F = ks(O.points_1, $), P;
                        F === O.points_1 ? P = O : P = new ht(F, O.isHole_1);
                        var U = P;
                        S.add_utx5q5_k$(U);
                    }
                    R = S;
                }
                else
                    R = I;
                var G = R;
                return new ss(C, p, G);
            }
            function ua(t, a, _) { this.width_1 = t, this.height_1 = a, this.words_1 = _; }
            T(ua).isOpaque_3y60tn_k$ = function (t, a) {
                if (t < 0 || t >= this.width_1 || a < 0 || a >= this.height_1)
                    return !1;
                var _ = M(a, this.width_1) + t | 0;
                return !y_(m_(this.words_1[_ >>> 6 | 0], ut(new gt(1, 0), _ & 63)), new gt(0, 0));
            };
            function us() { this.INITIAL_CAPACITY_1 = 32; }
            function ya() { this.storage_1 = new Int32Array(32), this.size_1 = 0; }
            T(ya).add_6jazo1_k$ = function (t, a) { (this.size_1 + 2 | 0) > this.storage_1.length && (this.storage_1 = Mn(this.storage_1, M(this.storage_1.length, 2))), this.storage_1[this.size_1] = t, this.storage_1[this.size_1 + 1 | 0] = a, this.size_1 = this.size_1 + 2 | 0; }, T(ya).toArray_jjyjqa_k$ = function () { return Mn(this.storage_1, this.size_1); };
            function fs(t) {
                var a = new gt(0, 0), _ = t.length / 2 | 0, i = 0;
                if (i < _)
                    do {
                        var v = i;
                        i = i + 1 | 0;
                        var s = (v + 1 | 0) === _ ? 0 : v + 1 | 0, u = ae(t[M(v, 2)]), $ = ae(t[M(v, 2) + 1 | 0]), k = ae(t[M(s, 2)]), o = ae(t[M(s, 2) + 1 | 0]);
                        a = n_(a, q_(tt(u, o), tt(k, $)));
                    } while (i < _);
                return a;
            }
            function Ct(t, a) {
                var _ = wr(), i = X_((M(t.width_1, t.height_1) + 63 | 0) >>> 6 | 0), v = a.top_1, s = a.top_1 + a.height_1 | 0;
                if (v < s)
                    do {
                        var u = v;
                        v = v + 1 | 0;
                        var $ = a.left_1, k = a.left_1 + a.width_1 | 0;
                        if ($ < k)
                            r: do {
                                var o = $;
                                if ($ = $ + 1 | 0, !t.isOpaque_3y60tn_k$(o, u) || t.isOpaque_3y60tn_k$(o, u - 1 | 0))
                                    continue r;
                                var p = M(u, t.width_1) + o | 0;
                                if (!y_(m_(i[p >>> 6 | 0], ut(new gt(1, 0), p & 63)), new gt(0, 0)))
                                    continue r;
                                _.add_utx5q5_k$(hs(t, i, o, u));
                            } while ($ < k);
                    } while (v < s);
                return _;
            }
            function hs(t, a, _, i) {
                var v = new ya, s = _, u = i, $ = 1, k = 0;
                v.add_6jazo1_k$(s, u);
                r: for (;;) {
                    if ($ === 1) {
                        var o = M(u, t.width_1) + s | 0;
                        a[o >>> 6 | 0] = Q_(a[o >>> 6 | 0], ut(new gt(1, 0), o & 63));
                    }
                    s = s + $ | 0, u = u + k | 0;
                    var p = t.isOpaque_3y60tn_k$(s + ((($ + k | 0) - 1 | 0) / 2 | 0) | 0, u + (((k - $ | 0) - 1 | 0) / 2 | 0) | 0), x = t.isOpaque_3y60tn_k$(s + ((($ - k | 0) - 1 | 0) / 2 | 0) | 0, u + (((k + $ | 0) - 1 | 0) / 2 | 0) | 0), g, c;
                    if (p && x ? (g = k, c = -$ | 0) : x ? (g = $, c = k) : (g = -k | 0, c = $), s === _ && u === i && g === 1 && c === 0)
                        break r;
                    (g !== $ || c !== k) && v.add_6jazo1_k$(s, u), $ = g, k = c;
                }
                var y = v.toArray_jjyjqa_k$();
                return new ht(y, M_(fs(y), new gt(0, 0)) < 0);
            }
            function $s() { this.INITIAL_CAPACITY_1 = 64; }
            function on() { this.storage_1 = new Int32Array(64), this.size_1 = 0; }
            T(on).push_w5xqdu_k$ = function (t) { this.size_1 === this.storage_1.length && (this.storage_1 = Mn(this.storage_1, M(this.storage_1.length, 2))), this.storage_1[this.size_1] = t, this.size_1 = this.size_1 + 1 | 0; }, T(on).pop_2dsh_k$ = function () { return this.size_1 = this.size_1 - 1 | 0, this.storage_1[this.size_1]; }, T(on).isNotEmpty_cjxbwk_k$ = function () { return this.size_1 > 0; };
            function ks(t, a) {
                var _ = t.length / 2 | 0;
                if (_ < 4)
                    return t;
                var i = 0, v = new gt(-1, -1), s = 1;
                if (s < _)
                    do {
                        var u = s;
                        s = s + 1 | 0;
                        var $ = ae(t[M(u, 2)] - t[0] | 0), k = ae(t[M(u, 2) + 1 | 0] - t[1] | 0), o = n_(tt($, $), tt(k, k));
                        M_(o, v) > 0 && (v = o, i = u);
                    } while (s < _);
                var p = bn(_);
                p[0] = !0, p[i] = !0;
                var x = a * a, g = new on;
                g.push_w5xqdu_k$(0), g.push_w5xqdu_k$(i), g.push_w5xqdu_k$(i), g.push_w5xqdu_k$(_);
                r: for (; g.isNotEmpty_cjxbwk_k$();) {
                    var c = g.pop_2dsh_k$(), y = g.pop_2dsh_k$();
                    if ((c - y | 0) < 2)
                        continue r;
                    var b = M(y % _ | 0, 2), m = M(c % _ | 0, 2), z = -1, d = -1, j = y + 1 | 0;
                    if (j < c)
                        do {
                            var E = j;
                            j = j + 1 | 0;
                            var C = M(E % _ | 0, 2), A = cn(t[C], t[C + 1 | 0], t[b], t[b + 1 | 0], t[m], t[m + 1 | 0]);
                            A > d && (d = A, z = E);
                        } while (j < c);
                    d > x && (p[z % _ | 0] = !0, g.push_w5xqdu_k$(y), g.push_w5xqdu_k$(z), g.push_w5xqdu_k$(z), g.push_w5xqdu_k$(c));
                }
                var I = 0, R = 0;
                if (R < _)
                    do {
                        var S = R;
                        R = R + 1 | 0, p[S] && (I = I + 1 | 0);
                    } while (R < _);
                if (I < 3 || I === _)
                    return t;
                var L = new Int32Array(M(I, 2)), O = 0, F = 0;
                if (F < _)
                    do {
                        var P = F;
                        F = F + 1 | 0, p[P] && (L[O] = t[M(P, 2)], L[O + 1 | 0] = t[M(P, 2) + 1 | 0], O = O + 2 | 0);
                    } while (F < _);
                return L;
            }
            function cn(t, a, _, i, v, s) {
                var u = ae(v - _ | 0), $ = ae(s - i | 0), k = ae(t - _ | 0), o = ae(a - i | 0), p = n_(tt(u, u), tt($, $));
                if (y_(p, new gt(0, 0)))
                    return j_(n_(tt(k, k), tt(o, o)));
                var x = n_(tt(k, u), tt(o, $));
                if (M_(x, new gt(0, 0)) <= 0)
                    return j_(n_(tt(k, k), tt(o, o)));
                if (M_(x, p) >= 0) {
                    var g = ae(t - v | 0), c = ae(a - s | 0);
                    return j_(n_(tt(g, g), tt(c, c)));
                }
                var y = q_(tt(k, $), tt(o, u));
                return j_(y) * j_(y) / j_(p);
            }
            function Yn(t, a, _, i) { this.left_1 = t, this.top_1 = a, this.width_1 = _, this.height_1 = i; }
            T(Yn).toString = function () { return "LayerBounds(left=" + this.left_1 + ", top=" + this.top_1 + ", width=" + this.width_1 + ", height=" + this.height_1 + ")"; }, T(Yn).hashCode = function () { var t = this.left_1; return t = M(t, 31) + this.top_1 | 0, t = M(t, 31) + this.width_1 | 0, t = M(t, 31) + this.height_1 | 0, t; }, T(Yn).equals = function (t) { return this === t ? !0 : !(!(t instanceof Yn) || this.left_1 !== t.left_1 || this.top_1 !== t.top_1 || this.width_1 !== t.width_1 || this.height_1 !== t.height_1); }, q1 = new Yt, pe = new Rn, Vi = new Rv, Dv = new On, Zt = new ft, ge = new Ii;
            function ot(t) { t.adaptiveMeshOracle = An; }
            return ot(N), N;
        }), ta["umamo-reference"];
    }).call({}).adaptiveMeshOracle;
    function Tu(ta, N, { spacing: q = 12, edgeMode: M = 0, id: se = `mesh:${N.id}` } = {}) {
        if (!Number.isInteger(q) || q < 4 || q > 64)
            throw new RangeError("Automatic mesh spacing must be an integer from 4 to 64");
        if (M !== 0 && M !== 1 && M !== 2)
            throw new RangeError("Invalid automatic mesh edge mode");
        if (!N.textureId)
            throw new RangeError(`Automatic mesh requires raster texture: ${N.id}`);
        const T = ta.textures?.find(Ma => Ma.id === N.textureId);
        if (!T)
            throw new RangeError(`Missing raster texture: ${N.id}`);
        const [kt, aa, qt, ka] = N.bounds;
        if (qt - kt !== T.width || ka - aa !== T.height)
            throw new RangeError(`Automatic mesh requires unscaled raster bounds: ${N.id}`);
        if (T.width * T.height > 1048576)
            throw new RangeError("Automatic mesh pixel budget");
        if (!T.rgba.some((Ma, d_) => d_ % 4 === 3 && Ma > 0))
            throw new RangeError(`Empty raster silhouette: ${N.id}`);
        const Sr = JSON.parse(Lu(T.width, T.height, Int32Array.from(T.rgba), q, M, 0)), _a = Sr.positions.map((Ma, d_) => Ma + (d_ % 2 === 0 ? kt : aa)), Re = Sr.positions.map((Ma, d_) => Ma / (d_ % 2 === 0 ? T.width : T.height)), W_ = Sr.indices;
        if (_a.length > 131072)
            throw new RangeError("Automatic mesh vertex budget");
        if (W_.length > 196608)
            throw new RangeError("Automatic mesh triangle budget");
        if (!W_.length)
            throw new RangeError(`Empty raster silhouette: ${N.id}`);
        if (ta.meshes.some(Ma => Ma.id === se))
            throw new RangeError(`Generated mesh ID collision: ${se}`);
        return { id: se, parentId: null, textureId: T.id, uvs: new Float32Array(Re), grid: { axes: [], cellCount: 1 }, forms: [new Float32Array(_a)], indices: new Uint16Array(W_) };
    }
    self.onmessage = ({ data: ta }) => {
        try {
            const { texture: N, crop: q, spacing: M } = ta, { width: se, height: T, x: kt, y: aa } = q;
            if (se * T > 1048576)
                throw new RangeError("Automatic mesh pixel budget");
            const qt = new Uint8Array(se * T * 4);
            for (let _a = 0; _a < T; _a++) {
                const Re = ((aa + _a) * N.width + kt) * 4;
                qt.set(N.rgba.subarray(Re, Re + se * 4), _a * se * 4);
            }
            const { uvs: ka, indices: Sr } = Tu({ schemaVersion: 1, parameters: [], rotations: [], meshes: [], textures: [{ id: N.id, width: se, height: T, rgba: qt }] }, { id: "preview", name: "preview", parentId: null, visible: !0, opacity: 1, kind: "raster", bounds: [0, 0, se, T], textureId: N.id }, { spacing: M });
            self.postMessage({ uvs: ka, indices: Sr });
        }
        catch {
            self.postMessage(null);
        }
    };
})();
