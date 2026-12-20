(function () {
    "use strict";
    var Nt = {}, Ye = {}, Hn = {}, yt = {}, zt = {}, wt = {}, Vt = {}, Ri;
    function bs() {
        if (Ri)
            return Vt;
        Ri = 1;
        const e = 4, r = 0, s = 1, o = 2;
        function n(D) {
            let ee = D.length;
            for (; --ee >= 0;)
                D[ee] = 0;
        }
        const i = 0, a = 1, l = 2, h = 3, c = 258, u = 29, d = 256, f = d + 1 + u, m = 30, _ = 19, k = 2 * f + 1, A = 15, B = 16, N = 7, x = 256, E = 16, M = 17, S = 18, I = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]), U = new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]), Z = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7]), W = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), g = 512, O = new Array((f + 2) * 2);
        n(O);
        const C = new Array(m * 2);
        n(C);
        const V = new Array(g);
        n(V);
        const q = new Array(c - h + 1);
        n(q);
        const J = new Array(u);
        n(J);
        const fe = new Array(m);
        n(fe);
        function Q(D, ee, w, z, G) { this.static_tree = D, this.extra_bits = ee, this.extra_base = w, this.elems = z, this.max_length = G, this.has_stree = D && D.length; }
        let re, me, oe;
        function be(D, ee) { this.dyn_tree = D, this.max_code = 0, this.stat_desc = ee; }
        const ye = D => D < 256 ? V[D] : V[256 + (D >>> 7)], xe = (D, ee) => { D.pending_buf[D.pending++] = ee & 255, D.pending_buf[D.pending++] = ee >>> 8 & 255; }, _e = (D, ee, w) => { D.bi_valid > B - w ? (D.bi_buf |= ee << D.bi_valid & 65535, xe(D, D.bi_buf), D.bi_buf = ee >> B - D.bi_valid, D.bi_valid += w - B) : (D.bi_buf |= ee << D.bi_valid & 65535, D.bi_valid += w); }, Fe = (D, ee, w) => { _e(D, w[ee * 2], w[ee * 2 + 1]); }, Oe = (D, ee) => {
            let w = 0;
            do
                w |= D & 1, D >>>= 1, w <<= 1;
            while (--ee > 0);
            return w >>> 1;
        }, Pe = D => { D.bi_valid === 16 ? (xe(D, D.bi_buf), D.bi_buf = 0, D.bi_valid = 0) : D.bi_valid >= 8 && (D.pending_buf[D.pending++] = D.bi_buf & 255, D.bi_buf >>= 8, D.bi_valid -= 8); }, Te = (D, ee) => {
            const w = ee.dyn_tree, z = ee.max_code, G = ee.stat_desc.static_tree, X = ee.stat_desc.has_stree, L = ee.stat_desc.extra_bits, de = ee.stat_desc.extra_base, F = ee.stat_desc.max_length;
            let ae, Ie, ve, Ue, De, Ge, v = 0;
            for (Ue = 0; Ue <= A; Ue++)
                D.bl_count[Ue] = 0;
            for (w[D.heap[D.heap_max] * 2 + 1] = 0, ae = D.heap_max + 1; ae < k; ae++)
                Ie = D.heap[ae], Ue = w[w[Ie * 2 + 1] * 2 + 1] + 1, Ue > F && (Ue = F, v++), w[Ie * 2 + 1] = Ue, !(Ie > z) && (D.bl_count[Ue]++, De = 0, Ie >= de && (De = L[Ie - de]), Ge = w[Ie * 2], D.opt_len += Ge * (Ue + De), X && (D.static_len += Ge * (G[Ie * 2 + 1] + De)));
            if (v !== 0) {
                do {
                    for (Ue = F - 1; D.bl_count[Ue] === 0;)
                        Ue--;
                    D.bl_count[Ue]--, D.bl_count[Ue + 1] += 2, D.bl_count[F]--, v -= 2;
                } while (v > 0);
                for (Ue = F; Ue !== 0; Ue--)
                    for (Ie = D.bl_count[Ue]; Ie !== 0;)
                        ve = D.heap[--ae], !(ve > z) && (w[ve * 2 + 1] !== Ue && (D.opt_len += (Ue - w[ve * 2 + 1]) * w[ve * 2], w[ve * 2 + 1] = Ue), Ie--);
            }
        }, se = (D, ee, w) => {
            const z = new Array(A + 1);
            let G = 0, X, L;
            for (X = 1; X <= A; X++)
                G = G + w[X - 1] << 1, z[X] = G;
            for (L = 0; L <= ee; L++) {
                let de = D[L * 2 + 1];
                de !== 0 && (D[L * 2] = Oe(z[de]++, de));
            }
        }, ge = () => {
            let D, ee, w, z, G;
            const X = new Array(A + 1);
            for (w = 0, z = 0; z < u - 1; z++)
                for (J[z] = w, D = 0; D < 1 << I[z]; D++)
                    q[w++] = z;
            for (q[w - 1] = z, G = 0, z = 0; z < 16; z++)
                for (fe[z] = G, D = 0; D < 1 << U[z]; D++)
                    V[G++] = z;
            for (G >>= 7; z < m; z++)
                for (fe[z] = G << 7, D = 0; D < 1 << U[z] - 7; D++)
                    V[256 + G++] = z;
            for (ee = 0; ee <= A; ee++)
                X[ee] = 0;
            for (D = 0; D <= 143;)
                O[D * 2 + 1] = 8, D++, X[8]++;
            for (; D <= 255;)
                O[D * 2 + 1] = 9, D++, X[9]++;
            for (; D <= 279;)
                O[D * 2 + 1] = 7, D++, X[7]++;
            for (; D <= 287;)
                O[D * 2 + 1] = 8, D++, X[8]++;
            for (se(O, f + 1, X), D = 0; D < m; D++)
                C[D * 2 + 1] = 5, C[D * 2] = Oe(D, 5);
            re = new Q(O, I, d + 1, f, A), me = new Q(C, U, 0, m, A), oe = new Q(new Array(0), Z, 0, _, N);
        }, Ee = D => {
            let ee;
            for (ee = 0; ee < f; ee++)
                D.dyn_ltree[ee * 2] = 0;
            for (ee = 0; ee < m; ee++)
                D.dyn_dtree[ee * 2] = 0;
            for (ee = 0; ee < _; ee++)
                D.bl_tree[ee * 2] = 0;
            D.dyn_ltree[x * 2] = 1, D.opt_len = D.static_len = 0, D.sym_next = D.matches = 0;
        }, Ae = D => { D.bi_valid > 8 ? xe(D, D.bi_buf) : D.bi_valid > 0 && (D.pending_buf[D.pending++] = D.bi_buf), D.bi_buf = 0, D.bi_valid = 0; }, Ce = (D, ee, w, z) => { const G = ee * 2, X = w * 2; return D[G] < D[X] || D[G] === D[X] && z[ee] <= z[w]; }, Me = (D, ee, w) => {
            const z = D.heap[w];
            let G = w << 1;
            for (; G <= D.heap_len && (G < D.heap_len && Ce(ee, D.heap[G + 1], D.heap[G], D.depth) && G++, !Ce(ee, z, D.heap[G], D.depth));)
                D.heap[w] = D.heap[G], w = G, G <<= 1;
            D.heap[w] = z;
        }, P = (D, ee, w) => {
            let z, G, X = 0, L, de;
            if (D.sym_next !== 0)
                do
                    z = D.pending_buf[D.sym_buf + X++] & 255, z += (D.pending_buf[D.sym_buf + X++] & 255) << 8, G = D.pending_buf[D.sym_buf + X++], z === 0 ? Fe(D, G, ee) : (L = q[G], Fe(D, L + d + 1, ee), de = I[L], de !== 0 && (G -= J[L], _e(D, G, de)), z--, L = ye(z), Fe(D, L, w), de = U[L], de !== 0 && (z -= fe[L], _e(D, z, de)));
                while (X < D.sym_next);
            Fe(D, x, ee);
        }, $ = (D, ee) => {
            const w = ee.dyn_tree, z = ee.stat_desc.static_tree, G = ee.stat_desc.has_stree, X = ee.stat_desc.elems;
            let L, de, F = -1, ae;
            for (D.heap_len = 0, D.heap_max = k, L = 0; L < X; L++)
                w[L * 2] !== 0 ? (D.heap[++D.heap_len] = F = L, D.depth[L] = 0) : w[L * 2 + 1] = 0;
            for (; D.heap_len < 2;)
                ae = D.heap[++D.heap_len] = F < 2 ? ++F : 0, w[ae * 2] = 1, D.depth[ae] = 0, D.opt_len--, G && (D.static_len -= z[ae * 2 + 1]);
            for (ee.max_code = F, L = D.heap_len >> 1; L >= 1; L--)
                Me(D, w, L);
            ae = X;
            do
                L = D.heap[1], D.heap[1] = D.heap[D.heap_len--], Me(D, w, 1), de = D.heap[1], D.heap[--D.heap_max] = L, D.heap[--D.heap_max] = de, w[ae * 2] = w[L * 2] + w[de * 2], D.depth[ae] = (D.depth[L] >= D.depth[de] ? D.depth[L] : D.depth[de]) + 1, w[L * 2 + 1] = w[de * 2 + 1] = ae, D.heap[1] = ae++, Me(D, w, 1);
            while (D.heap_len >= 2);
            D.heap[--D.heap_max] = D.heap[1], Te(D, ee), se(w, F, D.bl_count);
        }, Y = (D, ee, w) => {
            let z, G = -1, X, L = ee[1], de = 0, F = 7, ae = 4;
            for (L === 0 && (F = 138, ae = 3), ee[(w + 1) * 2 + 1] = 65535, z = 0; z <= w; z++)
                X = L, L = ee[(z + 1) * 2 + 1], !(++de < F && X === L) && (de < ae ? D.bl_tree[X * 2] += de : X !== 0 ? (X !== G && D.bl_tree[X * 2]++, D.bl_tree[E * 2]++) : de <= 10 ? D.bl_tree[M * 2]++ : D.bl_tree[S * 2]++, de = 0, G = X, L === 0 ? (F = 138, ae = 3) : X === L ? (F = 6, ae = 3) : (F = 7, ae = 4));
        }, ue = (D, ee, w) => {
            let z, G = -1, X, L = ee[1], de = 0, F = 7, ae = 4;
            for (L === 0 && (F = 138, ae = 3), z = 0; z <= w; z++)
                if (X = L, L = ee[(z + 1) * 2 + 1], !(++de < F && X === L)) {
                    if (de < ae)
                        do
                            Fe(D, X, D.bl_tree);
                        while (--de !== 0);
                    else
                        X !== 0 ? (X !== G && (Fe(D, X, D.bl_tree), de--), Fe(D, E, D.bl_tree), _e(D, de - 3, 2)) : de <= 10 ? (Fe(D, M, D.bl_tree), _e(D, de - 3, 3)) : (Fe(D, S, D.bl_tree), _e(D, de - 11, 7));
                    de = 0, G = X, L === 0 ? (F = 138, ae = 3) : X === L ? (F = 6, ae = 3) : (F = 7, ae = 4);
                }
        }, pe = D => {
            let ee;
            for (Y(D, D.dyn_ltree, D.l_desc.max_code), Y(D, D.dyn_dtree, D.d_desc.max_code), $(D, D.bl_desc), ee = _ - 1; ee >= 3 && D.bl_tree[W[ee] * 2 + 1] === 0; ee--)
                ;
            return D.opt_len += 3 * (ee + 1) + 5 + 5 + 4, ee;
        }, ce = (D, ee, w, z) => {
            let G;
            for (_e(D, ee - 257, 5), _e(D, w - 1, 5), _e(D, z - 4, 4), G = 0; G < z; G++)
                _e(D, D.bl_tree[W[G] * 2 + 1], 3);
            ue(D, D.dyn_ltree, ee - 1), ue(D, D.dyn_dtree, w - 1);
        }, t = D => {
            let ee = 4093624447, w;
            for (w = 0; w <= 31; w++, ee >>>= 1)
                if (ee & 1 && D.dyn_ltree[w * 2] !== 0)
                    return r;
            if (D.dyn_ltree[18] !== 0 || D.dyn_ltree[20] !== 0 || D.dyn_ltree[26] !== 0)
                return s;
            for (w = 32; w < d; w++)
                if (D.dyn_ltree[w * 2] !== 0)
                    return s;
            return r;
        };
        let y = !1;
        const b = D => { y || (ge(), y = !0), D.l_desc = new be(D.dyn_ltree, re), D.d_desc = new be(D.dyn_dtree, me), D.bl_desc = new be(D.bl_tree, oe), D.bi_buf = 0, D.bi_valid = 0, Ee(D); }, R = (D, ee, w, z) => { _e(D, (i << 1) + (z ? 1 : 0), 3), Ae(D), xe(D, w), xe(D, ~w), w && D.pending_buf.set(D.window.subarray(ee, ee + w), D.pending), D.pending += w; }, j = D => { _e(D, a << 1, 3), Fe(D, x, O), Pe(D); }, K = (D, ee, w, z) => { let G, X, L = 0; D.level > 0 ? (D.strm.data_type === o && (D.strm.data_type = t(D)), $(D, D.l_desc), $(D, D.d_desc), L = pe(D), G = D.opt_len + 3 + 7 >>> 3, X = D.static_len + 3 + 7 >>> 3, X <= G && (G = X)) : G = X = w + 5, w + 4 <= G && ee !== -1 ? R(D, ee, w, z) : D.strategy === e || X === G ? (_e(D, (a << 1) + (z ? 1 : 0), 3), P(D, O, C)) : (_e(D, (l << 1) + (z ? 1 : 0), 3), ce(D, D.l_desc.max_code + 1, D.d_desc.max_code + 1, L + 1), P(D, D.dyn_ltree, D.dyn_dtree)), Ee(D), z && Ae(D); }, le = (D, ee, w) => (D.pending_buf[D.sym_buf + D.sym_next++] = ee, D.pending_buf[D.sym_buf + D.sym_next++] = ee >> 8, D.pending_buf[D.sym_buf + D.sym_next++] = w, ee === 0 ? D.dyn_ltree[w * 2]++ : (D.matches++, ee--, D.dyn_ltree[(q[w] + d + 1) * 2]++, D.dyn_dtree[ye(ee) * 2]++), D.sym_next === D.sym_end);
        return Vt._tr_init = b, Vt._tr_stored_block = R, Vt._tr_flush_block = K, Vt._tr_tally = le, Vt._tr_align = j, Vt;
    }
    var Wn, Fi;
    function Di() {
        return Fi || (Fi = 1, Wn = (r, s, o, n) => {
            let i = r & 65535 | 0, a = r >>> 16 & 65535 | 0, l = 0;
            for (; o !== 0;) {
                l = o > 2e3 ? 2e3 : o, o -= l;
                do
                    i = i + s[n++] | 0, a = a + i | 0;
                while (--l);
                i %= 65521, a %= 65521;
            }
            return i | a << 16 | 0;
        }), Wn;
    }
    var Xn, Ci;
    function Mi() {
        if (Ci)
            return Xn;
        Ci = 1;
        const e = () => {
            let o, n = [];
            for (var i = 0; i < 256; i++) {
                o = i;
                for (var a = 0; a < 8; a++)
                    o = o & 1 ? 3988292384 ^ o >>> 1 : o >>> 1;
                n[i] = o;
            }
            return n;
        }, r = new Uint32Array(e());
        return Xn = (o, n, i, a) => {
            const l = r, h = a + i;
            o ^= -1;
            for (let c = a; c < h; c++)
                o = o >>> 8 ^ l[(o ^ n[c]) & 255];
            return o ^ -1;
        }, Xn;
    }
    var qn, Pi;
    function Zn() { return Pi || (Pi = 1, qn = { 2: "need dictionary", 1: "stream end", 0: "", "-1": "file error", "-2": "stream error", "-3": "data error", "-4": "insufficient memory", "-5": "buffer error", "-6": "incompatible version" }), qn; }
    var Yn, Ui;
    function Gt() { return Ui || (Ui = 1, Yn = { Z_NO_FLUSH: 0, Z_PARTIAL_FLUSH: 1, Z_SYNC_FLUSH: 2, Z_FULL_FLUSH: 3, Z_FINISH: 4, Z_BLOCK: 5, Z_TREES: 6, Z_OK: 0, Z_STREAM_END: 1, Z_NEED_DICT: 2, Z_ERRNO: -1, Z_STREAM_ERROR: -2, Z_DATA_ERROR: -3, Z_MEM_ERROR: -4, Z_BUF_ERROR: -5, Z_NO_COMPRESSION: 0, Z_BEST_SPEED: 1, Z_BEST_COMPRESSION: 9, Z_DEFAULT_COMPRESSION: -1, Z_FILTERED: 1, Z_HUFFMAN_ONLY: 2, Z_RLE: 3, Z_FIXED: 4, Z_DEFAULT_STRATEGY: 0, Z_BINARY: 0, Z_TEXT: 1, Z_UNKNOWN: 2, Z_DEFLATED: 8 }), Yn; }
    var Ti;
    function vs() {
        if (Ti)
            return wt;
        Ti = 1;
        const { _tr_init: e, _tr_stored_block: r, _tr_flush_block: s, _tr_tally: o, _tr_align: n } = bs(), i = Di(), a = Mi(), l = Zn(), { Z_NO_FLUSH: h, Z_PARTIAL_FLUSH: c, Z_FULL_FLUSH: u, Z_FINISH: d, Z_BLOCK: f, Z_OK: m, Z_STREAM_END: _, Z_STREAM_ERROR: k, Z_DATA_ERROR: A, Z_BUF_ERROR: B, Z_DEFAULT_COMPRESSION: N, Z_FILTERED: x, Z_HUFFMAN_ONLY: E, Z_RLE: M, Z_FIXED: S, Z_DEFAULT_STRATEGY: I, Z_UNKNOWN: U, Z_DEFLATED: Z } = Gt(), W = 9, g = 15, O = 8, q = 256 + 1 + 29, J = 30, fe = 19, Q = 2 * q + 1, re = 15, me = 3, oe = 258, be = oe + me + 1, ye = 32, xe = 42, _e = 57, Fe = 69, Oe = 73, Pe = 91, Te = 103, se = 113, ge = 666, Ee = 1, Ae = 2, Ce = 3, Me = 4, P = 3, $ = (p, te) => (p.msg = l[te], te), Y = p => p * 2 - (p > 4 ? 9 : 0), ue = p => {
            let te = p.length;
            for (; --te >= 0;)
                p[te] = 0;
        }, pe = p => {
            let te, T, ie, ne = p.w_size;
            te = p.hash_size, ie = te;
            do
                T = p.head[--ie], p.head[ie] = T >= ne ? T - ne : 0;
            while (--te);
            te = ne, ie = te;
            do
                T = p.prev[--ie], p.prev[ie] = T >= ne ? T - ne : 0;
            while (--te);
        };
        let t = (p, te, T) => (te << p.hash_shift ^ T) & p.hash_mask;
        const y = p => { const te = p.state; let T = te.pending; T > p.avail_out && (T = p.avail_out), T !== 0 && (p.output.set(te.pending_buf.subarray(te.pending_out, te.pending_out + T), p.next_out), p.next_out += T, te.pending_out += T, p.total_out += T, p.avail_out -= T, te.pending -= T, te.pending === 0 && (te.pending_out = 0)); }, b = (p, te) => { s(p, p.block_start >= 0 ? p.block_start : -1, p.strstart - p.block_start, te), p.block_start = p.strstart, y(p.strm); }, R = (p, te) => { p.pending_buf[p.pending++] = te; }, j = (p, te) => { p.pending_buf[p.pending++] = te >>> 8 & 255, p.pending_buf[p.pending++] = te & 255; }, K = (p, te, T, ie) => { let ne = p.avail_in; return ne > ie && (ne = ie), ne === 0 ? 0 : (p.avail_in -= ne, te.set(p.input.subarray(p.next_in, p.next_in + ne), T), p.state.wrap === 1 ? p.adler = i(p.adler, te, ne, T) : p.state.wrap === 2 && (p.adler = a(p.adler, te, ne, T)), p.next_in += ne, p.total_in += ne, ne); }, le = (p, te) => {
            let T = p.max_chain_length, ie = p.strstart, ne, ke, Re = p.prev_length, Se = p.nice_match;
            const Le = p.strstart > p.w_size - be ? p.strstart - (p.w_size - be) : 0, je = p.window, Be = p.w_mask, We = p.prev, Ne = p.strstart + oe;
            let Ve = je[ie + Re - 1], ze = je[ie + Re];
            p.prev_length >= p.good_match && (T >>= 2), Se > p.lookahead && (Se = p.lookahead);
            do
                if (ne = te, !(je[ne + Re] !== ze || je[ne + Re - 1] !== Ve || je[ne] !== je[ie] || je[++ne] !== je[ie + 1])) {
                    ie += 2, ne++;
                    do
                        ;
                    while (je[++ie] === je[++ne] && je[++ie] === je[++ne] && je[++ie] === je[++ne] && je[++ie] === je[++ne] && je[++ie] === je[++ne] && je[++ie] === je[++ne] && je[++ie] === je[++ne] && je[++ie] === je[++ne] && ie < Ne);
                    if (ke = oe - (Ne - ie), ie = Ne - oe, ke > Re) {
                        if (p.match_start = te, Re = ke, ke >= Se)
                            break;
                        Ve = je[ie + Re - 1], ze = je[ie + Re];
                    }
                }
            while ((te = We[te & Be]) > Le && --T !== 0);
            return Re <= p.lookahead ? Re : p.lookahead;
        }, D = p => {
            const te = p.w_size;
            let T, ie, ne;
            do {
                if (ie = p.window_size - p.lookahead - p.strstart, p.strstart >= te + (te - be) && (p.window.set(p.window.subarray(te, te + te - ie), 0), p.match_start -= te, p.strstart -= te, p.block_start -= te, p.insert > p.strstart && (p.insert = p.strstart), pe(p), ie += te), p.strm.avail_in === 0)
                    break;
                if (T = K(p.strm, p.window, p.strstart + p.lookahead, ie), p.lookahead += T, p.lookahead + p.insert >= me)
                    for (ne = p.strstart - p.insert, p.ins_h = p.window[ne], p.ins_h = t(p, p.ins_h, p.window[ne + 1]); p.insert && (p.ins_h = t(p, p.ins_h, p.window[ne + me - 1]), p.prev[ne & p.w_mask] = p.head[p.ins_h], p.head[p.ins_h] = ne, ne++, p.insert--, !(p.lookahead + p.insert < me));)
                        ;
            } while (p.lookahead < be && p.strm.avail_in !== 0);
        }, ee = (p, te) => {
            let T = p.pending_buf_size - 5 > p.w_size ? p.w_size : p.pending_buf_size - 5, ie, ne, ke, Re = 0, Se = p.strm.avail_in;
            do {
                if (ie = 65535, ke = p.bi_valid + 42 >> 3, p.strm.avail_out < ke || (ke = p.strm.avail_out - ke, ne = p.strstart - p.block_start, ie > ne + p.strm.avail_in && (ie = ne + p.strm.avail_in), ie > ke && (ie = ke), ie < T && (ie === 0 && te !== d || te === h || ie !== ne + p.strm.avail_in)))
                    break;
                Re = te === d && ie === ne + p.strm.avail_in ? 1 : 0, r(p, 0, 0, Re), p.pending_buf[p.pending - 4] = ie, p.pending_buf[p.pending - 3] = ie >> 8, p.pending_buf[p.pending - 2] = ~ie, p.pending_buf[p.pending - 1] = ~ie >> 8, y(p.strm), ne && (ne > ie && (ne = ie), p.strm.output.set(p.window.subarray(p.block_start, p.block_start + ne), p.strm.next_out), p.strm.next_out += ne, p.strm.avail_out -= ne, p.strm.total_out += ne, p.block_start += ne, ie -= ne), ie && (K(p.strm, p.strm.output, p.strm.next_out, ie), p.strm.next_out += ie, p.strm.avail_out -= ie, p.strm.total_out += ie);
            } while (Re === 0);
            return Se -= p.strm.avail_in, Se && (Se >= p.w_size ? (p.matches = 2, p.window.set(p.strm.input.subarray(p.strm.next_in - p.w_size, p.strm.next_in), 0), p.strstart = p.w_size, p.insert = p.strstart) : (p.window_size - p.strstart <= Se && (p.strstart -= p.w_size, p.window.set(p.window.subarray(p.w_size, p.w_size + p.strstart), 0), p.matches < 2 && p.matches++, p.insert > p.strstart && (p.insert = p.strstart)), p.window.set(p.strm.input.subarray(p.strm.next_in - Se, p.strm.next_in), p.strstart), p.strstart += Se, p.insert += Se > p.w_size - p.insert ? p.w_size - p.insert : Se), p.block_start = p.strstart), p.high_water < p.strstart && (p.high_water = p.strstart), Re ? Me : te !== h && te !== d && p.strm.avail_in === 0 && p.strstart === p.block_start ? Ae : (ke = p.window_size - p.strstart, p.strm.avail_in > ke && p.block_start >= p.w_size && (p.block_start -= p.w_size, p.strstart -= p.w_size, p.window.set(p.window.subarray(p.w_size, p.w_size + p.strstart), 0), p.matches < 2 && p.matches++, ke += p.w_size, p.insert > p.strstart && (p.insert = p.strstart)), ke > p.strm.avail_in && (ke = p.strm.avail_in), ke && (K(p.strm, p.window, p.strstart, ke), p.strstart += ke, p.insert += ke > p.w_size - p.insert ? p.w_size - p.insert : ke), p.high_water < p.strstart && (p.high_water = p.strstart), ke = p.bi_valid + 42 >> 3, ke = p.pending_buf_size - ke > 65535 ? 65535 : p.pending_buf_size - ke, T = ke > p.w_size ? p.w_size : ke, ne = p.strstart - p.block_start, (ne >= T || (ne || te === d) && te !== h && p.strm.avail_in === 0 && ne <= ke) && (ie = ne > ke ? ke : ne, Re = te === d && p.strm.avail_in === 0 && ie === ne ? 1 : 0, r(p, p.block_start, ie, Re), p.block_start += ie, y(p.strm)), Re ? Ce : Ee);
        }, w = (p, te) => {
            let T, ie;
            for (;;) {
                if (p.lookahead < be) {
                    if (D(p), p.lookahead < be && te === h)
                        return Ee;
                    if (p.lookahead === 0)
                        break;
                }
                if (T = 0, p.lookahead >= me && (p.ins_h = t(p, p.ins_h, p.window[p.strstart + me - 1]), T = p.prev[p.strstart & p.w_mask] = p.head[p.ins_h], p.head[p.ins_h] = p.strstart), T !== 0 && p.strstart - T <= p.w_size - be && (p.match_length = le(p, T)), p.match_length >= me)
                    if (ie = o(p, p.strstart - p.match_start, p.match_length - me), p.lookahead -= p.match_length, p.match_length <= p.max_lazy_match && p.lookahead >= me) {
                        p.match_length--;
                        do
                            p.strstart++, p.ins_h = t(p, p.ins_h, p.window[p.strstart + me - 1]), T = p.prev[p.strstart & p.w_mask] = p.head[p.ins_h], p.head[p.ins_h] = p.strstart;
                        while (--p.match_length !== 0);
                        p.strstart++;
                    }
                    else
                        p.strstart += p.match_length, p.match_length = 0, p.ins_h = p.window[p.strstart], p.ins_h = t(p, p.ins_h, p.window[p.strstart + 1]);
                else
                    ie = o(p, 0, p.window[p.strstart]), p.lookahead--, p.strstart++;
                if (ie && (b(p, !1), p.strm.avail_out === 0))
                    return Ee;
            }
            return p.insert = p.strstart < me - 1 ? p.strstart : me - 1, te === d ? (b(p, !0), p.strm.avail_out === 0 ? Ce : Me) : p.sym_next && (b(p, !1), p.strm.avail_out === 0) ? Ee : Ae;
        }, z = (p, te) => {
            let T, ie, ne;
            for (;;) {
                if (p.lookahead < be) {
                    if (D(p), p.lookahead < be && te === h)
                        return Ee;
                    if (p.lookahead === 0)
                        break;
                }
                if (T = 0, p.lookahead >= me && (p.ins_h = t(p, p.ins_h, p.window[p.strstart + me - 1]), T = p.prev[p.strstart & p.w_mask] = p.head[p.ins_h], p.head[p.ins_h] = p.strstart), p.prev_length = p.match_length, p.prev_match = p.match_start, p.match_length = me - 1, T !== 0 && p.prev_length < p.max_lazy_match && p.strstart - T <= p.w_size - be && (p.match_length = le(p, T), p.match_length <= 5 && (p.strategy === x || p.match_length === me && p.strstart - p.match_start > 4096) && (p.match_length = me - 1)), p.prev_length >= me && p.match_length <= p.prev_length) {
                    ne = p.strstart + p.lookahead - me, ie = o(p, p.strstart - 1 - p.prev_match, p.prev_length - me), p.lookahead -= p.prev_length - 1, p.prev_length -= 2;
                    do
                        ++p.strstart <= ne && (p.ins_h = t(p, p.ins_h, p.window[p.strstart + me - 1]), T = p.prev[p.strstart & p.w_mask] = p.head[p.ins_h], p.head[p.ins_h] = p.strstart);
                    while (--p.prev_length !== 0);
                    if (p.match_available = 0, p.match_length = me - 1, p.strstart++, ie && (b(p, !1), p.strm.avail_out === 0))
                        return Ee;
                }
                else if (p.match_available) {
                    if (ie = o(p, 0, p.window[p.strstart - 1]), ie && b(p, !1), p.strstart++, p.lookahead--, p.strm.avail_out === 0)
                        return Ee;
                }
                else
                    p.match_available = 1, p.strstart++, p.lookahead--;
            }
            return p.match_available && (ie = o(p, 0, p.window[p.strstart - 1]), p.match_available = 0), p.insert = p.strstart < me - 1 ? p.strstart : me - 1, te === d ? (b(p, !0), p.strm.avail_out === 0 ? Ce : Me) : p.sym_next && (b(p, !1), p.strm.avail_out === 0) ? Ee : Ae;
        }, G = (p, te) => {
            let T, ie, ne, ke;
            const Re = p.window;
            for (;;) {
                if (p.lookahead <= oe) {
                    if (D(p), p.lookahead <= oe && te === h)
                        return Ee;
                    if (p.lookahead === 0)
                        break;
                }
                if (p.match_length = 0, p.lookahead >= me && p.strstart > 0 && (ne = p.strstart - 1, ie = Re[ne], ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne])) {
                    ke = p.strstart + oe;
                    do
                        ;
                    while (ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne] && ie === Re[++ne] && ne < ke);
                    p.match_length = oe - (ke - ne), p.match_length > p.lookahead && (p.match_length = p.lookahead);
                }
                if (p.match_length >= me ? (T = o(p, 1, p.match_length - me), p.lookahead -= p.match_length, p.strstart += p.match_length, p.match_length = 0) : (T = o(p, 0, p.window[p.strstart]), p.lookahead--, p.strstart++), T && (b(p, !1), p.strm.avail_out === 0))
                    return Ee;
            }
            return p.insert = 0, te === d ? (b(p, !0), p.strm.avail_out === 0 ? Ce : Me) : p.sym_next && (b(p, !1), p.strm.avail_out === 0) ? Ee : Ae;
        }, X = (p, te) => {
            let T;
            for (;;) {
                if (p.lookahead === 0 && (D(p), p.lookahead === 0)) {
                    if (te === h)
                        return Ee;
                    break;
                }
                if (p.match_length = 0, T = o(p, 0, p.window[p.strstart]), p.lookahead--, p.strstart++, T && (b(p, !1), p.strm.avail_out === 0))
                    return Ee;
            }
            return p.insert = 0, te === d ? (b(p, !0), p.strm.avail_out === 0 ? Ce : Me) : p.sym_next && (b(p, !1), p.strm.avail_out === 0) ? Ee : Ae;
        };
        function L(p, te, T, ie, ne) { this.good_length = p, this.max_lazy = te, this.nice_length = T, this.max_chain = ie, this.func = ne; }
        const de = [new L(0, 0, 0, 0, ee), new L(4, 4, 8, 4, w), new L(4, 5, 16, 8, w), new L(4, 6, 32, 32, w), new L(4, 4, 16, 16, z), new L(8, 16, 32, 32, z), new L(8, 16, 128, 128, z), new L(8, 32, 128, 256, z), new L(32, 128, 258, 1024, z), new L(32, 258, 258, 4096, z)], F = p => { p.window_size = 2 * p.w_size, ue(p.head), p.max_lazy_match = de[p.level].max_lazy, p.good_match = de[p.level].good_length, p.nice_match = de[p.level].nice_length, p.max_chain_length = de[p.level].max_chain, p.strstart = 0, p.block_start = 0, p.lookahead = 0, p.insert = 0, p.match_length = p.prev_length = me - 1, p.match_available = 0, p.ins_h = 0; };
        function ae() { this.strm = null, this.status = 0, this.pending_buf = null, this.pending_buf_size = 0, this.pending_out = 0, this.pending = 0, this.wrap = 0, this.gzhead = null, this.gzindex = 0, this.method = Z, this.last_flush = -1, this.w_size = 0, this.w_bits = 0, this.w_mask = 0, this.window = null, this.window_size = 0, this.prev = null, this.head = null, this.ins_h = 0, this.hash_size = 0, this.hash_bits = 0, this.hash_mask = 0, this.hash_shift = 0, this.block_start = 0, this.match_length = 0, this.prev_match = 0, this.match_available = 0, this.strstart = 0, this.match_start = 0, this.lookahead = 0, this.prev_length = 0, this.max_chain_length = 0, this.max_lazy_match = 0, this.level = 0, this.strategy = 0, this.good_match = 0, this.nice_match = 0, this.dyn_ltree = new Uint16Array(Q * 2), this.dyn_dtree = new Uint16Array((2 * J + 1) * 2), this.bl_tree = new Uint16Array((2 * fe + 1) * 2), ue(this.dyn_ltree), ue(this.dyn_dtree), ue(this.bl_tree), this.l_desc = null, this.d_desc = null, this.bl_desc = null, this.bl_count = new Uint16Array(re + 1), this.heap = new Uint16Array(2 * q + 1), ue(this.heap), this.heap_len = 0, this.heap_max = 0, this.depth = new Uint16Array(2 * q + 1), ue(this.depth), this.sym_buf = 0, this.lit_bufsize = 0, this.sym_next = 0, this.sym_end = 0, this.opt_len = 0, this.static_len = 0, this.matches = 0, this.insert = 0, this.bi_buf = 0, this.bi_valid = 0; }
        const Ie = p => {
            if (!p)
                return 1;
            const te = p.state;
            return !te || te.strm !== p || te.status !== xe && te.status !== _e && te.status !== Fe && te.status !== Oe && te.status !== Pe && te.status !== Te && te.status !== se && te.status !== ge ? 1 : 0;
        }, ve = p => {
            if (Ie(p))
                return $(p, k);
            p.total_in = p.total_out = 0, p.data_type = U;
            const te = p.state;
            return te.pending = 0, te.pending_out = 0, te.wrap < 0 && (te.wrap = -te.wrap), te.status = te.wrap === 2 ? _e : te.wrap ? xe : se, p.adler = te.wrap === 2 ? 0 : 1, te.last_flush = -2, e(te), m;
        }, Ue = p => { const te = ve(p); return te === m && F(p.state), te; }, De = (p, te) => Ie(p) || p.state.wrap !== 2 ? k : (p.state.gzhead = te, m), Ge = (p, te, T, ie, ne, ke) => {
            if (!p)
                return k;
            let Re = 1;
            if (te === N && (te = 6), ie < 0 ? (Re = 0, ie = -ie) : ie > 15 && (Re = 2, ie -= 16), ne < 1 || ne > W || T !== Z || ie < 8 || ie > 15 || te < 0 || te > 9 || ke < 0 || ke > S || ie === 8 && Re !== 1)
                return $(p, k);
            ie === 8 && (ie = 9);
            const Se = new ae;
            return p.state = Se, Se.strm = p, Se.status = xe, Se.wrap = Re, Se.gzhead = null, Se.w_bits = ie, Se.w_size = 1 << Se.w_bits, Se.w_mask = Se.w_size - 1, Se.hash_bits = ne + 7, Se.hash_size = 1 << Se.hash_bits, Se.hash_mask = Se.hash_size - 1, Se.hash_shift = ~~((Se.hash_bits + me - 1) / me), Se.window = new Uint8Array(Se.w_size * 2), Se.head = new Uint16Array(Se.hash_size), Se.prev = new Uint16Array(Se.w_size), Se.lit_bufsize = 1 << ne + 6, Se.pending_buf_size = Se.lit_bufsize * 4, Se.pending_buf = new Uint8Array(Se.pending_buf_size), Se.sym_buf = Se.lit_bufsize, Se.sym_end = (Se.lit_bufsize - 1) * 3, Se.level = te, Se.strategy = ke, Se.method = T, Ue(p);
        }, v = (p, te) => Ge(p, te, Z, g, O, I), H = (p, te) => {
            if (Ie(p) || te > f || te < 0)
                return p ? $(p, k) : k;
            const T = p.state;
            if (!p.output || p.avail_in !== 0 && !p.input || T.status === ge && te !== d)
                return $(p, p.avail_out === 0 ? B : k);
            const ie = T.last_flush;
            if (T.last_flush = te, T.pending !== 0) {
                if (y(p), p.avail_out === 0)
                    return T.last_flush = -1, m;
            }
            else if (p.avail_in === 0 && Y(te) <= Y(ie) && te !== d)
                return $(p, B);
            if (T.status === ge && p.avail_in !== 0)
                return $(p, B);
            if (T.status === xe && T.wrap === 0 && (T.status = se), T.status === xe) {
                let ne = Z + (T.w_bits - 8 << 4) << 8, ke = -1;
                if (T.strategy >= E || T.level < 2 ? ke = 0 : T.level < 6 ? ke = 1 : T.level === 6 ? ke = 2 : ke = 3, ne |= ke << 6, T.strstart !== 0 && (ne |= ye), ne += 31 - ne % 31, j(T, ne), T.strstart !== 0 && (j(T, p.adler >>> 16), j(T, p.adler & 65535)), p.adler = 1, T.status = se, y(p), T.pending !== 0)
                    return T.last_flush = -1, m;
            }
            if (T.status === _e) {
                if (p.adler = 0, R(T, 31), R(T, 139), R(T, 8), T.gzhead)
                    R(T, (T.gzhead.text ? 1 : 0) + (T.gzhead.hcrc ? 2 : 0) + (T.gzhead.extra ? 4 : 0) + (T.gzhead.name ? 8 : 0) + (T.gzhead.comment ? 16 : 0)), R(T, T.gzhead.time & 255), R(T, T.gzhead.time >> 8 & 255), R(T, T.gzhead.time >> 16 & 255), R(T, T.gzhead.time >> 24 & 255), R(T, T.level === 9 ? 2 : T.strategy >= E || T.level < 2 ? 4 : 0), R(T, T.gzhead.os & 255), T.gzhead.extra && T.gzhead.extra.length && (R(T, T.gzhead.extra.length & 255), R(T, T.gzhead.extra.length >> 8 & 255)), T.gzhead.hcrc && (p.adler = a(p.adler, T.pending_buf, T.pending, 0)), T.gzindex = 0, T.status = Fe;
                else if (R(T, 0), R(T, 0), R(T, 0), R(T, 0), R(T, 0), R(T, T.level === 9 ? 2 : T.strategy >= E || T.level < 2 ? 4 : 0), R(T, P), T.status = se, y(p), T.pending !== 0)
                    return T.last_flush = -1, m;
            }
            if (T.status === Fe) {
                if (T.gzhead.extra) {
                    let ne = T.pending, ke = (T.gzhead.extra.length & 65535) - T.gzindex;
                    for (; T.pending + ke > T.pending_buf_size;) {
                        let Se = T.pending_buf_size - T.pending;
                        if (T.pending_buf.set(T.gzhead.extra.subarray(T.gzindex, T.gzindex + Se), T.pending), T.pending = T.pending_buf_size, T.gzhead.hcrc && T.pending > ne && (p.adler = a(p.adler, T.pending_buf, T.pending - ne, ne)), T.gzindex += Se, y(p), T.pending !== 0)
                            return T.last_flush = -1, m;
                        ne = 0, ke -= Se;
                    }
                    let Re = new Uint8Array(T.gzhead.extra);
                    T.pending_buf.set(Re.subarray(T.gzindex, T.gzindex + ke), T.pending), T.pending += ke, T.gzhead.hcrc && T.pending > ne && (p.adler = a(p.adler, T.pending_buf, T.pending - ne, ne)), T.gzindex = 0;
                }
                T.status = Oe;
            }
            if (T.status === Oe) {
                if (T.gzhead.name) {
                    let ne = T.pending, ke;
                    do {
                        if (T.pending === T.pending_buf_size) {
                            if (T.gzhead.hcrc && T.pending > ne && (p.adler = a(p.adler, T.pending_buf, T.pending - ne, ne)), y(p), T.pending !== 0)
                                return T.last_flush = -1, m;
                            ne = 0;
                        }
                        T.gzindex < T.gzhead.name.length ? ke = T.gzhead.name.charCodeAt(T.gzindex++) & 255 : ke = 0, R(T, ke);
                    } while (ke !== 0);
                    T.gzhead.hcrc && T.pending > ne && (p.adler = a(p.adler, T.pending_buf, T.pending - ne, ne)), T.gzindex = 0;
                }
                T.status = Pe;
            }
            if (T.status === Pe) {
                if (T.gzhead.comment) {
                    let ne = T.pending, ke;
                    do {
                        if (T.pending === T.pending_buf_size) {
                            if (T.gzhead.hcrc && T.pending > ne && (p.adler = a(p.adler, T.pending_buf, T.pending - ne, ne)), y(p), T.pending !== 0)
                                return T.last_flush = -1, m;
                            ne = 0;
                        }
                        T.gzindex < T.gzhead.comment.length ? ke = T.gzhead.comment.charCodeAt(T.gzindex++) & 255 : ke = 0, R(T, ke);
                    } while (ke !== 0);
                    T.gzhead.hcrc && T.pending > ne && (p.adler = a(p.adler, T.pending_buf, T.pending - ne, ne));
                }
                T.status = Te;
            }
            if (T.status === Te) {
                if (T.gzhead.hcrc) {
                    if (T.pending + 2 > T.pending_buf_size && (y(p), T.pending !== 0))
                        return T.last_flush = -1, m;
                    R(T, p.adler & 255), R(T, p.adler >> 8 & 255), p.adler = 0;
                }
                if (T.status = se, y(p), T.pending !== 0)
                    return T.last_flush = -1, m;
            }
            if (p.avail_in !== 0 || T.lookahead !== 0 || te !== h && T.status !== ge) {
                let ne = T.level === 0 ? ee(T, te) : T.strategy === E ? X(T, te) : T.strategy === M ? G(T, te) : de[T.level].func(T, te);
                if ((ne === Ce || ne === Me) && (T.status = ge), ne === Ee || ne === Ce)
                    return p.avail_out === 0 && (T.last_flush = -1), m;
                if (ne === Ae && (te === c ? n(T) : te !== f && (r(T, 0, 0, !1), te === u && (ue(T.head), T.lookahead === 0 && (T.strstart = 0, T.block_start = 0, T.insert = 0))), y(p), p.avail_out === 0))
                    return T.last_flush = -1, m;
            }
            return te !== d ? m : T.wrap <= 0 ? _ : (T.wrap === 2 ? (R(T, p.adler & 255), R(T, p.adler >> 8 & 255), R(T, p.adler >> 16 & 255), R(T, p.adler >> 24 & 255), R(T, p.total_in & 255), R(T, p.total_in >> 8 & 255), R(T, p.total_in >> 16 & 255), R(T, p.total_in >> 24 & 255)) : (j(T, p.adler >>> 16), j(T, p.adler & 65535)), y(p), T.wrap > 0 && (T.wrap = -T.wrap), T.pending !== 0 ? m : _);
        }, we = p => {
            if (Ie(p))
                return k;
            const te = p.state.status;
            return p.state = null, te === se ? $(p, A) : m;
        }, he = (p, te) => {
            let T = te.length;
            if (Ie(p))
                return k;
            const ie = p.state, ne = ie.wrap;
            if (ne === 2 || ne === 1 && ie.status !== xe || ie.lookahead)
                return k;
            if (ne === 1 && (p.adler = i(p.adler, te, T, 0)), ie.wrap = 0, T >= ie.w_size) {
                ne === 0 && (ue(ie.head), ie.strstart = 0, ie.block_start = 0, ie.insert = 0);
                let Le = new Uint8Array(ie.w_size);
                Le.set(te.subarray(T - ie.w_size, T), 0), te = Le, T = ie.w_size;
            }
            const ke = p.avail_in, Re = p.next_in, Se = p.input;
            for (p.avail_in = T, p.next_in = 0, p.input = te, D(ie); ie.lookahead >= me;) {
                let Le = ie.strstart, je = ie.lookahead - (me - 1);
                do
                    ie.ins_h = t(ie, ie.ins_h, ie.window[Le + me - 1]), ie.prev[Le & ie.w_mask] = ie.head[ie.ins_h], ie.head[ie.ins_h] = Le, Le++;
                while (--je);
                ie.strstart = Le, ie.lookahead = me - 1, D(ie);
            }
            return ie.strstart += ie.lookahead, ie.block_start = ie.strstart, ie.insert = ie.lookahead, ie.lookahead = 0, ie.match_length = ie.prev_length = me - 1, ie.match_available = 0, p.next_in = Re, p.input = Se, p.avail_in = ke, ie.wrap = ne, m;
        };
        return wt.deflateInit = v, wt.deflateInit2 = Ge, wt.deflateReset = Ue, wt.deflateResetKeep = ve, wt.deflateSetHeader = De, wt.deflate = H, wt.deflateEnd = we, wt.deflateSetDictionary = he, wt.deflateInfo = "pako deflate (from Nodeca project)", wt;
    }
    var An = {}, Li;
    function ji() {
        if (Li)
            return An;
        Li = 1;
        const e = (r, s) => Object.prototype.hasOwnProperty.call(r, s);
        return An.assign = function (r) {
            const s = Array.prototype.slice.call(arguments, 1);
            for (; s.length;) {
                const o = s.shift();
                if (o) {
                    if (typeof o != "object")
                        throw new TypeError(o + "must be non-object");
                    for (const n in o)
                        e(o, n) && (r[n] = o[n]);
                }
            }
            return r;
        }, An.flattenChunks = r => {
            let s = 0;
            for (let n = 0, i = r.length; n < i; n++)
                s += r[n].length;
            const o = new Uint8Array(s);
            for (let n = 0, i = 0, a = r.length; n < a; n++) {
                let l = r[n];
                o.set(l, i), i += l.length;
            }
            return o;
        }, An;
    }
    var on = {}, Bi;
    function Ni() {
        if (Bi)
            return on;
        Bi = 1;
        let e = !0;
        try {
            String.fromCharCode.apply(null, new Uint8Array(1));
        }
        catch {
            e = !1;
        }
        const r = new Uint8Array(256);
        for (let o = 0; o < 256; o++)
            r[o] = o >= 252 ? 6 : o >= 248 ? 5 : o >= 240 ? 4 : o >= 224 ? 3 : o >= 192 ? 2 : 1;
        r[254] = r[254] = 1, on.string2buf = o => {
            if (typeof TextEncoder == "function" && TextEncoder.prototype.encode)
                return new TextEncoder().encode(o);
            let n, i, a, l, h, c = o.length, u = 0;
            for (l = 0; l < c; l++)
                i = o.charCodeAt(l), (i & 64512) === 55296 && l + 1 < c && (a = o.charCodeAt(l + 1), (a & 64512) === 56320 && (i = 65536 + (i - 55296 << 10) + (a - 56320), l++)), u += i < 128 ? 1 : i < 2048 ? 2 : i < 65536 ? 3 : 4;
            for (n = new Uint8Array(u), h = 0, l = 0; h < u; l++)
                i = o.charCodeAt(l), (i & 64512) === 55296 && l + 1 < c && (a = o.charCodeAt(l + 1), (a & 64512) === 56320 && (i = 65536 + (i - 55296 << 10) + (a - 56320), l++)), i < 128 ? n[h++] = i : i < 2048 ? (n[h++] = 192 | i >>> 6, n[h++] = 128 | i & 63) : i < 65536 ? (n[h++] = 224 | i >>> 12, n[h++] = 128 | i >>> 6 & 63, n[h++] = 128 | i & 63) : (n[h++] = 240 | i >>> 18, n[h++] = 128 | i >>> 12 & 63, n[h++] = 128 | i >>> 6 & 63, n[h++] = 128 | i & 63);
            return n;
        };
        const s = (o, n) => {
            if (n < 65534 && o.subarray && e)
                return String.fromCharCode.apply(null, o.length === n ? o : o.subarray(0, n));
            let i = "";
            for (let a = 0; a < n; a++)
                i += String.fromCharCode(o[a]);
            return i;
        };
        return on.buf2string = (o, n) => {
            const i = n || o.length;
            if (typeof TextDecoder == "function" && TextDecoder.prototype.decode)
                return new TextDecoder().decode(o.subarray(0, n));
            let a, l;
            const h = new Array(i * 2);
            for (l = 0, a = 0; a < i;) {
                let c = o[a++];
                if (c < 128) {
                    h[l++] = c;
                    continue;
                }
                let u = r[c];
                if (u > 4) {
                    h[l++] = 65533, a += u - 1;
                    continue;
                }
                for (c &= u === 2 ? 31 : u === 3 ? 15 : 7; u > 1 && a < i;)
                    c = c << 6 | o[a++] & 63, u--;
                if (u > 1) {
                    h[l++] = 65533;
                    continue;
                }
                c < 65536 ? h[l++] = c : (c -= 65536, h[l++] = 55296 | c >> 10 & 1023, h[l++] = 56320 | c & 1023);
            }
            return s(h, l);
        }, on.utf8border = (o, n) => {
            n = n || o.length, n > o.length && (n = o.length);
            let i = n - 1;
            for (; i >= 0 && (o[i] & 192) === 128;)
                i--;
            return i < 0 || i === 0 ? n : i + r[o[i]] > n ? i : n;
        }, on;
    }
    var Kn, zi;
    function Vi() {
        if (zi)
            return Kn;
        zi = 1;
        function e() { this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0; }
        return Kn = e, Kn;
    }
    var Gi;
    function Is() {
        if (Gi)
            return zt;
        Gi = 1;
        const e = vs(), r = ji(), s = Ni(), o = Zn(), n = Vi(), i = Object.prototype.toString, { Z_NO_FLUSH: a, Z_SYNC_FLUSH: l, Z_FULL_FLUSH: h, Z_FINISH: c, Z_OK: u, Z_STREAM_END: d, Z_DEFAULT_COMPRESSION: f, Z_DEFAULT_STRATEGY: m, Z_DEFLATED: _ } = Gt();
        function k(x) {
            this.options = r.assign({ level: f, method: _, chunkSize: 16384, windowBits: 15, memLevel: 8, strategy: m }, x || {});
            let E = this.options;
            E.raw && E.windowBits > 0 ? E.windowBits = -E.windowBits : E.gzip && E.windowBits > 0 && E.windowBits < 16 && (E.windowBits += 16), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new n, this.strm.avail_out = 0;
            let M = e.deflateInit2(this.strm, E.level, E.method, E.windowBits, E.memLevel, E.strategy);
            if (M !== u)
                throw new Error(o[M]);
            if (E.header && e.deflateSetHeader(this.strm, E.header), E.dictionary) {
                let S;
                if (typeof E.dictionary == "string" ? S = s.string2buf(E.dictionary) : i.call(E.dictionary) === "[object ArrayBuffer]" ? S = new Uint8Array(E.dictionary) : S = E.dictionary, M = e.deflateSetDictionary(this.strm, S), M !== u)
                    throw new Error(o[M]);
                this._dict_set = !0;
            }
        }
        k.prototype.push = function (x, E) {
            const M = this.strm, S = this.options.chunkSize;
            let I, U;
            if (this.ended)
                return !1;
            for (E === ~~E ? U = E : U = E === !0 ? c : a, typeof x == "string" ? M.input = s.string2buf(x) : i.call(x) === "[object ArrayBuffer]" ? M.input = new Uint8Array(x) : M.input = x, M.next_in = 0, M.avail_in = M.input.length;;) {
                if (M.avail_out === 0 && (M.output = new Uint8Array(S), M.next_out = 0, M.avail_out = S), (U === l || U === h) && M.avail_out <= 6) {
                    this.onData(M.output.subarray(0, M.next_out)), M.avail_out = 0;
                    continue;
                }
                if (I = e.deflate(M, U), I === d)
                    return M.next_out > 0 && this.onData(M.output.subarray(0, M.next_out)), I = e.deflateEnd(this.strm), this.onEnd(I), this.ended = !0, I === u;
                if (M.avail_out === 0) {
                    this.onData(M.output);
                    continue;
                }
                if (U > 0 && M.next_out > 0) {
                    this.onData(M.output.subarray(0, M.next_out)), M.avail_out = 0;
                    continue;
                }
                if (M.avail_in === 0)
                    break;
            }
            return !0;
        }, k.prototype.onData = function (x) { this.chunks.push(x); }, k.prototype.onEnd = function (x) { x === u && (this.result = r.flattenChunks(this.chunks)), this.chunks = [], this.err = x, this.msg = this.strm.msg; };
        function A(x, E) {
            const M = new k(E);
            if (M.push(x, !0), M.err)
                throw M.msg || o[M.err];
            return M.result;
        }
        function B(x, E) { return E = E || {}, E.raw = !0, A(x, E); }
        function N(x, E) { return E = E || {}, E.gzip = !0, A(x, E); }
        return zt.Deflate = k, zt.deflate = A, zt.deflateRaw = B, zt.gzip = N, zt.constants = Gt(), zt;
    }
    var $t = {}, ft = {}, Jn, $i;
    function ks() {
        if ($i)
            return Jn;
        $i = 1;
        const e = 16209, r = 16191;
        return Jn = function (o, n) {
            let i, a, l, h, c, u, d, f, m, _, k, A, B, N, x, E, M, S, I, U, Z, W, g, O;
            const C = o.state;
            i = o.next_in, g = o.input, a = i + (o.avail_in - 5), l = o.next_out, O = o.output, h = l - (n - o.avail_out), c = l + (o.avail_out - 257), u = C.dmax, d = C.wsize, f = C.whave, m = C.wnext, _ = C.window, k = C.hold, A = C.bits, B = C.lencode, N = C.distcode, x = (1 << C.lenbits) - 1, E = (1 << C.distbits) - 1;
            e: do {
                A < 15 && (k += g[i++] << A, A += 8, k += g[i++] << A, A += 8), M = B[k & x];
                t: for (;;) {
                    if (S = M >>> 24, k >>>= S, A -= S, S = M >>> 16 & 255, S === 0)
                        O[l++] = M & 65535;
                    else if (S & 16) {
                        I = M & 65535, S &= 15, S && (A < S && (k += g[i++] << A, A += 8), I += k & (1 << S) - 1, k >>>= S, A -= S), A < 15 && (k += g[i++] << A, A += 8, k += g[i++] << A, A += 8), M = N[k & E];
                        n: for (;;) {
                            if (S = M >>> 24, k >>>= S, A -= S, S = M >>> 16 & 255, S & 16) {
                                if (U = M & 65535, S &= 15, A < S && (k += g[i++] << A, A += 8, A < S && (k += g[i++] << A, A += 8)), U += k & (1 << S) - 1, U > u) {
                                    o.msg = "invalid distance too far back", C.mode = e;
                                    break e;
                                }
                                if (k >>>= S, A -= S, S = l - h, U > S) {
                                    if (S = U - S, S > f && C.sane) {
                                        o.msg = "invalid distance too far back", C.mode = e;
                                        break e;
                                    }
                                    if (Z = 0, W = _, m === 0) {
                                        if (Z += d - S, S < I) {
                                            I -= S;
                                            do
                                                O[l++] = _[Z++];
                                            while (--S);
                                            Z = l - U, W = O;
                                        }
                                    }
                                    else if (m < S) {
                                        if (Z += d + m - S, S -= m, S < I) {
                                            I -= S;
                                            do
                                                O[l++] = _[Z++];
                                            while (--S);
                                            if (Z = 0, m < I) {
                                                S = m, I -= S;
                                                do
                                                    O[l++] = _[Z++];
                                                while (--S);
                                                Z = l - U, W = O;
                                            }
                                        }
                                    }
                                    else if (Z += m - S, S < I) {
                                        I -= S;
                                        do
                                            O[l++] = _[Z++];
                                        while (--S);
                                        Z = l - U, W = O;
                                    }
                                    for (; I > 2;)
                                        O[l++] = W[Z++], O[l++] = W[Z++], O[l++] = W[Z++], I -= 3;
                                    I && (O[l++] = W[Z++], I > 1 && (O[l++] = W[Z++]));
                                }
                                else {
                                    Z = l - U;
                                    do
                                        O[l++] = O[Z++], O[l++] = O[Z++], O[l++] = O[Z++], I -= 3;
                                    while (I > 2);
                                    I && (O[l++] = O[Z++], I > 1 && (O[l++] = O[Z++]));
                                }
                            }
                            else if ((S & 64) === 0) {
                                M = N[(M & 65535) + (k & (1 << S) - 1)];
                                continue n;
                            }
                            else {
                                o.msg = "invalid distance code", C.mode = e;
                                break e;
                            }
                            break;
                        }
                    }
                    else if ((S & 64) === 0) {
                        M = B[(M & 65535) + (k & (1 << S) - 1)];
                        continue t;
                    }
                    else if (S & 32) {
                        C.mode = r;
                        break e;
                    }
                    else {
                        o.msg = "invalid literal/length code", C.mode = e;
                        break e;
                    }
                    break;
                }
            } while (i < a && l < c);
            I = A >> 3, i -= I, A -= I << 3, k &= (1 << A) - 1, o.next_in = i, o.next_out = l, o.avail_in = i < a ? 5 + (a - i) : 5 - (i - a), o.avail_out = l < c ? 257 + (c - l) : 257 - (l - c), C.hold = k, C.bits = A;
        }, Jn;
    }
    var Qn, Hi;
    function Ss() {
        if (Hi)
            return Qn;
        Hi = 1;
        const e = 15, r = 852, s = 592, o = 0, n = 1, i = 2, a = new Uint16Array([3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258, 0, 0]), l = new Uint8Array([16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 16, 72, 78]), h = new Uint16Array([1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577, 0, 0]), c = new Uint8Array([16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29, 64, 64]);
        return Qn = (d, f, m, _, k, A, B, N) => {
            const x = N.bits;
            let E = 0, M = 0, S = 0, I = 0, U = 0, Z = 0, W = 0, g = 0, O = 0, C = 0, V, q, J, fe, Q, re = null, me;
            const oe = new Uint16Array(e + 1), be = new Uint16Array(e + 1);
            let ye = null, xe, _e, Fe;
            for (E = 0; E <= e; E++)
                oe[E] = 0;
            for (M = 0; M < _; M++)
                oe[f[m + M]]++;
            for (U = x, I = e; I >= 1 && oe[I] === 0; I--)
                ;
            if (U > I && (U = I), I === 0)
                return k[A++] = 1 << 24 | 64 << 16 | 0, k[A++] = 1 << 24 | 64 << 16 | 0, N.bits = 1, 0;
            for (S = 1; S < I && oe[S] === 0; S++)
                ;
            for (U < S && (U = S), g = 1, E = 1; E <= e; E++)
                if (g <<= 1, g -= oe[E], g < 0)
                    return -1;
            if (g > 0 && (d === o || I !== 1))
                return -1;
            for (be[1] = 0, E = 1; E < e; E++)
                be[E + 1] = be[E] + oe[E];
            for (M = 0; M < _; M++)
                f[m + M] !== 0 && (B[be[f[m + M]]++] = M);
            if (d === o ? (re = ye = B, me = 20) : d === n ? (re = a, ye = l, me = 257) : (re = h, ye = c, me = 0), C = 0, M = 0, E = S, Q = A, Z = U, W = 0, J = -1, O = 1 << U, fe = O - 1, d === n && O > r || d === i && O > s)
                return 1;
            for (;;) {
                xe = E - W, B[M] + 1 < me ? (_e = 0, Fe = B[M]) : B[M] >= me ? (_e = ye[B[M] - me], Fe = re[B[M] - me]) : (_e = 96, Fe = 0), V = 1 << E - W, q = 1 << Z, S = q;
                do
                    q -= V, k[Q + (C >> W) + q] = xe << 24 | _e << 16 | Fe | 0;
                while (q !== 0);
                for (V = 1 << E - 1; C & V;)
                    V >>= 1;
                if (V !== 0 ? (C &= V - 1, C += V) : C = 0, M++, --oe[E] === 0) {
                    if (E === I)
                        break;
                    E = f[m + B[M]];
                }
                if (E > U && (C & fe) !== J) {
                    for (W === 0 && (W = U), Q += S, Z = E - W, g = 1 << Z; Z + W < I && (g -= oe[Z + W], !(g <= 0));)
                        Z++, g <<= 1;
                    if (O += 1 << Z, d === n && O > r || d === i && O > s)
                        return 1;
                    J = C & fe, k[J] = U << 24 | Z << 16 | Q - A | 0;
                }
            }
            return C !== 0 && (k[Q + C] = E - W << 24 | 64 << 16 | 0), N.bits = U, 0;
        }, Qn;
    }
    var Wi;
    function _s() {
        if (Wi)
            return ft;
        Wi = 1;
        const e = Di(), r = Mi(), s = ks(), o = Ss(), n = 0, i = 1, a = 2, { Z_FINISH: l, Z_BLOCK: h, Z_TREES: c, Z_OK: u, Z_STREAM_END: d, Z_NEED_DICT: f, Z_STREAM_ERROR: m, Z_DATA_ERROR: _, Z_MEM_ERROR: k, Z_BUF_ERROR: A, Z_DEFLATED: B } = Gt(), N = 16180, x = 16181, E = 16182, M = 16183, S = 16184, I = 16185, U = 16186, Z = 16187, W = 16188, g = 16189, O = 16190, C = 16191, V = 16192, q = 16193, J = 16194, fe = 16195, Q = 16196, re = 16197, me = 16198, oe = 16199, be = 16200, ye = 16201, xe = 16202, _e = 16203, Fe = 16204, Oe = 16205, Pe = 16206, Te = 16207, se = 16208, ge = 16209, Ee = 16210, Ae = 16211, Ce = 852, Me = 592, $ = 15, Y = L => (L >>> 24 & 255) + (L >>> 8 & 65280) + ((L & 65280) << 8) + ((L & 255) << 24);
        function ue() { this.strm = null, this.mode = 0, this.last = !1, this.wrap = 0, this.havedict = !1, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = new Uint16Array(320), this.work = new Uint16Array(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0; }
        const pe = L => {
            if (!L)
                return 1;
            const de = L.state;
            return !de || de.strm !== L || de.mode < N || de.mode > Ae ? 1 : 0;
        }, ce = L => {
            if (pe(L))
                return m;
            const de = L.state;
            return L.total_in = L.total_out = de.total = 0, L.msg = "", de.wrap && (L.adler = de.wrap & 1), de.mode = N, de.last = 0, de.havedict = 0, de.flags = -1, de.dmax = 32768, de.head = null, de.hold = 0, de.bits = 0, de.lencode = de.lendyn = new Int32Array(Ce), de.distcode = de.distdyn = new Int32Array(Me), de.sane = 1, de.back = -1, u;
        }, t = L => {
            if (pe(L))
                return m;
            const de = L.state;
            return de.wsize = 0, de.whave = 0, de.wnext = 0, ce(L);
        }, y = (L, de) => {
            let F;
            if (pe(L))
                return m;
            const ae = L.state;
            return de < 0 ? (F = 0, de = -de) : (F = (de >> 4) + 5, de < 48 && (de &= 15)), de && (de < 8 || de > 15) ? m : (ae.window !== null && ae.wbits !== de && (ae.window = null), ae.wrap = F, ae.wbits = de, t(L));
        }, b = (L, de) => {
            if (!L)
                return m;
            const F = new ue;
            L.state = F, F.strm = L, F.window = null, F.mode = N;
            const ae = y(L, de);
            return ae !== u && (L.state = null), ae;
        }, R = L => b(L, $);
        let j = !0, K, le;
        const D = L => {
            if (j) {
                K = new Int32Array(512), le = new Int32Array(32);
                let de = 0;
                for (; de < 144;)
                    L.lens[de++] = 8;
                for (; de < 256;)
                    L.lens[de++] = 9;
                for (; de < 280;)
                    L.lens[de++] = 7;
                for (; de < 288;)
                    L.lens[de++] = 8;
                for (o(i, L.lens, 0, 288, K, 0, L.work, { bits: 9 }), de = 0; de < 32;)
                    L.lens[de++] = 5;
                o(a, L.lens, 0, 32, le, 0, L.work, { bits: 5 }), j = !1;
            }
            L.lencode = K, L.lenbits = 9, L.distcode = le, L.distbits = 5;
        }, ee = (L, de, F, ae) => { let Ie; const ve = L.state; return ve.window === null && (ve.wsize = 1 << ve.wbits, ve.wnext = 0, ve.whave = 0, ve.window = new Uint8Array(ve.wsize)), ae >= ve.wsize ? (ve.window.set(de.subarray(F - ve.wsize, F), 0), ve.wnext = 0, ve.whave = ve.wsize) : (Ie = ve.wsize - ve.wnext, Ie > ae && (Ie = ae), ve.window.set(de.subarray(F - ae, F - ae + Ie), ve.wnext), ae -= Ie, ae ? (ve.window.set(de.subarray(F - ae, F), 0), ve.wnext = ae, ve.whave = ve.wsize) : (ve.wnext += Ie, ve.wnext === ve.wsize && (ve.wnext = 0), ve.whave < ve.wsize && (ve.whave += Ie))), 0; }, w = (L, de) => {
            let F, ae, Ie, ve, Ue, De, Ge, v, H, we, he, p, te, T, ie = 0, ne, ke, Re, Se, Le, je, Be, We;
            const Ne = new Uint8Array(4);
            let Ve, ze;
            const Xe = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
            if (pe(L) || !L.output || !L.input && L.avail_in !== 0)
                return m;
            F = L.state, F.mode === C && (F.mode = V), Ue = L.next_out, Ie = L.output, Ge = L.avail_out, ve = L.next_in, ae = L.input, De = L.avail_in, v = F.hold, H = F.bits, we = De, he = Ge, We = u;
            e: for (;;)
                switch (F.mode) {
                    case N:
                        if (F.wrap === 0) {
                            F.mode = V;
                            break;
                        }
                        for (; H < 16;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        if (F.wrap & 2 && v === 35615) {
                            F.wbits === 0 && (F.wbits = 15), F.check = 0, Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, F.check = r(F.check, Ne, 2, 0), v = 0, H = 0, F.mode = x;
                            break;
                        }
                        if (F.head && (F.head.done = !1), !(F.wrap & 1) || (((v & 255) << 8) + (v >> 8)) % 31) {
                            L.msg = "incorrect header check", F.mode = ge;
                            break;
                        }
                        if ((v & 15) !== B) {
                            L.msg = "unknown compression method", F.mode = ge;
                            break;
                        }
                        if (v >>>= 4, H -= 4, Be = (v & 15) + 8, F.wbits === 0 && (F.wbits = Be), Be > 15 || Be > F.wbits) {
                            L.msg = "invalid window size", F.mode = ge;
                            break;
                        }
                        F.dmax = 1 << F.wbits, F.flags = 0, L.adler = F.check = 1, F.mode = v & 512 ? g : C, v = 0, H = 0;
                        break;
                    case x:
                        for (; H < 16;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        if (F.flags = v, (F.flags & 255) !== B) {
                            L.msg = "unknown compression method", F.mode = ge;
                            break;
                        }
                        if (F.flags & 57344) {
                            L.msg = "unknown header flags set", F.mode = ge;
                            break;
                        }
                        F.head && (F.head.text = v >> 8 & 1), F.flags & 512 && F.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, F.check = r(F.check, Ne, 2, 0)), v = 0, H = 0, F.mode = E;
                    case E:
                        for (; H < 32;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        F.head && (F.head.time = v), F.flags & 512 && F.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, Ne[2] = v >>> 16 & 255, Ne[3] = v >>> 24 & 255, F.check = r(F.check, Ne, 4, 0)), v = 0, H = 0, F.mode = M;
                    case M:
                        for (; H < 16;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        F.head && (F.head.xflags = v & 255, F.head.os = v >> 8), F.flags & 512 && F.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, F.check = r(F.check, Ne, 2, 0)), v = 0, H = 0, F.mode = S;
                    case S:
                        if (F.flags & 1024) {
                            for (; H < 16;) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            F.length = v, F.head && (F.head.extra_len = v), F.flags & 512 && F.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, F.check = r(F.check, Ne, 2, 0)), v = 0, H = 0;
                        }
                        else
                            F.head && (F.head.extra = null);
                        F.mode = I;
                    case I:
                        if (F.flags & 1024 && (p = F.length, p > De && (p = De), p && (F.head && (Be = F.head.extra_len - F.length, F.head.extra || (F.head.extra = new Uint8Array(F.head.extra_len)), F.head.extra.set(ae.subarray(ve, ve + p), Be)), F.flags & 512 && F.wrap & 4 && (F.check = r(F.check, ae, p, ve)), De -= p, ve += p, F.length -= p), F.length))
                            break e;
                        F.length = 0, F.mode = U;
                    case U:
                        if (F.flags & 2048) {
                            if (De === 0)
                                break e;
                            p = 0;
                            do
                                Be = ae[ve + p++], F.head && Be && F.length < 65536 && (F.head.name += String.fromCharCode(Be));
                            while (Be && p < De);
                            if (F.flags & 512 && F.wrap & 4 && (F.check = r(F.check, ae, p, ve)), De -= p, ve += p, Be)
                                break e;
                        }
                        else
                            F.head && (F.head.name = null);
                        F.length = 0, F.mode = Z;
                    case Z:
                        if (F.flags & 4096) {
                            if (De === 0)
                                break e;
                            p = 0;
                            do
                                Be = ae[ve + p++], F.head && Be && F.length < 65536 && (F.head.comment += String.fromCharCode(Be));
                            while (Be && p < De);
                            if (F.flags & 512 && F.wrap & 4 && (F.check = r(F.check, ae, p, ve)), De -= p, ve += p, Be)
                                break e;
                        }
                        else
                            F.head && (F.head.comment = null);
                        F.mode = W;
                    case W:
                        if (F.flags & 512) {
                            for (; H < 16;) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            if (F.wrap & 4 && v !== (F.check & 65535)) {
                                L.msg = "header crc mismatch", F.mode = ge;
                                break;
                            }
                            v = 0, H = 0;
                        }
                        F.head && (F.head.hcrc = F.flags >> 9 & 1, F.head.done = !0), L.adler = F.check = 0, F.mode = C;
                        break;
                    case g:
                        for (; H < 32;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        L.adler = F.check = Y(v), v = 0, H = 0, F.mode = O;
                    case O:
                        if (F.havedict === 0)
                            return L.next_out = Ue, L.avail_out = Ge, L.next_in = ve, L.avail_in = De, F.hold = v, F.bits = H, f;
                        L.adler = F.check = 1, F.mode = C;
                    case C: if (de === h || de === c)
                        break e;
                    case V:
                        if (F.last) {
                            v >>>= H & 7, H -= H & 7, F.mode = Pe;
                            break;
                        }
                        for (; H < 3;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        switch (F.last = v & 1, v >>>= 1, H -= 1, v & 3) {
                            case 0:
                                F.mode = q;
                                break;
                            case 1:
                                if (D(F), F.mode = oe, de === c) {
                                    v >>>= 2, H -= 2;
                                    break e;
                                }
                                break;
                            case 2:
                                F.mode = Q;
                                break;
                            case 3: L.msg = "invalid block type", F.mode = ge;
                        }
                        v >>>= 2, H -= 2;
                        break;
                    case q:
                        for (v >>>= H & 7, H -= H & 7; H < 32;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        if ((v & 65535) !== (v >>> 16 ^ 65535)) {
                            L.msg = "invalid stored block lengths", F.mode = ge;
                            break;
                        }
                        if (F.length = v & 65535, v = 0, H = 0, F.mode = J, de === c)
                            break e;
                    case J: F.mode = fe;
                    case fe:
                        if (p = F.length, p) {
                            if (p > De && (p = De), p > Ge && (p = Ge), p === 0)
                                break e;
                            Ie.set(ae.subarray(ve, ve + p), Ue), De -= p, ve += p, Ge -= p, Ue += p, F.length -= p;
                            break;
                        }
                        F.mode = C;
                        break;
                    case Q:
                        for (; H < 14;) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        if (F.nlen = (v & 31) + 257, v >>>= 5, H -= 5, F.ndist = (v & 31) + 1, v >>>= 5, H -= 5, F.ncode = (v & 15) + 4, v >>>= 4, H -= 4, F.nlen > 286 || F.ndist > 30) {
                            L.msg = "too many length or distance symbols", F.mode = ge;
                            break;
                        }
                        F.have = 0, F.mode = re;
                    case re:
                        for (; F.have < F.ncode;) {
                            for (; H < 3;) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            F.lens[Xe[F.have++]] = v & 7, v >>>= 3, H -= 3;
                        }
                        for (; F.have < 19;)
                            F.lens[Xe[F.have++]] = 0;
                        if (F.lencode = F.lendyn, F.lenbits = 7, Ve = { bits: F.lenbits }, We = o(n, F.lens, 0, 19, F.lencode, 0, F.work, Ve), F.lenbits = Ve.bits, We) {
                            L.msg = "invalid code lengths set", F.mode = ge;
                            break;
                        }
                        F.have = 0, F.mode = me;
                    case me:
                        for (; F.have < F.nlen + F.ndist;) {
                            for (; ie = F.lencode[v & (1 << F.lenbits) - 1], ne = ie >>> 24, ke = ie >>> 16 & 255, Re = ie & 65535, !(ne <= H);) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            if (Re < 16)
                                v >>>= ne, H -= ne, F.lens[F.have++] = Re;
                            else {
                                if (Re === 16) {
                                    for (ze = ne + 2; H < ze;) {
                                        if (De === 0)
                                            break e;
                                        De--, v += ae[ve++] << H, H += 8;
                                    }
                                    if (v >>>= ne, H -= ne, F.have === 0) {
                                        L.msg = "invalid bit length repeat", F.mode = ge;
                                        break;
                                    }
                                    Be = F.lens[F.have - 1], p = 3 + (v & 3), v >>>= 2, H -= 2;
                                }
                                else if (Re === 17) {
                                    for (ze = ne + 3; H < ze;) {
                                        if (De === 0)
                                            break e;
                                        De--, v += ae[ve++] << H, H += 8;
                                    }
                                    v >>>= ne, H -= ne, Be = 0, p = 3 + (v & 7), v >>>= 3, H -= 3;
                                }
                                else {
                                    for (ze = ne + 7; H < ze;) {
                                        if (De === 0)
                                            break e;
                                        De--, v += ae[ve++] << H, H += 8;
                                    }
                                    v >>>= ne, H -= ne, Be = 0, p = 11 + (v & 127), v >>>= 7, H -= 7;
                                }
                                if (F.have + p > F.nlen + F.ndist) {
                                    L.msg = "invalid bit length repeat", F.mode = ge;
                                    break;
                                }
                                for (; p--;)
                                    F.lens[F.have++] = Be;
                            }
                        }
                        if (F.mode === ge)
                            break;
                        if (F.lens[256] === 0) {
                            L.msg = "invalid code -- missing end-of-block", F.mode = ge;
                            break;
                        }
                        if (F.lenbits = 9, Ve = { bits: F.lenbits }, We = o(i, F.lens, 0, F.nlen, F.lencode, 0, F.work, Ve), F.lenbits = Ve.bits, We) {
                            L.msg = "invalid literal/lengths set", F.mode = ge;
                            break;
                        }
                        if (F.distbits = 6, F.distcode = F.distdyn, Ve = { bits: F.distbits }, We = o(a, F.lens, F.nlen, F.ndist, F.distcode, 0, F.work, Ve), F.distbits = Ve.bits, We) {
                            L.msg = "invalid distances set", F.mode = ge;
                            break;
                        }
                        if (F.mode = oe, de === c)
                            break e;
                    case oe: F.mode = be;
                    case be:
                        if (De >= 6 && Ge >= 258) {
                            L.next_out = Ue, L.avail_out = Ge, L.next_in = ve, L.avail_in = De, F.hold = v, F.bits = H, s(L, he), Ue = L.next_out, Ie = L.output, Ge = L.avail_out, ve = L.next_in, ae = L.input, De = L.avail_in, v = F.hold, H = F.bits, F.mode === C && (F.back = -1);
                            break;
                        }
                        for (F.back = 0; ie = F.lencode[v & (1 << F.lenbits) - 1], ne = ie >>> 24, ke = ie >>> 16 & 255, Re = ie & 65535, !(ne <= H);) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        if (ke && (ke & 240) === 0) {
                            for (Se = ne, Le = ke, je = Re; ie = F.lencode[je + ((v & (1 << Se + Le) - 1) >> Se)], ne = ie >>> 24, ke = ie >>> 16 & 255, Re = ie & 65535, !(Se + ne <= H);) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            v >>>= Se, H -= Se, F.back += Se;
                        }
                        if (v >>>= ne, H -= ne, F.back += ne, F.length = Re, ke === 0) {
                            F.mode = Oe;
                            break;
                        }
                        if (ke & 32) {
                            F.back = -1, F.mode = C;
                            break;
                        }
                        if (ke & 64) {
                            L.msg = "invalid literal/length code", F.mode = ge;
                            break;
                        }
                        F.extra = ke & 15, F.mode = ye;
                    case ye:
                        if (F.extra) {
                            for (ze = F.extra; H < ze;) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            F.length += v & (1 << F.extra) - 1, v >>>= F.extra, H -= F.extra, F.back += F.extra;
                        }
                        F.was = F.length, F.mode = xe;
                    case xe:
                        for (; ie = F.distcode[v & (1 << F.distbits) - 1], ne = ie >>> 24, ke = ie >>> 16 & 255, Re = ie & 65535, !(ne <= H);) {
                            if (De === 0)
                                break e;
                            De--, v += ae[ve++] << H, H += 8;
                        }
                        if ((ke & 240) === 0) {
                            for (Se = ne, Le = ke, je = Re; ie = F.distcode[je + ((v & (1 << Se + Le) - 1) >> Se)], ne = ie >>> 24, ke = ie >>> 16 & 255, Re = ie & 65535, !(Se + ne <= H);) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            v >>>= Se, H -= Se, F.back += Se;
                        }
                        if (v >>>= ne, H -= ne, F.back += ne, ke & 64) {
                            L.msg = "invalid distance code", F.mode = ge;
                            break;
                        }
                        F.offset = Re, F.extra = ke & 15, F.mode = _e;
                    case _e:
                        if (F.extra) {
                            for (ze = F.extra; H < ze;) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            F.offset += v & (1 << F.extra) - 1, v >>>= F.extra, H -= F.extra, F.back += F.extra;
                        }
                        if (F.offset > F.dmax) {
                            L.msg = "invalid distance too far back", F.mode = ge;
                            break;
                        }
                        F.mode = Fe;
                    case Fe:
                        if (Ge === 0)
                            break e;
                        if (p = he - Ge, F.offset > p) {
                            if (p = F.offset - p, p > F.whave && F.sane) {
                                L.msg = "invalid distance too far back", F.mode = ge;
                                break;
                            }
                            p > F.wnext ? (p -= F.wnext, te = F.wsize - p) : te = F.wnext - p, p > F.length && (p = F.length), T = F.window;
                        }
                        else
                            T = Ie, te = Ue - F.offset, p = F.length;
                        p > Ge && (p = Ge), Ge -= p, F.length -= p;
                        do
                            Ie[Ue++] = T[te++];
                        while (--p);
                        F.length === 0 && (F.mode = be);
                        break;
                    case Oe:
                        if (Ge === 0)
                            break e;
                        Ie[Ue++] = F.length, Ge--, F.mode = be;
                        break;
                    case Pe:
                        if (F.wrap) {
                            for (; H < 32;) {
                                if (De === 0)
                                    break e;
                                De--, v |= ae[ve++] << H, H += 8;
                            }
                            if (he -= Ge, L.total_out += he, F.total += he, F.wrap & 4 && he && (L.adler = F.check = F.flags ? r(F.check, Ie, he, Ue - he) : e(F.check, Ie, he, Ue - he)), he = Ge, F.wrap & 4 && (F.flags ? v : Y(v)) !== F.check) {
                                L.msg = "incorrect data check", F.mode = ge;
                                break;
                            }
                            v = 0, H = 0;
                        }
                        F.mode = Te;
                    case Te:
                        if (F.wrap && F.flags) {
                            for (; H < 32;) {
                                if (De === 0)
                                    break e;
                                De--, v += ae[ve++] << H, H += 8;
                            }
                            if (F.wrap & 4 && v !== (F.total & 4294967295)) {
                                L.msg = "incorrect length check", F.mode = ge;
                                break;
                            }
                            v = 0, H = 0;
                        }
                        F.mode = se;
                    case se:
                        We = d;
                        break e;
                    case ge:
                        We = _;
                        break e;
                    case Ee: return k;
                    case Ae:
                    default: return m;
                }
            return L.next_out = Ue, L.avail_out = Ge, L.next_in = ve, L.avail_in = De, F.hold = v, F.bits = H, (F.wsize || he !== L.avail_out && F.mode < ge && (F.mode < Pe || de !== l)) && ee(L, L.output, L.next_out, he - L.avail_out), we -= L.avail_in, he -= L.avail_out, L.total_in += we, L.total_out += he, F.total += he, F.wrap & 4 && he && (L.adler = F.check = F.flags ? r(F.check, Ie, he, L.next_out - he) : e(F.check, Ie, he, L.next_out - he)), L.data_type = F.bits + (F.last ? 64 : 0) + (F.mode === C ? 128 : 0) + (F.mode === oe || F.mode === J ? 256 : 0), (we === 0 && he === 0 || de === l) && We === u && (We = A), We;
        }, z = L => {
            if (pe(L))
                return m;
            let de = L.state;
            return de.window && (de.window = null), L.state = null, u;
        }, G = (L, de) => {
            if (pe(L))
                return m;
            const F = L.state;
            return (F.wrap & 2) === 0 ? m : (F.head = de, de.done = !1, u);
        }, X = (L, de) => { const F = de.length; let ae, Ie, ve; return pe(L) || (ae = L.state, ae.wrap !== 0 && ae.mode !== O) ? m : ae.mode === O && (Ie = 1, Ie = e(Ie, de, F, 0), Ie !== ae.check) ? _ : (ve = ee(L, de, F, F), ve ? (ae.mode = Ee, k) : (ae.havedict = 1, u)); };
        return ft.inflateReset = t, ft.inflateReset2 = y, ft.inflateResetKeep = ce, ft.inflateInit = R, ft.inflateInit2 = b, ft.inflate = w, ft.inflateEnd = z, ft.inflateGetHeader = G, ft.inflateSetDictionary = X, ft.inflateInfo = "pako inflate (from Nodeca project)", ft;
    }
    var ei, Xi;
    function As() {
        if (Xi)
            return ei;
        Xi = 1;
        function e() { this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = !1; }
        return ei = e, ei;
    }
    var qi;
    function xs() {
        if (qi)
            return $t;
        qi = 1;
        const e = _s(), r = ji(), s = Ni(), o = Zn(), n = Vi(), i = As(), a = Object.prototype.toString, { Z_NO_FLUSH: l, Z_FINISH: h, Z_OK: c, Z_STREAM_END: u, Z_NEED_DICT: d, Z_STREAM_ERROR: f, Z_DATA_ERROR: m, Z_MEM_ERROR: _ } = Gt();
        function k(N) {
            this.options = r.assign({ chunkSize: 1024 * 64, windowBits: 15, to: "" }, N || {});
            const x = this.options;
            x.raw && x.windowBits >= 0 && x.windowBits < 16 && (x.windowBits = -x.windowBits, x.windowBits === 0 && (x.windowBits = -15)), x.windowBits >= 0 && x.windowBits < 16 && !(N && N.windowBits) && (x.windowBits += 32), x.windowBits > 15 && x.windowBits < 48 && (x.windowBits & 15) === 0 && (x.windowBits |= 15), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new n, this.strm.avail_out = 0;
            let E = e.inflateInit2(this.strm, x.windowBits);
            if (E !== c)
                throw new Error(o[E]);
            if (this.header = new i, e.inflateGetHeader(this.strm, this.header), x.dictionary && (typeof x.dictionary == "string" ? x.dictionary = s.string2buf(x.dictionary) : a.call(x.dictionary) === "[object ArrayBuffer]" && (x.dictionary = new Uint8Array(x.dictionary)), x.raw && (E = e.inflateSetDictionary(this.strm, x.dictionary), E !== c)))
                throw new Error(o[E]);
        }
        k.prototype.push = function (N, x) {
            const E = this.strm, M = this.options.chunkSize, S = this.options.dictionary;
            let I, U, Z;
            if (this.ended)
                return !1;
            for (x === ~~x ? U = x : U = x === !0 ? h : l, a.call(N) === "[object ArrayBuffer]" ? E.input = new Uint8Array(N) : E.input = N, E.next_in = 0, E.avail_in = E.input.length;;) {
                for (E.avail_out === 0 && (E.output = new Uint8Array(M), E.next_out = 0, E.avail_out = M), I = e.inflate(E, U), I === d && S && (I = e.inflateSetDictionary(E, S), I === c ? I = e.inflate(E, U) : I === m && (I = d)); E.avail_in > 0 && I === u && E.state.wrap > 0 && N[E.next_in] !== 0;)
                    e.inflateReset(E), I = e.inflate(E, U);
                switch (I) {
                    case f:
                    case m:
                    case d:
                    case _: return this.onEnd(I), this.ended = !0, !1;
                }
                if (Z = E.avail_out, E.next_out && (E.avail_out === 0 || I === u))
                    if (this.options.to === "string") {
                        let W = s.utf8border(E.output, E.next_out), g = E.next_out - W, O = s.buf2string(E.output, W);
                        E.next_out = g, E.avail_out = M - g, g && E.output.set(E.output.subarray(W, W + g), 0), this.onData(O);
                    }
                    else
                        this.onData(E.output.length === E.next_out ? E.output : E.output.subarray(0, E.next_out));
                if (!(I === c && Z === 0)) {
                    if (I === u)
                        return I = e.inflateEnd(this.strm), this.onEnd(I), this.ended = !0, !0;
                    if (E.avail_in === 0)
                        break;
                }
            }
            return !0;
        }, k.prototype.onData = function (N) { this.chunks.push(N); }, k.prototype.onEnd = function (N) { N === c && (this.options.to === "string" ? this.result = this.chunks.join("") : this.result = r.flattenChunks(this.chunks)), this.chunks = [], this.err = N, this.msg = this.strm.msg; };
        function A(N, x) {
            const E = new k(x);
            if (E.push(N), E.err)
                throw E.msg || o[E.err];
            return E.result;
        }
        function B(N, x) { return x = x || {}, x.raw = !0, A(N, x); }
        return $t.Inflate = k, $t.inflate = A, $t.inflateRaw = B, $t.ungzip = A, $t.constants = Gt(), $t;
    }
    var Zi;
    function Yi() {
        if (Zi)
            return yt;
        Zi = 1;
        const { Deflate: e, deflate: r, deflateRaw: s, gzip: o } = Is(), { Inflate: n, inflate: i, inflateRaw: a, ungzip: l } = xs(), h = Gt();
        return yt.Deflate = e, yt.deflate = r, yt.deflateRaw = s, yt.gzip = o, yt.Inflate = n, yt.inflate = i, yt.inflateRaw = a, yt.ungzip = l, yt.constants = h, yt;
    }
    var xn = {}, Ki;
    function Es() {
        if (Ki)
            return xn;
        Ki = 1, Object.defineProperty(xn, "__esModule", { value: !0 }), xn.decodeJpeg = x;
        const e = new Int32Array([0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63]), r = 4017, s = 799, o = 3406, n = 2276, i = 1567, a = 3784, l = 5793, h = 2896, c = 100, u = 64 * 1024 * 1024;
        let d = 0;
        function f(E) {
            const M = d + E;
            if (M > u) {
                const S = Math.ceil((M - u) / 1024 / 1024);
                throw new Error(`Max memory limit exceeded by at least ${S}MB`);
            }
            d = M;
        }
        function m(E, M) {
            let S = 16;
            for (; S > 0 && !E[S - 1];)
                S--;
            const I = [{ children: [], index: 0 }];
            let U = 0, Z = I[0];
            for (let W = 0; W < S; W++) {
                for (let g = 0; g < E[W]; g++) {
                    for (Z = I.pop(), Z.children[Z.index] = M[U]; Z.index > 0;) {
                        if (I.length === 0)
                            throw new Error("Could not recreate Huffman Table");
                        Z = I.pop();
                    }
                    for (Z.index++, I.push(Z); I.length <= W;) {
                        const O = { children: [], index: 0 };
                        I.push(O), Z.children[Z.index] = O.children, Z = O;
                    }
                    U++;
                }
                if (W + 1 < S) {
                    const g = { children: [], index: 0 };
                    I.push(g), Z.children[Z.index] = g.children, Z = g;
                }
            }
            return I[0].children;
        }
        function _(E, M, S, I, U, Z, W, g, O) {
            const C = S.mcusPerLine, V = S.progressive, q = M;
            let J = 0, fe = 0;
            function Q() {
                if (fe > 0)
                    return fe--, J >> fe & 1;
                if (J = E[M++], J == 255) {
                    const pe = E[M++];
                    if (pe)
                        throw new Error(`unexpected marker: ${(J << 8 | pe).toString(16)}`);
                }
                return fe = 7, J >>> 7;
            }
            function re(pe) {
                let ce = pe;
                for (;;) {
                    if (ce = ce[Q()], typeof ce == "number")
                        return ce;
                    if (ce === void 0)
                        throw new Error("invalid huffman sequence");
                }
            }
            function me(pe) {
                let ce = 0;
                for (; pe > 0;)
                    ce = ce << 1 | Q(), pe--;
                return ce;
            }
            function oe(pe) { let ce = me(pe); return ce >= 1 << pe - 1 ? ce : ce + (-1 << pe) + 1; }
            function be(pe, ce) {
                const t = re(pe.huffmanTableDC), y = t === 0 ? 0 : oe(t);
                ce[0] = pe.pred += y;
                let b = 1;
                for (; b < 64;) {
                    const R = re(pe.huffmanTableAC), j = R & 15, K = R >> 4;
                    if (j === 0) {
                        if (K < 15)
                            break;
                        b += 16;
                        continue;
                    }
                    b += K;
                    const le = e[b];
                    ce[le] = oe(j), b++;
                }
            }
            function ye(pe, ce) { const t = re(pe.huffmanTableDC), y = t === 0 ? 0 : oe(t) << O; ce[0] = pe.pred += y; }
            function xe(pe, ce) { ce[0] |= Q() << O; }
            let _e = 0;
            function Fe(pe, ce) {
                if (_e > 0) {
                    _e--;
                    return;
                }
                let t = Z, y = W;
                for (; t <= y;) {
                    const b = re(pe.huffmanTableAC), R = b & 15, j = b >> 4;
                    if (R === 0) {
                        if (j < 15) {
                            _e = me(j) + (1 << j) - 1;
                            break;
                        }
                        t += 16;
                        continue;
                    }
                    t += j;
                    const K = e[t];
                    ce[K] = oe(R) * (1 << O), t++;
                }
            }
            let Oe = 0, Pe = 0;
            function Te(pe, ce) {
                let t = Z, y = W, b = 0;
                for (; t <= y;) {
                    const R = e[t], j = ce[R] < 0 ? -1 : 1;
                    switch (Oe) {
                        case 0:
                            const K = re(pe.huffmanTableAC), le = K & 15;
                            if (b = K >> 4, le === 0)
                                b < 15 ? (_e = me(b) + (1 << b), Oe = 4) : (b = 16, Oe = 1);
                            else {
                                if (le !== 1)
                                    throw new Error("invalid ACn encoding");
                                Pe = oe(le), Oe = b ? 2 : 3;
                            }
                            continue;
                        case 1:
                        case 2:
                            ce[R] ? ce[R] += (Q() << O) * j : (b--, b === 0 && (Oe = Oe == 2 ? 3 : 0));
                            break;
                        case 3:
                            ce[R] ? ce[R] += (Q() << O) * j : (ce[R] = Pe << O, Oe = 0);
                            break;
                        case 4:
                            ce[R] && (ce[R] += (Q() << O) * j);
                            break;
                    }
                    t++;
                }
                Oe === 4 && (_e--, _e === 0 && (Oe = 0));
            }
            function se(pe, ce, t, y, b) { const R = t / C | 0, j = t % C, K = R * pe.v + y, le = j * pe.h + b; pe.blocks[K] !== void 0 && ce(pe, pe.blocks[K][le]); }
            function ge(pe, ce, t) { const y = t / pe.blocksPerLine | 0, b = t % pe.blocksPerLine; pe.blocks[y] !== void 0 && ce(pe, pe.blocks[y][b]); }
            const Ee = I.length;
            let Ae, Ce;
            V ? Z === 0 ? Ce = g === 0 ? ye : xe : Ce = g === 0 ? Fe : Te : Ce = be;
            let Me = 0, P;
            Ee == 1 ? P = I[0].blocksPerLine * I[0].blocksPerColumn : P = C * S.mcusPerColumn, U || (U = P);
            let $, Y, ue;
            for (; Me < P;) {
                for (let pe = 0; pe < Ee; pe++)
                    I[pe].pred = 0;
                if (_e = 0, Ee == 1) {
                    Ae = I[0];
                    for (let pe = 0; pe < U; pe++)
                        ge(Ae, Ce, Me), Me++;
                }
                else
                    for (let pe = 0; pe < U; pe++) {
                        for (let ce = 0; ce < Ee; ce++) {
                            Ae = I[ce], $ = Ae.h, Y = Ae.v;
                            for (let t = 0; t < Y; t++)
                                for (let y = 0; y < $; y++)
                                    se(Ae, Ce, Me, t, y);
                        }
                        if (Me++, Me === P)
                            break;
                    }
                if (Me === P)
                    do {
                        if (E[M] === 255 && E[M + 1] !== 0)
                            break;
                        M += 1;
                    } while (M < E.length - 2);
                if (fe = 0, ue = E[M] << 8 | E[M + 1], ue < 65280)
                    throw new Error("marker was not found");
                if (ue >= 65488 && ue <= 65495)
                    M += 2;
                else
                    break;
            }
            return M - q;
        }
        function k(E) {
            const M = [], S = E.blocksPerLine, I = E.blocksPerColumn, U = S << 3, Z = new Int32Array(64), W = new Uint8Array(64);
            function g(O, C, V) {
                const q = E.quantizationTable, J = V;
                for (let fe = 0; fe < 64; fe++)
                    J[fe] = O[fe] * q[fe];
                for (let fe = 0; fe < 8; ++fe) {
                    const Q = 8 * fe;
                    if (J[1 + Q] == 0 && J[2 + Q] == 0 && J[3 + Q] == 0 && J[4 + Q] == 0 && J[5 + Q] == 0 && J[6 + Q] == 0 && J[7 + Q] == 0) {
                        const Pe = l * J[0 + Q] + 512 >> 10;
                        J[0 + Q] = Pe, J[1 + Q] = Pe, J[2 + Q] = Pe, J[3 + Q] = Pe, J[4 + Q] = Pe, J[5 + Q] = Pe, J[6 + Q] = Pe, J[7 + Q] = Pe;
                        continue;
                    }
                    let re = l * J[0 + Q] + 128 >> 8, me = l * J[4 + Q] + 128 >> 8, oe = J[2 + Q], be = J[6 + Q], ye = h * (J[1 + Q] - J[7 + Q]) + 128 >> 8, xe = h * (J[1 + Q] + J[7 + Q]) + 128 >> 8, _e = J[3 + Q] << 4, Fe = J[5 + Q] << 4, Oe = re - me + 1 >> 1;
                    re = re + me + 1 >> 1, me = Oe, Oe = oe * a + be * i + 128 >> 8, oe = oe * i - be * a + 128 >> 8, be = Oe, Oe = ye - Fe + 1 >> 1, ye = ye + Fe + 1 >> 1, Fe = Oe, Oe = xe + _e + 1 >> 1, _e = xe - _e + 1 >> 1, xe = Oe, Oe = re - be + 1 >> 1, re = re + be + 1 >> 1, be = Oe, Oe = me - oe + 1 >> 1, me = me + oe + 1 >> 1, oe = Oe, Oe = ye * n + xe * o + 2048 >> 12, ye = ye * o - xe * n + 2048 >> 12, xe = Oe, Oe = _e * s + Fe * r + 2048 >> 12, _e = _e * r - Fe * s + 2048 >> 12, Fe = Oe, J[0 + Q] = re + xe, J[7 + Q] = re - xe, J[1 + Q] = me + Fe, J[6 + Q] = me - Fe, J[2 + Q] = oe + _e, J[5 + Q] = oe - _e, J[3 + Q] = be + ye, J[4 + Q] = be - ye;
                }
                for (let fe = 0; fe < 8; ++fe) {
                    const Q = fe;
                    if (J[8 + Q] == 0 && J[16 + Q] == 0 && J[24 + Q] == 0 && J[32 + Q] == 0 && J[40 + Q] == 0 && J[48 + Q] == 0 && J[56 + Q] == 0) {
                        const Pe = l * V[fe + 0] + 8192 >> 14;
                        J[0 + Q] = Pe, J[8 + Q] = Pe, J[16 + Q] = Pe, J[24 + Q] = Pe, J[32 + Q] = Pe, J[40 + Q] = Pe, J[48 + Q] = Pe, J[56 + Q] = Pe;
                        continue;
                    }
                    let re = l * J[0 + Q] + 2048 >> 12, me = l * J[32 + Q] + 2048 >> 12, oe = J[16 + Q], be = J[48 + Q], ye = h * (J[8 + Q] - J[56 + Q]) + 2048 >> 12, xe = h * (J[8 + Q] + J[56 + Q]) + 2048 >> 12, _e = J[24 + Q], Fe = J[40 + Q], Oe = re - me + 1 >> 1;
                    re = re + me + 1 >> 1, me = Oe, Oe = oe * a + be * i + 2048 >> 12, oe = oe * i - be * a + 2048 >> 12, be = Oe, Oe = ye - Fe + 1 >> 1, ye = ye + Fe + 1 >> 1, Fe = Oe, Oe = xe + _e + 1 >> 1, _e = xe - _e + 1 >> 1, xe = Oe, Oe = re - be + 1 >> 1, re = re + be + 1 >> 1, be = Oe, Oe = me - oe + 1 >> 1, me = me + oe + 1 >> 1, oe = Oe, Oe = ye * n + xe * o + 2048 >> 12, ye = ye * o - xe * n + 2048 >> 12, xe = Oe, Oe = _e * s + Fe * r + 2048 >> 12, _e = _e * r - Fe * s + 2048 >> 12, Fe = Oe, J[0 + Q] = re + xe, J[56 + Q] = re - xe, J[8 + Q] = me + Fe, J[48 + Q] = me - Fe, J[16 + Q] = oe + _e, J[40 + Q] = oe - _e, J[24 + Q] = be + ye, J[32 + Q] = be - ye;
                }
                for (let fe = 0; fe < 64; ++fe) {
                    const Q = 128 + (J[fe] + 8 >> 4);
                    C[fe] = Q < 0 ? 0 : Q > 255 ? 255 : Q;
                }
            }
            f(U * I * 8);
            for (let O = 0; O < I; O++) {
                const C = O << 3;
                for (let V = 0; V < 8; V++)
                    M.push(new Uint8Array(U));
                for (let V = 0; V < S; V++) {
                    g(E.blocks[O][V], W, Z);
                    let q = 0;
                    const J = V << 3;
                    for (let fe = 0; fe < 8; fe++) {
                        const Q = M[C + fe];
                        for (let re = 0; re < 8; re++)
                            Q[J + re] = W[q++];
                    }
                }
            }
            return M;
        }
        function A(E) { return E < 0 ? 0 : E > 255 ? 255 : E; }
        function B(E) {
            const M = { width: 0, height: 0, adobe: void 0, components: [], exifBuffer: void 0, jfif: void 0 }, S = c * 1e3 * 1e3;
            let I = 0;
            function U() { const oe = E[I] << 8 | E[I + 1]; return I += 2, oe; }
            function Z() { const oe = U(), be = E.subarray(I, I + oe - 2); return I += be.length, be; }
            function W(oe) {
                let be = 0, ye = 0;
                for (let Fe in oe.components)
                    if (oe.components.hasOwnProperty(Fe)) {
                        const Oe = oe.components[Fe];
                        be < Oe.h && (be = Oe.h), ye < Oe.v && (ye = Oe.v);
                    }
                const xe = Math.ceil(oe.samplesPerLine / 8 / be), _e = Math.ceil(oe.scanLines / 8 / ye);
                for (let Fe in oe.components)
                    if (oe.components.hasOwnProperty(Fe)) {
                        const Oe = oe.components[Fe], Pe = Math.ceil(Math.ceil(oe.samplesPerLine / 8) * Oe.h / be), Te = Math.ceil(Math.ceil(oe.scanLines / 8) * Oe.v / ye), se = xe * Oe.h, ge = _e * Oe.v, Ee = ge * se, Ae = [];
                        f(Ee * 256);
                        for (let Ce = 0; Ce < ge; Ce++) {
                            const Me = [];
                            for (let P = 0; P < se; P++)
                                Me.push(new Int32Array(64));
                            Ae.push(Me);
                        }
                        Oe.blocksPerLine = Pe, Oe.blocksPerColumn = Te, Oe.blocks = Ae;
                    }
                oe.maxH = be, oe.maxV = ye, oe.mcusPerLine = xe, oe.mcusPerColumn = _e;
            }
            let g = null, O = null, C, V = 0, q = [], J = [], fe = [], Q = [], re = U(), me = -1;
            if (re != 65496)
                throw new Error("SOI not found");
            for (re = U(); re != 65497;) {
                switch (re) {
                    case 65280: break;
                    case 65504:
                    case 65505:
                    case 65506:
                    case 65507:
                    case 65508:
                    case 65509:
                    case 65510:
                    case 65511:
                    case 65512:
                    case 65513:
                    case 65514:
                    case 65515:
                    case 65516:
                    case 65517:
                    case 65518:
                    case 65519:
                    case 65534: {
                        const oe = Z();
                        re === 65504 && oe[0] === 74 && oe[1] === 70 && oe[2] === 73 && oe[3] === 70 && oe[4] === 0 && (g = { version: { major: oe[5], minor: oe[6] }, densityUnits: oe[7], xDensity: oe[8] << 8 | oe[9], yDensity: oe[10] << 8 | oe[11], thumbWidth: oe[12], thumbHeight: oe[13], thumbData: oe.subarray(14, 14 + 3 * oe[12] * oe[13]) }), re === 65505 && oe[0] === 69 && oe[1] === 120 && oe[2] === 105 && oe[3] === 102 && oe[4] === 0 && (M.exifBuffer = oe.subarray(5, oe.length)), re === 65518 && oe[0] === 65 && oe[1] === 100 && oe[2] === 111 && oe[3] === 98 && oe[4] === 101 && oe[5] === 0 && (O = { version: oe[6], flags0: oe[7] << 8 | oe[8], flags1: oe[9] << 8 | oe[10], transformCode: oe[11] });
                        break;
                    }
                    case 65499: {
                        const be = U() + I - 2;
                        for (; I < be;) {
                            const ye = E[I++];
                            f(256);
                            const xe = new Int32Array(64);
                            if (ye >> 4 === 0)
                                for (let _e = 0; _e < 64; _e++) {
                                    const Fe = e[_e];
                                    xe[Fe] = E[I++];
                                }
                            else if (ye >> 4 === 1)
                                for (let _e = 0; _e < 64; _e++) {
                                    const Fe = e[_e];
                                    xe[Fe] = U();
                                }
                            else
                                throw new Error("DQT: invalid table spec");
                            q[ye & 15] = xe;
                        }
                        break;
                    }
                    case 65472:
                    case 65473:
                    case 65474: {
                        U(), C = { extended: re === 65473, progressive: re === 65474, precision: E[I++], scanLines: U(), samplesPerLine: U(), components: {}, componentsOrder: [], maxH: 0, maxV: 0, mcusPerLine: 0, mcusPerColumn: 0 };
                        const oe = C.scanLines * C.samplesPerLine;
                        if (oe > S) {
                            const ye = Math.ceil((oe - S) / 1e6);
                            throw new Error(`maxResolutionInMP limit exceeded by ${ye}MP`);
                        }
                        const be = E[I++];
                        for (let ye = 0; ye < be; ye++) {
                            const xe = E[I], _e = E[I + 1] >> 4, Fe = E[I + 1] & 15, Oe = E[I + 2];
                            C.componentsOrder.push(xe), C.components[xe] = { h: _e, v: Fe, quantizationIdx: Oe, blocksPerColumn: 0, blocksPerLine: 0, blocks: [], pred: 0 }, I += 3;
                        }
                        W(C), J.push(C);
                        break;
                    }
                    case 65476: {
                        const oe = U();
                        for (let be = 2; be < oe;) {
                            const ye = E[I++], xe = new Uint8Array(16);
                            let _e = 0;
                            for (let Te = 0; Te < 16; Te++, I++)
                                _e += xe[Te] = E[I];
                            f(16 + _e);
                            const Fe = new Uint8Array(_e);
                            for (let Te = 0; Te < _e; Te++, I++)
                                Fe[Te] = E[I];
                            be += 17 + _e;
                            const Oe = ye & 15, Pe = ye >> 4 === 0 ? Q : fe;
                            Pe[Oe] = m(xe, Fe);
                        }
                        break;
                    }
                    case 65501:
                        U(), V = U();
                        break;
                    case 65500:
                        U(), U();
                        break;
                    case 65498: {
                        U();
                        const oe = E[I++], be = [];
                        for (let Oe = 0; Oe < oe; Oe++) {
                            const Pe = C.components[E[I++]], Te = E[I++];
                            Pe.huffmanTableDC = Q[Te >> 4], Pe.huffmanTableAC = fe[Te & 15], be.push(Pe);
                        }
                        const ye = E[I++], xe = E[I++], _e = E[I++], Fe = _(E, I, C, be, V, ye, xe, _e >> 4, _e & 15);
                        I += Fe;
                        break;
                    }
                    case 65535:
                        E[I] !== 255 && I--;
                        break;
                    default: {
                        if (E[I - 3] == 255 && E[I - 2] >= 192 && E[I - 2] <= 254) {
                            I -= 3;
                            break;
                        }
                        else if (re === 224 || re == 225) {
                            if (me !== -1)
                                throw new Error(`first unknown JPEG marker at offset ${me.toString(16)}, second unknown JPEG marker ${re.toString(16)} at offset ${(I - 1).toString(16)}`);
                            me = I - 1;
                            const oe = U();
                            if (E[I + oe - 2] === 255) {
                                I += oe - 2;
                                break;
                            }
                        }
                        throw new Error("unknown JPEG marker " + re.toString(16));
                    }
                }
                re = U();
            }
            if (J.length != 1)
                throw new Error("only single frame JPEGs supported");
            for (let oe = 0; oe < J.length; oe++) {
                const be = J[oe].components;
                for (let ye in be)
                    be[ye].quantizationTable = q[be[ye].quantizationIdx], delete be[ye].quantizationIdx;
            }
            M.width = C.samplesPerLine, M.height = C.scanLines, M.jfif = g, M.adobe = O, M.components = [];
            for (let oe = 0; oe < C.componentsOrder.length; oe++) {
                const be = C.components[C.componentsOrder[oe]];
                M.components.push({ lines: k(be), scaleX: be.h / C.maxH, scaleY: be.v / C.maxV });
            }
            return M;
        }
        function N(E) {
            let M = 0, S = !1;
            const I = E.width, U = E.height, Z = I * U * E.components.length;
            f(Z);
            const W = new Uint8Array(Z);
            switch (E.components.length) {
                case 1: {
                    const g = E.components[0];
                    for (let O = 0; O < U; O++) {
                        const C = g.lines[0 | O * g.scaleY];
                        for (let V = 0; V < I; V++) {
                            const q = C[0 | V * g.scaleX];
                            W[M++] = q;
                        }
                    }
                    break;
                }
                case 2: {
                    const g = E.components[0], O = E.components[1];
                    for (let C = 0; C < U; C++) {
                        const V = g.lines[0 | C * g.scaleY], q = O.lines[0 | C * O.scaleY];
                        for (let J = 0; J < I; J++) {
                            const fe = V[0 | J * g.scaleX];
                            W[M++] = fe;
                            const Q = q[0 | J * O.scaleX];
                            W[M++] = Q;
                        }
                    }
                    break;
                }
                case 3: {
                    S = !0, E.adobe && E.adobe.transformCode && (S = !0);
                    const g = E.components[0], O = E.components[1], C = E.components[2];
                    for (let V = 0; V < U; V++) {
                        const q = g.lines[0 | V * g.scaleY], J = O.lines[0 | V * O.scaleY], fe = C.lines[0 | V * C.scaleY];
                        for (let Q = 0; Q < I; Q++) {
                            let re, me, oe, be, ye, xe;
                            S ? (re = q[0 | Q * g.scaleX], me = J[0 | Q * O.scaleX], oe = fe[0 | Q * C.scaleX], be = A(re + 1.402 * (oe - 128)), ye = A(re - .3441363 * (me - 128) - .71413636 * (oe - 128)), xe = A(re + 1.772 * (me - 128))) : (be = q[0 | Q * g.scaleX], ye = J[0 | Q * O.scaleX], xe = fe[0 | Q * C.scaleX]), W[M++] = be, W[M++] = ye, W[M++] = xe;
                        }
                    }
                    break;
                }
                case 4: {
                    if (!E.adobe)
                        throw new Error("Unsupported color mode (4 components)");
                    S = !1, E.adobe && E.adobe.transformCode && (S = !0);
                    const g = E.components[0], O = E.components[1], C = E.components[2], V = E.components[3];
                    for (let q = 0; q < U; q++) {
                        const J = g.lines[0 | q * g.scaleY], fe = O.lines[0 | q * O.scaleY], Q = C.lines[0 | q * C.scaleY], re = V.lines[0 | q * V.scaleY];
                        for (let me = 0; me < I; me++) {
                            let oe, be, ye, xe, _e, Fe, Oe;
                            S ? (oe = J[0 | me * g.scaleX], be = fe[0 | me * O.scaleX], ye = Q[0 | me * C.scaleX], xe = re[0 | me * V.scaleX], _e = 255 - A(oe + 1.402 * (ye - 128)), Fe = 255 - A(oe - .3441363 * (be - 128) - .71413636 * (ye - 128)), Oe = 255 - A(oe + 1.772 * (be - 128))) : (_e = J[0 | me * g.scaleX], Fe = fe[0 | me * O.scaleX], Oe = Q[0 | me * C.scaleX], xe = re[0 | me * V.scaleX]), W[M++] = 255 - _e, W[M++] = 255 - Fe, W[M++] = 255 - Oe, W[M++] = 255 - xe;
                        }
                    }
                    break;
                }
                default: throw new Error("Unsupported color mode");
            }
            return W;
        }
        function x(E, M) {
            if (d = 0, E.length === 0)
                throw new Error("Empty jpeg buffer");
            const S = B(E);
            f(S.width * S.height * 4);
            const I = N(S), U = M(S.width, S.height), Z = U.width, W = U.height, g = U.data;
            let O = 0, C = 0;
            switch (S.components.length) {
                case 1:
                    for (let V = 0; V < W; V++)
                        for (let q = 0; q < Z; q++) {
                            const J = I[O++];
                            g[C++] = J, g[C++] = J, g[C++] = J, g[C++] = 255;
                        }
                    break;
                case 2:
                    for (let V = 0; V < W; V++)
                        for (let q = 0; q < Z; q++) {
                            const J = I[O++], fe = I[O++];
                            g[C++] = J, g[C++] = J, g[C++] = J, g[C++] = fe;
                        }
                    break;
                case 3:
                    for (let V = 0; V < W; V++)
                        for (let q = 0; q < Z; q++) {
                            const J = I[O++], fe = I[O++], Q = I[O++];
                            g[C++] = J, g[C++] = fe, g[C++] = Q, g[C++] = 255;
                        }
                    break;
                case 4:
                    for (let V = 0; V < W; V++)
                        for (let q = 0; q < Z; q++) {
                            const J = I[O++], fe = I[O++], Q = I[O++], re = I[O++], me = 255 - A(J * (1 - re / 255) + re), oe = 255 - A(fe * (1 - re / 255) + re), be = 255 - A(Q * (1 - re / 255) + re);
                            g[C++] = me, g[C++] = oe, g[C++] = be, g[C++] = 255;
                        }
                    break;
                default: throw new Error("Unsupported color mode");
            }
            return U;
        }
        return xn;
    }
    var Ji;
    function Ht() {
        return Ji || (Ji = 1, (function (e) {
            Object.defineProperty(e, "__esModule", { value: !0 }), e.createImageData = e.createCanvas = e.MaskParams = e.LayerMaskFlags = e.ColorSpace = e.largeAdditionalInfoKeys = e.layerColors = e.toBlendMode = e.fromBlendMode = e.RAW_IMAGE_DATA = e.MOCK_HANDLERS = void 0, e.revMap = o, e.createEnum = n, e.offsetForChannel = h, e.clamp = c, e.hasAlpha = u, e.resetImageData = d, e.imageDataToCanvas = f, e.decodeBitmap = m, e.writeDataRaw = _, e.writeDataRLE = k, e.writeDataZipWithoutPrediction = A, e.createCanvasFromData = B, e.initializeCanvas = M;
            const r = Yi(), s = Es();
            e.MOCK_HANDLERS = !1, e.RAW_IMAGE_DATA = !1, e.fromBlendMode = {}, e.toBlendMode = { pass: "pass through", norm: "normal", diss: "dissolve", dark: "darken", "mul ": "multiply", idiv: "color burn", lbrn: "linear burn", dkCl: "darker color", lite: "lighten", scrn: "screen", "div ": "color dodge", lddg: "linear dodge", lgCl: "lighter color", over: "overlay", sLit: "soft light", hLit: "hard light", vLit: "vivid light", lLit: "linear light", pLit: "pin light", hMix: "hard mix", diff: "difference", smud: "exclusion", fsub: "subtract", fdiv: "divide", "hue ": "hue", "sat ": "saturation", colr: "color", "lum ": "luminosity" }, Object.keys(e.toBlendMode).forEach(S => e.fromBlendMode[e.toBlendMode[S]] = S), e.layerColors = ["none", "red", "orange", "yellow", "green", "blue", "violet", "gray"], e.largeAdditionalInfoKeys = ["LMsk", "Lr16", "Lr32", "Layr", "Mt16", "Mt32", "Mtrn", "Alph", "FMsk", "lnk2", "FEid", "FXid", "PxSD", "cinf"];
            function o(S) { const I = {}; return Object.keys(S).forEach(U => I[S[U]] = U), I; }
            function n(S, I, U) {
                const Z = o(U);
                return { decode: O => {
                        const C = O.split(".")[1];
                        if (C && !Z[C]) {
                            if (Object.prototype.hasOwnProperty.call(U, C))
                                return C;
                            const V = C.replace(/([A-Z])/g, " $1").toLowerCase();
                            if (Object.prototype.hasOwnProperty.call(U, V))
                                return V;
                            throw new Error(`Unrecognized value for enum: '${O}'`);
                        }
                        return Z[C] || I;
                    }, encode: O => {
                        if (O && !U[O])
                            throw new Error(`Invalid value for enum: '${O}'`);
                        return `${S}.${O ? U[O] : U[I]}`;
                    } };
            }
            var i;
            (function (S) { S[S.RGB = 0] = "RGB", S[S.HSB = 1] = "HSB", S[S.CMYK = 2] = "CMYK", S[S.Lab = 7] = "Lab", S[S.Grayscale = 8] = "Grayscale"; })(i || (e.ColorSpace = i = {}));
            var a;
            (function (S) { S[S.PositionRelativeToLayer = 1] = "PositionRelativeToLayer", S[S.LayerMaskDisabled = 2] = "LayerMaskDisabled", S[S.InvertLayerMaskWhenBlending = 4] = "InvertLayerMaskWhenBlending", S[S.LayerMaskFromRenderingOtherData = 8] = "LayerMaskFromRenderingOtherData", S[S.MaskHasParametersAppliedToIt = 16] = "MaskHasParametersAppliedToIt"; })(a || (e.LayerMaskFlags = a = {}));
            var l;
            (function (S) { S[S.UserMaskDensity = 1] = "UserMaskDensity", S[S.UserMaskFeather = 2] = "UserMaskFeather", S[S.VectorMaskDensity = 4] = "VectorMaskDensity", S[S.VectorMaskFeather = 8] = "VectorMaskFeather"; })(l || (e.MaskParams = l = {}));
            function h(S, I) {
                switch (S) {
                    case 0: return 0;
                    case 1: return 1;
                    case 2: return 2;
                    case 3: return I ? 3 : S + 1;
                    case -1: return I ? 4 : 3;
                    default: return S + 1;
                }
            }
            function c(S, I, U) { return S < I ? I : S > U ? U : S; }
            function u(S) {
                const I = S.width * S.height * 4;
                for (let U = 3; U < I; U += 4)
                    if (S.data[U] !== 255)
                        return !0;
                return !1;
            }
            function d({ data: S }) {
                const I = S instanceof Float32Array ? 1 : S instanceof Uint16Array ? 65535 : 255;
                for (let U = 0, Z = S.length | 0; U < Z; U = U + 4 | 0)
                    S[U + 0] = 0, S[U + 1] = 0, S[U + 2] = 0, S[U + 3] = I;
            }
            function f(S) {
                const I = (0, e.createCanvas)(S.width, S.height);
                let U;
                if (S.data instanceof Uint8ClampedArray)
                    U = S;
                else {
                    U = (0, e.createImageData)(S.width, S.height);
                    const Z = S.data, W = U.data;
                    if (Z instanceof Float32Array)
                        for (let g = 0, O = Z.length; g < O; g += 4)
                            W[g + 0] = Math.round(Math.pow(Z[g + 0], 1 / 2.2) * 255), W[g + 1] = Math.round(Math.pow(Z[g + 1], 1 / 2.2) * 255), W[g + 2] = Math.round(Math.pow(Z[g + 2], 1 / 2.2) * 255), W[g + 3] = Math.round(Z[g + 3] * 255);
                    else {
                        const g = Z instanceof Uint16Array ? 8 : 0;
                        for (let O = 0, C = Z.length; O < C; O++)
                            W[O] = Z[O] >>> g;
                    }
                }
                return I.getContext("2d").putImageData(U, 0, 0), I;
            }
            function m(S, I, U, Z) {
                if (!(S instanceof Uint8Array || S instanceof Uint8ClampedArray))
                    throw new Error("Invalid bit depth");
                for (let W = 0, g = 0, O = 0; W < Z; W++)
                    for (let C = 0; C < U;) {
                        let V = S[O++];
                        for (let q = 0; q < 8 && C < U; q++, C++, g += 4) {
                            const J = V & 128 ? 0 : 255;
                            V = V << 1, I[g + 0] = J, I[g + 1] = J, I[g + 2] = J, I[g + 3] = 255;
                        }
                    }
            }
            function _(S, I, U, Z) {
                if (!U || !Z)
                    return;
                const W = new Uint8Array(U * Z);
                for (let g = 0; g < W.length; g++)
                    W[g] = S.data[g * 4 + I];
                return W;
            }
            function k(S, { data: I, width: U, height: Z }, W, g) {
                if (!U || !Z)
                    return;
                const O = 4 * U | 0;
                let C = 0, V = W.length * (g ? 4 : 2) * Z | 0;
                for (const q of W)
                    for (let J = 0, fe = q | 0; J < Z; J++) {
                        const Q = J * O | 0, re = Q + O | 0, me = re + q - 4 | 0, oe = me - 4 | 0, be = V;
                        for (fe = Q + q | 0; fe < re; fe = fe + 4 | 0)
                            if (fe < oe) {
                                let xe = I[fe];
                                fe = fe + 4 | 0;
                                let _e = I[fe];
                                fe = fe + 4 | 0;
                                let Fe = I[fe];
                                if (xe === _e && xe === Fe) {
                                    let Oe = 3;
                                    for (; Oe < 128 && fe < me && I[fe + 4 | 0] === xe;)
                                        Oe = Oe + 1 | 0, fe = fe + 4 | 0;
                                    S[V++] = 1 - Oe, S[V++] = xe;
                                }
                                else {
                                    const Oe = V;
                                    let Pe = !0, Te = 1;
                                    for (S[V++] = 0, S[V++] = xe; fe < me && Te < 128;)
                                        if (fe = fe + 4 | 0, xe = _e, _e = Fe, Fe = I[fe], xe === _e && xe === Fe) {
                                            fe = fe - 12 | 0, Pe = !1;
                                            break;
                                        }
                                        else
                                            Te++, S[V++] = xe;
                                    Pe && (Te < 127 ? (S[V++] = _e, S[V++] = Fe, Te += 2) : Te < 128 ? (S[V++] = _e, Te++, fe = fe - 4 | 0) : fe = fe - 8 | 0), S[Oe] = Te - 1;
                                }
                            }
                            else
                                fe === me ? (S[V++] = 0, S[V++] = I[fe]) : (S[V++] = 1, S[V++] = I[fe], fe = fe + 4 | 0, S[V++] = I[fe]);
                        const ye = V - be;
                        g && (S[C++] = ye >> 24 & 255, S[C++] = ye >> 16 & 255), S[C++] = ye >> 8 & 255, S[C++] = ye & 255;
                    }
                return S.slice(0, V);
            }
            function A({ data: S, width: I, height: U }, Z) {
                const W = I * U, g = new Uint8Array(W), O = [];
                let C = 0;
                for (const V of Z) {
                    for (let J = 0, fe = V; J < W; J++, fe += 4)
                        g[J] = S[fe];
                    const q = (0, r.deflate)(g);
                    O.push(q), C += q.byteLength;
                }
                if (O.length > 0) {
                    const V = new Uint8Array(C);
                    let q = 0;
                    for (const J of O)
                        V.set(J, q), q += J.byteLength;
                    return V;
                }
                else
                    return O[0];
            }
            function B(S) {
                const I = (0, e.createCanvas)(100, 100);
                try {
                    const U = I.getContext("2d"), Z = (0, s.decodeJpeg)(S, (W, g) => U.createImageData(W, g));
                    I.width = Z.width, I.height = Z.height, U.putImageData(Z, 0, 0);
                }
                catch (U) {
                    console.error("JPEG decompression error", U.message);
                }
                return I;
            }
            let N = () => { throw new Error("Canvas not initialized, use initializeCanvas method to set up createCanvas method"); };
            e.createCanvas = N;
            let x, E = (S, I) => (x || (x = (0, e.createCanvas)(1, 1)), x.getContext("2d").createImageData(S, I));
            e.createImageData = E, typeof document < "u" && (e.createCanvas = (S, I) => { const U = document.createElement("canvas"); return U.width = S, U.height = I, U; });
            function M(S, I) { e.createCanvas = S, e.createImageData = I || e.createImageData; }
        })(Hn)), Hn;
    }
    var ti = {}, an = {}, Qi;
    function ni() {
        if (Qi)
            return an;
        Qi = 1, an.byteLength = l, an.toByteArray = c, an.fromByteArray = f;
        for (var e = [], r = [], s = typeof Uint8Array < "u" ? Uint8Array : Array, o = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", n = 0, i = o.length; n < i; ++n)
            e[n] = o[n], r[o.charCodeAt(n)] = n;
        r[45] = 62, r[95] = 63;
        function a(m) {
            var _ = m.length;
            if (_ % 4 > 0)
                throw new Error("Invalid string. Length must be a multiple of 4");
            var k = m.indexOf("=");
            k === -1 && (k = _);
            var A = k === _ ? 0 : 4 - k % 4;
            return [k, A];
        }
        function l(m) { var _ = a(m), k = _[0], A = _[1]; return (k + A) * 3 / 4 - A; }
        function h(m, _, k) { return (_ + k) * 3 / 4 - k; }
        function c(m) {
            var _, k = a(m), A = k[0], B = k[1], N = new s(h(m, A, B)), x = 0, E = B > 0 ? A - 4 : A, M;
            for (M = 0; M < E; M += 4)
                _ = r[m.charCodeAt(M)] << 18 | r[m.charCodeAt(M + 1)] << 12 | r[m.charCodeAt(M + 2)] << 6 | r[m.charCodeAt(M + 3)], N[x++] = _ >> 16 & 255, N[x++] = _ >> 8 & 255, N[x++] = _ & 255;
            return B === 2 && (_ = r[m.charCodeAt(M)] << 2 | r[m.charCodeAt(M + 1)] >> 4, N[x++] = _ & 255), B === 1 && (_ = r[m.charCodeAt(M)] << 10 | r[m.charCodeAt(M + 1)] << 4 | r[m.charCodeAt(M + 2)] >> 2, N[x++] = _ >> 8 & 255, N[x++] = _ & 255), N;
        }
        function u(m) { return e[m >> 18 & 63] + e[m >> 12 & 63] + e[m >> 6 & 63] + e[m & 63]; }
        function d(m, _, k) {
            for (var A, B = [], N = _; N < k; N += 3)
                A = (m[N] << 16 & 16711680) + (m[N + 1] << 8 & 65280) + (m[N + 2] & 255), B.push(u(A));
            return B.join("");
        }
        function f(m) {
            for (var _, k = m.length, A = k % 3, B = [], N = 16383, x = 0, E = k - A; x < E; x += N)
                B.push(d(m, x, x + N > E ? E : x + N));
            return A === 1 ? (_ = m[k - 1], B.push(e[_ >> 2] + e[_ << 4 & 63] + "==")) : A === 2 && (_ = (m[k - 2] << 8) + m[k - 1], B.push(e[_ >> 10] + e[_ >> 4 & 63] + e[_ << 2 & 63] + "=")), B.join("");
        }
        return an;
    }
    var ln = {}, cn = {}, ii = {}, Wt = {}, er;
    function Os() {
        if (er)
            return Wt;
        er = 1, Object.defineProperty(Wt, "__esModule", { value: !0 }), Wt.stringLengthInBytes = s, Wt.encodeStringTo = n, Wt.encodeString = i, Wt.decodeString = a;
        function e(l) { return (l & 4294967168) === 0 ? 1 : (l & 4294965248) === 0 ? 2 : (l & 4294901760) === 0 ? 3 : 4; }
        function r(l, h) {
            const c = l.charCodeAt(h);
            if (c >= 55296 && c <= 56319 && h + 1 < l.length) {
                const u = l.charCodeAt(h + 1);
                if (u >= 56320 && u <= 57343)
                    return { code: ((c & 1023) << 10) + (u & 1023) + 65536, size: 2 };
            }
            return c >= 55296 && c <= 57343 ? { code: 65533, size: 1 } : { code: c, size: 1 };
        }
        function s(l) {
            let h = 0;
            for (let c = 0; c < l.length;) {
                const { code: u, size: d } = r(l, c);
                h += e(u), c += d;
            }
            return h;
        }
        function o(l, h, c) {
            const u = e(c);
            switch (u) {
                case 1:
                    l[h] = c;
                    break;
                case 2:
                    l[h] = c >> 6 & 31 | 192, l[h + 1] = c & 63 | 128;
                    break;
                case 3:
                    l[h] = c >> 12 & 15 | 224, l[h + 1] = c >> 6 & 63 | 128, l[h + 2] = c & 63 | 128;
                    break;
                default:
                    l[h] = c >> 18 & 7 | 240, l[h + 1] = c >> 12 & 63 | 128, l[h + 2] = c >> 6 & 63 | 128, l[h + 3] = c & 63 | 128;
                    break;
            }
            return u;
        }
        function n(l, h, c) {
            for (let u = 0; u < c.length;) {
                const { code: d, size: f } = r(c, u);
                h += o(l, h, d), u += f;
            }
            return h;
        }
        function i(l) {
            if (l.length > 1e3 && typeof TextEncoder < "u")
                return new TextEncoder().encode(l);
            const h = new Uint8Array(s(l));
            return n(h, 0, l), h;
        }
        function a(l) {
            if (l.byteLength > 1e3 && typeof TextDecoder < "u")
                return new TextDecoder().decode(l);
            const h = [];
            function c(k) { k > 65535 && (k -= 65536, h.push(String.fromCharCode(k >>> 10 & 1023 | 55296)), k = 56320 | k & 1023), h.push(String.fromCharCode(k)); }
            let u = 0, d = 0, f = 0, m = 128, _ = 191;
            for (let k = 0; k < l.length; k++) {
                const A = l[k];
                if (f === 0) {
                    A <= 127 ? c(A) : A >= 194 && A <= 223 ? (f = 1, u = A & 31) : A >= 224 && A <= 239 ? (A === 224 && (m = 160), A === 237 && (_ = 159), f = 2, u = A & 15) : A >= 240 && A <= 244 ? (A === 240 && (m = 144), A === 244 && (_ = 143), f = 3, u = A & 7) : c(65533);
                    continue;
                }
                if (A < m || A > _) {
                    u = 0, f = 0, d = 0, m = 128, _ = 191, c(65533), k--;
                    continue;
                }
                m = 128, _ = 191, u = u << 6 | A & 63, d++, d === f && (c(u), u = 0, f = 0, d = 0);
            }
            return f !== 0 && c(65533), h.join("");
        }
        return Wt;
    }
    var dn = {}, tr;
    function ri() {
        return tr || (tr = 1, (function (e) {
            var r = dn && dn.__rest || function (w, z) {
                var G = {};
                for (var X in w)
                    Object.prototype.hasOwnProperty.call(w, X) && z.indexOf(X) < 0 && (G[X] = w[X]);
                if (w != null && typeof Object.getOwnPropertySymbols == "function")
                    for (var L = 0, X = Object.getOwnPropertySymbols(w); L < X.length; L++)
                        z.indexOf(X[L]) < 0 && Object.prototype.propertyIsEnumerable.call(w, X[L]) && (G[X[L]] = w[X[L]]);
                return G;
            };
            Object.defineProperty(e, "__esModule", { value: !0 }), e.IntC = e.IntE = e.Drct = e.WndM = e.CntE = e.FlCl = e.ExtR = e.ExtT = e.DfsM = e.blurType = e.Lns = e.MztT = e.Chnl = e.Dstr = e.ZZTy = e.Wvtp = e.SphM = e.RplS = e.Cnvr = e.UndA = e.DspM = e.SmBQ = e.SmBM = e.BlrQ = e.BlrM = e.strokeStyleLineAlignment = e.strokeStyleLineJoinType = e.strokeStyleLineCapType = e.ESliceBGColorType = e.ESliceOrigin = e.ESliceVertAlign = e.ESliceHorzAlign = e.ESliceType = e.FrFl = e.FStl = e.ClrS = e.gradientInterpolationMethodType = e.stdTrackID = e.animInterpStyleEnum = e.GrdT = e.IGSr = e.BETE = e.BESs = e.bvlT = e.BESl = e.BlnM = e.warpStyle = e.Annt = e.Ornt = e.textGridding = void 0, e.presetKindType = e.prjM = e.FlMd = void 0, e.setLogErrors = c, e.readAsciiStringOrClassId = x, e.readDescriptorStructure = M, e.writeDescriptorStructure = S, e.readVersionAndDescriptor = V, e.writeVersionAndDescriptor = q, e.horzVrtcToXY = J, e.xyToHorzVrtc = fe, e.descBoundsToBounds = Q, e.boundsToDescBounds = re, e.serializeEffects = be, e.parseEffects = ye, e.parseTrackList = Fe, e.serializeTrackList = Oe, e.parseVectorContent = Ce, e.serializeVectorContent = $, e.parseColor = Y, e.serializeColor = ue, e.parseAngle = pe, e.parsePercent = ce, e.parsePercentOrAngle = t, e.parseUnits = y, e.parseUnitsOrNumber = b, e.parseUnitsToNumber = R, e.unitsAngle = j, e.unitsPercent = K, e.unitsPercentF = le, e.unitsValue = D, e.frac = ee;
            const s = Ht(), o = Xt(), n = hn();
            function i(w) { const z = {}; return Object.keys(w).forEach(G => z[w[G]] = G), z; }
            const a = { "#Ang": "Angle", "#Rsl": "Density", "#Rlt": "Distance", "#Nne": "None", "#Prc": "Percent", "#Pxl": "Pixels", "#Mlm": "Millimeters", "#Pnt": "Points", RrPi: "Picas", RrIn: "Inches", RrCm: "Centimeters" }, l = i(a);
            let h = !1;
            function c(w) { h = w; }
            function u(w, z) { return { name: w, classID: z }; }
            const d = u("", "null"), f = { strokeStyleContent: u("", "solidColorLayer"), printProofSetup: u("Proof Setup", "proofSetup"), Grad: u("Gradient", "Grdn"), Trnf: u("Transform", "Trnf"), patternFill: u("", "patternFill"), ebbl: u("", "ebbl"), SoFi: u("", "SoFi"), GrFl: u("", "GrFl"), sdwC: u("", "RGBC"), hglC: u("", "RGBC"), "Clr ": u("", "RGBC"), tintColor: u("", "RGBC"), Ofst: u("", "Pnt "), ChFX: u("", "ChFX"), MpgS: u("", "ShpC"), DrSh: u("", "DrSh"), IrSh: u("", "IrSh"), OrGl: u("", "OrGl"), IrGl: u("", "IrGl"), TrnS: u("", "ShpC"), Ptrn: u("", "Ptrn"), FrFX: u("", "FrFX"), phase: u("", "Pnt "), frameStep: d, duration: d, workInTime: d, workOutTime: d, audioClipGroupList: d, bounds: u("", "Rctn"), customEnvelopeWarp: u("", "customEnvelopeWarp"), warp: u("", "warp"), "Sz  ": u("", "Pnt "), origin: u("", "Pnt "), autoExpandOffset: u("", "Pnt "), keyOriginShapeBBox: u("", "unitRect"), Vrsn: d, psVersion: d, docDefaultNewArtboardBackgroundColor: u("", "RGBC"), artboardRect: u("", "classFloatRect"), keyOriginRRectRadii: u("", "radii"), keyOriginBoxCorners: d, rectangleCornerA: u("", "Pnt "), rectangleCornerB: u("", "Pnt "), rectangleCornerC: u("", "Pnt "), rectangleCornerD: u("", "Pnt "), compInfo: d, quiltWarp: u("", "quiltWarp"), generatorSettings: d, crema: d, FrIn: d, blendOptions: d, FXRf: d, Lefx: d, time: d, animKey: d, timeScope: d, inTime: d, outTime: d, sheetStyle: d, translation: d, Skew: d, boundingBox: u("", "boundingBox"), "Lnk ": u("", "ExternalFileLink"), frameReader: u("", "FrameReader"), effectParams: u("", "motionTrackEffectParams"), Impr: u("None", "none"), Anch: u("", "Pnt "), "Fwd ": u("", "Pnt "), "Bwd ": u("", "Pnt "), FlrC: u("", "Pnt "), meshBoundaryPath: u("", "pathClass"), filterFX: u("", "filterFXStyle"), Fltr: u("", "rigidTransform"), FrgC: u("", "RGBC"), BckC: u("", "RGBC"), sdwM: u("Parameters", "adaptCorrectTones"), hglM: u("Parameters", "adaptCorrectTones"), customShape: u("", "customShape"), origFXRefPoint: d, FXRefPoint: d, ClMg: u("", "ClMg") }, m = { "Crv ": u("", "CrPt"), Clrs: u("", "Clrt"), Trns: u("", "TrnS"), keyDescriptorList: d, solidFillMulti: u("", "SoFi"), gradientFillMulti: u("", "GrFl"), dropShadowMulti: u("", "DrSh"), innerShadowMulti: u("", "IrSh"), frameFXMulti: u("", "FrFX"), FrIn: d, FSts: d, LaSt: d, sheetTimelineOptions: d, trackList: u("", "animationTrack"), globalTrackList: u("", "animationTrack"), keyList: d, audioClipGroupList: d, audioClipList: d, countObjectList: u("", "countObject"), countGroupList: u("", "countGroup"), slices: u("", "slice"), "Pts ": u("", "Pthp"), SbpL: u("", "SbpL"), pathComponents: u("", "PaCm"), filterFXList: u("", "filterFX"), puppetShapeList: u("", "puppetShape"), channelDenoise: u("", "channelDenoiseParams"), ShrP: u("", "Pnt "), layerSettings: d, list: d, Adjs: u("", "CrvA") }, _ = { TEXT: ["Txt ", "printerName", "Nm  ", "Idnt", "blackAndWhitePresetFileName", "LUT3DFileName", "presetFileName", "curvesPresetFileName", "mixerPresetFileName", "placed", "description", "reason", "artboardPresetName", "json", "clipID", "relPath", "fullPath", "mediaDescriptor", "Msge", "altTag", "url", "cellText", "preset", "KnNm", "FPth", "comment", "originalPath"], tdta: ["EngineData", "LUT3DFileData", "indexArray", "originalVertexArray", "deformedVertexArray", "LqMe"], long: ["TextIndex", "RndS", "Mdpn", "Smth", "Lctn", "strokeStyleVersion", "LaID", "Vrsn", "Cnt ", "Brgh", "Cntr", "means", "vibrance", "Strt", "bwPresetKind", "comp", "compID", "originalCompID", "curvesPresetKind", "mixerPresetKind", "uOrder", "vOrder", "PgNm", "totalPages", "Crop", "numerator", "denominator", "frameCount", "Annt", "keyOriginType", "unitValueQuadVersion", "keyOriginIndex", "major", "minor", "fix", "docDefaultNewArtboardBackgroundType", "artboardBackgroundType", "numModifyingFX", "deformNumRows", "deformNumCols", "FrID", "FrDl", "FsID", "LCnt", "AFrm", "AFSt", "numBefore", "numAfter", "Spcn", "minOpacity", "maxOpacity", "BlnM", "sheetID", "gblA", "globalAltitude", "descVersion", "frameReaderType", "LyrI", "zoomOrigin", "fontSize", "Rds ", "sliceID", "topOutset", "leftOutset", "bottomOutset", "rightOutset", "filterID", "meshQuality", "meshExpansion", "meshRigidity", "VrsM", "VrsN", "NmbG", "WLMn", "WLMx", "AmMn", "AmMx", "SclH", "SclV", "Lvl ", "TlNm", "TlOf", "FlRs", "Thsh", "ShrS", "ShrE", "FlRs", "Vrnc", "Strg", "ExtS", "ExtD", "HrzS", "VrtS", "NmbR", "EdgF", "Ang1", "Ang2", "Ang3", "Ang4", "lastAppliedComp", "capturedInfo"], enum: ["textGridding", "Ornt", "warpStyle", "warpRotate", "Inte", "Bltn", "ClrS", "BlrQ", "bvlT", "bvlS", "bvlD", "Md  ", "glwS", "GrdF", "GlwT", "RplS", "BlrM", "SmBM", "strokeStyleLineCapType", "strokeStyleLineJoinType", "strokeStyleLineAlignment", "strokeStyleBlendMode", "PntT", "Styl", "lookupType", "LUTFormat", "dataOrder", "tableOrder", "enableCompCore", "enableCompCoreGPU", "compCoreSupport", "compCoreGPUSupport", "Engn", "enableCompCoreThreads", "gs99", "FrDs", "trackID", "animInterpStyle", "horzAlign", "vertAlign", "bgColorType", "shapeOperation", "UndA", "Wvtp", "Drct", "WndM", "Edg ", "FlCl", "IntE", "IntC", "Cnvr", "Fl  ", "Dstr", "MztT", "Lns ", "ExtT", "DspM", "ExtR", "ZZTy", "SphM", "SmBQ", "placedLayerOCIOConversion", "gradientsInterpolationMethod"], bool: ["PstS", "printSixteenBit", "masterFXSwitch", "enab", "uglg", "antialiasGloss", "useShape", "useTexture", "uglg", "antialiasGloss", "useShape", "Vsbl", "useTexture", "Algn", "Rvrs", "Dthr", "Invr", "VctC", "ShTr", "layerConceals", "strokeEnabled", "fillEnabled", "strokeStyleScaleLock", "strokeStyleStrokeAdjust", "hardProof", "MpBl", "paperWhite", "useLegacy", "Auto", "Lab ", "useTint", "keyShapeInvalidated", "autoExpandEnabled", "autoNestEnabled", "autoPositionEnabled", "shrinkwrapOnSaveEnabled", "present", "showInDialog", "overprint", "sheetDisclosed", "lightsDisclosed", "meshesDisclosed", "materialsDisclosed", "hasMotion", "muted", "Effc", "selected", "autoScope", "fillCanvas", "cellTextIsHTML", "Smoo", "Clsp", "validAtPosition", "rigidType", "hasoptions", "filterMaskEnable", "filterMaskLinked", "filterMaskExtendWithWhite", "removeJPEGArtifact", "Mnch", "ExtF", "ExtM", "moreAccurate", "GpuY", "LIWy", "Cnty"], doub: ["warpValue", "warpPerspective", "warpPerspectiveOther", "Intr", "Wdth", "Hght", "strokeStyleMiterLimit", "strokeStyleResolution", "layerTime", "keyOriginResolution", "xx", "xy", "yx", "yy", "tx", "ty", "FrGA", "frameRate", "audioLevel", "rotation", "X   ", "Y   ", "redFloat", "greenFloat", "blueFloat", "imageResolution", "PuX0", "PuX1", "PuX2", "PuX3", "PuY0", "PuY1", "PuY2", "PuY3"], UntF: ["sdwO", "hglO", "lagl", "Lald", "srgR", "blur", "Sftn", "Opct", "Dstn", "Angl", "Ckmt", "Nose", "Inpr", "ShdN", "strokeStyleLineWidth", "strokeStyleLineDashOffset", "strokeStyleOpacity", "H   ", "Top ", "Left", "Btom", "Rght", "Rslt", "topRight", "topLeft", "bottomLeft", "bottomRight", "ClNs", "Shrp"], VlLs: ["Crv ", "Clrs", "Mnm ", "Mxm ", "Trns", "pathList", "strokeStyleLineDashSet", "FrLs", "slices", "LaSt", "Trnf", "nonAffineTransform", "keyDescriptorList", "guideIndeces", "gradientFillMulti", "solidFillMulti", "frameFXMulti", "innerShadowMulti", "dropShadowMulti", "FrIn", "FSts", "FsFr", "sheetTimelineOptions", "audioClipList", "trackList", "globalTrackList", "keyList", "audioClipList", "warpValues", "selectedPin", "Pts ", "SbpL", "pathComponents", "pinOffsets", "posFinalPins", "pinVertexIndices", "PinP", "PnRt", "PnOv", "PnDp", "filterFXList", "puppetShapeList", "ShrP", "channelDenoise", "Mtrx", "layerSettings", "list", "compList", "Adjs"], ObAr: ["meshPoints", "quiltSliceX", "quiltSliceY"], "obj ": ["null", "Chnl"], "Pth ": ["DspF"] }, k = ["Rd  ", "Grn ", "Bl  ", "Yllw", "Ylw ", "Cyn ", "Mgnt", "Blck", "Gry ", "Lmnc", "A   ", "B   "], A = { "Mnm ": "long", "Mxm ": "long", FrLs: "long", strokeStyleLineDashSet: "UntF", Trnf: "doub", nonAffineTransform: "doub", keyDescriptorList: "Objc", gradientFillMulti: "Objc", solidFillMulti: "Objc", frameFXMulti: "Objc", innerShadowMulti: "Objc", dropShadowMulti: "Objc", LaSt: "Objc", FrIn: "Objc", FSts: "Objc", FsFr: "long", blendOptions: "Objc", sheetTimelineOptions: "Objc", keyList: "Objc", warpValues: "doub", selectedPin: "long", "Pts ": "Objc", SbpL: "Objc", pathComponents: "Objc", pinOffsets: "doub", posFinalPins: "doub", pinVertexIndices: "long", PinP: "doub", PnRt: "long", PnOv: "bool", PnDp: "doub", filterFXList: "Objc", puppetShapeList: "Objc", ShrP: "Objc", channelDenoise: "Objc", Mtrx: "long", compList: "long", Chnl: "enum" }, B = {};
            for (const w of Object.keys(_))
                for (const z of _[w])
                    B[z] = w;
            for (const w of Object.keys(f))
                B[w] || (B[w] = "Objc");
            for (const w of Object.keys(m))
                A[w] = "Objc";
            function N(w, z, G, X) { return w === "presetKind" ? typeof z == "string" ? "enum" : "long" : w === "null" && G === "slices" ? "TEXT" : w === "groupID" ? G === "slices" ? "long" : "TEXT" : w === "Sz  " ? "Wdth" in z ? "Objc" : "units" in z ? "UntF" : "doub" : w === "Type" ? typeof z == "string" ? "enum" : "long" : w === "AntA" ? typeof z == "string" ? "enum" : "bool" : (w === "Hrzn" || w === "Vrtc") && (X.Type === "keyType.Pstn" || X._classID === "Ofst") ? "long" : w === "Hrzn" || w === "Vrtc" || w === "Top " || w === "Left" || w === "Btom" || w === "Rght" ? G === "slices" ? "long" : typeof z == "number" ? "doub" : "UntF" : w === "Vrsn" ? typeof z == "number" ? "long" : "Objc" : w === "Rd  " || w === "Grn " || w === "Bl  " ? G === "artd" ? "long" : "doub" : w === "Trnf" ? Array.isArray(z) ? "VlLs" : "Objc" : B[w]; }
            function x(w) { const z = (0, o.readInt32)(w); return (0, o.readAsciiString)(w, z || 4); }
            function E(w, z) {
                if (z.length === 4 && z !== "warp" && z !== "time" && z !== "hold" && z !== "list")
                    (0, n.writeInt32)(w, 0), (0, n.writeSignature)(w, z);
                else {
                    (0, n.writeInt32)(w, z.length);
                    for (let G = 0; G < z.length; G++)
                        (0, n.writeUint8)(w, z.charCodeAt(G));
                }
            }
            function M(w, z) {
                const G = O(w), X = z ? { _name: G.name, _classID: G.classID } : {}, L = (0, o.readUint32)(w);
                for (let de = 0; de < L; de++) {
                    const F = x(w), ae = (0, o.readSignature)(w), Ie = I(w, ae, z);
                    X[F] = Ie;
                }
                return X;
            }
            function S(w, z, G, X, L) {
                h && !G && console.log("Missing classId for: ", z, G, X), (0, n.writeUnicodeStringWithPadding)(w, z), E(w, G);
                const de = Object.keys(X);
                let F = de.length;
                "_name" in X && F--, "_classID" in X && F--, (0, n.writeUint32)(w, F);
                for (const ae of de) {
                    if (ae === "_name" || ae === "_classID")
                        continue;
                    let Ie = N(ae, X[ae], L, X), ve = f[ae];
                    ae === "bounds" && L === "text" ? ve = u("", "bounds") : ae === "origin" ? Ie = L === "slices" ? "enum" : "Objc" : (ae === "Cyn " || ae === "Mgnt" || ae === "Ylw " || ae === "Blck") && X._classID === "CMYC" ? Ie = "doub" : /^PN[a-z][a-z]$/.test(ae) ? Ie = "TEXT" : /^PT[a-z][a-z]$/.test(ae) ? Ie = "long" : /^PF[a-z][a-z]$/.test(ae) || (ae === "Rds " || ae === "Thsh") && typeof X[ae] == "number" && X._classID === "SmrB" ? Ie = "doub" : ae === "ClSz" || ae === "Rds " || ae === "Amnt" ? Ie = typeof X[ae] == "number" ? "long" : "UntF" : (ae === "sdwM" || ae === "hglM") && typeof X[ae] == "string" || ae === "blur" && typeof X[ae] == "string" ? Ie = "enum" : ae === "Hght" && typeof X[ae] == "number" && X._classID === "Embs" || ae === "Angl" && typeof X[ae] == "number" && (X._classID === "Embs" || X._classID === "smartSharpen" || X._classID === "Twrl" || X._classID === "MtnB") ? Ie = "long" : ae === "Angl" && typeof X[ae] == "number" ? Ie = "doub" : ae === "bounds" && L === "slices" ? (Ie = "Objc", ve = u("", "Rct1")) : ae === "Scl " ? typeof X[ae] == "object" && "Hrzn" in X[ae] ? (Ie = "Objc", ve = d) : typeof X[ae] == "number" ? Ie = "long" : Ie = "UntF" : ae === "audioClipGroupList" && de.length === 1 ? Ie = "VlLs" : (ae === "Strt" || ae === "Brgh") && "H   " in X ? Ie = "doub" : ae === "Wdth" && typeof X[ae] == "object" ? Ie = "UntF" : ae === "Ofst" && typeof X[ae] == "number" ? Ie = "long" : ae === "Strt" && typeof X[ae] == "object" ? (Ie = "Objc", ve = d) : k.indexOf(ae) !== -1 ? Ie = G === "RGBC" && L !== "artd" ? "doub" : "long" : ae === "profile" ? Ie = G === "printOutput" ? "TEXT" : "tdta" : ae === "strokeStyleContent" ? X[ae]["Clr "] ? ve = u("", "solidColorLayer") : X[ae].Grad ? ve = u("", "gradientLayer") : X[ae].Ptrn ? ve = u("", "patternLayer") : h && console.log("Invalid strokeStyleContent value", X[ae]) : ae === "bounds" && L === "quiltWarp" && (ve = u("", "classFloatRect")), ve && ve.classID === "RGBC" && "H   " in X[ae] && (ve = { classID: "HSBC", name: "" }), E(w, ae), (0, n.writeSignature)(w, Ie || "long"), Z(w, Ie || "long", X[ae], ae, ve, L), h && !Ie && console.log(`Missing descriptor field type for: '${ae}' in`, X);
                }
            }
            function I(w, z, G) {
                switch (z) {
                    case "obj ": return W(w);
                    case "Objc":
                    case "GlbO": return M(w, G);
                    case "VlLs": {
                        const X = (0, o.readInt32)(w), L = [];
                        for (let de = 0; de < X; de++) {
                            const F = (0, o.readSignature)(w);
                            L.push(I(w, F, G));
                        }
                        return L;
                    }
                    case "doub": return (0, o.readFloat64)(w);
                    case "UntF": {
                        const X = (0, o.readSignature)(w), L = (0, o.readFloat64)(w);
                        if (!a[X])
                            throw new Error(`Invalid units: ${X}`);
                        return { units: a[X], value: L };
                    }
                    case "UnFl": {
                        const X = (0, o.readSignature)(w), L = (0, o.readFloat32)(w);
                        if (!a[X])
                            throw new Error(`Invalid units: ${X}`);
                        return { units: a[X], value: L };
                    }
                    case "TEXT": return (0, o.readUnicodeString)(w);
                    case "enum": {
                        const X = x(w), L = x(w);
                        return `${X}.${L}`;
                    }
                    case "long": return (0, o.readInt32)(w);
                    case "comp": {
                        const X = (0, o.readUint32)(w), L = (0, o.readUint32)(w);
                        return { low: X, high: L };
                    }
                    case "bool": return !!(0, o.readUint8)(w);
                    case "type":
                    case "GlbC": return O(w);
                    case "alis": {
                        const X = (0, o.readInt32)(w);
                        return (0, o.readAsciiString)(w, X);
                    }
                    case "tdta": {
                        const X = (0, o.readInt32)(w);
                        return (0, o.readBytes)(w, X);
                    }
                    case "ObAr": {
                        (0, o.readInt32)(w), (0, o.readUnicodeString)(w), x(w);
                        const X = (0, o.readInt32)(w), L = [];
                        for (let de = 0; de < X; de++) {
                            const F = x(w);
                            (0, o.readSignature)(w), (0, o.readSignature)(w);
                            const ae = (0, o.readInt32)(w), Ie = [];
                            for (let ve = 0; ve < ae; ve++)
                                Ie.push((0, o.readFloat64)(w));
                            L.push({ type: F, values: Ie });
                        }
                        return L;
                    }
                    case "Pth ": {
                        (0, o.readInt32)(w);
                        const X = (0, o.readSignature)(w);
                        (0, o.readInt32LE)(w);
                        const L = (0, o.readInt32LE)(w), de = (0, o.readUnicodeStringWithLengthLE)(w, L);
                        return { sig: X, path: de };
                    }
                    default: throw new Error(`Invalid TySh descriptor OSType: ${z} at ${w.offset.toString(16)}`);
                }
            }
            const U = { meshPoints: "rationalPoint", quiltSliceX: "UntF", quiltSliceY: "UntF" };
            function Z(w, z, G, X, L, de) {
                switch (z) {
                    case "obj ":
                        g(w, X, G);
                        break;
                    case "Objc":
                    case "GlbO": {
                        if (typeof G != "object")
                            throw new Error(`Invalid struct value: ${JSON.stringify(G)}, key: ${X}`);
                        if (!L)
                            throw new Error(`Missing ext type for: '${X}' (${JSON.stringify(G)})`);
                        const F = G._name || L.name, ae = G._classID || L.classID;
                        S(w, F, ae, G, de);
                        break;
                    }
                    case "VlLs":
                        if (!Array.isArray(G))
                            throw new Error(`Invalid list value: ${JSON.stringify(G)}, key: ${X}`);
                        (0, n.writeInt32)(w, G.length);
                        for (let F = 0; F < G.length; F++) {
                            const ae = A[X];
                            (0, n.writeSignature)(w, ae || "long"), Z(w, ae || "long", G[F], `${X}[]`, m[X], de), h && !ae && console.log(`Missing descriptor array type for: '${X}' in`, G);
                        }
                        break;
                    case "doub":
                        if (typeof G != "number")
                            throw new Error(`Invalid number value: ${JSON.stringify(G)}, key: ${X}`);
                        (0, n.writeFloat64)(w, G);
                        break;
                    case "UntF":
                        if (!l[G.units])
                            throw new Error(`Invalid units: ${G.units} in ${X}`);
                        (0, n.writeSignature)(w, l[G.units]), (0, n.writeFloat64)(w, G.value);
                        break;
                    case "UnFl":
                        if (!l[G.units])
                            throw new Error(`Invalid units: ${G.units} in ${X}`);
                        (0, n.writeSignature)(w, l[G.units]), (0, n.writeFloat32)(w, G.value);
                        break;
                    case "TEXT":
                        (0, n.writeUnicodeStringWithPadding)(w, G);
                        break;
                    case "enum": {
                        if (typeof G != "string")
                            throw new Error(`Invalid enum value: ${JSON.stringify(G)}, key: ${X}`);
                        const [F, ae] = G.split(".");
                        E(w, F), E(w, ae);
                        break;
                    }
                    case "long":
                        if (typeof G != "number")
                            throw new Error(`Invalid integer value: ${JSON.stringify(G)}, key: ${X}`);
                        (0, n.writeInt32)(w, G);
                        break;
                    case "bool":
                        if (typeof G != "boolean")
                            throw new Error(`Invalid boolean value: ${JSON.stringify(G)}, key: ${X}`);
                        (0, n.writeUint8)(w, G ? 1 : 0);
                        break;
                    case "tdta":
                        (0, n.writeInt32)(w, G.byteLength), (0, n.writeBytes)(w, G);
                        break;
                    case "ObAr": {
                        (0, n.writeInt32)(w, 16), (0, n.writeUnicodeStringWithPadding)(w, "");
                        const F = U[X];
                        if (!F)
                            throw new Error(`Not implemented ObArType for: ${X}`);
                        E(w, F), (0, n.writeInt32)(w, G.length);
                        for (let ae = 0; ae < G.length; ae++) {
                            E(w, G[ae].type), (0, n.writeSignature)(w, "UnFl"), (0, n.writeSignature)(w, "#Pxl"), (0, n.writeInt32)(w, G[ae].values.length);
                            for (let Ie = 0; Ie < G[ae].values.length; Ie++)
                                (0, n.writeFloat64)(w, G[ae].values[Ie]);
                        }
                        break;
                    }
                    case "Pth ": {
                        const F = 12 + G.path.length * 2;
                        (0, n.writeInt32)(w, F), (0, n.writeSignature)(w, G.sig), (0, n.writeInt32LE)(w, F), (0, n.writeInt32LE)(w, G.path.length), (0, n.writeUnicodeStringWithoutLengthLE)(w, G.path);
                        break;
                    }
                    default: throw new Error(`Not implemented descriptor OSType: ${z}`);
                }
            }
            function W(w) {
                const z = (0, o.readInt32)(w), G = [];
                for (let X = 0; X < z; X++) {
                    const L = (0, o.readSignature)(w);
                    switch (L) {
                        case "prop": {
                            O(w);
                            const de = x(w);
                            G.push(de);
                            break;
                        }
                        case "Clss":
                            G.push(O(w));
                            break;
                        case "Enmr": {
                            O(w);
                            const de = x(w), F = x(w);
                            G.push(`${de}.${F}`);
                            break;
                        }
                        case "rele": {
                            O(w), G.push((0, o.readUint32)(w));
                            break;
                        }
                        case "Idnt":
                            G.push((0, o.readInt32)(w));
                            break;
                        case "indx":
                            G.push((0, o.readInt32)(w));
                            break;
                        case "name": {
                            O(w), G.push((0, o.readUnicodeString)(w));
                            break;
                        }
                        default: throw new Error(`Invalid descriptor reference type: ${L}`);
                    }
                }
                return G;
            }
            function g(w, z, G) {
                (0, n.writeInt32)(w, G.length);
                for (let X = 0; X < G.length; X++) {
                    const L = G[X];
                    let de = "unknown";
                    switch (typeof L == "string" && (/^[a-z ]+\.[a-z ]+$/i.test(L) ? de = "Enmr" : de = "name"), (0, n.writeSignature)(w, de), de) {
                        case "Enmr": {
                            const [F, ae] = L.split(".");
                            C(w, "\0", F), E(w, F), E(w, ae);
                            break;
                        }
                        case "name": {
                            C(w, "\0", "Lyr "), (0, n.writeUnicodeString)(w, L + "\0");
                            break;
                        }
                        default: throw new Error(`Invalid descriptor reference type: ${de}`);
                    }
                }
                return G;
            }
            function O(w) { const z = (0, o.readUnicodeString)(w), G = x(w); return { name: z, classID: G }; }
            function C(w, z, G) { (0, n.writeUnicodeString)(w, z), E(w, G); }
            function V(w, z = !1) {
                const G = (0, o.readUint32)(w);
                if (G !== 16)
                    throw new Error(`Invalid descriptor version: ${G}`);
                return M(w, z);
            }
            function q(w, z, G, X, L = "") { (0, n.writeUint32)(w, 16), S(w, z, G, X, L); }
            function J(w) { return { x: w.Hrzn, y: w.Vrtc }; }
            function fe(w) { return { Hrzn: w.x, Vrtc: w.y }; }
            function Q(w) { return { top: y(w["Top "]), left: y(w.Left), right: y(w.Rght), bottom: y(w.Btom) }; }
            function re(w) { return { Left: D(w.left, "bounds.left"), "Top ": D(w.top, "bounds.top"), Rght: D(w.right, "bounds.right"), Btom: D(w.bottom, "bounds.bottom") }; }
            function me(w) { const z = { enabled: !!w.enab, position: e.FStl.decode(w.Styl), fillType: e.FrFl.decode(w.PntT), blendMode: e.BlnM.decode(w["Md  "]), opacity: ce(w.Opct), size: y(w["Sz  "]) }; return w.present !== void 0 && (z.present = w.present), w.showInDialog !== void 0 && (z.showInDialog = w.showInDialog), w.overprint !== void 0 && (z.overprint = w.overprint), w["Clr "] && (z.color = Y(w["Clr "])), w.Grad && (z.gradient = Ee(w)), w.Ptrn && (z.pattern = Ae(w)), z; }
            function oe(w) { let z = {}; return z.enab = !!w.enabled, w.present !== void 0 && (z.present = !!w.present), w.showInDialog !== void 0 && (z.showInDialog = !!w.showInDialog), z.Styl = e.FStl.encode(w.position), z.PntT = e.FrFl.encode(w.fillType), z["Md  "] = e.BlnM.encode(w.blendMode), z.Opct = K(w.opacity), z["Sz  "] = D(w.size, "size"), w.color && (z["Clr "] = ue(w.color)), w.gradient && (z = Object.assign(Object.assign({}, z), Me(w.gradient))), w.pattern && (z = Object.assign(Object.assign({}, z), P(w.pattern))), w.overprint !== void 0 && (z.overprint = !!w.overprint), z; }
            function be(w, z, G) {
                var X, L, de;
                const F = G ? { "Scl ": le((X = w.scale) !== null && X !== void 0 ? X : 1), masterFXSwitch: !w.disabled } : { masterFXSwitch: !w.disabled, "Scl ": le((L = w.scale) !== null && L !== void 0 ? L : 1) }, ae = ["dropShadow", "innerShadow", "solidFill", "gradientOverlay", "stroke"];
                for (const Ue of ae)
                    if (w[Ue] && !Array.isArray(w[Ue]))
                        throw new Error(`${Ue} should be an array`);
                const Ie = Ue => !!Ue && Ue.length > 1 && G, ve = Ue => !!Ue && Ue.length >= 1 && (!G || Ue.length === 1);
                if (ve(w.dropShadow) && (F.DrSh = Te(w.dropShadow[0], "dropShadow", z)), Ie(w.dropShadow) && (F.dropShadowMulti = w.dropShadow.map(Ue => Te(Ue, "dropShadow", z))), ve(w.innerShadow) && (F.IrSh = Te(w.innerShadow[0], "innerShadow", z)), Ie(w.innerShadow) && (F.innerShadowMulti = w.innerShadow.map(Ue => Te(Ue, "innerShadow", z))), w.outerGlow && (F.OrGl = Te(w.outerGlow, "outerGlow", z)), Ie(w.solidFill) && (F.solidFillMulti = w.solidFill.map(Ue => Te(Ue, "solidFill", z))), Ie(w.gradientOverlay) && (F.gradientFillMulti = w.gradientOverlay.map(Ue => Te(Ue, "gradientOverlay", z))), Ie(w.stroke) && (F.frameFXMulti = w.stroke.map(Ue => oe(Ue))), w.innerGlow && (F.IrGl = Te(w.innerGlow, "innerGlow", z)), w.bevel && (F.ebbl = Te(w.bevel, "bevel", z)), ve(w.solidFill) && (F.SoFi = Te(w.solidFill[0], "solidFill", z)), w.patternOverlay && (F.patternFill = Te(w.patternOverlay, "patternOverlay", z)), ve(w.gradientOverlay) && (F.GrFl = Te(w.gradientOverlay[0], "gradientOverlay", z)), w.satin && (F.ChFX = Te(w.satin, "satin", z)), ve(w.stroke) && (F.FrFX = oe((de = w.stroke) === null || de === void 0 ? void 0 : de[0])), G) {
                    F.numModifyingFX = 0;
                    for (const Ue of Object.keys(w)) {
                        const De = w[Ue];
                        if (Array.isArray(De))
                            for (const Ge of De)
                                Ge.enabled && F.numModifyingFX++;
                        else
                            De.enabled && F.numModifyingFX++;
                    }
                }
                return F;
            }
            function ye(w, z) { const G = {}, { masterFXSwitch: X, DrSh: L, dropShadowMulti: de, IrSh: F, innerShadowMulti: ae, OrGl: Ie, IrGl: ve, ebbl: Ue, SoFi: De, solidFillMulti: Ge, patternFill: v, GrFl: H, gradientFillMulti: we, ChFX: he, FrFX: p, frameFXMulti: te, numModifyingFX: T } = w, ie = r(w, ["masterFXSwitch", "DrSh", "dropShadowMulti", "IrSh", "innerShadowMulti", "OrGl", "IrGl", "ebbl", "SoFi", "solidFillMulti", "patternFill", "GrFl", "gradientFillMulti", "ChFX", "FrFX", "frameFXMulti", "numModifyingFX"]); return X || (G.disabled = !0), w["Scl "] && (G.scale = ce(w["Scl "])), L && (G.dropShadow = [Pe(L, z)]), de && (G.dropShadow = de.map(ne => Pe(ne, z))), F && (G.innerShadow = [Pe(F, z)]), ae && (G.innerShadow = ae.map(ne => Pe(ne, z))), Ie && (G.outerGlow = Pe(Ie, z)), ve && (G.innerGlow = Pe(ve, z)), Ue && (G.bevel = Pe(Ue, z)), De && (G.solidFill = [Pe(De, z)]), Ge && (G.solidFill = Ge.map(ne => Pe(ne, z))), v && (G.patternOverlay = Pe(v, z)), H && (G.gradientOverlay = [Pe(H, z)]), we && (G.gradientOverlay = we.map(ne => Pe(ne, z))), he && (G.satin = Pe(he, z)), p && (G.stroke = [me(p)]), te && (G.stroke = te.map(ne => me(ne))), z && Object.keys(ie).length > 1 && console.log("Unhandled effect keys:", ie), G; }
            function xe(w, z) {
                const G = [];
                for (let X = 0; X < w.length; X++) {
                    const L = w[X], { time: { denominator: de, numerator: F }, selected: ae, animKey: Ie } = L, ve = { numerator: F, denominator: de }, Ue = e.animInterpStyleEnum.decode(L.animInterpStyle);
                    switch (Ie.Type) {
                        case "keyType.Opct":
                            G.push({ interpolation: Ue, time: ve, selected: ae, type: "opacity", value: ce(Ie.Opct) });
                            break;
                        case "keyType.Pstn":
                            G.push({ interpolation: Ue, time: ve, selected: ae, type: "position", x: Ie.Hrzn, y: Ie.Vrtc });
                            break;
                        case "keyType.Trnf":
                            G.push({ interpolation: Ue, time: ve, selected: ae, type: "transform", scale: J(Ie["Scl "]), skew: J(Ie.Skew), rotation: Ie.rotation, translation: J(Ie.translation) });
                            break;
                        case "keyType.sheetStyle": {
                            const De = { interpolation: Ue, time: ve, selected: ae, type: "style" };
                            Ie.sheetStyle.Lefx && (De.style = ye(Ie.sheetStyle.Lefx, z)), G.push(De);
                            break;
                        }
                        case "keyType.globalLighting": {
                            G.push({ interpolation: Ue, time: ve, selected: ae, type: "globalLighting", globalAngle: Ie.gblA, globalAltitude: Ie.globalAltitude });
                            break;
                        }
                        default: throw new Error("Unsupported keyType value");
                    }
                }
                return G;
            }
            function _e(w) {
                const z = [];
                for (let G = 0; G < w.length; G++) {
                    const X = w[G], { time: L, selected: de = !1, interpolation: F } = X, ae = e.animInterpStyleEnum.encode(F);
                    let Ie;
                    switch (X.type) {
                        case "opacity":
                            Ie = { Type: "keyType.Opct", Opct: K(X.value) };
                            break;
                        case "position":
                            Ie = { Type: "keyType.Pstn", Hrzn: X.x, Vrtc: X.y };
                            break;
                        case "transform":
                            Ie = { Type: "keyType.Trnf", "Scl ": fe(X.scale), Skew: fe(X.skew), rotation: X.rotation, translation: fe(X.translation) };
                            break;
                        case "style":
                            Ie = { Type: "keyType.sheetStyle", sheetStyle: { Vrsn: 1, blendOptions: {} } }, X.style && (Ie.sheetStyle = { Vrsn: 1, Lefx: be(X.style, !1, !1), blendOptions: {} });
                            break;
                        case "globalLighting": {
                            Ie = { Type: "keyType.globalLighting", gblA: X.globalAngle, globalAltitude: X.globalAltitude };
                            break;
                        }
                        default: throw new Error("Unsupported keyType value");
                    }
                    z.push({ Vrsn: 1, animInterpStyle: ae, time: L, animKey: Ie, selected: de });
                }
                return z;
            }
            function Fe(w, z) {
                const G = [];
                for (let X = 0; X < w.length; X++) {
                    const L = w[X], de = { type: e.stdTrackID.decode(L.trackID), enabled: L.enab, keys: xe(L.keyList, z) };
                    L.effectParams && (de.effectParams = { fillCanvas: L.effectParams.fillCanvas, zoomOrigin: L.effectParams.zoomOrigin, keys: xe(L.effectParams.keyList, z) }), G.push(de);
                }
                return G;
            }
            function Oe(w) {
                const z = [];
                for (let G = 0; G < w.length; G++) {
                    const X = w[G];
                    z.push(Object.assign(Object.assign({ trackID: e.stdTrackID.encode(X.type), Vrsn: 1, enab: !!X.enabled, Effc: !!X.effectParams }, X.effectParams ? { effectParams: { keyList: _e(X.keys), fillCanvas: X.effectParams.fillCanvas, zoomOrigin: X.effectParams.zoomOrigin } } : {}), { keyList: _e(X.keys) }));
                }
                return z;
            }
            function Pe(w, z) {
                const G = {};
                for (const X of Object.keys(w)) {
                    const L = w[X];
                    switch (X) {
                        case "enab":
                            G.enabled = !!L;
                            break;
                        case "uglg":
                            G.useGlobalLight = !!L;
                            break;
                        case "AntA":
                            G.antialiased = !!L;
                            break;
                        case "Algn":
                            G.align = !!L;
                            break;
                        case "Dthr":
                            G.dither = !!L;
                            break;
                        case "Invr":
                            G.invert = !!L;
                            break;
                        case "Rvrs":
                            G.reverse = !!L;
                            break;
                        case "Clr ":
                            G.color = Y(L);
                            break;
                        case "hglC":
                            G.highlightColor = Y(L);
                            break;
                        case "sdwC":
                            G.shadowColor = Y(L);
                            break;
                        case "Styl":
                            G.position = e.FStl.decode(L);
                            break;
                        case "Md  ":
                            G.blendMode = e.BlnM.decode(L);
                            break;
                        case "hglM":
                            G.highlightBlendMode = e.BlnM.decode(L);
                            break;
                        case "sdwM":
                            G.shadowBlendMode = e.BlnM.decode(L);
                            break;
                        case "bvlS":
                            G.style = e.BESl.decode(L);
                            break;
                        case "bvlD":
                            G.direction = e.BESs.decode(L);
                            break;
                        case "bvlT":
                            G.technique = e.bvlT.decode(L);
                            break;
                        case "GlwT":
                            G.technique = e.BETE.decode(L);
                            break;
                        case "glwS":
                            G.source = e.IGSr.decode(L);
                            break;
                        case "Type":
                            G.type = e.GrdT.decode(L);
                            break;
                        case "gs99":
                            G.interpolationMethod = e.gradientInterpolationMethodType.decode(L);
                            break;
                        case "Opct":
                            G.opacity = ce(L);
                            break;
                        case "hglO":
                            G.highlightOpacity = ce(L);
                            break;
                        case "sdwO":
                            G.shadowOpacity = ce(L);
                            break;
                        case "lagl":
                            G.angle = pe(L);
                            break;
                        case "Angl":
                            G.angle = pe(L);
                            break;
                        case "Lald":
                            G.altitude = pe(L);
                            break;
                        case "Sftn":
                            G.soften = y(L);
                            break;
                        case "srgR":
                            G.strength = ce(L);
                            break;
                        case "blur":
                            G.size = y(L);
                            break;
                        case "Nose":
                            G.noise = ce(L);
                            break;
                        case "Inpr":
                            G.range = ce(L);
                            break;
                        case "Ckmt":
                            G.choke = y(L);
                            break;
                        case "ShdN":
                            G.jitter = ce(L);
                            break;
                        case "Dstn":
                            G.distance = y(L);
                            break;
                        case "Scl ":
                            G.scale = ce(L);
                            break;
                        case "Ptrn":
                            G.pattern = { name: L["Nm  "], id: L.Idnt };
                            break;
                        case "phase":
                            G.phase = { x: L.Hrzn, y: L.Vrtc };
                            break;
                        case "Ofst":
                            G.offset = { x: ce(L.Hrzn), y: ce(L.Vrtc) };
                            break;
                        case "MpgS":
                        case "TrnS":
                            G.contour = { name: L["Nm  "], curve: L["Crv "].map(de => ({ x: de.Hrzn, y: de.Vrtc })) };
                            break;
                        case "Grad":
                            G.gradient = se(L);
                            break;
                        case "useTexture":
                        case "useShape":
                        case "layerConceals":
                        case "present":
                        case "showInDialog":
                        case "antialiasGloss":
                            G[X] = L;
                            break;
                        case "_name":
                        case "_classID": break;
                        default: z && console.log(`Invalid effect key: '${X}', value:`, L);
                    }
                }
                return G;
            }
            function Te(w, z, G) {
                const X = { enab: !1 };
                z === "dropShadow" && (X.TrnS = { "Nm  ": "", "Crv ": [] });
                for (const L of Object.keys(w)) {
                    const de = L, F = w[de];
                    switch (de) {
                        case "enabled":
                            X.enab = !!F;
                            break;
                        case "useGlobalLight":
                            X.uglg = !!F;
                            break;
                        case "antialiased":
                            X.AntA = !!F;
                            break;
                        case "align":
                            X.Algn = !!F;
                            break;
                        case "dither":
                            X.Dthr = !!F;
                            break;
                        case "invert":
                            X.Invr = !!F;
                            break;
                        case "reverse":
                            X.Rvrs = !!F;
                            break;
                        case "color":
                            X["Clr "] = ue(F);
                            break;
                        case "highlightColor":
                            X.hglC = ue(F);
                            break;
                        case "shadowColor":
                            X.sdwC = ue(F);
                            break;
                        case "position":
                            X.Styl = e.FStl.encode(F);
                            break;
                        case "blendMode":
                            X["Md  "] = e.BlnM.encode(F);
                            break;
                        case "highlightBlendMode":
                            X.hglM = e.BlnM.encode(F);
                            break;
                        case "shadowBlendMode":
                            X.sdwM = e.BlnM.encode(F);
                            break;
                        case "style":
                            X.bvlS = e.BESl.encode(F);
                            break;
                        case "direction":
                            X.bvlD = e.BESs.encode(F);
                            break;
                        case "technique":
                            z === "bevel" ? X.bvlT = e.bvlT.encode(F) : X.GlwT = e.BETE.encode(F);
                            break;
                        case "source":
                            X.glwS = e.IGSr.encode(F);
                            break;
                        case "type":
                            X.Type = e.GrdT.encode(F);
                            break;
                        case "interpolationMethod":
                            X.gs99 = e.gradientInterpolationMethodType.encode(F);
                            break;
                        case "opacity":
                            X.Opct = K(F);
                            break;
                        case "highlightOpacity":
                            X.hglO = K(F);
                            break;
                        case "shadowOpacity":
                            X.sdwO = K(F);
                            break;
                        case "angle":
                            z === "gradientOverlay" || z === "patternFill" ? X.Angl = j(F) : X.lagl = j(F);
                            break;
                        case "altitude":
                            X.Lald = j(F);
                            break;
                        case "soften":
                            X.Sftn = D(F, de);
                            break;
                        case "strength":
                            X.srgR = K(F);
                            break;
                        case "size":
                            X.blur = D(F, de);
                            break;
                        case "noise":
                            X.Nose = K(F);
                            break;
                        case "range":
                            X.Inpr = K(F);
                            break;
                        case "choke":
                            X.Ckmt = D(F, de);
                            break;
                        case "jitter":
                            X.ShdN = K(F);
                            break;
                        case "distance":
                            X.Dstn = D(F, de);
                            break;
                        case "scale":
                            X["Scl "] = K(F);
                            break;
                        case "pattern":
                            X.Ptrn = { "Nm  ": F.name, Idnt: F.id };
                            break;
                        case "phase":
                            X.phase = { Hrzn: F.x, Vrtc: F.y };
                            break;
                        case "offset":
                            X.Ofst = { Hrzn: K(F.x), Vrtc: K(F.y) };
                            break;
                        case "contour": {
                            X[z === "satin" ? "MpgS" : "TrnS"] = { "Nm  ": F.name, "Crv ": F.curve.map(ae => ({ Hrzn: ae.x, Vrtc: ae.y })) };
                            break;
                        }
                        case "gradient":
                            X.Grad = ge(F);
                            break;
                        case "useTexture":
                        case "useShape":
                        case "layerConceals":
                        case "present":
                        case "showInDialog":
                        case "antialiasGloss":
                            X[de] = F;
                            break;
                        default: G && console.log(`Invalid effect key: '${de}', value:`, F);
                    }
                }
                return X;
            }
            function se(w) {
                if (w.GrdF === "GrdF.CstS") {
                    const z = w.Intr || 4096;
                    return { type: "solid", name: w["Nm  "], smoothness: w.Intr / 4096, colorStops: w.Clrs.map(G => ({ color: Y(G["Clr "]), location: G.Lctn / z, midpoint: G.Mdpn / 100 })), opacityStops: w.Trns.map(G => ({ opacity: ce(G.Opct), location: G.Lctn / z, midpoint: G.Mdpn / 100 })) };
                }
                else
                    return { type: "noise", name: w["Nm  "], roughness: w.Smth / 4096, colorModel: e.ClrS.decode(w.ClrS), randomSeed: w.RndS, restrictColors: !!w.VctC, addTransparency: !!w.ShTr, min: w["Mnm "].map(z => z / 100), max: w["Mxm "].map(z => z / 100) };
            }
            function ge(w) {
                var z, G;
                if (w.type === "solid") {
                    const X = Math.round(((z = w.smoothness) !== null && z !== void 0 ? z : 1) * 4096);
                    return { "Nm  ": w.name || "", GrdF: "GrdF.CstS", Intr: X, Clrs: w.colorStops.map(L => { var de; return { "Clr ": ue(L.color), Type: "Clry.UsrS", Lctn: Math.round(L.location * X), Mdpn: Math.round(((de = L.midpoint) !== null && de !== void 0 ? de : .5) * 100) }; }), Trns: w.opacityStops.map(L => { var de; return { Opct: K(L.opacity), Lctn: Math.round(L.location * X), Mdpn: Math.round(((de = L.midpoint) !== null && de !== void 0 ? de : .5) * 100) }; }) };
                }
                else
                    return { GrdF: "GrdF.ClNs", "Nm  ": w.name || "", ShTr: !!w.addTransparency, VctC: !!w.restrictColors, ClrS: e.ClrS.encode(w.colorModel), RndS: w.randomSeed || 0, Smth: Math.round(((G = w.roughness) !== null && G !== void 0 ? G : 1) * 4096), "Mnm ": (w.min || [0, 0, 0, 0]).map(X => X * 100), "Mxm ": (w.max || [1, 1, 1, 1]).map(X => X * 100) };
            }
            function Ee(w) { const z = se(w.Grad); return z.style = e.GrdT.decode(w.Type), w.Dthr !== void 0 && (z.dither = w.Dthr), w.gradientsInterpolationMethod !== void 0 && (z.interpolationMethod = e.gradientInterpolationMethodType.decode(w.gradientsInterpolationMethod)), w.Rvrs !== void 0 && (z.reverse = w.Rvrs), w.Angl !== void 0 && (z.angle = pe(w.Angl)), w["Scl "] !== void 0 && (z.scale = ce(w["Scl "])), w.Algn !== void 0 && (z.align = w.Algn), w.Ofst !== void 0 && (z.offset = { x: ce(w.Ofst.Hrzn), y: ce(w.Ofst.Vrtc) }), z; }
            function Ae(w) { const z = { name: w.Ptrn["Nm  "], id: w.Ptrn.Idnt }; return w.Lnkd !== void 0 && (z.linked = w.Lnkd), w.phase !== void 0 && (z.phase = { x: w.phase.Hrzn, y: w.phase.Vrtc }), z; }
            function Ce(w) {
                if ("Grad" in w)
                    return Ee(w);
                if ("Ptrn" in w)
                    return Object.assign({ type: "pattern" }, Ae(w));
                if ("Clr " in w)
                    return { type: "color", color: Y(w["Clr "]) };
                throw new Error("Invalid vector content");
            }
            function Me(w) { const z = {}; return w.dither !== void 0 && (z.Dthr = w.dither), w.interpolationMethod !== void 0 && (z.gradientsInterpolationMethod = e.gradientInterpolationMethodType.encode(w.interpolationMethod)), w.reverse !== void 0 && (z.Rvrs = w.reverse), w.angle !== void 0 && (z.Angl = j(w.angle)), z.Type = e.GrdT.encode(w.style), w.align !== void 0 && (z.Algn = w.align), w.scale !== void 0 && (z["Scl "] = K(w.scale)), w.offset && (z.Ofst = { Hrzn: K(w.offset.x), Vrtc: K(w.offset.y) }), z.Grad = ge(w), z; }
            function P(w) { const z = { Ptrn: { "Nm  ": w.name || "", Idnt: w.id || "" } }; return w.linked !== void 0 && (z.Lnkd = !!w.linked), w.phase !== void 0 && (z.phase = { Hrzn: w.phase.x, Vrtc: w.phase.y }), z; }
            function $(w) { return w.type === "color" ? { key: "SoCo", descriptor: { "Clr ": ue(w.color) } } : w.type === "pattern" ? { key: "PtFl", descriptor: P(w) } : { key: "GdFl", descriptor: Me(w) }; }
            function Y(w) {
                if ("H   " in w)
                    return { h: t(w["H   "]), s: w.Strt, b: w.Brgh };
                if ("Rd  " in w)
                    return { r: w["Rd  "], g: w["Grn "], b: w["Bl  "] };
                if ("Cyn " in w)
                    return { c: w["Cyn "], m: w.Mgnt, y: w["Ylw "], k: w.Blck };
                if ("Gry " in w)
                    return { k: w["Gry "] };
                if ("Lmnc" in w)
                    return { l: w.Lmnc, a: w["A   "], b: w["B   "] };
                if ("redFloat" in w)
                    return { fr: w.redFloat, fg: w.greenFloat, fb: w.blueFloat };
                throw new Error("Unsupported color descriptor");
            }
            function ue(w) {
                if (w) {
                    if ("r" in w)
                        return { _name: "", _classID: "RGBC", "Rd  ": w.r || 0, "Grn ": w.g || 0, "Bl  ": w.b || 0 };
                    if ("fr" in w)
                        return { _name: "", _classID: "RGBC", redFloat: w.fr, greenFloat: w.fg, blueFloat: w.fb };
                    if ("h" in w)
                        return { _name: "", _classID: "HSBC", "H   ": j(w.h * 360), Strt: w.s || 0, Brgh: w.b || 0 };
                    if ("c" in w)
                        return { _name: "", _classID: "CMYC", "Cyn ": w.c || 0, Mgnt: w.m || 0, "Ylw ": w.y || 0, Blck: w.k || 0 };
                    if ("l" in w)
                        return { _name: "", _classID: "LABC", Lmnc: w.l || 0, "A   ": w.a || 0, "B   ": w.b || 0 };
                    if ("k" in w)
                        return { _name: "", _classID: "GRYC", "Gry ": w.k };
                    throw new Error("Invalid color value");
                }
                else
                    return { _name: "", _classID: "RGBC", "Rd  ": 0, "Grn ": 0, "Bl  ": 0 };
            }
            function pe(w) {
                if (w === void 0)
                    return 0;
                if (w.units !== "Angle")
                    throw new Error(`Invalid units: ${w.units}`);
                return w.value;
            }
            function ce(w) {
                if (w === void 0)
                    return 1;
                if (w.units !== "Percent")
                    throw new Error(`Invalid units: ${w.units}`);
                return w.value / 100;
            }
            function t(w) {
                if (w === void 0)
                    return 1;
                if (w.units === "Percent")
                    return w.value / 100;
                if (w.units === "Angle")
                    return w.value / 360;
                throw new Error(`Invalid units: ${w.units}`);
            }
            function y({ units: w, value: z }) {
                if (w !== "Pixels" && w !== "Millimeters" && w !== "Points" && w !== "None" && w !== "Picas" && w !== "Inches" && w !== "Centimeters" && w !== "Density")
                    throw new Error(`Invalid units: ${JSON.stringify({ units: w, value: z })}`);
                return { value: z, units: w };
            }
            function b(w, z = "Pixels") { return typeof w == "number" ? { value: w, units: z } : y(w); }
            function R({ units: w, value: z }, G) {
                if (w !== G)
                    throw new Error(`Invalid units: ${JSON.stringify({ units: w, value: z })}`);
                return z;
            }
            function j(w) { return { units: "Angle", value: w || 0 }; }
            function K(w) { return { units: "Percent", value: Math.round((w || 0) * 100) }; }
            function le(w) { return { units: "Percent", value: (w || 0) * 100 }; }
            function D(w, z) {
                if (w == null)
                    return { units: "Pixels", value: 0 };
                if (typeof w != "object")
                    throw new Error(`Invalid value: ${JSON.stringify(w)} (key: ${z}) (should have value and units)`);
                const { units: G, value: X } = w;
                if (typeof X != "number")
                    throw new Error(`Invalid value in ${JSON.stringify(w)} (key: ${z})`);
                if (G !== "Pixels" && G !== "Millimeters" && G !== "Points" && G !== "None" && G !== "Picas" && G !== "Inches" && G !== "Centimeters" && G !== "Density")
                    throw new Error(`Invalid units in ${JSON.stringify(w)} (key: ${z})`);
                return { units: G, value: X };
            }
            function ee({ numerator: w, denominator: z }) { return { numerator: w, denominator: z }; }
            e.textGridding = (0, s.createEnum)("textGridding", "none", { none: "None", round: "Rnd " }), e.Ornt = (0, s.createEnum)("Ornt", "horizontal", { horizontal: "Hrzn", vertical: "Vrtc" }), e.Annt = (0, s.createEnum)("Annt", "sharp", { none: "Anno", sharp: "antiAliasSharp", crisp: "AnCr", strong: "AnSt", smooth: "AnSm", platform: "antiAliasPlatformGray", platformLCD: "antiAliasPlatformLCD" }), e.warpStyle = (0, s.createEnum)("warpStyle", "none", { none: "warpNone", arc: "warpArc", arcLower: "warpArcLower", arcUpper: "warpArcUpper", arch: "warpArch", bulge: "warpBulge", shellLower: "warpShellLower", shellUpper: "warpShellUpper", flag: "warpFlag", wave: "warpWave", fish: "warpFish", rise: "warpRise", fisheye: "warpFisheye", inflate: "warpInflate", squeeze: "warpSqueeze", twist: "warpTwist", cylinder: "warpCylinder", custom: "warpCustom" }), e.BlnM = (0, s.createEnum)("BlnM", "normal", { normal: "Nrml", dissolve: "Dslv", darken: "Drkn", multiply: "Mltp", "color burn": "CBrn", "linear burn": "linearBurn", "darker color": "darkerColor", lighten: "Lghn", screen: "Scrn", "color dodge": "CDdg", "linear dodge": "linearDodge", "lighter color": "lighterColor", overlay: "Ovrl", "soft light": "SftL", "hard light": "HrdL", "vivid light": "vividLight", "linear light": "linearLight", "pin light": "pinLight", "hard mix": "hardMix", difference: "Dfrn", exclusion: "Xclu", subtract: "blendSubtraction", divide: "blendDivide", hue: "H   ", saturation: "Strt", color: "Clr ", luminosity: "Lmns", "linear height": "linearHeight", height: "Hght", subtraction: "Sbtr", "pass through": "????" }), e.BESl = (0, s.createEnum)("BESl", "inner bevel", { "inner bevel": "InrB", "outer bevel": "OtrB", emboss: "Embs", "pillow emboss": "PlEb", "stroke emboss": "strokeEmboss" }), e.bvlT = (0, s.createEnum)("bvlT", "smooth", { smooth: "SfBL", "chisel hard": "PrBL", "chisel soft": "Slmt" }), e.BESs = (0, s.createEnum)("BESs", "up", { up: "In  ", down: "Out " }), e.BETE = (0, s.createEnum)("BETE", "softer", { softer: "SfBL", precise: "PrBL" }), e.IGSr = (0, s.createEnum)("IGSr", "edge", { edge: "SrcE", center: "SrcC" }), e.GrdT = (0, s.createEnum)("GrdT", "linear", { linear: "Lnr ", radial: "Rdl ", angle: "Angl", reflected: "Rflc", diamond: "Dmnd" }), e.animInterpStyleEnum = (0, s.createEnum)("animInterpStyle", "linear", { linear: "Lnr ", hold: "hold" }), e.stdTrackID = (0, s.createEnum)("stdTrackID", "opacity", { opacity: "opacityTrack", style: "styleTrack", sheetTransform: "sheetTransformTrack", sheetPosition: "sheetPositionTrack", globalLighting: "globalLightingTrack" }), e.gradientInterpolationMethodType = (0, s.createEnum)("gradientInterpolationMethodType", "perceptual", { perceptual: "Perc", linear: "Lnr ", classic: "Gcls", smooth: "Smoo" }), e.ClrS = (0, s.createEnum)("ClrS", "rgb", { rgb: "RGBC", hsb: "HSBl", lab: "LbCl", hsl: "HSLC" }), e.FStl = (0, s.createEnum)("FStl", "outside", { outside: "OutF", center: "CtrF", inside: "InsF" }), e.FrFl = (0, s.createEnum)("FrFl", "color", { color: "SClr", gradient: "GrFl", pattern: "Ptrn" }), e.ESliceType = (0, s.createEnum)("ESliceType", "image", { image: "Img ", noImage: "noImage" }), e.ESliceHorzAlign = (0, s.createEnum)("ESliceHorzAlign", "default", { default: "default" }), e.ESliceVertAlign = (0, s.createEnum)("ESliceVertAlign", "default", { default: "default" }), e.ESliceOrigin = (0, s.createEnum)("ESliceOrigin", "userGenerated", { userGenerated: "userGenerated", autoGenerated: "autoGenerated", layer: "layer" }), e.ESliceBGColorType = (0, s.createEnum)("ESliceBGColorType", "none", { none: "None", matte: "matte", color: "Clr " }), e.strokeStyleLineCapType = (0, s.createEnum)("strokeStyleLineCapType", "butt", { butt: "strokeStyleButtCap", round: "strokeStyleRoundCap", square: "strokeStyleSquareCap" }), e.strokeStyleLineJoinType = (0, s.createEnum)("strokeStyleLineJoinType", "miter", { miter: "strokeStyleMiterJoin", round: "strokeStyleRoundJoin", bevel: "strokeStyleBevelJoin" }), e.strokeStyleLineAlignment = (0, s.createEnum)("strokeStyleLineAlignment", "inside", { inside: "strokeStyleAlignInside", center: "strokeStyleAlignCenter", outside: "strokeStyleAlignOutside" }), e.BlrM = (0, s.createEnum)("BlrM", "spin", { spin: "Spn ", zoom: "Zm  " }), e.BlrQ = (0, s.createEnum)("BlrQ", "good", { draft: "Drft", good: "Gd  ", best: "Bst " }), e.SmBM = (0, s.createEnum)("SmBM", "normal", { normal: "SBMN", "edge only": "SBME", "overlay edge": "SBMO" }), e.SmBQ = (0, s.createEnum)("SmBQ", "medium", { low: "SBQL", medium: "SBQM", high: "SBQH" }), e.DspM = (0, s.createEnum)("DspM", "stretch to fit", { "stretch to fit": "StrF", tile: "Tile" }), e.UndA = (0, s.createEnum)("UndA", "repeat edge pixels", { "wrap around": "WrpA", "repeat edge pixels": "RptE" }), e.Cnvr = (0, s.createEnum)("Cnvr", "rectangular to polar", { "rectangular to polar": "RctP", "polar to rectangular": "PlrR" }), e.RplS = (0, s.createEnum)("RplS", "medium", { small: "Sml ", medium: "Mdm ", large: "Lrg " }), e.SphM = (0, s.createEnum)("SphM", "normal", { normal: "Nrml", "horizontal only": "HrzO", "vertical only": "VrtO" }), e.Wvtp = (0, s.createEnum)("Wvtp", "sine", { sine: "WvSn", triangle: "WvTr", square: "WvSq" }), e.ZZTy = (0, s.createEnum)("ZZTy", "pond ripples", { "around center": "ArnC", "out from center": "OtFr", "pond ripples": "PndR" }), e.Dstr = (0, s.createEnum)("Dstr", "uniform", { uniform: "Unfr", gaussian: "Gsn " }), e.Chnl = (0, s.createEnum)("Chnl", "composite", { red: "Rd  ", green: "Grn ", blue: "Bl  ", composite: "Cmps" }), e.MztT = (0, s.createEnum)("MztT", "fine dots", { "fine dots": "FnDt", "medium dots": "MdmD", "grainy dots": "GrnD", "coarse dots": "CrsD", "short lines": "ShrL", "medium lines": "MdmL", "long lines": "LngL", "short strokes": "ShSt", "medium strokes": "MdmS", "long strokes": "LngS" }), e.Lns = (0, s.createEnum)("Lns ", "50-300mm zoom", { "50-300mm zoom": "Zm  ", "32mm prime": "Nkn ", "105mm prime": "Nkn1", "movie prime": "PnVs" }), e.blurType = (0, s.createEnum)("blurType", "gaussian blur", { "gaussian blur": "GsnB", "lens blur": "lensBlur", "motion blur": "MtnB" }), e.DfsM = (0, s.createEnum)("DfsM", "normal", { normal: "Nrml", "darken only": "DrkO", "lighten only": "LghO", anisotropic: "anisotropic" }), e.ExtT = (0, s.createEnum)("ExtT", "blocks", { blocks: "Blks", pyramids: "Pyrm" }), e.ExtR = (0, s.createEnum)("ExtR", "random", { random: "Rndm", "level-based": "LvlB" }), e.FlCl = (0, s.createEnum)("FlCl", "background color", { "background color": "FlBc", "foreground color": "FlFr", "inverse image": "FlIn", "unaltered image": "FlSm" }), e.CntE = (0, s.createEnum)("CntE", "upper", { lower: "Lwr ", upper: "Upr " }), e.WndM = (0, s.createEnum)("WndM", "wind", { wind: "Wnd ", blast: "Blst", stagger: "Stgr" }), e.Drct = (0, s.createEnum)("Drct", "right", { left: "Left", right: "Rght" }), e.IntE = (0, s.createEnum)("IntE", "odd lines", { "odd lines": "ElmO", "even lines": "ElmE" }), e.IntC = (0, s.createEnum)("IntC", "interpolation", { duplication: "CrtD", interpolation: "CrtI" }), e.FlMd = (0, s.createEnum)("FlMd", "wrap around", { "set to transparent": "Bckg", "repeat edge pixels": "Rpt ", "wrap around": "Wrp " }), e.prjM = (0, s.createEnum)("prjM", "fisheye", { fisheye: "fisP", perspective: "perP", auto: "auto", "full spherical": "fusP" }), e.presetKindType = (0, s.createEnum)("presetKindType", "custom", { custom: "presetKindCustom", default: "presetKindDefault" });
        })(dn)), dn;
    }
    var nr;
    function ir() {
        return nr || (nr = 1, (function (e) {
            Object.defineProperty(e, "__esModule", { value: !0 }), e.resourceHandlersMap = e.resourceHandlers = void 0;
            const r = ni(), s = Xt(), o = hn(), n = Ht(), i = Os(), a = ri();
            e.resourceHandlers = [], e.resourceHandlersMap = {};
            function l(g, O, C, V) { const q = { key: g, has: O, read: C, write: V }; e.resourceHandlers.push(q), e.resourceHandlersMap[q.key] = q; }
            const h = [void 0, "PPI", "PPCM"], c = [void 0, "Inches", "Centimeters", "Points", "Picas", "Columns"], u = "0123456789abcdef";
            function d(g) { return g <= 57 ? g - 48 : g >= 97 ? g - 87 : g - 55; }
            function f(g, O) { return d(g.charCodeAt(O)) << 4 | d(g.charCodeAt(O + 1)); }
            function m(g, O) { const C = (0, s.readBytes)(g, O); return (0, i.decodeString)(C); }
            function _(g, O) { const C = (0, i.encodeString)(O); (0, o.writeBytes)(g, C); }
            function k(g) {
                const O = (0, s.readUint8)(g), C = (0, s.readBytes)(g, O);
                let V = !1;
                for (let q = 0; q < C.byteLength; q++)
                    if (C[q] & 128) {
                        V = !0;
                        break;
                    }
                if (V)
                    try {
                        return new TextDecoder("gbk").decode(C);
                    }
                    catch { }
                return (0, i.decodeString)(C);
            }
            function A(g, O) {
                let C = "";
                for (let q = 0, J = O.codePointAt(q++); J !== void 0; J = O.codePointAt(q++))
                    C += J > 127 ? "?" : String.fromCodePoint(J);
                const V = (0, i.encodeString)(C);
                (0, o.writeUint8)(g, V.byteLength), (0, o.writeBytes)(g, V);
            }
            n.MOCK_HANDLERS && l(1028, g => g._ir1028 !== void 0, (g, O, C) => { O._ir1028 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1028); }), l(1061, g => g.captionDigest !== void 0, (g, O) => {
                let C = "";
                for (let V = 0; V < 16; V++) {
                    const q = (0, s.readUint8)(g);
                    C += u[q >> 4], C += u[q & 15];
                }
                O.captionDigest = C;
            }, (g, O) => {
                for (let C = 0; C < 16; C++)
                    (0, o.writeUint8)(g, f(O.captionDigest, C * 2));
            }), l(1060, g => g.xmpMetadata !== void 0, (g, O, C) => { O.xmpMetadata = m(g, C()); }, (g, O) => { _(g, O.xmpMetadata); });
            const B = (0, n.createEnum)("Inte", "perceptual", { perceptual: "Img ", saturation: "Grp ", "relative colorimetric": "Clrm", "absolute colorimetric": "AClr" });
            n.MOCK_HANDLERS && l(1085, g => g._ir1085 !== void 0, (g, O, C) => { O._ir1085 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1085); }), l(1082, g => g.printInformation !== void 0, (g, O) => { var C, V; const q = (0, a.readVersionAndDescriptor)(g); O.printInformation = { printerName: q.printerName || "", renderingIntent: B.decode((C = q.Inte) !== null && C !== void 0 ? C : "Inte.Img ") }; const J = O.printInformation; q.PstS !== void 0 && (J.printerManagesColors = q.PstS), q["Nm  "] !== void 0 && (J.printerProfile = q["Nm  "]), q.MpBl !== void 0 && (J.blackPointCompensation = q.MpBl), q.printSixteenBit !== void 0 && (J.printSixteenBit = q.printSixteenBit), q.hardProof !== void 0 && (J.hardProof = q.hardProof), q.printProofSetup && ("Bltn" in q.printProofSetup ? J.proofSetup = { builtin: q.printProofSetup.Bltn.split(".")[1] } : J.proofSetup = { profile: q.printProofSetup.profile, renderingIntent: B.decode((V = q.printProofSetup.Inte) !== null && V !== void 0 ? V : "Inte.Img "), blackPointCompensation: !!q.printProofSetup.MpBl, paperWhite: !!q.printProofSetup.paperWhite }); }, (g, O) => { var C, V; const q = O.printInformation, J = {}; q.printerManagesColors ? J.PstS = !0 : (q.hardProof !== void 0 && (J.hardProof = !!q.hardProof), J.ClrS = "ClrS.RGBC", J["Nm  "] = (C = q.printerProfile) !== null && C !== void 0 ? C : "CIE RGB"), J.Inte = B.encode(q.renderingIntent), q.printerManagesColors || (J.MpBl = !!q.blackPointCompensation), J.printSixteenBit = !!q.printSixteenBit, J.printerName = q.printerName || "", q.proofSetup && "profile" in q.proofSetup ? J.printProofSetup = { profile: q.proofSetup.profile || "", Inte: B.encode(q.proofSetup.renderingIntent), MpBl: !!q.proofSetup.blackPointCompensation, paperWhite: !!q.proofSetup.paperWhite } : J.printProofSetup = { Bltn: !((V = q.proofSetup) === null || V === void 0) && V.builtin ? `builtinProof.${q.proofSetup.builtin}` : "builtinProof.proofCMYK" }, (0, a.writeVersionAndDescriptor)(g, "", "printOutput", J); }), n.MOCK_HANDLERS && l(1083, g => g._ir1083 !== void 0, (g, O, C) => { O._ir1083 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1083); }), l(1005, g => g.resolutionInfo !== void 0, (g, O) => { const C = (0, s.readFixedPoint32)(g), V = (0, s.readUint16)(g), q = (0, s.readUint16)(g), J = (0, s.readFixedPoint32)(g), fe = (0, s.readUint16)(g), Q = (0, s.readUint16)(g); O.resolutionInfo = { horizontalResolution: C, horizontalResolutionUnit: h[V] || "PPI", widthUnit: c[q] || "Inches", verticalResolution: J, verticalResolutionUnit: h[fe] || "PPI", heightUnit: c[Q] || "Inches" }; }, (g, O) => { const C = O.resolutionInfo; (0, o.writeFixedPoint32)(g, C.horizontalResolution || 0), (0, o.writeUint16)(g, Math.max(1, h.indexOf(C.horizontalResolutionUnit))), (0, o.writeUint16)(g, Math.max(1, c.indexOf(C.widthUnit))), (0, o.writeFixedPoint32)(g, C.verticalResolution || 0), (0, o.writeUint16)(g, Math.max(1, h.indexOf(C.verticalResolutionUnit))), (0, o.writeUint16)(g, Math.max(1, c.indexOf(C.heightUnit))); });
            const N = ["centered", "size to fit", "user defined"];
            l(1062, g => g.printScale !== void 0, (g, O) => { O.printScale = { style: N[(0, s.readInt16)(g)], x: (0, s.readFloat32)(g), y: (0, s.readFloat32)(g), scale: (0, s.readFloat32)(g) }; }, (g, O) => { const { style: C, x: V, y: q, scale: J } = O.printScale; (0, o.writeInt16)(g, Math.max(0, N.indexOf(C))), (0, o.writeFloat32)(g, V || 0), (0, o.writeFloat32)(g, q || 0), (0, o.writeFloat32)(g, J || 0); }), l(1006, g => g.alphaChannelNames !== void 0, (g, O, C) => {
                if (O.alphaChannelNames)
                    (0, s.skipBytes)(g, C());
                else
                    for (O.alphaChannelNames = []; C() > 0;) {
                        const V = k(g);
                        O.alphaChannelNames.push(V);
                    }
            }, (g, O) => {
                for (const C of O.alphaChannelNames)
                    A(g, C);
            }), l(1045, g => g.alphaChannelNames !== void 0, (g, O, C) => {
                for (O.alphaChannelNames = []; C() > 0;)
                    O.alphaChannelNames.push((0, s.readUnicodeString)(g));
            }, (g, O) => {
                for (const C of O.alphaChannelNames)
                    (0, o.writeUnicodeStringWithPadding)(g, C);
            }), n.MOCK_HANDLERS && l(1077, g => g._ir1077 !== void 0, (g, O, C) => { O._ir1077 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1077); }), l(1053, g => g.alphaIdentifiers !== void 0, (g, O, C) => {
                for (O.alphaIdentifiers = []; C() >= 4;)
                    O.alphaIdentifiers.push((0, s.readUint32)(g));
            }, (g, O) => {
                for (const C of O.alphaIdentifiers)
                    (0, o.writeUint32)(g, C);
            }), l(1010, g => g.backgroundColor !== void 0, (g, O) => O.backgroundColor = (0, s.readColor)(g), (g, O) => (0, o.writeColor)(g, O.backgroundColor)), l(1037, g => g.globalAngle !== void 0, (g, O) => O.globalAngle = (0, s.readInt32)(g), (g, O) => (0, o.writeInt32)(g, O.globalAngle)), l(1049, g => g.globalAltitude !== void 0, (g, O) => O.globalAltitude = (0, s.readUint32)(g), (g, O) => (0, o.writeUint32)(g, O.globalAltitude)), l(1011, g => g.printFlags !== void 0, (g, O) => { O.printFlags = { labels: !!(0, s.readUint8)(g), cropMarks: !!(0, s.readUint8)(g), colorBars: !!(0, s.readUint8)(g), registrationMarks: !!(0, s.readUint8)(g), negative: !!(0, s.readUint8)(g), flip: !!(0, s.readUint8)(g), interpolate: !!(0, s.readUint8)(g), caption: !!(0, s.readUint8)(g), printFlags: !!(0, s.readUint8)(g) }; }, (g, O) => { const C = O.printFlags; (0, o.writeUint8)(g, C.labels ? 1 : 0), (0, o.writeUint8)(g, C.cropMarks ? 1 : 0), (0, o.writeUint8)(g, C.colorBars ? 1 : 0), (0, o.writeUint8)(g, C.registrationMarks ? 1 : 0), (0, o.writeUint8)(g, C.negative ? 1 : 0), (0, o.writeUint8)(g, C.flip ? 1 : 0), (0, o.writeUint8)(g, C.interpolate ? 1 : 0), (0, o.writeUint8)(g, C.caption ? 1 : 0), (0, o.writeUint8)(g, C.printFlags ? 1 : 0); }), l(1034, g => g.copyrighted !== void 0, (g, O) => { O.copyrighted = !!(0, s.readUint8)(g); }, (g, O) => { (0, o.writeUint8)(g, O.copyrighted ? 1 : 0); }), l(1035, g => g.url !== void 0, (g, O, C) => { O.url = (0, s.readAsciiString)(g, C()); }, (g, O) => { (0, o.writeAsciiString)(g, O.url); }), n.MOCK_HANDLERS && l(1e4, g => g._ir10000 !== void 0, (g, O, C) => { O._ir10000 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir10000); }), n.MOCK_HANDLERS && l(1013, g => g._ir1013 !== void 0, (g, O, C) => { O._ir1013 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1013); }), n.MOCK_HANDLERS && l(1016, g => g._ir1016 !== void 0, (g, O, C) => { O._ir1016 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1016); }), l(1080, g => g.countInformation !== void 0, (g, O) => { const C = (0, a.readVersionAndDescriptor)(g); O.countInformation = C.countGroupList.map(V => ({ color: { r: V["Rd  "], g: V["Grn "], b: V["Bl  "] }, name: V["Nm  "], size: V["Rds "], fontSize: V.fontSize, visible: V.Vsbl, points: V.countObjectList.map(q => ({ x: q["X   "], y: q["Y   "] })) })); }, (g, O) => { const C = { Vrsn: 1, countGroupList: O.countInformation.map(V => ({ "Rd  ": V.color.r, "Grn ": V.color.g, "Bl  ": V.color.b, "Nm  ": V.name, "Rds ": V.size, fontSize: V.fontSize, Vsbl: V.visible, countObjectList: V.points.map(q => ({ "X   ": q.x, "Y   ": q.y })) })) }; (0, a.writeVersionAndDescriptor)(g, "", "Cnt ", C); }), l(1024, g => g.layerState !== void 0, (g, O) => O.layerState = (0, s.readUint16)(g), (g, O) => (0, o.writeUint16)(g, O.layerState)), l(1026, g => g.layersGroup !== void 0, (g, O, C) => {
                for (O.layersGroup = []; C() > 0;)
                    O.layersGroup.push((0, s.readUint16)(g));
            }, (g, O) => {
                for (const C of O.layersGroup)
                    (0, o.writeUint16)(g, C);
            }), l(1072, g => g.layerGroupsEnabledId !== void 0, (g, O, C) => {
                for (O.layerGroupsEnabledId = []; C() > 0;)
                    O.layerGroupsEnabledId.push((0, s.readUint8)(g));
            }, (g, O) => {
                for (const C of O.layerGroupsEnabledId)
                    (0, o.writeUint8)(g, C);
            }), l(1069, g => g.layerSelectionIds !== void 0, (g, O) => {
                let C = (0, s.readUint16)(g);
                for (O.layerSelectionIds = []; C--;)
                    O.layerSelectionIds.push((0, s.readUint32)(g));
            }, (g, O) => {
                (0, o.writeUint16)(g, O.layerSelectionIds.length);
                for (const C of O.layerSelectionIds)
                    (0, o.writeUint32)(g, C);
            }), l(1032, g => g.gridAndGuidesInformation !== void 0, (g, O) => {
                const C = (0, s.readUint32)(g), V = (0, s.readUint32)(g), q = (0, s.readUint32)(g), J = (0, s.readUint32)(g);
                if (C !== 1)
                    throw new Error(`Invalid 1032 resource version: ${C}`);
                O.gridAndGuidesInformation = { grid: { horizontal: V, vertical: q }, guides: [] };
                for (let fe = 0; fe < J; fe++)
                    O.gridAndGuidesInformation.guides.push({ location: (0, s.readUint32)(g) / 32, direction: (0, s.readUint8)(g) ? "horizontal" : "vertical" });
            }, (g, O) => {
                const C = O.gridAndGuidesInformation, V = C.grid || { horizontal: 576, vertical: 576 }, q = C.guides || [];
                (0, o.writeUint32)(g, 1), (0, o.writeUint32)(g, V.horizontal), (0, o.writeUint32)(g, V.vertical), (0, o.writeUint32)(g, q.length);
                for (const J of q)
                    (0, o.writeUint32)(g, J.location * 32), (0, o.writeUint8)(g, J.direction === "horizontal" ? 1 : 0);
            }), l(1065, g => g.layerComps !== void 0, (g, O) => {
                const C = (0, a.readVersionAndDescriptor)(g, !0);
                O.layerComps = { list: [] };
                for (const V of C.list)
                    O.layerComps.list.push({ id: V.compID, name: V["Nm  "], capturedInfo: V.capturedInfo }), "comment" in V && (O.layerComps.list[O.layerComps.list.length - 1].comment = V.comment);
                "lastAppliedComp" in C && (O.layerComps.lastApplied = C.lastAppliedComp);
            }, (g, O) => {
                const C = O.layerComps, V = { list: [] };
                for (const q of C.list) {
                    const J = {};
                    J._classID = "Comp", J["Nm  "] = q.name, "comment" in q && (J.comment = q.comment), J.compID = q.id, J.capturedInfo = q.capturedInfo, V.list.push(J);
                }
                "lastApplied" in C && (V.lastAppliedComp = C.lastApplied), (0, a.writeVersionAndDescriptor)(g, "", "CompList", V);
            }), n.MOCK_HANDLERS && l(1092, g => g._ir1092 !== void 0, (g, O, C) => { O._ir1092 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1092); });
            const x = ["normal", void 0, void 0, void 0, void 0, void 0, void 0, "multiply", "screen", void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, "difference"];
            l(1078, g => g.onionSkins !== void 0, (g, O) => { const C = (0, a.readVersionAndDescriptor)(g); O.onionSkins = { enabled: C.enab, framesBefore: C.numBefore, framesAfter: C.numAfter, frameSpacing: C.Spcn, minOpacity: C.minOpacity / 100, maxOpacity: C.maxOpacity / 100, blendMode: x[C.BlnM] || "normal" }; }, (g, O) => { const C = O.onionSkins, V = { Vrsn: 1, enab: C.enabled, numBefore: C.framesBefore, numAfter: C.framesAfter, Spcn: C.frameSpacing, minOpacity: C.minOpacity * 100 | 0, maxOpacity: C.maxOpacity * 100 | 0, BlnM: Math.max(0, x.indexOf(C.blendMode)) }; (0, a.writeVersionAndDescriptor)(g, "", "null", V); }), l(1075, g => g.timelineInformation !== void 0, (g, O) => { var C, V; const q = (0, a.readVersionAndDescriptor)(g); O.timelineInformation = { enabled: q.enab, frameStep: (0, a.frac)(q.frameStep), frameRate: q.frameRate, time: (0, a.frac)(q.time), duration: (0, a.frac)(q.duration), workInTime: (0, a.frac)(q.workInTime), workOutTime: (0, a.frac)(q.workOutTime), repeats: q.LCnt, hasMotion: q.hasMotion, globalTracks: (0, a.parseTrackList)(q.globalTrackList, !!g.logMissingFeatures) }, !((V = (C = q.audioClipGroupList) === null || C === void 0 ? void 0 : C.audioClipGroupList) === null || V === void 0) && V.length && (O.timelineInformation.audioClipGroups = q.audioClipGroupList.audioClipGroupList.map(J => ({ id: J.groupID, muted: J.muted, audioClips: J.audioClipList.map(({ clipID: fe, timeScope: Q, muted: re, audioLevel: me, frameReader: oe }) => ({ id: fe, start: (0, a.frac)(Q.Strt), duration: (0, a.frac)(Q.duration), inTime: (0, a.frac)(Q.inTime), outTime: (0, a.frac)(Q.outTime), muted: re, audioLevel: me, frameReader: { type: oe.frameReaderType, mediaDescriptor: oe.mediaDescriptor, link: { name: oe["Lnk "]["Nm  "], fullPath: oe["Lnk "].fullPath, relativePath: oe["Lnk "].relPath } } })) }))); }, (g, O) => { var C; const V = O.timelineInformation, q = { Vrsn: 1, enab: V.enabled, frameStep: V.frameStep, frameRate: V.frameRate, time: V.time, duration: V.duration, workInTime: V.workInTime, workOutTime: V.workOutTime, LCnt: V.repeats, globalTrackList: (0, a.serializeTrackList)(V.globalTracks), audioClipGroupList: { audioClipGroupList: (C = V.audioClipGroups) === null || C === void 0 ? void 0 : C.map(J => ({ groupID: J.id, muted: J.muted, audioClipList: J.audioClips.map(fe => ({ clipID: fe.id, timeScope: { Vrsn: 1, Strt: fe.start, duration: fe.duration, inTime: fe.inTime, outTime: fe.outTime }, frameReader: { frameReaderType: fe.frameReader.type, descVersion: 1, "Lnk ": { descVersion: 1, "Nm  ": fe.frameReader.link.name, fullPath: fe.frameReader.link.fullPath, relPath: fe.frameReader.link.relativePath }, mediaDescriptor: fe.frameReader.mediaDescriptor }, muted: fe.muted, audioLevel: fe.audioLevel })) })) }, hasMotion: V.hasMotion }; (0, a.writeVersionAndDescriptor)(g, "", "null", q, "anim"); }), l(1076, g => g.sheetDisclosure !== void 0, (g, O) => { const C = (0, a.readVersionAndDescriptor)(g); O.sheetDisclosure = {}, C.sheetTimelineOptions && (O.sheetDisclosure.sheetTimelineOptions = C.sheetTimelineOptions.map(V => ({ sheetID: V.sheetID, sheetDisclosed: V.sheetDisclosed, lightsDisclosed: V.lightsDisclosed, meshesDisclosed: V.meshesDisclosed, materialsDisclosed: V.materialsDisclosed }))); }, (g, O) => { const C = O.sheetDisclosure, V = { Vrsn: 1 }; C.sheetTimelineOptions && (V.sheetTimelineOptions = C.sheetTimelineOptions.map(q => ({ Vrsn: 2, sheetID: q.sheetID, sheetDisclosed: q.sheetDisclosed, lightsDisclosed: q.lightsDisclosed, meshesDisclosed: q.meshesDisclosed, materialsDisclosed: q.materialsDisclosed }))), (0, a.writeVersionAndDescriptor)(g, "", "null", V); }), l(1054, g => g.urlsList !== void 0, (g, O) => {
                const C = (0, s.readUint32)(g);
                O.urlsList = [];
                for (let V = 0; V < C; V++) {
                    if ((0, s.readSignature)(g) !== "slic" && g.throwForMissingFeatures)
                        throw new Error("Unknown long");
                    const J = (0, s.readUint32)(g), fe = (0, s.readUnicodeString)(g);
                    O.urlsList.push({ id: J, url: fe, ref: "slice" });
                }
            }, (g, O) => {
                const C = O.urlsList;
                (0, o.writeUint32)(g, C.length);
                for (let V = 0; V < C.length; V++)
                    (0, o.writeSignature)(g, "slic"), (0, o.writeUint32)(g, C[V].id), (0, o.writeUnicodeString)(g, C[V].url);
            });
            function E(g) { return { "Top ": g.top, Left: g.left, Btom: g.bottom, Rght: g.right }; }
            function M(g) { return { top: g["Top "], left: g.Left, bottom: g.Btom, right: g.Rght }; }
            function S(g, O) { return g[Math.max(0, Math.min(g.length - 1, O))]; }
            const I = ["autoGenerated", "layer", "userGenerated"], U = ["noImage", "image"], Z = ["default"];
            l(1050, g => g.slices ? g.slices.length : 0, (g, O) => {
                const C = (0, s.readUint32)(g);
                if (C === 6) {
                    O.slices || (O.slices = []);
                    const V = (0, s.readInt32)(g), q = (0, s.readInt32)(g), J = (0, s.readInt32)(g), fe = (0, s.readInt32)(g), Q = (0, s.readUnicodeString)(g), re = (0, s.readUint32)(g);
                    O.slices.push({ bounds: { top: V, left: q, bottom: J, right: fe }, groupName: Q, slices: [] });
                    const me = O.slices[O.slices.length - 1].slices;
                    for (let be = 0; be < re; be++) {
                        const ye = (0, s.readUint32)(g), xe = (0, s.readUint32)(g), _e = S(I, (0, s.readUint32)(g)), Fe = _e == "layer" ? (0, s.readUint32)(g) : 0, Oe = (0, s.readUnicodeString)(g), Pe = S(U, (0, s.readUint32)(g)), Te = (0, s.readInt32)(g), se = (0, s.readInt32)(g), ge = (0, s.readInt32)(g), Ee = (0, s.readInt32)(g), Ae = (0, s.readUnicodeString)(g), Ce = (0, s.readUnicodeString)(g), Me = (0, s.readUnicodeString)(g), P = (0, s.readUnicodeString)(g), $ = !!(0, s.readUint8)(g), Y = (0, s.readUnicodeString)(g), ue = S(Z, (0, s.readUint32)(g)), pe = S(Z, (0, s.readUint32)(g)), ce = (0, s.readUint8)(g), t = (0, s.readUint8)(g), y = (0, s.readUint8)(g), b = (0, s.readUint8)(g), R = ce + t + y + b === 0 ? "none" : ce === 0 ? "matte" : "color";
                        me.push({ id: ye, groupId: xe, origin: _e, associatedLayerId: Fe, name: Oe, target: Ce, message: Me, altTag: P, cellTextIsHTML: $, cellText: Y, horizontalAlignment: ue, verticalAlignment: pe, type: Pe, url: Ae, bounds: { top: se, left: Te, bottom: Ee, right: ge }, backgroundColorType: R, backgroundColor: { r: t, g: y, b, a: ce } });
                    }
                    (0, a.readVersionAndDescriptor)(g).slices.forEach(be => { const ye = me.find(xe => be.sliceID == xe.id); ye && (ye.topOutset = be.topOutset, ye.leftOutset = be.leftOutset, ye.bottomOutset = be.bottomOutset, ye.rightOutset = be.rightOutset); });
                }
                else if (C === 7 || C === 8) {
                    const V = (0, a.readVersionAndDescriptor)(g);
                    O.slices || (O.slices = []), O.slices.push({ groupName: V.baseName, bounds: M(V.bounds), slices: V.slices.map(q => Object.assign(Object.assign({}, q["Nm  "] ? { name: q["Nm  "] } : {}), { id: q.sliceID, groupId: q.groupID, associatedLayerId: 0, origin: a.ESliceOrigin.decode(q.origin), type: a.ESliceType.decode(q.Type), bounds: M(q.bounds), url: q.url, target: q.null, message: q.Msge, altTag: q.altTag, cellTextIsHTML: q.cellTextIsHTML, cellText: q.cellText, horizontalAlignment: a.ESliceHorzAlign.decode(q.horzAlign), verticalAlignment: a.ESliceVertAlign.decode(q.vertAlign), backgroundColorType: a.ESliceBGColorType.decode(q.bgColorType), backgroundColor: q.bgColor ? { r: q.bgColor["Rd  "], g: q.bgColor["Grn "], b: q.bgColor["Bl  "], a: q.bgColor.alpha } : { r: 0, g: 0, b: 0, a: 0 }, topOutset: q.topOutset || 0, leftOutset: q.leftOutset || 0, bottomOutset: q.bottomOutset || 0, rightOutset: q.rightOutset || 0 })) });
                }
                else
                    throw new Error(`Invalid slices version (${C})`);
            }, (g, O, C) => {
                const { bounds: V, groupName: q, slices: J } = O.slices[C];
                (0, o.writeUint32)(g, 6), (0, o.writeInt32)(g, V.top), (0, o.writeInt32)(g, V.left), (0, o.writeInt32)(g, V.bottom), (0, o.writeInt32)(g, V.right), (0, o.writeUnicodeString)(g, q), (0, o.writeUint32)(g, J.length);
                for (let Q = 0; Q < J.length; Q++) {
                    const re = J[Q];
                    let { a: me, r: oe, g: be, b: ye } = re.backgroundColor;
                    re.backgroundColorType === "none" ? me = oe = be = ye = 0 : re.backgroundColorType === "matte" && (me = 0, oe = be = ye = 255), (0, o.writeUint32)(g, re.id), (0, o.writeUint32)(g, re.groupId), (0, o.writeUint32)(g, I.indexOf(re.origin)), re.origin === "layer" && (0, o.writeUint32)(g, re.associatedLayerId), (0, o.writeUnicodeString)(g, re.name || ""), (0, o.writeUint32)(g, U.indexOf(re.type)), (0, o.writeInt32)(g, re.bounds.left), (0, o.writeInt32)(g, re.bounds.top), (0, o.writeInt32)(g, re.bounds.right), (0, o.writeInt32)(g, re.bounds.bottom), (0, o.writeUnicodeString)(g, re.url), (0, o.writeUnicodeString)(g, re.target), (0, o.writeUnicodeString)(g, re.message), (0, o.writeUnicodeString)(g, re.altTag), (0, o.writeUint8)(g, re.cellTextIsHTML ? 1 : 0), (0, o.writeUnicodeString)(g, re.cellText), (0, o.writeUint32)(g, Z.indexOf(re.horizontalAlignment)), (0, o.writeUint32)(g, Z.indexOf(re.verticalAlignment)), (0, o.writeUint8)(g, me), (0, o.writeUint8)(g, oe), (0, o.writeUint8)(g, be), (0, o.writeUint8)(g, ye);
                }
                const fe = { bounds: E(V), slices: [] };
                J.forEach(Q => {
                    const re = Object.assign(Object.assign({ sliceID: Q.id, groupID: Q.groupId, origin: a.ESliceOrigin.encode(Q.origin), Type: a.ESliceType.encode(Q.type), bounds: E(Q.bounds) }, Q.name ? { "Nm  ": Q.name } : {}), { url: Q.url, null: Q.target, Msge: Q.message, altTag: Q.altTag, cellTextIsHTML: Q.cellTextIsHTML, cellText: Q.cellText, horzAlign: a.ESliceHorzAlign.encode(Q.horizontalAlignment), vertAlign: a.ESliceVertAlign.encode(Q.verticalAlignment), bgColorType: a.ESliceBGColorType.encode(Q.backgroundColorType) });
                    if (Q.backgroundColorType === "color") {
                        const { r: me, g: oe, b: be, a: ye } = Q.backgroundColor;
                        re.bgColor = { "Rd  ": me, "Grn ": oe, "Bl  ": be, alpha: ye };
                    }
                    re.topOutset = Q.topOutset || 0, re.leftOutset = Q.leftOutset || 0, re.bottomOutset = Q.bottomOutset || 0, re.rightOutset = Q.rightOutset || 0, fe.slices.push(re);
                }), (0, a.writeVersionAndDescriptor)(g, "", "null", fe, "slices");
            }), l(1064, g => g.pixelAspectRatio !== void 0, (g, O) => {
                if ((0, s.readUint32)(g) > 2)
                    throw new Error("Invalid pixelAspectRatio version");
                O.pixelAspectRatio = { aspect: (0, s.readFloat64)(g) };
            }, (g, O) => { (0, o.writeUint32)(g, 2), (0, o.writeFloat64)(g, O.pixelAspectRatio.aspect); }), l(1041, g => g.iccUntaggedProfile !== void 0, (g, O) => { O.iccUntaggedProfile = !!(0, s.readUint8)(g); }, (g, O) => { (0, o.writeUint8)(g, O.iccUntaggedProfile ? 1 : 0); }), n.MOCK_HANDLERS && l(1039, g => g._ir1039 !== void 0, (g, O, C) => { O._ir1039 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1039); }), l(1044, g => g.idsSeedNumber !== void 0, (g, O) => O.idsSeedNumber = (0, s.readUint32)(g), (g, O) => (0, o.writeUint32)(g, O.idsSeedNumber)), l(1036, g => g.thumbnail !== void 0 || g.thumbnailRaw !== void 0, (g, O, C) => {
                const V = (0, s.readUint32)(g), q = (0, s.readUint32)(g), J = (0, s.readUint32)(g);
                (0, s.readUint32)(g), (0, s.readUint32)(g), (0, s.readUint32)(g);
                const fe = (0, s.readUint16)(g), Q = (0, s.readUint16)(g);
                if (V !== 1 || fe !== 24 || Q !== 1) {
                    g.logMissingFeatures && g.log(`Invalid thumbnail data (format: ${V}, bitsPerPixel: ${fe}, planes: ${Q})`), (0, s.skipBytes)(g, C());
                    return;
                }
                const re = C(), me = (0, s.readBytes)(g, re);
                g.useRawThumbnail ? O.thumbnailRaw = { width: q, height: J, data: me } : me.byteLength && (O.thumbnail = (0, n.createCanvasFromData)(me));
            }, (g, O) => {
                var C;
                let V = 0, q = 0, J = new Uint8Array(0);
                if (O.thumbnailRaw)
                    V = O.thumbnailRaw.width, q = O.thumbnailRaw.height, J = O.thumbnailRaw.data;
                else
                    try {
                        const be = (C = O.thumbnail.toDataURL("image/jpeg", 1)) === null || C === void 0 ? void 0 : C.substring(23);
                        be && (J = (0, r.toByteArray)(be), V = O.thumbnail.width, q = O.thumbnail.height);
                    }
                    catch { }
                const fe = 24, Q = Math.floor((V * fe + 31) / 32) * 4, re = 1, me = Q * q * re, oe = J.length;
                (0, o.writeUint32)(g, 1), (0, o.writeUint32)(g, V), (0, o.writeUint32)(g, q), (0, o.writeUint32)(g, Q), (0, o.writeUint32)(g, me), (0, o.writeUint32)(g, oe), (0, o.writeUint16)(g, fe), (0, o.writeUint16)(g, re), (0, o.writeBytes)(g, J);
            }), l(1057, g => g.versionInfo !== void 0, (g, O, C) => {
                if ((0, s.readUint32)(g) !== 1)
                    throw new Error("Invalid versionInfo version");
                O.versionInfo = { hasRealMergedData: !!(0, s.readUint8)(g), writerName: (0, s.readUnicodeString)(g), readerName: (0, s.readUnicodeString)(g), fileVersion: (0, s.readUint32)(g) }, (0, s.skipBytes)(g, C());
            }, (g, O) => { const C = O.versionInfo; (0, o.writeUint32)(g, 1), (0, o.writeUint8)(g, C.hasRealMergedData ? 1 : 0), (0, o.writeUnicodeString)(g, C.writerName), (0, o.writeUnicodeString)(g, C.readerName), (0, o.writeUint32)(g, C.fileVersion); }), n.MOCK_HANDLERS && l(1058, g => g._ir1058 !== void 0, (g, O, C) => { O._ir1058 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1058); }), l(7e3, g => g.imageReadyVariables !== void 0, (g, O, C) => { O.imageReadyVariables = m(g, C()); }, (g, O) => { _(g, O.imageReadyVariables); }), l(7001, g => g.imageReadyDataSets !== void 0, (g, O, C) => { O.imageReadyDataSets = m(g, C()); }, (g, O) => { _(g, O.imageReadyDataSets); }), l(1088, g => g.pathSelectionState !== void 0, (g, O, C) => { const V = (0, a.readVersionAndDescriptor)(g); O.pathSelectionState = V.null; }, (g, O) => { const C = { null: O.pathSelectionState }; (0, a.writeVersionAndDescriptor)(g, "", "null", C); }), n.MOCK_HANDLERS && l(1025, g => g._ir1025 !== void 0, (g, O, C) => { O._ir1025 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir1025); });
            const W = (0, n.createEnum)("FrmD", "auto", { auto: "Auto", none: "None", dispose: "Disp" });
            l(4e3, g => g.animations !== void 0, (g, O, C) => {
                const V = (0, s.readSignature)(g);
                if (V === "mani")
                    (0, s.checkSignature)(g, "IRFR"), (0, s.readSection)(g, 1, q => {
                        for (; q() > 0;) {
                            (0, s.checkSignature)(g, "8BIM");
                            const J = (0, s.readSignature)(g);
                            (0, s.readSection)(g, 1, fe => {
                                if (J === "AnDs") {
                                    const Q = (0, a.readVersionAndDescriptor)(g);
                                    O.animations = { frames: Q.FrIn.map(re => ({ id: re.FrID, delay: (re.FrDl || 0) / 100, dispose: re.FrDs ? W.decode(re.FrDs) : "auto" })), animations: Q.FSts.map(re => ({ id: re.FsID, frames: re.FsFr, repeats: re.LCnt, activeFrame: re.AFrm || 0 })) };
                                }
                                else if (J === "Roll") {
                                    const Q = (0, s.readBytes)(g, fe());
                                    g.logDevFeatures && g.log("#4000 Roll", Q);
                                }
                                else
                                    g.logMissingFeatures && g.log("Unhandled subsection in #4000", J);
                            });
                        }
                    });
                else if (V === "mopt") {
                    const q = (0, s.readBytes)(g, C());
                    g.logDevFeatures && g.log("#4000 mopt", q);
                }
                else
                    g.logMissingFeatures && g.log("Unhandled key in #4000:", V);
            }, (g, O) => {
                O.animations && ((0, o.writeSignature)(g, "mani"), (0, o.writeSignature)(g, "IRFR"), (0, o.writeSection)(g, 1, () => {
                    (0, o.writeSignature)(g, "8BIM"), (0, o.writeSignature)(g, "AnDs"), (0, o.writeSection)(g, 1, () => {
                        const C = { FrIn: [], FSts: [] };
                        for (let V = 0; V < O.animations.frames.length; V++) {
                            const q = O.animations.frames[V], J = { FrID: q.id };
                            q.delay && (J.FrDl = q.delay * 100 | 0), J.FrDs = W.encode(q.dispose), C.FrIn.push(J);
                        }
                        for (let V = 0; V < O.animations.animations.length; V++) {
                            const q = O.animations.animations[V], J = { FsID: q.id, AFrm: q.activeFrame | 0, FsFr: q.frames, LCnt: q.repeats | 0 };
                            C.FSts.push(J);
                        }
                        (0, a.writeVersionAndDescriptor)(g, "", "null", C);
                    });
                }));
            }), n.MOCK_HANDLERS && l(4001, g => g._ir4001 !== void 0, (g, O, C) => {
                if (n.MOCK_HANDLERS) {
                    O._ir4001 = (0, s.readBytes)(g, C());
                    return;
                }
                const V = (0, s.readSignature)(g);
                if (V === "mfri") {
                    if ((0, s.readUint32)(g) !== 2)
                        throw new Error("Invalid mfri version");
                    const J = (0, s.readUint32)(g), fe = (0, s.readBytes)(g, J);
                    g.logDevFeatures && g.log("mfri", fe);
                }
                else if (V === "mset") {
                    const q = (0, a.readVersionAndDescriptor)(g);
                    g.logDevFeatures && g.log("mset", q);
                }
                else
                    g.logMissingFeatures && g.log("Unhandled key in #4001", V);
            }, (g, O) => { (0, o.writeBytes)(g, O._ir4001); }), n.MOCK_HANDLERS && l(4002, g => g._ir4002 !== void 0, (g, O, C) => { O._ir4002 = (0, s.readBytes)(g, C()); }, (g, O) => { (0, o.writeBytes)(g, O._ir4002); });
        })(ii)), ii;
    }
    var rr;
    function Xt() {
        return rr || (rr = 1, (function (e) {
            var r = cn && cn.__rest || function (v, H) {
                var we = {};
                for (var he in v)
                    Object.prototype.hasOwnProperty.call(v, he) && H.indexOf(he) < 0 && (we[he] = v[he]);
                if (v != null && typeof Object.getOwnPropertySymbols == "function")
                    for (var p = 0, he = Object.getOwnPropertySymbols(v); p < he.length; p++)
                        H.indexOf(he[p]) < 0 && Object.prototype.propertyIsEnumerable.call(v, he[p]) && (we[he[p]] = v[he[p]]);
                return we;
            };
            Object.defineProperty(e, "__esModule", { value: !0 }), e.supportedColorModes = void 0, e.createReader = h, e.warnOrThrow = c, e.readUint8 = u, e.peekUint8 = d, e.readInt16 = f, e.readUint16 = m, e.readUint16LE = _, e.readInt32 = k, e.readInt32LE = A, e.readUint32 = B, e.readFloat32 = N, e.readFloat64 = x, e.readFixedPoint32 = E, e.readFixedPointPath32 = M, e.readBytes = S, e.readSignature = I, e.validSignatureAt = U, e.readPascalString = Z, e.readUnicodeString = W, e.readUnicodeStringWithLength = g, e.readUnicodeStringWithLengthLE = O, e.readAsciiString = C, e.skipBytes = V, e.checkSignature = q, e.readPsd = Q, e.readLayerInfo = re, e.getCompositeImageData = Oe, e.getCompositeCanvas = Pe, e.getLayerImageData = Te, e.getLayerMaskImageData = se, e.getLayerRealMaskImageData = ge, e.getLayerCanvas = Ee, e.getLayerMaskCanvas = Ae, e.getLayerRealMaskCanvas = Ce, e.decodeLayerPixels = $, e.readGlobalLayerMaskInfo = t, e.readAdditionalLayerInfo = j, e.readDataZip = de, e.readDataRLE = F, e.readSection = ae, e.readColor = Ie, e.readPattern = ve;
            const s = Yi(), o = Ht(), n = si(), i = ir();
            e.supportedColorModes = [0, 1, 3, 2];
            const a = ["bitmap", "grayscale", "indexed", "RGB", "CMYK", "", "", "multichannel", "duotone", "lab"];
            function l(v) {
                const H = v.width * v.height * 4;
                for (let we = 0; we < H; we += 4) {
                    const he = v.data[we];
                    v.data[we + 1] = he, v.data[we + 2] = he;
                }
            }
            function h(v, H, we) { return { view: new DataView(v, H, we), offset: 0, strict: !1, debug: !1, large: !1, globalAlpha: !1, log: console.log }; }
            function c(v, H) {
                if (v.strict)
                    throw new Error(H);
                v.debug && v.log(H);
            }
            function u(v) { return v.offset += 1, v.view.getUint8(v.offset - 1); }
            function d(v) { return v.view.getUint8(v.offset); }
            function f(v) { return v.offset += 2, v.view.getInt16(v.offset - 2, !1); }
            function m(v) { return v.offset += 2, v.view.getUint16(v.offset - 2, !1); }
            function _(v) { return v.offset += 2, v.view.getUint16(v.offset - 2, !0); }
            function k(v) { return v.offset += 4, v.view.getInt32(v.offset - 4, !1); }
            function A(v) { return v.offset += 4, v.view.getInt32(v.offset - 4, !0); }
            function B(v) { return v.offset += 4, v.view.getUint32(v.offset - 4, !1); }
            function N(v) { return v.offset += 4, v.view.getFloat32(v.offset - 4, !1); }
            function x(v) { return v.offset += 8, v.view.getFloat64(v.offset - 8, !1); }
            function E(v) { return k(v) / 65536; }
            function M(v) { return k(v) / (1 << 24); }
            function S(v, H) {
                const we = v.view.byteOffset + v.offset;
                if (v.offset += H, we + H > v.view.buffer.byteLength) {
                    if (c(v, "Reading bytes exceeding buffer length"), H > 100 * 1024 * 1024)
                        throw new Error("Reading past end of file");
                    const he = new Uint8Array(H), p = Math.min(H, v.view.byteLength - we);
                    return p > 0 && he.set(new Uint8Array(v.view.buffer, we, p)), he;
                }
                else
                    return new Uint8Array(v.view.buffer, we, H);
            }
            function I(v) { return J(v, 4); }
            function U(v, H) { const we = String.fromCharCode(v.view.getUint8(H)) + String.fromCharCode(v.view.getUint8(H + 1)) + String.fromCharCode(v.view.getUint8(H + 2)) + String.fromCharCode(v.view.getUint8(H + 3)); return we == "8BIM" || we == "8B64"; }
            function Z(v, H) {
                let we = u(v);
                const he = we ? J(v, we) : "";
                for (; ++we % H;)
                    v.offset++;
                return he;
            }
            function W(v) { const H = B(v); return g(v, H); }
            function g(v, H) {
                let we = "";
                for (; H--;) {
                    const he = m(v);
                    (he || H > 0) && (we += String.fromCharCode(he));
                }
                return we;
            }
            function O(v, H) {
                let we = "";
                for (; H--;) {
                    const he = _(v);
                    (he || H > 0) && (we += String.fromCharCode(he));
                }
                return we;
            }
            function C(v, H) {
                let we = "";
                for (; H--;)
                    we += String.fromCharCode(u(v));
                return we;
            }
            function V(v, H) { v.offset += H; }
            function q(v, H, we) {
                const he = v.offset, p = I(v);
                if (p !== H && p !== we)
                    throw new Error(`Invalid signature: '${p}' at 0x${he.toString(16)}`);
            }
            function J(v, H) {
                const we = S(v, H);
                let he = "";
                for (let p = 0; p < we.length; p++)
                    he += String.fromCharCode(we[p]);
                return he;
            }
            function fe(v) { return v === "8BIM" || v === "MeSa" || v === "AgHg" || v === "PHUT" || v === "DCSR"; }
            function Q(v, H = {}) {
                var we;
                q(v, "8BPS");
                const he = m(v);
                if (he !== 1 && he !== 2)
                    throw new Error(`Invalid PSD file version: ${he}`);
                V(v, 6);
                const p = m(v), te = B(v), T = B(v), ie = m(v), ne = m(v), ke = he === 1 ? 3e4 : 3e5;
                if (T > ke || te > ke)
                    throw new Error(`Invalid size: ${T}x${te}`);
                if (p > 16)
                    throw new Error(`Invalid channel count: ${p}`);
                if (![1, 8, 16, 32].includes(ie))
                    throw new Error(`Invalid bitsPerChannel: ${ie}`);
                if (e.supportedColorModes.indexOf(ne) === -1)
                    throw new Error(`Color mode not supported: ${(we = a[ne]) !== null && we !== void 0 ? we : ne}`);
                const Re = { width: T, height: te, channels: p, bitsPerChannel: ie, colorMode: ne };
                Object.assign(v, H), v.large = he === 2, v.globalAlpha = !1, "totalMemoryLimit" in v || (v.totalMemoryLimit = 2 * 1024 * 1024 * 1024), ae(v, 1, Ve => {
                    if (Ve()) {
                        if (ne === 2) {
                            if (Ve() != 768)
                                throw new Error("Invalid color palette size");
                            Re.palette = [];
                            for (let ze = 0; ze < 256; ze++)
                                Re.palette.push({ r: u(v), g: 0, b: 0 });
                            for (let ze = 0; ze < 256; ze++)
                                Re.palette[ze].g = u(v);
                            for (let ze = 0; ze < 256; ze++)
                                Re.palette[ze].b = u(v);
                        }
                        V(v, Ve());
                    }
                });
                const Se = {};
                ae(v, 1, Ve => {
                    for (; Ve() > 0;) {
                        b(v, fe);
                        const ze = m(v);
                        Z(v, 2), ae(v, 2, Xe => {
                            const Je = i.resourceHandlersMap[ze], st = ze === 1036 && !!v.skipThumbnail;
                            if (Je && !st)
                                try {
                                    Je.read(v, Se, Xe);
                                }
                                catch (jt) {
                                    if (v.throwForMissingFeatures)
                                        throw jt;
                                    V(v, Xe());
                                }
                            else
                                V(v, Xe());
                        });
                    }
                });
                const { layersGroup: Le, layerGroupsEnabledId: je } = Se, Be = r(Se, ["layersGroup", "layerGroupsEnabledId"]);
                Object.keys(Be).length && (Re.imageResources = Be), ae(v, 1, Ve => {
                    if (ae(v, 2, ze => { re(v, Re, Se), V(v, ze()); }, void 0, v.large), Ve() > 0) {
                        const ze = t(v);
                        ze && (Re.globalLayerMaskInfo = ze);
                    }
                    else
                        V(v, Ve());
                    for (; Ve() > 0;) {
                        for (; Ve() && d(v) === 0;)
                            V(v, 1);
                        Ve() >= 12 ? j(v, Re, Re, Se) : V(v, Ve());
                    }
                }, void 0, v.large);
                const We = Re.children && Re.children.length;
                if (!(v.skipCompositeImageData && (v.skipLayerImageData || We)))
                    if (v.useRawData)
                        Re.rawCompositeData = new Uint8Array(v.view.buffer, v.view.byteOffset + v.offset);
                    else {
                        const Ve = le(v, Re);
                        v.useImageData ? Re.imageData = Ve : Re.canvas = (0, o.imageDataToCanvas)(Ve);
                    }
                return Re;
            }
            function re(v, H, we) {
                var he, p;
                const { layersGroup: te = [], layerGroupsEnabledId: T = [] } = we;
                let ie = f(v);
                ie < 0 && (v.globalAlpha = !0, ie = -ie);
                const ne = [], ke = [];
                for (let Se = 0; Se < ie; Se++) {
                    const { layer: Le, channels: je } = me(v, H, we);
                    te[Se] !== void 0 && (Le.linkGroup = te[Se]), T[Se] !== void 0 && (Le.linkGroupEnabled = !!T[Se]), ne.push(Le), ke.push(je);
                }
                for (let Se = 0; Se < ie; Se++)
                    _e(v, H, ne[Se], ke[Se]);
                H.children || (H.children = []);
                const Re = [H];
                for (let Se = ne.length - 1; Se >= 0; Se--) {
                    const Le = ne[Se], je = Le.sectionDivider ? Le.sectionDivider.type : 0;
                    je === 1 || je === 2 ? (Le.opened = je === 1, Le.children = [], !((he = Le.sectionDivider) === null || he === void 0) && he.key && (Le.blendMode = (p = o.toBlendMode[Le.sectionDivider.key]) !== null && p !== void 0 ? p : Le.blendMode), Re[Re.length - 1].children.unshift(Le), Re.push(Le)) : je === 3 ? Re.pop() : Re[Re.length - 1].children.unshift(Le);
                }
            }
            function me(v, H, we) {
                const he = {};
                if (he.top = k(v), he.left = k(v), he.bottom = k(v), he.right = k(v), !oe(he, v))
                    throw new Error("Invalid layer size");
                const p = m(v), te = [];
                for (let ne = 0; ne < p; ne++) {
                    let ke = f(v), Re = B(v);
                    if (v.large) {
                        if (Re !== 0)
                            throw new Error("Sizes larger than 4GB are not supported");
                        Re = B(v);
                    }
                    te.push({ id: ke, length: Re });
                }
                q(v, "8BIM");
                const T = I(v);
                if (!o.toBlendMode[T])
                    throw new Error(`Invalid blend mode: '${T}'`);
                he.blendMode = o.toBlendMode[T], he.opacity = u(v) / 255, he.clipping = u(v) === 1;
                const ie = u(v);
                return he.transparencyProtected = (ie & 1) !== 0, he.hidden = (ie & 2) !== 0, ie & 32 && (he.effectsOpen = !0), V(v, 1), ae(v, 1, ne => {
                    be(v, he);
                    const ke = xe(v);
                    for (ke && (he.blendingRanges = ke), he.name = Z(v, 1); ne() > 4 && !U(v, v.offset);)
                        v.offset++;
                    for (; ne() >= 12;)
                        j(v, he, H, we);
                    V(v, ne());
                }), { layer: he, channels: te };
            }
            function oe(v, H) { const we = (v.right || 0) - (v.left || 0), he = (v.bottom || 0) - (v.top || 0), p = H.large ? 3e5 : 3e4; return we >= 0 && he >= 0 && we <= p && he <= p; }
            function be(v, H) {
                return ae(v, 1, we => {
                    if (!we())
                        return;
                    const he = {};
                    if (H.mask = he, he.top = k(v), he.left = k(v), he.bottom = k(v), he.right = k(v), !oe(he, v))
                        throw new Error("Invalid mask size");
                    he.defaultColor = u(v);
                    const p = u(v);
                    if (he.positionRelativeToLayer = (p & 1) !== 0, he.disabled = (p & 2) !== 0, he.fromVectorData = (p & 8) !== 0, we() >= 18) {
                        const te = {};
                        H.realMask = te;
                        const T = u(v);
                        if (te.positionRelativeToLayer = (T & 1) !== 0, te.disabled = (T & 2) !== 0, te.fromVectorData = (T & 8) !== 0, te.defaultColor = u(v), te.top = k(v), te.left = k(v), te.bottom = k(v), te.right = k(v), !oe(te, v))
                            throw new Error("Invalid realMask size");
                    }
                    if (p & 16) {
                        const te = u(v);
                        te & 1 && (he.userMaskDensity = u(v) / 255), te & 2 && (he.userMaskFeather = x(v)), te & 4 && (he.vectorMaskDensity = u(v) / 255), te & 8 && (he.vectorMaskFeather = x(v));
                    }
                    V(v, we());
                });
            }
            function ye(v) { return [u(v), u(v), u(v), u(v)]; }
            function xe(v) {
                return ae(v, 1, H => {
                    const we = ye(v), he = ye(v), p = [];
                    for (; H() > 0;) {
                        const te = ye(v), T = ye(v);
                        p.push({ sourceRange: te, destRange: T });
                    }
                    return { compositeGrayBlendSource: we, compositeGraphBlendDestinationRange: he, ranges: p };
                });
            }
            function _e(v, H, we, he) {
                if (v.skipLayerImageData)
                    return;
                const { colorMode: p = 3, bitsPerChannel: te = 8 } = H;
                we.rawData = { colorMode: p, bitsPerChannel: te, channels: [], large: v.large };
                for (const T of he) {
                    const ie = v.offset;
                    let ne = 0, ke;
                    if (T.length === 1)
                        throw new Error("Invalid channel length");
                    if (T.length) {
                        if (ne = m(v), ne > 3 && (v.offset -= 1, ne = m(v)), ne > 3 && (v.offset -= 3, ne = m(v)), ne > 3)
                            throw new Error(`Invalid compression: ${ne}`);
                        T.length > 2 && (ke = S(v, T.length - 2));
                    }
                    v.offset = ie + T.length, we.rawData.channels.push({ id: T.id, compression: ne, data: ke });
                }
                v.useRawData || Y(we, v);
            }
            function Fe({ data: v }, H) {
                const we = v instanceof Float32Array ? 1 : v instanceof Uint16Array ? 65535 : 255, he = (H ? 4 : 3) | 0, p = v.length | 0, te = (H ? 5 : 4) | 0;
                for (let T = he; T < p; T = T + te | 0)
                    v[T] = we;
            }
            function Oe(v) {
                const H = v.rawCompositeData;
                if (!H)
                    return;
                const we = h(H.buffer, H.byteOffset, H.byteLength);
                return le(we, v);
            }
            function Pe(v) { return Me(Oe(v)); }
            function Te(v) { return pe(v, ue.Layer, !1, void 0); }
            function se(v) { return pe(v, ue.Mask, !1, void 0); }
            function ge(v) { return pe(v, ue.RealMask, !1, void 0); }
            function Ee(v) { return Me(Te(v)); }
            function Ae(v) { return Me(se(v)); }
            function Ce(v) { return Me(ge(v)); }
            function Me(v) { return v && (0, o.imageDataToCanvas)(v); }
            function P(v, H, we) { H && (we ? v.imageData = H : v.canvas = (0, o.imageDataToCanvas)(H)); }
            function $(v, H) { Y(v, { useImageData: H }); }
            function Y(v, H) {
                var we, he, p;
                let { throwForMissingFeatures: te, useImageData: T } = H;
                const ie = pe(v, ue.Layer, te, H.totalMemoryLimit);
                if (P(v, ie, T), H.totalMemoryLimit !== void 0 && (H.totalMemoryLimit -= (we = ie?.data.byteLength) !== null && we !== void 0 ? we : 0), v.mask) {
                    const ne = pe(v, ue.Mask, te, H.totalMemoryLimit);
                    P(v.mask, ne, T), H.totalMemoryLimit !== void 0 && (H.totalMemoryLimit -= (he = ne?.data.byteLength) !== null && he !== void 0 ? he : 0);
                }
                if (v.realMask) {
                    const ne = pe(v, ue.RealMask, te, H.totalMemoryLimit);
                    P(v.realMask, ne, T), H.totalMemoryLimit !== void 0 && (H.totalMemoryLimit -= (p = ne?.data.byteLength) !== null && p !== void 0 ? p : 0);
                }
                delete v.rawData;
            }
            var ue;
            (function (v) { v[v.Layer = 0] = "Layer", v[v.Mask = 1] = "Mask", v[v.RealMask = 2] = "RealMask"; })(ue || (ue = {}));
            function pe(v, H, we, he) {
                if (!v.rawData)
                    return;
                const { colorMode: p, bitsPerChannel: te, channels: T, large: ie } = v.rawData, ne = Math.max(0, (v.right || 0) - (v.left || 0)), ke = Math.max(0, (v.bottom || 0) - (v.top || 0)), Re = p === 4;
                let Se, Le, je = !1;
                if (ne && ke && H === ue.Layer)
                    if (Re) {
                        if (te !== 8)
                            throw new Error("bitsPerChannel Not supproted");
                        Se = { width: ne, height: ke, data: new Uint8ClampedArray(ne * ke * 5) };
                    }
                    else
                        Se = K(ne, ke, te, 4, he);
                o.RAW_IMAGE_DATA && (v.imageDataRaw = [], v.imageDataRawCompression = []);
                for (const { id: Be, compression: We, data: Ne } of T) {
                    if (!Ne)
                        continue;
                    const Ve = h(Ne.buffer, Ne.byteOffset, Ne.byteLength);
                    if (Be === -2 || Be === -3) {
                        if (Be === -2 && H !== ue.Mask || Be === -3 && H !== ue.RealMask)
                            continue;
                        const ze = Be === -2 ? v.mask : v.realMask;
                        if (!ze)
                            throw new Error(`Missing layer ${Be === -2 ? "mask" : "real mask"} data`);
                        const Xe = Math.max(0, (ze.right || 0) - (ze.left || 0)), Je = Math.max(0, (ze.bottom || 0) - (ze.top || 0));
                        Xe && Je && (Le = K(Xe, Je, te, 4, he), ce(Ve, Ne.byteLength, Le, We, Xe, Je, te, 0, ie, 4), o.RAW_IMAGE_DATA && (Be === -2 ? (v.maskDataRawCompression = We, v.maskDataRaw = Ne) : (v.realMaskDataRawCompression = We, v.realMaskDataRaw = Ne)), l(Le), Fe(Le, !1));
                    }
                    else {
                        if (H !== ue.Layer)
                            continue;
                        const ze = (0, o.offsetForChannel)(Be, Re);
                        let Xe = Se;
                        if (ze < 0 && (Xe = void 0, we))
                            throw new Error(`Channel not supported: ${Be}`);
                        ce(Ve, Ne.byteLength, Xe, We, ne, ke, te, ze, ie, Re ? 5 : 4), o.RAW_IMAGE_DATA && (v.imageDataRawCompression[Be] = We, v.imageDataRaw[Be] = Ne), Xe && p === 1 && l(Xe);
                    }
                    Be === -1 && (je = !0);
                }
                if (Se && (je || Fe(Se, Re), Re)) {
                    const Be = Se;
                    Se = (0, o.createImageData)(Be.width, Be.height), D(Be, Se, !1);
                }
                return H === ue.Layer ? Se : Le;
            }
            function ce(v, H, we, he, p, te, T, ie, ne, ke) {
                if (H)
                    if (he === 0) {
                        H !== p * te * Math.floor(T / 8) && v.log(`Invalid length (${H}, ${p * te * Math.floor(T / 8)})`);
                        const Re = S(v, H);
                        X(Re, we, T, ke, ie);
                    }
                    else if (he === 1)
                        F(v, we, p, te, T, ke, [ie], ne);
                    else if (he === 2) {
                        const Re = S(v, H);
                        de(Re, we, p, te, T, ke, ie, !1);
                    }
                    else if (he === 3) {
                        const Re = S(v, H);
                        de(Re, we, p, te, T, ke, ie, !0);
                    }
                    else
                        throw new Error(`Invalid Compression type: ${he}`);
            }
            function t(v) {
                return ae(v, 1, H => {
                    if (!H())
                        return;
                    const we = m(v), he = m(v), p = m(v), te = m(v), T = m(v), ie = m(v) / 255, ne = u(v);
                    return V(v, H()), { overlayColorSpace: we, colorSpace1: he, colorSpace2: p, colorSpace3: te, colorSpace4: T, opacity: ie, kind: ne };
                });
            }
            const y = [0, 1, -1, 2, -2, 3, -3, 4, -4];
            function b(v, H) {
                const we = v.offset;
                let he = "";
                for (const p of y) {
                    try {
                        v.offset = we + p, he = I(v);
                    }
                    catch { }
                    if (H(he))
                        break;
                }
                if (!H(he))
                    throw new Error(`Invalid signature: '${he}' at 0x${we.toString(16)}`);
                return he;
            }
            function R(v) { return v === "8BIM" || v === "8B64"; }
            function j(v, H, we, he) {
                const p = b(v, R), te = I(v), T = p === "8B64" || v.large && o.largeAdditionalInfoKeys.indexOf(te) !== -1;
                ae(v, 2, ie => {
                    const ne = n.infoHandlersMap[te];
                    if (ne)
                        try {
                            ne.read(v, H, ie, we, he);
                        }
                        catch (ke) {
                            if (v.throwForMissingFeatures)
                                throw ke;
                        }
                    else
                        v.logMissingFeatures && v.log(`Unhandled additional info: ${te}`), V(v, ie());
                    ie() && (v.logMissingFeatures && v.log(`Unread ${ie()} bytes left for additional info: ${te}`), V(v, ie()));
                }, !1, T);
            }
            function K(v, H, we, he, p) {
                const te = v * H * he * Math.max(1, we / 8);
                if (p !== void 0 && te > p)
                    throw new Error("Exceeded memory limit");
                if (we === 1 || we === 8)
                    return (0, o.createImageData)(v, H);
                if (we === 16)
                    return { width: v, height: H, data: new Uint16Array(v * H * he) };
                if (we === 32)
                    return { width: v, height: H, data: new Float32Array(v * H * he) };
                throw new Error(`Invalid bitDepth (${we})`);
            }
            function le(v, H) {
                var we;
                const he = m(v), p = (we = H.bitsPerChannel) !== null && we !== void 0 ? we : 8;
                if (e.supportedColorModes.indexOf(H.colorMode) === -1)
                    throw new Error(`Color mode not supported: ${H.colorMode}`);
                if (he !== 0 && he !== 1)
                    throw new Error(`Compression type not supported: ${he}`);
                const te = K(H.width, H.height, p, 4, v.totalMemoryLimit);
                switch (v.totalMemoryLimit !== void 0 && (v.totalMemoryLimit -= te.data.byteLength), (0, o.resetImageData)(te), H.colorMode) {
                    case 0: {
                        if (p !== 1)
                            throw new Error("Invalid bitsPerChannel for bitmap color mode");
                        let T;
                        if (he === 0)
                            T = S(v, Math.ceil(H.width / 8) * H.height);
                        else if (he === 1)
                            T = new Uint8Array(H.width * H.height), F(v, { data: T, width: H.width, height: H.height }, H.width, H.height, 8, 1, [0], v.large);
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        (0, o.decodeBitmap)(T, te.data, H.width, H.height);
                        break;
                    }
                    case 3:
                    case 1: {
                        const T = H.colorMode === 1 ? [0] : [0, 1, 2];
                        if (H.channels && H.channels > 3)
                            for (let ie = 3; ie < H.channels; ie++)
                                T.push(ie);
                        else
                            v.globalAlpha && T.push(3);
                        if (he === 0)
                            for (let ie = 0; ie < T.length; ie++) {
                                const ne = S(v, H.width * H.height * Math.floor(p / 8));
                                X(ne, te, p, 4, T[ie]);
                            }
                        else if (he === 1) {
                            const ie = v.offset;
                            F(v, te, H.width, H.height, p, 4, T, v.large), o.RAW_IMAGE_DATA && (H.imageDataRaw = new Uint8Array(v.view.buffer, v.view.byteOffset + ie, v.offset - ie));
                        }
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        H.colorMode === 1 && l(te);
                        break;
                    }
                    case 2: {
                        if (p !== 8)
                            throw new Error("bitsPerChannel Not supproted");
                        if (H.channels !== 1)
                            throw new Error("Invalid channel count");
                        if (!H.palette)
                            throw new Error("Missing color palette");
                        if (he === 0)
                            throw new Error(`Compression not supported: ${he}`);
                        if (he === 1) {
                            const T = { width: te.width, height: te.height, data: new Uint8Array(te.width * te.height) };
                            F(v, T, H.width, H.height, p, 1, [0], v.large), ee(T, te, H.palette);
                        }
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        break;
                    }
                    case 4: {
                        if (p !== 8)
                            throw new Error("bitsPerChannel Not supproted");
                        if (H.channels !== 4)
                            throw new Error("Invalid channel count");
                        const T = [0, 1, 2, 3];
                        if (v.globalAlpha && T.push(4), he === 0)
                            throw new Error(`Compression not supported: ${he}`);
                        if (he === 1) {
                            const ie = { width: te.width, height: te.height, data: new Uint8Array(te.width * te.height * 5) }, ne = v.offset;
                            F(v, ie, H.width, H.height, p, 5, T, v.large), D(ie, te, !0), o.RAW_IMAGE_DATA && (H.imageDataRaw = new Uint8Array(v.view.buffer, v.view.byteOffset + ne, v.offset - ne));
                        }
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        break;
                    }
                    default: throw new Error(`Color mode not supported: ${H.colorMode}`);
                }
                if (v.globalAlpha) {
                    if (H.bitsPerChannel !== 8)
                        throw new Error("bitsPerChannel Not supproted");
                    const T = te.data, ie = te.width * te.height * 4;
                    for (let ne = 0; ne < ie; ne += 4) {
                        const ke = T[ne + 3];
                        if (ke != 0 && ke != 255) {
                            const Se = 1 / (ke / 255), Le = 255 * (1 - Se);
                            T[ne + 0] = T[ne + 0] * Se + Le, T[ne + 1] = T[ne + 1] * Se + Le, T[ne + 2] = T[ne + 2] * Se + Le;
                        }
                    }
                }
                return te;
            }
            function D(v, H, we) {
                const he = H.width * H.height * 4, p = v.data, te = H.data;
                for (let T = 0, ie = 0; ie < he; T += 5, ie += 4) {
                    const ne = p[T], ke = p[T + 1], Re = p[T + 2], Se = p[T + 3];
                    te[ie] = (ne * Se | 0) / 255 | 0, te[ie + 1] = (ke * Se | 0) / 255 | 0, te[ie + 2] = (Re * Se | 0) / 255 | 0, te[ie + 3] = we ? 255 - p[T + 4] : p[T + 4];
                }
            }
            function ee(v, H, we) {
                const he = v.width * v.height, p = v.data, te = H.data;
                for (let T = 0, ie = 0; T < he; T++, ie += 4) {
                    const ne = we[p[T]];
                    te[ie + 0] = ne.r, te[ie + 1] = ne.g, te[ie + 2] = ne.b, te[ie + 3] = 255;
                }
            }
            function w(v, H) {
                if (v.byteLength / v.length !== H.byteLength / H.length)
                    throw new Error("Invalid array types");
            }
            function z(v, H) {
                if (H === 8)
                    return v;
                if (H === 16) {
                    for (let we = 0; we < v.byteLength; we += 2) {
                        const he = v[we];
                        v[we] = v[we + 1], v[we + 1] = he;
                    }
                    if (v.byteOffset % 2) {
                        const we = new Uint16Array(v.byteLength / 2);
                        return new Uint8Array(we.buffer, we.byteOffset, we.byteLength).set(v), we;
                    }
                    else
                        return new Uint16Array(v.buffer, v.byteOffset, v.byteLength / 2);
                }
                else if (H === 32)
                    if (v.byteOffset % 4) {
                        const we = new Float32Array(v.byteLength / 4);
                        return new Uint8Array(we.buffer, we.byteOffset, we.byteLength).set(v), we;
                    }
                    else
                        return new Float32Array(v.buffer, v.byteOffset, v.byteLength / 4);
                else
                    throw new Error(`Invalid bitDepth (${H})`);
            }
            function G(v, H, we, he) {
                w(v.data, H);
                const p = v.width * v.height, te = v.data;
                for (let T = 0, ie = we | 0; T < p; T++, ie = ie + he | 0)
                    te[ie] = H[T];
            }
            function X(v, H, we, he, p) {
                if (we == 32)
                    for (let T = 0; T < v.byteLength; T += 4) {
                        const ie = v[T + 0], ne = v[T + 1], ke = v[T + 2], Re = v[T + 3];
                        v[T + 0] = Re, v[T + 1] = ke, v[T + 2] = ne, v[T + 3] = ie;
                    }
                const te = z(v, we);
                H && p < he && G(H, te, p, he);
            }
            function L(v, H, we, he) {
                for (let p = 0; p < we; p++) {
                    const te = p * H;
                    for (let T = 1, ie = te + 1; T < H; T++, ie++)
                        v[ie] = (v[ie - 1] + v[ie]) % he;
                }
            }
            function de(v, H, we, he, p, te, T, ie) {
                const ne = (0, s.inflate)(v);
                if (H && T < te) {
                    const ke = z(ne, p);
                    if (p === 8)
                        ie && L(ne, we, he, 256), G(H, ne, T, te);
                    else if (p === 16)
                        ie && L(ke, we, he, 65536), G(H, ke, T, te);
                    else if (p === 32) {
                        ie && L(ne, we * 4, he, 256);
                        let Re = T;
                        const Se = new Uint32Array(H.data.buffer, H.data.byteOffset, H.data.length);
                        for (let Le = 0; Le < he; Le++) {
                            let je = we * 4 * Le;
                            for (let Be = 0; Be < we; Be++, je++, Re += te) {
                                const We = je + we, Ne = We + we, Ve = Ne + we;
                                Se[Re] = (ne[je] << 24 | ne[We] << 16 | ne[Ne] << 8 | ne[Ve]) >>> 0;
                            }
                        }
                    }
                    else
                        throw new Error("Invalid bitDepth");
                }
            }
            function F(v, H, we, he, p, te, T, ie) {
                const ne = H && H.data;
                let ke;
                if (ie) {
                    De(v, T.length * he * 4), ke = new Uint32Array(T.length * he);
                    for (let Se = 0, Le = 0; Se < T.length; Se++)
                        for (let je = 0; je < he; je++, Le++)
                            ke[Le] = B(v);
                }
                else {
                    De(v, T.length * he * 2), ke = new Uint16Array(T.length * he);
                    for (let Se = 0, Le = 0; Se < T.length; Se++)
                        for (let je = 0; je < he; je++, Le++)
                            ke[Le] = m(v);
                }
                const Re = te - 1 | 0;
                for (let Se = 0, Le = 0; Se < T.length; Se++) {
                    const je = T[Se] | 0, Be = Se > Re || je > Re;
                    if (!ne || Be)
                        for (let We = 0; We < he; We++, Le++)
                            V(v, ke[Le]);
                    else
                        for (let We = 0, Ne = je | 0; We < he; We++, Le++) {
                            const Ve = ke[Le], ze = S(v, Ve);
                            for (let Xe = 0, Je = 0; Xe < Ve; Xe++) {
                                let st = ze[Xe];
                                if (st > 128) {
                                    const jt = ze[++Xe];
                                    st = 256 - st | 0;
                                    for (let In = 0; In <= st && Je < we; In = In + 1 | 0, Je = Je + 1 | 0)
                                        ne[Ne] = jt, Ne = Ne + te | 0;
                                }
                                else if (st < 128)
                                    for (let jt = 0; jt <= st && Je < we; jt = jt + 1 | 0, Je = Je + 1 | 0)
                                        ne[Ne] = ze[++Xe], Ne = Ne + te | 0;
                            }
                        }
                }
                Ge(v, ke.byteLength);
            }
            function ae(v, H, we, he = !0, p = !1) {
                let te = B(v);
                if (p) {
                    if (te !== 0)
                        throw new Error("Sizes larger than 4GB are not supported");
                    te = B(v);
                }
                if (te <= 0 && he)
                    return;
                let T = v.offset + te;
                if (T > v.view.byteLength)
                    throw new Error("Section exceeds file size");
                const ie = we(() => T - v.offset);
                for (v.offset !== T && (v.offset > T ? c(v, "Exceeded section limits") : c(v, "Unread section data")); te % H;)
                    te++, T++;
                return v.offset = T, ie;
            }
            function Ie(v) {
                switch (m(v)) {
                    case 0: {
                        const we = m(v) / 257, he = m(v) / 257, p = m(v) / 257;
                        return V(v, 2), { r: we, g: he, b: p };
                    }
                    case 1: {
                        const we = m(v) / 65535, he = m(v) / 65535, p = m(v) / 65535;
                        return V(v, 2), { h: we, s: he, b: p };
                    }
                    case 2: {
                        const we = m(v) / 257, he = m(v) / 257, p = m(v) / 257, te = m(v) / 257;
                        return { c: we, m: he, y: p, k: te };
                    }
                    case 7: {
                        const we = f(v) / 1e4, he = f(v), p = f(v), te = he < 0 ? he / 12800 : he / 12700, T = p < 0 ? p / 12800 : p / 12700;
                        return V(v, 2), { l: we, a: te, b: T };
                    }
                    case 8: {
                        const we = m(v) * 255 / 1e4;
                        return V(v, 6), { k: we };
                    }
                    default: throw new Error("Invalid color space");
                }
            }
            function ve(v) {
                let H = B(v);
                for (; H % 4;)
                    H++;
                const we = v.offset + H, he = B(v);
                if (he !== 1)
                    throw new Error(`Invalid pattern version: ${he}`);
                const p = B(v), te = f(v), T = f(v);
                if (p !== 3 && p !== 1 && p !== 2)
                    throw new Error(`Unsupported pattern color mode: ${p}`);
                let ie = W(v);
                const ne = Z(v, 1), ke = [];
                if (p === 2) {
                    for (let Je = 0; Je < 256; Je++)
                        ke.push({ r: u(v), g: u(v), b: u(v) });
                    V(v, 4);
                }
                const Re = B(v);
                if (Re !== 3)
                    throw new Error(`Invalid pattern VMAL version: ${Re}`);
                B(v);
                const Se = B(v), Le = B(v), je = B(v), Be = B(v), We = B(v), Ne = Be - Le, Ve = je - Se, ze = Ne * Ve * 4;
                De(v, ze);
                const Xe = new Uint8Array(ze);
                for (let Je = 3; Je < Xe.byteLength; Je += 4)
                    Xe[Je] = 255;
                for (let Je = 0, st = 0; Je < We + 2; Je++) {
                    if (!B(v))
                        continue;
                    const In = B(v), Ta = B(v), gs = B(v), ys = B(v), La = B(v), ja = B(v), Ba = m(v), ws = u(v), Na = In - 23, sn = S(v, Na);
                    if (Ta !== 8 || Ba !== 8)
                        throw new Error("16bit pixel depth not supported for patterns");
                    const gt = ja - ys, Ct = La - gs, kn = ys - Le, Sn = gs - Se;
                    if (ws === 0) {
                        if (p === 3 && st < 3)
                            for (let nt = 0; nt < Ct; nt++)
                                for (let et = 0; et < gt; et++) {
                                    const Bt = et + nt * gt, Mt = (kn + et + (nt + Sn) * Ne) * 4;
                                    Xe[Mt + st] = sn[Bt];
                                }
                        else if (p === 1 && st < 1)
                            for (let nt = 0; nt < Ct; nt++)
                                for (let et = 0; et < gt; et++) {
                                    const Bt = et + nt * gt, Mt = (kn + et + (nt + Sn) * Ne) * 4, _n = sn[Bt];
                                    Xe[Mt + 0] = _n, Xe[Mt + 1] = _n, Xe[Mt + 2] = _n;
                                }
                        else if (p === 2)
                            for (let nt = 0; nt < Ct; nt++)
                                for (let et = 0; et < gt; et++) {
                                    const Bt = et + nt * gt, Mt = (kn + et + (nt + Sn) * Ne) * 4, _n = sn[Bt], Oi = ke[_n];
                                    Xe[Mt + 0] = Oi.r, Xe[Mt + 1] = Oi.g, Xe[Mt + 2] = Oi.b;
                                }
                        else if (v.throwForMissingFeatures)
                            throw new Error("Invalid color pattern");
                    }
                    else if (ws === 1) {
                        De(v, gt * Ct);
                        const nt = { data: Xe, width: Ne, height: Ve }, et = { data: new Uint8Array(gt * Ct), width: gt, height: Ct }, Bt = h(sn.buffer, sn.byteOffset, sn.byteLength);
                        if (p === 3 && st < 3 && (F(Bt, et, gt, Ct, 8, 1, [0], !1), Ue(et, nt, kn, Sn, st)), p === 1 && st < 1 && (F(Bt, et, gt, Ct, 8, 1, [0], !1), Ue(et, nt, kn, Sn, 0), l(nt)), p === 2)
                            throw new Error("Indexed pattern color mode not implemented");
                        Ge(v, gt * Ct);
                    }
                    else
                        throw new Error("Invalid pattern compression mode");
                    st++;
                }
                return v.offset = we, { id: ne, name: ie, x: te, y: T, bounds: { x: Le, y: Se, w: Ne, h: Ve }, data: Xe };
            }
            function Ue(v, H, we, he, p) {
                const te = v.width, T = v.height, ie = H.width;
                for (let ne = 0; ne < T; ne++)
                    for (let ke = 0; ke < te; ke++) {
                        const Re = ke + ne * te, Se = (we + ke + (ne + he) * ie) * 4, Le = v.data[Re];
                        H.data[Se + p] = Le;
                    }
            }
            function De(v, H) {
                if (v.totalMemoryLimit !== void 0) {
                    if (v.totalMemoryLimit < H)
                        throw new Error("Exceeded memory limit");
                    v.totalMemoryLimit -= H;
                }
            }
            function Ge(v, H) { v.totalMemoryLimit !== void 0 && (v.totalMemoryLimit += H); }
        })(cn)), cn;
    }
    var sr;
    function Rs() {
        if (sr)
            return ln;
        sr = 1, Object.defineProperty(ln, "__esModule", { value: !0 }), ln.readEffects = h, ln.writeEffects = u;
        const e = Ht(), r = Xt(), s = hn(), o = [void 0, "outer bevel", "inner bevel", "emboss", "pillow emboss", "stroke emboss"];
        function n(d) { return (0, r.checkSignature)(d, "8BIM"), e.toBlendMode[(0, r.readSignature)(d)] || "normal"; }
        function i(d, f) { (0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, e.fromBlendMode[f] || "norm"); }
        function a(d) { return (0, r.readUint8)(d) / 255; }
        function l(d, f) { (0, s.writeUint8)(d, Math.round(f * 255) | 0); }
        function h(d) {
            const f = (0, r.readUint16)(d);
            if (f !== 0)
                throw new Error(`Invalid effects layer version: ${f}`);
            const m = (0, r.readUint16)(d), _ = {};
            for (let k = 0; k < m; k++) {
                (0, r.checkSignature)(d, "8BIM");
                const A = (0, r.readSignature)(d);
                switch (A) {
                    case "cmnS": {
                        const B = (0, r.readUint32)(d), N = (0, r.readUint32)(d), x = !!(0, r.readUint8)(d);
                        if ((0, r.skipBytes)(d, 2), B !== 7 || N !== 0 || !x)
                            throw new Error("Invalid effects common state");
                        break;
                    }
                    case "dsdw":
                    case "isdw": {
                        const B = (0, r.readUint32)(d), N = (0, r.readUint32)(d);
                        if (B !== 41 && B !== 51)
                            throw new Error(`Invalid shadow size: ${B}`);
                        if (N !== 0 && N !== 2)
                            throw new Error(`Invalid shadow version: ${N}`);
                        const x = (0, r.readFixedPoint32)(d);
                        (0, r.readFixedPoint32)(d);
                        const E = (0, r.readFixedPoint32)(d), M = (0, r.readFixedPoint32)(d), S = (0, r.readColor)(d), I = n(d), U = !!(0, r.readUint8)(d), Z = !!(0, r.readUint8)(d), W = a(d);
                        B >= 51 && (0, r.readColor)(d);
                        const g = { size: { units: "Pixels", value: x }, distance: { units: "Pixels", value: M }, angle: E, color: S, blendMode: I, enabled: U, useGlobalLight: Z, opacity: W };
                        A === "dsdw" ? _.dropShadow = [g] : _.innerShadow = [g];
                        break;
                    }
                    case "oglw": {
                        const B = (0, r.readUint32)(d), N = (0, r.readUint32)(d);
                        if (B !== 32 && B !== 42)
                            throw new Error(`Invalid outer glow size: ${B}`);
                        if (N !== 0 && N !== 2)
                            throw new Error(`Invalid outer glow version: ${N}`);
                        const x = (0, r.readFixedPoint32)(d);
                        (0, r.readFixedPoint32)(d);
                        const E = (0, r.readColor)(d), M = n(d), S = !!(0, r.readUint8)(d), I = a(d);
                        B >= 42 && (0, r.readColor)(d), _.outerGlow = { size: { units: "Pixels", value: x }, color: E, blendMode: M, enabled: S, opacity: I };
                        break;
                    }
                    case "iglw": {
                        const B = (0, r.readUint32)(d), N = (0, r.readUint32)(d);
                        if (B !== 32 && B !== 43)
                            throw new Error(`Invalid inner glow size: ${B}`);
                        if (N !== 0 && N !== 2)
                            throw new Error(`Invalid inner glow version: ${N}`);
                        const x = (0, r.readFixedPoint32)(d);
                        (0, r.readFixedPoint32)(d);
                        const E = (0, r.readColor)(d), M = n(d), S = !!(0, r.readUint8)(d), I = a(d);
                        B >= 43 && ((0, r.readUint8)(d), (0, r.readColor)(d)), _.innerGlow = { size: { units: "Pixels", value: x }, color: E, blendMode: M, enabled: S, opacity: I };
                        break;
                    }
                    case "bevl": {
                        const B = (0, r.readUint32)(d), N = (0, r.readUint32)(d);
                        if (B !== 58 && B !== 78)
                            throw new Error(`Invalid bevel size: ${B}`);
                        if (N !== 0 && N !== 2)
                            throw new Error(`Invalid bevel version: ${N}`);
                        const x = (0, r.readFixedPoint32)(d), E = (0, r.readFixedPoint32)(d), M = (0, r.readFixedPoint32)(d), S = n(d), I = n(d), U = (0, r.readColor)(d), Z = (0, r.readColor)(d), W = o[(0, r.readUint8)(d)] || "inner bevel", g = a(d), O = a(d), C = !!(0, r.readUint8)(d), V = !!(0, r.readUint8)(d), q = (0, r.readUint8)(d) ? "down" : "up";
                        B >= 78 && ((0, r.readColor)(d), (0, r.readColor)(d)), _.bevel = { size: { units: "Pixels", value: M }, angle: x, strength: E, highlightBlendMode: S, shadowBlendMode: I, highlightColor: U, shadowColor: Z, style: W, highlightOpacity: g, shadowOpacity: O, enabled: C, useGlobalLight: V, direction: q };
                        break;
                    }
                    case "sofi": {
                        const B = (0, r.readUint32)(d), N = (0, r.readUint32)(d);
                        if (B !== 34)
                            throw new Error(`Invalid effects solid fill info size: ${B}`);
                        if (N !== 2)
                            throw new Error(`Invalid effects solid fill info version: ${N}`);
                        const x = n(d), E = (0, r.readColor)(d), M = a(d), S = !!(0, r.readUint8)(d);
                        (0, r.readColor)(d), _.solidFill = [{ blendMode: x, color: E, opacity: M, enabled: S }];
                        break;
                    }
                    default: throw new Error(`Invalid effect type: '${A}'`);
                }
            }
            return _;
        }
        function c(d, f) { var m; (0, s.writeUint32)(d, 51), (0, s.writeUint32)(d, 2), (0, s.writeFixedPoint32)(d, f.size && f.size.value || 0), (0, s.writeFixedPoint32)(d, 0), (0, s.writeFixedPoint32)(d, f.angle || 0), (0, s.writeFixedPoint32)(d, f.distance && f.distance.value || 0), (0, s.writeColor)(d, f.color), i(d, f.blendMode), (0, s.writeUint8)(d, f.enabled ? 1 : 0), (0, s.writeUint8)(d, f.useGlobalLight ? 1 : 0), l(d, (m = f.opacity) !== null && m !== void 0 ? m : 1), (0, s.writeColor)(d, f.color); }
        function u(d, f) {
            var m, _, k, A, B, N;
            const x = (m = f.dropShadow) === null || m === void 0 ? void 0 : m[0], E = (_ = f.innerShadow) === null || _ === void 0 ? void 0 : _[0], M = f.outerGlow, S = f.innerGlow, I = f.bevel, U = (k = f.solidFill) === null || k === void 0 ? void 0 : k[0];
            let Z = 1;
            if (x && Z++, E && Z++, M && Z++, S && Z++, I && Z++, U && Z++, (0, s.writeUint16)(d, 0), (0, s.writeUint16)(d, Z), (0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "cmnS"), (0, s.writeUint32)(d, 7), (0, s.writeUint32)(d, 0), (0, s.writeUint8)(d, 1), (0, s.writeZeros)(d, 2), x && ((0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "dsdw"), c(d, x)), E && ((0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "isdw"), c(d, E)), M && ((0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "oglw"), (0, s.writeUint32)(d, 42), (0, s.writeUint32)(d, 2), (0, s.writeFixedPoint32)(d, ((A = M.size) === null || A === void 0 ? void 0 : A.value) || 0), (0, s.writeFixedPoint32)(d, 0), (0, s.writeColor)(d, M.color), i(d, M.blendMode), (0, s.writeUint8)(d, M.enabled ? 1 : 0), l(d, M.opacity || 0), (0, s.writeColor)(d, M.color)), S && ((0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "iglw"), (0, s.writeUint32)(d, 43), (0, s.writeUint32)(d, 2), (0, s.writeFixedPoint32)(d, ((B = S.size) === null || B === void 0 ? void 0 : B.value) || 0), (0, s.writeFixedPoint32)(d, 0), (0, s.writeColor)(d, S.color), i(d, S.blendMode), (0, s.writeUint8)(d, S.enabled ? 1 : 0), l(d, S.opacity || 0), (0, s.writeUint8)(d, 0), (0, s.writeColor)(d, S.color)), I) {
                (0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "bevl"), (0, s.writeUint32)(d, 78), (0, s.writeUint32)(d, 2), (0, s.writeFixedPoint32)(d, I.angle || 0), (0, s.writeFixedPoint32)(d, I.strength || 0), (0, s.writeFixedPoint32)(d, ((N = I.size) === null || N === void 0 ? void 0 : N.value) || 0), i(d, I.highlightBlendMode), i(d, I.shadowBlendMode), (0, s.writeColor)(d, I.highlightColor), (0, s.writeColor)(d, I.shadowColor);
                const W = o.indexOf(I.style);
                (0, s.writeUint8)(d, W <= 0 ? 1 : W), l(d, I.highlightOpacity || 0), l(d, I.shadowOpacity || 0), (0, s.writeUint8)(d, I.enabled ? 1 : 0), (0, s.writeUint8)(d, I.useGlobalLight ? 1 : 0), (0, s.writeUint8)(d, I.direction === "down" ? 1 : 0), (0, s.writeColor)(d, I.highlightColor), (0, s.writeColor)(d, I.shadowColor);
            }
            U && ((0, s.writeSignature)(d, "8BIM"), (0, s.writeSignature)(d, "sofi"), (0, s.writeUint32)(d, 34), (0, s.writeUint32)(d, 2), i(d, U.blendMode), (0, s.writeColor)(d, U.color), l(d, U.opacity || 0), (0, s.writeUint8)(d, U.enabled ? 1 : 0), (0, s.writeColor)(d, U.color));
        }
        return ln;
    }
    var fn = {}, or;
    function Fs() {
        if (or)
            return fn;
        or = 1, Object.defineProperty(fn, "__esModule", { value: !0 }), fn.parseEngineData = s, fn.serializeEngineData = i;
        function e(a) { return a === 32 || a === 10 || a === 13 || a === 9; }
        function r(a) { return a >= 48 && a <= 57 || a === 46 || a === 45; }
        function s(a) {
            let l = 0;
            function h() {
                for (; l < a.length && e(a[l]);)
                    l++;
            }
            function c() { let N = a[l]; return l++, N === 92 && (N = a[l], l++), N; }
            function u() {
                let N = "";
                if (a[l] === 41)
                    return l++, N;
                if (a[l] !== 254 || a[l + 1] !== 255)
                    throw new Error("Invalid utf-16 BOM");
                for (l += 2; l < a.length && a[l] !== 41;) {
                    const x = c(), E = c(), M = x << 8 | E;
                    N += String.fromCharCode(M);
                }
                return l++, N;
            }
            let d = null;
            const f = [];
            function m(N) { f.length ? (_(N), f.push(N)) : (f.push(N), d = N); }
            function _(N) {
                if (!f.length)
                    throw new Error("Invalid data");
                const x = f[f.length - 1];
                if (typeof x == "string")
                    f[f.length - 2][x] = N, A();
                else if (Array.isArray(x))
                    x.push(N);
                else
                    throw new Error("Invalid data");
            }
            function k(N) {
                f.length || m({});
                const x = f[f.length - 1];
                if (x && typeof x == "string")
                    _(N === "nil" ? null : `/${N}`);
                else if (x && typeof x == "object")
                    f.push(N);
                else
                    throw new Error("Invalid data");
            }
            function A() {
                if (!f.length)
                    throw new Error("Invalid data");
                f.pop();
            }
            h();
            let B = a.length;
            for (; B > 0 && a[B - 1] === 0;)
                B--;
            for (; l < B;) {
                const N = l, x = a[N];
                if (x === 60 && a[N + 1] === 60)
                    l += 2, m({});
                else if (x === 62 && a[N + 1] === 62)
                    l += 2, A();
                else if (x === 47) {
                    l += 1;
                    const E = l;
                    for (; l < a.length && !e(a[l]);)
                        l++;
                    let M = "";
                    for (let S = E; S < l; S++)
                        M += String.fromCharCode(a[S]);
                    k(M);
                }
                else if (x === 40)
                    l += 1, _(u());
                else if (x === 91)
                    l += 1, m([]);
                else if (x === 93)
                    l += 1, A();
                else if (x === 110 && a[N + 1] === 117 && a[N + 2] === 108 && a[N + 3] === 108)
                    l += 4, _(null);
                else if (x === 116 && a[N + 1] === 114 && a[N + 2] === 117 && a[N + 3] === 101)
                    l += 4, _(!0);
                else if (x === 102 && a[N + 1] === 97 && a[N + 2] === 108 && a[N + 3] === 115 && a[N + 4] === 101)
                    l += 5, _(!1);
                else if (r(x)) {
                    let E = "";
                    for (; l < a.length && r(a[l]);)
                        E += String.fromCharCode(a[l]), l++;
                    _(parseFloat(E));
                }
                else
                    l += 1, console.log(`Invalid token '${String.fromCharCode(x)}' (${x}) at ${l}`);
                h();
            }
            return d;
        }
        const o = ["Axis", "XY", "Zone", "WordSpacing", "FirstLineIndent", "GlyphSpacing", "StartIndent", "EndIndent", "SpaceBefore", "SpaceAfter", "LetterSpacing", "Values", "GridSize", "GridLeading", "PointBase", "BoxBounds", "TransformPoint0", "TransformPoint1", "TransformPoint2", "FontSize", "Leading", "HorizontalScale", "VerticalScale", "BaselineShift", "Tsume", "OutlineWidth", "AutoLeading"], n = ["RunLengthArray"];
        function i(a, l = !1) {
            let h = new Uint8Array(1024), c = 0, u = 0;
            function d(M) {
                if (c >= h.length) {
                    const S = new Uint8Array(h.length * 2);
                    S.set(h), h = S;
                }
                h[c] = M, c++;
            }
            function f(M) {
                for (let S = 0; S < M.length; S++)
                    d(M.charCodeAt(S));
            }
            function m() {
                if (l)
                    f(" ");
                else
                    for (let M = 0; M < u; M++)
                        f("	");
            }
            function _(M, S) {
                m(), f(`/${M}`), E(S, M, !0), l || f(`
`);
            }
            function k(M) { return M.toString(); }
            function A(M) { return M.toFixed(5).replace(/(\d)0+$/g, "$1").replace(/^0+\.([1-9])/g, ".$1").replace(/^-0+\.0(\d)/g, "-.0$1"); }
            function B(M, S) { return S && o.indexOf(S) !== -1 || (M | 0) !== M ? A(M) : k(M); }
            function N(M) { const S = Object.keys(M); return S.indexOf("98") !== -1 && S.unshift(...S.splice(S.indexOf("98"), 1)), S.indexOf("99") !== -1 && S.unshift(...S.splice(S.indexOf("99"), 1)), S; }
            function x(M) { (M === 40 || M === 41 || M === 92) && d(92), d(M); }
            function E(M, S, I = !1) {
                function U() { I ? f(" ") : m(); }
                if (M === null)
                    U(), f(l ? "/nil" : "null");
                else if (typeof M == "number")
                    U(), f(B(M, S));
                else if (typeof M == "boolean")
                    U(), f(M ? "true" : "false");
                else if (typeof M == "string")
                    if (U(), (S === "99" || S === "98") && M.charAt(0) === "/")
                        f(M);
                    else {
                        f("("), d(254), d(255);
                        for (let Z = 0; Z < M.length; Z++) {
                            const W = M.charCodeAt(Z);
                            x(W >> 8 & 255), x(W & 255);
                        }
                        f(")");
                    }
                else if (Array.isArray(M))
                    if (U(), M.every(Z => typeof Z == "number")) {
                        f("[");
                        const Z = n.indexOf(S) !== -1;
                        for (const W of M)
                            f(" "), f(Z ? B(W) : A(W));
                        f(" ]");
                    }
                    else {
                        f("["), l || f(`
`);
                        for (const Z of M)
                            E(Z, S), l || f(`
`);
                        m(), f("]");
                    }
                else if (typeof M == "object") {
                    I && !l && f(`
`), m(), f("<<"), l || f(`
`), u++;
                    for (const Z of N(M))
                        _(Z, M[Z]);
                    u--, m(), f(">>");
                }
            }
            if (l) {
                if (typeof a == "object")
                    for (const M of N(a))
                        _(M, a[M]);
            }
            else
                f(`

`), E(a);
            return h.slice(0, c);
        }
        return fn;
    }
    var un = {}, ar;
    function Ds() {
        if (ar)
            return un;
        ar = 1, Object.defineProperty(un, "__esModule", { value: !0 }), un.decodeEngineData = M, un.encodeEngineData = S;
        const e = { name: "MyriadPro-Regular", script: 0, type: 0, synthetic: 0 }, r = { justification: "left", firstLineIndent: 0, startIndent: 0, endIndent: 0, spaceBefore: 0, spaceAfter: 0, autoHyphenate: !0, hyphenatedWordSize: 6, preHyphen: 2, postHyphen: 2, consecutiveHyphens: 8, zone: 36, wordSpacing: [.8, 1, 1.33], letterSpacing: [0, 0, 0], glyphSpacing: [1, 1, 1], autoLeading: 1.2, leadingType: 0, hanging: !1, burasagari: !1, kinsokuOrder: 0, everyLineComposer: !1 }, s = { font: e, fontSize: 12, fauxBold: !1, fauxItalic: !1, autoLeading: !0, leading: 0, horizontalScale: 1, verticalScale: 1, tracking: 0, autoKerning: !0, kerning: 0, baselineShift: 0, fontCaps: 0, fontBaseline: 0, underline: !1, strikethrough: !1, ligatures: !0, dLigatures: !1, baselineDirection: 2, tsume: 0, styleRunAlignment: 2, language: 0, noBreak: !1, fillColor: { r: 0, g: 0, b: 0 }, strokeColor: { r: 0, g: 0, b: 0 }, fillFlag: !0, strokeFlag: !1, fillFirst: !0, yUnderline: 1, outlineWidth: 1, characterDirection: 0, hindiNumbers: !1, kashida: 1, diacriticPos: 2 }, o = { isOn: !1, show: !1, size: 18, leading: 22, color: { r: 0, g: 0, b: 255 }, leadingFillColor: { r: 0, g: 0, b: 255 }, alignLineHeightToGridFlags: !1 }, n = ["justification", "firstLineIndent", "startIndent", "endIndent", "spaceBefore", "spaceAfter", "autoHyphenate", "hyphenatedWordSize", "preHyphen", "postHyphen", "consecutiveHyphens", "zone", "wordSpacing", "letterSpacing", "glyphSpacing", "autoLeading", "leadingType", "hanging", "burasagari", "kinsokuOrder", "everyLineComposer"], i = ["font", "fontSize", "fauxBold", "fauxItalic", "autoLeading", "leading", "horizontalScale", "verticalScale", "tracking", "autoKerning", "kerning", "baselineShift", "fontCaps", "fontBaseline", "underline", "strikethrough", "ligatures", "dLigatures", "baselineDirection", "tsume", "styleRunAlignment", "language", "noBreak", "fillColor", "strokeColor", "fillFlag", "strokeFlag", "fillFirst", "yUnderline", "outlineWidth", "characterDirection", "hindiNumbers", "kashida", "diacriticPos"], a = ["none", "crisp", "strong", "smooth", "sharp"], l = ["left", "right", "center", "justify-left", "justify-right", "justify-center", "justify-all"];
        function h(I) { return I.substring(0, 1).toUpperCase() + I.substring(1); }
        function c(I) {
            const U = I.Values;
            switch (I.Type) {
                case 0: return { k: U[1] * 255 };
                case 1: return U[0] === 1 ? { r: U[1] * 255, g: U[2] * 255, b: U[3] * 255 } : { r: U[1] * 255, g: U[2] * 255, b: U[3] * 255, a: U[0] * 255 };
                case 2: return { c: U[1] * 255, m: U[2] * 255, y: U[3] * 255, k: U[4] * 255 };
                default: throw new Error("Unknown color type in text layer");
            }
        }
        function u(I) {
            if (I) {
                if ("r" in I)
                    return { Type: 1, Values: ["a" in I ? I.a / 255 : 1, I.r / 255, I.g / 255, I.b / 255] };
                if ("c" in I)
                    return { Type: 2, Values: [1, I.c / 255, I.m / 255, I.y / 255, I.k / 255] };
                if ("k" in I)
                    return { Type: 0, Values: [1, I.k / 255] };
                throw new Error("Invalid color type in text layer");
            }
            else
                return { Type: 1, Values: [0, 0, 0, 0] };
        }
        function d(I, U) {
            if (!I || !U || I.length !== U.length)
                return !1;
            for (let Z = 0; Z < I.length; Z++)
                if (I[Z] !== U[Z])
                    return !1;
            return !0;
        }
        function f(I, U) {
            if (!I || !U)
                return !1;
            for (const Z of Object.keys(I))
                if (I[Z] !== U[Z])
                    return !1;
            for (const Z of Object.keys(U))
                if (I[Z] !== U[Z])
                    return !1;
            return !0;
        }
        function m(I, U) {
            for (let Z = 0; Z < I.length; Z++)
                if (I[Z].name === U.name)
                    return Z;
            return I.push(U), I.length - 1;
        }
        function _(I, U, Z) {
            const W = {};
            for (const g of U) {
                const O = h(g);
                I[O] !== void 0 && (g === "justification" ? W[g] = l[I[O]] : g === "font" ? W[g] = Z[I[O]] : g === "fillColor" || g === "strokeColor" ? W[g] = c(I[O]) : W[g] = I[O]);
            }
            return W;
        }
        function k(I, U, Z) {
            var W;
            const g = {};
            for (const O of U) {
                const C = h(O);
                I[O] !== void 0 && (O === "justification" ? g[C] = l.indexOf((W = I[O]) !== null && W !== void 0 ? W : "left") : O === "font" ? g[C] = m(Z, I[O]) : O === "fillColor" || O === "strokeColor" ? g[C] = u(I[O]) : g[C] = I[O]);
            }
            return g;
        }
        function A(I, U) { return _(I, n, U); }
        function B(I, U) { return _(I, i, U); }
        function N(I, U) { return k(I, n, U); }
        function x(I, U) { return k(I, i, U); }
        function E(I, U, Z) {
            if (U.length) {
                for (const W of Z) {
                    const g = U[0].style[W];
                    if (g !== void 0) {
                        let C = !1;
                        Array.isArray(g) ? C = U.every(V => d(V.style[W], g)) : typeof g == "object" ? C = U.every(V => f(V.style[W], g)) : C = U.every(V => V.style[W] === g), C && (I[W] = g);
                    }
                    if (I[W] !== void 0)
                        for (const C of U) {
                            let V = !1;
                            Array.isArray(g) ? V = d(C.style[W], g) : typeof g == "object" ? V = f(C.style[W], g) : V = C.style[W] === g, V && delete C.style[W];
                        }
                }
                U.every(W => Object.keys(W.style).length === 0) && (U.length = 0);
            }
        }
        function M(I) {
            var U, Z, W, g, O, C;
            const V = I.EngineDict, q = I.ResourceDict, J = q.FontSet.map(ye => ({ name: ye.Name, script: ye.Script, type: ye.FontType, synthetic: ye.Synthetic }));
            let fe = V.Editor.Text.replace(/\r/g, `
`), Q = 0;
            for (; /\n$/.test(fe);)
                fe = fe.substring(0, fe.length - 1), Q++;
            const re = { text: fe, antiAlias: (U = a[V.AntiAlias]) !== null && U !== void 0 ? U : "smooth", useFractionalGlyphWidths: !!V.UseFractionalGlyphWidths, superscriptSize: q.SuperscriptSize, superscriptPosition: q.SuperscriptPosition, subscriptSize: q.SubscriptSize, subscriptPosition: q.SubscriptPosition, smallCapSize: q.SmallCapSize }, me = (C = (O = (g = (W = (Z = V.Rendered) === null || Z === void 0 ? void 0 : Z.Shapes) === null || W === void 0 ? void 0 : W.Children) === null || g === void 0 ? void 0 : g[0]) === null || O === void 0 ? void 0 : O.Cookie) === null || C === void 0 ? void 0 : C.Photoshop;
            me && (re.shapeType = me.ShapeType === 1 ? "box" : "point", me.PointBase && (re.pointBase = me.PointBase), me.BoxBounds && (re.boxBounds = me.BoxBounds));
            const oe = V.ParagraphRun;
            re.paragraphStyle = {}, re.paragraphStyleRuns = [];
            for (let ye = 0; ye < oe.RunArray.length; ye++) {
                const xe = oe.RunArray[ye], _e = oe.RunLengthArray[ye], Fe = A(xe.ParagraphSheet.Properties, J);
                re.paragraphStyleRuns.push({ length: _e, style: Fe });
            }
            for (let ye = Q; re.paragraphStyleRuns.length && ye > 0; ye--)
                --re.paragraphStyleRuns[re.paragraphStyleRuns.length - 1].length === 0 && re.paragraphStyleRuns.pop();
            E(re.paragraphStyle, re.paragraphStyleRuns, n), re.paragraphStyleRuns.length || delete re.paragraphStyleRuns;
            const be = V.StyleRun;
            re.style = {}, re.styleRuns = [];
            for (let ye = 0; ye < be.RunArray.length; ye++) {
                const xe = be.RunLengthArray[ye], _e = B(be.RunArray[ye].StyleSheet.StyleSheetData, J);
                _e.font || (_e.font = J[0]), re.styleRuns.push({ length: xe, style: _e });
            }
            for (let ye = Q; re.styleRuns.length && ye > 0; ye--)
                --re.styleRuns[re.styleRuns.length - 1].length === 0 && re.styleRuns.pop();
            return E(re.style, re.styleRuns, i), re.styleRuns.length || delete re.styleRuns, re;
        }
        function S(I) {
            var U, Z, W, g, O, C, V, q, J, fe, Q, re;
            const me = `${(I.text || "").replace(/\r?\n/g, "\r")}\r`, oe = [{ name: "AdobeInvisFont", script: 0, type: 0, synthetic: 0 }], be = ((U = I.style) === null || U === void 0 ? void 0 : U.font) || ((W = (Z = I.styleRuns) === null || Z === void 0 ? void 0 : Z.find(Y => Y.style.font)) === null || W === void 0 ? void 0 : W.style.font) || e, ye = [], xe = [], _e = I.paragraphStyleRuns;
            if (_e && _e.length) {
                let Y = me.length;
                for (const ue of _e) {
                    let pe = Math.min(ue.length, Y);
                    Y -= pe, pe && (Y === 1 && ue === _e[_e.length - 1] && (pe++, Y--), xe.push(pe), ye.push({ ParagraphSheet: { DefaultStyleSheet: 0, Properties: N(Object.assign(Object.assign(Object.assign({}, r), I.paragraphStyle), ue.style), oe) }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }));
                }
                Y && (xe.push(Y), ye.push({ ParagraphSheet: { DefaultStyleSheet: 0, Properties: N(Object.assign(Object.assign({}, r), I.paragraphStyle), oe) }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }));
            }
            else
                for (let Y = 0, ue = 0; Y < me.length; Y++)
                    me.charCodeAt(Y) === 13 && (xe.push(Y - ue + 1), ye.push({ ParagraphSheet: { DefaultStyleSheet: 0, Properties: N(Object.assign(Object.assign({}, r), I.paragraphStyle), oe) }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }), ue = Y + 1);
            const Fe = x(Object.assign(Object.assign({}, s), { font: be }), oe), Oe = I.styleRuns || [{ length: me.length, style: I.style || {} }], Pe = [], Te = [];
            let se = me.length;
            for (const Y of Oe) {
                let ue = Math.min(Y.length, se);
                se -= ue, ue && (se === 1 && Y === Oe[Oe.length - 1] && (ue++, se--), Te.push(ue), Pe.push({ StyleSheet: { StyleSheetData: x(Object.assign(Object.assign({ kerning: 0, autoKerning: !0, fillColor: { r: 0, g: 0, b: 0 } }, I.style), Y.style), oe) } }));
            }
            se && Oe.length && (Te.push(se), Pe.push({ StyleSheet: { StyleSheetData: x(Object.assign({ kerning: 0, autoKerning: !0, fillColor: { r: 0, g: 0, b: 0 } }, I.style), oe) } }));
            const ge = Object.assign(Object.assign({}, o), I.gridInfo), Ee = I.orientation === "vertical" ? 2 : 0, Ae = I.orientation === "vertical" ? 1 : 0, Ce = I.shapeType === "box" ? 1 : 0, Me = { ShapeType: Ce };
            Ce === 0 ? Me.PointBase = I.pointBase || [0, 0] : Me.BoxBounds = I.boxBounds || [0, 0, 0, 0], Me.Base = { ShapeType: Ce, TransformPoint0: [1, 0], TransformPoint1: [0, 1], TransformPoint2: [0, 0] };
            const P = { KinsokuSet: [{ Name: "PhotoshopKinsokuHard", NoStart: "、。，．・：；？！ー―’”）〕］｝〉》」』】ヽヾゝゞ々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ゛゜?!)]},.:;℃℉¢％‰", NoEnd: "‘“（〔［｛〈《「『【([{￥＄£＠§〒＃", Keep: "―‥", Hanging: "、。.," }, { Name: "PhotoshopKinsokuSoft", NoStart: "、。，．・：；？！’”）〕］｝〉》」』】ヽヾゝゞ々", NoEnd: "‘“（〔［｛〈《「『【", Keep: "―‥", Hanging: "、。.," }], MojiKumiSet: [{ InternalName: "Photoshop6MojiKumiSet1" }, { InternalName: "Photoshop6MojiKumiSet2" }, { InternalName: "Photoshop6MojiKumiSet3" }, { InternalName: "Photoshop6MojiKumiSet4" }], TheNormalStyleSheet: 0, TheNormalParagraphSheet: 0, ParagraphSheetSet: [{ Name: "Normal RGB", DefaultStyleSheet: 0, Properties: N(Object.assign(Object.assign({}, r), I.paragraphStyle), oe) }], StyleSheetSet: [{ Name: "Normal RGB", StyleSheetData: Fe }], FontSet: oe.map(Y => ({ Name: Y.name, Script: Y.script || 0, FontType: Y.type || 0, Synthetic: Y.synthetic || 0 })), SuperscriptSize: (g = I.superscriptSize) !== null && g !== void 0 ? g : .583, SuperscriptPosition: (O = I.superscriptPosition) !== null && O !== void 0 ? O : .333, SubscriptSize: (C = I.subscriptSize) !== null && C !== void 0 ? C : .583, SubscriptPosition: (V = I.subscriptPosition) !== null && V !== void 0 ? V : .333, SmallCapSize: (q = I.smallCapSize) !== null && q !== void 0 ? q : .7 };
            return { EngineDict: { Editor: { Text: me }, ParagraphRun: { DefaultRunData: { ParagraphSheet: { DefaultStyleSheet: 0, Properties: {} }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }, RunArray: ye, RunLengthArray: xe, IsJoinable: 1 }, StyleRun: { DefaultRunData: { StyleSheet: { StyleSheetData: {} } }, RunArray: Pe, RunLengthArray: Te, IsJoinable: 2 }, GridInfo: { GridIsOn: !!ge.isOn, ShowGrid: !!ge.show, GridSize: (J = ge.size) !== null && J !== void 0 ? J : 18, GridLeading: (fe = ge.leading) !== null && fe !== void 0 ? fe : 22, GridColor: u(ge.color), GridLeadingFillColor: u(ge.color), AlignLineHeightToGridFlags: !!ge.alignLineHeightToGridFlags }, AntiAlias: a.indexOf((Q = I.antiAlias) !== null && Q !== void 0 ? Q : "sharp"), UseFractionalGlyphWidths: (re = I.useFractionalGlyphWidths) !== null && re !== void 0 ? re : !0, Rendered: { Version: 1, Shapes: { WritingDirection: Ee, Children: [{ ShapeType: Ce, Procession: Ae, Lines: { WritingDirection: Ee, Children: [] }, Cookie: { Photoshop: Me } }] } } }, ResourceDict: Object.assign({}, P), DocumentResources: Object.assign({}, P) };
        }
        return un;
    }
    var En = {}, lr;
    function Cs() {
        if (lr)
            return En;
        lr = 1, Object.defineProperty(En, "__esModule", { value: !0 }), En.decodeEngineData2 = a;
        const e = { 0: { uproot: !0, children: { 0: { name: "Type" }, 1: { name: "Values" } } } }, r = { 0: { name: "Font" }, 1: { name: "FontSize" }, 2: { name: "FauxBold" }, 3: { name: "FauxItalic" }, 4: { name: "AutoLeading" }, 5: { name: "Leading" }, 6: { name: "HorizontalScale" }, 7: { name: "VerticalScale" }, 8: { name: "Tracking" }, 9: { name: "BaselineShift" }, 11: { name: "Kerning?" }, 12: { name: "FontCaps" }, 13: { name: "FontBaseline" }, 15: { name: "Strikethrough?" }, 16: { name: "Underline?" }, 18: { name: "Ligatures" }, 19: { name: "DLigatures" }, 23: { name: "Fractions" }, 24: { name: "Ordinals" }, 28: { name: "StylisticAlternates" }, 30: { name: "OldStyle?" }, 35: { name: "BaselineDirection" }, 38: { name: "Language" }, 52: { name: "NoBreak" }, 53: { name: "FillColor", children: e }, 54: { name: "StrokeColor", children: e }, 55: { children: { 99: { uproot: !0 } } }, 79: { children: e } }, s = { 0: { name: "Justification" }, 1: { name: "FirstLineIndent" }, 2: { name: "StartIndent" }, 3: { name: "EndIndent" }, 4: { name: "SpaceBefore" }, 5: { name: "SpaceAfter" }, 7: { name: "AutoLeading" }, 9: { name: "AutoHyphenate" }, 10: { name: "HyphenatedWordSize" }, 11: { name: "PreHyphen" }, 12: { name: "PostHyphen" }, 13: { name: "ConsecutiveHyphens?" }, 14: { name: "Zone" }, 15: { name: "HypenateCapitalizedWords" }, 17: { name: "WordSpacing" }, 18: { name: "LetterSpacing" }, 19: { name: "GlyphSpacing" }, 32: { name: "StyleSheet", children: r } }, o = { name: "StyleSheetData", children: r }, n = { 0: { name: "ResourceDict", children: { 1: { name: "FontSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 2: { name: "FontType" } } } } } } } } }, 2: { name: "2", children: {} }, 3: { name: "MojiKumiSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "InternalName" } } } } } } }, 4: { name: "KinsokuSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 5: { uproot: !0, children: { 0: { name: "NoStart" }, 1: { name: "NoEnd" }, 2: { name: "Keep" }, 3: { name: "Hanging" }, 4: { name: "Name" } } } } } } } } }, 5: { name: "StyleSheetSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 6: o } } } } } }, 6: { name: "ParagraphSheetSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 5: { name: "Properties", children: s }, 6: { name: "DefaultStyleSheet" } } } } } } }, 8: { name: "TextFrameSet", children: { 0: { uproot: !0, children: { 0: { name: "path", children: { 0: { name: "name" }, 1: { name: "bezierCurve", children: { 0: { name: "controlPoints" } } }, 2: { name: "data", children: { 0: { name: "type" }, 1: { name: "orientation" }, 2: { name: "frameMatrix" }, 4: { name: "4" }, 6: { name: "textRange" }, 7: { name: "rowGutter" }, 8: { name: "columnGutter" }, 9: { name: "9" }, 10: { name: "baselineAlignment", children: { 0: { name: "flag" }, 1: { name: "min" } } }, 11: { name: "pathData", children: { 1: { name: "1" }, 0: { name: "reversed" }, 2: { name: "2" }, 3: { name: "3" }, 4: { name: "spacing" }, 5: { name: "5" }, 6: { name: "6" }, 7: { name: "7" }, 18: { name: "18" } } }, 12: { name: "12" }, 13: { name: "13" } } }, 3: { name: "3" }, 97: { name: "uuid" } } } } } } }, 9: { name: "Predefined", children: { 0: { children: { 0: { uproot: !0 } } }, 1: { children: { 0: { uproot: !0 } } } } } } }, 1: { name: "EngineDict", children: { 0: { name: "0", children: { 3: { name: "SuperscriptSize" }, 4: { name: "SuperscriptPosition" }, 5: { name: "SubscriptSize" }, 6: { name: "SubscriptPosition" }, 7: { name: "SmallCapSize" }, 8: { name: "UseFractionalGlyphWidths" }, 15: { children: { 0: { uproot: !0 } } } } }, 1: { name: "Editors?", children: { 0: { name: "Editor", children: { 0: { name: "Text" }, 5: { name: "ParagraphRun", children: { 0: { name: "RunArray", children: { 0: { name: "ParagraphSheet", children: { 0: { uproot: !0, children: { 0: { name: "0" }, 5: { name: "5", children: s }, 6: { name: "6" } } } } }, 1: { name: "RunLength" } } } } }, 6: { name: "StyleRun", children: { 0: { name: "RunArray", children: { 0: { name: "StyleSheet", children: { 0: { uproot: !0, children: { 6: o } } } }, 1: { name: "RunLength" } } } } } } }, 1: { name: "FontVectorData ???" } } }, 2: { name: "StyleSheet", children: r }, 3: { name: "ParagraphSheet", children: s } } } };
        function i(l, h) {
            var c, u;
            if (l === null)
                return l;
            if (Array.isArray(l))
                return l.map(f => i(f, h));
            if (typeof l != "object")
                return l;
            let d = {};
            for (const f of Object.keys(l))
                if (h[f])
                    if (h[f].uproot) {
                        f !== "99" && (d = i(l[f], (c = h[f].children) !== null && c !== void 0 ? c : {})), l[99] && (d._type = l[99]);
                        break;
                    }
                    else
                        d[h[f].name || f] = i(l[f], (u = h[f].children) !== null && u !== void 0 ? u : {});
                else
                    f === "99" ? d._type = l[f] : d[f] = i(l[f], {});
            return d;
        }
        function a(l) { return i(l, n); }
        return En;
    }
    var cr;
    function si() {
        return cr || (cr = 1, (function (e) {
            Object.defineProperty(e, "__esModule", { value: !0 }), e.booleanOperations = e.infoHandlersMap = e.infoHandlers = void 0, e.readBezierKnot = A, e.readVectorMask = N, e.hasMultiEffects = ce;
            const r = ni(), s = Rs(), o = Ht(), n = Xt(), i = hn(), a = ri(), l = Fs(), h = Ds(), c = Cs(), u = "abcdefghijklmnopqrstuvwxyz";
            e.infoHandlers = [], e.infoHandlersMap = {};
            function d(t, y, b, R) { const j = { key: t, has: y, read: b, write: R }; e.infoHandlers.push(j), e.infoHandlersMap[j.key] = j; }
            function f(t, y) { e.infoHandlersMap[t] = e.infoHandlersMap[y]; }
            function m(t) { return y => y[t] !== void 0; }
            function _(t) {
                if ((0, n.readUint32)(t))
                    throw new Error(`Resource size above 4 GB limit at ${t.offset.toString(16)}`);
                return (0, n.readUint32)(t);
            }
            function k(t, y) { (0, i.writeUint32)(t, 0), (0, i.writeUint32)(t, y); }
            d("TySh", m("text"), (t, y, b) => {
                if ((0, n.readInt16)(t) !== 1)
                    throw new Error("Invalid TySh version");
                const R = [];
                for (let le = 0; le < 6; le++)
                    R.push((0, n.readFloat64)(t));
                if ((0, n.readInt16)(t) !== 50)
                    throw new Error("Invalid TySh text version");
                const j = (0, a.readVersionAndDescriptor)(t);
                if ((0, n.readInt16)(t) !== 1)
                    throw new Error("Invalid TySh warp version");
                const K = (0, a.readVersionAndDescriptor)(t);
                if (y.text = { transform: R, left: (0, n.readFloat32)(t), top: (0, n.readFloat32)(t), right: (0, n.readFloat32)(t), bottom: (0, n.readFloat32)(t), text: j["Txt "].replace(/\r/g, `
`), index: j.TextIndex || 0, gridding: a.textGridding.decode(j.textGridding), antiAlias: a.Annt.decode(j.AntA), orientation: a.Ornt.decode(j.Ornt), warp: { style: a.warpStyle.decode(K.warpStyle), value: K.warpValue || 0, perspective: K.warpPerspective || 0, perspectiveOther: K.warpPerspectiveOther || 0, rotate: a.Ornt.decode(K.warpRotate) } }, j.bounds && (y.text.bounds = (0, a.descBoundsToBounds)(j.bounds)), j.boundingBox && (y.text.boundingBox = (0, a.descBoundsToBounds)(j.boundingBox)), j.EngineData) {
                    const le = (0, l.parseEngineData)(j.EngineData), D = (0, h.decodeEngineData)(le);
                    y.text = Object.assign(Object.assign({}, y.text), D);
                }
                (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.text, R = b.warp || {}, j = b.transform || [1, 0, 0, 1, 0, 0], K = Object.assign(Object.assign(Object.assign({ "Txt ": (b.text || "").replace(/\r?\n/g, "\r"), textGridding: a.textGridding.encode(b.gridding), Ornt: a.Ornt.encode(b.orientation), AntA: a.Annt.encode(b.antiAlias) }, b.bounds ? { bounds: (0, a.boundsToDescBounds)(b.bounds) } : {}), b.boundingBox ? { boundingBox: (0, a.boundsToDescBounds)(b.boundingBox) } : {}), { TextIndex: b.index || 0, EngineData: (0, l.serializeEngineData)((0, h.encodeEngineData)(b)) });
                (0, i.writeInt16)(t, 1);
                for (let le = 0; le < 6; le++)
                    (0, i.writeFloat64)(t, j[le]);
                (0, i.writeInt16)(t, 50), (0, a.writeVersionAndDescriptor)(t, "", "TxLr", K, "text"), (0, i.writeInt16)(t, 1), (0, a.writeVersionAndDescriptor)(t, "", "warp", S(R)), (0, i.writeFloat32)(t, b.left), (0, i.writeFloat32)(t, b.top), (0, i.writeFloat32)(t, b.right), (0, i.writeFloat32)(t, b.bottom);
            }), d("SoCo", t => t.vectorFill !== void 0 && t.vectorStroke === void 0 && t.vectorFill.type === "color", (t, y) => { const b = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(b); }, (t, y) => { const { descriptor: b } = (0, a.serializeVectorContent)(y.vectorFill); (0, a.writeVersionAndDescriptor)(t, "", "null", b); }), d("GdFl", t => t.vectorFill !== void 0 && t.vectorStroke === void 0 && (t.vectorFill.type === "solid" || t.vectorFill.type === "noise"), (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(R), (0, n.skipBytes)(t, b()); }, (t, y) => { const { descriptor: b } = (0, a.serializeVectorContent)(y.vectorFill); (0, a.writeVersionAndDescriptor)(t, "", "null", b); }), d("PtFl", t => t.vectorFill !== void 0 && t.vectorStroke === void 0 && t.vectorFill.type === "pattern", (t, y) => { const b = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(b); }, (t, y) => { const { descriptor: b } = (0, a.serializeVectorContent)(y.vectorFill); (0, a.writeVersionAndDescriptor)(t, "", "null", b); }), d("vscg", t => t.vectorFill !== void 0 && t.vectorStroke !== void 0, (t, y, b) => { (0, n.readSignature)(t); const R = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(R), (0, n.skipBytes)(t, b()); }, (t, y) => { const { descriptor: b, key: R } = (0, a.serializeVectorContent)(y.vectorFill); (0, i.writeSignature)(t, R), (0, a.writeVersionAndDescriptor)(t, "", "null", b); });
            function A(t, y, b) { const R = (0, n.readFixedPointPath32)(t) * b, j = (0, n.readFixedPointPath32)(t) * y, K = (0, n.readFixedPointPath32)(t) * b, le = (0, n.readFixedPointPath32)(t) * y, D = (0, n.readFixedPointPath32)(t) * b, ee = (0, n.readFixedPointPath32)(t) * y; return [j, R, le, K, ee, D]; }
            function B(t, y, b, R) { (0, i.writeFixedPointPath32)(t, y[1] / R), (0, i.writeFixedPointPath32)(t, y[0] / b), (0, i.writeFixedPointPath32)(t, y[3] / R), (0, i.writeFixedPointPath32)(t, y[2] / b), (0, i.writeFixedPointPath32)(t, y[5] / R), (0, i.writeFixedPointPath32)(t, y[4] / b); }
            e.booleanOperations = ["exclude", "combine", "subtract", "intersect"];
            function N(t, y, b, R, j) {
                const K = t.offset + j, le = y.paths;
                let D;
                for (; K - t.offset >= 26;) {
                    const ee = (0, n.readUint16)(t);
                    switch (ee) {
                        case 0:
                        case 3: {
                            (0, n.readUint16)(t);
                            const w = (0, n.readInt16)(t), z = (0, n.readUint16)(t);
                            (0, n.skipBytes)(t, 18), D = { open: ee === 3, knots: [], fillRule: z === 2 ? "non-zero" : "even-odd" }, w !== -1 && (D.operation = e.booleanOperations[w]), le.push(D);
                            break;
                        }
                        case 1:
                        case 2:
                        case 4:
                        case 5:
                            D.knots.push({ linked: ee === 1 || ee === 4, points: A(t, b, R) });
                            break;
                        case 6:
                            (0, n.skipBytes)(t, 24);
                            break;
                        case 7: {
                            const w = (0, n.readFixedPointPath32)(t), z = (0, n.readFixedPointPath32)(t), G = (0, n.readFixedPointPath32)(t), X = (0, n.readFixedPointPath32)(t), L = (0, n.readFixedPointPath32)(t);
                            (0, n.skipBytes)(t, 4), y.clipboard = { top: w, left: z, bottom: G, right: X, resolution: L };
                            break;
                        }
                        case 8:
                            y.fillStartsWithAllPixels = !!(0, n.readUint16)(t), (0, n.skipBytes)(t, 22);
                            break;
                        default: throw new Error("Invalid vmsk section");
                    }
                }
                return le;
            }
            d("vmsk", m("vectorMask"), (t, y, b, { width: R, height: j }) => {
                if ((0, n.readUint32)(t) !== 3)
                    throw new Error("Invalid vmsk version");
                y.vectorMask = { paths: [] };
                const K = y.vectorMask, le = (0, n.readUint32)(t);
                K.invert = (le & 1) !== 0, K.notLink = (le & 2) !== 0, K.disable = (le & 4) !== 0, N(t, K, R, j, b()), (0, n.skipBytes)(t, b());
            }, (t, y, { width: b, height: R }) => {
                const j = y.vectorMask, K = (j.invert ? 1 : 0) | (j.notLink ? 2 : 0) | (j.disable ? 4 : 0);
                (0, i.writeUint32)(t, 3), (0, i.writeUint32)(t, K), (0, i.writeUint16)(t, 6), (0, i.writeZeros)(t, 24);
                const le = j.clipboard;
                le && ((0, i.writeUint16)(t, 7), (0, i.writeFixedPointPath32)(t, le.top), (0, i.writeFixedPointPath32)(t, le.left), (0, i.writeFixedPointPath32)(t, le.bottom), (0, i.writeFixedPointPath32)(t, le.right), (0, i.writeFixedPointPath32)(t, le.resolution), (0, i.writeZeros)(t, 4)), (0, i.writeUint16)(t, 8), (0, i.writeUint16)(t, j.fillStartsWithAllPixels ? 1 : 0), (0, i.writeZeros)(t, 22);
                for (const D of j.paths) {
                    (0, i.writeUint16)(t, D.open ? 3 : 0), (0, i.writeUint16)(t, D.knots.length), (0, i.writeUint16)(t, D.operation ? e.booleanOperations.indexOf(D.operation) : -1), (0, i.writeUint16)(t, D.fillRule === "non-zero" ? 2 : 1), (0, i.writeZeros)(t, 18);
                    const ee = D.open ? 4 : 1, w = D.open ? 5 : 2;
                    for (const { linked: z, points: G } of D.knots)
                        (0, i.writeUint16)(t, z ? ee : w), B(t, G, b, R);
                }
            }), f("vsms", "vmsk"), d("vowv", m("vowv"), (t, y) => { y.vowv = (0, n.readUint32)(t); }, (t, y) => { (0, i.writeUint32)(t, y.vowv); }), d("vogk", m("vectorOrigination"), (t, y, b) => {
                if ((0, n.readInt32)(t) !== 1)
                    throw new Error("Invalid vogk version");
                const R = (0, a.readVersionAndDescriptor)(t);
                y.vectorOrigination = { keyDescriptorList: [] };
                for (const j of R.keyDescriptorList) {
                    const K = {};
                    j.keyShapeInvalidated != null && (K.keyShapeInvalidated = j.keyShapeInvalidated), j.keyOriginType != null && (K.keyOriginType = j.keyOriginType), j.keyOriginResolution != null && (K.keyOriginResolution = j.keyOriginResolution), j.keyOriginShapeBBox && (K.keyOriginShapeBoundingBox = { top: (0, a.parseUnitsOrNumber)(j.keyOriginShapeBBox["Top "]), left: (0, a.parseUnitsOrNumber)(j.keyOriginShapeBBox.Left), bottom: (0, a.parseUnitsOrNumber)(j.keyOriginShapeBBox.Btom), right: (0, a.parseUnitsOrNumber)(j.keyOriginShapeBBox.Rght) });
                    const le = j.keyOriginRRectRadii;
                    le && (K.keyOriginRRectRadii = { topRight: (0, a.parseUnits)(le.topRight), topLeft: (0, a.parseUnits)(le.topLeft), bottomLeft: (0, a.parseUnits)(le.bottomLeft), bottomRight: (0, a.parseUnits)(le.bottomRight) });
                    const D = j.keyOriginBoxCorners;
                    D && (K.keyOriginBoxCorners = [{ x: D.rectangleCornerA.Hrzn, y: D.rectangleCornerA.Vrtc }, { x: D.rectangleCornerB.Hrzn, y: D.rectangleCornerB.Vrtc }, { x: D.rectangleCornerC.Hrzn, y: D.rectangleCornerC.Vrtc }, { x: D.rectangleCornerD.Hrzn, y: D.rectangleCornerD.Vrtc }]);
                    const ee = j.Trnf;
                    ee && (K.transform = [ee.xx, ee.xy, ee.yx, ee.yy, ee.tx, ee.ty]), y.vectorOrigination.keyDescriptorList.push(K);
                }
                (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.vectorOrigination, R = { keyDescriptorList: [] };
                for (let j = 0; j < b.keyDescriptorList.length; j++) {
                    const K = b.keyDescriptorList[j];
                    R.keyDescriptorList.push({});
                    const le = R.keyDescriptorList[R.keyDescriptorList.length - 1];
                    K.keyOriginType != null && (le.keyOriginType = K.keyOriginType), K.keyOriginResolution != null && (le.keyOriginResolution = K.keyOriginResolution);
                    const D = K.keyOriginRRectRadii;
                    D && (le.keyOriginRRectRadii = { unitValueQuadVersion: 1, topRight: (0, a.unitsValue)(D.topRight, "topRight"), topLeft: (0, a.unitsValue)(D.topLeft, "topLeft"), bottomLeft: (0, a.unitsValue)(D.bottomLeft, "bottomLeft"), bottomRight: (0, a.unitsValue)(D.bottomRight, "bottomRight") });
                    const ee = K.keyOriginShapeBoundingBox;
                    ee && (le.keyOriginShapeBBox = { unitValueQuadVersion: 1, "Top ": (0, a.unitsValue)(ee.top, "top"), Left: (0, a.unitsValue)(ee.left, "left"), Btom: (0, a.unitsValue)(ee.bottom, "bottom"), Rght: (0, a.unitsValue)(ee.right, "right") });
                    const w = K.keyOriginBoxCorners;
                    w && w.length === 4 && (le.keyOriginBoxCorners = { rectangleCornerA: { Hrzn: w[0].x, Vrtc: w[0].y }, rectangleCornerB: { Hrzn: w[1].x, Vrtc: w[1].y }, rectangleCornerC: { Hrzn: w[2].x, Vrtc: w[2].y }, rectangleCornerD: { Hrzn: w[3].x, Vrtc: w[3].y } });
                    const z = K.transform;
                    z && z.length === 6 && (le.Trnf = { xx: z[0], xy: z[1], yx: z[2], yy: z[3], tx: z[4], ty: z[5] }), K.keyShapeInvalidated != null && (le.keyShapeInvalidated = K.keyShapeInvalidated), le.keyOriginIndex = j;
                }
                (0, i.writeInt32)(t, 1), (0, a.writeVersionAndDescriptor)(t, "", "null", R);
            }), d("lmfx", t => t.effects !== void 0 && ce(t.effects), (t, y, b) => {
                if ((0, n.readUint32)(t) !== 0)
                    throw new Error("Invalid lmfx version");
                const j = (0, a.readVersionAndDescriptor)(t);
                y.effects = (0, a.parseEffects)(j, !!t.logMissingFeatures), (0, n.skipBytes)(t, b());
            }, (t, y, b, R) => { const j = (0, a.serializeEffects)(y.effects, !!R.logMissingFeatures, !0); (0, i.writeUint32)(t, 0), (0, a.writeVersionAndDescriptor)(t, "", "null", j); }), d("lrFX", m("effects"), (t, y, b) => { y.effects || (y.effects = (0, s.readEffects)(t)), (0, n.skipBytes)(t, b()); }, (t, y) => { (0, s.writeEffects)(t, y.effects); }), d("luni", m("name"), (t, y, b) => {
                if (b() > 4) {
                    const R = (0, n.readUint32)(t);
                    b() >= R * 2 ? y.name = (0, n.readUnicodeStringWithLength)(t, R) : t.logDevFeatures && t.log("name in luni section is too long");
                }
                else
                    t.logDevFeatures && t.log("empty luni section");
                (0, n.skipBytes)(t, b());
            }, (t, y) => { (0, i.writeUnicodeString)(t, y.name); }), d("lnsr", m("nameSource"), (t, y) => y.nameSource = (0, n.readSignature)(t), (t, y) => (0, i.writeSignature)(t, y.nameSource)), d("lyid", m("id"), (t, y) => { y.id = (0, n.readUint32)(t); }, (t, y, b, R) => {
                let j = y.id;
                for (; R.layerIds.has(j);)
                    j += 100;
                (0, i.writeUint32)(t, j), R.layerIds.add(j), R.layerToId.set(y, j);
            }), d("lsct", m("sectionDivider"), (t, y, b) => { y.sectionDivider = { type: (0, n.readUint32)(t) }, b() && ((0, n.checkSignature)(t, "8BIM"), y.sectionDivider.key = (0, n.readSignature)(t)), b() && (y.sectionDivider.subType = (0, n.readUint32)(t)); }, (t, y) => { (0, i.writeUint32)(t, y.sectionDivider.type), y.sectionDivider.key && ((0, i.writeSignature)(t, "8BIM"), (0, i.writeSignature)(t, y.sectionDivider.key), y.sectionDivider.subType !== void 0 && (0, i.writeUint32)(t, y.sectionDivider.subType)); }), f("lsdk", "lsct"), d("clbl", m("blendClippendElements"), (t, y) => { y.blendClippendElements = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, i.writeUint8)(t, y.blendClippendElements ? 1 : 0), (0, i.writeZeros)(t, 3); }), d("infx", m("blendInteriorElements"), (t, y) => { y.blendInteriorElements = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, i.writeUint8)(t, y.blendInteriorElements ? 1 : 0), (0, i.writeZeros)(t, 3); }), d("knko", m("knockout"), (t, y) => { y.knockout = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, i.writeUint8)(t, y.knockout ? 1 : 0), (0, i.writeZeros)(t, 3); }), d("lmgm", m("layerMaskAsGlobalMask"), (t, y) => { y.layerMaskAsGlobalMask = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, i.writeUint8)(t, y.layerMaskAsGlobalMask ? 1 : 0), (0, i.writeZeros)(t, 3); }), d("lspf", m("protected"), (t, y) => { const b = (0, n.readUint32)(t); y.protected = { transparency: (b & 1) !== 0, composite: (b & 2) !== 0, position: (b & 4) !== 0 }, b & 8 && (y.protected.artboards = !0); }, (t, y) => { const b = (y.protected.transparency ? 1 : 0) | (y.protected.composite ? 2 : 0) | (y.protected.position ? 4 : 0) | (y.protected.artboards ? 8 : 0); (0, i.writeUint32)(t, b); }), d("lclr", m("layerColor"), (t, y) => { const b = (0, n.readUint16)(t); (0, n.skipBytes)(t, 6), y.layerColor = o.layerColors[b]; }, (t, y) => { const b = o.layerColors.indexOf(y.layerColor); (0, i.writeUint16)(t, b === -1 ? 0 : b), (0, i.writeZeros)(t, 6); }), d("shmd", t => t.timestamp !== void 0 || t.animationFrames !== void 0 || t.animationFrameFlags !== void 0 || t.timeline !== void 0 || t.comps !== void 0, (t, y, b) => {
                const R = (0, n.readUint32)(t);
                for (let j = 0; j < R; j++) {
                    (0, n.checkSignature)(t, "8BIM");
                    const K = (0, n.readSignature)(t);
                    (0, n.readUint8)(t), (0, n.skipBytes)(t, 3), (0, n.readSection)(t, 1, le => {
                        if (K === "cust") {
                            const D = (0, a.readVersionAndDescriptor)(t);
                            D.layerTime !== void 0 && (y.timestamp = D.layerTime);
                        }
                        else if (K === "mlst") {
                            const D = (0, a.readVersionAndDescriptor)(t);
                            y.animationFrames = [];
                            for (let ee = 0; ee < D.LaSt.length; ee++) {
                                const w = D.LaSt[ee], z = { frames: w.FrLs };
                                w.enab !== void 0 && (z.enable = w.enab), w.Ofst && (z.offset = (0, a.horzVrtcToXY)(w.Ofst)), w.FXRf && (z.referencePoint = (0, a.horzVrtcToXY)(w.FXRf)), w.Lefx && (z.effects = (0, a.parseEffects)(w.Lefx, !!t.logMissingFeatures)), w.blendOptions && w.blendOptions.Opct && (z.opacity = (0, a.parsePercent)(w.blendOptions.Opct)), y.animationFrames.push(z);
                            }
                        }
                        else if (K === "mdyn") {
                            (0, n.readUint16)(t);
                            const D = (0, n.readUint8)(t), ee = (0, n.readUint8)(t);
                            y.animationFrameFlags = { propagateFrameOne: !D, unifyLayerPosition: (ee & 1) !== 0, unifyLayerStyle: (ee & 2) !== 0, unifyLayerVisibility: (ee & 4) !== 0 };
                        }
                        else if (K === "tmln") {
                            const D = (0, a.readVersionAndDescriptor)(t), ee = D.timeScope, w = { start: (0, a.frac)(ee.Strt), duration: (0, a.frac)(ee.duration), inTime: (0, a.frac)(ee.inTime), outTime: (0, a.frac)(ee.outTime), autoScope: D.autoScope, audioLevel: D.audioLevel };
                            D.trackList && (w.tracks = (0, a.parseTrackList)(D.trackList, !!t.logMissingFeatures)), y.timeline = w;
                        }
                        else if (K === "cmls") {
                            const D = (0, a.readVersionAndDescriptor)(t);
                            y.comps = { settings: [] }, D.origFXRefPoint && (y.comps.originalEffectsReferencePoint = { x: D.origFXRefPoint.Hrzn, y: D.origFXRefPoint.Vrtc });
                            for (const ee of D.layerSettings) {
                                y.comps.settings.push({ compList: ee.compList });
                                const w = y.comps.settings[y.comps.settings.length - 1];
                                "enab" in ee && (w.enabled = ee.enab), ee.Ofst && (w.offset = { x: ee.Ofst.Hrzn, y: ee.Ofst.Vrtc }), ee.FXRefPoint && (w.effectsReferencePoint = { x: ee.FXRefPoint.Hrzn, y: ee.FXRefPoint.Vrtc });
                            }
                        }
                        else
                            K === "extn" && (0, a.readVersionAndDescriptor)(t), t.logMissingFeatures && t.log('Unhandled "shmd" section key', K);
                        (0, n.skipBytes)(t, le());
                    });
                }
                (0, n.skipBytes)(t, b());
            }, (t, y, b, R) => {
                const { animationFrames: j, animationFrameFlags: K, timestamp: le, timeline: D, comps: ee } = y;
                let w = 0;
                j && w++, K && w++, D && w++, le !== void 0 && w++, ee && w++, (0, i.writeUint32)(t, w), j && ((0, i.writeSignature)(t, "8BIM"), (0, i.writeSignature)(t, "mlst"), (0, i.writeUint8)(t, 0), (0, i.writeZeros)(t, 3), (0, i.writeSection)(t, 2, () => {
                    var z;
                    const G = { LaID: (z = y.id) !== null && z !== void 0 ? z : 0, LaSt: [] };
                    for (let X = 0; X < j.length; X++) {
                        const L = j[X], de = {};
                        L.enable !== void 0 && (de.enab = L.enable), de.FrLs = L.frames, L.offset && (de.Ofst = (0, a.xyToHorzVrtc)(L.offset)), L.referencePoint && (de.FXRf = (0, a.xyToHorzVrtc)(L.referencePoint)), L.effects && (de.Lefx = (0, a.serializeEffects)(L.effects, !1, !1)), L.opacity !== void 0 && (de.blendOptions = { Opct: (0, a.unitsPercent)(L.opacity) }), G.LaSt.push(de);
                    }
                    (0, a.writeVersionAndDescriptor)(t, "", "null", G);
                }, !0)), K && ((0, i.writeSignature)(t, "8BIM"), (0, i.writeSignature)(t, "mdyn"), (0, i.writeUint8)(t, 0), (0, i.writeZeros)(t, 3), (0, i.writeSection)(t, 2, () => { (0, i.writeUint16)(t, 0), (0, i.writeUint8)(t, K.propagateFrameOne ? 0 : 15), (0, i.writeUint8)(t, (K.unifyLayerPosition ? 1 : 0) | (K.unifyLayerStyle ? 2 : 0) | (K.unifyLayerVisibility ? 4 : 0)); })), D && ((0, i.writeSignature)(t, "8BIM"), (0, i.writeSignature)(t, "tmln"), (0, i.writeUint8)(t, 0), (0, i.writeZeros)(t, 3), (0, i.writeSection)(t, 2, () => {
                    const z = { Vrsn: 1, timeScope: { Vrsn: 1, Strt: D.start, duration: D.duration, inTime: D.inTime, outTime: D.outTime }, autoScope: D.autoScope, audioLevel: D.audioLevel };
                    D.tracks && (z.trackList = (0, a.serializeTrackList)(D.tracks));
                    const G = R.layerToId.get(y) || y.id;
                    if (!G)
                        throw new Error("You need to provide layer.id value whan writing document with animations");
                    z.LyrI = G, (0, a.writeVersionAndDescriptor)(t, "", "null", z, "anim");
                }, !0)), le !== void 0 && ((0, i.writeSignature)(t, "8BIM"), (0, i.writeSignature)(t, "cust"), (0, i.writeUint8)(t, 0), (0, i.writeZeros)(t, 3), (0, i.writeSection)(t, 2, () => { const z = { layerTime: le }; (0, a.writeVersionAndDescriptor)(t, "", "metadata", z); }, !0)), ee && ((0, i.writeSignature)(t, "8BIM"), (0, i.writeSignature)(t, "cmls"), (0, i.writeUint8)(t, 0), (0, i.writeZeros)(t, 3), (0, i.writeSection)(t, 2, () => {
                    const z = R.layerToId.get(y) || y.id;
                    if (!z)
                        throw new Error("You need to provide layer.id value whan writing document with layer comps");
                    const G = {};
                    ee.originalEffectsReferencePoint && (G.origFXRefPoint = { Hrzn: ee.originalEffectsReferencePoint.x, Vrtc: ee.originalEffectsReferencePoint.y }), G.LyrI = z, G.layerSettings = [];
                    for (const X of ee.settings) {
                        const L = {};
                        X.enabled !== void 0 && (L.enab = X.enabled), X.offset && (L.Ofst = { Hrzn: X.offset.x, Vrtc: X.offset.y }), X.effectsReferencePoint && (L.FXRefPoint = { Hrzn: X.effectsReferencePoint.x, Vrtc: X.effectsReferencePoint.y }), L.compList = X.compList, G.layerSettings.push(L);
                    }
                    (0, a.writeVersionAndDescriptor)(t, "", "null", G);
                }, !0));
            }), d("PxSc", () => !1, (t, y) => { const b = (0, a.readVersionAndDescriptor)(t, !0); b.pixelSourceType === 1986285651 ? y.pixelSource = { type: "vdPS", origin: { x: b.origin.Hrzn, y: b.origin.Vrtc }, interpretation: { interpretAlpha: b.interpretation.interpretAlpha.split(".")[1], profile: b.interpretation.profile }, frameReader: { type: "QTFR", link: { name: b.frameReader["Lnk "]["Nm  "], fullPath: b.frameReader["Lnk "].fullPath, originalPath: b.frameReader["Lnk "].originalPath, relativePath: b.frameReader["Lnk "].relPath, alias: b.frameReader["Lnk "].alis }, mediaDescriptor: b.frameReader.mediaDescriptor }, showAlteredVideo: b.showAlteredVideo } : t.log("Unknown pixelSourceType"); }, (t, y) => { const b = y.pixelSource, R = { _name: "", _classID: "PixelSource", pixelSourceType: 1986285651, descVersion: 1, origin: { Hrzn: b.origin.x, Vrtc: b.origin.y }, interpretation: { _name: "", _classID: "footageInterpretation", Vrsn: 1, interpretAlpha: `alphaInterpretation.${b.interpretation.interpretAlpha}`, profile: b.interpretation.profile }, frameReader: { _name: "", _classID: "FrameReader", frameReaderType: 1364477522, descVersion: 1, "Lnk ": { _name: "", _classID: "ExternalFileLink", descVersion: 2, "Nm  ": b.frameReader.link.name, fullPath: b.frameReader.link.fullPath, originalPath: b.frameReader.link.originalPath, alis: b.frameReader.link.alias, relPath: b.frameReader.link.relativePath }, mediaDescriptor: b.frameReader.mediaDescriptor }, showAlteredVideo: b.showAlteredVideo }; (0, a.writeVersionAndDescriptor)(t, "", "PixelSource", R); }), d("vstk", m("vectorStroke"), (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t); y.vectorStroke = { strokeEnabled: R.strokeEnabled, fillEnabled: R.fillEnabled, lineWidth: (0, a.parseUnits)(R.strokeStyleLineWidth), lineDashOffset: (0, a.parseUnits)(R.strokeStyleLineDashOffset), miterLimit: R.strokeStyleMiterLimit, lineCapType: a.strokeStyleLineCapType.decode(R.strokeStyleLineCapType), lineJoinType: a.strokeStyleLineJoinType.decode(R.strokeStyleLineJoinType), lineAlignment: a.strokeStyleLineAlignment.decode(R.strokeStyleLineAlignment), scaleLock: R.strokeStyleScaleLock, strokeAdjust: R.strokeStyleStrokeAdjust, lineDashSet: R.strokeStyleLineDashSet.map(a.parseUnits), blendMode: a.BlnM.decode(R.strokeStyleBlendMode), opacity: (0, a.parsePercent)(R.strokeStyleOpacity), content: (0, a.parseVectorContent)(R.strokeStyleContent), resolution: R.strokeStyleResolution }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b, R, j; const K = y.vectorStroke, le = { strokeStyleVersion: 2, strokeEnabled: !!K.strokeEnabled, fillEnabled: !!K.fillEnabled, strokeStyleLineWidth: K.lineWidth || { value: 3, units: "Points" }, strokeStyleLineDashOffset: K.lineDashOffset || { value: 0, units: "Points" }, strokeStyleMiterLimit: (b = K.miterLimit) !== null && b !== void 0 ? b : 100, strokeStyleLineCapType: a.strokeStyleLineCapType.encode(K.lineCapType), strokeStyleLineJoinType: a.strokeStyleLineJoinType.encode(K.lineJoinType), strokeStyleLineAlignment: a.strokeStyleLineAlignment.encode(K.lineAlignment), strokeStyleScaleLock: !!K.scaleLock, strokeStyleStrokeAdjust: !!K.strokeAdjust, strokeStyleLineDashSet: K.lineDashSet || [], strokeStyleBlendMode: a.BlnM.encode(K.blendMode), strokeStyleOpacity: (0, a.unitsPercent)((R = K.opacity) !== null && R !== void 0 ? R : 1), strokeStyleContent: (0, a.serializeVectorContent)(K.content || { type: "color", color: { r: 0, g: 0, b: 0 } }).descriptor, strokeStyleResolution: (j = K.resolution) !== null && j !== void 0 ? j : 72 }; (0, a.writeVersionAndDescriptor)(t, "", "strokeStyle", le); }), d("artb", m("artboard"), (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t), j = R.artboardRect; y.artboard = { rect: { top: j["Top "], left: j.Left, bottom: j.Btom, right: j.Rght }, guideIndices: R.guideIndeces, presetName: R.artboardPresetName, color: (0, a.parseColor)(R["Clr "]), backgroundType: R.artboardBackgroundType }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const R = y.artboard, j = R.rect, K = { artboardRect: { "Top ": j.top, Left: j.left, Btom: j.bottom, Rght: j.right }, guideIndeces: R.guideIndices || [], artboardPresetName: R.presetName || "", "Clr ": (0, a.serializeColor)(R.color), artboardBackgroundType: (b = R.backgroundType) !== null && b !== void 0 ? b : 1 }; (0, a.writeVersionAndDescriptor)(t, "", "artboard", K); }), d("sn2P", m("usingAlignedRendering"), (t, y) => y.usingAlignedRendering = !!(0, n.readUint32)(t), (t, y) => (0, i.writeUint32)(t, y.usingAlignedRendering ? 1 : 0));
            const x = ["unknown", "vector", "raster", "image stack"];
            function E(t) {
                var y, b, R, j, K, le;
                const D = Object.assign(Object.assign({ style: a.warpStyle.decode(t.warpStyle) }, t.warpValues ? { values: t.warpValues } : { value: t.warpValue || 0 }), { perspective: t.warpPerspective || 0, perspectiveOther: t.warpPerspectiveOther || 0, rotate: a.Ornt.decode(t.warpRotate), bounds: t.bounds && { top: (0, a.parseUnitsOrNumber)(t.bounds["Top "]), left: (0, a.parseUnitsOrNumber)(t.bounds.Left), bottom: (0, a.parseUnitsOrNumber)(t.bounds.Btom), right: (0, a.parseUnitsOrNumber)(t.bounds.Rght) }, uOrder: t.uOrder, vOrder: t.vOrder });
                (t.deformNumRows != null || t.deformNumCols != null) && (D.deformNumRows = t.deformNumRows, D.deformNumCols = t.deformNumCols);
                const ee = t.customEnvelopeWarp;
                if (ee) {
                    D.customEnvelopeWarp = { meshPoints: [] };
                    const w = ((y = ee.meshPoints.find(G => G.type === "Hrzn")) === null || y === void 0 ? void 0 : y.values) || [], z = ((b = ee.meshPoints.find(G => G.type === "Vrtc")) === null || b === void 0 ? void 0 : b.values) || [];
                    for (let G = 0; G < w.length; G++)
                        D.customEnvelopeWarp.meshPoints.push({ x: w[G], y: z[G] });
                    (ee.quiltSliceX || ee.quiltSliceY) && (D.customEnvelopeWarp.quiltSliceX = ((j = (R = ee.quiltSliceX) === null || R === void 0 ? void 0 : R[0]) === null || j === void 0 ? void 0 : j.values) || [], D.customEnvelopeWarp.quiltSliceY = ((le = (K = ee.quiltSliceY) === null || K === void 0 ? void 0 : K[0]) === null || le === void 0 ? void 0 : le.values) || []);
                }
                return D;
            }
            function M(t) { var y, b; return t.deformNumCols != null || t.deformNumRows != null || ((y = t.customEnvelopeWarp) === null || y === void 0 ? void 0 : y.quiltSliceX) || ((b = t.customEnvelopeWarp) === null || b === void 0 ? void 0 : b.quiltSliceY); }
            function S(t) {
                const y = t.bounds, b = Object.assign(Object.assign({ warpStyle: a.warpStyle.encode(t.style) }, t.values ? { warpValues: t.values } : { warpValue: t.value || 0 }), { warpPerspective: t.perspective || 0, warpPerspectiveOther: t.perspectiveOther || 0, warpRotate: a.Ornt.encode(t.rotate), bounds: { "Top ": (0, a.unitsValue)(y && y.top || { units: "Pixels", value: 0 }, "bounds.top"), Left: (0, a.unitsValue)(y && y.left || { units: "Pixels", value: 0 }, "bounds.left"), Btom: (0, a.unitsValue)(y && y.bottom || { units: "Pixels", value: 0 }, "bounds.bottom"), Rght: (0, a.unitsValue)(y && y.right || { units: "Pixels", value: 0 }, "bounds.right") }, uOrder: t.uOrder || 0, vOrder: t.vOrder || 0 }), R = M(t);
                if (R) {
                    const K = b;
                    K.deformNumRows = t.deformNumRows || 0, K.deformNumCols = t.deformNumCols || 0;
                }
                const j = t.customEnvelopeWarp;
                if (j) {
                    const K = j.meshPoints || [];
                    if (R) {
                        const le = b;
                        le.customEnvelopeWarp = { _name: "", _classID: "customEnvelopeWarp", quiltSliceX: [{ type: "quiltSliceX", values: j.quiltSliceX || [] }], quiltSliceY: [{ type: "quiltSliceY", values: j.quiltSliceY || [] }], meshPoints: [{ type: "Hrzn", values: K.map(D => D.x) }, { type: "Vrtc", values: K.map(D => D.y) }] };
                    }
                    else
                        b.customEnvelopeWarp = { _name: "", _classID: "customEnvelopeWarp", meshPoints: [{ type: "Hrzn", values: K.map(le => le.x) }, { type: "Vrtc", values: K.map(le => le.y) }] };
                }
                return b;
            }
            d("PlLd", m("placedLayer"), (t, y, b) => {
                if ((0, n.readSignature)(t) !== "plcL")
                    throw new Error("Invalid PlLd signature");
                if ((0, n.readInt32)(t) !== 3)
                    throw new Error("Invalid PlLd version");
                const R = (0, n.readPascalString)(t, 1), j = (0, n.readInt32)(t), K = (0, n.readInt32)(t);
                (0, n.readInt32)(t);
                const le = (0, n.readInt32)(t);
                if (!x[le])
                    throw new Error("Invalid PlLd type");
                const D = [];
                for (let z = 0; z < 8; z++)
                    D.push((0, n.readFloat64)(t));
                const ee = (0, n.readInt32)(t);
                if (ee !== 0)
                    throw new Error(`Invalid Warp version ${ee}`);
                const w = (0, a.readVersionAndDescriptor)(t);
                y.placedLayer = y.placedLayer || { id: R, type: x[le], pageNumber: j, totalPages: K, transform: D, warp: E(w) }, (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.placedLayer;
                if ((0, i.writeSignature)(t, "plcL"), (0, i.writeInt32)(t, 3), !b.id || typeof b.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(b.id))
                    throw new Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
                if ((0, i.writePascalString)(t, b.id, 1), (0, i.writeInt32)(t, b.pageNumber || 1), (0, i.writeInt32)(t, b.totalPages || 1), (0, i.writeInt32)(t, 16), x.indexOf(b.type) === -1)
                    throw new Error("Invalid placedLayer type");
                (0, i.writeInt32)(t, x.indexOf(b.type));
                for (let le = 0; le < 8; le++)
                    (0, i.writeFloat64)(t, b.transform[le]);
                (0, i.writeInt32)(t, 0);
                const R = re(b), K = M(R) ? "quiltWarp" : "warp";
                (0, a.writeVersionAndDescriptor)(t, "", K, S(R), K);
            });
            function I(t) { return new Float32Array(t.buffer.slice(t.byteOffset), 0, t.byteLength / 4); }
            function U(t) { return new Uint32Array(t.buffer.slice(t.byteOffset), 0, t.byteLength / 4); }
            function Z(t) { return new Uint8Array(t.buffer, t.byteOffset, t.byteLength); }
            function W(t) {
                const y = [];
                for (let b = 0; b < t.length; b += 2)
                    y.push({ x: t[b], y: t[b + 1] });
                return y;
            }
            function g(t) {
                const y = [];
                for (let b = 0; b < t.length; b++)
                    y.push(t[b].x, t[b].y);
                return y;
            }
            function O(t) { return W(I(t)); }
            function C(t) { return { x: (0, a.parseUnits)(t.Hrzn), y: (0, a.parseUnits)(t.Vrtc) }; }
            function V(t) { return { _name: "", _classID: "Pnt ", Hrzn: (0, a.unitsValue)(t.x, "x"), Vrtc: (0, a.unitsValue)(t.y, "y") }; }
            function q(t, y) {
                const b = { name: t["Nm  "], opacity: (0, a.parsePercent)(t.blendOptions.Opct), blendMode: a.BlnM.decode(t.blendOptions["Md  "]), enabled: t.enab, hasOptions: t.hasoptions, foregroundColor: (0, a.parseColor)(t.FrgC), backgroundColor: (0, a.parseColor)(t.BckC) };
                if ("Fltr" in t)
                    switch (t.Fltr._classID) {
                        case "boxblur": return Object.assign(Object.assign({}, b), { type: "box blur", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "GsnB": return Object.assign(Object.assign({}, b), { type: "gaussian blur", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "MtnB": return Object.assign(Object.assign({}, b), { type: "motion blur", filter: { angle: t.Fltr.Angl, distance: (0, a.parseUnits)(t.Fltr.Dstn) } });
                        case "RdlB": return Object.assign(Object.assign({}, b), { type: "radial blur", filter: { amount: t.Fltr.Amnt, method: a.BlrM.decode(t.Fltr.BlrM), quality: a.BlrQ.decode(t.Fltr.BlrQ) } });
                        case "shapeBlur": return Object.assign(Object.assign({}, b), { type: "shape blur", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]), customShape: { name: t.Fltr.customShape["Nm  "], id: t.Fltr.customShape.Idnt } } });
                        case "SmrB": return Object.assign(Object.assign({}, b), { type: "smart blur", filter: { radius: t.Fltr["Rds "], threshold: t.Fltr.Thsh, quality: a.SmBQ.decode(t.Fltr.SmBQ), mode: a.SmBM.decode(t.Fltr.SmBM) } });
                        case "surfaceBlur": return Object.assign(Object.assign({}, b), { type: "surface blur", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]), threshold: t.Fltr.Thsh } });
                        case "Dspl": return Object.assign(Object.assign({}, b), { type: "displace", filter: { horizontalScale: t.Fltr.HrzS, verticalScale: t.Fltr.VrtS, displacementMap: a.DspM.decode(t.Fltr.DspM), undefinedAreas: a.UndA.decode(t.Fltr.UndA), displacementFile: { signature: t.Fltr.DspF.sig, path: t.Fltr.DspF.path } } });
                        case "Pnch": return Object.assign(Object.assign({}, b), { type: "pinch", filter: { amount: t.Fltr.Amnt } });
                        case "Plr ": return Object.assign(Object.assign({}, b), { type: "polar coordinates", filter: { conversion: a.Cnvr.decode(t.Fltr.Cnvr) } });
                        case "Rple": return Object.assign(Object.assign({}, b), { type: "ripple", filter: { amount: t.Fltr.Amnt, size: a.RplS.decode(t.Fltr.RplS) } });
                        case "Shr ": return Object.assign(Object.assign({}, b), { type: "shear", filter: { shearPoints: t.Fltr.ShrP.map(R => ({ x: R.Hrzn, y: R.Vrtc })), shearStart: t.Fltr.ShrS, shearEnd: t.Fltr.ShrE, undefinedAreas: a.UndA.decode(t.Fltr.UndA) } });
                        case "Sphr": return Object.assign(Object.assign({}, b), { type: "spherize", filter: { amount: t.Fltr.Amnt, mode: a.SphM.decode(t.Fltr.SphM) } });
                        case "Twrl": return Object.assign(Object.assign({}, b), { type: "twirl", filter: { angle: t.Fltr.Angl } });
                        case "Wave": return Object.assign(Object.assign({}, b), { type: "wave", filter: { numberOfGenerators: t.Fltr.NmbG, type: a.Wvtp.decode(t.Fltr.Wvtp), wavelength: { min: t.Fltr.WLMn, max: t.Fltr.WLMx }, amplitude: { min: t.Fltr.AmMn, max: t.Fltr.AmMx }, scale: { x: t.Fltr.SclH, y: t.Fltr.SclV }, randomSeed: t.Fltr.RndS, undefinedAreas: a.UndA.decode(t.Fltr.UndA) } });
                        case "ZgZg": return Object.assign(Object.assign({}, b), { type: "zigzag", filter: { amount: t.Fltr.Amnt, ridges: t.Fltr.NmbR, style: a.ZZTy.decode(t.Fltr.ZZTy) } });
                        case "AdNs": return Object.assign(Object.assign({}, b), { type: "add noise", filter: { amount: (0, a.parsePercent)(t.Fltr.Nose), distribution: a.Dstr.decode(t.Fltr.Dstr), monochromatic: t.Fltr.Mnch, randomSeed: t.Fltr.FlRs } });
                        case "DstS": return Object.assign(Object.assign({}, b), { type: "dust and scratches", filter: { radius: t.Fltr["Rds "], threshold: t.Fltr.Thsh } });
                        case "Mdn ": return Object.assign(Object.assign({}, b), { type: "median", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "denoise": return Object.assign(Object.assign({}, b), { type: "reduce noise", filter: { preset: t.Fltr.preset, removeJpegArtifact: t.Fltr.removeJPEGArtifact, reduceColorNoise: (0, a.parsePercent)(t.Fltr.ClNs), sharpenDetails: (0, a.parsePercent)(t.Fltr.Shrp), channelDenoise: t.Fltr.channelDenoise.map(R => Object.assign({ channels: R.Chnl.map(a.Chnl.decode), amount: R.Amnt }, R.EdgF ? { preserveDetails: R.EdgF } : {})) } });
                        case "ClrH": return Object.assign(Object.assign({}, b), { type: "color halftone", filter: { radius: t.Fltr["Rds "], angle1: t.Fltr.Ang1, angle2: t.Fltr.Ang2, angle3: t.Fltr.Ang3, angle4: t.Fltr.Ang4 } });
                        case "Crst": return Object.assign(Object.assign({}, b), { type: "crystallize", filter: { cellSize: t.Fltr.ClSz, randomSeed: t.Fltr.FlRs } });
                        case "Mztn": return Object.assign(Object.assign({}, b), { type: "mezzotint", filter: { type: a.MztT.decode(t.Fltr.MztT), randomSeed: t.Fltr.FlRs } });
                        case "Msc ": return Object.assign(Object.assign({}, b), { type: "mosaic", filter: { cellSize: (0, a.parseUnits)(t.Fltr.ClSz) } });
                        case "Pntl": return Object.assign(Object.assign({}, b), { type: "pointillize", filter: { cellSize: t.Fltr.ClSz, randomSeed: t.Fltr.FlRs } });
                        case "Clds": return Object.assign(Object.assign({}, b), { type: "clouds", filter: { randomSeed: t.Fltr.FlRs } });
                        case "DfrC": return Object.assign(Object.assign({}, b), { type: "difference clouds", filter: { randomSeed: t.Fltr.FlRs } });
                        case "Fbrs": return Object.assign(Object.assign({}, b), { type: "fibers", filter: { variance: t.Fltr.Vrnc, strength: t.Fltr.Strg, randomSeed: t.Fltr.RndS } });
                        case "LnsF": return Object.assign(Object.assign({}, b), { type: "lens flare", filter: { brightness: t.Fltr.Brgh, position: { x: t.Fltr.FlrC.Hrzn, y: t.Fltr.FlrC.Vrtc }, lensType: a.Lns.decode(t.Fltr["Lns "]) } });
                        case "smartSharpen": return Object.assign(Object.assign({}, b), { type: "smart sharpen", filter: { amount: (0, a.parsePercent)(t.Fltr.Amnt), radius: (0, a.parseUnits)(t.Fltr["Rds "]), threshold: t.Fltr.Thsh, angle: t.Fltr.Angl, moreAccurate: t.Fltr.moreAccurate, blur: a.blurType.decode(t.Fltr.blur), preset: t.Fltr.preset, shadow: { fadeAmount: (0, a.parsePercent)(t.Fltr.sdwM.Amnt), tonalWidth: (0, a.parsePercent)(t.Fltr.sdwM.Wdth), radius: t.Fltr.sdwM["Rds "] }, highlight: { fadeAmount: (0, a.parsePercent)(t.Fltr.hglM.Amnt), tonalWidth: (0, a.parsePercent)(t.Fltr.hglM.Wdth), radius: t.Fltr.hglM["Rds "] } } });
                        case "UnsM": return Object.assign(Object.assign({}, b), { type: "unsharp mask", filter: { amount: (0, a.parsePercent)(t.Fltr.Amnt), radius: (0, a.parseUnits)(t.Fltr["Rds "]), threshold: t.Fltr.Thsh } });
                        case "Dfs ": return Object.assign(Object.assign({}, b), { type: "diffuse", filter: { mode: a.DfsM.decode(t.Fltr["Md  "]), randomSeed: t.Fltr.FlRs } });
                        case "Embs": return Object.assign(Object.assign({}, b), { type: "emboss", filter: { angle: t.Fltr.Angl, height: t.Fltr.Hght, amount: t.Fltr.Amnt } });
                        case "Extr": return Object.assign(Object.assign({}, b), { type: "extrude", filter: { type: a.ExtT.decode(t.Fltr.ExtT), size: t.Fltr.ExtS, depth: t.Fltr.ExtD, depthMode: a.ExtR.decode(t.Fltr.ExtR), randomSeed: t.Fltr.FlRs, solidFrontFaces: t.Fltr.ExtF, maskIncompleteBlocks: t.Fltr.ExtM } });
                        case "Tls ": return Object.assign(Object.assign({}, b), { type: "tiles", filter: { numberOfTiles: t.Fltr.TlNm, maximumOffset: t.Fltr.TlOf, fillEmptyAreaWith: a.FlCl.decode(t.Fltr.FlCl), randomSeed: t.Fltr.FlRs } });
                        case "TrcC": return Object.assign(Object.assign({}, b), { type: "trace contour", filter: { level: t.Fltr["Lvl "], edge: a.CntE.decode(t.Fltr["Edg "]) } });
                        case "Wnd ": return Object.assign(Object.assign({}, b), { type: "wind", filter: { method: a.WndM.decode(t.Fltr.WndM), direction: a.Drct.decode(t.Fltr.Drct) } });
                        case "Dntr": return Object.assign(Object.assign({}, b), { type: "de-interlace", filter: { eliminate: a.IntE.decode(t.Fltr.IntE), newFieldsBy: a.IntC.decode(t.Fltr.IntC) } });
                        case "Cstm": return Object.assign(Object.assign({}, b), { type: "custom", filter: { scale: t.Fltr["Scl "], offset: t.Fltr.Ofst, matrix: t.Fltr.Mtrx } });
                        case "HghP": return Object.assign(Object.assign({}, b), { type: "high pass", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "Mxm ": return Object.assign(Object.assign({}, b), { type: "maximum", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "Mnm ": return Object.assign(Object.assign({}, b), { type: "minimum", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "Ofst": return Object.assign(Object.assign({}, b), { type: "offset", filter: { horizontal: t.Fltr.Hrzn, vertical: t.Fltr.Vrtc, undefinedAreas: a.FlMd.decode(t.Fltr["Fl  "]) } });
                        case "rigidTransform": return Object.assign(Object.assign({}, b), { type: "puppet", filter: { rigidType: t.Fltr.rigidType, bounds: [{ x: t.Fltr.PuX0, y: t.Fltr.PuY0 }, { x: t.Fltr.PuX1, y: t.Fltr.PuY1 }, { x: t.Fltr.PuX2, y: t.Fltr.PuY2 }, { x: t.Fltr.PuX3, y: t.Fltr.PuY3 }], puppetShapeList: t.Fltr.puppetShapeList.map(R => ({ rigidType: R.rigidType, originalVertexArray: O(R.originalVertexArray), deformedVertexArray: O(R.deformedVertexArray), indexArray: Array.from(U(R.indexArray)), pinOffsets: W(R.pinOffsets), posFinalPins: W(R.posFinalPins), pinVertexIndices: R.pinVertexIndices, selectedPin: R.selectedPin, pinPosition: W(R.PinP), pinRotation: R.PnRt, pinOverlay: R.PnOv, pinDepth: R.PnDp, meshQuality: R.meshQuality, meshExpansion: R.meshExpansion, meshRigidity: R.meshRigidity, imageResolution: R.imageResolution, meshBoundaryPath: { pathComponents: R.meshBoundaryPath.pathComponents.map(j => ({ shapeOperation: j.shapeOperation.split(".")[1], paths: j.SbpL.map(K => ({ closed: K.Clsp, points: K["Pts "].map(le => ({ anchor: C(le.Anch), forward: C(le["Fwd "]), backward: C(le["Bwd "]), smooth: le.Smoo })) })) })) } })) } });
                        case "PbPl": {
                            const R = [], j = t.Fltr;
                            for (let K = 0; K < u.length && j[`PN${u[K]}a`]; K++)
                                for (let le = 0; le < u.length && j[`PN${u[K]}${u[le]}`]; le++)
                                    R.push({ name: j[`PN${u[K]}${u[le]}`], value: j[`PF${u[K]}${u[le]}`] });
                            return Object.assign(Object.assign({}, b), { type: "oil paint plugin", filter: { name: t.Fltr.KnNm, gpu: t.Fltr.GpuY, lighting: t.Fltr.LIWy, parameters: R } });
                        }
                        case "HsbP": return Object.assign(Object.assign({}, b), { type: "hsb/hsl", filter: { inputMode: a.ClrS.decode(t.Fltr.Inpt), rowOrder: a.ClrS.decode(t.Fltr.Otpt) } });
                        case "oilPaint": return Object.assign(Object.assign({}, b), { type: "oil paint", filter: { lightingOn: t.Fltr.lightingOn, stylization: t.Fltr.stylization, cleanliness: t.Fltr.cleanliness, brushScale: t.Fltr.brushScale, microBrush: t.Fltr.microBrush, lightDirection: t.Fltr.LghD, specularity: t.Fltr.specularity } });
                        case "LqFy": return Object.assign(Object.assign({}, b), { type: "liquify", filter: { liquifyMesh: t.Fltr.LqMe } });
                        case "perspectiveWarpTransform": return Object.assign(Object.assign({}, b), { type: "perspective warp", filter: { vertices: t.Fltr.vertices.map(C), warpedVertices: t.Fltr.warpedVertices.map(C), quads: t.Fltr.quads.map(R => R.indices) } });
                        case "Crvs": return Object.assign(Object.assign({}, b), { type: "curves", filter: Object.assign({ presetKind: a.presetKindType.decode(t.Fltr.presetKind) }, t.Fltr.Adjs ? { adjustments: t.Fltr.Adjs.map(R => {
                                    const j = R.Chnl.map(a.Chnl.decode);
                                    if (R["Crv "])
                                        return { channels: j, curve: R["Crv "].map(K => { const le = { x: K.Hrzn, y: K.Vrtc }; return K.Cnty && (le.curved = !0), le; }) };
                                    if (R.Mpng)
                                        return { channels: j, values: R.Mpng };
                                    throw new Error("Unknown curve adjustment");
                                }) } : {}) });
                        case "BrgC": return Object.assign(Object.assign({}, b), { type: "brightness/contrast", filter: { brightness: t.Fltr.Brgh, contrast: t.Fltr.Cntr, useLegacy: !!t.Fltr.useLegacy } });
                        default:
                            if (y.throwForMissingFeatures)
                                throw new Error(`Unknown filter classId: ${t.Fltr._classID}`);
                            return;
                    }
                else
                    switch (t.filterID) {
                        case 1098281575: return Object.assign(Object.assign({}, b), { type: "average" });
                        case 1114403360: return Object.assign(Object.assign({}, b), { type: "blur" });
                        case 1114403405: return Object.assign(Object.assign({}, b), { type: "blur more" });
                        case 1148416099: return Object.assign(Object.assign({}, b), { type: "despeckle" });
                        case 1180922912: return Object.assign(Object.assign({}, b), { type: "facet" });
                        case 1181902701: return Object.assign(Object.assign({}, b), { type: "fragment" });
                        case 1399353968: return Object.assign(Object.assign({}, b), { type: "sharpen" });
                        case 1399353925: return Object.assign(Object.assign({}, b), { type: "sharpen edges" });
                        case 1399353933: return Object.assign(Object.assign({}, b), { type: "sharpen more" });
                        case 1181639749: return Object.assign(Object.assign({}, b), { type: "find edges" });
                        case 1399616122: return Object.assign(Object.assign({}, b), { type: "solarize" });
                        case 1314149187: return Object.assign(Object.assign({}, b), { type: "ntsc colors" });
                        case 1231976050: return Object.assign(Object.assign({}, b), { type: "invert" });
                        default: if (y.throwForMissingFeatures)
                            throw new Error(`Unknown filterID: ${t.filterID}`);
                    }
            }
            function J(t, y) { return { enabled: t.enab, validAtPosition: t.validAtPosition, maskEnabled: t.filterMaskEnable, maskLinked: t.filterMaskLinked, maskExtendWithWhite: t.filterMaskExtendWithWhite, list: t.filterFXList.map(b => q(b, y)).filter(b => !!b) }; }
            function fe(t) { return (0, a.unitsValue)(t.radius, "radius"); }
            function Q(t) {
                const y = { _name: "", _classID: "filterFX", "Nm  ": t.name, blendOptions: { _name: "", _classID: "blendOptions", Opct: (0, a.unitsPercentF)(t.opacity), "Md  ": a.BlnM.encode(t.blendMode) }, enab: t.enabled, hasoptions: t.hasOptions, FrgC: (0, a.serializeColor)(t.foregroundColor), BckC: (0, a.serializeColor)(t.backgroundColor) };
                switch (t.type) {
                    case "average": return Object.assign(Object.assign({}, y), { filterID: 1098281575 });
                    case "blur": return Object.assign(Object.assign({}, y), { filterID: 1114403360 });
                    case "blur more": return Object.assign(Object.assign({}, y), { filterID: 1114403405 });
                    case "box blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Box Blur", _classID: "boxblur", "Rds ": fe(t.filter) }, filterID: 697 });
                    case "gaussian blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Gaussian Blur", _classID: "GsnB", "Rds ": fe(t.filter) }, filterID: 1198747202 });
                    case "motion blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Motion Blur", _classID: "MtnB", Angl: t.filter.angle, Dstn: (0, a.unitsValue)(t.filter.distance, "distance") }, filterID: 1299476034 });
                    case "radial blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Radial Blur", _classID: "RdlB", Amnt: t.filter.amount, BlrM: a.BlrM.encode(t.filter.method), BlrQ: a.BlrQ.encode(t.filter.quality) }, filterID: 1382313026 });
                    case "shape blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Shape Blur", _classID: "shapeBlur", "Rds ": fe(t.filter), customShape: { _name: "", _classID: "customShape", "Nm  ": t.filter.customShape.name, Idnt: t.filter.customShape.id } }, filterID: 702 });
                    case "smart blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Smart Blur", _classID: "SmrB", "Rds ": t.filter.radius, Thsh: t.filter.threshold, SmBQ: a.SmBQ.encode(t.filter.quality), SmBM: a.SmBM.encode(t.filter.mode) }, filterID: 1399681602 });
                    case "surface blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Surface Blur", _classID: "surfaceBlur", "Rds ": fe(t.filter), Thsh: t.filter.threshold }, filterID: 701 });
                    case "displace": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Displace", _classID: "Dspl", HrzS: t.filter.horizontalScale, VrtS: t.filter.verticalScale, DspM: a.DspM.encode(t.filter.displacementMap), UndA: a.UndA.encode(t.filter.undefinedAreas), DspF: { sig: t.filter.displacementFile.signature, path: t.filter.displacementFile.path } }, filterID: 1148416108 });
                    case "pinch": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Pinch", _classID: "Pnch", Amnt: t.filter.amount }, filterID: 1349411688 });
                    case "polar coordinates": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Polar Coordinates", _classID: "Plr ", Cnvr: a.Cnvr.encode(t.filter.conversion) }, filterID: 1349284384 });
                    case "ripple": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Ripple", _classID: "Rple", Amnt: t.filter.amount, RplS: a.RplS.encode(t.filter.size) }, filterID: 1383099493 });
                    case "shear": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Shear", _classID: "Shr ", ShrP: t.filter.shearPoints.map(b => ({ _name: "", _classID: "Pnt ", Hrzn: b.x, Vrtc: b.y })), UndA: a.UndA.encode(t.filter.undefinedAreas), ShrS: t.filter.shearStart, ShrE: t.filter.shearEnd }, filterID: 1399353888 });
                    case "spherize": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Spherize", _classID: "Sphr", Amnt: t.filter.amount, SphM: a.SphM.encode(t.filter.mode) }, filterID: 1399875698 });
                    case "twirl": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Twirl", _classID: "Twrl", Angl: t.filter.angle }, filterID: 1417114220 });
                    case "wave": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Wave", _classID: "Wave", Wvtp: a.Wvtp.encode(t.filter.type), NmbG: t.filter.numberOfGenerators, WLMn: t.filter.wavelength.min, WLMx: t.filter.wavelength.max, AmMn: t.filter.amplitude.min, AmMx: t.filter.amplitude.max, SclH: t.filter.scale.x, SclV: t.filter.scale.y, UndA: a.UndA.encode(t.filter.undefinedAreas), RndS: t.filter.randomSeed }, filterID: 1466005093 });
                    case "zigzag": return Object.assign(Object.assign({}, y), { Fltr: { _name: "ZigZag", _classID: "ZgZg", Amnt: t.filter.amount, NmbR: t.filter.ridges, ZZTy: a.ZZTy.encode(t.filter.style) }, filterID: 1516722791 });
                    case "add noise": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Add Noise", _classID: "AdNs", Dstr: a.Dstr.encode(t.filter.distribution), Nose: (0, a.unitsPercentF)(t.filter.amount), Mnch: t.filter.monochromatic, FlRs: t.filter.randomSeed }, filterID: 1097092723 });
                    case "despeckle": return Object.assign(Object.assign({}, y), { filterID: 1148416099 });
                    case "dust and scratches": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Dust & Scratches", _classID: "DstS", "Rds ": t.filter.radius, Thsh: t.filter.threshold }, filterID: 1148417107 });
                    case "median": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Median", _classID: "Mdn ", "Rds ": fe(t.filter) }, filterID: 1298427424 });
                    case "reduce noise": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Reduce Noise", _classID: "denoise", ClNs: (0, a.unitsPercentF)(t.filter.reduceColorNoise), Shrp: (0, a.unitsPercentF)(t.filter.sharpenDetails), removeJPEGArtifact: t.filter.removeJpegArtifact, channelDenoise: t.filter.channelDenoise.map(b => Object.assign({ _name: "", _classID: "channelDenoiseParams", Chnl: b.channels.map(R => a.Chnl.encode(R)), Amnt: b.amount }, b.preserveDetails ? { EdgF: b.preserveDetails } : {})), preset: t.filter.preset }, filterID: 633 });
                    case "color halftone": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Color Halftone", _classID: "ClrH", "Rds ": t.filter.radius, Ang1: t.filter.angle1, Ang2: t.filter.angle2, Ang3: t.filter.angle3, Ang4: t.filter.angle4 }, filterID: 1131180616 });
                    case "crystallize": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Crystallize", _classID: "Crst", ClSz: t.filter.cellSize, FlRs: t.filter.randomSeed }, filterID: 1131574132 });
                    case "facet": return Object.assign(Object.assign({}, y), { filterID: 1180922912 });
                    case "fragment": return Object.assign(Object.assign({}, y), { filterID: 1181902701 });
                    case "mezzotint": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Mezzotint", _classID: "Mztn", MztT: a.MztT.encode(t.filter.type), FlRs: t.filter.randomSeed }, filterID: 1299870830 });
                    case "mosaic": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Mosaic", _classID: "Msc ", ClSz: (0, a.unitsValue)(t.filter.cellSize, "cellSize") }, filterID: 1299407648 });
                    case "pointillize": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Pointillize", _classID: "Pntl", ClSz: t.filter.cellSize, FlRs: t.filter.randomSeed }, filterID: 1349416044 });
                    case "clouds": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Clouds", _classID: "Clds", FlRs: t.filter.randomSeed }, filterID: 1131177075 });
                    case "difference clouds": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Difference Clouds", _classID: "DfrC", FlRs: t.filter.randomSeed }, filterID: 1147564611 });
                    case "fibers": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Fibers", _classID: "Fbrs", Vrnc: t.filter.variance, Strg: t.filter.strength, RndS: t.filter.randomSeed }, filterID: 1180856947 });
                    case "lens flare": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Lens Flare", _classID: "LnsF", Brgh: t.filter.brightness, FlrC: { _name: "", _classID: "Pnt ", Hrzn: t.filter.position.x, Vrtc: t.filter.position.y }, "Lns ": a.Lns.encode(t.filter.lensType) }, filterID: 1282306886 });
                    case "sharpen": return Object.assign(Object.assign({}, y), { filterID: 1399353968 });
                    case "sharpen edges": return Object.assign(Object.assign({}, y), { filterID: 1399353925 });
                    case "sharpen more": return Object.assign(Object.assign({}, y), { filterID: 1399353933 });
                    case "smart sharpen": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Smart Sharpen", _classID: "smartSharpen", Amnt: (0, a.unitsPercentF)(t.filter.amount), "Rds ": fe(t.filter), Thsh: t.filter.threshold, Angl: t.filter.angle, moreAccurate: t.filter.moreAccurate, blur: a.blurType.encode(t.filter.blur), preset: t.filter.preset, sdwM: { _name: "Parameters", _classID: "adaptCorrectTones", Amnt: (0, a.unitsPercentF)(t.filter.shadow.fadeAmount), Wdth: (0, a.unitsPercentF)(t.filter.shadow.tonalWidth), "Rds ": t.filter.shadow.radius }, hglM: { _name: "Parameters", _classID: "adaptCorrectTones", Amnt: (0, a.unitsPercentF)(t.filter.highlight.fadeAmount), Wdth: (0, a.unitsPercentF)(t.filter.highlight.tonalWidth), "Rds ": t.filter.highlight.radius } }, filterID: 698 });
                    case "unsharp mask": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Unsharp Mask", _classID: "UnsM", Amnt: (0, a.unitsPercentF)(t.filter.amount), "Rds ": fe(t.filter), Thsh: t.filter.threshold }, filterID: 1433301837 });
                    case "diffuse": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Diffuse", _classID: "Dfs ", "Md  ": a.DfsM.encode(t.filter.mode), FlRs: t.filter.randomSeed }, filterID: 1147564832 });
                    case "emboss": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Emboss", _classID: "Embs", Angl: t.filter.angle, Hght: t.filter.height, Amnt: t.filter.amount }, filterID: 1164796531 });
                    case "extrude": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Extrude", _classID: "Extr", ExtS: t.filter.size, ExtD: t.filter.depth, ExtF: t.filter.solidFrontFaces, ExtM: t.filter.maskIncompleteBlocks, ExtT: a.ExtT.encode(t.filter.type), ExtR: a.ExtR.encode(t.filter.depthMode), FlRs: t.filter.randomSeed }, filterID: 1165522034 });
                    case "find edges": return Object.assign(Object.assign({}, y), { filterID: 1181639749 });
                    case "solarize": return Object.assign(Object.assign({}, y), { filterID: 1399616122 });
                    case "tiles": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Tiles", _classID: "Tls ", TlNm: t.filter.numberOfTiles, TlOf: t.filter.maximumOffset, FlCl: a.FlCl.encode(t.filter.fillEmptyAreaWith), FlRs: t.filter.randomSeed }, filterID: 1416393504 });
                    case "trace contour": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Trace Contour", _classID: "TrcC", "Lvl ": t.filter.level, "Edg ": a.CntE.encode(t.filter.edge) }, filterID: 1416782659 });
                    case "wind": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Wind", _classID: "Wnd ", WndM: a.WndM.encode(t.filter.method), Drct: a.Drct.encode(t.filter.direction) }, filterID: 1466852384 });
                    case "de-interlace": return Object.assign(Object.assign({}, y), { Fltr: { _name: "De-Interlace", _classID: "Dntr", IntE: a.IntE.encode(t.filter.eliminate), IntC: a.IntC.encode(t.filter.newFieldsBy) }, filterID: 1148089458 });
                    case "ntsc colors": return Object.assign(Object.assign({}, y), { filterID: 1314149187 });
                    case "invert": return Object.assign(Object.assign({}, y), { filterID: 1231976050 });
                    case "custom": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Custom", _classID: "Cstm", "Scl ": t.filter.scale, Ofst: t.filter.offset, Mtrx: t.filter.matrix }, filterID: 1131639917 });
                    case "high pass": return Object.assign(Object.assign({}, y), { Fltr: { _name: "High Pass", _classID: "HghP", "Rds ": fe(t.filter) }, filterID: 1214736464 });
                    case "maximum": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Maximum", _classID: "Mxm ", "Rds ": fe(t.filter) }, filterID: 1299737888 });
                    case "minimum": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Minimum", _classID: "Mnm ", "Rds ": fe(t.filter) }, filterID: 1299082528 });
                    case "offset": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Offset", _classID: "Ofst", Hrzn: t.filter.horizontal, Vrtc: t.filter.vertical, "Fl  ": a.FlMd.encode(t.filter.undefinedAreas) }, filterID: 1332114292 });
                    case "puppet": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Rigid Transform", _classID: "rigidTransform", null: ["Ordn.Trgt"], rigidType: t.filter.rigidType, puppetShapeList: t.filter.puppetShapeList.map(b => ({ _name: "", _classID: "puppetShape", rigidType: b.rigidType, VrsM: 1, VrsN: 0, originalVertexArray: Z(new Float32Array(g(b.originalVertexArray))), deformedVertexArray: Z(new Float32Array(g(b.deformedVertexArray))), indexArray: Z(new Uint32Array(b.indexArray)), pinOffsets: g(b.pinOffsets), posFinalPins: g(b.posFinalPins), pinVertexIndices: b.pinVertexIndices, PinP: g(b.pinPosition), PnRt: b.pinRotation, PnOv: b.pinOverlay, PnDp: b.pinDepth, meshQuality: b.meshQuality, meshExpansion: b.meshExpansion, meshRigidity: b.meshRigidity, imageResolution: b.imageResolution, meshBoundaryPath: { _name: "", _classID: "pathClass", pathComponents: b.meshBoundaryPath.pathComponents.map(R => ({ _name: "", _classID: "PaCm", shapeOperation: `shapeOperation.${R.shapeOperation}`, SbpL: R.paths.map(j => ({ _name: "", _classID: "Sbpl", Clsp: j.closed, "Pts ": j.points.map(K => ({ _name: "", _classID: "Pthp", Anch: V(K.anchor), "Fwd ": V(K.forward), "Bwd ": V(K.backward), Smoo: K.smooth })) })) })) }, selectedPin: b.selectedPin })), PuX0: t.filter.bounds[0].x, PuX1: t.filter.bounds[1].x, PuX2: t.filter.bounds[2].x, PuX3: t.filter.bounds[3].x, PuY0: t.filter.bounds[0].y, PuY1: t.filter.bounds[1].y, PuY2: t.filter.bounds[2].y, PuY3: t.filter.bounds[3].y }, filterID: 991 });
                    case "oil paint plugin": {
                        const b = {};
                        for (let R = 0; R < t.filter.parameters.length; R++) {
                            const { name: j, value: K } = t.filter.parameters[R], le = `${u[Math.floor(R / u.length)]}${u[R % u.length]}`;
                            b[`PN${le}`] = j, b[`PT${le}`] = 0, b[`PF${le}`] = K;
                        }
                        return Object.assign(Object.assign({}, y), { Fltr: Object.assign({ _name: "Oil Paint Plugin", _classID: "PbPl", KnNm: t.filter.name, GpuY: t.filter.gpu, LIWy: t.filter.lighting, FPth: "1" }, b), filterID: 1348620396 });
                    }
                    case "oil paint": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Oil Paint", _classID: "oilPaint", lightingOn: t.filter.lightingOn, stylization: t.filter.stylization, cleanliness: t.filter.cleanliness, brushScale: t.filter.brushScale, microBrush: t.filter.microBrush, LghD: t.filter.lightDirection, specularity: t.filter.specularity }, filterID: 1122 });
                    case "liquify": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Liquify", _classID: "LqFy", LqMe: t.filter.liquifyMesh }, filterID: 1282492025 });
                    case "perspective warp": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Perspective Warp", _classID: "perspectiveWarpTransform", vertices: t.filter.vertices.map(V), warpedVertices: t.filter.warpedVertices.map(V), quads: t.filter.quads.map(b => ({ indices: b })) }, filterID: 442 });
                    case "curves": return Object.assign(Object.assign({}, y), { Fltr: Object.assign({ _name: "Curves", _classID: "Crvs", presetKind: a.presetKindType.encode(t.filter.presetKind) }, t.filter.adjustments ? { Adjs: t.filter.adjustments.map(b => "curve" in b ? { _name: "", _classID: "CrvA", Chnl: b.channels.map(a.Chnl.encode), "Crv ": b.curve.map(R => Object.assign({ _name: "", _classID: "Pnt ", Hrzn: R.x, Vrtc: R.y }, R.curved ? { Cnty: !0 } : {})) } : { _name: "", _classID: "CrvA", Chnl: b.channels.map(a.Chnl.encode), Mpng: b.values }) } : {}), filterID: 1131574899 });
                    case "brightness/contrast": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Brightness/Contrast", _classID: "BrgC", Brgh: t.filter.brightness, Cntr: t.filter.contrast, useLegacy: !!t.filter.useLegacy }, filterID: 1114793795 });
                    default: throw new Error(`Unknow filter type: ${t.type}`);
                }
            }
            function re(t) {
                if (t.warp)
                    return t.warp;
                if (!t.width || !t.height)
                    throw new Error("You must provide width and height of the linked image in placedLayer");
                const y = t.width, b = t.height, R = 0, j = y / 3, K = y * 2 / 3, le = y, D = 0, ee = b / 3, w = b * 2 / 3, z = b;
                return { style: "custom", value: 0, perspective: 0, perspectiveOther: 0, rotate: "horizontal", bounds: { top: { value: 0, units: "Pixels" }, left: { value: 0, units: "Pixels" }, bottom: { value: b, units: "Pixels" }, right: { value: y, units: "Pixels" } }, uOrder: 4, vOrder: 4, customEnvelopeWarp: { meshPoints: [{ x: R, y: D }, { x: j, y: D }, { x: K, y: D }, { x: le, y: D }, { x: R, y: ee }, { x: j, y: ee }, { x: K, y: ee }, { x: le, y: ee }, { x: R, y: w }, { x: j, y: w }, { x: K, y: w }, { x: le, y: w }, { x: R, y: z }, { x: j, y: z }, { x: K, y: z }, { x: le, y: z }] } };
            }
            d("SoLd", m("placedLayer"), (t, y, b) => {
                if ((0, n.readSignature)(t) !== "soLD")
                    throw new Error("Invalid SoLd type");
                const R = (0, n.readInt32)(t);
                if (R !== 4 && R !== 5)
                    throw new Error("Invalid SoLd version");
                const j = (0, a.readVersionAndDescriptor)(t, !0);
                y.placedLayer = { id: j.Idnt, placed: j.placed, type: x[j.Type], pageNumber: j.PgNm, totalPages: j.totalPages, frameStep: (0, a.frac)(j.frameStep), duration: (0, a.frac)(j.duration), frameCount: j.frameCount, transform: j.Trnf, width: j["Sz  "].Wdth, height: j["Sz  "].Hght, resolution: (0, a.parseUnits)(j.Rslt), warp: E(j.quiltWarp || j.warp) }, j.nonAffineTransform && j.nonAffineTransform.some((K, le) => K !== j.Trnf[le]) && (y.placedLayer.nonAffineTransform = j.nonAffineTransform), j.Crop && (y.placedLayer.crop = j.Crop), j.comp && (y.placedLayer.comp = j.comp), j.compInfo && (y.placedLayer.compInfo = { compID: j.compInfo.compID, originalCompID: j.compInfo.originalCompID }), j.filterFX && (y.placedLayer.filter = J(j.filterFX, t)), (0, n.skipBytes)(t, b());
            }, (t, y) => {
                var b, R;
                (0, i.writeSignature)(t, "soLD"), (0, i.writeInt32)(t, 4);
                const j = y.placedLayer;
                if (!j.id || typeof j.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(j.id))
                    throw new Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
                const K = Object.assign(Object.assign({ Idnt: j.id, placed: (b = j.placed) !== null && b !== void 0 ? b : j.id, PgNm: j.pageNumber || 1, totalPages: j.totalPages || 1 }, j.crop ? { Crop: j.crop } : {}), { frameStep: j.frameStep || { numerator: 0, denominator: 600 }, duration: j.duration || { numerator: 0, denominator: 600 }, frameCount: j.frameCount || 0, Annt: 16, Type: x.indexOf(j.type), Trnf: j.transform, nonAffineTransform: (R = j.nonAffineTransform) !== null && R !== void 0 ? R : j.transform, warp: S(re(j)), "Sz  ": { _name: "", _classID: "Pnt ", Wdth: j.width || 0, Hght: j.height || 0 }, Rslt: j.resolution ? (0, a.unitsValue)(j.resolution, "resolution") : { units: "Density", value: 72 } });
                if (j.filter && (K.filterFX = { _name: "", _classID: "filterFXStyle", enab: j.filter.enabled, validAtPosition: j.filter.validAtPosition, filterMaskEnable: j.filter.maskEnabled, filterMaskLinked: j.filter.maskLinked, filterMaskExtendWithWhite: j.filter.maskExtendWithWhite, filterFXList: j.filter.list.map(le => Q(le)) }), j.warp && M(j.warp)) {
                    const le = S(j.warp);
                    K.quiltWarp = le, K.warp = { warpStyle: "warpStyle.warpNone", warpValue: le.warpValue, warpPerspective: le.warpPerspective, warpPerspectiveOther: le.warpPerspectiveOther, warpRotate: le.warpRotate, bounds: le.bounds, uOrder: le.uOrder, vOrder: le.vOrder };
                }
                else
                    delete K.quiltWarp;
                j.comp && (K.comp = j.comp), j.compInfo && (K.compInfo = j.compInfo), (0, a.writeVersionAndDescriptor)(t, "", "null", K, K.quiltWarp ? "quiltWarp" : "warp");
            }), f("SoLE", "SoLd"), d("fxrp", m("referencePoint"), (t, y) => { y.referencePoint = { x: (0, n.readFloat64)(t), y: (0, n.readFloat64)(t) }; }, (t, y) => { (0, i.writeFloat64)(t, y.referencePoint.x), (0, i.writeFloat64)(t, y.referencePoint.y); }), d("Lr16", () => !1, (t, y, b, R, j) => { (0, n.readLayerInfo)(t, R, j); }, (t, y) => { }), d("Lr32", () => !1, (t, y, b, R, j) => { (0, n.readLayerInfo)(t, R, j); }, (t, y) => { }), d("LMsk", m("userMask"), (t, y) => {
                if (y.userMask = { colorSpace: (0, n.readColor)(t), opacity: (0, n.readUint16)(t) / 255 }, (0, n.readUint8)(t) !== 128)
                    throw new Error("Invalid flag value");
                (0, n.skipBytes)(t, 1);
            }, (t, y) => { const b = y.userMask; (0, i.writeColor)(t, b.colorSpace), (0, i.writeUint16)(t, (0, o.clamp)(b.opacity, 0, 1) * 255), (0, i.writeUint8)(t, 128), (0, i.writeZeros)(t, 1); }), o.MOCK_HANDLERS ? d("Patt", t => t._Patt !== void 0, (t, y, b) => { y._Patt = (0, n.readBytes)(t, b()); }, (t, y) => !1) : d("Patt", t => !!(t.patterns && t.patterns.length > 0), (t, y, b) => {
                for (; b() > 0;) {
                    const R = (0, n.readPattern)(t);
                    y.patterns === void 0 && (y.patterns = []), y.patterns.push(R);
                }
            }, (t, y, b, R) => {
                const j = y.patterns || [];
                for (const K of j)
                    (0, i.writePattern)(t, K);
            }), f("Pat2", "Patt"), f("Pat3", "Patt"), o.MOCK_HANDLERS && d("CAI ", t => t._CAI_ !== void 0, (t, y, b) => { y._CAI_ = (0, n.readBytes)(t, b()); }, (t, y) => { (0, i.writeBytes)(t, y._CAI_); }), o.MOCK_HANDLERS && d("OCIO", t => t._OCIO !== void 0, (t, y, b) => { y._OCIO = (0, n.readBytes)(t, b()); }, (t, y) => { (0, i.writeBytes)(t, y._OCIO); }), o.MOCK_HANDLERS && d("GenI", t => t._GenI !== void 0, (t, y, b) => { y._GenI = (0, n.readBytes)(t, b()); }, (t, y) => { (0, i.writeBytes)(t, y._GenI); });
            function me(t) { const y = (0, n.readInt32)(t), b = (0, n.readInt32)(t), R = (0, n.readInt32)(t), j = (0, n.readInt32)(t); return { top: y, left: b, bottom: R, right: j }; }
            function oe(t, y) { (0, i.writeInt32)(t, y.top), (0, i.writeInt32)(t, y.left), (0, i.writeInt32)(t, y.bottom), (0, i.writeInt32)(t, y.right); }
            d("Anno", t => t.annotations !== void 0, (t, y, b) => {
                const R = (0, n.readUint16)(t), j = (0, n.readUint16)(t);
                if (R !== 2 || j !== 1)
                    throw new Error("Invalid Anno version");
                const K = (0, n.readUint32)(t), le = [];
                for (let D = 0; D < K; D++) {
                    (0, n.readUint32)(t);
                    const ee = (0, n.readSignature)(t), w = !!(0, n.readUint8)(t);
                    (0, n.readUint8)(t), (0, n.readUint16)(t);
                    const z = me(t), G = me(t), X = (0, n.readColor)(t), L = (0, n.readPascalString)(t, 2), de = (0, n.readPascalString)(t, 2), F = (0, n.readPascalString)(t, 2);
                    (0, n.readUint32)(t), (0, n.readSignature)(t);
                    const ae = (0, n.readUint32)(t);
                    let Ie;
                    if (ee === "txtA")
                        ae >= 2 && (0, n.readUint16)(t) === 65279 ? Ie = (0, n.readUnicodeStringWithLength)(t, (ae - 2) / 2) : (t.offset -= 2, Ie = (0, n.readAsciiString)(t, ae)), Ie = Ie.replace(/\r/g, `
`);
                    else if (ee === "sndA")
                        Ie = (0, n.readBytes)(t, ae);
                    else
                        throw new Error("Unknown annotation type");
                    le.push({ type: ee === "txtA" ? "text" : "sound", open: w, iconLocation: z, popupLocation: G, color: X, author: L, name: de, date: F, data: Ie });
                }
                y.annotations = le, (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.annotations;
                (0, i.writeUint16)(t, 2), (0, i.writeUint16)(t, 1), (0, i.writeUint32)(t, b.length);
                for (const R of b) {
                    const j = R.type === "sound";
                    if (j && !(R.data instanceof Uint8Array))
                        throw new Error("Sound annotation data should be Uint8Array");
                    if (!j && typeof R.data != "string")
                        throw new Error("Text annotation data should be string");
                    const K = t.offset;
                    (0, i.writeUint32)(t, 0), (0, i.writeSignature)(t, j ? "sndA" : "txtA"), (0, i.writeUint8)(t, R.open ? 1 : 0), (0, i.writeUint8)(t, 28), (0, i.writeUint16)(t, 1), oe(t, R.iconLocation), oe(t, R.popupLocation), (0, i.writeColor)(t, R.color), (0, i.writePascalString)(t, R.author || "", 2), (0, i.writePascalString)(t, R.name || "", 2), (0, i.writePascalString)(t, R.date || "", 2);
                    const le = t.offset;
                    (0, i.writeUint32)(t, 0), (0, i.writeSignature)(t, j ? "sndM" : "txtC"), (0, i.writeUint32)(t, 0);
                    const D = t.offset;
                    if (j)
                        (0, i.writeBytes)(t, R.data);
                    else {
                        (0, i.writeUint16)(t, 65279);
                        const ee = R.data.replace(/\n/g, "\r");
                        for (let w = 0; w < ee.length; w++)
                            (0, i.writeUint16)(t, ee.charCodeAt(w));
                    }
                    t.view.setUint32(K, t.offset - K, !1), t.view.setUint32(le, t.offset - le, !1), t.view.setUint32(D - 4, t.offset - D, !1);
                }
            });
            function be(t) {
                d(t, y => { const b = y; return !(!b.linkedFiles || !b.linkedFiles.length || t === "lnkE" && !b.linkedFiles.some(R => R.linkedFile)); }, (y, b, R, j) => {
                    const K = b;
                    for (K.linkedFiles = K.linkedFiles || []; R() > 8;) {
                        let le = _(y);
                        const D = y.offset, ee = (0, n.readSignature)(y), w = (0, n.readInt32)(y), z = (0, n.readPascalString)(y, 1), G = (0, n.readUnicodeString)(y), X = (0, n.readSignature)(y).trim(), L = (0, n.readSignature)(y).trim(), de = _(y), ae = (0, n.readUint8)(y) ? (0, a.readVersionAndDescriptor)(y) : void 0, Ie = ee === "liFE" ? (0, a.readVersionAndDescriptor)(y) : void 0, ve = { id: z, name: G };
                        if (X && (ve.type = X), L && (ve.creator = L), ae && (ve.descriptor = { compInfo: { compID: ae.compInfo.compID, originalCompID: ae.compInfo.originalCompID } }), ee === "liFE" && w > 3) {
                            const De = (0, n.readInt32)(y), Ge = (0, n.readUint8)(y), v = (0, n.readUint8)(y), H = (0, n.readUint8)(y), we = (0, n.readUint8)(y), he = (0, n.readFloat64)(y), p = Math.floor(he), te = (he - p) * 1e3;
                            ve.time = new Date(Date.UTC(De, Ge, v, H, we, p, te)).toISOString();
                        }
                        const Ue = ee === "liFE" ? _(y) : 0;
                        for (ee === "liFA" && (0, n.skipBytes)(y, 8), ee === "liFD" && (ve.data = (0, n.readBytes)(y, de)), w >= 5 && (ve.childDocumentID = (0, n.readUnicodeString)(y)), w >= 6 && (ve.assetModTime = (0, n.readFloat64)(y)), w >= 7 && (ve.assetLockedState = (0, n.readUint8)(y)), ee === "liFE" && w === 2 && (ve.data = (0, n.readBytes)(y, Ue)), y.skipLinkedFilesData && (ve.data = void 0), t === "lnkE" && (ve.linkedFile = { fileSize: Ue, name: Ie?.["Nm  "] || "", fullPath: Ie?.fullPath || "", originalPath: Ie?.originalPath || "", relativePath: Ie?.relPath || "" }), K.linkedFiles.push(ve); le % 4;)
                            le++;
                        y.offset = D + le;
                    }
                    (0, n.skipBytes)(y, R());
                }, (y, b) => {
                    var R, j, K, le, D, ee, w, z, G;
                    const X = b;
                    for (const L of X.linkedFiles) {
                        if (t === "lnkE" != !!L.linkedFile)
                            continue;
                        let de = 2;
                        L.assetLockedState != null ? de = 7 : L.assetModTime != null ? de = 6 : L.childDocumentID != null ? de = 5 : t === "lnkE" && (de = 3), k(y, 0);
                        const F = y.offset;
                        if ((0, i.writeSignature)(y, t === "lnkE" ? "liFE" : L.data ? "liFD" : "liFA"), (0, i.writeInt32)(y, de), !L.id || typeof L.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(L.id))
                            throw new Error("Linked file ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
                        if ((0, i.writePascalString)(y, L.id, 1), (0, i.writeUnicodeStringWithPadding)(y, L.name || ""), (0, i.writeSignature)(y, L.type ? `${L.type}    `.substring(0, 4) : "    "), (0, i.writeSignature)(y, L.creator ? `${L.creator}    `.substring(0, 4) : "\0\0\0\0"), k(y, L.data ? L.data.byteLength : 0), L.descriptor && L.descriptor.compInfo) {
                            const Ie = { compInfo: { compID: L.descriptor.compInfo.compID, originalCompID: L.descriptor.compInfo.originalCompID } };
                            (0, i.writeUint8)(y, 1), (0, a.writeVersionAndDescriptor)(y, "", "null", Ie);
                        }
                        else
                            (0, i.writeUint8)(y, 0);
                        if (t === "lnkE") {
                            const Ie = { descVersion: 2, "Nm  ": (j = (R = L.linkedFile) === null || R === void 0 ? void 0 : R.name) !== null && j !== void 0 ? j : "", fullPath: (le = (K = L.linkedFile) === null || K === void 0 ? void 0 : K.fullPath) !== null && le !== void 0 ? le : "", originalPath: (ee = (D = L.linkedFile) === null || D === void 0 ? void 0 : D.originalPath) !== null && ee !== void 0 ? ee : "", relPath: (z = (w = L.linkedFile) === null || w === void 0 ? void 0 : w.relativePath) !== null && z !== void 0 ? z : "" };
                            (0, a.writeVersionAndDescriptor)(y, "", "ExternalFileLink", Ie);
                            const ve = L.time ? new Date(L.time) : new Date;
                            (0, i.writeInt32)(y, ve.getUTCFullYear()), (0, i.writeUint8)(y, ve.getUTCMonth()), (0, i.writeUint8)(y, ve.getUTCDate()), (0, i.writeUint8)(y, ve.getUTCHours()), (0, i.writeUint8)(y, ve.getUTCMinutes()), (0, i.writeFloat64)(y, ve.getUTCSeconds() + ve.getUTCMilliseconds() / 1e3);
                        }
                        L.data ? (0, i.writeBytes)(y, L.data) : k(y, ((G = L.linkedFile) === null || G === void 0 ? void 0 : G.fileSize) || 0), de >= 5 && (0, i.writeUnicodeStringWithPadding)(y, L.childDocumentID || ""), de >= 6 && (0, i.writeFloat64)(y, L.assetModTime || 0), de >= 7 && (0, i.writeUint8)(y, L.assetLockedState || 0);
                        let ae = y.offset - F;
                        for (y.view.setUint32(F - 4, ae, !1); ae % 4;)
                            ae++, (0, i.writeUint8)(y, 0);
                    }
                });
            }
            be("lnk2"), be("lnkE"), f("lnkD", "lnk2"), f("lnk3", "lnk2"), d("pths", m("pathList"), (t, y) => { (0, a.readVersionAndDescriptor)(t, !0), y.pathList = []; }, (t, y) => { const b = { pathList: [] }; (0, a.writeVersionAndDescriptor)(t, "", "pathsDataClass", b); }), d("lyvr", m("version"), (t, y) => y.version = (0, n.readUint32)(t), (t, y) => (0, i.writeUint32)(t, y.version)), d("lfxs", () => !1, (t, y, b) => {
                if ((0, n.readUint32)(t) !== 0)
                    throw new Error("Invalid lfxs version");
                const j = (0, a.readVersionAndDescriptor)(t);
                y.effects = (0, a.parseEffects)(j, !!t.logMissingFeatures), (0, n.skipBytes)(t, b());
            }, (t, y, b, R) => { const j = (0, a.serializeEffects)(y.effects, !!R.logMissingFeatures, !0); (0, i.writeUint32)(t, 0), (0, a.writeVersionAndDescriptor)(t, "", "null", j); });
            function ye(t) { return y => !!y.adjustment && y.adjustment.type === t; }
            d("brit", ye("brightness/contrast"), (t, y, b) => { y.adjustment || (y.adjustment = { type: "brightness/contrast", brightness: (0, n.readInt16)(t), contrast: (0, n.readInt16)(t), meanValue: (0, n.readInt16)(t), labColorOnly: !!(0, n.readUint8)(t), useLegacy: !0 }), (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const R = y.adjustment; (0, i.writeInt16)(t, R.brightness || 0), (0, i.writeInt16)(t, R.contrast || 0), (0, i.writeInt16)(t, (b = R.meanValue) !== null && b !== void 0 ? b : 127), (0, i.writeUint8)(t, R.labColorOnly ? 1 : 0), (0, i.writeZeros)(t, 1); });
            function xe(t) { const y = (0, n.readInt16)(t), b = (0, n.readInt16)(t), R = (0, n.readInt16)(t), j = (0, n.readInt16)(t), K = (0, n.readInt16)(t) / 100; return { shadowInput: y, highlightInput: b, shadowOutput: R, highlightOutput: j, midtoneInput: K }; }
            function _e(t, y) { (0, i.writeInt16)(t, y.shadowInput), (0, i.writeInt16)(t, y.highlightInput), (0, i.writeInt16)(t, y.shadowOutput), (0, i.writeInt16)(t, y.highlightOutput), (0, i.writeInt16)(t, Math.round(y.midtoneInput * 100)); }
            d("levl", ye("levels"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 2)
                    throw new Error("Invalid levl version");
                y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "levels", rgb: xe(t), red: xe(t), green: xe(t), blue: xe(t) }), (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.adjustment, R = { shadowInput: 0, highlightInput: 255, shadowOutput: 0, highlightOutput: 255, midtoneInput: 1 };
                (0, i.writeUint16)(t, 2), _e(t, b.rgb || R), _e(t, b.red || R), _e(t, b.green || R), _e(t, b.blue || R);
                for (let j = 0; j < 59; j++)
                    _e(t, R);
            });
            function Fe(t) {
                const y = (0, n.readUint16)(t), b = [];
                for (let R = 0; R < y; R++) {
                    const j = (0, n.readInt16)(t), K = (0, n.readInt16)(t);
                    b.push({ input: K, output: j });
                }
                return b;
            }
            function Oe(t, y) {
                (0, i.writeUint16)(t, y.length);
                for (const b of y)
                    (0, i.writeUint16)(t, b.output), (0, i.writeUint16)(t, b.input);
            }
            d("curv", ye("curves"), (t, y, b) => {
                if ((0, n.readUint8)(t), (0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid curv version");
                (0, n.readUint16)(t);
                const R = (0, n.readUint16)(t), j = { type: "curves" };
                R & 1 && (j.rgb = Fe(t)), R & 2 && (j.red = Fe(t)), R & 4 && (j.green = Fe(t)), R & 8 && (j.blue = Fe(t)), y.adjustment = Object.assign(Object.assign({}, y.adjustment), j), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment, { rgb: R, red: j, green: K, blue: le } = b; let D = 0, ee = 0; R && R.length && (D |= 1, ee++), j && j.length && (D |= 2, ee++), K && K.length && (D |= 4, ee++), le && le.length && (D |= 8, ee++), (0, i.writeUint8)(t, 0), (0, i.writeUint16)(t, 1), (0, i.writeUint16)(t, 0), (0, i.writeUint16)(t, D), R && R.length && Oe(t, R), j && j.length && Oe(t, j), K && K.length && Oe(t, K), le && le.length && Oe(t, le), (0, i.writeSignature)(t, "Crv "), (0, i.writeUint16)(t, 4), (0, i.writeUint16)(t, 0), (0, i.writeUint16)(t, ee), R && R.length && ((0, i.writeUint16)(t, 0), Oe(t, R)), j && j.length && ((0, i.writeUint16)(t, 1), Oe(t, j)), K && K.length && ((0, i.writeUint16)(t, 2), Oe(t, K)), le && le.length && ((0, i.writeUint16)(t, 3), Oe(t, le)); }), d("expA", ye("exposure"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid expA version");
                y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "exposure", exposure: (0, n.readFloat32)(t), offset: (0, n.readFloat32)(t), gamma: (0, n.readFloat32)(t) }), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, i.writeUint16)(t, 1), (0, i.writeFloat32)(t, b.exposure), (0, i.writeFloat32)(t, b.offset), (0, i.writeFloat32)(t, b.gamma), (0, i.writeZeros)(t, 2); }), d("vibA", ye("vibrance"), (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t); y.adjustment = { type: "vibrance" }, R.vibrance !== void 0 && (y.adjustment.vibrance = R.vibrance), R.Strt !== void 0 && (y.adjustment.saturation = R.Strt), (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.adjustment, R = {}; b.vibrance !== void 0 && (R.vibrance = b.vibrance), b.saturation !== void 0 && (R.Strt = b.saturation), (0, a.writeVersionAndDescriptor)(t, "", "null", R); });
            function Pe(t) { return { a: (0, n.readInt16)(t), b: (0, n.readInt16)(t), c: (0, n.readInt16)(t), d: (0, n.readInt16)(t), hue: (0, n.readInt16)(t), saturation: (0, n.readInt16)(t), lightness: (0, n.readInt16)(t) }; }
            function Te(t, y) { const b = y || {}; (0, i.writeInt16)(t, b.a || 0), (0, i.writeInt16)(t, b.b || 0), (0, i.writeInt16)(t, b.c || 0), (0, i.writeInt16)(t, b.d || 0), (0, i.writeInt16)(t, b.hue || 0), (0, i.writeInt16)(t, b.saturation || 0), (0, i.writeInt16)(t, b.lightness || 0); }
            d("hue2", ye("hue/saturation"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 2)
                    throw new Error("Invalid hue2 version");
                y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "hue/saturation", master: Pe(t), reds: Pe(t), yellows: Pe(t), greens: Pe(t), cyans: Pe(t), blues: Pe(t), magentas: Pe(t) }), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, i.writeUint16)(t, 2), Te(t, b.master), Te(t, b.reds), Te(t, b.yellows), Te(t, b.greens), Te(t, b.cyans), Te(t, b.blues), Te(t, b.magentas); });
            function se(t) { return { cyanRed: (0, n.readInt16)(t), magentaGreen: (0, n.readInt16)(t), yellowBlue: (0, n.readInt16)(t) }; }
            function ge(t, y) { (0, i.writeInt16)(t, y.cyanRed || 0), (0, i.writeInt16)(t, y.magentaGreen || 0), (0, i.writeInt16)(t, y.yellowBlue || 0); }
            d("blnc", ye("color balance"), (t, y, b) => { y.adjustment = { type: "color balance", shadows: se(t), midtones: se(t), highlights: se(t), preserveLuminosity: !!(0, n.readUint8)(t) }, (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.adjustment; ge(t, b.shadows || {}), ge(t, b.midtones || {}), ge(t, b.highlights || {}), (0, i.writeUint8)(t, b.preserveLuminosity ? 1 : 0), (0, i.writeZeros)(t, 1); }), d("blwh", ye("black & white"), (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t); y.adjustment = { type: "black & white", reds: R["Rd  "], yellows: R.Yllw, greens: R["Grn "], cyans: R["Cyn "], blues: R["Bl  "], magentas: R.Mgnt, useTint: !!R.useTint, presetKind: R.bwPresetKind, presetFileName: R.blackAndWhitePresetFileName }, R.tintColor !== void 0 && (y.adjustment.tintColor = (0, a.parseColor)(R.tintColor)), (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.adjustment, R = { "Rd  ": b.reds || 0, Yllw: b.yellows || 0, "Grn ": b.greens || 0, "Cyn ": b.cyans || 0, "Bl  ": b.blues || 0, Mgnt: b.magentas || 0, useTint: !!b.useTint, tintColor: (0, a.serializeColor)(b.tintColor), bwPresetKind: b.presetKind || 0, blackAndWhitePresetFileName: b.presetFileName || "" }; (0, a.writeVersionAndDescriptor)(t, "", "null", R); }), d("phfl", ye("photo filter"), (t, y, b) => {
                const R = (0, n.readUint16)(t);
                if (R !== 2 && R !== 3)
                    throw new Error("Invalid phfl version");
                let j;
                R === 2 ? j = (0, n.readColor)(t) : j = { l: (0, n.readInt32)(t) / 100, a: (0, n.readInt32)(t) / 100, b: (0, n.readInt32)(t) / 100 }, y.adjustment = { type: "photo filter", color: j, density: (0, n.readUint32)(t) / 100, preserveLuminosity: !!(0, n.readUint8)(t) }, (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, i.writeUint16)(t, 2), (0, i.writeColor)(t, b.color || { l: 0, a: 0, b: 0 }), (0, i.writeUint32)(t, (b.density || 0) * 100), (0, i.writeUint8)(t, b.preserveLuminosity ? 1 : 0), (0, i.writeZeros)(t, 3); });
            function Ee(t) { const y = (0, n.readInt16)(t), b = (0, n.readInt16)(t), R = (0, n.readInt16)(t); (0, n.skipBytes)(t, 2); const j = (0, n.readInt16)(t); return { red: y, green: b, blue: R, constant: j }; }
            function Ae(t, y) { const b = y || {}; (0, i.writeInt16)(t, b.red), (0, i.writeInt16)(t, b.green), (0, i.writeInt16)(t, b.blue), (0, i.writeZeros)(t, 2), (0, i.writeInt16)(t, b.constant); }
            d("mixr", ye("channel mixer"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid mixr version");
                const R = y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "channel mixer", monochrome: !!(0, n.readUint16)(t) });
                R.monochrome || (R.red = Ee(t), R.green = Ee(t), R.blue = Ee(t)), R.gray = Ee(t), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, i.writeUint16)(t, 1), (0, i.writeUint16)(t, b.monochrome ? 1 : 0), b.monochrome ? (Ae(t, b.gray), (0, i.writeZeros)(t, 30)) : (Ae(t, b.red), Ae(t, b.green), Ae(t, b.blue), Ae(t, b.gray)); });
            const Ce = (0, o.createEnum)("colorLookupType", "3dlut", { "3dlut": "3DLUT", abstractProfile: "abstractProfile", deviceLinkProfile: "deviceLinkProfile" }), Me = (0, o.createEnum)("LUTFormatType", "look", { look: "LUTFormatLOOK", cube: "LUTFormatCUBE", "3dl": "LUTFormat3DL" }), P = (0, o.createEnum)("colorLookupOrder", "rgb", { rgb: "rgbOrder", bgr: "bgrOrder" });
            d("clrL", ye("color lookup"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid clrL version");
                const R = (0, a.readVersionAndDescriptor)(t);
                y.adjustment = { type: "color lookup" };
                const j = y.adjustment;
                R.lookupType !== void 0 && (j.lookupType = Ce.decode(R.lookupType)), R["Nm  "] !== void 0 && (j.name = R["Nm  "]), R.Dthr !== void 0 && (j.dither = R.Dthr), R.profile !== void 0 && (j.profile = R.profile), R.LUTFormat !== void 0 && (j.lutFormat = Me.decode(R.LUTFormat)), R.dataOrder !== void 0 && (j.dataOrder = P.decode(R.dataOrder)), R.tableOrder !== void 0 && (j.tableOrder = P.decode(R.tableOrder)), R.LUT3DFileData !== void 0 && (j.lut3DFileData = R.LUT3DFileData), R.LUT3DFileName !== void 0 && (j.lut3DFileName = R.LUT3DFileName), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment, R = {}; b.lookupType !== void 0 && (R.lookupType = Ce.encode(b.lookupType)), b.name !== void 0 && (R["Nm  "] = b.name), b.dither !== void 0 && (R.Dthr = b.dither), b.profile !== void 0 && (R.profile = b.profile), b.lutFormat !== void 0 && (R.LUTFormat = Me.encode(b.lutFormat)), b.dataOrder !== void 0 && (R.dataOrder = P.encode(b.dataOrder)), b.tableOrder !== void 0 && (R.tableOrder = P.encode(b.tableOrder)), b.lut3DFileData !== void 0 && (R.LUT3DFileData = b.lut3DFileData), b.lut3DFileName !== void 0 && (R.LUT3DFileName = b.lut3DFileName), (0, i.writeUint16)(t, 1), (0, a.writeVersionAndDescriptor)(t, "", "null", R); }), d("nvrt", ye("invert"), (t, y, b) => { y.adjustment = { type: "invert" }, (0, n.skipBytes)(t, b()); }, () => { }), d("post", ye("posterize"), (t, y, b) => { y.adjustment = { type: "posterize", levels: (0, n.readUint16)(t) }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const R = y.adjustment; (0, i.writeUint16)(t, (b = R.levels) !== null && b !== void 0 ? b : 4), (0, i.writeZeros)(t, 2); }), d("thrs", ye("threshold"), (t, y, b) => { y.adjustment = { type: "threshold", level: (0, n.readUint16)(t) }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const R = y.adjustment; (0, i.writeUint16)(t, (b = R.level) !== null && b !== void 0 ? b : 128), (0, i.writeZeros)(t, 2); });
            const $ = ["", "", "", "rgb", "hsb", "", "lab"];
            d("grdm", ye("gradient map"), (t, y, b) => {
                const R = (0, n.readUint16)(t);
                if (R !== 1 && R !== 3)
                    throw new Error("Invalid grdm version");
                const j = { type: "gradient map", gradientType: "solid" };
                j.reverse = !!(0, n.readUint8)(t), j.dither = !!(0, n.readUint8)(t);
                const K = !!(0, n.readUint8)(t);
                if (t.offset--, K) {
                    const G = (0, n.readSignature)(t);
                    j.method = a.gradientInterpolationMethodType.decode(G);
                }
                j.name = (0, n.readUnicodeString)(t), j.colorStops = [], j.opacityStops = [];
                const le = (0, n.readUint16)(t);
                for (let G = 0; G < le; G++)
                    j.colorStops.push({ location: (0, n.readUint32)(t), midpoint: (0, n.readUint32)(t) / 100, color: (0, n.readColor)(t) }), (0, n.skipBytes)(t, 2);
                const D = (0, n.readUint16)(t);
                for (let G = 0; G < D; G++)
                    j.opacityStops.push({ location: (0, n.readUint32)(t), midpoint: (0, n.readUint32)(t) / 100, opacity: (0, n.readUint16)(t) / 255 });
                if ((0, n.readUint16)(t) !== 2)
                    throw new Error("Invalid grdm expansion count");
                const w = (0, n.readUint16)(t);
                if (j.smoothness = w / 4096, (0, n.readUint16)(t) !== 32)
                    throw new Error("Invalid grdm length");
                j.gradientType = (0, n.readUint16)(t) ? "noise" : "solid", j.randomSeed = (0, n.readUint32)(t), j.addTransparency = !!(0, n.readUint16)(t), j.restrictColors = !!(0, n.readUint16)(t), j.roughness = (0, n.readUint32)(t) / 4096, j.colorModel = $[(0, n.readUint16)(t)] || "rgb", j.min = [(0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768], j.max = [(0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768], (0, n.skipBytes)(t, b());
                for (const G of j.colorStops)
                    G.location /= w;
                for (const G of j.opacityStops)
                    G.location /= w;
                y.adjustment = j;
            }, (t, y) => {
                var b, R, j;
                const K = y.adjustment;
                (0, i.writeUint16)(t, K.method !== void 0 ? 3 : 1), (0, i.writeUint8)(t, K.reverse ? 1 : 0), (0, i.writeUint8)(t, K.dither ? 1 : 0), K.method !== void 0 && (0, i.writeSignature)(t, a.gradientInterpolationMethodType.encode(K.method)), (0, i.writeUnicodeStringWithPadding)(t, K.name || ""), (0, i.writeUint16)(t, K.colorStops && K.colorStops.length || 0);
                const le = Math.round(((b = K.smoothness) !== null && b !== void 0 ? b : 1) * 4096);
                for (const ee of K.colorStops || [])
                    (0, i.writeUint32)(t, Math.round(ee.location * le)), (0, i.writeUint32)(t, Math.round(ee.midpoint * 100)), (0, i.writeColor)(t, ee.color), (0, i.writeZeros)(t, 2);
                (0, i.writeUint16)(t, K.opacityStops && K.opacityStops.length || 0);
                for (const ee of K.opacityStops || [])
                    (0, i.writeUint32)(t, Math.round(ee.location * le)), (0, i.writeUint32)(t, Math.round(ee.midpoint * 100)), (0, i.writeUint16)(t, Math.round(ee.opacity * 255));
                (0, i.writeUint16)(t, 2), (0, i.writeUint16)(t, le), (0, i.writeUint16)(t, 32), (0, i.writeUint16)(t, K.gradientType === "noise" ? 1 : 0), (0, i.writeUint32)(t, K.randomSeed || 0), (0, i.writeUint16)(t, K.addTransparency ? 1 : 0), (0, i.writeUint16)(t, K.restrictColors ? 1 : 0), (0, i.writeUint32)(t, Math.round(((R = K.roughness) !== null && R !== void 0 ? R : 1) * 4096));
                const D = $.indexOf((j = K.colorModel) !== null && j !== void 0 ? j : "rgb");
                (0, i.writeUint16)(t, D === -1 ? 3 : D);
                for (let ee = 0; ee < 4; ee++)
                    (0, i.writeUint16)(t, Math.round((K.min && K.min[ee] || 0) * 32768));
                for (let ee = 0; ee < 4; ee++)
                    (0, i.writeUint16)(t, Math.round((K.max && K.max[ee] || 0) * 32768));
                (0, i.writeZeros)(t, 4);
            });
            function Y(t) { return { c: (0, n.readInt16)(t), m: (0, n.readInt16)(t), y: (0, n.readInt16)(t), k: (0, n.readInt16)(t) }; }
            function ue(t, y) { const b = y || {}; (0, i.writeInt16)(t, b.c), (0, i.writeInt16)(t, b.m), (0, i.writeInt16)(t, b.y), (0, i.writeInt16)(t, b.k); }
            d("selc", ye("selective color"), (t, y) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid selc version");
                const b = (0, n.readUint16)(t) ? "absolute" : "relative";
                (0, n.skipBytes)(t, 8), y.adjustment = { type: "selective color", mode: b, reds: Y(t), yellows: Y(t), greens: Y(t), cyans: Y(t), blues: Y(t), magentas: Y(t), whites: Y(t), neutrals: Y(t), blacks: Y(t) };
            }, (t, y) => { const b = y.adjustment; (0, i.writeUint16)(t, 1), (0, i.writeUint16)(t, b.mode === "absolute" ? 1 : 0), (0, i.writeZeros)(t, 8), ue(t, b.reds), ue(t, b.yellows), ue(t, b.greens), ue(t, b.cyans), ue(t, b.blues), ue(t, b.magentas), ue(t, b.whites), ue(t, b.neutrals), ue(t, b.blacks); }), d("CgEd", t => { const y = t.adjustment; return y ? y.type === "brightness/contrast" && !y.useLegacy || (y.type === "levels" || y.type === "curves" || y.type === "exposure" || y.type === "channel mixer" || y.type === "hue/saturation") && y.presetFileName !== void 0 : !1; }, (t, y, b) => {
                const R = (0, a.readVersionAndDescriptor)(t);
                if (R.Vrsn !== 1)
                    throw new Error("Invalid CgEd version");
                "presetFileName" in R ? y.adjustment = Object.assign(Object.assign({}, y.adjustment), { presetKind: R.presetKind, presetFileName: R.presetFileName }) : "curvesPresetFileName" in R ? y.adjustment = Object.assign(Object.assign({}, y.adjustment), { presetKind: R.curvesPresetKind, presetFileName: R.curvesPresetFileName }) : "mixerPresetFileName" in R ? y.adjustment = Object.assign(Object.assign({}, y.adjustment), { presetKind: R.mixerPresetKind, presetFileName: R.mixerPresetFileName }) : y.adjustment = { type: "brightness/contrast", brightness: R.Brgh, contrast: R.Cntr, meanValue: R.means, useLegacy: !!R.useLegacy, labColorOnly: !!R["Lab "], auto: !!R.Auto }, (0, n.skipBytes)(t, b());
            }, (t, y) => {
                var b, R, j, K;
                const le = y.adjustment;
                if (le.type === "levels" || le.type === "exposure" || le.type === "hue/saturation") {
                    const D = { Vrsn: 1, presetKind: (b = le.presetKind) !== null && b !== void 0 ? b : 1, presetFileName: le.presetFileName || "" };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", D);
                }
                else if (le.type === "curves") {
                    const D = { Vrsn: 1, curvesPresetKind: (R = le.presetKind) !== null && R !== void 0 ? R : 1, curvesPresetFileName: le.presetFileName || "" };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", D);
                }
                else if (le.type === "channel mixer") {
                    const D = { Vrsn: 1, mixerPresetKind: (j = le.presetKind) !== null && j !== void 0 ? j : 1, mixerPresetFileName: le.presetFileName || "" };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", D);
                }
                else if (le.type === "brightness/contrast") {
                    const D = { Vrsn: 1, Brgh: le.brightness || 0, Cntr: le.contrast || 0, means: (K = le.meanValue) !== null && K !== void 0 ? K : 127, "Lab ": !!le.labColorOnly, useLegacy: !!le.useLegacy, Auto: !!le.auto };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", D);
                }
                else
                    throw new Error("Unhandled CgEd case");
            });
            function pe(t) {
                const y = [];
                function b(R) {
                    var j;
                    if (R.children)
                        for (const K of R.children)
                            ((j = K.text) === null || j === void 0 ? void 0 : j.index) !== void 0 && (y[K.text.index] = K), b(K);
                }
                return b(t), y;
            }
            d("Txt2", m("engineData"), (t, y, b, R) => {
                const j = (0, n.readBytes)(t, b());
                y.engineData = (0, r.fromByteArray)(j);
                const K = pe(R), le = (0, l.parseEngineData)(j), ee = (0, c.decodeEngineData2)(le).ResourceDict.TextFrameSet;
                if (ee)
                    for (let w = 0; w < ee.length; w++) {
                        const z = K[w];
                        ee[w].path && z?.text && (z.text.textPath = ee[w].path);
                    }
            }, (t, y) => { const b = (0, r.toByteArray)(y.engineData); (0, i.writeBytes)(t, b); }), d("FEid", m("filterEffectsMasks"), (t, y, b) => {
                const R = (0, n.readInt32)(t);
                if (R < 1 || R > 3)
                    throw new Error(`Invalid filterEffects version ${R}`);
                for (y.filterEffectsMasks = []; b() > 8;) {
                    if ((0, n.readUint32)(t))
                        throw new Error("filterEffects: 64 bit length is not supported");
                    const j = (0, n.readUint32)(t), K = t.offset + j, le = (0, n.readPascalString)(t, 1), D = (0, n.readInt32)(t);
                    if (D !== 1)
                        throw new Error(`Invalid filterEffect version ${D}`);
                    if ((0, n.readUint32)(t))
                        throw new Error("filterEffect: 64 bit length is not supported");
                    (0, n.readUint32)(t);
                    const ee = (0, n.readInt32)(t), w = (0, n.readInt32)(t), z = (0, n.readInt32)(t), G = (0, n.readInt32)(t), X = (0, n.readInt32)(t), L = (0, n.readInt32)(t), de = [];
                    for (let ae = 0; ae < L + 2; ae++)
                        if ((0, n.readInt32)(t)) {
                            if ((0, n.readUint32)(t))
                                throw new Error("filterEffect: 64 bit length is not supported");
                            const ve = (0, n.readUint32)(t);
                            if (!ve)
                                throw new Error("filterEffect: Empty channel");
                            const Ue = (0, n.readUint16)(t), De = (0, n.readBytes)(t, ve - 2);
                            de.push({ compressionMode: Ue, data: De });
                        }
                        else
                            de.push(void 0);
                    if (y.filterEffectsMasks.push({ id: le, top: ee, left: w, bottom: z, right: G, depth: X, channels: de }), t.offset < K && (0, n.readUint8)(t)) {
                        const ae = (0, n.readInt32)(t), Ie = (0, n.readInt32)(t), ve = (0, n.readInt32)(t), Ue = (0, n.readInt32)(t);
                        if ((0, n.readUint32)(t))
                            throw new Error("filterEffect: 64 bit length is not supported");
                        const De = (0, n.readUint32)(t), Ge = (0, n.readUint16)(t), v = (0, n.readBytes)(t, De - 2);
                        y.filterEffectsMasks[y.filterEffectsMasks.length - 1].extra = { top: ae, left: Ie, bottom: ve, right: Ue, compressionMode: Ge, data: v };
                    }
                    t.offset = K;
                    let F = j;
                    for (; F % 4;)
                        t.offset++, F++;
                }
            }, (t, y) => {
                var b;
                (0, i.writeInt32)(t, 3);
                for (const R of y.filterEffectsMasks) {
                    (0, i.writeUint32)(t, 0), (0, i.writeUint32)(t, 0);
                    const j = t.offset;
                    (0, i.writePascalString)(t, R.id, 1), (0, i.writeInt32)(t, 1), (0, i.writeUint32)(t, 0), (0, i.writeUint32)(t, 0);
                    const K = t.offset;
                    (0, i.writeInt32)(t, R.top), (0, i.writeInt32)(t, R.left), (0, i.writeInt32)(t, R.bottom), (0, i.writeInt32)(t, R.right), (0, i.writeInt32)(t, R.depth);
                    const le = Math.max(0, R.channels.length - 2);
                    (0, i.writeInt32)(t, le);
                    for (let w = 0; w < le + 2; w++) {
                        const z = R.channels[w];
                        (0, i.writeInt32)(t, z ? 1 : 0), z && ((0, i.writeUint32)(t, 0), (0, i.writeUint32)(t, z.data.length + 2), (0, i.writeUint16)(t, z.compressionMode), (0, i.writeBytes)(t, z.data));
                    }
                    t.view.setUint32(K - 4, t.offset - K, !1);
                    const D = (b = y.filterEffectsMasks[y.filterEffectsMasks.length - 1]) === null || b === void 0 ? void 0 : b.extra;
                    D && ((0, i.writeUint8)(t, 1), (0, i.writeInt32)(t, D.top), (0, i.writeInt32)(t, D.left), (0, i.writeInt32)(t, D.bottom), (0, i.writeInt32)(t, D.right), (0, i.writeUint32)(t, 0), (0, i.writeUint32)(t, D.data.byteLength + 2), (0, i.writeUint16)(t, D.compressionMode), (0, i.writeBytes)(t, D.data));
                    let ee = t.offset - j;
                    for (t.view.setUint32(j - 4, ee, !1); ee % 4;)
                        (0, i.writeZeros)(t, 1), ee++;
                }
            }), f("FXid", "FEid"), d("FMsk", m("filterMask"), (t, y) => { y.filterMask = { colorSpace: (0, n.readColor)(t), opacity: (0, n.readUint16)(t) / 255 }; }, (t, y) => { var b; (0, i.writeColor)(t, y.filterMask.colorSpace), (0, i.writeUint16)(t, (0, o.clamp)((b = y.filterMask.opacity) !== null && b !== void 0 ? b : 1, 0, 1) * 255); }), d("artd", t => t.artboards !== void 0, (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t); y.artboards = { count: R["Cnt "], autoExpandOffset: { horizontal: R.autoExpandOffset.Hrzn, vertical: R.autoExpandOffset.Vrtc }, origin: { horizontal: R.origin.Hrzn, vertical: R.origin.Vrtc }, autoExpandEnabled: R.autoExpandEnabled, autoNestEnabled: R.autoNestEnabled, autoPositionEnabled: R.autoPositionEnabled, shrinkwrapOnSaveEnabled: !!R.shrinkwrapOnSaveEnabled, docDefaultNewArtboardBackgroundColor: (0, a.parseColor)(R.docDefaultNewArtboardBackgroundColor), docDefaultNewArtboardBackgroundType: R.docDefaultNewArtboardBackgroundType }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b, R, j, K, le; const D = y.artboards, ee = { "Cnt ": D.count, autoExpandOffset: D.autoExpandOffset ? { Hrzn: D.autoExpandOffset.horizontal, Vrtc: D.autoExpandOffset.vertical } : { Hrzn: 0, Vrtc: 0 }, origin: D.origin ? { Hrzn: D.origin.horizontal, Vrtc: D.origin.vertical } : { Hrzn: 0, Vrtc: 0 }, autoExpandEnabled: (b = D.autoExpandEnabled) !== null && b !== void 0 ? b : !0, autoNestEnabled: (R = D.autoNestEnabled) !== null && R !== void 0 ? R : !0, autoPositionEnabled: (j = D.autoPositionEnabled) !== null && j !== void 0 ? j : !0, shrinkwrapOnSaveEnabled: (K = D.shrinkwrapOnSaveEnabled) !== null && K !== void 0 ? K : !0, docDefaultNewArtboardBackgroundColor: (0, a.serializeColor)(D.docDefaultNewArtboardBackgroundColor), docDefaultNewArtboardBackgroundType: (le = D.docDefaultNewArtboardBackgroundType) !== null && le !== void 0 ? le : 1 }; (0, a.writeVersionAndDescriptor)(t, "", "null", ee, "artd"); });
            function ce(t) { return Object.keys(t).map(y => t[y]).some(y => Array.isArray(y) && y.length > 1); }
            d("lfx2", t => t.effects !== void 0 && !ce(t.effects), (t, y, b) => {
                if ((0, n.readUint32)(t) !== 0)
                    throw new Error("Invalid lfx2 version");
                const j = (0, a.readVersionAndDescriptor)(t);
                y.effects = (0, a.parseEffects)(j, !!t.logMissingFeatures), (0, n.skipBytes)(t, b());
            }, (t, y, b, R) => { const j = (0, a.serializeEffects)(y.effects, !!R.logMissingFeatures, !0); (0, i.writeUint32)(t, 0), (0, a.writeVersionAndDescriptor)(t, "", "null", j); }), d("cinf", m("compositorUsed"), (t, y, b) => { const R = (0, a.readVersionAndDescriptor)(t); function j(K) { return K.split(".")[1]; } y.compositorUsed = { description: R.description, reason: R.reason, engine: j(R.Engn) }, R.Vrsn && (y.compositorUsed.version = R.Vrsn), R.psVersion && (y.compositorUsed.photoshopVersion = R.psVersion), R.enableCompCore && (y.compositorUsed.enableCompCore = j(R.enableCompCore)), R.enableCompCoreGPU && (y.compositorUsed.enableCompCoreGPU = j(R.enableCompCoreGPU)), R.enableCompCoreThreads && (y.compositorUsed.enableCompCoreThreads = j(R.enableCompCoreThreads)), R.compCoreSupport && (y.compositorUsed.compCoreSupport = j(R.compCoreSupport)), R.compCoreGPUSupport && (y.compositorUsed.compCoreGPUSupport = j(R.compCoreGPUSupport)), (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.compositorUsed, R = { Vrsn: b.version || { major: 1, minor: 0, fix: 0 } }; b.photoshopVersion && (R.psVersion = b.photoshopVersion), R.description = b.description, R.reason = b.reason, R.Engn = `Engn.${b.engine}`, b.enableCompCore && (R.enableCompCore = `enable.${b.enableCompCore}`), b.enableCompCoreGPU && (R.enableCompCoreGPU = `enable.${b.enableCompCoreGPU}`), b.enableCompCoreThreads && (R.enableCompCoreThreads = `enable.${b.enableCompCoreThreads}`), b.compCoreSupport && (R.compCoreSupport = `reason.${b.compCoreSupport}`), b.compCoreGPUSupport && (R.compCoreGPUSupport = `reason.${b.compCoreGPUSupport}`), (0, a.writeVersionAndDescriptor)(t, "", "null", R); }), d("extn", t => t._extn !== void 0, (t, y) => { const b = (0, a.readVersionAndDescriptor)(t); o.MOCK_HANDLERS && (y._extn = b); }, (t, y) => { o.MOCK_HANDLERS && (0, a.writeVersionAndDescriptor)(t, "", "null", y._extn); }), d("iOpa", m("fillOpacity"), (t, y) => { y.fillOpacity = (0, n.readUint8)(t) / 255, (0, n.skipBytes)(t, 3); }, (t, y) => { (0, i.writeUint8)(t, y.fillOpacity * 255), (0, i.writeZeros)(t, 3); }), d("brst", m("channelBlendingRestrictions"), (t, y, b) => {
                for (y.channelBlendingRestrictions = []; b() > 4;)
                    y.channelBlendingRestrictions.push((0, n.readInt32)(t));
            }, (t, y) => {
                for (const b of y.channelBlendingRestrictions)
                    (0, i.writeInt32)(t, b);
            }), d("tsly", m("transparencyShapesLayer"), (t, y) => { y.transparencyShapesLayer = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, i.writeUint8)(t, y.transparencyShapesLayer ? 1 : 0), (0, i.writeZeros)(t, 3); });
        })(ti)), ti;
    }
    var dr;
    function hn() {
        if (dr)
            return Ye;
        dr = 1, Object.defineProperty(Ye, "__esModule", { value: !0 }), Ye.createWriter = o, Ye.getWriterBuffer = n, Ye.getWriterBufferNoCopy = i, Ye.writeUint8 = a, Ye.writeInt16 = l, Ye.writeUint16 = h, Ye.writeUint16LE = c, Ye.writeInt32 = u, Ye.writeInt32LE = d, Ye.writeUint32 = f, Ye.writeFloat32 = m, Ye.writeFloat64 = _, Ye.writeFixedPoint32 = k, Ye.writeFixedPointPath32 = A, Ye.writeBytes = B, Ye.writeZeros = N, Ye.writeSignature = x, Ye.writeAsciiString = E, Ye.writePascalString = M, Ye.writeUnicodeStringWithoutLength = S, Ye.writeUnicodeStringWithoutLengthLE = I, Ye.writeUnicodeString = U, Ye.writeUnicodeStringWithPadding = Z, Ye.writeSection = g, Ye.writePsd = C, Ye.writeColor = Ce, Ye.writePattern = Me;
        const e = Ht(), r = si(), s = ir();
        function o(P = 4096) { const $ = new ArrayBuffer(P), Y = new DataView($); return { buffer: $, view: Y, offset: 0, tempBuffer: void 0 }; }
        function n(P) { return P.buffer.slice(0, P.offset); }
        function i(P) { return new Uint8Array(P.buffer, 0, P.offset); }
        function a(P, $) { const Y = ye(P, 1); P.view.setUint8(Y, $); }
        function l(P, $) { const Y = ye(P, 2); P.view.setInt16(Y, $, !1); }
        function h(P, $) { const Y = ye(P, 2); P.view.setUint16(Y, $, !1); }
        function c(P, $) { const Y = ye(P, 2); P.view.setUint16(Y, $, !0); }
        function u(P, $) { const Y = ye(P, 4); P.view.setInt32(Y, $, !1); }
        function d(P, $) { const Y = ye(P, 4); P.view.setInt32(Y, $, !0); }
        function f(P, $) { const Y = ye(P, 4); P.view.setUint32(Y, $, !1); }
        function m(P, $) { const Y = ye(P, 4); P.view.setFloat32(Y, $, !1); }
        function _(P, $) { const Y = ye(P, 8); P.view.setFloat64(Y, $, !1); }
        function k(P, $) { u(P, $ * 65536); }
        function A(P, $) { u(P, $ * (1 << 24)); }
        function B(P, $) { $ && (be(P, P.offset + $.length), new Uint8Array(P.buffer).set($, P.offset), P.offset += $.length); }
        function N(P, $) {
            for (let Y = 0; Y < $; Y++)
                a(P, 0);
        }
        function x(P, $) {
            if ($.length !== 4)
                throw new Error(`Invalid signature: '${$}'`);
            for (let Y = 0; Y < 4; Y++)
                a(P, $.charCodeAt(Y));
        }
        function E(P, $) {
            for (let Y = 0; Y < $.length; Y++)
                a(P, $.charCodeAt(Y));
        }
        function M(P, $, Y) {
            let ue = $.length;
            if (ue > 255)
                throw new Error("String too long");
            a(P, ue);
            for (let pe = 0; pe < ue; pe++) {
                const ce = $.charCodeAt(pe);
                a(P, ce < 128 ? ce : 63);
            }
            for (; ++ue % Y;)
                a(P, 0);
        }
        function S(P, $) {
            for (let Y = 0; Y < $.length; Y++)
                h(P, $.charCodeAt(Y));
        }
        function I(P, $) {
            for (let Y = 0; Y < $.length; Y++)
                c(P, $.charCodeAt(Y));
        }
        function U(P, $) { f(P, $.length), S(P, $); }
        function Z(P, $) {
            f(P, $.length + 1);
            for (let Y = 0; Y < $.length; Y++)
                h(P, $.charCodeAt(Y));
            h(P, 0);
        }
        function W(P = []) {
            let $ = 0;
            for (const Y of P) {
                const { width: ue, height: pe } = Pe(Y);
                if ($ = Math.max($, 2 * pe + 2 * ue * pe), Y.mask) {
                    const { width: ce, height: t } = Pe(Y.mask);
                    $ = Math.max($, 2 * t + 2 * ce * t);
                }
                if (Y.realMask) {
                    const { width: ce, height: t } = Pe(Y.realMask);
                    $ = Math.max($, 2 * t + 2 * ce * t);
                }
                Y.children && ($ = Math.max($, W(Y.children)));
            }
            return $;
        }
        function g(P, $, Y, ue = !1, pe = !1) {
            pe && f(P, 0);
            const ce = P.offset;
            f(P, 0), Y();
            let t = P.offset - ce - 4, y = t;
            for (; y % $;)
                a(P, 0), y++;
            ue && (t = y), P.view.setUint32(ce, t, !1);
        }
        function O(P) {
            var $;
            ($ = P.children) === null || $ === void 0 || $.forEach(O);
            const Y = P.imageData;
            if (Y && (Y.data instanceof Uint32Array || Y.data instanceof Uint16Array))
                throw new Error("imageData has incorrect bitDepth");
            if ("mask" in P && P.mask) {
                const ue = P.mask.imageData;
                if (ue && (ue.data instanceof Uint32Array || ue.data instanceof Uint16Array))
                    throw new Error("mask imageData has incorrect bitDepth");
            }
        }
        function C(P, $, Y = {}) {
            var ue;
            if (!(+$.width > 0 && +$.height > 0))
                throw new Error("Invalid document size");
            if (($.width > 3e4 || $.height > 3e4) && !Y.psb)
                throw new Error("Document size is too large (max is 30000x30000, use PSB format instead)");
            const pe = (ue = $.bitsPerChannel) !== null && ue !== void 0 ? ue : 8;
            if (pe !== 8)
                throw new Error("bitsPerChannel other than 8 are not supported for writing");
            O($);
            const ce = Object.assign({}, $.imageResources), t = Object.assign(Object.assign({}, Y), { layerIds: new Set, layerToId: new Map });
            t.generateThumbnail && (ce.thumbnail = xe($));
            let y = $.imageData;
            if (!y && $.canvas && (y = $.canvas.getContext("2d").getImageData(0, 0, $.canvas.width, $.canvas.height)), y && ($.width !== y.width || $.height !== y.height))
                throw new Error("Document canvas must have the same size as document");
            const b = !!y && (0, e.hasAlpha)(y), R = Math.max(W($.children), 8 * $.width * $.height + 2 * $.height);
            P.tempBuffer = new Uint8Array(R), x(P, "8BPS"), h(P, Y.psb ? 2 : 1), N(P, 6), h(P, b ? 4 : 3), f(P, $.height), f(P, $.width), h(P, pe), h(P, 3), g(P, 1, () => {
                var w, z, G;
                if ($.palette) {
                    for (let X = 0; X < 256; X++)
                        a(P, ((w = $.palette[X]) === null || w === void 0 ? void 0 : w.r) || 0);
                    for (let X = 0; X < 256; X++)
                        a(P, ((z = $.palette[X]) === null || z === void 0 ? void 0 : z.g) || 0);
                    for (let X = 0; X < 256; X++)
                        a(P, ((G = $.palette[X]) === null || G === void 0 ? void 0 : G.b) || 0);
                }
            });
            const j = [];
            me(j, $.children), j.length || j.push({}), ce.layersGroup = j.map(w => w.linkGroup || 0), ce.layerGroupsEnabledId = j.map(w => w.linkGroupEnabled == !1 ? 0 : 1), g(P, 1, () => {
                for (const w of s.resourceHandlers) {
                    const z = w.has(ce), G = z === !1 ? 0 : z === !0 ? 1 : z;
                    for (let X = 0; X < G; X++)
                        x(P, "8BIM"), h(P, w.key), M(P, "", 2), g(P, 2, () => w.write(P, ce, X));
                }
            }), g(P, 2, () => { V(P, j, $, b, t), Q(P, $.globalLayerMaskInfo), re(P, $, $, t); }, void 0, !!t.psb);
            const K = b ? [0, 1, 2, 3] : [0, 1, 2], le = y ? y.width : $.width, D = y ? y.height : $.height, ee = { data: new Uint8Array(le * D * 4), width: le, height: D };
            if (h(P, 1), e.RAW_IMAGE_DATA && $.imageDataRaw)
                console.log("writing raw image data"), B(P, $.imageDataRaw);
            else {
                if (y && ee.data.set(new Uint8Array(y.data.buffer, y.data.byteOffset, y.data.byteLength)), b) {
                    const w = ee.width * ee.height * 4, z = ee.data;
                    for (let G = 0; G < w; G += 4) {
                        const X = z[G + 3];
                        if (X != 0 && X != 255) {
                            const L = X / 255, de = 255 * (1 - L);
                            z[G + 0] = z[G + 0] * L + de, z[G + 1] = z[G + 1] * L + de, z[G + 2] = z[G + 2] * L + de;
                        }
                    }
                }
                B(P, (0, e.writeDataRLE)(P.tempBuffer, ee, K, !!Y.psb));
            }
        }
        function V(P, $, Y, ue, pe) {
            g(P, 4, () => {
                var ce;
                l(P, ue ? -$.length : $.length);
                const t = $.map((y, b) => Oe(P.tempBuffer, y, b === 0, pe));
                for (const y of t) {
                    const { layer: b, top: R, left: j, bottom: K, right: le, channels: D } = y;
                    u(P, R), u(P, j), u(P, K), u(P, le), h(P, D.length);
                    for (const w of D)
                        l(P, w.id), pe.psb && f(P, 0), f(P, w.length);
                    x(P, "8BIM"), x(P, e.fromBlendMode[b.blendMode] || "norm"), a(P, Math.round((0, e.clamp)((ce = b.opacity) !== null && ce !== void 0 ? ce : 1, 0, 1) * 255)), a(P, b.clipping ? 1 : 0);
                    let ee = 8;
                    b.transparencyProtected && (ee |= 1), b.hidden && (ee |= 2), (b.vectorMask || b.sectionDivider && b.sectionDivider.type !== 0 || b.adjustment) && (ee |= 16), b.effectsOpen && (ee |= 32), a(P, ee), a(P, 0), g(P, 1, () => { q(P, b, y), fe(P, b), M(P, (b.name || "").substring(0, 255), 4), re(P, b, Y, pe); });
                }
                for (const y of t)
                    for (const b of y.channels)
                        h(P, b.compression), b.data && B(P, b.data);
            }, !0, pe.psb);
        }
        function q(P, { mask: $, realMask: Y }, ue) {
            g(P, 1, () => {
                if (!$ && !Y)
                    return;
                let pe = 0, ce = 0, t = 0;
                $ && ($.userMaskDensity !== void 0 && (pe |= 1), $.userMaskFeather !== void 0 && (pe |= 2), $.vectorMaskDensity !== void 0 && (pe |= 4), $.vectorMaskFeather !== void 0 && (pe |= 8), $.disabled && (ce |= 2), $.positionRelativeToLayer && (ce |= 1), $.fromVectorData && (ce |= 8), pe && (ce |= 16));
                const y = ue.mask || {};
                if (u(P, y.top || 0), u(P, y.left || 0), u(P, y.bottom || 0), u(P, y.right || 0), a(P, $ && $.defaultColor || 0), a(P, ce), Y) {
                    Y.disabled && (t |= 2), Y.positionRelativeToLayer && (t |= 1), Y.fromVectorData && (t |= 8);
                    const b = ue.realMask || {};
                    a(P, t), a(P, Y.defaultColor || 0), u(P, b.top || 0), u(P, b.left || 0), u(P, b.bottom || 0), u(P, b.right || 0);
                }
                pe && $ && (a(P, pe), $.userMaskDensity !== void 0 && a(P, Math.round($.userMaskDensity * 255)), $.userMaskFeather !== void 0 && _(P, $.userMaskFeather), $.vectorMaskDensity !== void 0 && a(P, Math.round($.vectorMaskDensity * 255)), $.vectorMaskFeather !== void 0 && _(P, $.vectorMaskFeather)), N(P, 2);
            });
        }
        function J(P, $) { a(P, $[0]), a(P, $[1]), a(P, $[2]), a(P, $[3]); }
        function fe(P, $) {
            g(P, 1, () => {
                const Y = $.blendingRanges;
                if (Y) {
                    J(P, Y.compositeGrayBlendSource), J(P, Y.compositeGraphBlendDestinationRange);
                    for (const ue of Y.ranges)
                        J(P, ue.sourceRange), J(P, ue.destRange);
                }
            });
        }
        function Q(P, $) { g(P, 1, () => { $ && (h(P, $.overlayColorSpace), h(P, $.colorSpace1), h(P, $.colorSpace2), h(P, $.colorSpace3), h(P, $.colorSpace4), h(P, Math.round($.opacity * 255)), a(P, $.kind), N(P, 3)); }); }
        function re(P, $, Y, ue) {
            for (const pe of r.infoHandlers) {
                let ce = pe.key;
                if (!(ce === "Txt2" && ue.invalidateTextLayers) && (ce === "vmsk" && ue.psb && (ce = "vsms"), pe.has($))) {
                    const t = ue.psb && e.largeAdditionalInfoKeys.indexOf(ce) !== -1, y = ce !== "Txt2" && ce !== "cinf" && ce !== "extn" && ce !== "CAI " && ce !== "OCIO", b = ce === "Txt2" || ce === "luni" || ce === "vmsk" || ce === "artb" || ce === "artd" || ce === "vogk" || ce === "SoLd" || ce === "lnk2" || ce === "vscg" || ce === "vsms" || ce === "GdFl" || ce === "lmfx" || ce === "lrFX" || ce === "cinf" || ce === "PlLd" || ce === "Anno" || ce === "CAI " || ce === "OCIO" || ce === "GenI" || ce === "FEid" || ce === "curv" || ce === "CgEd" || ce === "vibA" || ce === "blwh" || ce === "grdm";
                    x(P, t ? "8B64" : "8BIM"), x(P, ce), g(P, b ? 4 : 2, () => { pe.write(P, $, Y, ue); }, y, t);
                }
            }
        }
        function me(P, $) {
            if ($)
                for (const Y of $) {
                    if (Y.children && Y.canvas)
                        throw new Error("Invalid layer, cannot have both 'canvas' and 'children' properties");
                    if (Y.children && Y.imageData)
                        throw new Error("Invalid layer, cannot have both 'imageData' and 'children' properties");
                    Y.children ? (P.push({ name: "</Layer group>", sectionDivider: { type: 3 } }), me(P, Y.children), P.push(Object.assign(Object.assign({}, Y), { blendMode: Y.blendMode === "pass through" ? "normal" : Y.blendMode, sectionDivider: { type: Y.opened === !1 ? 2 : 1, key: e.fromBlendMode[Y.blendMode] || "pass", subType: 0 } }))) : P.push(Object.assign({}, Y));
                }
        }
        function oe(P, $) {
            let Y = P.buffer.byteLength;
            do
                Y *= 2;
            while ($ > Y);
            const ue = new ArrayBuffer(Y), pe = new Uint8Array(ue), ce = new Uint8Array(P.buffer);
            pe.set(ce), P.buffer = ue, P.view = new DataView(P.buffer);
        }
        function be(P, $) { $ > P.buffer.byteLength && oe(P, $); }
        function ye(P, $) { const Y = P.offset; return be(P, P.offset += $), Y; }
        function xe(P) { const $ = (0, e.createCanvas)(10, 10); let Y = 1; P.width > P.height ? ($.width = 160, $.height = Math.floor(P.height * ($.width / P.width)), Y = $.width / P.width) : ($.height = 160, $.width = Math.floor(P.width * ($.height / P.height)), Y = $.height / P.height); const ue = $.getContext("2d"); return ue.scale(Y, Y), P.imageData ? ue.drawImage((0, e.imageDataToCanvas)(P.imageData), 0, 0) : P.canvas && ue.drawImage(P.canvas, 0, 0), $; }
        function _e(P, $, Y, ue, pe, ce) {
            let t = ue.top | 0, y = ue.left | 0, b = ue.right | 0, R = ue.bottom | 0, { width: j, height: K } = Pe(ue), le = ue.imageData;
            if (!le && ue.canvas && j && K && (le = ue.canvas.getContext("2d").getImageData(0, 0, j, K)), le && (le.width !== j || le.height !== K))
                throw new Error("Invalid imageData dimentions");
            b = y + j, R = t + K;
            let D, ee;
            e.RAW_IMAGE_DATA && Y[ce ? "realMaskDataRaw" : "maskDataRaw"] ? (D = Y[ce ? "realMaskDataRaw" : "maskDataRaw"], ee = Y[ce ? "realMaskDataRawCompression" : "maskDataRawCompression"]) : le ? pe.compress ? (D = (0, e.writeDataZipWithoutPrediction)(le, [0]), ee = 2) : (D = (0, e.writeDataRLE)(P, le, [0], !!pe.psb), ee = 1) : (D = new Uint8Array(0), ee = 1), $.channels.push({ id: ce ? -3 : -2, compression: ee, data: D, length: 2 + D.length }), $[ce ? "realMask" : "mask"] = { top: t, left: y, right: b, bottom: R };
        }
        function Fe(P) { return P ? { top: P.top || 0, left: P.left || 0, right: P.right || 0, bottom: P.bottom || 0 } : void 0; }
        function Oe(P, $, Y, ue) {
            if ($.rawData)
                return Object.assign(Object.assign({ layer: $, channels: $.rawData.channels.map(ce => { var t, y; return Object.assign(Object.assign({}, ce), { length: 2 + ((y = (t = ce.data) === null || t === void 0 ? void 0 : t.byteLength) !== null && y !== void 0 ? y : 0) }); }) }, Fe($)), { mask: Fe($.mask), realMask: Fe($.realMask) });
            const pe = se(P, $, Y, ue);
            return $.mask && _e(P, pe, $, $.mask, ue, !1), $.realMask && _e(P, pe, $, $.realMask, ue, !0), pe;
        }
        function Pe({ canvas: P, imageData: $ }) { var Y, ue, pe, ce; const t = (ue = (Y = $?.width) !== null && Y !== void 0 ? Y : P?.width) !== null && ue !== void 0 ? ue : 0, y = (ce = (pe = $?.height) !== null && pe !== void 0 ? pe : P?.height) !== null && ce !== void 0 ? ce : 0; return { width: t, height: y }; }
        function Te(P, $, Y, ue, pe) {
            if (P.data instanceof Uint32Array || P.data instanceof Uint16Array)
                throw new Error("imageData has incorrect bit depth");
            const ce = (0, e.createImageData)(ue, pe), t = P.data, y = ce.data;
            for (let b = 0; b < pe; b++)
                for (let R = 0; R < ue; R++) {
                    let j = (R + $ + (b + Y) * P.width) * 4, K = (R + b * ue) * 4;
                    y[K] = t[j], y[K + 1] = t[j + 1], y[K + 2] = t[j + 2], y[K + 3] = t[j + 3];
                }
            return ce;
        }
        function se(P, $, Y, ue) {
            var pe;
            let ce = $.top | 0, t = $.left | 0, y = $.right | 0, b = $.bottom | 0, R = [{ id: -1, compression: 0, data: void 0, length: 2 }, { id: 0, compression: 0, data: void 0, length: 2 }, { id: 1, compression: 0, data: void 0, length: 2 }, { id: 2, compression: 0, data: void 0, length: 2 }], { width: j, height: K } = Pe($);
            if (!($.canvas || $.imageData) || !j || !K)
                return y = t, b = ce, { layer: $, top: ce, left: t, right: y, bottom: b, channels: R };
            y = t + j, b = ce + K;
            let le = $.imageData || $.canvas.getContext("2d").getImageData(0, 0, j, K);
            if (ue.trimImageData) {
                const ee = Ae(le);
                if (ee.left !== 0 || ee.top !== 0 || ee.right !== le.width || ee.bottom !== le.height) {
                    if (t += ee.left, ce += ee.top, y -= le.width - ee.right, b -= le.height - ee.bottom, j = y - t, K = b - ce, !j || !K)
                        return { layer: $, top: ce, left: t, right: y, bottom: b, channels: R };
                    le = Te(le, ee.left, ee.top, j, K);
                }
            }
            const D = [0, 1, 2];
            return (!Y || ue.noBackground || $.mask || (0, e.hasAlpha)(le) || e.RAW_IMAGE_DATA && (!((pe = $.imageDataRaw) === null || pe === void 0) && pe[-1])) && D.unshift(-1), R = D.map(ee => { const w = (0, e.offsetForChannel)(ee, !1); let z, G; return e.RAW_IMAGE_DATA && $.imageDataRaw ? (z = $.imageDataRaw[ee], G = $.imageDataRawCompression[ee]) : ue.compress ? (z = (0, e.writeDataZipWithoutPrediction)(le, [w]), G = 2) : (z = (0, e.writeDataRLE)(P, le, [w], !!ue.psb), G = 1), { id: ee, compression: G, data: z, length: 2 + z.length }; }), { layer: $, top: ce, left: t, right: y, bottom: b, channels: R };
        }
        function ge({ data: P, width: $ }, Y, ue, pe) {
            const ce = (Y * $ + ue) * 4 + 3 | 0, t = ce + (pe - ue) * 4 | 0;
            for (let y = ce; y < t; y = y + 4 | 0)
                if (P[y] !== 0)
                    return !1;
            return !0;
        }
        function Ee({ data: P, width: $ }, Y, ue, pe) {
            const ce = $ * 4 | 0, t = ue * ce + Y * 4 + 3 | 0;
            for (let y = ue, b = t; y < pe; y++, b = b + ce | 0)
                if (P[b] !== 0)
                    return !1;
            return !0;
        }
        function Ae(P) {
            let $ = 0, Y = 0, ue = P.width, pe = P.height;
            for (; $ < pe && ge(P, $, Y, ue);)
                $++;
            for (; pe > $ && ge(P, pe - 1, Y, ue);)
                pe--;
            for (; Y < ue && Ee(P, Y, $, pe);)
                Y++;
            for (; ue > Y && Ee(P, ue - 1, $, pe);)
                ue--;
            return { top: $, left: Y, right: ue, bottom: pe };
        }
        function Ce(P, $) { $ ? "r" in $ ? (h(P, 0), h(P, Math.round($.r * 257)), h(P, Math.round($.g * 257)), h(P, Math.round($.b * 257)), h(P, 0)) : "fr" in $ ? (h(P, 0), h(P, Math.round($.fr * 255 * 257)), h(P, Math.round($.fg * 255 * 257)), h(P, Math.round($.fb * 255 * 257)), h(P, 0)) : "l" in $ ? (h(P, 7), l(P, Math.round($.l * 1e4)), l(P, Math.round($.a < 0 ? $.a * 12800 : $.a * 12700)), l(P, Math.round($.b < 0 ? $.b * 12800 : $.b * 12700)), h(P, 0)) : "h" in $ ? (h(P, 1), h(P, Math.round($.h * 65535)), h(P, Math.round($.s * 65535)), h(P, Math.round($.b * 65535)), h(P, 0)) : "c" in $ ? (h(P, 2), h(P, Math.round($.c * 257)), h(P, Math.round($.m * 257)), h(P, Math.round($.y * 257)), h(P, Math.round($.k * 257))) : (h(P, 8), h(P, Math.round($.k * 1e4 / 255)), N(P, 6)) : (h(P, 0), N(P, 8)); }
        function Me(P, $) {
            const Y = $.bounds.w, ue = $.bounds.h, pe = { width: Y, height: ue, data: $.data };
            f(P, 0);
            const ce = P.offset;
            f(P, 1), f(P, 3), l(P, $.x), l(P, $.y), U(P, $.name + "\0"), M(P, $.id, 1), f(P, 3), f(P, 0);
            const t = P.offset, y = $.bounds.y, b = $.bounds.x, R = y + ue, j = b + Y;
            f(P, y), f(P, b), f(P, R), f(P, j), f(P, 24);
            for (let D = 0; D < 26; D++) {
                const ee = D < 3 ? D : D === 25 ? 3 : -1;
                if (ee < 0) {
                    f(P, 0);
                    continue;
                }
                const w = new Uint8Array(Y * ue + 2 * ue + 2 * Y + 16), z = (0, e.writeDataRLE)(w, pe, [ee], !1);
                f(P, 1), f(P, z.length + 4 + 16 + 2 + 1), f(P, 8), f(P, y), f(P, b), f(P, R), f(P, j), h(P, 8), a(P, 1), B(P, z);
            }
            const K = P.offset - t;
            let le = P.offset - ce;
            for (; le % 4;)
                N(P, 1), le++;
            P.view.setUint32(t - 4, K, !1), P.view.setUint32(ce - 4, le, !1);
        }
        return Ye;
    }
    var On = {}, fr;
    function Ms() {
        if (fr)
            return On;
        fr = 1, Object.defineProperty(On, "__esModule", { value: !0 }), On.readAbr = c;
        const e = ri(), r = Xt(), s = ["off", "fade", "pen pressure", "pen tilt", "stylus wheel", "initial direction", "direction", "initial rotation", "rotation"], o = ["round point", "round blunt", "round curve", "round angle", "round fan", "flat point", "flat blunt", "flat curve", "flat angle", "flat fan"], n = ["erodible point", "erodible flat", "erodible round", "erodible square", "erodible triangle", "custom"], i = { _: "brush", MixB: "mixer brush", SmTl: "smudge brush" };
        function a(u) { return { control: s[u.bVTy], steps: u.fStp, jitter: (0, e.parsePercent)(u.jitter), minimum: (0, e.parsePercent)(u["Mnm "]) }; }
        function l(u) {
            switch (u._classID) {
                case "computedBrush": return { type: "computed", size: (0, e.parseUnitsToNumber)(u.Dmtr, "Pixels"), angle: (0, e.parseAngle)(u.Angl), roundness: (0, e.parsePercent)(u.Rndn), spacingOn: u.Intr, spacing: (0, e.parsePercent)(u.Spcn), flipX: u.flipX, flipY: u.flipY, hardness: (0, e.parsePercent)(u.Hrdn) };
                case "sampledBrush": return { type: "sampled", size: (0, e.parseUnitsToNumber)(u.Dmtr, "Pixels"), angle: (0, e.parseAngle)(u.Angl), roundness: (0, e.parsePercent)(u.Rndn), spacingOn: u.Intr, spacing: (0, e.parsePercent)(u.Spcn), flipX: u.flipX, flipY: u.flipY, name: u["Nm  "], sampledData: u.sampledData };
                case "dBrush": return { type: "dynamic", shape: o[u["Shp "]], angle: (0, e.parseAngle)(u.Angl), size: (0, e.parseUnitsToNumber)(u.Dmtr, "Pixels"), density: (0, e.parsePercent)(u.Dnst), length: (0, e.parsePercent)(u.Lngt), clumping: (0, e.parsePercent)(u.clumping), thickness: (0, e.parsePercent)(u.thickness), stiffness: (0, e.parsePercent)(u.stiffness), physics: u.physics, spacing: (0, e.parsePercent)(u.Spcn), spacingOn: u.Intr, flipX: u.flipX, flipY: u.flipY };
                case "dTips": return Object.assign(Object.assign({ type: "tips", angle: (0, e.parseAngle)(u.Angl), size: (0, e.parseUnitsToNumber)(u.Dmtr, "Pixels"), shape: o[u["Shp "]], physics: u.physics, spacing: (0, e.parsePercent)(u.Spcn), spacingOn: u.Intr, flipX: u.flipX, flipY: u.flipY, tipsType: n[u.dtipsType], tipsLengthRatio: (0, e.parsePercent)(u.dtipsLengthRatio), tipsHardness: (0, e.parsePercent)(u.dtipsHardness) }, u.dtipsGridSize && u.dtipsErodibleTipHeightMap ? { tipsGridSize: u.dtipsGridSize, tipsErodibleTipHeightMap: h(u.dtipsErodibleTipHeightMap) } : {}), { tipsAirbrushCutoffAngle: u.dtipsAirbrushCutoffAngle, tipsAirbrushGranularity: (0, e.parsePercent)(u.dtipsAirbrushGranularity), tipsAirbrushStreakiness: (0, e.parsePercent)(u.dtipsAirbrushStreakiness), tipsAirbrushSplatSize: (0, e.parsePercent)(u.dtipsAirbrushSplatSize), tipsAirbrushSplatCount: u.dtipsAirbrushSplatCount });
                default: throw new Error(`Unknown brush classId: ${u._classID}`);
            }
        }
        function h(u) {
            const d = [];
            for (let f = 0; f < u.byteLength; f++)
                d.push(u[f]);
            return d;
        }
        function c(u, d = {}) {
            var f, m, _, k;
            const A = (0, r.createReader)(u.buffer, u.byteOffset, u.byteLength), B = (0, r.readInt16)(A), N = [], x = [], E = [];
            if (B === 1 || B === 2)
                throw new Error(`Unsupported ABR version (${B})`);
            if (B === 6 || B === 7 || B === 9 || B === 10) {
                const M = (0, r.readInt16)(A);
                if (M !== 1 && M !== 2)
                    throw new Error("Unsupported ABR minor version");
                for (; A.offset < A.view.byteLength;) {
                    (0, r.checkSignature)(A, "8BIM");
                    const S = (0, r.readSignature)(A);
                    let I = (0, r.readUint32)(A);
                    const U = A.offset + I;
                    switch (S) {
                        case "samp": {
                            for (; A.offset < U;) {
                                let Z = (0, r.readUint32)(A);
                                for (; Z & 3;)
                                    Z++;
                                const W = A.offset + Z, g = (0, r.readPascalString)(A, 1);
                                (0, r.skipBytes)(A, M === 1 ? 10 : 264);
                                const O = (0, r.readInt32)(A), C = (0, r.readInt32)(A), V = (0, r.readInt32)(A) - O, q = (0, r.readInt32)(A) - C;
                                if (q <= 0 || V <= 0)
                                    throw new Error("Invalid bounds");
                                const J = (0, r.readInt16)(A), fe = (0, r.readUint8)(A), Q = new Uint8Array(q * V);
                                if (J === 8)
                                    if (fe === 0)
                                        Q.set((0, r.readBytes)(A, Q.byteLength));
                                    else if (fe === 1)
                                        (0, r.readDataRLE)(A, { width: q, height: V, data: Q }, q, V, J, 1, [0], !1);
                                    else
                                        throw new Error("Invalid compression");
                                else if (J === 16)
                                    if (fe === 0)
                                        for (let re = 0; re < Q.byteLength; re++)
                                            Q[re] = (0, r.readUint16)(A) >> 8;
                                    else
                                        throw fe === 1 ? new Error("not implemented (16bit RLE)") : new Error("Invalid compression");
                                else
                                    throw new Error("Invalid depth");
                                N.push({ id: g, bounds: { x: C, y: O, w: q, h: V }, alpha: Q }), A.offset = W;
                            }
                            break;
                        }
                        case "desc": {
                            const Z = (0, e.readVersionAndDescriptor)(A, !0);
                            for (const W of Z.Brsh) {
                                const g = { name: W["Nm  "], shape: l(W.Brsh), spacing: (0, e.parsePercent)(W.Spcn), wetEdges: W.Wtdg, noise: W.Nose, useBrushSize: W.useBrushSize };
                                W.interpretation != null && (g.interpretation = W.interpretation), W.protectTexture != null && (g.protectTexture = W.protectTexture), W.useTipDynamics && (g.shapeDynamics = { tiltScale: (0, e.parsePercent)(W.tiltScale), sizeDynamics: a(W.szVr), angleDynamics: a(W.angleDynamics), roundnessDynamics: a(W.roundnessDynamics), flipX: W.flipX, flipY: W.flipY, brushProjection: W.brushProjection, minimumDiameter: (0, e.parsePercent)(W.minimumDiameter), minimumRoundness: (0, e.parsePercent)(W.minimumRoundness) }), W.useScatter && (g.scatter = { count: W["Cnt "], bothAxes: W.bothAxes, countDynamics: a(W.countDynamics), scatterDynamics: a(W.scatterDynamics) }), W.useTexture && W.Txtr && (g.texture = { id: W.Txtr.Idnt, name: W.Txtr["Nm  "], blendMode: e.BlnM.decode(W.textureBlendMode), depth: (0, e.parsePercent)(W.textureDepth), depthMinimum: (0, e.parsePercent)(W.minimumDepth), depthDynamics: a(W.textureDepthDynamics), scale: (0, e.parsePercent)(W.textureScale), invert: W.InvT, brightness: W.textureBrightness, contrast: W.textureContrast, textureEachTip: !!W.TxtC });
                                const O = W.dualBrush;
                                O && O.useDualBrush && (g.dualBrush = { flip: O.Flip, shape: l(O.Brsh), blendMode: e.BlnM.decode(O.BlnM), useScatter: O.useScatter, spacing: (0, e.parsePercent)(O.Spcn), count: O["Cnt "], bothAxes: O.bothAxes, countDynamics: a(O.countDynamics), scatterDynamics: a(O.scatterDynamics) }), W.useColorDynamics && (g.colorDynamics = { foregroundBackground: a(W.clVr), hue: (0, e.parsePercent)(W["H   "]), saturation: (0, e.parsePercent)(W.Strt), brightness: (0, e.parsePercent)(W.Brgh), purity: (0, e.parsePercent)(W.purity), perTip: W.colorDynamicsPerTip }), W.usePaintDynamics && (g.transfer = { flowDynamics: a(W.prVr), opacityDynamics: a(W.opVr), wetnessDynamics: a(W.wtVr), mixDynamics: a(W.mxVr) }), W.useBrushPose && (g.brushPose = { overrideAngle: W.overridePoseAngle, overrideTiltX: W.overridePoseTiltX, overrideTiltY: W.overridePoseTiltY, overridePressure: W.overridePosePressure, pressure: (0, e.parsePercent)(W.brushPosePressure), tiltX: W.brushPoseTiltX, tiltY: W.brushPoseTiltY, angle: W.brushPoseAngle });
                                const C = W.toolOptions;
                                C && (g.toolOptions = { type: i[C._classID] || "brush", brushPreset: C.brushPreset, flow: (f = C.flow) !== null && f !== void 0 ? f : 100, smooth: (m = C.Smoo) !== null && m !== void 0 ? m : 0, mode: e.BlnM.decode(C["Md  "] || "BlnM.Nrml"), opacity: (_ = C.Opct) !== null && _ !== void 0 ? _ : 100, smoothing: !!C.smoothing, smoothingValue: C.smoothingValue || 0, smoothingRadiusMode: !!C.smoothingRadiusMode, smoothingCatchup: !!C.smoothingCatchup, smoothingCatchupAtEnd: !!C.smoothingCatchupAtEnd, smoothingZoomCompensation: !!C.smoothingZoomCompensation, pressureSmoothing: !!C.pressureSmoothing, usePressureOverridesSize: !!C.usePressureOverridesSize, usePressureOverridesOpacity: !!C.usePressureOverridesOpacity, useLegacy: !!C.useLegacy }, C.prVr && (g.toolOptions.flowDynamics = a(C.prVr)), C.opVr && (g.toolOptions.opacityDynamics = a(C.opVr)), C.szVr && (g.toolOptions.sizeDynamics = a(C.szVr)), "wetness" in C && (g.toolOptions.wetness = C.wetness), "dryness" in C && (g.toolOptions.dryness = C.dryness), "mix" in C && (g.toolOptions.mix = C.mix), "autoFill" in C && (g.toolOptions.autoFill = C.autoFill), "autoClean" in C && (g.toolOptions.autoClean = C.autoClean), "loadSolidColorOnly" in C && (g.toolOptions.loadSolidColorOnly = C.loadSolidColorOnly), "sampleAllLayers" in C && (g.toolOptions.sampleAllLayers = C.sampleAllLayers), "SmdF" in C && (g.toolOptions.smudgeFingerPainting = C.SmdF), "SmdS" in C && (g.toolOptions.smudgeSampleAllLayers = C.SmdS), "Prs " in C && (g.toolOptions.strength = C["Prs "])), x.push(g);
                            }
                            break;
                        }
                        case "patt": {
                            for (; A.offset < U;)
                                E.push((0, r.readPattern)(A));
                            A.offset = U;
                            break;
                        }
                        case "phry": {
                            const Z = (0, e.readVersionAndDescriptor)(A);
                            d.logMissingFeatures && !((k = Z.hierarchy) === null || k === void 0) && k.length;
                            break;
                        }
                        default: throw new Error(`Invalid brush type: ${S}`);
                    }
                    for (; I % 4;)
                        A.offset++, I++;
                }
            }
            else
                throw new Error(`Unsupported ABR version (${B})`);
            return { samples: N, patterns: E, brushes: x };
        }
        return On;
    }
    var Rn = {}, ur;
    function Ps() {
        if (ur)
            return Rn;
        ur = 1, Object.defineProperty(Rn, "__esModule", { value: !0 }), Rn.readCsh = s;
        const e = si(), r = Xt();
        function s(o) {
            const n = (0, r.createReader)(o.buffer, o.byteOffset, o.byteLength), i = { shapes: [] };
            if ((0, r.checkSignature)(n, "cush"), (0, r.readUint32)(n) !== 2)
                throw new Error("Invalid version");
            const a = (0, r.readUint32)(n);
            for (let l = 0; l < a; l++) {
                const h = (0, r.readUnicodeString)(n);
                for (; n.offset % 4;)
                    n.offset++;
                if ((0, r.readUint32)(n) !== 1)
                    throw new Error("Invalid shape version");
                const c = (0, r.readUint32)(n), u = n.offset + c, d = (0, r.readPascalString)(n, 1), f = (0, r.readUint32)(n), m = (0, r.readUint32)(n), _ = (0, r.readUint32)(n), A = (0, r.readUint32)(n) - m, B = _ - f, N = { paths: [] };
                (0, e.readVectorMask)(n, N, A, B, u - n.offset), i.shapes.push(Object.assign({ name: h, id: d, width: A, height: B }, N)), n.offset = u;
            }
            return i;
        }
        return Rn;
    }
    var lt = {}, hr;
    function Us() {
        if (hr)
            return lt;
        hr = 1, Object.defineProperty(lt, "__esModule", { value: !0 }), lt.Compression = lt.ChannelID = lt.LayerCompCapturedInfo = lt.SectionDividerType = lt.ColorMode = void 0;
        var e;
        (function (i) { i[i.Bitmap = 0] = "Bitmap", i[i.Grayscale = 1] = "Grayscale", i[i.Indexed = 2] = "Indexed", i[i.RGB = 3] = "RGB", i[i.CMYK = 4] = "CMYK", i[i.Multichannel = 7] = "Multichannel", i[i.Duotone = 8] = "Duotone", i[i.Lab = 9] = "Lab"; })(e || (lt.ColorMode = e = {}));
        var r;
        (function (i) { i[i.Other = 0] = "Other", i[i.OpenFolder = 1] = "OpenFolder", i[i.ClosedFolder = 2] = "ClosedFolder", i[i.BoundingSectionDivider = 3] = "BoundingSectionDivider"; })(r || (lt.SectionDividerType = r = {}));
        var s;
        (function (i) { i[i.None = 0] = "None", i[i.Visibility = 1] = "Visibility", i[i.Position = 2] = "Position", i[i.Appearance = 4] = "Appearance"; })(s || (lt.LayerCompCapturedInfo = s = {}));
        var o;
        (function (i) { i[i.Color0 = 0] = "Color0", i[i.Color1 = 1] = "Color1", i[i.Color2 = 2] = "Color2", i[i.Color3 = 3] = "Color3", i[i.Transparency = -1] = "Transparency", i[i.UserMask = -2] = "UserMask", i[i.RealUserMask = -3] = "RealUserMask"; })(o || (lt.ChannelID = o = {}));
        var n;
        return (function (i) { i[i.RawData = 0] = "RawData", i[i.RleCompressed = 1] = "RleCompressed", i[i.ZipWithoutPrediction = 2] = "ZipWithoutPrediction", i[i.ZipWithPrediction = 3] = "ZipWithPrediction"; })(n || (lt.Compression = n = {})), lt;
    }
    var pr;
    function Ts() {
        return pr || (pr = 1, (function (e) {
            var r = Nt && Nt.__createBinding || (Object.create ? (function (d, f, m, _) { _ === void 0 && (_ = m); var k = Object.getOwnPropertyDescriptor(f, m); (!k || ("get" in k ? !f.__esModule : k.writable || k.configurable)) && (k = { enumerable: !0, get: function () { return f[m]; } }), Object.defineProperty(d, _, k); }) : (function (d, f, m, _) { _ === void 0 && (_ = m), d[_] = f[m]; })), s = Nt && Nt.__exportStar || function (d, f) {
                for (var m in d)
                    m !== "default" && !Object.prototype.hasOwnProperty.call(f, m) && r(f, d, m);
            };
            Object.defineProperty(e, "__esModule", { value: !0 }), e.getCompositeCanvas = e.getCompositeImageData = e.getLayerRealMaskCanvas = e.getLayerMaskCanvas = e.getLayerCanvas = e.getLayerRealMaskImageData = e.getLayerMaskImageData = e.getLayerImageData = e.decodeLayerPixels = e.byteArrayToBase64 = e.initializeCanvas = void 0, e.readPsd = l, e.writePsd = h, e.writePsdUint8Array = c, e.writePsdBuffer = u;
            const o = hn(), n = Xt();
            Object.defineProperty(e, "decodeLayerPixels", { enumerable: !0, get: function () { return n.decodeLayerPixels; } }), Object.defineProperty(e, "getLayerImageData", { enumerable: !0, get: function () { return n.getLayerImageData; } }), Object.defineProperty(e, "getLayerMaskImageData", { enumerable: !0, get: function () { return n.getLayerMaskImageData; } }), Object.defineProperty(e, "getLayerRealMaskImageData", { enumerable: !0, get: function () { return n.getLayerRealMaskImageData; } }), Object.defineProperty(e, "getLayerCanvas", { enumerable: !0, get: function () { return n.getLayerCanvas; } }), Object.defineProperty(e, "getLayerMaskCanvas", { enumerable: !0, get: function () { return n.getLayerMaskCanvas; } }), Object.defineProperty(e, "getLayerRealMaskCanvas", { enumerable: !0, get: function () { return n.getLayerRealMaskCanvas; } }), Object.defineProperty(e, "getCompositeImageData", { enumerable: !0, get: function () { return n.getCompositeImageData; } }), Object.defineProperty(e, "getCompositeCanvas", { enumerable: !0, get: function () { return n.getCompositeCanvas; } });
            const i = ni();
            s(Ms(), e), s(Ps(), e);
            var a = Ht();
            Object.defineProperty(e, "initializeCanvas", { enumerable: !0, get: function () { return a.initializeCanvas; } }), s(Us(), e), e.byteArrayToBase64 = i.fromByteArray;
            function l(d, f) { const m = "buffer" in d ? (0, n.createReader)(d.buffer, d.byteOffset, d.byteLength) : (0, n.createReader)(d); return (0, n.readPsd)(m, f); }
            function h(d, f) { const m = (0, o.createWriter)(); return (0, o.writePsd)(m, d, f), (0, o.getWriterBuffer)(m); }
            function c(d, f) { const m = (0, o.createWriter)(); return (0, o.writePsd)(m, d, f), (0, o.getWriterBufferNoCopy)(m); }
            function u(d, f) {
                if (typeof Buffer > "u")
                    throw new Error("Buffer not supported on this platform");
                return Buffer.from(c(d, f));
            }
        })(Nt)), Nt;
    }
    var mr = Ts();
    function Ls(e) {
        const r = e.rigPhysics;
        if (r === void 0)
            return;
        const s = (a, l) => {
            if (!a || typeof a != "object" || Array.isArray(a) || Object.keys(a).some(h => !l.includes(h)))
                throw new RangeError("Invalid physics fields");
        }, o = a => {
            if (typeof a != "number" || !Number.isFinite(a) || !Number.isFinite(Math.fround(a)) || Math.abs(a) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (s(r, ["version", "fps", "groups"]), r.version !== 1 || r.fps !== null && (!Number.isFinite(r.fps) || r.fps < 1 || r.fps > 240) || !Array.isArray(r.groups) || r.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const n = new Set, i = new Set(e.parameters.map(a => a.id));
        for (const a of r.groups) {
            if (s(a, ["id", "name", "inputs", "outputs", "segments", "normalization"]), typeof a.id != "string" || !a.id.trim() || a.id.length > 256 || n.has(a.id) || typeof a.name != "string" || !a.name.trim() || a.name.length > 256)
                throw new RangeError("Invalid physics identity");
            if (n.add(a.id), !Array.isArray(a.segments) || a.segments.length < 1 || a.segments.length > 64)
                throw new RangeError("Physics segment budget");
            for (const h of a.segments) {
                if (s(h, ["length", "mobility", "delay", "acceleration"]), Object.values(h).forEach(o), !(h.length > 0) || !(h.delay > 0) || h.mobility < 0 || h.mobility > 1 || h.acceleration < 0)
                    throw new RangeError("Invalid physics segment");
                if (Object.keys(h).length !== 4)
                    throw new RangeError("Missing physics segment fields");
            }
            const l = a.normalization;
            if (s(l, ["positionMin", "positionDefault", "positionMax", "angleMin", "angleDefault", "angleMax"]), Object.values(l).forEach(o), Object.keys(l).length !== 6 || !(l.positionMin < l.positionMax) || l.positionDefault < l.positionMin || l.positionDefault > l.positionMax || !(l.angleMin < l.angleMax) || l.angleDefault < l.angleMin || l.angleDefault > l.angleMax)
                throw new RangeError("Invalid physics normalization");
            for (const [h, c] of [[a.inputs, !1], [a.outputs, !0]]) {
                if (!Array.isArray(h) || h.length > 64)
                    throw new RangeError("Physics link budget");
                const u = new Set;
                for (const d of h) {
                    if (s(d, c ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !i.has(d.parameter) || u.has(d.parameter) || !Number.isFinite(d.weight) || d.weight < 0 || d.weight > 100 || !["x", "angle"].includes(d.type) || typeof d.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (u.add(d.parameter), c) {
                        const f = d;
                        if (!Number.isInteger(f.vertex) || f.vertex < 1 || f.vertex > a.segments.length || !Number.isFinite(f.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function js(e) {
        const r = e.viewAssets;
        if (r) {
            if (Object.keys(r).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const s of [r.references, r.materials]) {
                if (!Array.isArray(s) || s.length > 256)
                    throw new RangeError("View asset budget");
                const o = new Set;
                for (const n of s) {
                    if (Object.keys(n).some(i => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(i)) || n.flipX !== void 0 && typeof n.flipX != "boolean" || n.flipY !== void 0 && typeof n.flipY != "boolean" || n.pins !== void 0 && (!Array.isArray(n.pins) || n.pins.length > 256 || n.pins.some(i => !i || typeof i != "object" || !Object.keys(i).length || Object.entries(i).some(([a, l]) => !e.parameters.some(h => h.id === a && l >= h.min && l <= h.max) || !Number.isFinite(l)))) || !n.id?.trim() || o.has(n.id) || !e.textures?.some(i => i.id === n.textureId) || !Number.isFinite(n.rotation) || !Number.isFinite(n.opacity) || n.opacity < 0 || n.opacity > 1 || !n.rect || Object.keys(n.rect).sort().join() !== "height,left,top,width" || !Object.values(n.rect).every(Number.isFinite) || n.rect.width <= 0 || n.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    o.add(n.id);
                }
            }
        }
    }
    function Bs(e) {
        const r = e.deformPaths ?? [];
        if (!Array.isArray(r) || r.length > 4096)
            throw new RangeError("Path budget");
        const s = new Set;
        for (const o of r) {
            const n = e.meshes.find(i => i.id === o.drawableId);
            if (!n || !o.id?.trim() || s.has(o.id) || Object.keys(o).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(o.width) || o.width < 0 || !Number.isFinite(o.hardness) || o.hardness < 0 || o.hardness > 100 || ![2, 3].includes(o.editLevel) || typeof o.closed != "boolean" || !Array.isArray(o.points) || o.points.length < (o.closed ? 3 : 2) || o.points.length > 128)
                throw new RangeError("Invalid deform path");
            s.add(o.id);
            for (const i of o.points) {
                if (Object.keys(i).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof i.corner != "boolean" || ![i.a, i.b, i.c].every(l => Number.isInteger(l) && l >= 0 && l < n.forms[0].length / 2) || ![i.wa, i.wb, i.wc].every(Number.isFinite) || Math.abs(i.wa + i.wb + i.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let a = !1;
                for (let l = 0; l < n.indices.length; l += 3)
                    n.indices[l] === i.a && n.indices[l + 1] === i.b && n.indices[l + 2] === i.c && (a = !0);
                if (!a)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function gr(e, r) {
        const s = [], o = new Set;
        for (; r !== null;) {
            if (o.has(r))
                throw new RangeError("Material folder cycle");
            o.add(r);
            const n = e.folders.find(i => i.id === r);
            if (!n)
                throw new RangeError("Missing material folder");
            s.push(n), r = n.parentId;
        }
        return s;
    }
    function yr(e) {
        if (!e || typeof e != "object" || Object.keys(e).some(a => !["folders", "items"].includes(a)) || !Array.isArray(e.folders) || !Array.isArray(e.items) || e.folders.length > 4096 || e.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(e)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const a of [...e.folders, ...e.items])
            if (a.tags !== void 0 && (!Array.isArray(a.tags) || a.tags.length > 32 || new Set(a.tags).size !== a.tags.length || a.tags.some(l => typeof l != "string" || !l || l.length > 64 || /[\s,;#]/u.test(l) || [...l].some(h => h.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const r = new Set, s = a => typeof a == "string" && a.length > 0 && a.length <= 1024 && ![...a].some(l => l.charCodeAt(0) < 32 || l.charCodeAt(0) === 127);
        for (const a of [...e.folders, ...e.items]) {
            if (!a || typeof a != "object" || !s(a.id) || !s(a.name) || r.has(a.id))
                throw new RangeError("Invalid material metadata");
            r.add(a.id);
        }
        const o = a => s(a) && ![".", ".."].includes(a) && !/[\\/:]/.test(a), n = new Set;
        for (const a of e.folders) {
            if (Object.keys(a).some(h => !["id", "name", "parentId", "tags"].includes(h)) || !o(a.name) || a.parentId !== null && !s(a.parentId))
                throw new RangeError("Invalid material folder");
            const l = JSON.stringify([a.parentId, a.name]);
            if (n.has(l))
                throw new RangeError("Duplicate material folder");
            n.add(l), gr(e, a.id);
        }
        const i = new Set;
        for (const a of e.items) {
            if (Object.keys(a).some(u => !["id", "name", "folderId", "path", "tags", "placement"].includes(u)) || !o(a.name) || a.folderId !== null && !s(a.folderId) || !s(a.path) || a.path.includes("\\") || a.path.includes(":") || a.path.split("/").some(u => !u || u === "." || u === ".."))
                throw new RangeError("Invalid material path");
            const l = a.path.split("/"), h = l.pop(), c = gr(e, a.folderId).reverse().map(u => u.name).join("/");
            if (l.join("/") !== c || h.replace(/\.[^.]+$/, "") !== a.name || i.has(a.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (a.placement != null) {
                const u = a.placement;
                if (Object.keys(u).sort().join(",") !== "height,left,top,width" || !Object.values(u).every(Number.isFinite) || u.width <= 0 || u.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            i.add(a.path);
        }
    }
    function Ns(e) {
        if (!e || Object.keys(e).some(r => !["anchors", "head", "roll"].includes(r)) || !Array.isArray(e.anchors) || e.anchors.length !== 6 || !Array.isArray(e.head) || e.head.length !== 4 || ![...e.anchors, ...e.head].every(Number.isFinite) || e.anchors[2] <= e.anchors[0] || e.anchors[3] <= e.anchors[1] || e.roll !== void 0 && !Number.isFinite(e.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function zs(e) {
        const r = e.authoring?.swingAuthors;
        if (r === void 0)
            return;
        if (!Array.isArray(r))
            throw new RangeError("Invalid swing authors");
        const s = new Set, o = (i, a) => {
            if (!i || Object.keys(i).sort().join() !== [...a].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, n = i => {
            if (!Array.isArray(i) || i.some(a => typeof a != "string" || !a.trim()) || new Set(i).size !== i.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const i of r) {
            if (o(i, ["id", "name", "targets", "motions", "journal"]), typeof i.id != "string" || !i.id.trim() || s.has(i.id) || typeof i.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (s.add(i.id), n(i.targets), !i.targets.length || !Array.isArray(i.motions) || !i.motions.length || i.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const a = new Set;
            for (const l of i.motions) {
                if (o(l, ["config", "parameterIds", "generatedIds"]), n(l.parameterIds), n(l.generatedIds), !l.generatedIds.length || a.has(l.config.kind))
                    throw new RangeError("Invalid swing author direction");
                a.add(l.config.kind);
                for (const h of l.generatedIds) {
                    const c = e.authoring?.swings?.find(u => u.id === h);
                    if (!c || c.authorGroup !== i.id || JSON.stringify(c.swingAuthor) !== JSON.stringify(l.config) || JSON.stringify(c.swingNative?.parameterIds) !== JSON.stringify(l.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(i.journal))
                throw new RangeError("Invalid swing author journal");
            for (const l of i.journal)
                o(l, ["added", "removed"]), n(l.added), n(l.removed);
        }
    }
    function Vs(e) {
        const r = e.authoring?.hairPhysics;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 32)
            throw new RangeError("Hair physics budget");
        const s = new Set;
        for (const o of r) {
            if (!o || typeof o.id != "string" || !o.id || s.has(o.id) || !e.parameters.some(n => n.id === o.output) || !Array.isArray(o.inputs) || o.inputs.length !== 4 || o.inputs.some(n => !e.parameters.some(i => i.id === n.parameterId) || !Number.isFinite(n.weight) || n.weight < 0 || n.weight > 100 || !["X", "Angle"].includes(n.type) || typeof n.reflect != "boolean") || !o.normalization || [o.normalization.position, o.normalization.angle].some(n => !Array.isArray(n) || n.length !== 3 || !n.every(Number.isFinite) || !(n[0] < n[1] && n[1] < n[2])) || !Array.isArray(o.vertices) || o.vertices.length !== 2 || o.vertices.some(n => ![n.x, n.y, n.mobility, n.delay, n.acceleration, n.radius].every(Number.isFinite) || n.mobility < 0 || n.mobility > 1 || n.radius < 0 || n.delay < 0) || o.vertexIndex !== 1 || ![o.scale, o.weight, o.angleScale].every(Number.isFinite) || typeof o.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            s.add(o.id);
        }
    }
    const Gs = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function $s(e) {
        if (!Array.isArray(e) || e.some(s => typeof s != "string"))
            throw new RangeError("Expected tag strings");
        const r = [...new Set(e.map(s => (() => { const o = s.normalize("NFKC").trim().replace(/\s+/g, " "); return Gs.has(o.toLowerCase()) ? o.toLowerCase() : o; })()))];
        if (r.some(s => !s || s.length > 48 || /[,\p{Cc}]/u.test(s)))
            throw new RangeError("Invalid layer tags");
        return r;
    }
    function Hs(e) {
        if (Array.isArray(e) && e.includes("left") && e.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify($s(e)) !== JSON.stringify(e))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const Ws = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]].map(([e]) => e);
    function wr(e) {
        if (!e || Object.keys(e).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(e.type) || ![...Ws, "UNKNOWN"].includes(e.role) || !["LEFT", "RIGHT", "NONE"].includes(e.side) || typeof e.parameter != "string" || !Number.isSafeInteger(e.switch_id) || e.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function Xs(e, r) {
        if (!e || Object.keys(e).filter(o => o !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof e.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const s = new Set(r.map(o => o.id));
        for (const o of [e.layerIds, e.referenceLayerIds, e.refreshLayerIds])
            if (!Array.isArray(o) || new Set(o).size !== o.length || o.some(n => !s.has(n)))
                throw new RangeError("Invalid generation layer IDs");
        if (!e.pendingClassifications || typeof e.pendingClassifications != "object" || Array.isArray(e.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [o, n] of Object.entries(e.pendingClassifications)) {
            if (!e.generated || !e.layerIds.includes(o) || e.referenceLayerIds.includes(o))
                throw new RangeError("Pending classification requires generated layer");
            wr(n);
        }
        if (e.refreshLayerIds.some(o => !e.generated || !e.layerIds.includes(o) || e.referenceLayerIds.includes(o)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    function qs(e) {
        const r = Float32Array.from(e);
        for (let s = 0; s < r.length; s++)
            if (!Number.isFinite(r[s]) || s > 0 && r[s] <= r[s - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return r;
    }
    const Zs = 1e6;
    function Qe(e) {
        const r = new Set;
        let s = 1;
        return { axes: e.map(n => {
                if (!n.parameterId || r.has(n.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                r.add(n.parameterId);
                const i = qs(n.keys);
                if (!i.length)
                    throw new RangeError("Grid axis must have keys");
                if (s *= i.length, !Number.isSafeInteger(s) || s > Zs)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: n.parameterId, keys: i };
            }), cellCount: s };
    }
    function Ys(e) {
        if (!e || e.schemaVersion !== 1 || !Array.isArray(e.meshes) || e.meshes.length > 256 || Object.keys(e).some(n => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(n)))
            throw new RangeError("Invalid generated rig");
        const r = e.meshes.map(n => {
            if (!n || Object.keys(n).some(i => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(i)) || !Array.isArray(n.grid) || n.grid.length > 4 || n.grid.some(i => !i || Object.keys(i).sort().join() !== "keys,parameterId" || typeof i.parameterId != "string" || !Array.isArray(i.keys) || i.keys.length > 256 || i.keys.some(a => typeof a != "number" || !Number.isFinite(a))) || !Array.isArray(n.indices) || n.indices.length > 393216 || n.indices.some(i => !Number.isInteger(i) || i < 0 || i > 65535) || !Array.isArray(n.forms) || n.forms.length > 256 || n.forms.some(i => !Array.isArray(i) || i.length > 131072 || i.some(a => typeof a != "number" || !Number.isFinite(a))) || n.uvs !== void 0 && (!Array.isArray(n.uvs) || n.uvs.some(i => typeof i != "number" || !Number.isFinite(i))))
                throw new RangeError("Invalid generated mesh");
            return { ...n, grid: Qe(n.grid), forms: n.forms.map(i => new Float32Array(i)), indices: new Uint16Array(n.indices), uvs: n.uvs ? new Float32Array(n.uvs) : void 0 };
        }), s = { schemaVersion: 1, parameters: structuredClone(e.parameters), rotations: structuredClone(e.rotations), meshes: r, ...e.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(e.nativeCascade) } } : {} }, o = [...new Set(s.meshes.flatMap(n => n.textureId === void 0 ? [] : [n.textureId]))];
        return qe({ ...s, textures: o.map(n => ({ id: n, width: 1, height: 1, rgba: new Uint8Array(4) })) }), s;
    }
    function Ks(e) {
        if (e !== void 0) {
            if (!e || Object.keys(e).some(r => !["baseline", "generation", "version", "issues"].includes(r)) || e.version !== 1 || !Number.isSafeInteger(e.generation) || e.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (e.issues !== void 0 && (!Array.isArray(e.issues) || e.issues.length > 4096 || e.issues.some(r => !r || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(r.kind) || typeof r.target != "string" || r.field !== void 0 && typeof r.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            Ys(e.baseline);
        }
    }
    function ot(e, r) { return e.authoring?.objectChannelOverrides?.find(s => s.target.kind === r.kind && s.target.id === r.id)?.channels; }
    function Js(e) {
        const r = e.authoring?.objectChannelOverrides;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 768)
            throw new RangeError("Override budget");
        const s = (n, i) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(a => !i.includes(a)))
                throw new RangeError("Invalid override fields");
        }, o = new Set;
        for (const n of r) {
            s(n, ["target", "channels"]), s(n.target, ["kind", "id"]);
            const { kind: i, id: a } = n.target, l = i === "mesh" ? e.meshes : i === "part" ? e.authoring?.parts : i === "glue" ? e.authoring?.glues : void 0;
            if (typeof a != "string" || !l?.some(c => c.id === a))
                throw new RangeError("Missing override target");
            const h = `${i}:${a}`;
            if (o.has(h))
                throw new RangeError("Duplicate override target");
            o.add(h), s(n.channels, i === "glue" ? ["intensity"] : i === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [c, u] of Object.entries(n.channels))
                if (c === "positions") {
                    const d = e.meshes.find(f => f.id === a)?.forms[0]?.length ?? 0;
                    if (i !== "mesh" || !Array.isArray(u) || u.length !== d || d < 6 || d > 131072 || d % 2 || Array.from(u).some(f => typeof f != "number" || !Number.isFinite(Math.fround(f))))
                        throw new RangeError("Invalid override positions");
                }
                else if (c === "visible" || c === "culling" || c === "invertMask") {
                    if (typeof u != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (c === "multiply" || c === "screen") {
                    if (!Array.isArray(u) || u.length !== 3 || u.some(d => !Number.isFinite(d) || d < 0 || d > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof u != "number" || !Number.isFinite(u) || c !== "drawOrder" && (u < 0 || u > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function Qs(e) {
        const r = e.authoring?.objectBlendShapes;
        if (r === void 0)
            return;
        const s = () => { throw new RangeError("Invalid object blend shape"); }, o = (c, u, d = []) => { (!c || typeof c != "object" || Array.isArray(c) || u.some(f => !(f in c)) || Object.keys(c).some(f => ![...u, ...d].includes(f))) && s(); }, n = c => typeof c == "number" && Number.isFinite(c), i = c => n(c) && c >= 0 && c <= 1, a = c => e.parameters.find(u => u.id === c) ?? s();
        (!Array.isArray(r) || r.length > 1024) && s();
        const l = new Set;
        let h = 0;
        for (const c of r) {
            o(c, ["id", "target", "binding"]), (typeof c.id != "string" || !c.id.length || c.id.length > 256 || l.has(c.id)) && s(), l.add(c.id), o(c.target, ["kind", "id"]);
            const { kind: u, id: d } = c.target;
            typeof d != "string" && s();
            const f = e.meshes.find(k => k.id === d);
            (u === "mesh" ? f : u === "part" ? e.authoring?.parts?.find(k => k.id === d) : u === "glue" && e.authoring?.glues?.find(k => k.id === d)) || s();
            const m = c.binding;
            o(m, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const _ = a(m.parameterId);
            (!Array.isArray(m.keys) || m.keys.length < 2 || m.keys.length > 64 || m.keys.some((k, A) => !n(k) || k < _.min || k > _.max || A > 0 && k <= m.keys[A - 1]) || !Number.isInteger(m.neutralIndex) || m.neutralIndex < 0 || m.neutralIndex >= m.keys.length || !Array.isArray(m.forms) || m.forms.length !== m.keys.length || m.forms[m.neutralIndex] !== null) && s();
            for (const k of m.forms)
                if (k !== null) {
                    o(k, [], u === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : u === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(k).length || s();
                    for (const A of ["opacity", "intensity"])
                        k[A] !== void 0 && !i(k[A]) && s();
                    k.drawOrder !== void 0 && (!n(k.drawOrder) || Math.abs(k.drawOrder) > 1e6) && s();
                    for (const A of ["multiply", "screen"])
                        k[A] !== void 0 && (!Array.isArray(k[A]) || k[A].length !== 3 || !k[A].every(i)) && s();
                    k.positions !== void 0 && (!Array.isArray(k.positions) || k.positions.length !== f.forms[0].length || !k.positions.every(n)) && s(), h += (k.positions?.length ?? 0) + 9, h > 1e6 && s();
                }
            if (m.limits !== void 0) {
                (!Array.isArray(m.limits) || m.limits.length > 64) && s();
                const k = new Set;
                for (const A of m.limits) {
                    o(A, ["parameterId", "points"]);
                    const B = a(A.parameterId);
                    k.has(A.parameterId) && s(), k.add(A.parameterId), (!Array.isArray(A.points) || !A.points.length || A.points.length > 64) && s(), A.points.forEach((N, x) => { o(N, ["value", "weight"]), (!n(N.value) || N.value < B.min || N.value > B.max || !i(N.weight) || x > 0 && N.value <= A.points[x - 1].value) && s(); });
                }
            }
        }
    }
    function br(e) {
        const r = e.authoring?.nativeCascade;
        if (!r)
            return;
        const s = (c, u, d = []) => {
            if (!c || typeof c != "object" || Array.isArray(c) || u.some(f => !(f in c)) || Object.keys(c).some(f => ![...u, ...d].includes(f)))
                throw new RangeError(`Invalid native cascade fields: expected ${u.join(",")}; got ${Object.keys(c ?? {}).join(",")}`);
        };
        if (s(r, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), r.coordinateSpace !== "cubism-y-down" || !Array.isArray(r.deformers) || r.deformers.length > 256 || !Array.isArray(r.bindings) || r.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const o = new Set;
        let n = 0;
        for (const c of r.deformers) {
            if (s(c, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof c.id != "string" || !c.id || c.id.length > 128 || o.has(c.id) || !["warp", "rotation"].includes(c.type))
                throw new RangeError("Native cascade node");
            if (c.partId != null && !e.authoring?.parts?.some(m => m.id === c.partId))
                throw new RangeError("Unknown native deformer Part");
            for (const m of ["enabled", "visible"])
                if (c[m] !== void 0 && typeof c[m] != "boolean")
                    throw new RangeError("Invalid native deformer flag");
            if (o.add(c.id), c.parentId !== null && typeof c.parentId != "string")
                throw new RangeError("Native parent ID");
            if (c.baseAngle !== void 0 && !Number.isFinite(c.baseAngle))
                throw new RangeError("Native base angle");
            if (c.type === "warp" && (!Number.isInteger(c.rows) || !Number.isInteger(c.columns) || c.rows < 1 || c.columns < 1 || c.rows > 64 || c.columns > 64 || typeof c.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in c) {
                const m = c.geometryOverrides;
                s(m, [], c.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const _ = A => typeof A == "number" && Number.isFinite(A) && Number.isFinite(Math.fround(A)), k = (A, B) => {
                    if (!Array.isArray(A) || A.length !== B || Object.keys(A).length !== B)
                        return !1;
                    for (let N = 0; N < B; N++)
                        if (!Object.prototype.hasOwnProperty.call(A, N) || !_(A[N]))
                            return !1;
                    return !0;
                };
                if (!m || "origin" in m && !k(m.origin, 2) || "angleDegrees" in m && !_(m.angleDegrees) || "scale" in m && (!_(m.scale) || m.scale < 0) || "controlPoints" in m && !k(m.controlPoints, 2 * (c.rows + 1) * (c.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (c.channelOverrides) {
                s(c.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const m = c.channelOverrides;
                if (m.opacity !== void 0 && (!Number.isFinite(m.opacity) || m.opacity < 0 || m.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const _ of ["multiplyColor", "screenColor"])
                    if (m[_] !== void 0 && (!Array.isArray(m[_]) || m[_].length !== 4 || m[_].some(k => !Number.isFinite(k) || k < 0 || k > 1)))
                        throw new RangeError("Native override color");
                for (const _ of ["reflectX", "reflectY"])
                    if (m[_] !== void 0 && (c.type !== "rotation" || typeof m[_] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (c.channelGrids !== void 0) {
                s(c.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [m, _] of Object.entries(c.channelGrids)) {
                    if (s(_, ["axes", "cells"]), !Array.isArray(_.axes) || _.axes.length > 8 || !Array.isArray(_.cells))
                        throw new RangeError("Native channel grid");
                    let k = 1;
                    const A = new Set;
                    for (const x of _.axes) {
                        s(x, ["parameterId", "keys"]);
                        const E = e.parameters.find(M => M.id === x.parameterId);
                        if (!E || A.has(x.parameterId) || !Array.isArray(x.keys) || !x.keys.length || x.keys.some((M, S) => typeof M != "number" || !Number.isFinite(Math.fround(M)) || M < E.min || M > E.max || Math.fround(M) < E.min || Math.fround(M) > E.max || S > 0 && Math.fround(M) <= Math.fround(x.keys[S - 1])))
                            throw new RangeError("Native channel axis");
                        if (A.add(x.parameterId), k *= x.keys.length, !Number.isSafeInteger(k) || k > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (n += k, n > 262144 || _.cells.length > k)
                        throw new RangeError("Native channel global budget");
                    const B = new Set, N = x => typeof x == "number" && Number.isFinite(x) && x >= 0 && x <= 1;
                    for (const x of _.cells) {
                        if (s(x, ["coordinate", "form"]), !Array.isArray(x.coordinate) || x.coordinate.length !== _.axes.length || x.coordinate.some((E, M) => !Number.isInteger(E) || E < 0 || E >= _.axes[M].keys.length) || B.has(x.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (B.add(x.coordinate.join(",")), m === "reflectX" || m === "reflectY") {
                            if (s(x.form, ["kind", "flag"]), x.form.kind !== "Flag" || typeof x.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (m === "opacity") {
                            if (s(x.form, ["kind", "value"]), x.form.kind !== "Scalar" || !N(x.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (s(x.form, ["kind", "color"]), x.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (s(x.form.color, ["red", "green", "blue"]), !Object.values(x.form.color).every(N))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (s(c.grid, ["axes", "cells"]), !Array.isArray(c.grid.axes) || !Array.isArray(c.grid.cells) || c.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let u = 1;
            const d = new Set;
            for (const m of c.grid.axes) {
                s(m, ["parameterId", "keys"]);
                const _ = e.parameters.find(k => k.id === m.parameterId);
                if (!_ || d.has(m.parameterId) || !Array.isArray(m.keys) || !m.keys.length || m.keys.some((k, A) => !Number.isFinite(k) || k < _.min || k > _.max || A > 0 && k <= m.keys[A - 1]))
                    throw new RangeError("Native axis");
                d.add(m.parameterId), u *= m.keys.length;
            }
            if (!Number.isSafeInteger(u) || u > 65536 || u !== c.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const f = new Set;
            for (const m of c.grid.cells) {
                if (s(m, ["coordinate", "form"]), !Array.isArray(m.coordinate) || m.coordinate.length !== c.grid.axes.length || m.coordinate.some((k, A) => !Number.isInteger(k) || k < 0 || k >= c.grid.axes[A].keys.length) || f.has(m.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                f.add(m.coordinate.join(",")), s(m.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const _ = m.form;
                for (const k of ["angleDegrees", "scale", "opacity"])
                    if (_[k] !== void 0 && (!Number.isFinite(_[k]) || k === "opacity" && (_[k] < 0 || _[k] > 1)))
                        throw new RangeError("Native scalar");
                for (const k of ["reflectX", "reflectY"])
                    if (_[k] !== void 0 && typeof _[k] != "boolean")
                        throw new RangeError("Native flag");
                for (const [k, A] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", c.type === "warp" ? 2 * (c.rows + 1) * (c.columns + 1) : 0]]) {
                    const B = _[k];
                    if (B !== void 0 && (!Array.isArray(B) || B.length !== A || B.some(N => !Number.isFinite(N))))
                        throw new RangeError("Native vector");
                    if ((k === "multiplyColor" || k === "screenColor") && B?.some(N => N < 0 || N > 1))
                        throw new RangeError("Native color range");
                    n += B?.length ?? 0;
                }
                if (c.type === "warp" && !_.controlPoints)
                    throw new RangeError("Missing native control points");
                if (n > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const c of r.deformers) {
            if (c.blendShapes === void 0)
                continue;
            if (!Array.isArray(c.blendShapes) || c.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const u = new Set;
            for (const d of c.blendShapes) {
                if (s(d, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !e.parameters.find(m => m.id === d.parameterId) || typeof d.id != "string" || !d.id || u.has(d.id) || !Array.isArray(d.keys) || !Array.isArray(d.forms) || d.keys.length > 64 || d.keys.length !== d.forms.length || !Number.isInteger(d.neutralIndex) || d.neutralIndex < 0 || d.neutralIndex >= d.keys.length || d.keys[d.neutralIndex] !== 0 || d.keys.some((m, _) => !Number.isFinite(m) || _ > 0 && m <= d.keys[_ - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (u.add(d.id), d.forms[d.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const m of d.forms) {
                    if (m === null)
                        continue;
                    const _ = { ...c, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: m }] } };
                    delete _.blendShapes, br({ ...e, authoring: { ...e.authoring, nativeCascade: { ...r, deformers: [{ ..._, parentId: null }], bindings: [] } } });
                }
                if (d.limits !== void 0) {
                    if (!Array.isArray(d.limits) || d.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const m of d.limits) {
                        if (s(m, ["parameterId", "points"]), !e.parameters.some(_ => _.id === m.parameterId) || !Array.isArray(m.points) || !m.points.length || m.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let _ = 0; _ < m.points.length; _++) {
                            const k = m.points[_];
                            if (s(k, ["value", "weight"]), !Number.isFinite(k.value) || !Number.isFinite(k.weight) || k.weight < 0 || k.weight > 1 || _ > 0 && k.value <= m.points[_ - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const i = new Set, a = new Set, l = c => {
            if (a.has(c))
                return;
            const u = r.deformers.find(d => d.id === c);
            if (!u)
                throw new RangeError("Missing native parent");
            if (i.has(c))
                throw new RangeError("Native cascade cycle");
            i.add(c), u.parentId !== null && l(u.parentId), i.delete(c), a.add(c);
        };
        for (const c of r.deformers)
            l(c.id);
        const h = new Set;
        for (const c of r.bindings) {
            s(c, ["meshId", "parentId"]);
            const u = e.meshes.find(d => d.id === c.meshId);
            if (!u || h.has(c.meshId) || c.parentId !== null && !o.has(c.parentId))
                throw new RangeError("Native binding");
            if (h.add(c.meshId), u.parentId !== null || e.authoring?.skins?.some(d => d.meshId === u.id) || e.authoring?.bones.some(d => d.drawableIds.includes(u.id)) || e.authoring?.warps?.some(d => d.meshIds.includes(u.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function vr(e) {
        const r = e.authoring;
        if (!r)
            return;
        const s = new Set, o = c => {
            if (typeof c != "string" || !c || c.length > 64 || s.has(c))
                throw new RangeError("Invalid deformation id");
            s.add(c);
        }, n = (c, u) => {
            if (Object.keys(c).sort().join("|") !== u.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, i = r.warps ?? [], a = r.glues ?? [], l = r.swings ?? [], h = r.modelPresets ?? [];
        if (![i, a, l, h].every(c => Array.isArray(c) && c.length <= 128))
            throw new RangeError("Deformation budget");
        for (const c of i) {
            if (o(c.id), n(c, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(c.cols) || !Number.isInteger(c.rows) || c.cols < 1 || c.rows < 1 || c.cols > 32 || c.rows > 32 || typeof c.bilinear != "boolean" || !Array.isArray(c.bounds) || c.bounds.length !== 4 || c.bounds.some(d => !Number.isFinite(d)) || c.bounds[2] <= 0 || c.bounds[3] <= 0 || !Array.isArray(c.meshIds) || !c.meshIds.length || new Set(c.meshIds).size !== c.meshIds.length || c.meshIds.some(d => !e.meshes.some(f => f.id === d)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(c.axes) || c.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (c.axes.some(d => !d || !Array.isArray(d.keys) || Object.keys(d).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const u = Qe(c.axes);
            if (u.cellCount > 256 || c.axes.some(d => !e.parameters.some(f => f.id === d.parameterId && d.keys.every(m => m >= f.min && m <= f.max))) || !Array.isArray(c.forms) || c.forms.length !== u.cellCount || c.forms.some(d => !Array.isArray(d) || d.length !== (c.cols + 1) * (c.rows + 1) * 2 || d.some(f => !Number.isFinite(f))))
                throw new RangeError("Invalid warp forms");
        }
        for (const c of i) {
            if (c.parentId !== null && typeof c.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const u = new Set([c.id]);
            let d = c.parentId;
            for (; d !== null;) {
                const f = i.find(m => m.id === d);
                if (!f || u.has(d) || c.meshIds.some(m => !f.meshIds.includes(m)))
                    throw new RangeError("Invalid warp hierarchy");
                if (u.size >= 32)
                    throw new RangeError("Warp nesting budget");
                u.add(d), d = f.parentId;
            }
        }
        for (const c of e.meshes) {
            const u = i.filter(d => d.meshIds.includes(c.id));
            if (u.filter(d => !u.some(f => f.parentId === d.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const c of a) {
            o(c.id), n(c, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const u = e.meshes.find(m => m.id === c.meshA), d = e.meshes.find(m => m.id === c.meshB);
            if (!u || !d || u === d || !Number.isFinite(c.intensity) || c.intensity < 0 || c.intensity > 1 || !Array.isArray(c.pairs) || !c.pairs.length || c.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const f = new Set;
            for (const m of c.pairs) {
                if (n(m, ["a", "b", "weightA", "weightB"]), !Number.isInteger(m.a) || !Number.isInteger(m.b) || m.a < 0 || m.b < 0 || m.a >= u.forms[0].length / 2 || m.b >= d.forms[0].length / 2 || ![m.weightA, m.weightB].every(_ => Number.isFinite(_) && _ >= 0 && _ <= 1) || f.has(`${m.a}:${m.b}`))
                    throw new RangeError("Invalid glue pair");
                f.add(`${m.a}:${m.b}`);
            }
        }
        for (const c of l) {
            if (o(c.id), c.authorGroup !== void 0 && (typeof c.authorGroup != "string" || !c.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (n(c, ["id", "warpId", "parameterId", "amplitude", "axis", ...c.swingNative ? ["swingNative"] : [], ...c.swingAuthor ? ["swingAuthor"] : [], ...c.authorGroup !== void 0 ? ["authorGroup"] : []]), !i.some(u => u.id === c.warpId) || !e.parameters.some(u => u.id === c.parameterId && u.min < u.max) || !Number.isFinite(c.amplitude) || Math.abs(c.amplitude) > 10 || !["x", "y"].includes(c.axis))
                throw new RangeError("Invalid swing");
        }
        for (const c of l) {
            if (c.swingAuthor !== void 0) {
                const f = c.swingAuthor;
                if (!f || typeof f != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(f.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: m, ..._ } = c;
                if (vr({ ...e, authoring: { ...r, swings: [{ ..._, swingNative: { ...c.swingNative, shape: { ...f, fulcrum: f.fulcrum === "AUTO" ? "TOP" : f.fulcrum } } }] } }), !c.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!c.swingNative)
                continue;
            const u = c.swingNative;
            n(u, ["shape", "parameterIds", "scale"]);
            const d = u.shape;
            if (n(d, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), n(d.placement, ["tilt", "x", "y"]), d.version !== 1 || !["LATERAL", "VERTICAL"].includes(d.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(d.fulcrum) || typeof d.flip != "boolean" || !Number.isInteger(d.segments) || d.segments < 1 || d.segments > 3 || ![d.magnitude, d.lift, d.softness, d.zoom, d.parallel].every(f => Number.isFinite(f) && f >= 0 && f <= 1) || !Object.values(d.placement).every(f => Number.isFinite(f)) || Math.abs(d.placement.tilt) > 75 || Math.abs(d.placement.x) > 1 || Math.abs(d.placement.y) > 1 || !Array.isArray(u.parameterIds) || u.parameterIds.length !== d.segments || !u.parameterIds.every(f => e.parameters.some(m => m.id === f && m.min < m.max)) || !Array.isArray(u.scale) || u.scale.length !== 2 || !u.scale.every(f => Number.isFinite(f) && f > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const c of h) {
            if (o(c.id), n(c, ["id", "name", "parameters"]), typeof c.name != "string" || !c.name || c.name.length > 120 || !c.parameters || typeof c.parameters != "object" || Array.isArray(c.parameters) || Object.keys(c.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [u, d] of Object.entries(c.parameters)) {
                const f = e.parameters.find(m => m.id === u);
                if (!f || !Number.isFinite(d) || d < f.min || d > f.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function eo(e) {
        const r = e.authoring?.parameterSprings;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 32)
            throw new RangeError("Spring budget");
        const s = new Set, o = new Set;
        for (const n of r) {
            if (!n || typeof n != "object" || Object.keys(n).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof n.id != "string" || !n.id || n.id.length > 64 || s.has(n.id) || o.has(n.output) || !e.parameters.some(i => i.id === n.input) || !e.parameters.some(i => i.id === n.output) || n.input === n.output || !Number.isFinite(n.stiffness) || n.stiffness < .01 || n.stiffness > 400 || !Number.isFinite(n.damping) || n.damping < 0 || n.damping > 40 || !Number.isFinite(n.gain) || Math.abs(n.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            s.add(n.id), o.add(n.output);
        }
        if (r.some(n => o.has(n.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const to = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function no(e) {
        const r = e.authoring?.vertexGroups;
        if (r === void 0)
            return;
        if (!Array.isArray(r) || r.length > 1024)
            throw new RangeError("Vertex group budget");
        const s = new Set;
        let o = 0;
        for (const n of r) {
            if (!n || Object.keys(n).some(l => !["meshId", "name", "kind", "weights"].includes(l)) || typeof n.name != "string" || !n.name.trim() || n.name.length > 256 || !to.includes(n.kind))
                throw new RangeError("Invalid vertex group");
            const i = e.meshes.find(l => l.id === n.meshId), a = JSON.stringify([n.meshId, n.name]);
            if (!i || s.has(a) || !Array.isArray(n.weights) || n.weights.length !== i.forms[0].length / 2 || n.weights.some(l => typeof l != "number" || !Number.isFinite(l) || l < 0 || l > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (s.add(a), o += n.weights.length, o > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function oi(e, r) {
        const s = (n, i) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(a => !i.includes(a)))
                throw new RangeError("Invalid expression fields");
        };
        if (s(e, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof e.id != "string" || !e.id.length || e.id.length > 256 || typeof e.name != "string" || !e.name.length || e.name.length > 256 || ![e.fadeIn, e.fadeOut].every(n => Number.isFinite(n) && n >= 0) || !Array.isArray(e.parameters) || e.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const o = new Set;
        for (const n of e.parameters) {
            if (s(n, ["parameterId", "value", "blend"]), o.has(n.parameterId) || !r.parameters.some(i => i.id === n.parameterId) || !Number.isFinite(n.value) || !["Add", "Multiply", "Overwrite"].includes(n.blend))
                throw new RangeError("Invalid expression parameter");
            o.add(n.parameterId);
        }
    }
    function io(e) {
        const r = e.authoring?.expressions ?? [];
        if (!Array.isArray(r) || r.length > 128)
            throw new RangeError("Expression budget");
        const s = new Set;
        for (const o of r) {
            if (oi(o, e), s.has(o.id))
                throw new RangeError("Duplicate expression");
            s.add(o.id);
        }
    }
    function ro(e) {
        const r = e.authoring?.motions ?? [];
        if (!Array.isArray(r) || r.length > 128)
            throw new RangeError("Motion budget");
        const s = new Set;
        let o = 0;
        const n = (i, a) => {
            if (!i || typeof i != "object" || Array.isArray(i) || Object.keys(i).sort().join("|") !== a.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const i of r) {
            if (n(i, ["id", "name", "duration", "loop", "curves", ...i.fps !== void 0 ? ["fps"] : [], ...i.events !== void 0 ? ["events"] : [], ...i.fadeIn !== void 0 ? ["fadeIn"] : [], ...i.fadeOut !== void 0 ? ["fadeOut"] : []]), i.fps !== void 0 && (!Number.isFinite(i.fps) || i.fps < 1 || i.fps > 120))
                throw new RangeError("Invalid motion FPS");
            for (const l of [i.fadeIn, i.fadeOut])
                if (l !== void 0 && (!Number.isFinite(l) || l < 0 || l > 3600))
                    throw new RangeError("Invalid fade");
            if (i.events !== void 0) {
                if (!Array.isArray(i.events) || i.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let l = -1, h = 0;
                for (const c of i.events) {
                    if (n(c, ["time", "value"]), !Number.isFinite(c.time) || c.time < 0 || c.time > i.duration || c.time < l || typeof c.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (l = c.time, h += new TextEncoder().encode(c.value).length, h > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof i.id != "string" || !i.id || i.id.length > 240 || s.has(i.id) || typeof i.name != "string" || !i.name || !Number.isFinite(i.duration) || i.duration <= 0 || i.duration > 3600 || typeof i.loop != "boolean" || !Array.isArray(i.curves) || i.curves.length > 256)
                throw new RangeError("Invalid motion");
            s.add(i.id);
            const a = new Set;
            for (const l of i.curves) {
                n(l, ["parameterId", "keys", ...l.fadeIn !== void 0 ? ["fadeIn"] : [], ...l.fadeOut !== void 0 ? ["fadeOut"] : []]);
                for (const u of [l.fadeIn, l.fadeOut])
                    if (u !== void 0 && (!Number.isFinite(u) || u < -1 || u > 3600))
                        throw new RangeError("Invalid curve fade");
                const h = e.parameters.find(u => u.id === l.parameterId);
                if (!h || a.has(l.parameterId) || !Array.isArray(l.keys) || !l.keys.length || l.keys.length > 4096)
                    throw new RangeError("Invalid motion curve");
                a.add(l.parameterId);
                let c = -1;
                for (const u of l.keys) {
                    if (n(u, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++o > 65536 || !Number.isFinite(u.time) || u.time < 0 || u.time > i.duration || u.time <= c || !Number.isFinite(u.value) || u.value < h.min || u.value > h.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(u.interpolation))
                        throw new RangeError("Invalid motion key");
                    c = u.time;
                    for (const d of [u.outHandle, u.inHandle])
                        if (!Array.isArray(d) || d.length !== 2 || !d.every(Number.isFinite) || d[0] < 0 || d[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function so(e) {
        const r = e.authoring?.masks ?? [];
        if (!Array.isArray(r) || r.length > 256)
            throw new RangeError("Mask budget");
        const s = new Set;
        for (const a of r) {
            if (!a || Object.keys(a).sort().join("|") !== "culling|invert|maskedBy|meshId" || s.has(a.meshId) || !e.meshes.some(l => l.id === a.meshId) || !Array.isArray(a.maskedBy) || a.maskedBy.length > 64 || new Set(a.maskedBy).size !== a.maskedBy.length || typeof a.invert != "boolean" || typeof a.culling != "boolean")
                throw new RangeError("Invalid mask");
            s.add(a.meshId);
            for (const l of a.maskedBy)
                if (l === a.meshId || !e.meshes.some(h => h.id === l))
                    throw new RangeError("Invalid mask reference");
        }
        const o = new Map(r.map(a => [a.meshId, a])), n = new Map;
        function i(a, l) {
            if (l.has(a))
                throw new RangeError("Cyclic masks");
            const h = n.get(a);
            if (h !== void 0)
                return h;
            l.add(a);
            let c = 0;
            for (const u of o.get(a)?.maskedBy ?? [])
                c = Math.max(c, 1 + i(u, l));
            if (l.delete(a), c > 8)
                throw new RangeError("Mask nesting budget");
            return n.set(a, c), c;
        }
        for (const a of r)
            i(a.meshId, new Set);
    }
    function Ir(e, r) { const s = e.authoring?.masks?.find(n => n.meshId === r), o = ot(e, { kind: "mesh", id: r }); return { meshId: r, maskedBy: s?.maskedBy ?? [], invert: o?.invertMask ?? s?.invert ?? !1, culling: o?.culling ?? s?.culling ?? !1 }; }
    const oo = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], ao = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function lo(e) {
        const r = e.authoring;
        if (!r)
            return;
        const s = r.parts ?? [], o = r.appearances ?? [];
        if (!Array.isArray(s) || !Array.isArray(o) || s.length > 256 || o.length > 256)
            throw new RangeError("Appearance budget");
        const n = (f, m) => {
            if (!f || typeof f != "object" || Array.isArray(f) || Object.keys(f).sort().join("|") !== m.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, i = f => typeof f == "number" && Number.isFinite(f) && f >= 0 && f <= 1, a = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...r.bones, ...r.layers, ...r.chains ?? [], ...r.poses ?? []].map(f => f.id));
        for (const f of s) {
            if (f.composite && (!f.offscreen || Object.keys(f.composite).some(m => !["alpha", "color", "maskedBy", "invertMask"].includes(m)) || !oo.includes(f.composite.color) || !ao.includes(f.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (f.composite?.maskedBy && (!Array.isArray(f.composite.maskedBy) || f.composite.maskedBy.length > 64 || new Set(f.composite.maskedBy).size !== f.composite.maskedBy.length || f.composite.maskedBy.some(m => !e.meshes.some(_ => _.id === m))))
                throw new RangeError("Invalid Part mask sources");
            if (f.composite?.invertMask !== void 0 && typeof f.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (f.offscreen !== void 0 && typeof f.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (n(f, f.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...f.composite ? ["composite"] : [], ...f.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...f.groupMode !== void 0 ? ["groupMode"] : [], ...f.enabled !== void 0 ? ["enabled"] : [], ...f.composite ? ["composite"] : [], ...f.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof f.id != "string" || !f.id || f.id.length > 240 || a.has(f.id) || typeof f.name != "string" || typeof f.visible != "boolean" || !i(f.opacity) || f.drawOrder !== void 0 && (typeof f.drawOrder != "number" || !Number.isFinite(f.drawOrder)))
                throw new RangeError("Invalid part");
            a.add(f.id);
        }
        for (const f of s) {
            const m = new Set([f.id]);
            let _ = f.parentId;
            for (; _ !== null;) {
                const k = s.find(A => A.id === _);
                if (!k || m.has(_))
                    throw new RangeError("Part cycle or missing parent");
                m.add(_), _ = k.parentId;
            }
        }
        const l = r.partForms ?? [];
        if (!Array.isArray(l) || l.length > 256)
            throw new RangeError("Part animation budget");
        const h = new Set;
        for (const f of l) {
            if (n(f, ["partId", "axes", "forms"]), !s.some(m => m.id === f.partId) || h.has(f.partId) || !Array.isArray(f.axes) || f.axes.length > 4 || !Array.isArray(f.forms) || f.forms.length > 256)
                throw new RangeError("Invalid part animation");
            h.add(f.partId);
            for (const m of f.axes) {
                n(m, ["parameterId", "keys"]);
                const _ = e.parameters.find(k => k.id === m.parameterId);
                if (!_ || !Array.isArray(m.keys) || !m.keys.length || m.keys.length > 32 || m.keys.some(k => typeof k != "number" || !Number.isFinite(k) || k < _.min || k > _.max))
                    throw new RangeError("Invalid part axis");
            }
            if (Qe(f.axes).cellCount !== f.forms.length)
                throw new RangeError("Part form coverage");
            for (const m of f.forms) {
                n(m, ["opacity", ...m.multiply !== void 0 ? ["multiply"] : [], ...m.screen !== void 0 ? ["screen"] : []]);
                for (const _ of [m.multiply, m.screen])
                    if (_ !== void 0 && (!Array.isArray(_) || _.length !== 3 || !_.every(i)))
                        throw new RangeError("Invalid part RGB");
                if (!i(m.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const c = new Set, u = r.appearanceForms ?? [];
        if (!Array.isArray(u) || u.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const f of u) {
            if (n(f, ["meshId", "axes", "forms"]), !e.meshes.some(m => m.id === f.meshId) || c.has(f.meshId) || !Array.isArray(f.axes) || f.axes.length > 4 || !Array.isArray(f.forms) || f.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            c.add(f.meshId);
            for (const m of f.axes) {
                n(m, ["parameterId", "keys"]);
                const _ = e.parameters.find(k => k.id === m.parameterId);
                if (!_ || !Array.isArray(m.keys) || !m.keys.length || m.keys.length > 32 || m.keys.some(k => typeof k != "number" || !Number.isFinite(k) || k < _.min || k > _.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (Qe(f.axes).cellCount !== f.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const m of f.forms) {
                if (n(m, ["opacity", "drawOrder", "multiply", "screen"]), !i(m.opacity) || !Number.isFinite(m.drawOrder) || Math.abs(m.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const _ of [m.multiply, m.screen])
                    if (!Array.isArray(_) || _.length !== 3 || !_.every(i))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const d = new Set;
        for (const f of o) {
            if (n(f, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !e.meshes.some(m => m.id === f.meshId) || d.has(f.meshId) || f.partId !== null && !s.some(m => m.id === f.partId) || typeof f.visible != "boolean" || !i(f.opacity) || typeof f.drawOrder != "number" || !Number.isFinite(f.drawOrder) || Math.abs(f.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(f.blend))
                throw new RangeError("Invalid mesh appearance");
            d.add(f.meshId);
            for (const m of [f.multiply, f.screen])
                if (!Array.isArray(m) || m.length !== 3 || !m.every(i))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function co(e, r, s) {
        const o = e.authoring?.appearances?.find(a => a.meshId === r), n = o ? { ...o } : { meshId: r, partId: null, visible: !0, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" };
        let i = n.partId;
        for (; i !== null && i !== s;) {
            const a = e.authoring.parts.find(l => l.id === i);
            n.visible &&= a.visible, n.opacity *= a.opacity, i = a.parentId;
        }
        return n;
    }
    function fo(e) {
        const r = e.authoring;
        if (!r)
            return;
        const s = r.chains ?? [], o = r.skins ?? [], n = r.poses ?? [];
        if (!Array.isArray(s) || !Array.isArray(o) || !Array.isArray(n) || s.length > 256 || o.length > 256 || n.length > 128)
            throw new RangeError("Skeleton collection budget");
        const i = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...r.bones, ...r.layers].map(c => c.id)), a = c => {
            if (typeof c != "string" || !c || c.length > 240 || i.has(c))
                throw new RangeError("Skeleton duplicate ID");
            i.add(c);
        }, l = (c, u) => {
            if (!c || typeof c != "object" || Array.isArray(c) || Object.keys(c).sort().join("|") !== u.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const c of s) {
            if (l(c, ["id", "name", "boneIds", "bend"]), a(c.id), typeof c.name != "string" || !Array.isArray(c.boneIds) || c.boneIds.length < 2 || c.boneIds.length > 32 || ![1, -1].includes(c.bend) || new Set(c.boneIds).size !== c.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let u = 0; u < c.boneIds.length; u++) {
                const d = r.bones.find(f => f.id === c.boneIds[u]);
                if (!d)
                    throw new RangeError("Missing chain bone");
                if (u) {
                    const f = r.bones.find(m => m.id === c.boneIds[u - 1]);
                    if (d.parentId !== f.id || Math.hypot(d.head[0] - f.tail[0], d.head[1] - f.tail[1]) > 1e-5)
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(c.boneIds.map(u => r.bones.find(d => d.id === u).parameterId)).size !== c.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const h = new Set;
        for (const c of o) {
            if (l(c, c.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), c.mode !== void 0 && !["linear", "joint-angle"].includes(c.mode))
                throw new RangeError("Unknown skin mode");
            const u = e.meshes.find(d => d.id === c.meshId);
            if (!u || h.has(c.meshId) || !Array.isArray(c.vertices) || c.vertices.length !== u.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (h.add(c.meshId), r.bones.some(d => d.drawableIds.includes(c.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const d of c.vertices) {
                if (!Array.isArray(d) || d.length > 4)
                    throw new RangeError("At most four influences");
                const f = new Set;
                let m = 0;
                for (const _ of d) {
                    if (l(_, ["boneId", "weight"]), !r.bones.some(k => k.id === _.boneId) || f.has(_.boneId) || !Number.isFinite(_.weight) || _.weight <= 0 || _.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    f.add(_.boneId), m += _.weight;
                }
                if (c.mode === "joint-angle" && d.length > 1 && (d.length !== 2 || r.bones.find(_ => _.id === d[1].boneId)?.parentId !== d[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (d.length && Math.abs(m - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const c of n) {
            if (l(c, ["id", "name", "values"]), a(c.id), typeof c.name != "string" || !c.values || typeof c.values != "object" || Array.isArray(c.values) || Object.keys(c.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [u, d] of Object.entries(c.values)) {
                const f = r.bones.find(_ => _.id === u), m = e.parameters.find(_ => _.id === f?.parameterId);
                if (!f || !m || typeof d != "number" || !Number.isFinite(d) || d < m.min || d > m.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function uo(e) {
        const r = e.authoring;
        if (!r)
            return;
        if (r.bezierWarps !== void 0) {
            if (!Array.isArray(r.bezierWarps) || r.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const h = new Set;
            for (const c of r.bezierWarps) {
                const u = c.state, d = r.nativeCascade?.deformers.find(m => m.id === c.id), f = `${c.id}:${c.blendId ?? "base"}:${c.cell}`;
                if (!d || d.type !== "warp" || !Number.isInteger(c.cell) || !(c.blendId ? d.blendShapes?.find(m => m.id === c.blendId)?.forms[c.cell] : d.grid.cells[c.cell]) || h.has(f) || !u || ![u.rows, u.columns].every(m => Number.isInteger(m) && m >= 1 && m <= 16) || !Array.isArray(u.anchors) || u.anchors.length !== (u.rows + 1) * (u.columns + 1) || !u.handles)
                    throw new RangeError("Invalid Bezier record");
                if (u.residual && u.residual.some(m => !Number.isFinite(m)))
                    throw new RangeError("Invalid Bezier residual");
                h.add(f);
                for (const m of [...u.anchors, ...Object.values(u.handles)])
                    if (!Array.isArray(m) || m.length !== 2 || m.some(_ => !Number.isFinite(_)))
                        throw new RangeError("Invalid Bezier point");
                for (let m = 0; m <= u.rows; m++)
                    for (let _ = 0; _ <= u.columns; _++)
                        for (const k of ["left", "right", "top", "bottom"])
                            if (!u.handles[`${m}:${_}:${k}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (no(e), r.skeletonCalibration && Ns(r.skeletonCalibration), r.skeletonEnabled !== void 0 && typeof r.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const s = (h, c, u = []) => {
            if (!h || typeof h != "object" || Array.isArray(h) || c.some(d => !(d in h)) || Object.keys(h).some(d => ![...c, ...u].includes(d)))
                throw new RangeError("Invalid authoring fields");
        };
        if (s(r, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), Ks(r.regeneration), r.generation !== void 0 && Xs(r.generation, r.layers), br(e), eo(e), vr(e), zs(e), s(r.canvas, ["width", "height"]), !Array.isArray(r.layers) || !Array.isArray(r.bones))
            throw new RangeError("Authoring arrays required");
        for (const h of r.layers)
            s(h, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const h of r.layers)
            h.classificationOverride !== void 0 && wr(h.classificationOverride), h.tags !== void 0 && Hs(h.tags);
        for (const h of r.bones) {
            if (s(h, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), h.deformerId !== void 0 && (typeof h.deformerId != "string" || !r.nativeCascade?.deformers.some(c => c.id === h.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if (h.role !== void 0 && (typeof h.role != "string" || !h.role))
                throw new RangeError("Invalid bone role");
            if (h.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes(h.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray(h.drawableIds) || h.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(r.canvas.width) || !Number.isInteger(r.canvas.height) || r.canvas.width < 1 || r.canvas.height < 1 || r.canvas.width * r.canvas.height > 16777216 || r.layers.length > 256 || r.bones.length > 256)
            throw new RangeError("Authoring budget");
        const o = new Set, n = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? []].map(h => h.id)), i = h => {
            if (typeof h != "string" || !h || h.length > 240 || n.has(h))
                throw new RangeError("Authoring duplicate ID");
            n.add(h);
        };
        function a(h) {
            const c = new Map(h.map(u => [u.id, u]));
            for (const u of h) {
                const d = new Set([u.id]);
                let f = u.parentId;
                for (; f !== null;) {
                    if (d.has(f) || !c.has(f))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    d.add(f), f = c.get(f).parentId;
                }
            }
        }
        for (const h of r.layers) {
            if (i(h.id), h.meshId) {
                if (o.has(h.meshId))
                    throw new RangeError("Duplicate layer mesh");
                o.add(h.meshId);
            }
            if (typeof h.name != "string" || typeof h.visible != "boolean" || !["group", "raster"].includes(h.kind) || !Number.isFinite(h.opacity) || h.opacity < 0 || h.opacity > 1 || h.bounds.length !== 4 || !h.bounds.every(Number.isFinite) || h.bounds[2] < h.bounds[0] || h.bounds[3] < h.bounds[1])
                throw new RangeError("Invalid source layer");
            if (h.parentId !== null && !r.layers.some(c => c.id === h.parentId && c.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (h.textureId && !e.textures?.some(c => c.id === h.textureId) || h.meshId && !e.meshes.some(c => c.id === h.meshId))
                throw new RangeError("Missing layer resource");
        }
        fo(e), lo(e), Qs(e), Js(e), Vs(e), so(e), io(e), ro(e), a(r.layers), a(r.bones);
        const l = new Set;
        for (const h of r.bones) {
            if (h.ikTarget && (Object.keys(h.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite(h.ikTarget.x) || !Number.isFinite(h.ikTarget.y) || typeof h.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if (h.ik && (Object.keys(h.ik).some(u => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(u)) || !Number.isInteger(h.ik.chainLength) || h.ik.chainLength < 1 || h.ik.chainLength > 32 || !Number.isInteger(h.ik.iterations) || h.ik.iterations < 1 || h.ik.iterations > 256 || !Number.isFinite(h.ik.tolerance) || h.ik.tolerance < 1e-8 || h.ik.tolerance > 1 || ![-1, 0, 1].includes(h.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            i(h.id);
            const c = e.parameters.find(u => u.id === h.parameterId);
            if (!c || c.min < h.minAngle || c.max > h.maxAngle || typeof h.name != "string" || h.head.length !== 2 || h.tail.length !== 2 || ![...h.head, ...h.tail, h.minAngle, h.maxAngle, h.direction].every(u => Number.isFinite(Math.fround(u))) || h.minAngle >= h.maxAngle || Math.hypot(h.tail[0] - h.head[0], h.tail[1] - h.head[1]) < 1e-8 || Math.abs(h.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const u of h.drawableIds) {
                if (l.has(u) || !e.meshes.some(d => d.id === u))
                    throw new RangeError("Invalid or duplicate bone binding");
                l.add(u);
            }
        }
    }
    function kr(e, r) {
        let s = e.authoring?.layers.find(i => i.meshId === r), o = !0, n = 1;
        for (; s;)
            o &&= s.visible, n *= s.opacity, s = e.authoring?.layers.find(i => i.id === s.parentId);
        return { visible: o, opacity: n };
    }
    function qe(e) {
        if (Ls(e), e.materialLibrary !== void 0 && yr(e.materialLibrary), e.parameters.length > 256 || e.rotations.length > 256 || e.meshes.length > 256 || (e.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (e.materialLibrary !== void 0 && yr(e.materialLibrary), uo(e), Bs(e), js(e), e.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const r = new Set, s = new Map, o = l => {
            if (typeof l != "string" || !l || l.length > 256 || r.has(l))
                throw new RangeError("Duplicate/empty ID");
            r.add(l);
        };
        for (const l of e.parameters) {
            if (o(l.id), l.kind !== void 0 && !["normal", "blend_shape"].includes(l.kind))
                throw new RangeError("Invalid parameter kind");
            if (l.repeat !== void 0 && typeof l.repeat != "boolean")
                throw new RangeError("Invalid parameter repeat");
            if (l.kind === "blend_shape" && (e.meshes.some(h => h.grid.axes.some(c => c.parameterId === l.id)) || e.rotations.some(h => h.angleParameterId === l.id) || e.authoring?.bones.some(h => h.parameterId === l.id) || e.authoring?.appearanceForms?.some(h => h.axes.some(c => c.parameterId === l.id)) || e.authoring?.partForms?.some(h => h.axes.some(c => c.parameterId === l.id)) || e.p1Effects?.physics?.input === l.id || e.p1Effects?.physics?.output === l.id))
                throw new RangeError("Unsupported blend_shape binding; normal axes cannot be reinterpreted as additive bindings");
            if (l.name !== void 0 && (typeof l.name != "string" || !l.name.trim() || l.name.length > 256))
                throw new RangeError("Invalid parameter name");
            if (![l.min, l.max, l.defaultValue].every(h => Number.isFinite(Math.fround(h))) || l.min >= l.max || l.defaultValue < l.min || l.defaultValue > l.max)
                throw new RangeError("Invalid parameter range");
            s.set(l.id, l);
        }
        const n = new Map;
        for (const l of e.textures ?? []) {
            if (o(l.id), !Number.isInteger(l.width) || !Number.isInteger(l.height) || l.width < 1 || l.height < 1 || l.width * l.height > 2048 * 2048 || l.rgba.length !== l.width * l.height * 4)
                throw new RangeError("Invalid texture");
            n.set(l.id, l);
        }
        if (e.p1Effects) {
            const l = e.p1Effects.maskRect;
            if (l && (!Array.isArray(l) || l.length !== 4 || l.some(c => !Number.isFinite(c)) || l[0] >= l[2] || l[1] >= l[3]))
                throw new RangeError("Invalid P1 rectangular mask");
            const h = e.p1Effects.physics;
            if (h && (!s.has(h.input) || !s.has(h.output) || h.input === h.output))
                throw new RangeError("Invalid physics references");
        }
        const i = new Map(e.rotations.map(l => [l.id, l]));
        for (const l of e.rotations)
            if (o(l.id), typeof l.transform.flipX != "boolean" || typeof l.transform.flipY != "boolean" || l.angleParameterId !== null && !s.has(l.angleParameterId) || l.angleParameterId === null && l.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(l.degreesPerUnit)) || ![l.transform.angleDegrees, l.transform.scale, l.transform.ox, l.transform.oy].every(h => Number.isFinite(Math.fround(h))))
                throw new RangeError("Invalid rotation reference/value");
        const a = l => {
            const h = new Set;
            for (; l !== null;) {
                if (h.has(l))
                    throw new RangeError("Cyclic parent");
                h.add(l);
                const c = i.get(l);
                if (!c)
                    throw new RangeError("Missing parent");
                l = c.parentId;
            }
        };
        for (const l of e.rotations)
            a(l.id);
        for (const l of e.meshes) {
            o(l.id), a(l.parentId);
            let h = 1;
            const c = new Set;
            for (const d of l.grid.axes) {
                if (!s.has(d.parameterId) || c.has(d.parameterId) || !d.keys.length)
                    throw new RangeError("Invalid grid axis");
                c.add(d.parameterId);
                for (let f = 0; f < d.keys.length; f++)
                    if (!Number.isFinite(d.keys[f]) || f > 0 && d.keys[f] <= d.keys[f - 1])
                        throw new RangeError("Invalid keys");
                h *= d.keys.length;
            }
            if (h !== l.grid.cellCount || h > 1e6 || l.forms.length !== h)
                throw new RangeError("Invalid grid size");
            const u = l.forms[0]?.length ?? 0;
            if (u !== 0 && u < 6 || u > 131072 || u % 2 || l.forms.some(d => d.length !== u || d.some(f => !Number.isFinite(f))))
                throw new RangeError("Invalid forms");
            if (l.textureId !== void 0 && (!n.has(l.textureId) || !l.uvs || l.uvs.length !== u || l.uvs.some(d => !Number.isFinite(d))))
                throw new RangeError("Invalid texture reference/UV");
            if (l.textureId === void 0 && l.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!l.indices.length && u !== 0 || l.indices.length > 196608 || l.indices.length % 3 || l.indices.some(d => d >= u / 2))
                throw new RangeError("Invalid topology");
        }
    }
    function ho(e) {
        if (e.length < 26 || e.length > 32 * 1024 * 1024)
            throw new RangeError("PSD byte budget");
        const r = new DataView(e.buffer, e.byteOffset, e.byteLength);
        if (String.fromCharCode(...e.slice(0, 4)) !== "8BPS" || r.getUint16(4) !== 1 || r.getUint16(22) !== 8 || r.getUint16(24) !== 3)
            throw new RangeError("Only 8-bit RGB PSD supported");
        const s = r.getUint32(14), o = r.getUint32(18);
        if (!o || !s || o * s > 16777216)
            throw new RangeError("PSD canvas budget");
        let n = 0;
        mr.initializeCanvas(() => { throw new Error("Unexpected PSD canvas operation"); }, (u, d) => {
            if (!Number.isSafeInteger(u * d) || u < 1 || d < 1 || u * d > 1048576 || (n += u * d * 4) > 64 * 1024 * 1024)
                throw new RangeError("PSD decoded pixel budget");
            return { width: u, height: d, data: new Uint8ClampedArray(u * d * 4), colorSpace: "srgb" };
        });
        const i = mr.readPsd(e, { useImageData: !0, skipCompositeImageData: !0, skipThumbnail: !0, throwForMissingFeatures: !0 }), a = [], l = [];
        function h(u, d) {
            for (const f of u) {
                if (a.length >= 256)
                    throw new RangeError("PSD layer budget");
                const m = [f.text && "text", f.placedLayer && "smart object", (f.vectorFill || f.vectorStroke || f.vectorMask) && "vector data", f.effects && "layer effects", f.adjustment && "adjustment", f.clipping && "clipping", f.blendMode && !["normal", "pass through"].includes(f.blendMode) && `blend mode ${f.blendMode}`, f.children && f.opacity !== void 0 && f.opacity !== 1 && "group opacity"].filter(Boolean);
                if (m.length)
                    throw new RangeError(`Unsupported PSD compositing in layer ${f.name ?? "(unnamed)"}: ${m.join(", ")}. Rasterize or flatten the affected layer and export the PSD again.`);
                const _ = `layer-${a.length}`, k = [f.left ?? 0, f.top ?? 0, f.right ?? 0, f.bottom ?? 0], A = { id: _, name: f.name ?? _, parentId: d, kind: f.children ? "group" : "raster", visible: !f.hidden, opacity: f.opacity ?? 1, bounds: k };
                if (f.imageData) {
                    const B = f.imageData;
                    if (B.width * B.height > 1048576 || l.length >= 64)
                        throw new RangeError("PSD texture budget");
                    const N = `texture-${l.length}`;
                    l.push({ id: N, width: B.width, height: B.height, rgba: po(f) }), A.textureId = N;
                }
                a.push(A), f.children && h(f.children, _);
            }
        }
        if (h(i.children ?? [], null), !l.length)
            throw new RangeError("PSD has no raster layers");
        const c = { schemaVersion: 1, parameters: [], rotations: [], meshes: [], textures: l, authoring: { canvas: { width: o, height: s }, layers: a, bones: [] } };
        return qe(c), c;
    }
    function po(e) {
        const r = e.imageData, s = new Uint8Array(r.data), o = e.mask;
        if (!o || o.disabled)
            return s;
        if (!o.imageData)
            throw new RangeError("PSD raster mask pixels unavailable");
        if (o.userMaskDensity !== void 0 || o.userMaskFeather !== void 0)
            throw new RangeError("PSD mask density/feather unsupported");
        const n = o.imageData, i = (o.left ?? 0) + (o.positionRelativeToLayer ? e.left ?? 0 : 0), a = (o.top ?? 0) + (o.positionRelativeToLayer ? e.top ?? 0 : 0);
        for (let l = 0; l < r.height; l++)
            for (let h = 0; h < r.width; h++) {
                const c = h + (e.left ?? 0) - i, u = l + (e.top ?? 0) - a, d = c >= 0 && u >= 0 && c < n.width && u < n.height ? n.data[(u * n.width + c) * 4] : o.defaultColor ?? 0, f = (l * r.width + h) * 4 + 3;
                s[f] = Math.floor(s[f] * d / 255);
            }
        return s;
    }
    const ai = Math.imul, bt = e => e << 24 >> 24;
    function Sr(e, r) { const s = new Int8Array(r); return s.set(e.subarray(0, r)), s; }
    function mo(e, r, s, o, n) {
        if (n > e.length || o > n || s < 0 || s + n - o > r.length)
            throw new RangeError("Invalid byte-array copy range");
        r.set(e.subarray(o, n), s);
    }
    const Fn = new DataView(new ArrayBuffer(4));
    function _r(e) { return Fn.setFloat32(0, e, !0), Fn.getInt32(0, !0); }
    function go(e) { const r = new TextEncoder().encode(e); return new Int8Array(r.buffer, r.byteOffset, r.byteLength); }
    function Ar(e, r, s) { e[r] = s, e[r + 1] = s >>> 8, e[r + 2] = s >>> 16, e[r + 3] = s >>> 24; }
    function yo(e) { return Fn.setInt32(0, e, !0), Fn.getFloat32(0, !0); }
    function wo(e, r, s) { return e.slice(r, s); }
    function bo(e, r, s) { return new TextDecoder().decode(e.subarray(r, s)); }
    class vo {
        buffer_1;
        handedOut_1 = !1;
        position_1 = 0;
        constructor(r = 65536) { r = r === void 0 ? 65536 : r, this.buffer_1 = new Int8Array(r), this.handedOut_1 = !1, this.position_1 = 0; }
        ensure(r) {
            const s = this.position_1 + r | 0;
            if (s > this.buffer_1.length) {
                let o = ai(this.buffer_1.length, 2);
                o < s && (o = s), this.buffer_1 = Sr(this.buffer_1, o), this.handedOut_1 = !1;
            }
            else
                this.handedOut_1 && (this.buffer_1 = this.buffer_1.slice(), this.handedOut_1 = !1);
        }
        get position() { return this.position_1; }
        toByteArray() { return this.position_1 !== this.buffer_1.length ? Sr(this.buffer_1, this.position_1) : (this.handedOut_1 = !0, this.buffer_1); }
        zeroPad(r) { this.ensure(r), this.position_1 = this.position_1 + r | 0; }
        alignTo(r) { const s = this.position_1 % r | 0; s !== 0 && this.zeroPad(r - s | 0); }
        writeU8(r) { this.ensure(1), this.buffer_1[this.position_1] = bt(r), this.position_1 = this.position_1 + 1 | 0; }
        writeU16(r) { this.ensure(2), this.buffer_1[this.position_1] = bt(r), this.buffer_1[this.position_1 + 1 | 0] = bt(r >>> 8 | 0), this.position_1 = this.position_1 + 2 | 0; }
        writeInt32(r) { this.ensure(4), this.buffer_1[this.position_1] = bt(r), this.buffer_1[this.position_1 + 1 | 0] = bt(r >>> 8 | 0), this.buffer_1[this.position_1 + 2 | 0] = bt(r >>> 16 | 0), this.buffer_1[this.position_1 + 3 | 0] = bt(r >>> 24 | 0), this.position_1 = this.position_1 + 4 | 0; }
        writeFloat32(r) { return this.writeInt32(_r(r)); }
        writeFloats(r) {
            this.ensure(ai(r.length, 4));
            let s = this.position_1, o = 0;
            const n = r.length;
            for (; o < n;) {
                const i = r[o];
                o = o + 1 | 0, Ar(this.buffer_1, s, _r(i)), s = s + 4 | 0;
            }
            this.position_1 = s;
        }
        writeInts(r) {
            this.ensure(ai(r.length, 4));
            let s = this.position_1, o = 0;
            const n = r.length;
            for (; o < n;) {
                const i = r[o];
                o = o + 1 | 0, Ar(this.buffer_1, s, i), s = s + 4 | 0;
            }
            this.position_1 = s;
        }
        writeBytes(r) { this.ensure(r.length); const s = this.buffer_1, o = this.position_1, n = r.length; mo(r, s, o, 0, n), this.position_1 = this.position_1 + r.length | 0; }
        writeFixedString(r, s) {
            const o = go(r);
            if (!(o.length < s)) {
                const n = 'id "' + r + '" (' + o.length + " bytes) does not fit a " + s + "-byte record";
                throw new RangeError(String(n));
            }
            this.writeBytes(o), this.zeroPad(s - o.length | 0);
        }
        patchInt32(r, s) { this.handedOut_1 && (this.buffer_1 = this.buffer_1.slice(), this.handedOut_1 = !1), this.buffer_1[r] = bt(s), this.buffer_1[r + 1 | 0] = bt(s >>> 8 | 0), this.buffer_1[r + 2 | 0] = bt(s >>> 16 | 0), this.buffer_1[r + 3 | 0] = bt(s >>> 24 | 0); }
    }
    class Io {
        data_1;
        position_1;
        constructor(r) { this.data_1 = r, this.position_1 = 0; }
        ensure(r) {
            let s;
            if (r >= 0 && this.position_1 >= 0 ? s = this.position_1 + r <= this.data_1.length : s = !1, !s) {
                const o = "MOC3 read past end at " + this.position_1 + " length " + r + " (size " + this.data_1.length + ")";
                throw new RangeError(String(o));
            }
        }
        get_position() { return this.position_1; }
        get_size() { return this.data_1.length; }
        seek(r) {
            if (!(0 <= r && r <= this.data_1.length)) {
                const s = "MOC3 seek " + r + " is outside 0.." + this.data_1.length;
                throw new RangeError(String(s));
            }
            this.position_1 = r;
        }
        skip(r) { this.ensure(r), this.position_1 = this.position_1 + r | 0; }
        readU8() { this.ensure(1); const r = this.data_1[this.position_1] & 255; return this.position_1 = this.position_1 + 1 | 0, r; }
        readU16() { this.ensure(2); const r = this.data_1[this.position_1] & 255, s = this.data_1[this.position_1 + 1 | 0] & 255; return this.position_1 = this.position_1 + 2 | 0, s << 8 | r; }
        readInt32() { this.ensure(4); const r = this.data_1[this.position_1] & 255, s = this.data_1[this.position_1 + 1 | 0] & 255, o = this.data_1[this.position_1 + 2 | 0] & 255, n = this.data_1[this.position_1 + 3 | 0] & 255; return this.position_1 = this.position_1 + 4 | 0, r | s << 8 | o << 16 | n << 24; }
        readU32() { return this.readInt32() >>> 0; }
        readFloat32() { const r = this.readInt32(); return yo(r); }
        readBytes(r) { this.ensure(r); const s = wo(this.data_1, this.position_1, this.position_1 + r | 0); return this.position_1 = this.position_1 + r | 0, s; }
        readFixedString(r) {
            const s = this.readBytes(r);
            let o = 0;
            for (; o < s.length && s[o] !== 0;)
                o = o + 1 | 0;
            return bo(s, 0, o);
        }
    }
    const ko = (() => {
        let e = 0;
        const r = new Int32Array(256);
        for (; e < 256;) {
            const s = e;
            let o = s, n = 0;
            if (n < 8)
                do {
                    n = n + 1 | 0;
                    let i;
                    (o & 1) !== 0 ? i = (o >>> 1 | 0) ^ -306674912 : i = o >>> 1 | 0, o = i;
                } while (n < 8);
            r[s] = o, e = e + 1 | 0;
        }
        return r;
    })();
    class So {
        remainder = -1;
        update(r) {
            let s = this.remainder, o = 0;
            const n = r.length;
            for (; o < n;) {
                const i = r[o];
                o = o + 1 | 0, s = ko[(s ^ i) & 255] ^ (s >>> 8 | 0);
            }
            this.remainder = s;
        }
        get value() { return ~this.remainder >>> 0; }
    }
    function pn(e) { const r = new So; return r.update(e), r.value; }
    const kt = { archive: 16 * 1024 * 1024, total: 32 * 1024 * 1024, file: 8 * 1024 * 1024, entries: 128, ratio: 200 }, xr = new TextDecoder("utf-8", { fatal: !0 }), li = new TextEncoder;
    function Er(e) {
        if (!e || e.length > 240 || !/^[-a-zA-Z0-9_./]+$/.test(e) || e.startsWith("/") || e.split("/").some(r => !r || r === "." || r === ".."))
            throw new RangeError("Unsafe ZIP path");
    }
    function Or(e) {
        const r = new Set;
        for (const s of e) {
            Er(s);
            const o = s.toLowerCase();
            if (r.has(o))
                throw new RangeError("Duplicate ZIP path");
            r.add(o);
        }
        for (const s of r) {
            const o = s.split("/");
            for (let n = 1; n < o.length; n++)
                if (r.has(o.slice(0, n).join("/")))
                    throw new RangeError("ZIP file/directory conflict");
        }
    }
    function St(e) {
        const r = [...e].sort(([c], [u]) => c.localeCompare(u));
        if (Or(r.map(c => c[0])), !r.length || r.length > kt.entries)
            throw new RangeError("ZIP entry budget");
        let s = 0, o = 0, n = 0;
        for (const [c, u] of r) {
            const d = li.encode(c).length;
            if (u.length > kt.file)
                throw new RangeError("ZIP file budget");
            s += 30 + d + u.length, o += 46 + d, n += u.length;
        }
        if (n > kt.total || s + o + 22 > kt.archive)
            throw new RangeError("ZIP archive budget");
        const i = new vo(s + o + 22), a = c => { i.writeBytes(new Int8Array(c.buffer, c.byteOffset, c.byteLength)); }, l = [];
        for (const [c, u] of r) {
            const d = li.encode(c);
            l.push(i.position), i.writeInt32(67324752), i.writeU16(20), i.writeU16(2048), i.zeroPad(4), i.writeU16(33), i.writeInt32(pn(u)), i.writeInt32(u.length), i.writeInt32(u.length), i.writeU16(d.length), i.zeroPad(2), a(d), a(u);
        }
        for (const [c, [u, d]] of r.entries()) {
            const f = li.encode(u);
            i.writeInt32(33639248), i.writeU16(20), i.writeU16(20), i.writeU16(2048), i.zeroPad(4), i.writeU16(33), i.writeInt32(pn(d)), i.writeInt32(d.length), i.writeInt32(d.length), i.writeU16(f.length), i.zeroPad(12), i.writeInt32(l[c]), a(f);
        }
        i.writeInt32(101010256), i.zeroPad(4), i.writeU16(r.length), i.writeU16(r.length), i.writeInt32(o), i.writeInt32(s), i.zeroPad(2);
        const h = i.toByteArray();
        return new Uint8Array(h.buffer, h.byteOffset, h.byteLength);
    }
    async function ut(e, r, s) {
        if (e.length < 22 || e.length > kt.archive)
            throw new RangeError("ZIP archive budget/truncated");
        const o = new Io(new Int8Array(e.buffer, e.byteOffset, e.byteLength)), n = A => (o.seek(A), o.readU16()), i = A => (o.seek(A), o.readInt32() >>> 0), a = (A, B) => {
            if (A < 0 || B < 0 || A + B > e.length)
                throw new RangeError("Truncated ZIP");
        };
        let l = -1;
        for (let A = e.length - 22; A >= Math.max(0, e.length - 65557); A--)
            if (i(A) === 101010256 && A + 22 + n(A + 20) === e.length) {
                l = A;
                break;
            }
        if (l < 0)
            throw new RangeError("ZIP end missing");
        const h = n(l + 10), c = i(l + 12), u = i(l + 16);
        if (n(l + 4) || n(l + 6) || n(l + 8) !== h || !h || h > kt.entries || u + c !== l)
            throw new RangeError("Unsupported ZIP directory");
        const d = [];
        let f = u, m = 0;
        for (let A = 0; A < h; A++) {
            if (a(f, 46), i(f) !== 33639248)
                throw new RangeError("Bad ZIP central signature");
            const B = n(f + 8), N = n(f + 10), x = i(f + 16), E = i(f + 20), M = i(f + 24), S = n(f + 28), I = n(f + 30), U = n(f + 32), Z = i(f + 42);
            if (B & -2049 || ![0, 8].includes(N) || n(f + 6) > 20 || n(f + 34))
                throw new RangeError("Unsupported ZIP flags/method/version");
            if ((i(f + 38) >>> 16 & 61440) === 40960 || i(f + 38) & 16)
                throw new RangeError("ZIP links/directories unsupported");
            a(f + 46, S + I + U);
            const g = xr.decode(e.subarray(f + 46, f + 46 + S));
            if (Er(g), m += M, M > kt.file || m > kt.total || M / Math.max(1, E) > kt.ratio)
                throw new RangeError("ZIP decompression budget");
            if (a(Z, 30), Z >= u || i(Z) !== 67324752 || n(Z + 6) !== B || n(Z + 8) !== N || i(Z + 14) !== x || i(Z + 18) !== E || i(Z + 22) !== M)
                throw new RangeError("ZIP local/central mismatch");
            const O = n(Z + 26), C = n(Z + 28), V = Z + 30 + O + C, q = V + E;
            if (a(Z + 30, O + C), xr.decode(e.subarray(Z + 30, Z + 30 + O)) !== g || q > u)
                throw new RangeError("ZIP local path/range mismatch");
            d.push({ name: g, start: Z, dataStart: V, dataEnd: q, packed: E, raw: M, method: N, crc: x }), f += 46 + S + I + U;
        }
        if (f !== l)
            throw new RangeError("ZIP directory size mismatch");
        Or(d.map(A => A.name));
        let _ = 0;
        for (const A of [...d].sort((B, N) => B.start - N.start)) {
            if (A.start !== _)
                throw new RangeError("ZIP overlap/gap/preamble");
            _ = A.dataEnd;
        }
        if (_ !== u)
            throw new RangeError("ZIP unlisted local bytes");
        const k = new Map;
        for (const A of d) {
            let B;
            const N = e.slice(A.dataStart, A.dataEnd);
            if (A.method === 0) {
                if (A.packed !== A.raw)
                    throw new RangeError("STORE size mismatch");
                B = N;
            }
            else {
                const x = new Blob([N]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), E = [];
                let M = 0;
                try {
                    for (;;) {
                        r?.throwIfAborted();
                        const { value: I, done: U } = await x.read();
                        if (U)
                            break;
                        if (M += I.length, M > A.raw || M > kt.file)
                            throw new RangeError("Actual decompression exceeds budget");
                        E.push(I);
                    }
                    if (M !== A.raw)
                        throw new RangeError("DEFLATE size mismatch");
                    B = new Uint8Array(M);
                    let S = 0;
                    for (const I of E)
                        B.set(I, S), S += I.length;
                }
                catch (S) {
                    throw await x.cancel().catch(() => { }), S;
                }
                finally {
                    x.releaseLock();
                }
            }
            if (pn(B) !== A.crc)
                throw new RangeError("ZIP CRC mismatch");
            k.set(A.name, B);
        }
        return k;
    }
    const Qt = "a2deditor";
    function Dn(e) { return e === Qt; }
    function Rr(e, r) { return { Version: 3, Meta: { PhysicsSettingCount: 1, TotalInputCount: 1, TotalOutputCount: 1, VertexCount: 2, Fps: 60, EffectiveForces: { Gravity: { X: 0, Y: -1 }, Wind: { X: 0, Y: 0 } }, PhysicsDictionary: [{ Id: "P1Pendulum", Name: "P1 pendulum" }] }, PhysicsSettings: [{ Id: "P1Pendulum", Input: [{ Source: { Target: "Parameter", Id: e }, Weight: 100, Type: "X", Reflect: !1 }], Output: [{ Destination: { Target: "Parameter", Id: r }, VertexIndex: 1, Scale: 1, Weight: 100, Type: "Angle", Reflect: !1 }], Vertices: [{ Position: { X: 0, Y: 0 }, Mobility: 0, Delay: 0, Acceleration: 0, Radius: 0 }, { Position: { X: 0, Y: 1 }, Mobility: .8, Delay: .2, Acceleration: 1, Radius: 1 }], Normalization: { Position: { Minimum: -1, Maximum: 1, Default: 0 }, Angle: { Minimum: -30, Maximum: 30, Default: 0 } } }] }; }
    const Fr = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), _o = new TextEncoder, Ao = new TextDecoder;
    function ci(e, r) { const s = new Uint8Array(r.length + 12), o = new DataView(s.buffer); return o.setUint32(0, r.length), s.set(_o.encode(e), 4), s.set(r, 8), o.setUint32(r.length + 8, pn(s.subarray(4, r.length + 8))), s; }
    async function Dr(e, r, s) {
        const o = new Uint8Array(e), n = new Blob([o]).stream().pipeThrough(r).getReader(), i = [];
        let a = 0;
        try {
            for (;;) {
                const { done: c, value: u } = await n.read();
                if (c)
                    break;
                if (a += u.length, a > s)
                    throw new RangeError("PNG inflation budget");
                i.push(u);
            }
            const l = new Uint8Array(a);
            let h = 0;
            for (const c of i)
                l.set(c, h), h += c.length;
            return l;
        }
        catch (l) {
            throw await n.cancel().catch(() => { }), l;
        }
        finally {
            n.releaseLock();
        }
    }
    async function di(e, r, s) {
        if (!Number.isInteger(e) || !Number.isInteger(r) || e < 1 || r < 1 || e * r > 2048 * 2048 || s.length !== e * r * 4)
            throw new RangeError("PNG dimension/data budget");
        const o = new Uint8Array(13), n = new DataView(o.buffer);
        n.setUint32(0, e), n.setUint32(4, r), o[8] = 8, o[9] = 6;
        const i = new Uint8Array(r * (e * 4 + 1));
        for (let c = 0; c < r; c++)
            i.set(s.subarray(c * e * 4, (c + 1) * e * 4), c * (e * 4 + 1) + 1);
        const a = [Fr, ci("IHDR", o), ci("IDAT", await Dr(i, new CompressionStream("deflate"), 32 * 1024 * 1024)), ci("IEND", new Uint8Array)], l = new Uint8Array(a.reduce((c, u) => c + u.length, 0));
        let h = 0;
        for (const c of a)
            l.set(c, h), h += c.length;
        return l;
    }
    async function Cr(e) {
        if (e.length > 8 * 1024 * 1024 || Fr.some((_, k) => e[k] !== _))
            throw new RangeError("PNG signature/budget");
        const r = new DataView(e.buffer, e.byteOffset, e.byteLength);
        let s = 8, o = 0, n = 0, i = !1, a = !1, l = !1;
        const h = [];
        for (; s < e.length;) {
            if (s + 12 > e.length)
                throw new RangeError("PNG truncated");
            const _ = r.getUint32(s), k = Ao.decode(e.subarray(s + 4, s + 8));
            if (s + 12 + _ > e.length)
                throw new RangeError("PNG chunk bounds");
            const A = e.subarray(s + 8, s + 8 + _);
            if (pn(e.subarray(s + 4, s + 8 + _)) !== r.getUint32(s + 8 + _))
                throw new RangeError("PNG CRC");
            if (k === "IHDR") {
                if (s !== 8 || _ !== 13)
                    throw new RangeError("PNG IHDR");
                if (o = r.getUint32(s + 8), n = r.getUint32(s + 12), !o || !n || o * n > 2048 * 2048 || A[8] !== 8 || A[9] !== 6 || A[10] !== 0 || A[11] !== 0 || A[12] !== 0)
                    throw new RangeError("Only noninterlaced RGBA8 PNG supported");
            }
            else if (o) {
                if (k === "IDAT") {
                    if (l)
                        throw new RangeError("Noncontiguous IDAT");
                    a = !0, h.push(A);
                }
                else if (a && (l = !0), k === "IEND") {
                    if (_ || !a || s + 12 !== e.length)
                        throw new RangeError("PNG IEND");
                    i = !0;
                }
                else if (k[0] === k[0]?.toUpperCase())
                    throw new RangeError("Unsupported critical PNG chunk");
            }
            else
                throw new RangeError("PNG missing IHDR");
            s += 12 + _;
        }
        if (!i)
            throw new RangeError("PNG missing end");
        const c = new Uint8Array(h.reduce((_, k) => _ + k.length, 0));
        let u = 0;
        for (const _ of h)
            c.set(_, u), u += _.length;
        const d = o * 4, f = await Dr(c, new DecompressionStream("deflate"), n * (d + 1));
        if (f.length !== n * (d + 1))
            throw new RangeError("PNG scanline size");
        const m = new Uint8Array(o * n * 4);
        for (let _ = 0; _ < n; _++) {
            const k = f[_ * (d + 1)];
            if (k > 4)
                throw new RangeError("PNG filter");
            for (let A = 0; A < d; A++) {
                const B = _ * d + A, N = A >= 4 ? m[B - 4] : 0, x = _ ? m[B - d] : 0, E = A >= 4 && _ ? m[B - d - 4] : 0;
                let M = 0;
                if (k === 1 && (M = N), k === 2 && (M = x), k === 3 && (M = Math.floor((N + x) / 2)), k === 4) {
                    const S = N + x - E, I = Math.abs(S - N), U = Math.abs(S - x), Z = Math.abs(S - E);
                    M = I <= U && I <= Z ? N : U <= Z ? x : E;
                }
                m[B] = f[_ * (d + 1) + A + 1] + M & 255;
            }
        }
        return { width: o, height: n, rgba: m };
    }
    const xo = "导入失败：这是 A2DR 运行时模型，请用播放器或 SDK 播放。";
    function Mr(e) {
        const r = String.fromCharCode(...e.subarray(0, 4));
        if (r !== "A2DW" && r !== "A2DR")
            throw new RangeError("缺少或未知 A2D 四字节标志；旧工程须使用显式迁移入口");
        return r;
    }
    function _t(e, r) { const s = new Uint8Array(e.length + 4); return s.set(new TextEncoder().encode(r)), s.set(e, 4), s; }
    function ht(e) {
        const r = Mr(e);
        if (e.length < 8 || e[4] !== 80 || e[5] !== 75 || e[6] !== 3 || e[7] !== 4)
            throw new RangeError("A2D 头后必须紧接独立 ZIP");
        return { kind: r, zip: e.subarray(4) };
    }
    const fi = new TextEncoder, ui = new TextDecoder("utf-8", { fatal: !0 });
    function mn(e, r) {
        if (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).sort().join("|") !== r.sort().join("|"))
            throw new RangeError("Unexpected textured schema fields");
    }
    function Pr(e) {
        if (!e || e.length > 8 * 1024 * 1024)
            throw new RangeError("Texture JSON budget");
        const r = ui.decode(e);
        let s = 0, o = !1, n = !1;
        for (const i of r)
            if (o)
                n ? n = !1 : i === "\\" ? n = !0 : i === '"' && (o = !1);
            else if (i === '"')
                o = !0;
            else if (i === "{" || i === "[") {
                if (++s > 32)
                    throw new RangeError("JSON depth");
            }
            else
                (i === "}" || i === "]") && s--;
        return JSON.parse(r);
    }
    async function Eo(e) {
        if (qe(e), e.authoring?.warps?.length || e.authoring?.glues?.length || e.authoring?.swings?.length || e.authoring?.parts?.some(l => l.offscreen))
            throw new RangeError("Use A2DR document-v1 export for advanced deformation");
        const r = e.textures ?? [];
        if (!r.length)
            throw new RangeError("Texture profile requires assets");
        const s = jr({ ...e, authoring: void 0, textures: void 0, meshes: e.meshes.map(l => { const { textureId: h, uvs: c, ...u } = l; return u; }) }), o = e.p1Effects, n = { ...s, ...o ? { p1Effects: o } : {}, runtimeSchemaVersion: "1.0-textured", meshes: s.meshes.map((l, h) => ({ ...l, ...e.meshes[h].textureId ? { textureId: e.meshes[h].textureId, uvs: Array.from(e.meshes[h].uvs) } : {} })), resources: { ...s.resources, textures: r.map((l, h) => ({ id: l.id, path: `textures/${h}.png`, width: l.width, height: l.height })), physics: o?.physics ? "physics.json" : null } }, i = new Map([["model.json", fi.encode(JSON.stringify(n))]]);
        for (let l = 0; l < r.length; l++) {
            const h = r[l];
            i.set(`textures/${l}.png`, await di(h.width, h.height, h.rgba));
        }
        o?.physics && i.set("physics.json", fi.encode(JSON.stringify(Rr(o.physics.input, o.physics.output))));
        const a = [];
        for (const [l, h] of i)
            a.push({ path: l, bytes: h.length, sha256: await it(h) });
        return i.set("manifest.json", fi.encode(JSON.stringify({ format: Qt, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.0-textured", entry: "model.json", requiredFeatures: [...qt, ...Mn(e), "texture.rgba8-v1", ...o?.maskRect ? ["mask.rect-v1"] : [], ...o?.physics ? ["physics.pendulum-fixture-v1"] : []], files: a }))), _t(St(i), "A2DR");
    }
    async function Oo(e) {
        const r = ht(e);
        if (r.kind !== "A2DR")
            throw new RangeError("Runtime envelope required");
        const s = await ut(r.zip), o = Pr(s.get("manifest.json"));
        if (mn(o, ["format", "kind", "editable", "version", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]), o.format !== "A2DEditor" && !Dn(o.format) || o.kind !== "runtime" || o.editable !== !1 || o.version !== 1 || o.runtimeSchemaVersion !== "1.0-textured" || o.entry !== "model.json" || !Array.isArray(o.requiredFeatures) || o.requiredFeatures.some(k => ![...qt, Cn, "texture.rgba8-v1", "mask.rect-v1", "physics.pendulum-fixture-v1"].includes(k)) || !Array.isArray(o.files) || o.files.length < 2 || o.files.length > 66 || s.size !== o.files.length + 1)
            throw new RangeError("Invalid textured manifest");
        const n = new Set;
        for (const k of o.files) {
            if (mn(k, ["path", "bytes", "sha256"]), n.has(k.path) || !["model.json", "physics.json"].includes(k.path) && !/^textures\/(0|[1-9]\d*)\.png$/.test(k.path))
                throw new RangeError("Invalid resource closure");
            n.add(k.path);
            const A = s.get(k.path);
            if (!A || A.length !== k.bytes || await it(A) !== k.sha256)
                throw new RangeError("Texture package integrity");
        }
        Pr(s.get("model.json"));
        const i = JSON.parse(ui.decode(s.get("model.json")));
        if (mn(i, ["runtimeSchemaVersion", "coordinates", "render", "parameters", "rotations", "meshes", "resources", ...i.p1Effects ? ["p1Effects"] : []]), i.runtimeSchemaVersion !== "1.0-textured" || !Array.isArray(i.meshes) || !Array.isArray(i.resources?.textures) || i.resources.textures.length < 1 || i.resources.textures.length > 64)
            throw new RangeError("Texture profile");
        const a = [], l = new Set;
        for (const k of i.resources.textures) {
            if (mn(k, ["id", "path", "width", "height"]), typeof k.path != "string" || !/^textures\/(0|[1-9]\d*)\.png$/.test(k.path) || l.has(k.path) || typeof k.id != "string")
                throw new RangeError("Texture reference");
            l.add(k.path);
            const A = await Cr(s.get(k.path));
            if (k.width !== A.width || k.height !== A.height)
                throw new RangeError("Texture dimensions");
            a.push({ id: k.id, ...A });
        }
        if (s.size !== a.length + 2 + (i.p1Effects?.physics ? 1 : 0))
            throw new RangeError("Texture resource closure");
        const h = i.meshes.map(k => {
            if (k.textureId === void 0 && k.uvs === void 0)
                return null;
            if (typeof k.textureId != "string" || !a.some(A => A.id === k.textureId) || !Array.isArray(k.uvs) || k.uvs.some(A => typeof A != "number" || !Number.isFinite(A)))
                throw new RangeError("Texture UV");
            return { textureId: k.textureId, uvs: Float32Array.from(k.uvs) };
        }), c = i.p1Effects;
        if (!c?.physics && (i.resources.physics !== null || s.has("physics.json")))
            throw new RangeError("Unclaimed physics resource");
        if (c) {
            if (Object.keys(c).some(k => !["maskRect", "physics"].includes(k)))
                throw new RangeError("Unknown P1 effects");
            if (c.physics) {
                mn(c.physics, ["input", "output"]);
                const k = JSON.stringify(Rr(c.physics.input, c.physics.output));
                if (ui.decode(s.get("physics.json")) !== k || i.resources.physics !== "physics.json")
                    throw new RangeError("Unsupported physics fixture");
            }
        }
        const { p1Effects: u, ...d } = i, f = i.meshes.map(k => { const { textureId: A, uvs: B, ...N } = k; return N; }), m = pi({ ...d, runtimeSchemaVersion: "1.0-minimal", resources: { ...i.resources, textures: [], physics: null }, meshes: f });
        c && (m.p1Effects = c), m.textures = a, m.meshes = m.meshes.map((k, A) => ({ ...k, ...h[A] ?? {} })), qe(m);
        const _ = [...qt, ...Mn(m), "texture.rgba8-v1", ...c?.maskRect ? ["mask.rect-v1"] : [], ...c?.physics ? ["physics.pendulum-fixture-v1"] : []];
        if (JSON.stringify(o.requiredFeatures) !== JSON.stringify(_))
            throw new RangeError("Feature closure mismatch");
        return m;
    }
    const Cn = "rotation.static-v1";
    function Mn(e) { return e.rotations.some(r => r.angleParameterId === null) ? [Cn] : []; }
    const qt = ["mesh.solid-v1", "keyforms.dense-absolute-f32-v1", "rotation.local-chain-v1"], Ur = new TextEncoder, Ro = new TextDecoder("utf-8", { fatal: !0 });
    async function it(e) { const r = new Uint8Array(e.length); return r.set(e), Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", r)), s => s.toString(16).padStart(2, "0")).join(""); }
    function vt(e, r) {
        if (e === null || typeof e != "object" || Array.isArray(e))
            throw new RangeError("Expected object");
        const s = e;
        if (Object.keys(s).sort().join("|") !== [...r].sort().join("|"))
            throw new RangeError("Unexpected or missing schema fields");
        return s;
    }
    function Et(e) {
        if (typeof e != "string" || !e || e.length > 240)
            throw new RangeError("Invalid string");
        return e;
    }
    function pt(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Invalid number");
        return e;
    }
    function Tr(e) {
        if (typeof e != "boolean")
            throw new RangeError("Invalid boolean");
        return e;
    }
    function ct(e, r = 1e5) {
        if (!Array.isArray(e) || e.length > r)
            throw new RangeError("Array budget");
        return e;
    }
    function Lr(e) { return e === null ? null : Et(e); }
    function hi(e) {
        if (e.length > 8 * 1024 * 1024)
            throw new RangeError("JSON budget");
        const r = Ro.decode(e);
        let s = 0, o = !1, n = !1;
        for (const i of r)
            if (o)
                n ? n = !1 : i === "\\" ? n = !0 : i === '"' && (o = !1);
            else if (i === '"')
                o = !0;
            else if (i === "{" || i === "[") {
                if (++s > 32)
                    throw new RangeError("JSON depth budget");
            }
            else
                (i === "}" || i === "]") && s--;
        return JSON.parse(r);
    }
    function jr(e) { return qe(e), { runtimeSchemaVersion: "1.0-minimal", coordinates: { space: "normalized-canvas", yAxis: "up", angleUnit: "degrees", float: "binary32" }, render: { color: [.2, .8, .6, 1], blend: "normal", opacity: 1 }, parameters: e.parameters.map(r => ({ id: r.id, min: r.min, max: r.max, defaultValue: r.defaultValue })), rotations: e.rotations.map(r => ({ id: r.id, parentId: r.parentId, angleParameterId: r.angleParameterId, degreesPerUnit: r.degreesPerUnit, transform: { angleDegrees: r.transform.angleDegrees, scale: r.transform.scale, flipX: r.transform.flipX, flipY: r.transform.flipY, ox: r.transform.ox, oy: r.transform.oy } })), meshes: e.meshes.map(r => ({ id: r.id, parentId: r.parentId, axes: r.grid.axes.map(s => ({ parameterId: s.parameterId, keys: Array.from(s.keys) })), forms: r.forms.map(s => Array.from(s)), indices: Array.from(r.indices) })), resources: { textures: [], motions: [], expressions: [], physics: null } }; }
    function pi(e) {
        const r = vt(e, ["runtimeSchemaVersion", "coordinates", "render", "parameters", "rotations", "meshes", "resources"]);
        if (r.runtimeSchemaVersion !== "1.0-minimal")
            throw new RangeError("Unsupported runtime schema");
        const s = vt(r.coordinates, ["space", "yAxis", "angleUnit", "float"]);
        if (s.space !== "normalized-canvas" || s.yAxis !== "up" || s.angleUnit !== "degrees" || s.float !== "binary32")
            throw new RangeError("Unsupported coordinates");
        const o = vt(r.render, ["color", "blend", "opacity"]);
        if (JSON.stringify(o.color) !== "[0.2,0.8,0.6,1]" || o.blend !== "normal" || o.opacity !== 1)
            throw new RangeError("Unsupported rendering feature");
        const n = vt(r.resources, ["textures", "motions", "expressions", "physics"]);
        if (ct(n.textures).length || ct(n.motions).length || ct(n.expressions).length || n.physics !== null)
            throw new RangeError("Resource capability not implemented");
        const i = ct(r.parameters, 256).map(u => { const d = vt(u, ["id", "min", "max", "defaultValue"]); return { id: Et(d.id), min: pt(d.min), max: pt(d.max), defaultValue: pt(d.defaultValue) }; }), a = ct(r.rotations, 256).map(u => { const d = vt(u, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]), f = vt(d.transform, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]); return { id: Et(d.id), parentId: Lr(d.parentId), angleParameterId: d.angleParameterId === null ? null : Et(d.angleParameterId), degreesPerUnit: pt(d.degreesPerUnit), transform: { angleDegrees: pt(f.angleDegrees), scale: pt(f.scale), flipX: Tr(f.flipX), flipY: Tr(f.flipY), ox: pt(f.ox), oy: pt(f.oy) } }; });
        let l = 0;
        const h = ct(r.meshes, 128).map(u => {
            const d = vt(u, ["id", "parentId", "axes", "forms", "indices"]), f = ct(d.axes, 8).map(k => { const A = vt(k, ["parameterId", "keys"]); return { parameterId: Et(A.parameterId), keys: ct(A.keys, 64).map(pt) }; }), m = ct(d.forms, 4096).map(k => {
                const A = ct(k, 131070).map(pt);
                if (l += A.length, l > 1e6)
                    throw new RangeError("Model coordinate budget");
                if (A.some(B => !Number.isFinite(Math.fround(B))))
                    throw new RangeError("Float32 overflow");
                return Float32Array.from(A);
            }), _ = ct(d.indices, 3e5).map(pt);
            if (_.some(k => !Number.isInteger(k) || k < 0 || k > 65535))
                throw new RangeError("Invalid uint16 index");
            return { id: Et(d.id), parentId: Lr(d.parentId), grid: Qe(f), forms: m, indices: Uint16Array.from(_) };
        }), c = { schemaVersion: 1, parameters: i, rotations: a, meshes: h };
        return qe(c), c;
    }
    async function Br(e) {
        if (e.parameters.some(n => n.kind !== void 0 || n.repeat !== void 0))
            throw new RangeError("Parameter kind/repeat metadata require A2DW; runtime export is not supported");
        if (e.parameters.some(n => n.name !== void 0))
            throw new RangeError("Parameter names require A2DW; runtime metadata export is not supported");
        if (e.deformPaths || e.viewAssets)
            throw new RangeError("Editor paths/view assets require A2DW; refuse lossy runtime export");
        if (e.authoring)
            throw new RangeError("Authoring runtime baking is not supported; save A2DW instead");
        if (e.p1Effects && !e.textures?.length)
            throw new RangeError("P1 effects require textured profile");
        if (e.textures?.length)
            return Eo(e);
        const r = jr(e);
        pi(r);
        const s = Ur.encode(JSON.stringify(r)), o = { format: Qt, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.0-minimal", entry: "model.json", requiredFeatures: [...qt, ...Mn(e)], files: [{ path: "model.json", bytes: s.length, sha256: await it(s) }] };
        return _t(St(new Map([["manifest.json", Ur.encode(JSON.stringify(o))], ["model.json", s]])), "A2DR");
    }
    async function Nr(e, r) {
        const s = ht(e);
        if (s.kind !== "A2DR")
            throw new RangeError("A2DW loader required");
        const o = await ut(s.zip, r), n = o.get("manifest.json");
        if (!n)
            throw new RangeError("Missing A2D manifest");
        if (hi(n).runtimeSchemaVersion === "1.0-textured")
            return Oo(e);
        const a = vt(hi(n), ["format", "kind", "editable", "version", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]);
        if (a.format !== "A2DEditor" && !Dn(a.format) || a.kind !== "runtime" || a.editable !== !1 || a.version !== 1 || a.runtimeSchemaVersion !== "1.0-minimal")
            throw new RangeError("Not supported A2D runtime (workspace ZIP is separate)");
        const l = ct(a.requiredFeatures, 32).map(Et);
        if (l.some(d => ![...qt, Cn].includes(d)))
            throw new RangeError("Unsupported required features");
        const h = ct(a.files, 128), c = new Set;
        for (const d of h) {
            const f = vt(d, ["path", "bytes", "sha256"]), m = Et(f.path);
            if (m === "manifest.json" || c.has(m))
                throw new RangeError("Duplicate/self manifest entry");
            c.add(m);
            const _ = o.get(m);
            if (!_ || _.length !== pt(f.bytes) || await it(_) !== Et(f.sha256))
                throw new RangeError("A2D size/SHA256 mismatch");
        }
        if (o.size !== c.size + 1 || a.entry !== "model.json" || h.length !== 1 || !c.has("model.json"))
            throw new RangeError("Runtime resource closure mismatch");
        const u = pi(hi(o.get("model.json")));
        if ([...l].sort().join("|") !== [...qt, ...Mn(u)].sort().join("|"))
            throw new RangeError("Feature closure mismatch");
        return u;
    }
    function Fo(e, r, s, o) {
        if (e.length > 256e3)
            throw new RangeError("Expression JSON budget");
        const n = JSON.parse(e);
        if (!n || !["a2deditor Expression", "A2D Expression"].includes(n.Type) || !Array.isArray(n.Parameters) || n.Parameters.length > 256 || Object.keys(n).some(a => !["Type", "FadeInTime", "FadeOutTime", "Parameters"].includes(a)))
            throw new RangeError("Invalid exp3");
        const i = { id: r, name: s, fadeIn: n.FadeInTime ?? 1, fadeOut: n.FadeOutTime ?? 1, parameters: n.Parameters.map(a => {
                if (!a || typeof a != "object" || Object.keys(a).some(l => !["Id", "Value", "Blend"].includes(l)))
                    throw new RangeError("Invalid exp3 parameter");
                return { parameterId: a.Id, value: a.Value, blend: a.Blend ?? "Add" };
            }) };
        return oi(i, o), i;
    }
    function Do(e, r) { return oi(e, r), JSON.stringify({ Type: "a2deditor Expression", FadeInTime: e.fadeIn, FadeOutTime: e.fadeOut, Parameters: e.parameters.map(s => ({ Id: s.parameterId, Value: s.value, Blend: s.blend })) }, null, 2); }
    const Pt = "web.legacy-document-v1";
    function zr(e) { return qe(e), JSON.parse(JSON.stringify({ version: 1, document: e }, (r, s) => s instanceof Float32Array ? { $legacyArray: "f32", values: Array.from(s) } : s instanceof Uint16Array ? { $legacyArray: "u16", values: Array.from(s) } : s instanceof Uint8Array ? { $legacyArray: "u8", values: Array.from(s) } : s)); }
    function Vr(e) {
        let r = 0, s = 0, o = 0;
        const n = (a, l) => {
            if (++r > 2e6 || l > 64)
                throw new RangeError("Legacy graph node budget");
            if (a === null || typeof a == "boolean")
                return a;
            if (typeof a == "number") {
                if (!Number.isFinite(a))
                    throw new RangeError("Invalid legacy number");
                return a;
            }
            if (typeof a == "string") {
                if (o += a.length * 2, o > 64 * 1024 * 1024)
                    throw new RangeError("Legacy graph byte budget");
                return a;
            }
            if (typeof a != "object")
                throw new RangeError("Invalid legacy value");
            if (Array.isArray(a)) {
                if (s += a.length, s > 2e6)
                    throw new RangeError("Legacy graph element budget");
                return a.map(c => n(c, l + 1));
            }
            if (Object.getPrototypeOf(a) !== Object.prototype && Object.getPrototypeOf(a) !== null)
                throw new RangeError("Invalid legacy object");
            const h = Object.create(null);
            for (const c of Object.keys(a)) {
                if (["__proto__", "constructor", "prototype"].includes(c))
                    throw new RangeError("Unsafe legacy key");
                const u = Object.getOwnPropertyDescriptor(a, c);
                if (!("value" in u))
                    throw new RangeError("Invalid legacy accessor");
                h[c] = n(u.value, l + 1);
            }
            if ("$legacyArray" in h) {
                if (Object.keys(h).length !== 2 || !Array.isArray(h.values))
                    throw new RangeError("Invalid legacy array");
                const c = h.values, u = h.$legacyArray;
                if (!["f32", "u16", "u8"].includes(u))
                    throw new RangeError("Invalid legacy array type");
                const d = u === "u8" ? 255 : 65535;
                if (!c.every(f => typeof f == "number" && Number.isFinite(f) && (u === "f32" ? Number.isFinite(Math.fround(f)) : Number.isInteger(f) && f >= 0 && f <= d)))
                    throw new RangeError("Invalid legacy array element");
                return u === "f32" ? Float32Array.from(c) : u === "u16" ? Uint16Array.from(c) : Uint8Array.from(c);
            }
            return h;
        }, i = n(e, 0);
        if (!i || Object.keys(i).length !== 2 || i.version !== 1 || !i.document)
            throw new RangeError("Unsupported legacy graph");
        return qe(i.document), i.document;
    }
    function Gr(e) {
        const r = new Set([Pt, "web.kotlin-physics-v1", "web.kotlin-swing-v1"]);
        if (e.requires !== void 0 && (!Array.isArray(e.requires) || e.requires.some(o => typeof o != "string" || !r.has(o))))
            throw new RangeError("Unsupported required runtime capability");
        if (e.extensions?.[Pt]?.document?.rigPhysics !== void 0 && (!Array.isArray(e.requires) || !e.requires.includes("web.kotlin-physics-v1")))
            throw new RangeError("Missing required physics capability");
    }
    function mi(e, r) {
        if (!Number.isFinite(r) || r <= 0)
            throw new RangeError("Invalid runtime pixel density");
        const s = r / e.canvas.pixelsPerUnit;
        if (s !== 1) {
            e.canvas.width *= s, e.canvas.height *= s, e.canvas.originX *= s, e.canvas.originY *= s, e.canvas.pixelsPerUnit = r;
            for (const o of e.deformers) {
                let n = o.parentId, i = !1;
                for (; n !== null;) {
                    const l = e.deformers.find(h => h.id === n);
                    if (!l)
                        break;
                    if (l.type === "rotation") {
                        i = !0;
                        break;
                    }
                    n = l.parentId;
                }
                const a = (o.blendShapes ?? []).flatMap(l => [l.reference, ...l.forms]);
                for (const l of a)
                    !i && l.scale !== void 0 && (l.scale *= s), o.parentId === null && (l.origin && (l.origin = l.origin.map(h => h * s)), l.controlPoints && (l.controlPoints = l.controlPoints.map(h => h * s)));
                if (!i)
                    for (const l of o.grid.cells)
                        l.form.scale !== void 0 && (l.form.scale *= s);
                if (o.parentId === null)
                    for (const l of o.grid.cells) {
                        const h = l.form;
                        h.origin && (h.origin = h.origin.map(c => c * s)), h.controlPoints && (h.controlPoints = h.controlPoints.map(c => c * s));
                    }
            }
            for (const o of e.drawables)
                if (o.parentId === null) {
                    o.positions = o.positions.map(n => n * s);
                    for (const n of o.blendShapes ?? [])
                        for (const i of n.forms)
                            i.vertexOffsets && (i.vertexOffsets = i.vertexOffsets.map(a => a * s));
                    for (const n of o.grid.cells)
                        n.form.vertexOffsets = n.form.vertexOffsets.map(i => i * s);
                }
        }
    }
    const $r = ["linear", "bezier", "stepped", "inverse-stepped"];
    function Pn(e, r, s = r) {
        if (!e || typeof e != "object" || Array.isArray(e) || s.some(o => !(o in e)) || Object.keys(e).some(o => !r.includes(o)))
            throw new RangeError("Unsupported motion3 fields");
        return e;
    }
    function Ot(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Invalid motion3 number");
        return e;
    }
    function Hr(e) {
        const r = Ot(e);
        if (r < 0 || r > 3600)
            throw new RangeError("Invalid motion fade");
        return r;
    }
    function Co(e, r, s) {
        const o = Pn(e, ["Version", "Meta", "Curves", "UserData", "FadeInTime", "FadeOutTime"], ["Version", "Meta", "Curves"]);
        if (o.Version !== 3)
            throw new RangeError("Motion3 version must be 3");
        const n = Pn(o.Meta, ["Duration", "Fps", "Loop", "AreBeziersRestricted", "CurveCount", "TotalSegmentCount", "TotalPointCount", "UserDataCount", "TotalUserDataSize"], ["Duration", "Fps", "Loop", "CurveCount", "TotalSegmentCount", "TotalPointCount"]);
        if (typeof n.Loop != "boolean" || Ot(n.Fps) < 1 || Ot(n.Fps) > 120 || n.AreBeziersRestricted !== void 0 && typeof n.AreBeziersRestricted != "boolean")
            throw new RangeError("Invalid motion3 metadata");
        const i = o.UserData ?? [];
        if (!Array.isArray(i) || i.length > 4096)
            throw new RangeError("Event budget");
        let a = 0, l = -1;
        const h = i.map(f => {
            const m = Pn(f, ["Time", "Value"]), _ = Ot(m.Time);
            if (_ < 0 || _ > Ot(n.Duration) || _ < l || typeof m.Value != "string")
                throw new RangeError("Invalid motion event");
            if (l = _, a += new TextEncoder().encode(m.Value).length, a > 65536)
                throw new RangeError("Event byte budget");
            return { time: _, value: m.Value };
        });
        if (n.UserDataCount !== void 0 && n.UserDataCount !== h.length || n.TotalUserDataSize !== void 0 && n.TotalUserDataSize !== a)
            throw new RangeError("Event inventory mismatch");
        if (!Array.isArray(o.Curves) || o.Curves.length > 256 || n.CurveCount !== o.Curves.length)
            throw new RangeError("Motion curve count");
        let c = 0, u = 0;
        const d = o.Curves.map(f => {
            const m = Pn(f, ["Target", "Id", "Segments", "FadeInTime", "FadeOutTime"], ["Target", "Id", "Segments"]);
            if (m.Target !== "Parameter" || typeof m.Id != "string" || !m.Id || !Array.isArray(m.Segments) || m.Segments.length < 2 || m.Segments.length > 28674)
                throw new RangeError("Unsupported motion3 curve");
            const _ = m.Segments.map(Ot);
            let k = 2;
            const A = (x, E) => ({ time: x, value: E, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }), B = [A(_[0], _[1])];
            for (u++; k < _.length;) {
                const x = _[k++];
                if (!Number.isInteger(x) || x < 0 || x > 3)
                    throw new RangeError("Unknown segment");
                const E = x === 1 ? 6 : 2;
                if (k + E > _.length)
                    throw new RangeError("Truncated motion segment");
                const M = B.at(-1), S = _[k + E - 2], I = _[k + E - 1], U = S - M.time;
                if (U <= 0)
                    throw new RangeError("Motion times must increase");
                M.interpolation = $r[x];
                const Z = A(S, I);
                if (x === 1) {
                    const W = (_[k] - M.time) / U, g = (S - _[k + 2]) / U;
                    if (W < 0 || W > 1 || g < 0 || g > 1)
                        throw new RangeError("Bezier handles outside segment");
                    M.outHandle = [W, _[k + 1] - M.value], Z.inHandle = [g, _[k + 3] - I];
                }
                if (B.push(Z), c++, u += x === 1 ? 3 : 1, k += E, B.length > 4096 || u > 196608)
                    throw new RangeError("Motion point budget");
            }
            const N = x => {
                const E = Ot(x);
                if (E < -1 || E > 3600)
                    throw new RangeError("Invalid curve fade");
                return E;
            };
            return { parameterId: m.Id, keys: B, ...m.FadeInTime !== void 0 ? { fadeIn: N(m.FadeInTime) } : {}, ...m.FadeOutTime !== void 0 ? { fadeOut: N(m.FadeOutTime) } : {} };
        });
        if (n.TotalSegmentCount !== c || n.TotalPointCount !== u)
            throw new RangeError("Motion segment inventory mismatch");
        return { id: r, name: s, duration: Ot(n.Duration), fps: Ot(n.Fps), loop: n.Loop, curves: d, ...o.FadeInTime !== void 0 ? { fadeIn: Hr(o.FadeInTime) } : {}, ...o.FadeOutTime !== void 0 ? { fadeOut: Hr(o.FadeOutTime) } : {}, ...h.length ? { events: h } : {} };
    }
    function Mo(e) {
        let r = 0, s = 0;
        const o = e.curves.map(n => {
            const i = n.keys[0], a = [i.time, i.value];
            s++;
            for (let l = 0; l < n.keys.length - 1; l++) {
                const h = n.keys[l], c = n.keys[l + 1], u = c.time - h.time, d = $r.indexOf(h.interpolation);
                a.push(d), d === 1 && a.push(h.time + h.outHandle[0] * u, h.value + h.outHandle[1], c.time - c.inHandle[0] * u, c.value + c.inHandle[1]), a.push(c.time, c.value), r++, s += d === 1 ? 3 : 1;
            }
            return { Target: "Parameter", Id: n.parameterId, Segments: a, ...n.fadeIn !== void 0 ? { FadeInTime: n.fadeIn } : {}, ...n.fadeOut !== void 0 ? { FadeOutTime: n.fadeOut } : {} };
        });
        return { Version: 3, ...e.fadeIn !== void 0 ? { FadeInTime: e.fadeIn } : {}, ...e.fadeOut !== void 0 ? { FadeOutTime: e.fadeOut } : {}, Meta: { Duration: e.duration, Fps: e.fps ?? 30, Loop: e.loop, AreBeziersRestricted: !1, CurveCount: o.length, TotalSegmentCount: r, TotalPointCount: s, UserDataCount: e.events?.length ?? 0, TotalUserDataSize: (e.events ?? []).reduce((n, i) => n + new TextEncoder().encode(i.value).length, 0) }, Curves: o, UserData: (e.events ?? []).map(n => ({ Time: n.time, Value: n.value })) };
    }
    async function Wr(e) {
        const r = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(e.get("model.json")));
        if (Gr(r), r.extensions?.[Pt])
            return Vr(r.extensions[Pt]);
        if (r.runtimeSchemaVersion !== "1.1-rig")
            throw new RangeError("Unsupported runtime model");
        const s = structuredClone(r.canvas), o = { width: r.canvas.width, height: r.canvas.height };
        mi(r, 1);
        const n = (f, m) => f ? [f[0], f[1], f[2]] : m, i = (f, m) => {
            const _ = Qe(f.axes), k = Array(_.cellCount);
            for (const A of f.cells) {
                const B = A.coordinate.reduce((N, x, E) => N + x * f.axes.slice(0, E).reduce((M, S) => M * S.keys.length, 1), 0);
                if (k[B])
                    throw new RangeError("Duplicate runtime grid cell");
                k[B] = Float32Array.from(A.form[m]);
            }
            if (k.some(A => !A) || f.cells.length !== _.cellCount)
                throw new RangeError("Incomplete runtime grid");
            return { grid: _, forms: k };
        }, a = f => f === "__a2dr_solid" ? "__a2dr_imported_solid" : f, l = await Promise.all(r.resources.textures.map(async (f) => {
            const m = e.get(f.path);
            if (!m)
                throw new RangeError("Missing runtime texture");
            return { id: a(f.id), ...await Cr(m) };
        })), h = r.deformers.map(f => {
            if (f.type !== "warp" && f.type !== "rotation")
                throw new RangeError("Unsupported runtime deformer");
            const m = Object.fromEntries(Object.entries(f).filter(([k]) => ["id", "parentId", "partId", "visible", "enabled", "type", "baseAngle", "rows", "columns", "bilinear", "grid"].includes(k))), _ = m.grid;
            for (const k of _.cells) {
                const { type: A, ...B } = k.form;
                if (A !== void 0 && A !== f.type)
                    throw new RangeError("Runtime deformer form type mismatch");
                for (const N of ["multiplyColor", "screenColor"]) {
                    const x = B[N];
                    Array.isArray(x) && x.length === 3 && (B[N] = [...x, N === "multiplyColor" ? 1 : 0]);
                }
                k.form = B;
            }
            if (Array.isArray(f.blendShapes)) {
                const k = f.blendShapes;
                Object.assign(m, { blendShapes: k.map((A, B) => ({ id: `${f.id}:${B}`, parameterId: A.parameterId, keys: A.keys, neutralIndex: A.keys.indexOf(A.neutralValue), forms: A.forms.map((N, x) => x === A.keys.indexOf(A.neutralValue) ? null : { ...Object.fromEntries(Object.entries(N).filter(([E]) => !["multiplyColor", "screenColor"].includes(E))), multiplyColor: n(N.multiplyColor, [1, 1, 1]), screenColor: n(N.screenColor, [0, 0, 0]) }), limits: (A.constraints ?? []).map(N => ({ parameterId: N.parameterId, points: N.keys.map(x => ({ value: x.key, weight: x.weight })) })) })) });
            }
            return m;
        }), c = r.drawables, u = { schemaVersion: 1, parameters: r.parameters.map(f => ({ id: f.id, min: f.minimum, max: f.maximum, defaultValue: f.default, repeat: f.repeat, kind: f.type === "BLEND_SHAPE" ? "blend_shape" : "normal" })), rotations: [], textures: l, meshes: c.map(f => ({ id: f.id, parentId: null, textureId: a(f.textureId), uvs: Float32Array.from(f.uvs), indices: Uint16Array.from(f.indices), ...(() => { const m = i(f.grid, "vertexOffsets"); return { grid: m.grid, forms: m.forms.map(_ => Float32Array.from(_, (k, A) => k + f.positions[A])) }; })() })), authoring: { canvas: o, layers: [], bones: [], nativeCascade: { coordinateSpace: "cubism-y-down", runtimeCanvas: s, ...r.renderGroups ? { renderGroups: r.renderGroups } : {}, ...r.ownershipOnlyParts !== void 0 ? { ownershipOnlyParts: r.ownershipOnlyParts } : {}, deformers: h, bindings: c.map(f => ({ meshId: f.id, parentId: f.parentId })) }, parts: r.parts.map(f => ({ id: f.id, name: f.id, parentId: f.parentId, visible: f.visible ?? !0, opacity: f.opacity ?? 1, ...f.drawOrder !== void 0 ? { drawOrder: f.drawOrder } : {}, offscreen: f.groupMode !== "pass-through", groupMode: f.groupMode ?? "isolated", ...f.enabled !== void 0 ? { enabled: f.enabled } : {} })), masks: c.map(f => ({ meshId: f.id, maskedBy: f.maskedBy ?? [], invert: f.invertMask ?? !1, culling: f.culling ?? !1 })), appearances: c.map(f => ({ meshId: f.id, partId: f.partId, visible: f.visible, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: f.blendMode === 1 ? "additive" : f.blendMode === 2 ? "multiplicative" : "normal" })), appearanceForms: c.map(f => ({ meshId: f.id, axes: f.grid.axes, forms: [...f.grid.cells].sort((m, _) => { const k = A => A.coordinate.reduce((B, N, x) => B + N * f.grid.axes.slice(0, x).reduce((E, M) => E * M.keys.length, 1), 0); return k(m) - k(_); }).map(m => ({ opacity: m.form.opacity, drawOrder: m.form.drawOrder, multiply: n(m.form.multiplyColor, [1, 1, 1]), screen: n(m.form.screenColor, [0, 0, 0]) })) })), partForms: r.parts.filter(f => f.grid).map(f => ({ partId: f.id, axes: f.grid.axes, forms: [...f.grid.cells].sort((m, _) => { const k = A => A.coordinate.reduce((B, N, x) => B + N * f.grid.axes.slice(0, x).reduce((E, M) => E * M.keys.length, 1), 0); return k(m) - k(_); }).map(m => ({ opacity: m.form.opacity, multiply: n(m.form.multiplyColor, [1, 1, 1]), screen: n(m.form.screenColor, [0, 0, 0]) })) })), glues: (r.glues ?? []).map(f => ({ id: f.id, meshA: f.meshA, meshB: f.meshB, intensity: f.grid.cells[0].form.intensity, pairs: f.pairs.map(m => ({ a: m.indexA, b: m.indexB, weightA: m.weightA, weightB: m.weightB })) })), objectBlendShapes: [] } }, d = [];
        for (const [f, m] of [["mesh", r.drawables], ["part", r.parts], ["glue", r.glues ?? []]])
            for (const _ of m)
                for (const [k, A] of (_.blendShapes ?? []).entries()) {
                    const B = A.forms.map(N => {
                        const x = {};
                        for (const E of ["opacity", "drawOrder", "intensity"])
                            typeof N[E] == "number" && Object.assign(x, { [E]: N[E] });
                        return Array.isArray(N.multiplyColor) && Object.assign(x, { multiply: N.multiplyColor.slice(0, 3) }), Array.isArray(N.screenColor) && Object.assign(x, { screen: N.screenColor.slice(0, 3) }), Array.isArray(N.vertexOffsets) && Object.assign(x, { positions: N.vertexOffsets.map((E, M) => E + _.positions[M]) }), x;
                    });
                    d.push({ id: `${f}:${_.id}:${k}`, target: { kind: f, id: _.id }, binding: { parameterId: A.parameterId, keys: A.keys, neutralIndex: A.keys.indexOf(A.neutralValue), forms: B.map((N, x) => A.keys[x] === A.neutralValue ? null : N), limits: (A.constraints ?? []).map(N => ({ parameterId: N.parameterId, points: N.keys.map(x => ({ value: x.key, weight: x.weight })) })) } });
                }
        return u.authoring.objectBlendShapes = d, u.authoring.motions = (r.resources.motions ?? []).map((f, m) => {
            const _ = e.get(f.path);
            if (!_)
                throw new RangeError("Missing motion resource");
            return Co(JSON.parse(new TextDecoder().decode(_)), f.id ?? `motion-${m}`, f.group ?? f.id ?? `Motion ${m + 1}`);
        }), u.authoring.expressions = (r.resources.expressions ?? []).map((f, m) => {
            const _ = e.get(f.path);
            if (!_)
                throw new RangeError("Missing expression resource");
            return Fo(new TextDecoder("utf-8", { fatal: !0 }).decode(_), f.id ?? `expression-${m}`, f.name ?? f.id ?? `Expression ${m + 1}`, u);
        }), qe(u), u;
    }
    function Po(e) {
        if (!e.bilinear)
            return null;
        const [r, s, o, n] = e.bounds;
        let i;
        const a = [], l = (h, c) => Math.abs(h - c) <= 1e-10 * Math.max(1, Math.abs(h), Math.abs(c));
        for (const h of e.forms) {
            const c = (h[e.cols * 2] - h[0]) / o, u = (h[e.cols * 2 + 1] - h[1]) / o, d = Math.hypot(c, u);
            if (d <= 1e-8)
                return null;
            const f = [c / d, u / d];
            if (i && (!l(f[0], i[0]) || !l(f[1], i[1])))
                return null;
            i = f;
            const m = h[0] - c * r + u * s, _ = h[1] - u * r - c * s;
            for (let k = 0; k <= e.rows; k++)
                for (let A = 0; A <= e.cols; A++) {
                    const B = r + o * A / e.cols, N = s + n * k / e.rows, x = 2 * (k * (e.cols + 1) + A);
                    if (!l(h[x], c * B - u * N + m) || !l(h[x + 1], u * B + c * N + _))
                        return null;
                }
            a.push({ angle: Math.atan2(u, c) * 180 / Math.PI, origin: [m, _], scale: d });
        }
        return a;
    }
    function gn(e) {
        const r = e.authoring?.warps ?? [];
        if (!r.length || e.authoring?.swings?.length || e.authoring?.skins?.length || e.authoring?.bones?.length)
            return null;
        const s = r.map(o => ({ warp: o, forms: Po(o) }));
        return s.every(o => o.forms !== null) ? s : null;
    }
    function Zt(e) {
        const r = e.authoring;
        if (!r?.skins?.length || r.warps?.length || r.swings?.length || r.glues?.length || r.masks?.length || r.parts?.length || r.appearanceForms?.length || r.appearances?.length || r.layers.length || r.bones.some(x => x.drawableIds.length > 0) || r.skins.some(x => x.mode !== "linear"))
            return null;
        if (e.rotations.some(x => x.transform.scale < 0))
            return Zt({ ...e, rotations: e.rotations.map(x => x.transform.scale < 0 ? { ...x, transform: { ...x.transform, scale: -x.transform.scale, flipX: !x.transform.flipX, flipY: !x.transform.flipY } } : x) });
        if (e.rotations.some(x => !x.transform || x.transform.scale <= 0 || ![x.transform.ox, x.transform.oy, x.transform.scale, x.transform.angleDegrees, x.degreesPerUnit].every(Number.isFinite)) || r.bones.some(x => { const E = e.parameters.find(M => M.id === x.parameterId); return Math.min(E.min * x.direction, E.max * x.direction) < x.minAngle || Math.max(E.min * x.direction, E.max * x.direction) > x.maxAngle; }))
            return null;
        const s = new Map, o = x => {
            const E = s.get(x);
            if (E !== void 0)
                return E;
            const M = r.bones.find(I => I.id === x), S = JSON.stringify([M.parentId === null ? null : o(M.parentId), M.parameterId, M.direction, M.head]);
            return s.set(x, S), S;
        };
        if (!r.skins.some(x => { const E = new Set(x.vertices.flatMap(M => M.filter(S => S.weight > 0).map(S => o(S.boneId)))); return E.size > 1 || E.size === 1 && x.vertices.some(M => !M.some(S => S.weight > 0)); }) || r.skins.reduce((x, E) => x + new Set(E.vertices.flatMap(M => M.filter(S => S.weight > 0).map(S => S.boneId))).size, 0) + e.meshes.length > 128)
            return null;
        const a = [], l = [...e.meshes], h = [...r.skins], c = [...r.layers], u = [], d = new Set([...e.meshes.map(x => x.id), ...r.bones.map(x => x.id), ...e.rotations.map(x => x.id), ...e.parameters.map(x => x.id)]);
        let f = 0;
        const m = () => {
            let x;
            do
                x = `__lbs_${f++}`;
            while (d.has(x));
            return d.add(x), x;
        };
        for (const x of r.skins) {
            const E = e.meshes.find(I => I.id === x.meshId), M = [...new Set(x.vertices.flatMap(I => I.filter(U => U.weight > 0).map(U => U.boneId)))];
            if (!M.length)
                continue;
            h.splice(h.findIndex(I => I.meshId === E.id), 1);
            const S = x.vertices.map(I => I.some(U => U.weight > 0) ? 0 : 1);
            for (const I of M) {
                const U = m();
                l.push({ ...E, id: U });
                for (const W of r.objectBlendShapes ?? [])
                    W.target.kind === "mesh" && W.target.id === E.id && a.push({ ...W, id: m(), target: { kind: "mesh", id: U } });
                c.push({ id: m(), name: "Native linear skin helper", parentId: null, kind: "raster", visible: !0, opacity: 0, bounds: [0, 0, 1, 1], meshId: U }), h.push({ meshId: U, mode: "linear", vertices: x.vertices.map(() => [{ boneId: I, weight: 1 }]) });
                const Z = x.vertices.flatMap((W, g) => { const O = W.filter(C => C.boneId === I).reduce((C, V) => C + V.weight, 0); return O ? (S[g] = S[g] + O, [{ a: g, b: g, weightA: O / S[g], weightB: 0 }]) : []; });
                Z.length && u.push({ id: m(), meshA: E.id, meshB: U, intensity: 1, pairs: Z });
            }
        }
        if (!e.rotations.length && !r.objectBlendShapes?.length)
            return { ...e, meshes: l, authoring: { ...r, layers: c, skins: h, glues: u } };
        const _ = [], k = new Map, A = x => {
            const E = k.get(x);
            if (E)
                return E;
            const M = r.bones.find(U => U.id === x), S = r.bones.find(U => U.id === M.parentId), I = m();
            return _.push({ id: I, parentId: S ? A(S.id) : null, angleParameterId: M.parameterId, degreesPerUnit: M.direction, transform: { ox: M.head[0] - (S?.head[0] ?? 0), oy: M.head[1] - (S?.head[1] ?? 0), angleDegrees: 0, scale: 1, flipX: !1, flipY: !1 } }), k.set(x, I), I;
        }, B = (x, E) => { const M = e.rotations.find(U => U.id === x), S = r.bones.find(U => U.id === E), I = m(); return _.push({ ...M, id: I, parentId: M.parentId !== null ? B(M.parentId, E) : S ? A(S.id) : null, transform: { ...M.transform, ox: M.transform.ox - (M.parentId === null ? S?.head[0] ?? 0 : 0), oy: M.transform.oy - (M.parentId === null ? S?.head[1] ?? 0 : 0) } }), I; }, N = l.map(x => { const M = h.find(I => I.meshId === x.id)?.vertices.flat().find(I => I.weight > 0)?.boneId ?? null, S = r.bones.find(I => I.id === M); return x.parentId !== null ? { ...x, parentId: B(x.parentId, M) } : { ...x, parentId: S ? A(S.id) : null, forms: S ? x.forms.map(I => Float32Array.from(I, (U, Z) => U - S.head[Z % 2])) : x.forms }; });
        return _.length > 128 || u.length > 128 ? null : { ...e, meshes: N, rotations: _, authoring: { ...r, bones: [], skins: [], chains: [], layers: c, glues: u, objectBlendShapes: [...r.objectBlendShapes ?? [], ...a].map(x => {
                    if (x.target.kind !== "mesh")
                        return x;
                    const E = l.find(S => S.id === x.target.id), M = N.find(S => S.id === x.target.id);
                    return { ...x, binding: { ...x.binding, forms: x.binding.forms.map(S => S?.positions ? { ...S, positions: S.positions.map((I, U) => I + M.forms[0][U] - E.forms[0][U]) } : S) } };
                }) } };
    }
    function en(e) {
        const r = e.authoring;
        if (!r?.skins?.length || r.warps?.length || r.swings?.length || r.glues?.length || r.masks?.length || r.parts?.length || r.layers.length || r.appearances?.length || r.appearanceForms?.length || r.bones.some(c => c.drawableIds.length) || r.skins.some(c => c.mode !== "joint-angle"))
            return null;
        const s = [...e.rotations], o = [...e.meshes], n = [...r.layers], i = [...r.glues ?? []], a = new Set([...e.rotations.map(c => c.id), ...e.meshes.map(c => c.id), ...r.bones.map(c => c.id)]);
        let l = 0;
        const h = () => {
            let c;
            do
                c = `__joint_${l++}`;
            while (a.has(c));
            return a.add(c), c;
        };
        for (const c of r.skins) {
            const u = e.meshes.find(f => f.id === c.meshId), d = new Map;
            for (const [f, m] of c.vertices.entries()) {
                if (!m.length)
                    continue;
                if (m.length > 2)
                    return null;
                const _ = m[m.length - 1], k = r.bones.find(E => E.id === _.boneId);
                if (m.length === 2 && k.parentId !== m[0].boneId)
                    return null;
                const A = m.reduce((E, M) => E + M.weight, 0);
                if (!(A > 0))
                    return null;
                const B = m.length === 1 ? 1 : _.weight / A, N = JSON.stringify([k.id, B]), x = d.get(N) ?? { childId: k.id, fraction: B, vertices: [] };
                x.vertices.push(f), d.set(N, x);
            }
            for (const f of d.values()) {
                const m = r.bones.find(E => E.id === f.childId), _ = [m];
                let k = r.bones.find(E => E.id === m.parentId);
                for (; k;)
                    _.unshift(k), k = r.bones.find(E => E.id === k.parentId);
                let A = null, B = [0, 0];
                for (const E of _) {
                    const M = h();
                    s.push({ id: M, parentId: A, angleParameterId: E.parameterId, degreesPerUnit: E.direction * (E === m ? f.fraction : 1), transform: { angleDegrees: 0, scale: 1, flipX: !1, flipY: !1, ox: E.head[0] - B[0], oy: E.head[1] - B[1] } }), A = M, B = E.head;
                }
                let N = A;
                if (u.parentId !== null) {
                    const E = h();
                    s.push({ id: E, parentId: N, angleParameterId: null, degreesPerUnit: 0, transform: { angleDegrees: 0, scale: 1, flipX: !1, flipY: !1, ox: -m.head[0], oy: -m.head[1] } }), N = E;
                    const M = [];
                    let S = e.rotations.find(I => I.id === u.parentId);
                    for (; S;)
                        M.push(S), S = e.rotations.find(I => I.id === S.parentId);
                    for (const I of M.reverse()) {
                        const U = h();
                        s.push({ ...I, id: U, parentId: N }), N = U;
                    }
                }
                const x = { ...u, parentId: N, forms: u.parentId === null ? u.forms.map(E => Float32Array.from(E, (M, S) => M - m.head[S % 2])) : u.forms };
                if (f.vertices.length === c.vertices.length)
                    o[o.findIndex(E => E.id === u.id)] = x;
                else {
                    const E = h();
                    o.push({ ...x, id: E }), n.push({ id: h(), name: "Native joint-angle helper", parentId: null, kind: "raster", visible: !0, opacity: 0, bounds: [0, 0, 1, 1], meshId: E }), i.push({ id: h(), meshA: u.id, meshB: E, intensity: 1, pairs: f.vertices.map(M => ({ a: M, b: M, weightA: 1, weightB: 0 })) });
                }
            }
        }
        return o.length > 128 || s.length > 128 || i.length > 128 ? null : { ...e, meshes: o, rotations: s, authoring: { ...r, layers: n, glues: i, bones: [], skins: [], chains: [] } };
    }
    function Un(e) {
        const r = e.authoring;
        if (!r?.skins?.length)
            return null;
        const s = r.skins.filter(_ => _.mode !== "joint-angle"), o = r.skins.filter(_ => _.mode === "joint-angle");
        if (!s.length || !o.length)
            return null;
        const n = new Set(s.map(_ => _.meshId));
        if (s.every(_ => _.vertices.every(k => k.length === 1 && k[0].weight === 1)))
            return en({ ...e, authoring: { ...r, skins: r.skins.map(_ => n.has(_.meshId) ? { ..._, mode: "joint-angle" } : _) } });
        const a = Zt({ ...e, authoring: { ...r, skins: s.map(_ => ({ ..._, mode: "linear" })) } }), l = en({ ...e, authoring: { ...r, skins: o } });
        if (!a || !l)
            return null;
        const h = new Set(e.meshes.map(_ => _.id)), c = new Set(s.map(_ => _.meshId)), u = new Set(o.map(_ => _.meshId)), d = e.meshes.map(_ => c.has(_.id) ? a.meshes.find(k => k.id === _.id) : u.has(_.id) ? l.meshes.find(k => k.id === _.id) : _);
        d.push(...a.meshes.filter(_ => !h.has(_.id)), ...l.meshes.filter(_ => !h.has(_.id)));
        const f = new Set(e.rotations.map(_ => _.id)), m = [...e.rotations, ...a.rotations.filter(_ => !f.has(_.id)), ...l.rotations.filter(_ => !f.has(_.id))];
        return d.length > 128 || m.length > 128 || new Set(d.map(_ => _.id)).size !== d.length || new Set(m.map(_ => _.id)).size !== m.length ? null : { ...e, meshes: d, rotations: m, authoring: { ...r, bones: [], skins: [], layers: [...a.authoring.layers, ...l.authoring.layers], glues: [...a.authoring.glues ?? [], ...l.authoring.glues ?? []] } };
    }
    function Xr(e) {
        const r = e.authoring;
        if (!r?.skins?.length || r.warps?.length || r.swings?.length || r.bones.some(l => l.drawableIds.length) || !(r.layers.length || r.parts?.length || r.masks?.length || r.appearances?.length || r.appearanceForms?.length || r.glues?.length))
            return null;
        const o = { ...e, authoring: { ...r, layers: [], parts: [], masks: [], appearances: [], appearanceForms: [], glues: [] } }, n = Un(o) ?? Zt(o) ?? en(o);
        if (!n)
            return null;
        const i = new Set(e.meshes.map(l => l.id)), a = { ...n, meshes: n.meshes.map(l => i.has(l.id) ? l : { ...l, indices: Uint16Array.of(0, 0, 0) }), authoring: { ...r, bones: n.authoring.bones, skins: n.authoring.skins, chains: [], layers: [...r.layers, ...n.authoring.layers], glues: [...n.authoring.glues ?? [], ...r.glues ?? []] } };
        try {
            return qe(a), a;
        }
        catch {
            return null;
        }
    }
    function qr(e) {
        const r = e.authoring;
        if (!r?.skins?.length || !r.warps?.length || r.swings?.length || !gn({ ...e, authoring: { ...r, bones: [], skins: [] } }))
            return null;
        const s = { ...e, authoring: { ...r, warps: [] } }, o = Xr(s) ?? Un(s) ?? Zt(s) ?? en(s);
        if (!o || o.authoring?.bones.length || o.authoring?.skins?.length)
            return null;
        const n = new Map(e.meshes.map(i => [i.id, i.id]));
        for (const i of o.authoring.glues ?? []) {
            const a = n.get(i.meshA);
            if (!e.meshes.some(l => l.id === i.meshB)) {
                if (!a || n.has(i.meshB))
                    return null;
                n.set(i.meshB, a);
            }
        }
        return { ...o, authoring: { ...o.authoring, warps: r.warps.map(i => ({ ...i, meshIds: o.meshes.filter(a => i.meshIds.includes(n.get(a.id) ?? a.id)).map(a => a.id) })) } };
    }
    const Zr = (e, r) => r ? Zr(r, e % r) : e < 0n ? -e : e;
    function It(e, r = 1n) {
        if (!r)
            throw new RangeError("Zero denominator");
        const s = Zr(e, r) * (r < 0n ? -1n : 1n);
        return [e / s, r / s];
    }
    function Ze(e) {
        if (!Number.isFinite(e))
            throw new RangeError("Non-finite proof input");
        if (!e)
            return [0n, 1n];
        const r = new DataView(new ArrayBuffer(8));
        r.setFloat64(0, e);
        const s = r.getBigUint64(0), o = Number(s >> 52n & 2047n), n = (s & (1n << 52n) - 1n) + (o ? 1n << 52n : 0n), i = (o || 1) - 1075, a = s >> 63n ? -1n : 1n;
        return i >= 0 ? It(a * (n << BigInt(i))) : It(a * n, 1n << BigInt(-i));
    }
    const tt = (e, r) => It(e[0] * r[1] + r[0] * e[1], e[1] * r[1]), Rt = (e, r) => It(e[0] * r[0], e[1] * r[1]), yn = e => [-e[0], e[1]], Tn = (e, r) => Rt(e, It(r[1], r[0])), rt = (e, r) => { const s = e[0] * r[1] - r[0] * e[1]; return s < 0n ? -1 : s > 0n ? 1 : 0; }, gi = e => e.join(","), wn = (e, r) => new Map(e[0] ? [[gi(Array(r).fill(0)), e]] : []);
    function Ln(e, r) { const s = Array(r).fill(0); return s[e] = 1, new Map([[gi(s), [1n, 1n]]]); }
    function dt(e, r) {
        const s = new Map(e);
        for (const [o, n] of r) {
            const i = tt(s.get(o) ?? [0n, 1n], n);
            i[0] ? s.set(o, i) : s.delete(o);
        }
        return s;
    }
    const jn = (e, r) => new Map([...e].flatMap(([s, o]) => r[0] ? [[s, Rt(o, r)]] : []));
    function Ft(e, r) {
        let s = new Map;
        for (const [o, n] of e) {
            const i = o.split(",").map(Number);
            for (const [a, l] of r) {
                const h = a.split(",").map(Number);
                s = dt(s, new Map([[gi(i.map((c, u) => c + h[u])), Rt(n, l)]]));
            }
        }
        return s;
    }
    function Yr(e, r) {
        let s = [0n, 1n];
        for (const [o, n] of e) {
            let i = n;
            o.split(",").forEach((a, l) => {
                for (let h = 0; h < Number(a); h++)
                    i = Rt(i, r[l]);
            }), s = tt(s, i);
        }
        return s;
    }
    const Ut = [1n, 1n], Bn = [0n, 1n], mt = (e, r) => dt(e, jn(r, [-1n, 1n]));
    function Nn(e) {
        let r = [[]];
        for (const s of e)
            r = s.keys.flatMap((o, n) => r.map(i => [...i, n]));
        return r;
    }
    function Uo(e, r, s) {
        let o = [{ index: 0, weight: Ut }], n = 1;
        for (const i of e.axes) {
            const a = r[s.findIndex(h => h.parameterId === i.parameterId)];
            let l = 0;
            for (; l + 1 < i.keys.length && rt(a, Ze(i.keys[l + 1])) >= 0;)
                l++;
            if (l === i.keys.length - 1 || rt(a, Ze(i.keys[0])) <= 0)
                rt(a, Ze(i.keys[0])) <= 0 && (l = 0), o = o.map(h => ({ index: h.index + l * n, weight: h.weight }));
            else {
                const h = Tn(tt(a, yn(Ze(i.keys[l]))), tt(Ze(i.keys[l + 1]), yn(Ze(i.keys[l]))));
                o = o.flatMap(c => [{ index: c.index + l * n, weight: Rt(c.weight, tt(Ut, yn(h))) }, { index: c.index + (l + 1) * n, weight: Rt(c.weight, h) }]);
            }
            n *= i.keys.length;
        }
        return e.forms[0].map((i, a) => o.reduce((l, h) => tt(l, Rt(h.weight, Ze(e.forms[h.index][a]))), Bn));
    }
    function Kr(e, r, s) {
        const o = s.length + 2, n = s.map(() => ({ parameterId: "", keys: [0, 1] })), i = e.forms[0].map(() => wn(Bn, o));
        for (const a of Nn(n)) {
            const l = a.map((u, d) => Ze(s[d].keys[Math.min(r[d] + u, s[d].keys.length - 1)])), h = Uo(e, l, s);
            let c = wn(Ut, o);
            a.forEach((u, d) => { c = Ft(c, u ? Ln(d + 2, o) : mt(wn(Ut, o), Ln(d + 2, o))); }), h.forEach((u, d) => { i[d] = dt(i[d], jn(c, u)); });
        }
        return i;
    }
    function Jr(e, r, s, o, n, i, a) { const l = (h, c, u) => e[2 * ((s + c) * (r + 1) + o + h) + u]; return [0, 1].map(h => { const c = l(0, 0, h), u = l(1, 0, h), d = l(0, 1, h), f = l(1, 1, h); return a === 0 ? dt(c, dt(Ft(mt(u, c), n), Ft(mt(d, c), i))) : a === 1 ? dt(dt(u, d), dt(jn(f, [-1n, 1n]), dt(Ft(mt(f, d), n), Ft(mt(f, u), i)))) : dt(c, dt(Ft(mt(u, c), n), dt(Ft(mt(d, c), i), Ft(dt(mt(f, u), mt(c, d)), Ft(n, i))))); }); }
    function To(e, r) { return e.every((s, o) => mt(s, r[o]).size === 0); }
    function Lo(e, r) { return e.every(s => [...s.keys()].every(o => { const n = o.split(",").map(Number); return n.every(i => i <= 1) && (r || n[0] + n[1] <= 1); })); }
    function jo(e) {
        const r = Number(e[0]) / Number(e[1]);
        if (!Number.isFinite(r) || rt(Ze(r), e))
            throw new Error("Synthetic control point not exactly representable as a JS number");
        return r;
    }
    function Bo(e, r, s) {
        const o = n => ({ ok: !1, reason: n });
        try {
            if (e.parentId !== r.id)
                return o("Not a direct parent edge");
            for (const f of [e, r]) {
                if (!Number.isInteger(f.cols) || !Number.isInteger(f.rows) || f.cols < 1 || f.rows < 1 || f.cols * f.rows > 256 || f.bounds.some(_ => !Number.isFinite(_)) || f.bounds[2] <= 0 || f.bounds[3] <= 0)
                    return o("Invalid or oversized spatial grid");
                if (new Set(f.axes.map(_ => _.parameterId)).size !== f.axes.length || f.axes.some(_ => !_.keys.length || _.keys.some((k, A) => !Number.isFinite(k) || A > 0 && k <= _.keys[A - 1])))
                    return o("Invalid parameter axes");
                const m = f.axes.reduce((_, k) => _ * k.keys.length, 1);
                if (f.forms.length !== m || f.forms.some(_ => _.length !== (f.cols + 1) * (f.rows + 1) * 2 || _.some(k => !Number.isFinite(k))))
                    return o("Invalid forms");
            }
            const [n, i, a, l] = e.bounds;
            if (s.some(f => !Number.isFinite(f)) || s[2] < 0 || s[3] < 0 || s[0] < n || s[1] < i || rt(tt(Ze(s[0]), Ze(s[2])), tt(Ze(n), Ze(a))) > 0 || rt(tt(Ze(s[1]), Ze(s[3])), tt(Ze(i), Ze(l))) > 0)
                return o("Child input may extrapolate");
            const h = [];
            for (const f of [...e.axes, ...r.axes]) {
                const m = h.findIndex(_ => _.parameterId === f.parameterId);
                m < 0 ? h.push(f) : h[m] = { parameterId: f.parameterId, keys: [...new Set([...h[m].keys, ...f.keys])].sort((_, k) => _ - k) };
            }
            if (h.length > 4 || h.reduce((f, m) => f * m.keys.length, 1) > 4096)
                return o("Composition parameter budget");
            const c = h.length + 2, u = Nn(h.map(f => ({ ...f, keys: f.keys.length > 1 ? f.keys.slice(0, -1) : f.keys }))), d = Array(h.reduce((f, m) => f * m.keys.length, 1));
            for (const f of u) {
                const m = Kr(e, f, h), _ = Kr(r, f, h), k = [];
                for (let A = 0; A < e.rows; A++)
                    for (let B = 0; B < e.cols; B++)
                        for (const N of e.bilinear ? [null] : [0, 1]) {
                            const x = Jr(m, e.cols, A, B, Ln(0, c), Ln(1, c), N), E = N === null ? [[0, 0], [1, 0], [0, 1], [1, 1]] : N === 0 ? [[0, 0], [1, 0], [0, 1]] : [[1, 0], [0, 1], [1, 1]], M = [];
                            for (const O of Nn(h.map(() => ({ parameterId: "", keys: [0, 1] }))))
                                for (const C of E)
                                    M.push(x.map(V => Yr(V, [...C, ...O].map(Ze))));
                            const [S, I, U, Z] = r.bounds;
                            for (const O of M)
                                if (rt(O[0], Ze(S)) < 0 || rt(O[1], Ze(I)) < 0 || rt(O[0], tt(Ze(S), Ze(U))) > 0 || rt(O[1], tt(Ze(I), Ze(Z))) > 0)
                                    return o("Child output may extrapolate parent");
                            let W;
                            const g = [];
                            for (let O = 0; O < r.rows; O++)
                                for (let C = 0; C < r.cols; C++) {
                                    const V = (fe, Q, re, me, oe) => mt(jn(mt(fe, wn(Ze(Q), c)), Tn(It(BigInt(me)), Ze(re))), wn(It(BigInt(oe)), c)), q = V(x[0], S, U, r.cols, C), J = V(x[1], I, Z, r.rows, O);
                                    for (const fe of r.bilinear ? [null] : [0, 1]) {
                                        const Q = M.every(re => { const me = tt(Rt(tt(re[0], yn(Ze(S))), Tn(It(BigInt(r.cols)), Ze(U))), It(BigInt(-C))), oe = tt(Rt(tt(re[1], yn(Ze(I))), Tn(It(BigInt(r.rows)), Ze(Z))), It(BigInt(-O))); return rt(me, Bn) >= 0 && rt(me, Ut) <= 0 && rt(oe, Bn) >= 0 && rt(oe, Ut) <= 0 && (fe === null || (fe === 0 ? rt(tt(me, oe), Ut) <= 0 : rt(tt(me, oe), Ut) >= 0)); });
                                        g.push({ value: Jr(_, r.cols, O, C, q, J, fe), contains: Q });
                                    }
                                }
                            if (W = g.find(O => O.contains)?.value, !W && g.every(O => To(O.value, g[0].value)) && (W = g[0].value), !W)
                                return o("Unproved parent cell/triangle crossing");
                            if (!Lo(W, e.bilinear))
                                return o("Composition exceeds spatial or parameter degree");
                            k.push(W);
                        }
                for (const A of Nn(h.map(() => ({ parameterId: "", keys: [0, 1] })))) {
                    const B = A.map((I, U) => Math.min(f[U] + I, h[U].keys.length - 1));
                    let N = 0, x = 1;
                    B.forEach((I, U) => { N += I * x, x *= h[U].keys.length; });
                    const E = Array((e.cols + 1) * (e.rows + 1) * 2);
                    let M = 0;
                    for (let I = 0; I < e.rows; I++)
                        for (let U = 0; U < e.cols; U++)
                            for (const Z of e.bilinear ? [null] : [0, 1]) {
                                const W = k[M++], g = Z === null ? [[0, 0], [1, 0], [0, 1], [1, 1]] : Z === 0 ? [[0, 0], [1, 0], [0, 1]] : [[1, 0], [0, 1], [1, 1]];
                                for (const O of g)
                                    for (let C = 0; C < 2; C++) {
                                        const V = 2 * ((I + O[1]) * (e.cols + 1) + U + O[0]) + C, q = jo(Yr(W[C], [...O, ...A].map(Ze)));
                                        if (E[V] !== void 0 && E[V] !== q)
                                            return o("Inconsistent spatial seam");
                                        E[V] = q;
                                    }
                            }
                    if (E.some(I => I === void 0))
                        return o("Missing control point");
                    const S = E;
                    if (d[N] && d[N].some((I, U) => I !== S[U]))
                        return o("Inconsistent parameter seam");
                    d[N] = S;
                }
            }
            return { ok: !0, warp: { ...e, parentId: r.parentId, axes: h, forms: d }, parameterRegions: u.length, proof: "exact-rational-piecewise-polynomial" };
        }
        catch (n) {
            return o(n instanceof Error ? n.message : "Proof failed");
        }
    }
    function No(e, r, s) {
        if (s <= 0)
            return [];
        var o = e.keys;
        if (o.length < 2)
            return [];
        for (var n = 0; (n + 1 | 0) < o.length && o[n + 1 | 0] <= r;)
            n = n + 1 | 0;
        var i = (n + 1 | 0) < o.length ? o[n + 1 | 0] - o[n] : 0, a = r <= o[0] || (n + 1 | 0) >= o.length ? 0 : i > 0 ? (r - o[n]) / i : 0, l = [], h = (1 - a) * s;
        n !== e.neutralIndex && h > 0 && l.push({ index: n, weight: h });
        var c = a * s;
        return a > 0 && (n + 1 | 0) !== e.neutralIndex && c > 0 && l.push({ index: n + 1 | 0, weight: c }), l;
    }
    function zo(e, r) {
        var s = 1;
        e: for (const m of e) {
            var o = m.points;
            if (o.length === 0)
                continue e;
            var n = r(m.parameterId), i;
            if (n <= o[0].value)
                i = o[0].weight;
            else if (n >= o[o.length - 1].value)
                i = o[o.length - 1].weight;
            else {
                for (var a = 0; (a + 1 | 0) < o.length && o[a + 1 | 0].value <= n;)
                    a = a + 1 | 0;
                var l = o[a], h = o[a + 1 | 0], c = h.value - l.value, u;
                if (c > 0) {
                    var d = (n - l.value) / c;
                    u = l.weight + d * (h.weight - l.weight);
                }
                else
                    u = l.weight;
                i = u;
            }
            var f = i;
            f < s && (s = f);
        }
        return s;
    }
    const Yt = .001, Vo = .0015;
    function Go(e, r) {
        const s = r, o = e.length;
        if (o === 0)
            return { index: 0, fraction: 0 };
        const n = e[0];
        if (o === 1)
            return s > n - Yt && s < n + Yt ? { index: 0, fraction: 0 } : null;
        if (s < n - Yt || s >= e[o - 1] + Yt)
            return null;
        if (s < n + Yt)
            return { index: 0, fraction: 0 };
        let i = 1;
        for (; i < o && e[i] + Yt <= s;)
            i++;
        if (s <= e[i] - Yt) {
            const a = e[i] - e[i - 1];
            return { index: i - 1, fraction: a >= Vo ? (s - e[i - 1]) / a : 0 };
        }
        return { index: i, fraction: 0 };
    }
    const Qr = Math.fround;
    function At(e, r) {
        let s = [{ linearIndex: 0, weight: 1 }], o = 1;
        for (const n of e.axes) {
            const i = r[n.parameterId];
            if (i === void 0)
                throw new RangeError(`Missing parameter: ${n.parameterId}`);
            const a = Go(n.keys, i);
            if (!a)
                return null;
            if (a.fraction > 0) {
                const l = [];
                for (const h of s)
                    l.push({ linearIndex: h.linearIndex + a.index * o, weight: h.weight * (1 - a.fraction) }), l.push({ linearIndex: h.linearIndex + (a.index + 1) * o, weight: h.weight * a.fraction });
                s = l;
            }
            else
                s = s.map(l => ({ linearIndex: l.linearIndex + a.index * o, weight: l.weight }));
            o *= n.keys.length;
        }
        return s;
    }
    function Dt(e, r, s) {
        if (r.length !== e.cellCount || !r.length)
            throw new RangeError("Incomplete dense forms");
        const o = r[0].length;
        if (o % 2 || r.some(a => a.length !== o || a.some(l => !Number.isFinite(l))))
            throw new RangeError("Invalid position form");
        const n = At(e, s);
        if (!n)
            return null;
        const i = new Float32Array(o);
        for (const a of n) {
            const l = r[a.linearIndex];
            if (!l)
                throw new RangeError("Missing selected cell");
            for (let h = 0; h < o; h++)
                i[h] = Qr(i[h] + Qr(l[h] * a.weight));
        }
        if (i.some(a => !Number.isFinite(a)))
            throw new RangeError("Position sampling overflow");
        return i;
    }
    function es(e, r, s) { return No(e, r, zo(e.limits ?? [], o => s[o])); }
    const yi = (e, r) => e[r] ?? (r === "angleDegrees" ? 0 : 1), wi = (e, r, s) => e[r] ?? Array(s).fill(r === "multiplyColor" ? 1 : 0);
    function $o(e, r, s, o) {
        if (!e.blendShapes?.length)
            return r;
        const n = Qe(e.grid.axes), i = e.grid.cells, a = Array(n.cellCount);
        for (const u of i) {
            let d = 0, f = 1;
            for (let m = 0; m < u.coordinate.length; m++)
                d += u.coordinate[m] * f, f *= n.axes[m].keys.length;
            a[d] = u.form;
        }
        const l = u => Dt(n, a.map(d => Float32Array.of(yi(d, u), 0)), o)[0], h = (u, d) => Dt(n, a.map(f => Float32Array.from(wi(f, u, d))), o), c = { ...r };
        for (const u of e.blendShapes)
            for (const d of es(u, s[u.parameterId], s)) {
                const f = u.forms[d.index];
                if (f) {
                    for (const m of ["opacity", "angleDegrees", "scale"]) {
                        if (e.type === "warp" && m !== "opacity")
                            continue;
                        const _ = (yi(f, m) - l(m)) * d.weight;
                        c[m] = (c[m] ?? yi(r, m)) + _;
                    }
                    for (const [m, _] of [["origin", 2], ["controlPoints", e.type === "warp" ? 2 * (e.rows + 1) * (e.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (e.type === "warp" && m === "origin" || e.type === "rotation" && m === "controlPoints")
                            continue;
                        const k = h(m, _), A = wi(f, m, _), B = wi(c, m, _);
                        c[m] = Array.from({ length: _ }, (N, x) => m.endsWith("Color") && x === 3 ? B[x] : B[x] + (A[x] - k[x]) * d.weight);
                    }
                }
            }
        c.opacity = Math.max(0, Math.min(1, c.opacity ?? 1));
        for (const u of ["multiplyColor", "screenColor"])
            c[u] && (c[u] = c[u].map(d => Math.max(0, Math.min(1, d))));
        return c;
    }
    const ts = e => Math.min(1, Math.max(0, e));
    function Ho(e, r) {
        return Object.fromEntries(e.parameters.map(s => {
            const o = r[s.id] ?? s.defaultValue;
            if (!Number.isFinite(o))
                throw new RangeError("Invalid object blend input");
            return [s.id, Math.fround(Math.max(s.min, Math.min(s.max, o)))];
        }));
    }
    function ns(e, r, s) {
        const o = e.authoring?.parts ?? [], n = o.find(a => a.id === r);
        if (!n)
            throw new RangeError("Missing Part");
        if (n.drawOrder !== void 0)
            return n.drawOrder;
        const i = e.meshes.filter(a => {
            let l = e.authoring?.appearances?.find(h => h.meshId === a.id)?.partId ?? null;
            for (; l !== null;) {
                if (l === r)
                    return !0;
                l = o.find(h => h.id === l)?.parentId ?? null;
            }
            return !1;
        }).map(a => tn(e, { kind: "mesh", id: a.id }, s).drawOrder);
        return i.length ? Math.min(...i) : 0;
    }
    function tn(e, r, s, o = !0) {
        const n = e.authoring;
        if (r.kind === "glue")
            return { intensity: (o ? ot(e, r)?.intensity : void 0) ?? n.glues.find(c => c.id === r.id).intensity };
        const i = r.kind === "part" ? n.parts.find(c => c.id === r.id) : void 0, a = n?.appearances?.find(c => c.meshId === r.id), l = { opacity: i?.opacity ?? a?.opacity ?? 1, multiply: a?.multiply ?? [1, 1, 1], screen: a?.screen ?? [0, 0, 0] };
        if (i && (l.drawOrder = ns(e, i.id, s)), !i) {
            const c = e.meshes.find(d => d.id === r.id), u = Dt(c.grid, c.forms, s);
            if (!u)
                throw new RangeError("Missing object blend mesh reference");
            l.positions = Array.from(u), l.drawOrder = a?.drawOrder ?? 0;
        }
        const h = i ? n?.partForms?.find(c => c.partId === r.id) : n?.appearanceForms?.find(c => c.meshId === r.id);
        if (h) {
            const c = At(Qe(h.axes), s);
            if (!c)
                throw new RangeError("Missing object blend channel reference");
            let u = 0, d = 0;
            const f = [0, 0, 0], m = [0, 0, 0];
            for (const _ of c) {
                const k = h.forms[_.linearIndex];
                u += _.weight * k.opacity, "drawOrder" in k && (d += _.weight * k.drawOrder);
                for (let A = 0; A < 3; A++)
                    f[A] += _.weight * (k.multiply?.[A] ?? 1), m[A] += _.weight * (k.screen?.[A] ?? 0);
            }
            l.opacity = i ? u : l.opacity * u, l.multiply = f, l.screen = m, i || (l.drawOrder = d);
        }
        return o ? { ...l, ...ot(e, r) } : l;
    }
    function zn(e, r) { return tn(e, r, Object.fromEntries(e.parameters.map(s => [s.id, s.defaultValue])), !1); }
    function Wo(e, r, s, o) {
        for (const n of ["opacity", "drawOrder", "intensity"])
            r[n] !== void 0 && (e[n] = (e[n] ?? 0) + o * (r[n] - s[n]));
        for (const n of ["positions", "multiply", "screen"])
            r[n] !== void 0 && (e[n] = r[n].map((i, a) => (e[n]?.[a] ?? 0) + o * (i - s[n][a])));
    }
    function Kt(e, r, s) {
        const o = e.authoring?.objectBlendShapes?.filter(l => l.target.kind === r.kind && l.target.id === r.id), n = {};
        if (!o?.length)
            return n;
        const i = Ho(e, s), a = zn(e, r);
        for (const l of o) {
            const h = { ...l.binding, id: l.id, forms: l.binding.forms.map(() => null) };
            for (const c of es(h, i[h.parameterId], i)) {
                const u = l.binding.forms[c.index];
                u && Wo(n, u, a, c.weight);
            }
        }
        return n;
    }
    function Vn(e, r) {
        const s = { ...e };
        for (const o of ["opacity", "intensity", "drawOrder"])
            r[o] !== void 0 && e[o] !== void 0 && (s[o] = o === "drawOrder" ? e[o] + r[o] : ts(e[o] + r[o]));
        for (const o of ["positions", "multiply", "screen"])
            r[o] && e[o] && (s[o] = e[o].map((n, i) => o === "positions" ? n + r[o][i] : ts(n + r[o][i])));
        return s;
    }
    function Xo(e, r, s) { return Vn(tn(e, { kind: "glue", id: r }, s), Kt(e, { kind: "glue", id: r }, s)).intensity; }
    function qo(e, r) {
        const s = e.meshes.find(l => l.id === r);
        if (!s || !s.forms.length)
            throw new RangeError("Missing composition mesh forms");
        const o = s.forms[0], n = zn(e, { kind: "mesh", id: r }).positions, i = o.map((l, h) => Math.min(...s.forms.map(c => c[h]))), a = o.map((l, h) => Math.max(...s.forms.map(c => c[h])));
        for (const l of e.authoring?.objectBlendShapes ?? []) {
            if (l.target.kind !== "mesh" || l.target.id !== r)
                continue;
            const h = l.binding.forms;
            for (let c = 0; c < o.length; c++) {
                const u = h.map(d => (d?.positions?.[c] ?? n[c]) - n[c]);
                i[c] += Math.min(0, ...u), a[c] += Math.max(0, ...u);
            }
        }
        if (![...i, ...a].every(Number.isFinite))
            throw new RangeError("Nonfinite composition morph domain");
        return [...i, ...a];
    }
    function is(e) {
        const r = l => ({ document: null, reason: l }), s = e.authoring?.warps ?? [];
        if (s.length < 2 || !s.some(l => l.parentId !== null))
            return r("composition requires at least two warp nodes");
        if (e.rotations.length || (e.authoring?.bones.length ?? 0) || e.authoring?.skins?.length || e.authoring?.swings?.length)
            return r("composition excludes rotation, bones, skin and swings");
        const o = [], n = new Set([...s.map(l => l.id), ...e.meshes.map(l => l.id), ...e.rotations.map(l => l.id)]);
        let i = 0, a = !1;
        for (const l of e.meshes) {
            const h = s.filter(A => A.meshIds.includes(l.id));
            if (!h.length)
                continue;
            const c = h.find(A => !h.some(B => B.parentId === A.id));
            if (!c)
                return r(`composition has no active leaf for ${l.id}`);
            const u = [c], d = new Set([c.id]);
            let f = c;
            for (; f.parentId !== null;) {
                const A = s.find(B => B.id === f.parentId);
                if (!A || d.has(A.id))
                    return r("composition has missing or cyclic parent");
                d.add(A.id), u.push(A), f = A;
            }
            if (h.some(A => !d.has(A.id)))
                return r("ambiguous active mesh warp paths");
            const m = Zo(e, l.id, c.bounds);
            if (!m)
                return r(`composition: mesh forms escape child input bounds: ${l.id}`);
            let _ = c;
            for (const A of u.slice(1)) {
                const B = Bo(_, A, m);
                if (!B.ok)
                    return r(`composition: ${B.reason}`);
                _ = B.warp, a = !0;
            }
            let k;
            do
                k = `__composed_${i++}`;
            while (n.has(k));
            n.add(k), e.meshes.length === 1 && (k = c.id), o.push({ ..._, id: k, parentId: null, meshIds: [l.id] });
        }
        return a ? o.length > 128 ? r("composed warp node budget exceeded") : { document: { ...e, authoring: { ...e.authoring, warps: o } } } : r("no active nested warp path to compose");
    }
    function Zo(e, r, s) {
        let o = 1 / 0, n = 1 / 0, i = -1 / 0, a = -1 / 0;
        for (const h of [qo(e, r)])
            for (let c = 0; c < h.length; c += 2)
                o = Math.min(o, h[c]), n = Math.min(n, h[c + 1]), i = Math.max(i, h[c]), a = Math.max(a, h[c + 1]);
        if (!Number.isFinite(o) || o < s[0] || n < s[1] || i > s[0] + s[2] || a > s[1] + s[3])
            return null;
        const l = h => Math.min(1e-6, h / 4);
        if (i === o) {
            const h = l(s[2]);
            o = Math.max(s[0], o - h), i = Math.min(s[0] + s[2], i + h);
        }
        if (a === n) {
            const h = l(s[3]);
            n = Math.max(s[1], n - h), a = Math.min(s[1] + s[3], a + h);
        }
        return [o, n, i - o, a - n];
    }
    async function Yo(e, r) {
        const s = qr(e);
        s && (e = s);
        const o = gn(e);
        if (!o && (e.rotations.length || e.authoring?.bones.length || e.authoring?.skins?.length))
            throw new RangeError("Legacy warp morph lowering excludes rotation/bone/skin chains");
        if (!o && e.authoring?.warps?.some(u => u.parentId !== null)) {
            const u = is(e);
            if (!u.document)
                throw new RangeError(u.reason);
            e = u.document;
        }
        const n = { ...e, authoring: { ...e.authoring, objectBlendShapes: void 0 } }, i = await r(n), a = await ut(ht(i).zip), l = await Wr(a), h = l.authoring.nativeCascade.bindings, c = e.authoring.objectBlendShapes.map(u => {
            if (u.target.kind !== "mesh")
                return u;
            const d = h.find(m => m.meshId === u.target.id)?.parentId, f = e.authoring?.warps?.find(m => m.id === d);
            if (!o && !f && e.authoring?.warps?.some(m => m.meshIds.includes(u.target.id)))
                throw new RangeError("Legacy warp morph requires preserved native warp local coordinates");
            return { ...u, binding: { ...u.binding, forms: u.binding.forms.map(m => m === null ? null : { ...m, ...m.positions ? { positions: m.positions.map((_, k) => f && !o ? (_ - f.bounds[k % 2]) / f.bounds[2 + k % 2] : _ * (k % 2 ? -1 : 1)) } : {} }) } };
        });
        return { ...l, authoring: { ...l.authoring, objectBlendShapes: c } };
    }
    function rs(e) {
        if (qe(e), e.authoring?.skins?.length) {
            const s = Zt(e);
            if (s)
                return rs(s);
        }
        if ((e.authoring?.bones.length ?? 0) || (e.authoring?.skins?.length ?? 0) || (e.authoring?.warps?.length ?? 0) || (e.authoring?.swings?.length ?? 0))
            throw new RangeError("Legacy deformed object morphs require native local graph; export root morphs or convert rig first");
        const r = s => Array.from(s, (o, n) => n % 2 ? -o : o);
        return { ...e, rotations: [], meshes: e.meshes.map(s => ({ ...s, parentId: null, forms: s.forms.map(o => Float32Array.from(r(o))) })), authoring: { ...e.authoring, objectChannelOverrides: e.authoring?.objectChannelOverrides?.map(s => ({ ...s, channels: { ...s.channels, ...s.channels.positions ? { positions: r(s.channels.positions) } : {} } })), nativeCascade: { coordinateSpace: "cubism-y-down", deformers: e.rotations.map(s => {
                        const o = e.parameters.find(c => c.id === s.angleParameterId), n = o ? [...new Set([o.min, o.max])] : [], i = Math.fround;
                        let a = s.parentId, l = !1, h = !1;
                        for (; a !== null;) {
                            const c = e.rotations.find(u => u.id === a);
                            l = l !== c.transform.flipX, h = h !== c.transform.flipY, a = c.parentId;
                        }
                        return { id: s.id, parentId: s.parentId, type: "rotation", grid: { axes: o ? [{ parameterId: o.id, keys: n }] : [], cells: (o ? n : [0]).map((c, u) => ({ coordinate: o ? [u] : [], form: { origin: [s.transform.ox, -s.transform.oy], angleDegrees: (l !== h ? 1 : -1) * i(s.transform.angleDegrees + i(i(c) * s.degreesPerUnit)), scale: s.transform.scale, reflectX: s.transform.flipX !== (l !== h), reflectY: s.transform.flipY } })) } };
                    }), bindings: e.meshes.map(s => ({ meshId: s.id, parentId: s.parentId })) }, objectBlendShapes: (e.authoring.objectBlendShapes ?? []).map(s => s.target.kind !== "mesh" ? s : { ...s, binding: { ...s.binding, forms: s.binding.forms.map(o => o?.positions ? { ...o, positions: r(o.positions) } : o) } }) } };
    }
    function Ko(e, r) {
        const s = e.authoring.nativeCascade, o = new Set, n = Object.fromEntries(e.parameters.map(h => [h.id, h.defaultValue])), i = { ...e, authoring: { ...e.authoring, objectBlendShapes: void 0 } }, a = (h, c) => {
            if (h.kind === "glue")
                return { intensity: c.intensity };
            const u = e.authoring.appearances?.find(m => m.meshId === h.id), d = zn(i, h), f = { opacity: c.opacity ?? d.opacity ?? 1, drawOrder: c.drawOrder ?? d.drawOrder ?? 0, multiplyColor: [...c.multiply ?? d.multiply ?? [1, 1, 1], 1], screenColor: [...c.screen ?? d.screen ?? [0, 0, 0], 0] };
            if (h.kind === "mesh") {
                const m = e.meshes.find(A => A.id === h.id), _ = s.bindings.some(A => A.meshId === m.id), k = c.positions ?? d.positions;
                f.vertexOffsets = k.map((A, B) => (A - m.forms[0][B]) * (_ ? 1 : B % 2 ? -1 : 1)), u || (f.drawOrder = c.drawOrder ?? d.drawOrder ?? 0);
            }
            return f;
        };
        for (const h of e.authoring.objectBlendShapes ?? []) {
            const c = h.target;
            if (c.kind === "part" && !e.authoring.parts?.find(A => A.id === c.id)?.offscreen)
                throw new RangeError("Native Part render blend requires isolated surface");
            if (c.kind === "mesh" && !s.bindings.some(A => A.meshId === c.id))
                throw new RangeError("Object blend native export requires explicit native mesh binding");
            const u = c.kind === "mesh" ? r.drawables.find(A => A.id === c.id) : c.kind === "part" ? r.parts.find(A => A.id === c.id) : r.glues?.find(A => A.id === c.id);
            if (!u)
                throw new RangeError("Missing native object blend output");
            const d = zn(i, c), f = tn(e, c, n), m = a(c, f), _ = h.binding, k = _.forms.map(A => {
                if (!A)
                    return m;
                const B = { ...d, ...A };
                for (const N of ["opacity", "drawOrder", "intensity"])
                    B[N] !== void 0 && f[N] !== void 0 && (B[N] = B[N] + (f[N] - d[N]));
                for (const N of ["multiply", "screen"])
                    B[N] && f[N] && (B[N] = B[N].map((x, E) => x + f[N][E] - d[N][E]));
                return B.positions && f.positions && d.positions && (B.positions = B.positions.map((N, x) => N + f.positions[x] - d.positions[x])), a(c, B);
            });
            (u.blendShapes ??= []).push({ parameterId: _.parameterId, keys: _.keys, neutralValue: _.keys[_.neutralIndex], forms: k, constraints: (_.limits ?? []).map(A => ({ parameterId: A.parameterId, keys: A.points.map(B => ({ key: B.value, weight: B.weight })) })) }), o.add(_.parameterId);
        }
        for (const h of e.authoring.objectChannelOverrides ?? []) {
            const c = h.target, u = c.kind === "mesh" ? r.drawables.find(f => f.id === c.id) : c.kind === "part" ? r.parts.find(f => f.id === c.id) : r.glues?.find(f => f.id === c.id);
            if (!u && c.kind === "part" && Object.keys(h.channels).every(f => f === "visible"))
                continue;
            if (!u)
                throw new RangeError("Missing native object override output");
            if (h.channels.visible !== void 0 && (u.visible = h.channels.visible), c.kind === "mesh") {
                const f = r.drawables.find(m => m.id === c.id);
                h.channels.culling !== void 0 && (f.culling = h.channels.culling), h.channels.invertMask !== void 0 && (f.invertMask = h.channels.invertMask);
            }
            const d = u.grid;
            if (d)
                for (const f of d.cells) {
                    const m = h.channels;
                    m.opacity !== void 0 && (f.form.opacity = m.opacity), m.drawOrder !== void 0 && (f.form.drawOrder = m.drawOrder), m.intensity !== void 0 && (f.form.intensity = m.intensity), m.multiply && (f.form.multiplyColor = [...m.multiply, 1]), m.screen && (f.form.screenColor = [...m.screen, 0]);
                }
        }
        const l = ss(e);
        for (const h of r.drawables) {
            const c = l.authoring?.appearances?.find(f => f.meshId === h.id);
            let u = c?.visible ?? !0, d = c?.partId ?? null;
            for (; d !== null;) {
                const f = l.authoring.parts.find(m => m.id === d);
                u &&= f.visible, d = f.parentId;
            }
            if (h.visible = u, !u) {
                const f = h.grid;
                for (const m of f?.cells ?? [])
                    m.form.opacity = 0;
            }
        }
        for (const h of r.parameters)
            o.has(h.id) && (h.type = "BLEND_SHAPE");
    }
    function ss(e) {
        const r = structuredClone(e);
        for (const s of r.authoring?.objectChannelOverrides ?? []) {
            if (s.channels.visible === void 0)
                continue;
            const o = s.target.kind === "mesh" ? r.authoring?.appearances?.find(n => n.meshId === s.target.id) : r.authoring?.parts?.find(n => n.id === s.target.id);
            o ? o.visible = s.channels.visible : s.target.kind === "mesh" && (r.authoring.appearances = [...r.authoring.appearances ?? [], { meshId: s.target.id, partId: null, visible: s.channels.visible, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" }]);
        }
        return r;
    }
    function bi(e) { return !e.geometryOverrides && !e.channelOverrides ? e : { ...e, grid: { ...e.grid, cells: e.grid.cells.map(r => ({ ...r, form: { ...r.form, ...e.geometryOverrides, ...e.channelOverrides } })) } }; }
    function vi(e, r, s) {
        const o = bi(e), n = Qe(e.grid.axes), i = At(n, r);
        if (!i)
            throw new RangeError("Native pose out of grid");
        const a = u => { let d = u; const f = n.axes.map(m => { const _ = d % m.keys.length; return d = Math.floor(d / m.keys.length), _; }); return o.grid.cells.find(m => m.coordinate.every((_, k) => _ === f[k])).form; }, l = (u, d, f) => Array.from({ length: d }, (m, _) => i.reduce((k, A) => k + (a(A.linearIndex)[u]?.[_] ?? f) * A.weight, 0)), h = a(i[0].linearIndex), c = { opacity: i.reduce((u, d) => u + (a(d.linearIndex).opacity ?? 1) * d.weight, 0), multiplyColor: l("multiplyColor", 4, 1), screenColor: l("screenColor", 4, 0), ...e.type === "warp" ? { controlPoints: l("controlPoints", 2 * (e.rows + 1) * (e.columns + 1), 0) } : { origin: l("origin", 2, 0), angleDegrees: i.reduce((u, d) => u + (a(d.linearIndex).angleDegrees ?? 0) * d.weight, 0), scale: i.reduce((u, d) => u + (a(d.linearIndex).scale ?? 1) * d.weight, 0), reflectX: h.reflectX ?? !1, reflectY: h.reflectY ?? !1 } };
        return { ...e, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: $o(e, c, r, s) }] } };
    }
    const os = new WeakMap;
    function nn(e) {
        const r = os.get(e);
        if (r)
            return r;
        const s = new Map;
        for (const o of e.cells) {
            let n = 0, i = 1;
            if (e.axes.forEach((a, l) => { n = n + Math.imul(o.coordinate[l] ?? 0, i) | 0, i = Math.imul(i, a.keys.length); }), s.has(n))
                throw new RangeError(`keyform grid has two cells at linear index ${n}`);
            s.set(n, o);
        }
        return os.set(e, s), s;
    }
    function Jo(e, r) { return Ii({ axes: e }, r)?.[0]?.linearIndex ?? null; }
    function Ii(e, r) {
        const s = Object.create(null);
        for (const o of e.axes)
            s[o.parameterId] = r(o.parameterId);
        return At({ axes: e.axes }, s);
    }
    function Qo(e, r, s, o, n = null) { return ea(e, r, o, n) ?? s; }
    function ea(e, r, s, o = null) {
        if (o?.kind === "Scalar")
            return o.value;
        const n = e.get(r);
        if (!n)
            return null;
        const i = Ii(n, s);
        if (!i)
            return null;
        const a = nn(n);
        let l = 0, h = !1;
        for (const c of i) {
            const u = a.get(c.linearIndex)?.form;
            u?.kind === "Scalar" && (h = !0, l += u.value * c.weight);
        }
        return h ? l : null;
    }
    function ta(e, r, s, o, n = null) {
        if (n?.kind === "Color")
            return n.color;
        const i = e.get(r);
        if (!i)
            return s;
        const a = Ii(i, o);
        if (!a)
            return s;
        const l = nn(i);
        let h = 0, c = 0, u = 0, d = !1;
        for (const f of a) {
            const m = l.get(f.linearIndex)?.form;
            if (m?.kind !== "Color")
                continue;
            d = !0;
            const _ = m.color;
            h += _.red * f.weight, c += _.green * f.weight, u += _.blue * f.weight;
        }
        return d ? { red: h, green: c, blue: u } : s;
    }
    function as(e, r, s, o, n = null) {
        if (n?.kind === "Flag")
            return n.flag;
        const i = e.get(r);
        if (!i)
            return s;
        const a = Jo(i.axes, o);
        if (a === null)
            return s;
        const l = nn(i).get(a)?.form;
        return l?.kind === "Flag" ? l.flag : s;
    }
    function na(e, r) {
        const s = e.geometryGrid;
        if (!s)
            return null;
        const o = At({ axes: s.axes }, Object.fromEntries(s.axes.map(a => [a.parameterId, r(a.parameterId)])));
        if (!o)
            return null;
        const n = new Float32Array(s.cells[0]?.form.positionDeltas.length ?? 0), i = nn(s);
        for (const a of o) {
            const l = i.get(a.linearIndex)?.form;
            if (l)
                for (let h = 0; h < n.length; h++)
                    n[h] = n[h] + a.weight * l.positionDeltas[h];
        }
        return n;
    }
    function ia(e, r) {
        const s = na(e, r);
        if (e.geometryGrid && s === null)
            return null;
        const o = e.mesh.positions.slice();
        if (s)
            for (let n = 0; n < o.length; n++)
                o[n] = o[n] + (s[n] ?? 0);
        return o;
    }
    function ra(e, r) {
        if (!e)
            return null;
        const s = At({ axes: e.axes }, Object.fromEntries(e.axes.map(i => [i.parameterId, r(i.parameterId)])));
        if (!s)
            return null;
        const o = nn(e);
        let n = null;
        for (const i of s) {
            const a = o.get(i.linearIndex)?.form;
            if (a) {
                n ??= new Float32Array(a.controlPoints.length);
                for (let l = 0; l < n.length; l++)
                    n[l] = n[l] + i.weight * a.controlPoints[l];
            }
        }
        return n;
    }
    function sa(e, r) {
        if (!e)
            return null;
        const s = At({ axes: e.axes }, Object.fromEntries(e.axes.map(c => [c.parameterId, r(c.parameterId)])));
        if (!s)
            return null;
        const o = nn(e);
        let n = 0, i = 0, a = 0, l = 0, h = !1;
        for (const c of s) {
            const u = o.get(c.linearIndex)?.form;
            u && (h = !0, n += c.weight * u.originX, i += c.weight * u.originY, a += c.weight * u.angle, l += c.weight * u.scale);
        }
        return h ? { originX: n, originY: i, angle: a, scale: l } : null;
    }
    const $e = Math.imul, Tt = e => e | 0;
    function ki(e, r, s, o, n, i, a, l) {
        if (n < 0 || i < 0 || n >= 1 || i >= 1)
            return !1;
        const h = r + 1 | 0, c = r * n, u = s * i, d = c - Tt(c), f = u - Tt(u), m = $e(Tt(u), h) + Tt(c) | 0, _ = $e(m, 2), k = $e(m + 1 | 0, 2), A = $e(m + h | 0, 2), B = $e((m + h | 0) + 1 | 0, 2);
        if (o) {
            const N = 1 - f;
            a[l] = e[k] * d * N + e[_] * (1 - d) * N + e[A] * (1 - d) * f + e[B] * d * f, a[l + 1 | 0] = N * e[k + 1 | 0] * d + e[_ + 1 | 0] * (1 - d) * N + (1 - d) * e[A + 1 | 0] * f + d * e[B + 1 | 0] * f;
        }
        else if (d + f <= 1)
            a[l] = e[k] * d + e[_] * (1 - d - f) + e[A] * f, a[l + 1 | 0] = (1 - d - f) * e[_ + 1 | 0] + e[k + 1 | 0] * d + e[A + 1 | 0] * f;
        else {
            const N = d - 1 + f;
            a[l] = e[A] * (1 - d) + e[B] * N + e[k] * (1 - f), a[l + 1 | 0] = N * e[B + 1 | 0] + (1 - d) * e[A + 1 | 0] + (1 - f) * e[k + 1 | 0];
        }
        return !0;
    }
    function Si(e, r, s, o, n, i, a) {
        const l = r + 1 | 0, h = $e(s, l), c = e[0], u = e[1], d = e[$e(r, 2)], f = e[$e(r, 2) + 1 | 0], m = e[$e(h, 2)], _ = e[$e(h, 2) + 1 | 0], k = e[$e(r + h | 0, 2)], A = e[$e(r + h | 0, 2) + 1 | 0], B = r * o, N = s * n, x = (k - c + (d - m)) * .5, E = (k - c - (d - m)) * .5, M = (A - u + (f - _)) * .5, S = (A - u - (f - _)) * .5, I = (c + d + m + k) * .25 - (k - c) * .5, U = (u + f + _ + A) * .25 - (A - u) * .5;
        if (o <= -2 || o >= 3 || n <= -2 || n >= 3) {
            i[a] = x * o + I + E * n, i[a + 1 | 0] = S * n + M * o + U;
            return;
        }
        let Z = 0, W = 0, g = 0, O = 0, C = 0, V = 0, q = 0, J = 0, fe = 0, Q = 0;
        if (o <= 0)
            if (Z = (o + 2) * .5, fe = I - 2 * x, Q = U - 2 * M, n <= 0)
                q = c, J = u, W = (n + 2) * .5, C = I - 2 * E, g = fe - 2 * E, V = U - 2 * S, O = Q - 2 * S;
            else if (n < 1) {
                let re = Tt(N), me, oe;
                s === re ? (re = s - 1 | 0, oe = s, me = s) : (oe = re + 1 | 0, me = re + 1 | 0), W = N - re;
                const be = re / s;
                C = e[$e($e(re, l), 2)], V = e[$e($e(re, l), 2) + 1 | 0], q = e[$e($e(oe, l), 2)], J = e[$e($e(oe, l), 2) + 1 | 0], g = be * E + fe, O = be * S + Q, fe = me / s * E + fe, Q = me / s * S + Q;
            }
            else
                C = m, V = _, W = (n - 1) * .5, g = fe + E, O = Q + S, fe = 3 * E + fe, q = 3 * E + I, Q = 3 * S + Q, J = 3 * S + U;
        else if (o < 1)
            if (n <= 0) {
                let re = Tt(B), me, oe, be;
                r === re ? (re = r - 1 | 0, me = d, oe = f, be = r) : (me = e[$e(re + 1 | 0, 2)], oe = e[$e(re + 1 | 0, 2) + 1 | 0], be = re + 1 | 0), J = oe, W = (n + 2) * .5, Z = B - re;
                const ye = re / r;
                fe = e[$e(re, 2)], Q = e[$e(re, 2) + 1 | 0], q = me, g = ye * x + I - 2 * E, O = ye * M + U - 2 * S, C = be / r * x + I - 2 * E, V = be / r * M + U - 2 * S;
            }
            else if (n >= 1) {
                let re = Tt(B), me, oe;
                r === re ? (re = r - 1 | 0, oe = r, me = r) : (oe = re + 1 | 0, me = re + 1 | 0), W = (n - 1) * .5, Z = B - re;
                const be = re / r;
                g = e[$e(re + h | 0, 2)], O = e[$e(re + h | 0, 2) + 1 | 0], C = e[$e(h + oe | 0, 2)], V = e[$e(h + oe | 0, 2) + 1 | 0], q = me / r * x + I + 3 * E, fe = be * x + I + 3 * E, Q = be * M + U + 3 * S, J = me / r * M + U + 3 * S;
            }
            else {
                i[a] = I + x * o + E * n, i[a + 1 | 0] = U + S * n + M * o;
                return;
            }
        else if (Z = (o - 1) * .5, q = 3 * x + I, J = 3 * M + U, n <= 0)
            fe = d, Q = f, W = (n + 2) * .5, g = I + x - 2 * E, C = q - 2 * E, V = J - 2 * S, O = U + M - 2 * S;
        else if (n < 1) {
            let re = Tt(N), me, oe;
            s === re ? (re = s - 1 | 0, oe = s, me = s) : (oe = re + 1 | 0, me = re + 1 | 0), W = N - re, g = e[$e($e(re, l) + r | 0, 2)], O = e[$e($e(re, l) + r | 0, 2) + 1 | 0], fe = e[$e($e(oe, l) + r | 0, 2)], Q = e[$e($e(oe, l) + r | 0, 2) + 1 | 0];
            const be = re / s;
            C = be * E + q, V = be * S + J, q = me / s * E + q, J = me / s * S + J;
        }
        else
            g = k, O = A, W = (n - 1) * .5, C = q + E, V = J + S, fe = I + x + 3 * E, q = 3 * E + q, Q = U + M + 3 * S, J = 3 * S + J;
        Z + W <= 1 ? (i[a] = (C - g) * Z + g + (fe - g) * W, i[a + 1 | 0] = (V - O) * Z + O + (Q - O) * W) : (i[a] = (fe - q) * (1 - Z) + q + (C - q) * (1 - W), i[a + 1 | 0] = (1 - Z) * (Q - J) + J + (1 - W) * (V - J));
    }
    const ls = Math.imul;
    function Lt(e, r, s, o, n, i, a, l) { ki(e, r, s, o, n, i, a, l) || Si(e, r, s, n, i, a, l); }
    function oa(e, r, s, o, n, i) {
        var a = _i(e.cp), l = o[n], h = o[n + 1 | 0], c = l, u = h, d = 34028235e31, f = 0;
        if (f < 20)
            e: do {
                f = f + 1 | 0, Lt(e.cp, e.cols, e.rows, e.bilinear, l, h, i, 0);
                var m = i[0] - r, _ = i[1] - s, k = m * m + _ * _;
                if (k < d && (d = k, c = l, u = h), k <= a)
                    break e;
                Lt(e.cp, e.cols, e.rows, e.bilinear, l + 1e-4, h, i, 0);
                var A = (i[0] - (m + r)) / 1e-4, B = (i[1] - (_ + s)) / 1e-4;
                Lt(e.cp, e.cols, e.rows, e.bilinear, l, h + 1e-4, i, 0);
                var N = (i[0] - (m + r)) / 1e-4, x = (i[1] - (_ + s)) / 1e-4, E = A * x - N * B;
                if (Math.abs(E) < 1e-12)
                    break e;
                var M = (-m * x + N * _) / E, S = (-_ * A + B * m) / E, I = M * M + S * S, U = Math.sqrt(I);
                if (U > .5) {
                    var Z = .5 / U;
                    M = M * Z, S = S * Z;
                }
                l = l + M, h = h + S;
            } while (f < 20);
        o[n] = c, o[n + 1 | 0] = u;
    }
    function aa(e, r, s, o, n, i, a) {
        var l = o[n], h = o[n + 1 | 0], c = l, u = h, d = 34028235e31, f = 0;
        if (f < 24)
            e: do {
                f = f + 1 | 0, Lt(e.cp, e.cols, e.rows, e.bilinear, l, h, a, 0);
                var m = a[0] - r, _ = a[1] - s, k = m * m + _ * _;
                if (k < d && (d = k, c = l, u = h), k <= i)
                    break e;
                Lt(e.cp, e.cols, e.rows, e.bilinear, l + 1e-4, h, a, 0);
                var A = (a[0] - (m + r)) / 1e-4, B = (a[1] - (_ + s)) / 1e-4;
                Lt(e.cp, e.cols, e.rows, e.bilinear, l, h + 1e-4, a, 0);
                var N = (a[0] - (m + r)) / 1e-4, x = (a[1] - (_ + s)) / 1e-4, E = A * x - N * B;
                if (Math.abs(E) < 1e-12)
                    break e;
                l = l + (-m * x + N * _) / E, h = h + (-_ * A + B * m) / E;
            } while (f < 24);
        o[n] = c, o[n + 1 | 0] = u;
    }
    function _i(e) {
        var r = 34028235e31, s = -34028235e31, o = 34028235e31, n = -34028235e31, i = e.length / 2 | 0, a = 0;
        if (a < i)
            do {
                var l = a;
                a = a + 1 | 0;
                var h = e[ls(l, 2)], c = e[ls(l, 2) + 1 | 0], u = r;
                r = Math.min(u, h);
                var d = s;
                s = Math.max(d, h);
                var f = o;
                o = Math.min(f, c);
                var m = n;
                n = Math.max(m, c);
            } while (a < i);
        var _ = s - r, k = n - o, A = Math.max(_, k), B = 1e-5 * A, N = Math.max(B, 1e-6);
        return N * N;
    }
    function la(e, r, s, o, n, i) {
        if (!Number.isInteger(r) || !Number.isInteger(s) || r < 1 || s < 1 || e.length !== 2 * (r + 1) * (s + 1) || [...e, ...n, ...i].some(c => !Number.isFinite(c)))
            throw new RangeError("Invalid inverse input");
        const a = Float32Array.from(i);
        oa({ cp: e, cols: r, rows: s, bilinear: o }, Math.fround(n[0]), Math.fround(n[1]), a, 0, new Float32Array(8));
        const l = new Float32Array(2);
        Lt(e, r, s, o, a[0], a[1], l, 0);
        const h = Math.hypot(l[0] - n[0], l[1] - n[1]);
        return { local: a, residual: h, converged: h * h <= _i(e) };
    }
    function ca(e, r, s, o, n, i) {
        if (!Number.isInteger(r) || !Number.isInteger(s) || r < 1 || s < 1 || e.length !== 2 * (r + 1) * (s + 1) || [...e, ...n, ...i].some(u => !Number.isFinite(u)))
            throw new RangeError("Invalid inverse input");
        const a = Float32Array.from(i), l = _i(e);
        aa({ cp: e, cols: r, rows: s, bilinear: o }, Math.fround(n[0]), Math.fround(n[1]), a, 0, l, new Float32Array(8));
        const h = new Float32Array(2);
        Lt(e, r, s, o, a[0], a[1], h, 0);
        const c = Math.hypot(h[0] - n[0], h[1] - n[1]);
        return { local: a, residual: c, converged: c * c <= l };
    }
    const Ke = Math.fround;
    function cs(e) {
        const { angleDegrees: r, scale: s, flipX: o, flipY: n, ox: i, oy: a } = e;
        if (![r, s, i, a].every(m => Number.isFinite(Ke(m))))
            throw new RangeError("Invalid rotation");
        const l = Ke(Ke(Ke(r) * Ke(3.1415927)) / Ke(180)), h = Ke(Math.sin(l)), c = Ke(Math.cos(l)), u = Ke(s), d = o ? -1 : 1, f = n ? -1 : 1;
        return { c12: Ke(Ke(c * u) * d), c13: Ke(Ke(f * c) * u), c14: Ke(Ke(d * u) * h), c15: Ke(Ke(-h * u) * f), ox: Ke(i), oy: Ke(a) };
    }
    function ds(e, r, s) { return r = Ke(r), s = Ke(s), [Ke(Ke(Ke(e.c15 * s) + Ke(e.c12 * r)) + e.ox), Ke(Ke(Ke(s * e.c13) + Ke(r * e.c14)) + e.oy)]; }
    const He = Math.fround, bn = He(3.1415927);
    function da(e, r) {
        const s = new Float32Array(e.controlPoints);
        if (!Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || s.length !== 2 * (e.cols + 1) * (e.rows + 1) || s.some(o => !Number.isFinite(o)))
            throw new RangeError("Invalid cascade lattice");
        if (r)
            for (let o = 0; o < s.length; o += 2) {
                const n = r.apply(s[o], s[o + 1]);
                s[o] = n[0], s[o + 1] = n[1];
            }
        return { type: "warp", accY: r?.accY ?? 1, inverse(o, n, i, a = !1) { const l = (a ? ca : la)(s, e.cols, e.rows, e.bilinear, [o, n], i); return { ...l, local: [l.local[0], l.local[1]] }; }, apply(o, n) { const i = new Float32Array(2); return ki(s, e.cols, e.rows, e.bilinear, He(o), He(n), i, 0) || Si(s, e.cols, e.rows, He(o), He(n), i, 0), [i[0], i[1]]; } };
    }
    function fa(e, r) {
        const s = e.transform;
        let o = He(s.ox), n = He(s.oy), i = He(s.angleDegrees);
        const a = He((r?.accY ?? 1) * He(s.scale));
        if (r) {
            const h = He(r.type === "rotation" ? -10 : -.1), c = r.apply(o, n);
            let u = 0, d = 0, f = He(1);
            for (let _ = 0; _ < 10; _++) {
                let k = r.apply(o, He(n + He(h * f)));
                if (u = He(k[0] - c[0]), d = He(k[1] - c[1]), u !== 0 || d !== 0 || (k = r.apply(o, He(n - He(h * f))), u = He(c[0] - k[0]), d = He(c[1] - k[1]), u !== 0 || d !== 0))
                    break;
                f = He(f * He(.1));
            }
            let m = He(He(Math.atan2(h, 0)) - He(Math.atan2(d, u)));
            for (; m > bn;)
                m = He(m - He(2 * bn));
            for (; m < -bn;)
                m = He(m + He(2 * bn));
            i = He(i - He(He(m * 180) / bn)), o = c[0], n = c[1];
        }
        const l = cs({ ...s, angleDegrees: i, scale: a, ox: o, oy: n });
        return { type: "rotation", accY: a, apply: (h, c) => ds(l, h, c), inverse(h, c, u) {
                const d = l.c12 * l.c13 - l.c15 * l.c14;
                if (Math.abs(d) < 1e-12)
                    return { local: u, residual: Math.hypot(h - l.ox, c - l.oy), converged: !1 };
                const f = h - l.ox, m = c - l.oy, _ = [He((f * l.c13 - l.c15 * m) / d), He((l.c12 * m - l.c14 * f) / d)], k = ds(l, ..._);
                return { local: _, residual: Math.hypot(k[0] - h, k[1] - c), converged: !0 };
            } };
    }
    function ua(e) {
        const r = new Map(e.map(i => [i.id, i]));
        if (r.size !== e.length)
            throw new RangeError("Duplicate cascade ID");
        const s = new Map, o = new Set, n = i => {
            const a = s.get(i);
            if (a)
                return a;
            const l = r.get(i);
            if (!l)
                throw new RangeError("Missing cascade parent");
            if (o.has(i))
                throw new RangeError("Cyclic cascade");
            o.add(i);
            const h = l.parentId === null ? void 0 : n(l.parentId), c = l.type === "warp" ? da(l, h) : fa(l, h);
            return o.delete(i), s.set(i, c), c;
        };
        for (const i of e)
            n(i.id);
        return s;
    }
    function Ai(e) {
        const r = Qe(e.axes), s = Array(r.cellCount);
        for (const o of e.cells) {
            if (o.coordinate.length !== r.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let n = 0;
            for (let i = 0; i < o.coordinate.length; i++) {
                const a = o.coordinate[i];
                if (!Number.isInteger(a) || a < 0 || a >= r.axes[i].keys.length)
                    throw new RangeError("Rig coordinate");
                n += a * r.axes.slice(0, i).reduce((l, h) => l * h.keys.length, 1);
            }
            if (s[n] !== void 0)
                throw new RangeError("Duplicate rig cell");
            s[n] = o.form;
        }
        for (let o = 0; o < s.length; o++)
            if (s[o] === void 0)
                throw new RangeError("Incomplete rig grid");
        return s;
    }
    function ha(e, r = {}) {
        const s = {};
        for (const n of e.parameters) {
            const i = r[n.id] ?? n.default;
            if (!Number.isFinite(i))
                throw new RangeError("Invalid rig parameter");
            s[n.id] = Math.fround(Math.max(n.minimum, Math.min(n.maximum, i)));
        }
        return { nodes: e.deformers.map(n => {
                const i = Ai(n.grid), a = Qe(n.grid.axes), l = d => ({ axes: a.axes, cells: n.grid.cells.map(f => ({ coordinate: f.coordinate, form: d(f.form) })) }), h = d => s[d] ?? 0;
                if (n.type === "warp") {
                    const d = ra(l(f => ({ controlPoints: Float32Array.from(f.controlPoints ?? []) })), h);
                    if (!d)
                        throw new RangeError("Missing warp form");
                    return { id: n.id, parentId: n.parentId, type: "warp", cols: n.columns, rows: n.rows, bilinear: n.bilinear ?? !1, controlPoints: d };
                }
                const c = sa(l(d => ({ originX: d.origin?.[0] ?? 0, originY: d.origin?.[1] ?? 0, angle: d.angleDegrees ?? 0, scale: d.scale ?? 1 })), h);
                if (!c)
                    throw new RangeError("Missing rotation form");
                let u = 0;
                for (let d = 0; d < a.axes.length; d++) {
                    const f = a.axes[d], m = s[f.parameterId];
                    let _ = 0;
                    for (; _ + 1 < f.keys.length && f.keys[_ + 1] <= m;)
                        _++;
                    u += _ * a.axes.slice(0, d).reduce((k, A) => k * A.keys.length, 1);
                }
                return { id: n.id, parentId: n.parentId, type: "rotation", transform: { ox: c.originX, oy: c.originY, angleDegrees: Math.fround((n.baseAngle ?? 0) + c.angle), scale: c.scale, flipX: i[u].reflectX ?? !1, flipY: i[u].reflectY ?? !1 } };
            }), values: s };
    }
    function pa(e, r = {}) { const { nodes: s, values: o } = ha(e, r); return { worlds: ua(s), values: o }; }
    function ma(e, r = {}) {
        const { worlds: s, values: o } = pa(e, r);
        return e.drawables.map(n => {
            Ai(n.grid);
            const i = ia({ mesh: { positions: new Float32Array(n.positions) }, geometryGrid: { axes: Qe(n.grid.axes).axes, cells: n.grid.cells.map(h => ({ coordinate: h.coordinate, form: { positionDeltas: new Float32Array(h.form.vertexOffsets ?? n.positions.map(() => 0)) } })) } }, h => o[h] ?? 0);
            if (!i || i.length !== n.positions.length)
                throw new RangeError("Invalid mesh form");
            const a = new Float32Array(i.length), l = n.parentId === null ? void 0 : s.get(n.parentId);
            if (n.parentId !== null && !l)
                throw new RangeError("Missing mesh parent");
            for (let h = 0; h < a.length; h += 2) {
                const c = i[h], u = i[h + 1], d = l?.apply(c, u) ?? [c, u];
                a[h] = d[0], a[h + 1] = -d[1];
            }
            return { id: n.id, positions: a };
        });
    }
    function fs(e, r = {}) {
        const s = e.authoring?.nativeCascade;
        if (!s)
            return null;
        const o = Object.fromEntries(e.parameters.map(i => [i.id, i.defaultValue])), n = Object.fromEntries(e.parameters.map(i => [i.id, Math.fround(Math.min(i.max, Math.max(i.min, r[i.id] ?? i.defaultValue)))]));
        return { parameters: e.parameters.map(i => ({ id: i.id, minimum: i.min, maximum: i.max, default: i.defaultValue })), deformers: s.deformers.map(i => {
                let a = i;
                if (i.channelGrids) {
                    const l = new Map(Object.entries(i.channelGrids).map(([c, u]) => [c, { axes: Qe(u.axes).axes, cells: u.cells }])), h = c => n[c] ?? 0;
                    a = { ...i, grid: { ...i.grid, cells: i.grid.cells.map(c => { const u = { ...c.form, ...i.channelOverrides }, d = (f, m) => { const _ = ta(l, f, { red: m[0], green: m[1], blue: m[2] }, h); return [_.red, _.green, _.blue]; }; return { ...c, form: { ...c.form, opacity: Qo(l, "opacity", u.opacity ?? 1, h), reflectX: as(l, "reflectX", u.reflectX ?? !1, h), reflectY: as(l, "reflectY", u.reflectY ?? !1, h), multiplyColor: d("multiplyColor", u.multiplyColor ?? [1, 1, 1]), screenColor: d("screenColor", u.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                }
                return a.blendShapes?.length ? vi(a, n, o) : bi(a);
            }), drawables: s.bindings.map(i => {
                const a = e.meshes.find(h => h.id === i.meshId), l = ot(e, { kind: "mesh", id: a.id })?.positions;
                return { id: a.id, parentId: i.parentId, positions: Array.from(Kt(e, { kind: "mesh", id: a.id }, n).positions ?? Array(a.forms[0].length).fill(0)), grid: { axes: a.grid.axes.map(h => ({ parameterId: h.parameterId, keys: Array.from(h.keys) })), cells: a.forms.map((h, c) => {
                            const u = [];
                            for (const d of a.grid.axes)
                                u.push(c % d.keys.length), c = Math.floor(c / d.keys.length);
                            return { coordinate: u, form: { vertexOffsets: l ?? Array.from(h) } };
                        }) } };
            }) };
    }
    function ga(e, r) { const s = fs(e, r); return s ? ma(s, r) : []; }
    function ya(e, r, s) {
        const o = e.authoring?.nativeCascade, n = o?.bindings.find(h => h.meshId === r), i = { opacity: 1, multiply: [1, 1, 1], screen: [0, 0, 0] }, a = fs(e, s);
        let l = n?.parentId ?? null;
        for (; l !== null;) {
            const h = a.deformers.find(f => f.id === l);
            o.deformers.find(f => f.id === l).enabled === !1 && (i.opacity = 0);
            const u = Ai(h.grid), d = Dt(Qe(h.grid.axes), u.map(f => Float32Array.of(f.opacity ?? 1, 0, ...(f.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(f.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), s);
            i.opacity = Math.fround(i.opacity * d[0]);
            for (let f = 0; f < 3; f++)
                i.multiply[f] = Math.fround(i.multiply[f] * d[2 + f]), i.screen[f] = Math.fround(i.screen[f] + d[5 + f] - Math.fround(i.screen[f] * d[5 + f]));
            l = h.parentId;
        }
        return i;
    }
    function Jt(e, r, s, o) {
        const n = e.authoring?.appearances?.find(u => u.meshId === r)?.partId ?? null, i = co(e, r, n ?? o), a = e.authoring?.appearanceForms?.find(u => u.meshId === r);
        i.visible = ot(e, { kind: "mesh", id: r })?.visible ?? i.visible;
        const l = Object.fromEntries(e.parameters.map(u => [u.id, Math.max(u.min, Math.min(u.max, s[u.id] ?? u.defaultValue))]));
        if (a) {
            const u = At(Qe(a.axes), l);
            if (!u)
                i.visible = !1;
            else {
                let d = 0, f = 0;
                const m = [0, 0, 0], _ = [0, 0, 0];
                for (const k of u) {
                    const A = a.forms[k.linearIndex];
                    d += A.opacity * k.weight, f += A.drawOrder * k.weight;
                    for (const B of [0, 1, 2])
                        m[B] += A.multiply[B] * k.weight, _[B] += A.screen[B] * k.weight;
                }
                i.opacity *= d, i.drawOrder = f, i.multiply = m, i.screen = _;
            }
        }
        Object.assign(i, ot(e, { kind: "mesh", id: r })), Object.assign(i, Vn(i, Kt(e, { kind: "mesh", id: r }, l)));
        const h = ya(e, r, l);
        i.opacity *= h.opacity, i.multiply = i.multiply.map((u, d) => u * h.multiply[d]), i.screen = i.screen.map((u, d) => u + h.screen[d] - u * h.screen[d]);
        let c = i.partId;
        for (; c !== null && c !== o;) {
            const u = e.authoring.parts.find(f => f.id === c), d = e.authoring?.partForms?.find(f => f.partId === c);
            if (e.authoring?.objectBlendShapes?.some(f => f.target.kind === "part" && f.target.id === c) || ot(e, { kind: "part", id: c })) {
                const f = Vn(tn(e, { kind: "part", id: c }, l), Kt(e, { kind: "part", id: c }, l));
                d && !u.offscreen && ot(e, { kind: "part", id: c })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(k => k.target.kind === "part" && k.target.id === c) && (f.opacity *= u.opacity), i.opacity *= f.opacity;
                const m = [0, 0, 0], _ = [0, 0, 0];
                for (const k of [0, 1, 2]) {
                    _[k] = i.screen[k] * f.multiply[k] * (1 - f.screen[k]) + f.screen[k];
                    const A = i.multiply[k] * (1 - i.screen[k]) * f.multiply[k] * (1 - f.screen[k]);
                    m[k] = 1 - _[k] > 1e-12 ? A / (1 - _[k]) : 0;
                }
                i.multiply = m, i.screen = _;
            }
            else if (d) {
                const f = At(Qe(d.axes), l);
                if (!f)
                    i.opacity = 0;
                else {
                    let m = 0;
                    const _ = [0, 0, 0], k = [0, 0, 0];
                    for (const N of f) {
                        const x = d.forms[N.linearIndex];
                        m += x.opacity * N.weight;
                        for (const E of [0, 1, 2])
                            _[E] += (x.multiply?.[E] ?? 1) * N.weight, k[E] += (x.screen?.[E] ?? 0) * N.weight;
                    }
                    i.opacity *= m * (u.offscreen ? 1 : u.opacity);
                    const A = [0, 0, 0], B = [0, 0, 0];
                    for (const N of [0, 1, 2]) {
                        B[N] = i.screen[N] * _[N] * (1 - k[N]) + k[N];
                        const x = i.multiply[N] * (1 - i.screen[N]) * _[N] * (1 - k[N]);
                        A[N] = 1 - B[N] > 1e-12 ? x / (1 - B[N]) : 0;
                    }
                    i.multiply = A, i.screen = B;
                }
            }
            else
                i.opacity *= u.opacity;
            i.visible &&= ot(e, { kind: "part", id: u.id })?.visible ?? u.visible, c = u.parentId;
        }
        return i;
    }
    function wa(e, r, s, o) {
        let n = 1, i = !0, a = r, l = [1, 1, 1], h = [0, 0, 0];
        const c = Object.fromEntries(e.parameters.map(d => [d.id, Math.max(d.min, Math.min(d.max, s[d.id] ?? d.defaultValue))]));
        for (; a !== null && a !== o;) {
            const d = e.authoring?.parts?.find(m => m.id === a);
            if (!d)
                throw new RangeError("Missing Part");
            const f = e.authoring?.partForms?.find(m => m.partId === a);
            if (i &&= ot(e, { kind: "part", id: d.id })?.visible ?? d.visible, e.authoring?.objectBlendShapes?.some(m => m.target.kind === "part" && m.target.id === a) || ot(e, { kind: "part", id: a })) {
                const m = Vn(tn(e, { kind: "part", id: a }, c), Kt(e, { kind: "part", id: a }, c));
                f && !d.offscreen && ot(e, { kind: "part", id: a })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(A => A.target.kind === "part" && A.target.id === a) && (m.opacity *= d.opacity), n *= m.opacity;
                const _ = [0, 0, 0], k = [0, 0, 0];
                for (const A of [0, 1, 2]) {
                    const B = m.multiply[A], N = m.screen[A];
                    k[A] = h[A] * B * (1 - N) + N;
                    const x = l[A] * (1 - h[A]) * B * (1 - N);
                    _[A] = k[A] < 1 ? x / (1 - k[A]) : 0;
                }
                l = _, h = k;
            }
            else {
                const m = e.authoring?.partForms?.find(_ => _.partId === a);
                if (m) {
                    const _ = At(Qe(m.axes), c);
                    if (!_)
                        i = !1;
                    else {
                        let k = 0;
                        const A = [0, 0, 0], B = [0, 0, 0];
                        for (const E of _) {
                            const M = m.forms[E.linearIndex];
                            k += M.opacity * E.weight;
                            for (const S of [0, 1, 2])
                                A[S] += (M.multiply?.[S] ?? 1) * E.weight, B[S] += (M.screen?.[S] ?? 0) * E.weight;
                        }
                        n *= k;
                        const N = [0, 0, 0], x = [0, 0, 0];
                        for (const E of [0, 1, 2]) {
                            x[E] = h[E] * A[E] * (1 - B[E]) + B[E];
                            const M = l[E] * (1 - h[E]) * A[E] * (1 - B[E]);
                            N[E] = x[E] < 1 ? M / (1 - x[E]) : 0;
                        }
                        l = N, h = x;
                    }
                }
                else
                    n *= d.opacity;
            }
            a = d.parentId;
        }
        const u = (ot(e, { kind: "part", id: r })?.drawOrder ?? ns(e, r, c)) + (Kt(e, { kind: "part", id: r }, c).drawOrder ?? 0);
        return { visible: i, opacity: n, multiply: l, screen: h, drawOrder: u };
    }
    async function ba(e, r, s) {
        const o = e.authoring.nativeCascade;
        if (r.geometry === "sampled")
            throw new RangeError("Native cascade uses native geometry; sampled override is not supported");
        const n = { ...ss(e).authoring };
        delete n.nativeCascade, delete n.objectBlendShapes, n.masks = e.meshes.map(S => Ir(e, S.id)), delete n.objectChannelOverrides, delete n.glues;
        const i = new Set(o.bindings.map(S => S.meshId)), a = Object.fromEntries(e.parameters.map(S => [S.id, S.defaultValue])), l = { ...n, appearanceForms: [] }, h = { ...e, authoring: l, meshes: e.meshes.map(S => i.has(S.id) ? { ...S, grid: Qe([]), forms: [Dt(S.grid, S.forms, a)] } : S) }, c = await ut(ht(await s(h, { ...r, geometry: "native", requireLossless: !0 })).zip), u = S => JSON.parse(new TextDecoder().decode(c.get(S))), d = S => new TextEncoder().encode(JSON.stringify(S)), f = u("model.json");
        o.ownershipOnlyParts !== void 0 && (f.ownershipOnlyParts = o.ownershipOnlyParts);
        const m = new Set([...f.deformers.map(S => S.id), ...f.drawables.map(S => S.id), ...f.parts.map(S => S.id)]), _ = new Map;
        let k = 0;
        for (const S of o.deformers) {
            let I = S.id;
            for (; m.has(I);)
                I = `__native_cascade_${k++}`;
            m.add(I), _.set(S.id, I);
        }
        const A = (S, I) => ({ opacity: S.opacity ?? 1, multiplyColor: S.multiplyColor ?? [1, 1, 1, 1], screenColor: S.screenColor ?? [0, 0, 0, 0], ...I === "warp" ? { controlPoints: S.controlPoints } : { origin: S.origin ?? [0, 0], angleDegrees: S.angleDegrees ?? 0, scale: S.scale ?? 1, reflectX: S.reflectX ?? !1, reflectY: S.reflectY ?? !1 } }), B = S => {
            if (!S.blendShapes?.length)
                return {};
            const I = { ...S };
            delete I.blendShapes, delete I.channelOverrides, delete I.geometryOverrides;
            const U = A(vi(I, a, a).grid.cells[0].form, S.type), Z = { ...S };
            delete Z.blendShapes;
            const W = A(vi(Z, a, a).grid.cells[0].form, S.type);
            return { blendShapes: S.blendShapes.map(g => ({ parameterId: g.parameterId, keys: g.keys, neutralValue: g.keys[g.neutralIndex], reference: U, forms: g.forms.map(O => {
                        if (!O)
                            return W;
                        const C = A(O, S.type);
                        return S.type === "rotation" ? (C.origin = C.origin.map((V, q) => V + W.origin[q] - U.origin[q]), C.angleDegrees = C.angleDegrees + W.angleDegrees - U.angleDegrees, C.scale = C.scale + W.scale - U.scale) : C.controlPoints = C.controlPoints.map((V, q) => V + W.controlPoints[q] - U.controlPoints[q]), C.opacity += W.opacity - U.opacity, C.multiplyColor = C.multiplyColor.map((V, q) => V + W.multiplyColor[q] - U.multiplyColor[q]), C.screenColor = C.screenColor.map((V, q) => V + W.screenColor[q] - U.screenColor[q]), C;
                    }), constraints: (g.limits ?? []).map(O => ({ parameterId: O.parameterId, keys: O.points.map(C => ({ key: C.value, weight: C.weight })) })) })) };
        }, N = o.deformers.map(bi).map(S => ({ id: _.get(S.id), parentId: S.parentId === null ? null : _.get(S.parentId), partId: S.partId ?? null, type: S.type, visible: S.visible ?? !0, enabled: S.enabled ?? !0, ...B(o.deformers.find(I => I.id === S.id)), ...S.type === "warp" ? { rows: S.rows, columns: S.columns, bilinear: S.bilinear } : { baseAngle: S.baseAngle ?? 0 }, grid: { axes: S.grid.axes, cells: S.grid.cells.map(I => ({ coordinate: I.coordinate, form: { opacity: I.form.opacity ?? 1, multiplyColor: I.form.multiplyColor ?? [1, 1, 1, 1], screenColor: I.form.screenColor ?? [0, 0, 0, 0], ...S.type === "warp" ? { controlPoints: I.form.controlPoints } : { origin: I.form.origin ?? [0, 0], angleDegrees: I.form.angleDegrees ?? 0, scale: I.form.scale ?? 1, reflectX: I.form.reflectX ?? !1, reflectY: I.form.reflectY ?? !1 } } })) } }));
        for (const S of o.bindings) {
            const I = e.meshes.find(Q => Q.id === S.meshId), U = f.drawables.find(Q => Q.id === I.id);
            if (!U)
                throw new RangeError("Missing native drawable scaffold");
            U.parentId = S.parentId === null ? null : _.get(S.parentId);
            const Z = I.forms[0];
            U.positions = Array.from(Z);
            const W = new Map;
            for (const Q of I.grid.axes)
                W.set(Q.parameterId, new Set(Q.keys));
            const g = n.appearanceForms?.find(Q => Q.meshId === I.id), O = new Set;
            let C = n.appearances?.find(Q => Q.meshId === I.id)?.partId ?? null;
            for (; C !== null && C !== U.partId;)
                O.add(C), C = n.parts?.find(Q => Q.id === C)?.parentId ?? null;
            for (const Q of [...g ? [g] : [], ...(n.partForms ?? []).filter(re => O.has(re.partId))])
                for (const re of Q.axes) {
                    const me = W.get(re.parameterId) ?? new Set;
                    for (const oe of re.keys)
                        me.add(oe);
                    W.set(re.parameterId, me);
                }
            const V = [...W].map(([Q, re]) => ({ parameterId: Q, keys: [...re].sort((me, oe) => me - oe) })), q = V.reduce((Q, re) => Q * re.keys.length, 1);
            if (q > 65536)
                throw new RangeError("Native mesh channel grid budget");
            const J = kr(e, I.id), fe = Array.from({ length: q }, (Q, re) => {
                const me = { ...a }, oe = [];
                for (const xe of V) {
                    const _e = re % xe.keys.length;
                    re = Math.floor(re / xe.keys.length), oe.push(_e), me[xe.parameterId] = xe.keys[_e];
                }
                const be = ot(e, { kind: "mesh", id: I.id })?.positions ?? Dt(I.grid, I.forms, me);
                if (!be)
                    throw new RangeError("Missing native mesh form");
                const ye = Jt({ ...e, authoring: n }, I.id, me, U.partId ?? void 0);
                return { coordinate: oe, form: { vertexOffsets: Array.from(be, (xe, _e) => Math.fround(xe - Z[_e])), opacity: ye.visible ? ye.opacity * J.opacity : 0, drawOrder: ye.drawOrder, multiplyColor: [...ye.multiply, 1], screenColor: [...ye.screen, 0] } };
            });
            U.grid = { axes: V, cells: fe };
        }
        f.deformers.push(...N);
        const x = new Set(o.deformers.flatMap(S => (S.blendShapes ?? []).map(I => I.parameterId)));
        for (const S of f.parameters)
            x.has(S.id) && (S.type = "BLEND_SHAPE");
        f.glues = (e.authoring?.glues ?? []).map(S => ({ id: S.id, meshA: S.meshA, meshB: S.meshB, pairs: S.pairs.map(I => ({ indexA: I.a, indexB: I.b, weightA: I.weightA, weightB: I.weightB })), grid: { axes: [], cells: [{ coordinate: [], form: { intensity: S.intensity } }] } })), Ko(e, f);
        const E = u("lowering.json");
        if (E.fidelity = { nativeGeometry: !0, mode: "native-kotlin-cascade", reasons: [] }, E.nativeCascade = { coordinateSpace: o.coordinateSpace, nodeIds: Object.fromEntries(_), bindings: o.bindings, geometry: "local-base-plus-delta", channels: "native-deformer-inherited" }, c.set("lowering.json", d(E)), c.set("source/document.a2dw", await $n({ projectId: "runtime-source", history: { past: [], present: e, future: [] } })), o.runtimeCanvas) {
            const S = o.runtimeCanvas;
            f.canvas = { ...S, width: S.width / S.pixelsPerUnit, height: S.height / S.pixelsPerUnit, originX: S.originX / S.pixelsPerUnit, originY: S.originY / S.pixelsPerUnit, pixelsPerUnit: 1 }, mi(f, S.pixelsPerUnit);
        }
        o.renderGroups && (f.renderGroups = o.renderGroups), c.set("model.json", d(f));
        const M = u("manifest.json");
        return M.files = await Promise.all([...c].filter(([S]) => S !== "manifest.json").map(async ([S, I]) => ({ path: S, bytes: I.length, sha256: await it(I) }))), c.set("manifest.json", d(M)), _t(St(c), "A2DR");
    }
    function va(e) {
        const r = e.authoring;
        if (!r?.parts?.length)
            return null;
        const s = r.parts.map(i => ({ ...i }));
        let o = !1;
        const n = [...r.masks ?? []];
        for (const i of s) {
            if (i.groupMode !== void 0 || !i.offscreen || i.composite && (i.composite.color !== "Normal" || i.composite.alpha !== "Over"))
                continue;
            const a = new Set([i.id]);
            let l = !0;
            for (; l;) {
                l = !1;
                for (const M of s)
                    M.parentId !== null && a.has(M.parentId) && !a.has(M.id) && (a.add(M.id), l = !0);
            }
            const h = (r.appearances ?? []).filter(M => M.partId !== null && a.has(M.partId)), c = r.partForms?.find(M => M.partId === i.id), u = s.some(M => a.has(M.id) && M.composite && (M.composite.color !== "Normal" || M.composite.alpha !== "Over")) || h.some(M => M.blend !== "normal"), d = s.some(M => a.has(M.id) && M.composite?.maskedBy?.length), f = i.parentId !== null && s.some(M => M.id === i.parentId && M.offscreen), m = i.composite?.maskedBy, _ = s.some(M => M.id !== i.id && a.has(M.id) && M.composite?.maskedBy?.length);
            if (r.parts.filter(M => M.offscreen && M.composite?.maskedBy?.length).length > 1 && h.length === 1 && !u && !_ && m?.length && !n.some(M => M.meshId === h[0].meshId)) {
                n.push({ meshId: h[0].meshId, maskedBy: [...m], invert: i.composite?.invertMask ?? !1, culling: !1 }), c && (i.opacity = 1), i.offscreen = !1, delete i.composite, o = !0;
                continue;
            }
            const A = h.map(M => e.meshes.find(S => S.id === M.meshId)).map(M => {
                if (M.parentId !== null || r.nativeCascade?.bindings.some(W => W.meshId === M.id) || r.skins?.some(W => W.meshId === M.id) || r.bones.some(W => W.drawableIds.includes(M.id)) || r.warps?.some(W => W.meshIds.includes(M.id)) || r.glues?.some(W => W.meshA === M.id || W.meshB === M.id))
                    return null;
                let S = 1 / 0, I = -1 / 0, U = 1 / 0, Z = -1 / 0;
                for (const W of M.forms)
                    for (let g = 0; g < W.length; g += 2)
                        S = Math.min(S, W[g]), I = Math.max(I, W[g]), U = Math.min(U, W[g + 1]), Z = Math.max(Z, W[g + 1]);
                return { left: S, right: I, bottom: U, top: Z };
            }), B = A.length > 1 && A.every((M, S) => M !== null && A.slice(S + 1).every(I => I !== null && (M.right < I.left || I.right < M.left || M.top < I.bottom || I.top < M.bottom)));
            if (f && (h.length === 1 || B) && !u && !d) {
                c && (i.opacity = 1), i.offscreen = !1, o = !0;
                continue;
            }
            if (i.composite?.maskedBy?.length || i.composite?.maskedBy?.length)
                continue;
            const N = [];
            let x = !1;
            const E = M => {
                r.appearances?.some(S => S.partId === M) && (x = !0);
                for (const S of s.filter(I => I.parentId === M))
                    S.offscreen ? N.push(S.id) : E(S.id);
            };
            E(i.id), !x && N.length === 1 && (c && (i.opacity = 1), i.offscreen = !1, o = !0);
        }
        return o ? { ...e, authoring: { ...r, parts: s, masks: n } } : null;
    }
    function Ia(e) {
        const r = e.authoring;
        if (!r?.bones.some(o => o.drawableIds.length))
            return null;
        const s = [...r.skins ?? []];
        for (const o of e.meshes) {
            if (s.some(i => i.meshId === o.id))
                continue;
            const n = r.bones.find(i => i.drawableIds.includes(o.id));
            n && s.push({ meshId: o.id, mode: "joint-angle", vertices: Array.from({ length: o.forms[0].length / 2 }, () => [{ boneId: n.id, weight: 1 }]) });
        }
        return { ...e, authoring: { ...r, skins: s, bones: r.bones.map(o => ({ ...o, drawableIds: [] })) } };
    }
    function ka(e) {
        try {
            qe(e);
        }
        catch {
            return null;
        }
        const r = e.authoring;
        if (!r?.skins?.length || r.warps?.length !== 1)
            return null;
        const s = r.warps[0];
        if (s.parentId !== null || s.axes.length || s.forms.length !== 1 || r.swings?.length || s.meshIds.length !== e.meshes.length || new Set(s.meshIds).size !== e.meshes.length || e.meshes.some(I => !s.meshIds.includes(I.id)))
            return null;
        const [o, n, i, a] = s.bounds, l = s.forms[0], h = (l[2 * s.cols] - l[0]) / i, c = (l[2 * s.cols + 1] - l[1]) / i, u = Math.hypot(h, c);
        if (!Number.isFinite(u) || u <= 1e-8)
            return null;
        const d = l[0] - h * o + c * n, f = l[1] - c * o - h * n, m = (I, U) => [h * I - c * U + d, c * I + h * U + f], _ = (I, U) => Number.isFinite(I) && Math.abs(I - U) <= 1e-10 * Math.max(1, Math.abs(I), Math.abs(U));
        for (let I = 0; I <= s.rows; I++)
            for (let U = 0; U <= s.cols; U++) {
                const Z = m(o + i * U / s.cols, n + a * I / s.rows), W = 2 * (I * (s.cols + 1) + U);
                if (!_(l[W], Z[0]) || !_(l[W + 1], Z[1]))
                    return null;
            }
        const k = [], A = new Map, B = new Set([...e.rotations.map(I => I.id), ...e.meshes.map(I => I.id), ...r.bones.map(I => I.id)]);
        let N = 0;
        const x = () => {
            let I;
            do
                I = `__skinwarp_${N++}`;
            while (B.has(I));
            return B.add(I), I;
        }, E = Math.atan2(c, h) * 180 / Math.PI;
        for (const I of e.meshes) {
            if (I.parentId === null) {
                A.set(I.id, null);
                continue;
            }
            const U = x();
            k.push({ id: U, parentId: null, angleParameterId: null, degreesPerUnit: 0, transform: { angleDegrees: E, scale: u, flipX: !1, flipY: !1, ox: d, oy: f } });
            let Z = U;
            const W = [];
            let g = e.rotations.find(C => C.id === I.parentId);
            for (; g;)
                W.push(g), g = e.rotations.find(C => C.id === g.parentId);
            for (const C of W.reverse()) {
                const V = x();
                k.push({ ...C, id: V, parentId: Z }), Z = V;
            }
            const O = x();
            k.push({ id: O, parentId: Z, angleParameterId: null, degreesPerUnit: 0, transform: { angleDegrees: -E, scale: 1 / u, flipX: !1, flipY: !1, ox: -(h * d + c * f) / (u * u), oy: (c * d - h * f) / (u * u) } }), A.set(I.id, O);
        }
        const M = { ...e, rotations: k, meshes: e.meshes.map(I => ({ ...I, parentId: A.get(I.id) ?? null, forms: I.forms.map(U => U.map((Z, W) => { const g = W - W % 2; return m(U[g], U[g + 1])[W % 2]; })) })), authoring: { ...r, warps: [], bones: r.bones.map(I => ({ ...I, head: m(...I.head), tail: m(...I.tail) })) } }, S = Un(M) ?? Zt(M) ?? en(M);
        if (!S)
            return null;
        try {
            return qe(S), S;
        }
        catch {
            return null;
        }
    }
    function Sa(e, r, s) {
        if (!e.bilinear || e.parentId !== null || !Number.isFinite(s) || s < 0 || !r.every(Number.isFinite) || !Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || e.forms.length === 0)
            return null;
        const [o, n, i, a] = e.bounds;
        if (!e.bounds.every(Number.isFinite) || !(i > 0 && a > 0))
            return null;
        const l = i / e.cols, h = a / e.rows, c = Math.floor((r[0] - o) / l), u = Math.floor((r[1] - n) / h);
        if (c < 0 || c >= e.cols || u < 0 || u >= e.rows)
            return null;
        const d = o + c * l, f = n + u * h;
        if (r[0] - s < d || r[0] + s > d + l || r[1] - s < f || r[1] + s > f + h)
            return null;
        const m = 2 * (u * (e.cols + 1) + c), _ = m + 2 * (e.cols + 1);
        let k;
        const A = [];
        for (const B of e.forms) {
            if (B.length !== 2 * (e.cols + 1) * (e.rows + 1) || !B.every(Number.isFinite))
                return null;
            const N = (B[m + 2] - B[m]) / l, x = (B[m + 3] - B[m + 1]) / l;
            if ((B[_] - B[m]) / h !== -x || (B[_ + 1] - B[m + 1]) / h !== N || B[_ + 2] - B[_] !== B[m + 2] - B[m] || B[_ + 3] - B[_ + 1] !== B[m + 3] - B[m + 1])
                return null;
            const E = Math.hypot(N, x);
            if (!(E > 0 && Number.isFinite(E)))
                return null;
            const M = [N / E, x / E];
            if (k && (M[0] !== k[0] || M[1] !== k[1]))
                return null;
            k = M, A.push({ origin: [B[m] - N * d + x * f, B[m + 1] - x * d - N * f], scale: E, angleDegrees: Math.atan2(x, N) * 180 / Math.PI });
        }
        return { cell: [c, u], forms: A };
    }
    function _a(e, r = e.authoring?.warps?.[0]) {
        if (!r || !e.authoring?.warps?.includes(r))
            return null;
        const s = e.meshes.filter(u => r.meshIds.includes(u.id));
        if (s.length === 0 || s.length !== new Set(r.meshIds).size || !us(r.axes, r.forms.length, e) || e.authoring?.swings?.some(u => u.warpId === r.id) || e.authoring?.warps?.some(u => u.id !== r.id && u.meshIds.some(d => r.meshIds.includes(d))))
            return null;
        const o = [];
        for (const u of s) {
            const d = e.rotations.find(I => I.id === u.parentId);
            if (e.authoring?.skins?.some(I => I.meshId === u.id) || !d || d.parentId !== null || !Number.isFinite(d.degreesPerUnit) || d.angleParameterId !== null && !e.parameters.some(I => I.id === d.angleParameterId) || !us(u.grid.axes.map(I => ({ parameterId: I.parameterId, keys: Array.from(I.keys) })), u.forms.length, e))
                return null;
            const f = e.parameters.find(I => I.id === d.angleParameterId);
            if (f && (![f.min, f.max].every(Number.isFinite) || ![f.min, f.max].every(I => Number.isFinite(Math.fround(d.transform.angleDegrees + d.degreesPerUnit * I)))))
                return null;
            let m = 0;
            for (const I of u.forms) {
                if (I.length !== u.forms[0].length || !I.every(Number.isFinite))
                    return null;
                for (let U = 0; U < I.length; U += 2)
                    m = Math.max(m, Math.hypot(I[U], I[U + 1]));
            }
            const _ = [d.transform];
            let k = 0, A = 1 / 0, B = -1 / 0, N = 1 / 0, x = -1 / 0;
            for (const I of [d.transform, ..._])
                if (I.flipX || I.flipY || I.scale <= 0 || ![I.angleDegrees, I.scale, I.ox, I.oy].every(U => Number.isFinite(Math.fround(U))))
                    return null;
            for (const I of _)
                k = Math.max(k, I.scale), A = Math.min(A, I.ox), B = Math.max(B, I.ox), N = Math.min(N, I.oy), x = Math.max(x, I.oy);
            const E = [(A + B) / 2, (N + x) / 2], M = m * k + Math.hypot(B - A, x - N) / 2, S = 1e-5 * Math.max(1, M, Math.abs(E[0]), Math.abs(E[1]));
            o.push({ center: E, radius: M + S });
        }
        const n = o[0].center, i = Math.max(...o.map(u => u.radius + Math.hypot(u.center[0] - n[0], u.center[1] - n[1]))), a = Sa(r, n, i);
        if (!a)
            return null;
        const l = { ...r, cols: 1, rows: 1, forms: a.forms.map(({ origin: [u, d], scale: f, angleDegrees: m }) => { const _ = m * Math.PI / 180, k = f * Math.cos(_), A = f * Math.sin(_), [B, N, x, E] = r.bounds; return [[B, N], [B + x, N], [B, N + E], [B + x, N + E]].flatMap(([M, S]) => [k * M - A * S + u, A * M + k * S + d]); }) }, h = { ...e, authoring: { ...e.authoring, warps: e.authoring.warps.map(u => u.id === r.id ? l : u) } }, c = gn(h);
        return c?.some(u => u.warp.id === r.id) ? { replacementWarp: l, document: h, plan: c, certificate: a, inputBounds: { center: n, radius: i } } : null;
    }
    function us(e, r, s) {
        const o = new Set;
        let n = 1;
        for (const i of e) {
            if (o.has(i.parameterId) || !s.parameters.some(a => a.id === i.parameterId) || i.keys.length === 0 || i.keys.some((a, l) => !Number.isFinite(a) || l > 0 && a <= i.keys[l - 1]))
                return !1;
            o.add(i.parameterId), n *= i.keys.length;
        }
        return r === n;
    }
    function Aa(e, r, s, o, n, i = e, a = 1, l = 1) {
        if (o.version !== 1 || e.length !== (r + 1) * (s + 1) * 2 || n.length !== o.segments || i.length % 2 || a <= 0 || l <= 0)
            throw new RangeError("Invalid native Swing geometry");
        if (n.every(Y => Y === 0))
            return [...i];
        const h = (Y, ue) => [e[(Y * (s + 1) + ue) * 2] * a, e[(Y * (s + 1) + ue) * 2 + 1] * l], c = (Y, ue) => [(Y[0] + ue[0]) / 2, (Y[1] + ue[1]) / 2], u = c(h(0, 0), h(0, s)), d = c(h(r, 0), h(r, s)), f = c(h(0, 0), h(r, 0)), m = c(h(0, s), h(r, s)), _ = o.fulcrum === "TOP" || o.fulcrum === "BOTTOM", [k, A] = o.fulcrum === "TOP" ? [u, d] : o.fulcrum === "BOTTOM" ? [d, u] : o.fulcrum === "LEFT" ? [f, m] : [m, f], B = A[0] - k[0], N = A[1] - k[1], x = Math.max(1e-4, Math.hypot(B, N)), E = _ ? m[0] - f[0] : d[0] - u[0], M = _ ? m[1] - f[1] : d[1] - u[1], S = -N * E + B * M < 0 ? -1 : 1, I = o.placement.tilt * Math.PI / 180, U = B / x * Math.cos(I) - S * N / x * Math.sin(I), Z = N / x * Math.cos(I) + S * B / x * Math.sin(I), W = o.kind === "LATERAL" ? m[0] - f[0] : d[0] - u[0], g = o.kind === "LATERAL" ? m[1] - f[1] : d[1] - u[1], O = -Z * W + U * g < 0 ? -1 : 1, C = -Z * O, V = U * O, q = Math.max(1e-4, _ ? Math.hypot(m[0] - f[0], m[1] - f[1]) : Math.hypot(d[0] - u[0], d[1] - u[1])), J = k[0] + B * o.placement.x - S * N / x * q * o.placement.y, fe = k[1] + N * o.placement.x + S * B / x * q * o.placement.y, Q = o.segments, re = 1 + 3 * o.softness, me = (Y, ue) => Math.max(0, Math.min(1, (Y - ue / Q) * Q)) ** re, oe = Y => n.reduce((ue, pe, ce) => ue + pe * (o.flip ? -1 : 1) * me(Y, ce), 0) / Q, be = Y => {
            let ue = 0;
            for (let pe = 0; pe < 128; pe++) {
                let ce = 0;
                for (let t = 0; t < Q; t++)
                    ce += me((pe + .5) / 128, t) / Q;
                ue += Math.sin(Y * ce);
            }
            return ue / 128;
        };
        let ye = 0, xe = 0, _e = 0, Fe = 0;
        if (o.magnitude > 0)
            for (let Y = 0; Y <= 3.2; Y += .02) {
                const ue = be(Y);
                if (ue >= o.magnitude) {
                    xe = Y;
                    break;
                }
                ue > Fe && (Fe = ue, _e = Y), ye = Y;
            }
        if (xe)
            for (let Y = 0; Y < 24; Y++) {
                const ue = (ye + xe) / 2;
                be(ue) < o.magnitude ? ye = ue : xe = ue;
            }
        const Oe = xe ? (ye + xe) / 2 : _e, Pe = [], Te = [];
        let se = 1;
        for (let Y = 0; Y < i.length; Y += 2) {
            const ue = i[Y] * a - J, pe = i[Y + 1] * l - fe;
            Pe.push(ue * U + pe * Z), Te.push(ue * C + pe * V), se = Math.max(se, Pe.at(-1) / x);
        }
        const ge = se / 256, Ee = [0], Ae = [0], Ce = [];
        for (let Y = 0; Y <= 256; Y++)
            Ce.push(Oe * oe(Y * ge));
        for (let Y = 1; Y <= 256; Y++) {
            const ue = Oe * oe((Y - .5) * ge);
            Ee.push(Ee[Y - 1] + ge * Math.cos(ue)), Ae.push(Ae[Y - 1] + ge * Math.sin(ue));
        }
        const Me = o.kind === "LATERAL" ? _ : !_, P = U * W + Z * g < 0 ? -1 : 1, $ = [...i];
        return Pe.forEach((Y, ue) => {
            const pe = Y / x;
            if (pe <= 0)
                return;
            let ce, t;
            if (Me) {
                const y = Math.min(256, pe / ge), b = Math.min(255, Math.floor(y)), R = y - b, j = (Ce[b] + (Ce[b + 1] - Ce[b]) * R) * (1 - o.parallel), K = oe(pe), le = Te[ue] * (1 + o.zoom * Math.abs(K));
                ce = (Ee[b] + (Ee[b + 1] - Ee[b]) * R) * x - le * Math.sin(j) - o.lift * x * K * K, t = (Ae[b] + (Ae[b + 1] - Ae[b]) * R) * x + le * Math.cos(j);
            }
            else {
                const y = .00390625, b = Math.max(0, pe - y), R = P * o.magnitude * (oe(pe + y) - oe(b)) / (pe + y - b);
                ce = Y + P * o.magnitude * oe(pe) * x, t = Te[ue] / Math.sqrt(Math.max(.2, 1 + R)) * (1 + o.zoom * Math.abs(oe(pe)));
            }
            $[ue * 2] = (J + U * ce + C * t) / a, $[ue * 2 + 1] = (fe + Z * ce + V * t) / l;
        }), $;
    }
    function xa(e, r, s) {
        const o = e.authoring, n = o?.warps ?? [];
        for (const i of r) {
            const a = n.filter(h => h.meshIds.includes(i.id));
            let l = a.find(h => !a.some(c => c.parentId === h.id));
            for (; l;) {
                const h = Dt(Qe(l.axes), l.forms.map(A => Float32Array.from(A)), s);
                if (!h)
                    throw new RangeError("Missing warp form");
                const c = Array.from(h), u = [...o?.swings?.filter(A => A.warpId === l.id) ?? []], d = A => A.swingNative && (A.swingNative.shape.fulcrum === "TOP" || A.swingNative.shape.fulcrum === "BOTTOM") == (A.swingNative.shape.kind === "LATERAL") ? 1 : 0;
                u.sort((A, B) => d(A) - d(B));
                for (const A of u) {
                    if (A.swingNative) {
                        const E = A.swingNative, M = E.parameterIds.map(I => { const U = e.parameters.find(W => W.id === I), Z = s[I] ?? U.defaultValue; return Z >= U.defaultValue ? (Z - U.defaultValue) / (U.max - U.defaultValue || 1) : (Z - U.defaultValue) / (U.defaultValue - U.min || 1); }), S = Aa(c, l.rows, l.cols, E.shape, M, Array.from(h), E.scale[0], E.scale[1]);
                        h.set(S);
                        continue;
                    }
                    const B = e.parameters.find(E => E.id === A.parameterId), N = s[B.id] ?? B.defaultValue, x = N >= B.defaultValue ? (N - B.defaultValue) / (B.max - B.defaultValue || 1) : (N - B.defaultValue) / (B.defaultValue - B.min || 1);
                    for (let E = 0; E < h.length; E += 2) {
                        const M = Math.floor(E / 2 / (l.cols + 1)) / l.rows;
                        h[E + (A.axis === "x" ? 0 : 1)] = h[E + (A.axis === "x" ? 0 : 1)] + x * A.amplitude * M;
                    }
                }
                const [f, m, _, k] = l.bounds;
                for (let A = 0; A < i.positions.length; A += 2) {
                    const B = (i.positions[A] - f) / _, N = (i.positions[A + 1] - m) / k;
                    ki(h, l.cols, l.rows, l.bilinear, B, N, i.positions, A) || Si(h, l.cols, l.rows, B, N, i.positions, A);
                }
                l = n.find(A => A.id === l.parentId);
            }
        }
        for (const i of o?.glues ?? []) {
            const a = r.find(c => c.id === i.meshA), l = r.find(c => c.id === i.meshB);
            if (!a || !l)
                continue;
            const h = Xo(e, i.id, s);
            for (const c of i.pairs)
                for (let u = 0; u < 2; u++) {
                    const d = c.a * 2 + u, f = c.b * 2 + u, m = a.positions[d], _ = l.positions[f];
                    a.positions[d] = m + (_ - m) * c.weightA * h, l.positions[f] = _ + (m - _) * c.weightB * h;
                }
        }
    }
    const vn = [1, 0, 0, 1, 0, 0];
    function Gn(e, r) { const [s, o, n, i, a, l] = e, [h, c, u, d, f, m] = r; return [s * h + n * c, o * h + i * c, s * u + n * d, o * u + i * d, s * f + n * m + a, o * f + i * m + l]; }
    function Ea(e, r, s) { return [e[0] * r + e[2] * s + e[4], e[1] * r + e[3] * s + e[5]]; }
    function Oa(e, r) {
        const s = e.authoring?.bones ?? [], o = new Map;
        function n(i) {
            const a = o.get(i);
            if (a)
                return a;
            const l = s.find(A => A.id === i), h = e.parameters.find(A => A.id === l.parameterId), c = Math.max(h.min, Math.min(h.max, r[l.parameterId] ?? h.defaultValue)) * l.direction * Math.PI / 180, u = Math.cos(c), d = Math.sin(c), [f, m] = l.head, _ = [u, d, -d, u, f - u * f + d * m, m - d * f - u * m], k = Gn(l.parentId === null ? vn : n(l.parentId), _);
            return o.set(i, k), k;
        }
        for (const i of s)
            n(i.id);
        return o;
    }
    function Ra(e, r, s, o, n = {}) {
        if (e.authoring?.skeletonEnabled === !1)
            return vn;
        const i = e.authoring?.skins?.find(l => l.meshId === r);
        if (i) {
            const l = i.vertices[s];
            if (!l.length)
                return vn;
            if (i.mode === "joint-angle" && l.length === 2) {
                const c = o.get(l[0].boneId), u = e.authoring.bones.find(B => B.id === l[1].boneId), d = e.parameters.find(B => B.id === u.parameterId), f = Math.max(d.min, Math.min(d.max, n[d.id] ?? d.defaultValue)) * u.direction * l[1].weight * Math.PI / 180, m = Math.cos(f), _ = Math.sin(f), [k, A] = u.head;
                return Gn(c, [m, _, -_, m, k - m * k + _ * A, A - _ * k - m * A]);
            }
            const h = [0, 0, 0, 0, 0, 0];
            for (const c of l) {
                const u = o.get(c.boneId);
                for (const d of [0, 1, 2, 3, 4, 5])
                    h[d] += c.weight * u[d];
            }
            return h;
        }
        const a = e.authoring?.bones.find(l => l.drawableIds.includes(r));
        return a ? o.get(a.id) : vn;
    }
    function hs(e, r) {
        qe(e);
        const s = {};
        for (const l of e.parameters) {
            const h = r[l.id] ?? l.defaultValue;
            if (!Number.isFinite(h))
                throw new RangeError("Invalid parameter input");
            s[l.id] = Math.fround(Math.min(l.max, Math.max(l.min, h)));
        }
        const o = Oa(e, s), n = new Map(e.rotations.map(l => [l.id, l])), i = [...e.meshes].sort((l, h) => Jt(e, l.id, s).drawOrder - Jt(e, h.id, s).drawOrder).flatMap(l => {
            const h = ot(e, { kind: "mesh", id: l.id })?.positions, c = h ? Float32Array.from(h) : Dt(l.grid, l.forms, s);
            if (!c)
                return [];
            const u = Kt(e, { kind: "mesh", id: l.id }, s).positions;
            if (u)
                for (let k = 0; k < c.length; k++)
                    c[k] = c[k] + u[k];
            const d = [];
            let f = l.parentId;
            for (; f !== null;) {
                const k = n.get(f);
                d.push(cs({ ...k.transform, angleDegrees: Math.fround(k.transform.angleDegrees + Math.fround((k.angleParameterId === null ? 0 : s[k.angleParameterId]) * k.degreesPerUnit)) })), f = k.parentId;
            }
            let m = vn;
            for (const k of d)
                m = Gn([k.c12, k.c14, k.c15, k.c13, k.ox, k.oy], m);
            const _ = [];
            for (let k = 0; k < c.length; k += 2) {
                const A = Gn(Ra(e, l.id, k / 2, o, s), m);
                _.push(A);
                const B = Ea(A, c[k], c[k + 1]);
                c[k] = B[0], c[k + 1] = B[1];
            }
            if (c.some(k => !Number.isFinite(k)))
                throw new RangeError("Deformation overflow");
            return [{ id: l.id, positions: c, indices: l.indices, chain: d, vertexTransforms: _ }];
        }), a = ga(e, s);
        for (const l of i) {
            const h = a.find(c => c.id === l.id);
            h && (l.positions = h.positions);
        }
        return xa(e, i, s), i;
    }
    async function Fa(e, r = {}) {
        if (qe(e), e.p1Effects || e.authoring?.parameterSprings?.length)
            throw new RangeError("A2DR runtime does not yet support dynamic physics");
        if (e.rigPhysics && r.geometry && r.geometry !== "legacy")
            throw new RangeError("Kotlin physics requires legacy runtime capability");
        const s = !!e.authoring?.swings?.some(u => u.swingNative);
        if (s && r.geometry && r.geometry !== "legacy")
            throw new RangeError("Native Swing requires executable legacy capability");
        let o = s || !!e.rigPhysics || !e.authoring?.nativeCascade && r.geometry === "legacy", n;
        try {
            if (o)
                throw new RangeError("Explicit legacy runtime");
            n = await rn(e, r);
        }
        catch (u) {
            if (e.authoring?.nativeCascade || r.geometry !== void 0 && !o)
                throw u;
            zr(e), o = !0, n = await rn({ ...e, rotations: [], meshes: e.meshes.map(d => ({ ...d, parentId: null })), authoring: void 0 }, r);
        }
        const i = await ut(ht(n).zip), a = JSON.parse(new TextDecoder().decode(i.get("model.json")));
        o && (a.extensions = { ...a.extensions, [Pt]: zr(e) }, a.requires = [Pt, ...e.rigPhysics ? ["web.kotlin-physics-v1"] : [], ...s ? ["web.kotlin-swing-v1"] : []]);
        const l = Math.max(1, (e.authoring?.canvas.height ?? 512) / 2);
        (a.parts.some(u => u.composite?.maskedBy?.length) || (e.authoring?.parts?.filter(u => u.offscreen && u.composite?.maskedBy?.length).length ?? 0) > 1 && a.drawables.some(u => u.maskedBy?.length)) && mi(a, l), i.set("model.json", new TextEncoder().encode(JSON.stringify(a)));
        const h = JSON.parse(new TextDecoder().decode(i.get("manifest.json")));
        h.files = await Promise.all([...i].filter(([u]) => u !== "manifest.json").map(async ([u, d]) => ({ path: u, bytes: d.length, sha256: await it(d) }))), i.set("manifest.json", new TextEncoder().encode(JSON.stringify(h)));
        const c = _t(St(i), "A2DR");
        if (r.onReport) {
            const u = i.get("lowering.json"), d = u ? JSON.parse(new TextDecoder().decode(u)) : void 0;
            r.onReport({ mode: o ? "legacy" : d?.fidelity?.mode === "sampled" ? "sampled" : d?.fidelity?.nativeGeometry === !0 ? "native" : "unreported", reasons: !o && Array.isArray(d?.fidelity?.reasons) ? d.fidelity.reasons : [], requiredCapabilities: a.requires ?? [] });
        }
        return c;
    }
    async function rn(e, r = {}) {
        if (qe(e), e.authoring?.parts?.some(se => se.composite?.color === "Additive"))
            throw new RangeError("SDK rig schema cannot distinguish generic Additive from legacy ADD; save A2DW");
        if (!e.authoring?.nativeCascade && e.authoring?.objectBlendShapes?.length && e.authoring?.warps?.length) {
            if (r.geometry === "sampled")
                throw new RangeError("Legacy warp morphs require exact native geometry");
            return rn(await Yo(e, se => rn(se, { ...r, preserveWarpLocals: !gn(se) })), r);
        }
        if ((e.authoring?.objectBlendShapes?.length || e.authoring?.objectChannelOverrides?.length) && !e.authoring.nativeCascade) {
            const se = await rn(rs(e), r), ge = await ut(ht(se).zip);
            ge.set("source/document.a2dw", await $n({ projectId: "runtime-source", history: { past: [], present: e, future: [] } }));
            const Ee = JSON.parse(new TextDecoder().decode(ge.get("manifest.json")));
            return Ee.files = await Promise.all([...ge].filter(([Ae]) => Ae !== "manifest.json").map(async ([Ae, Ce]) => ({ path: Ae, bytes: Ce.length, sha256: await it(Ce) }))), ge.set("manifest.json", new TextEncoder().encode(JSON.stringify(Ee))), _t(St(ge), "A2DR");
        }
        if (e.authoring?.nativeCascade)
            return ba(e, { ...r, geometry: r.geometry === "legacy" ? "native" : r.geometry }, rn);
        const s = e, o = r.geometry !== "sampled" ? va(e) : null;
        o && (e = o, qe(e));
        const n = r.geometry !== "sampled" ? Ia(e) : null;
        n && (e = n, qe(e));
        const i = r.geometry !== "sampled" ? qr(e) : null;
        i && (e = i, qe(e));
        const a = r.geometry !== "sampled" ? ka(e) : null;
        a && (e = a, qe(e));
        const l = r.geometry !== "sampled" ? en(e) : null;
        l && (e = l, qe(e));
        const h = r.geometry !== "sampled" ? Xr(e) : null;
        h && (e = h, qe(e));
        const c = r.geometry !== "sampled" ? Un(e) : null;
        c && (e = c, qe(e));
        const u = r.geometry !== "sampled" ? Zt(e) : null;
        u && (e = u, qe(e));
        const d = r.geometry !== "sampled" ? is(e) : null;
        d?.document && (e = d.document);
        const f = r.geometry !== "sampled" ? _a(e) : null;
        f && (e = f.document);
        const m = r.geometry !== "sampled" && !r.preserveWarpLocals ? gn(e) : null;
        if (!e.meshes.length)
            throw new RangeError("A2DR requires a drawable");
        if (e.p1Effects || e.authoring?.parameterSprings?.length)
            throw new RangeError("A2DR 1.1-rig lowering does not yet support dynamic physics");
        const _ = new Map, k = se => {
            const ge = _.get(se);
            if (ge !== void 0)
                return ge;
            const Ee = e.authoring.bones.find(Ce => Ce.id === se), Ae = JSON.stringify([Ee.parentId === null ? null : k(Ee.parentId), Ee.parameterId, Ee.direction, Ee.head]);
            return _.set(se, Ae), Ae;
        }, A = se => {
            const ge = e.authoring?.skins?.find(Ce => Ce.meshId === se);
            if (!ge)
                return e.authoring?.bones.find(Ce => Ce.drawableIds.includes(se))?.id ?? null;
            if (ge.mode === "joint-angle")
                return;
            let Ee, Ae = !1;
            for (const Ce of ge.vertices) {
                const Me = Ce.reduce((P, $) => P + $.weight, 0);
                if (!Number.isFinite(Me))
                    return;
                if (Me <= 1e-12) {
                    Ae = !0;
                    continue;
                }
                for (const P of Ce)
                    if (!(P.weight <= 0) && (Ee ??= P.boneId, k(P.boneId) !== k(Ee)))
                        return;
            }
            return Ee ? Ae ? void 0 : Ee : null;
        }, B = r.geometry !== "sampled" && (!e.authoring?.warps?.length || !!m) && e.meshes.every(se => A(se.id) !== void 0) && (!e.rotations.length || !e.meshes.some(se => A(se.id))), N = "__runtime_bone_";
        if (B && e.rotations.some(se => se.id.startsWith(N)))
            throw new RangeError("Reserved runtime bone id");
        const x = !e.authoring?.swings?.some(se => se.swingNative) && !m && r.geometry !== "sampled" && e.rotations.every(se => se.angleParameterId === null) && !e.authoring?.skins?.length && !e.authoring?.bones.length && (e.authoring?.warps?.length ?? 0) > 0 && e.authoring.warps.every(se => se.parentId === null), E = r.geometry !== "sampled" && B && (!e.authoring?.warps?.length || !!m), M = { nativeGeometry: E || x, mode: h ? "native-styled-skin" : i ? "native-dynamic-similarity-skin-warp" : c ? "native-mixed-skin" : a ? "native-static-similarity-skin-warp" : l ? "native-joint-angle-skin" : u ? "native-linear-skin-glue" : m ? "native-similarity-warp-rotation" : x ? d?.document ? "native-composed-warp" : "native-warp" : E ? "native-rotation-skin-glue" : "sampled", reasons: [] };
        if (M.nativeGeometry || ((e.authoring?.warps?.length ?? 0) > 0 && e.rotations.length && M.reasons.push("warp/rotation coordinate composition not yet represented losslessly"), e.authoring?.warps?.some(se => se.parentId !== null) && M.reasons.push(d?.reason ?? "nested non-affine warp coordinate convention not yet matched"), e.meshes.some(se => A(se.id) === void 0) && M.reasons.push("multi-influence or per-vertex mixed skin has no verified native representation"), e.rotations.length && e.meshes.some(se => A(se.id)) && M.reasons.push("rigid skin plus independent rotation composition not yet matched"), M.reasons.length || M.reasons.push("explicit sampled geometry requested")), r.requireLossless && !M.nativeGeometry)
            throw new RangeError("Lossless A2DR unavailable: " + M.reasons.join("; "));
        const S = se => {
            let ge = 1, Ee = 1;
            for (; se !== null;) {
                const Ae = e.rotations.find(Ce => Ce.id === se);
                Ae.transform.flipX && (ge = -ge), Ae.transform.flipY && (Ee = -Ee), se = Ae.parentId;
            }
            return [ge, Ee];
        }, I = E || x ? { ...e, rotations: x ? e.rotations : [], authoring: e.authoring ? { ...e.authoring, glues: [], bones: B ? [] : e.authoring.bones, skins: B ? [] : e.authoring.skins, warps: x || m ? [] : e.authoring.warps, swings: x ? [] : e.authoring.swings } : void 0, meshes: e.meshes.map(se => { const [ge, Ee] = E ? S(se.parentId) : [1, 1], Ae = B ? e.authoring?.bones.find(Ce => Ce.id === A(se.id)) : void 0; return { ...se, parentId: x ? se.parentId : null, forms: se.forms.map(Ce => Float32Array.from(Ce, (Me, P) => (Me - (Ae?.head[P % 2] ?? 0)) * (P % 2 ? Ee : ge))) }; }) } : e, U = new Set;
        for (const se of e.meshes)
            for (const ge of se.grid.axes)
                U.add(ge.parameterId);
        for (const se of E || x ? [] : e.rotations)
            se.angleParameterId && U.add(se.angleParameterId);
        for (const se of B ? [] : e.authoring?.bones ?? [])
            U.add(se.parameterId);
        for (const se of x || m ? [] : e.authoring?.warps ?? [])
            for (const ge of se.axes)
                U.add(ge.parameterId);
        for (const se of x ? [] : e.authoring?.swings ?? [])
            U.add(se.parameterId), se.swingNative?.parameterIds.forEach(ge => U.add(ge));
        for (const se of [...e.authoring?.appearanceForms ?? [], ...e.authoring?.partForms ?? []])
            for (const ge of se.axes)
                U.add(ge.parameterId);
        const Z = e.parameters.filter(se => U.has(se.id)).map(se => {
            const ge = new Set([se.min, se.defaultValue, se.max]);
            for (const Ee of e.meshes)
                for (const Ae of Ee.grid.axes)
                    if (Ae.parameterId === se.id)
                        for (const Ce of Ae.keys)
                            ge.add(Ce);
            for (const Ee of [...e.authoring?.warps ?? [], ...e.authoring?.appearanceForms ?? [], ...e.authoring?.partForms ?? []])
                for (const Ae of Ee.axes)
                    if (Ae.parameterId === se.id)
                        for (const Ce of Ae.keys)
                            ge.add(Ce);
            return { parameterId: se.id, keys: [...ge].sort((Ee, Ae) => Ee - Ae) };
        }), W = Z.reduce((se, ge) => se * ge.keys.length, 1);
        if (Z.length > 4 || W > 256 || W * e.meshes.reduce((se, ge) => se + ge.forms[0].length, 0) > 2e6)
            throw new RangeError("A2DR sampled runtime budget: at most 4 axes/256 forms/2M coordinates");
        const g = new Map, O = [];
        for (const se of e.textures ?? []) {
            const ge = `textures/${O.length}.png`;
            g.set(ge, await di(se.width, se.height, se.rgba)), O.push({ id: se.id, path: ge });
        }
        const C = "__a2dr_solid";
        if (e.textures?.some(se => se.id === C))
            throw new RangeError("Reserved runtime texture id");
        if (e.meshes.some(se => !se.textureId)) {
            const se = `textures/${O.length}.png`;
            g.set(se, await di(1, 1, Uint8Array.of(51, 204, 153, 255))), O.push({ id: C, path: se });
        }
        const V = Object.fromEntries(e.parameters.map(se => [se.id, se.defaultValue])), q = hs(I, V), J = Array.from({ length: W }, (se, ge) => { let Ee = ge; const Ae = Z.map(Me => { const P = Ee % Me.keys.length; return Ee = Math.floor(Ee / Me.keys.length), P; }), Ce = { ...V }; return Z.forEach((Me, P) => { Ce[Me.parameterId] = Me.keys[Ae[P]]; }), { coordinate: Ae, pose: Ce, meshes: hs(I, Ce) }; }), fe = e.authoring?.parts ?? [], Q = se => {
            for (; se !== null;) {
                const ge = fe.find(Ee => Ee.id === se);
                if (ge.offscreen)
                    return se;
                se = ge.parentId;
            }
            return null;
        }, re = fe.filter(se => se.offscreen || se.groupMode !== void 0).map(se => {
            const ge = se.groupMode !== void 0 ? se.parentId : Q(se.parentId);
            return { id: se.id, parentId: ge, groupMode: se.groupMode ?? "isolated", ...se.enabled !== void 0 ? { enabled: se.enabled } : {}, visible: se.visible, composite: { maskedBy: se.composite?.maskedBy ?? [], invertMask: se.composite?.invertMask ?? !1, colorComposition: se.composite ? { Normal: "NORMAL", AdditivePremultiplied: "ADD", MultiplyPremultiplied: "MULTIPLY", Additive: "ADD", AdditiveGlow: "ADD_GLOW", Darken: "DARKEN", Multiply: "MULTIPLY_53", ColorBurn: "COLOR_BURN", LinearBurn: "LINEAR_BURN", Lighten: "LIGHTEN", Screen: "SCREEN", ColorDodge: "COLOR_DODGE", Overlay: "OVERLAY", SoftLight: "SOFT_LIGHT", HardLight: "HARD_LIGHT", LinearLight: "LINEAR_LIGHT", Hue: "HUE", Color: "COLOR" }[se.composite.color] : "NORMAL", alphaComposition: se.composite ? { Over: "OVER", Atop: "ATOP", Out: "OUT", Conjoint: "CONJOINT", Disjoint: "DISJOINT" }[se.composite.alpha] : "OVER" }, grid: { axes: Z, cells: J.map(Ee => {
                        const Ae = wa(e, se.id, Ee.pose, ge ?? void 0), Ce = e.meshes.filter(Me => {
                            let P = e.authoring?.appearances?.find($ => $.meshId === Me.id)?.partId ?? null;
                            for (; P !== null;) {
                                if (P === se.id)
                                    return !0;
                                P = fe.find($ => $.id === P).parentId;
                            }
                            return !1;
                        }).map(Me => Jt(e, Me.id, Ee.pose).drawOrder);
                        return { coordinate: Ee.coordinate, form: { drawOrder: se.drawOrder ?? (Ce.length ? Math.min(...Ce) : 0), opacity: Ae.visible ? Ae.opacity : 0, multiplyColor: [...Ae.multiply, 1], screenColor: [...Ae.screen, 0] } };
                    }) } };
        }), me = B ? e.meshes.flatMap(se => {
            const ge = A(se.id);
            if (!ge)
                return [];
            const Ee = [];
            let Ae = ge;
            for (; Ae !== null;) {
                const P = e.authoring.bones.find($ => $.id === Ae);
                Ee.unshift(P), Ae = P.parentId;
            }
            const [Ce, Me] = S(se.parentId);
            return Ee.map((P, $) => { const Y = e.parameters.find(pe => pe.id === P.parameterId), ue = [...new Set([Y.min, Y.defaultValue, Y.max, ...[P.minAngle / P.direction, P.maxAngle / P.direction].filter(pe => pe >= Y.min && pe <= Y.max)])].sort((pe, ce) => pe - ce); return { id: `${N}${se.id}_${P.id}`, type: "rotation", parentId: $ ? `${N}${se.id}_${Ee[$ - 1].id}` : se.parentId, partId: null, baseAngle: 0, visible: !0, enabled: !0, grid: { axes: [{ parameterId: Y.id, keys: ue }], cells: ue.map((pe, ce) => { const t = Math.max(P.minAngle, Math.min(P.maxAngle, pe * P.direction)), y = $ ? Ee[$ - 1].head : [0, 0]; return { coordinate: [ce], form: { opacity: 1, angleDegrees: -t * Ce * Me, origin: [(P.head[0] - y[0]) * Ce, -(P.head[1] - y[1]) * Me], scale: 1, reflectX: !1, reflectY: !1 } }; }) } }; });
        }) : [], oe = E ? e.rotations.map(se => { const ge = e.parameters.find(Me => Me.id === se.angleParameterId), [Ee, Ae] = S(se.parentId), Ce = ge ? [...new Set([ge.min, ge.defaultValue, ge.max])].sort((Me, P) => Me - P) : []; return { id: se.id, type: "rotation", parentId: se.parentId, partId: null, baseAngle: 0, visible: !0, enabled: !0, grid: { axes: ge ? [{ parameterId: ge.id, keys: Ce }] : [], cells: (ge ? Ce : [0]).map((Me, P) => ({ coordinate: ge ? [P] : [], form: { opacity: 1, angleDegrees: -(se.transform.angleDegrees + Me * (ge ? se.degreesPerUnit : 0)) * Ee * Ae, origin: [se.transform.ox * Ee, -se.transform.oy * Ae], scale: se.transform.scale, reflectX: !1, reflectY: !1 } })) } }; }) : [], be = new Map, ye = [];
        if (m && E) {
            const se = new Set([...e.rotations.map(Ae => Ae.id), ...e.meshes.map(Ae => Ae.id), ...e.authoring.warps.map(Ae => Ae.id)]);
            let ge = 0;
            const Ee = () => {
                let Ae;
                do
                    Ae = `__similarity_${ge++}`;
                while (se.has(Ae));
                return se.add(Ae), Ae;
            };
            for (const Ae of e.meshes) {
                const Ce = m.filter(({ warp: pe }) => pe.meshIds.includes(Ae.id));
                let Me = Ce.find(({ warp: pe }) => !Ce.some(ce => ce.warp.parentId === pe.id));
                const P = [];
                for (; Me;)
                    P.push(Me), Me = m.find(pe => pe.warp.id === Me.warp.parentId);
                let $ = null;
                for (const { warp: pe, forms: ce } of P.reverse()) {
                    const t = Ee();
                    ye.push({ id: t, parentId: $, type: "rotation", partId: null, baseAngle: 0, visible: !0, enabled: !0, grid: { axes: pe.axes.map(y => ({ ...y, keys: [...y.keys] })), cells: ce.map((y, b) => {
                                const R = Array(pe.axes.length).fill(0);
                                for (let j = 0; j < pe.axes.length; j++)
                                    R[j] = b % pe.axes[j].keys.length, b = Math.floor(b / pe.axes[j].keys.length);
                                return { coordinate: R, form: { opacity: 1, angleDegrees: -y.angle, origin: [y.origin[0], -y.origin[1]], scale: y.scale, reflectX: !1, reflectY: !1 } };
                            }) } }), $ = t;
                }
                const Y = [];
                let ue = oe.find(pe => pe.id === Ae.parentId);
                for (; ue;)
                    Y.push(ue), ue = oe.find(pe => pe.id === ue.parentId);
                for (const pe of Y.reverse()) {
                    const ce = Ee();
                    ye.push({ ...pe, id: ce, parentId: $ }), $ = ce;
                }
                be.set(Ae.id, $);
            }
        }
        const xe = e.meshes.map(se => { const ge = x ? e.authoring?.warps?.find(Y => Y.meshIds.includes(se.id) && !e.authoring?.warps?.some(ue => ue.meshIds.includes(se.id) && ue.parentId === Y.id)) : void 0, Ee = (Y, ue) => ge ? (Y - ge.bounds[ue % 2]) / ge.bounds[2 + ue % 2] : ue % 2 ? -Y : Y, Ae = (Y, ue) => ge ? Y / ge.bounds[2 + ue % 2] : Y * (ue % 2 ? -1 : 1), Ce = q.find(Y => Y.id === se.id).positions, Me = Q(e.authoring?.appearances?.find(Y => Y.meshId === se.id)?.partId ?? null), P = kr(e, se.id), $ = Ir(e, se.id); return { id: se.id, parentId: m ? be.get(se.id) ?? null : ge?.id ?? (E ? A(se.id) ? `${N}${se.id}_${A(se.id)}` : se.parentId : null), partId: fe.some(Y => Y.groupMode !== void 0) ? e.authoring?.appearances?.find(Y => Y.meshId === se.id)?.partId ?? Me : Me, textureId: se.textureId ?? C, visible: P.visible, positions: Array.from(Ce, Ee), indices: Array.from(se.indices, (Y, ue) => ge || !$.culling ? Y : se.indices[Math.floor(ue / 3) * 3 + [0, 2, 1][ue % 3]]), uvs: se.uvs ? Array.from(se.uvs) : Array(Ce.length).fill(.5), maskedBy: $?.maskedBy ?? [], invertMask: $?.invert ?? !1, culling: $?.culling ?? !1, grid: { axes: Z, cells: J.map(Y => { const ue = Y.meshes.find(ce => ce.id === se.id), pe = Jt(e, se.id, Y.pose, Me ?? void 0); return { coordinate: Y.coordinate, form: { vertexOffsets: Array.from(ue.positions, (ce, t) => Math.fround(Ae(ce - Ce[t], t))), opacity: pe.visible ? pe.opacity * P.opacity : 0, drawOrder: pe.drawOrder, multiplyColor: [...pe.multiply, 1], screenColor: [...pe.screen, 0] } }; }) }, colorComposition: Jt(e, se.id, V).blend === "additive" ? "ADD" : Jt(e, se.id, V).blend === "multiplicative" ? "MULTIPLY" : "NORMAL", alphaComposition: "OVER" }; }), _e = x ? (e.authoring?.warps ?? []).map(se => ({ id: se.id, type: "warp", parentId: se.parentId, partId: null, rows: se.rows, columns: se.cols, bilinear: se.bilinear, visible: !0, enabled: !0, grid: (() => {
                const ge = new Map(se.axes.map(Me => [Me.parameterId, new Set(Me.keys)])), Ee = e.authoring?.swings?.filter(Me => Me.warpId === se.id) ?? [];
                for (const Me of Ee) {
                    const P = e.parameters.find(Y => Y.id === Me.parameterId);
                    let $ = ge.get(P.id);
                    $ || ($ = new Set, ge.set(P.id, $)), $.add(P.min), $.add(P.defaultValue), $.add(P.max);
                }
                const Ae = [...ge].map(([Me, P]) => ({ parameterId: Me, keys: [...P].sort(($, Y) => $ - Y) })), Ce = Qe(Ae);
                if (Ae.length > 4 || Ce.cellCount > 256)
                    throw new RangeError("Native warp/swing grid budget");
                return { axes: Ae, cells: Array.from({ length: Ce.cellCount }, (Me, P) => {
                        let $ = P;
                        const Y = { ...V }, ue = Ae.map(ce => { const t = $ % ce.keys.length; return $ = Math.floor($ / ce.keys.length), Y[ce.parameterId] = ce.keys[t], t; }), pe = Dt(Qe(se.axes), se.forms.map(ce => Float32Array.from(ce)), Y);
                        if (!pe)
                            throw new RangeError("Warp sampling hole");
                        for (const ce of Ee) {
                            const t = e.parameters.find(R => R.id === ce.parameterId), y = Y[t.id], b = y >= t.defaultValue ? (y - t.defaultValue) / (t.max - t.defaultValue || 1) : (y - t.defaultValue) / (t.defaultValue - t.min || 1);
                            for (let R = 0; R < pe.length; R += 2) {
                                const j = R + (ce.axis === "x" ? 0 : 1), K = Math.floor(R / 2 / (se.cols + 1)) / se.rows;
                                pe[j] = pe[j] + b * ce.amplitude * K;
                            }
                        }
                        return { coordinate: ue, form: { controlPoints: Array.from(pe, (ce, t) => { const y = e.authoring?.warps?.find(b => b.id === se.parentId); return y ? (ce - y.bounds[t % 2]) / y.bounds[2 + t % 2] : t % 2 ? -ce : ce; }), opacity: 1 } };
                    }) };
            })() })) : [], Fe = { runtimeSchemaVersion: "1.1-rig", canvas: { width: 2, height: 2, originX: 0, originY: 0, pixelsPerUnit: 1 }, parameters: e.parameters.map(se => ({ id: se.id, minimum: se.min, maximum: se.max, default: se.defaultValue, repeat: se.repeat ?? !1, type: se.kind === "blend_shape" ? "BLEND_SHAPE" : "NORMAL" })), parts: re, deformers: [...m ? ye : oe, ...me, ..._e], glues: E || x ? (e.authoring?.glues ?? []).map(se => ({ id: se.id, meshA: se.meshA, meshB: se.meshB, pairs: se.pairs.map(ge => ({ indexA: ge.a, indexB: ge.b, weightA: ge.weightA, weightB: ge.weightB })), grid: { axes: [], cells: [{ coordinate: [], form: { intensity: se.intensity } }] } })) : [], drawables: xe, resources: { textures: O, physics: { settings: [] }, motions: [], expressions: [] } };
        for (const [se, ge] of (e.authoring?.motions ?? []).entries()) {
            const Ee = `motions/${se}.motion3.json`;
            g.set(Ee, new TextEncoder().encode(JSON.stringify(Mo({ ...ge, curves: ge.curves.map(Ae => Ae.keys.length === 1 ? { ...Ae, keys: [Ae.keys[0], { ...Ae.keys[0], time: Ae.keys[0].time < ge.duration ? ge.duration : 0 }].sort((Ce, Me) => Ce.time - Me.time) } : Ae) })))), Fe.resources.motions.push({ id: ge.id, path: Ee });
        }
        const Oe = e.authoring?.expressions ?? [];
        for (const [se, ge] of Oe.entries()) {
            const Ee = `expressions/authored-${se}.exp3.json`;
            g.set(Ee, new TextEncoder().encode(Do(ge, e))), Fe.resources.expressions.push({ id: ge.id, path: Ee });
        }
        for (const [se, ge] of (e.authoring?.modelPresets ?? []).entries()) {
            if (Oe.some(Ae => Ae.id === ge.id))
                continue;
            const Ee = `expressions/${se}.exp3.json`;
            g.set(Ee, new TextEncoder().encode(JSON.stringify({ Type: "a2deditor Expression", FadeInTime: 0, FadeOutTime: 0, Parameters: Object.entries(ge.parameters).map(([Ae, Ce]) => ({ Id: Ae, Value: Ce, Blend: "Overwrite" })) }))), Fe.resources.expressions.push({ id: ge.id, path: Ee });
        }
        const Pe = se => [...re.filter(ge => ge.parentId === se).map(ge => ({ type: "part", id: ge.id })), ...xe.filter(ge => ge.partId === se).map(ge => ({ type: "drawable", id: ge.id }))];
        for (const se of re)
            Object.assign(se, { children: Pe(se.id) });
        Object.assign(Fe, { rootChildren: Pe(null) }), g.set("model.json", new TextEncoder().encode(JSON.stringify(Fe))), g.set("source/document.a2dw", await $n({ projectId: "runtime", history: { past: [], present: s, future: [] } })), g.set("lowering.json", new TextEncoder().encode(JSON.stringify({ contract: "web-evaluated-rig-v1", exactAtKeys: !0, betweenKeys: E || x ? x ? "native-warp/swing/local-mesh-interpolation" : "native-rotation/glue/local-mesh-interpolation" : "linear-approximation", fidelity: M, nativeRotation: E, nativeWarp: x, axes: Z, source: "source/document.a2dw", coordinateConversion: "editor-y-up to Core source-y-down" })));
        const Te = await Promise.all([...g].map(async ([se, ge]) => ({ path: se, bytes: ge.length, sha256: await it(ge) })));
        return g.set("manifest.json", new TextEncoder().encode(JSON.stringify({ format: Qt, version: 1, kind: "runtime", editable: !1, runtimeSchemaVersion: "1.1-rig", entry: "model.json", requiredFeatures: ["mesh.solid-v1"], files: Te }))), _t(St(g), "A2DR");
    }
    async function Da(e) {
        const r = ht(e);
        if (r.kind !== "A2DR")
            throw new RangeError("Expected A2DR");
        const s = await ut(r.zip);
        if (s.has("runtime.json")) {
            if (JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(s.get("runtime.json"))).contract !== "a2dr-document-v1" || !s.has("document.a2dw"))
                throw new RangeError("Invalid legacy runtime snapshot");
            return (await xi(s.get("document.a2dw"))).history.present;
        }
        const o = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(s.get("manifest.json") ?? new Uint8Array));
        if (o.format !== "A2DEditor" && !Dn(o.format) || o.kind !== "runtime" || o.runtimeSchemaVersion !== "1.1-rig" || o.entry !== "model.json" || !Array.isArray(o.files))
            throw new RangeError("Invalid runtime manifest");
        const n = new Set;
        for (const l of o.files) {
            if (!l || typeof l.path != "string" || n.has(l.path) || !Number.isSafeInteger(l.bytes) || typeof l.sha256 != "string")
                throw new RangeError("Invalid runtime inventory");
            n.add(l.path);
            const h = s.get(l.path);
            if (!h || h.length !== l.bytes || await it(h) !== l.sha256)
                throw new RangeError("Runtime file integrity mismatch");
        }
        if (n.size !== s.size - 1 || !n.has("model.json"))
            throw new RangeError("Runtime inventory mismatch");
        const i = JSON.parse(new TextDecoder().decode(s.get("model.json")));
        if (Gr(i), i.extensions?.[Pt])
            return Vr(i.extensions[Pt]);
        const a = s.get("source/document.a2dw");
        return !a || !o.files.some(l => l.path === "source/document.a2dw") ? Wr(s) : (await xi(a)).history.present;
    }
    async function Ca(e) {
        const r = await ut(e), s = c => {
            const u = r.get(c);
            if (!u)
                throw new RangeError(`Missing Python workspace entry: ${c}`);
            return JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(u));
        }, o = s("manifest.json");
        if (!["a2deditor", "a2deditor", "A2DEditor"].includes(o.format) || o.kind !== "workspace" || o.editable !== !0 || o.version !== 1 || o.workspaceSchemaVersion !== "python-rig-workspace-1" || o.runtimeSchemaVersion !== "1.1-rig" || o.entry !== "model.json" || !/^[a-zA-Z0-9-]{1,64}$/.test(o.projectId) || !Array.isArray(o.files) || o.files.length !== r.size - 1)
            throw new RangeError("Unsupported Python workspace manifest");
        const n = new Set;
        for (const c of o.files) {
            const u = r.get(c.path);
            if (!u || c.path === "manifest.json" || n.has(c.path) || u.length !== c.bytes || await it(u) !== c.sha256)
                throw new RangeError("Python workspace integrity mismatch");
            n.add(c.path);
        }
        const i = `workspace/${o.projectId}/`, a = s("workspace.json"), l = s(i + "HEAD.json");
        if (a.schema !== "python-rig-workspace-1" || a.projectId !== o.projectId || !Number.isInteger(a.past) || a.past < 0 || !Number.isInteger(a.future) || a.future < 0 || a.past + a.future > 100 || l.nodeId !== String(a.past) || !Array.isArray(l.order) || l.order.length !== a.past + a.future + 1)
            throw new RangeError("Python workspace history mismatch");
        const h = [];
        for (let c = 0; c < l.order.length; c++) {
            const u = `${i}history/snapshots/${c}.json`, d = s(`${i}history/nodes/${c}.json`);
            if (l.order[c] !== String(c) || d.id !== String(c) || d.parentId !== (c ? String(c - 1) : null) || d.snapshot !== u)
                throw new RangeError("Python workspace node mismatch");
            const f = new Map([...r].filter(([_]) => !_.startsWith("workspace/") && !["manifest.json", "workspace.json"].includes(_)));
            if (f.set("model.json", r.get(u)), !f.get("model.json"))
                throw new RangeError("Missing Python workspace snapshot");
            const m = [];
            for (const [_, k] of f)
                m.push({ path: _, bytes: k.length, sha256: await it(k) });
            f.set("manifest.json", new TextEncoder().encode(JSON.stringify({ format: "a2deditor", kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.1-rig", entry: "model.json", requiredFeatures: o.requiredFeatures, files: m }))), h.push(await Da(_t(St(f), "A2DR")));
        }
        return { projectId: o.projectId, history: { past: h.slice(0, a.past), present: h[a.past], future: h.slice(a.past + 1) } };
    }
    const Ma = new TextEncoder, xt = new TextDecoder("utf-8", { fatal: !0 });
    function Pa(e) { return { projectId: crypto.randomUUID(), history: { past: [], present: e, future: [] } }; }
    function ps(e) { return { ...e, authoring: void 0, deformPaths: void 0, viewAssets: void 0, materialLibrary: void 0, parameters: e.parameters.map(r => ({ id: r.id, min: r.min, max: r.max, defaultValue: r.defaultValue })) }; }
    function at(e) { return Ma.encode(JSON.stringify(e)); }
    async function $n(e, r) {
        const { projectId: s } = e, o = e.journal;
        o && ms(o);
        const n = o ? { past: o.nodes.slice(0, o.nodes.findIndex(f => f.id === o.head)).map(f => f.document), present: o.nodes.find(f => f.id === o.head).document, future: o.nodes.slice(o.nodes.findIndex(f => f.id === o.head) + 1).map(f => f.document) } : e.history;
        for (const f of [...n.past, n.present, ...n.future])
            qe(f);
        if (!/^[a-zA-Z0-9-]{1,64}$/.test(s) || n.past.length + n.future.length > 100)
            throw new RangeError("Workspace ID/history budget");
        const i = await ut(ht(await Br(ps(n.present))).zip), a = JSON.parse(xt.decode(i.get("manifest.json")));
        i.delete("manifest.json");
        const l = [...n.past, n.present, ...n.future], h = `workspace/${s}/`, c = n.past.length;
        for (let f = 0; f < l.length; f++) {
            const m = l[f].parameters.filter(k => k.kind !== void 0 || k.repeat !== void 0).map(k => ({ id: k.id, ...k.kind !== void 0 ? { kind: k.kind } : {}, ...k.repeat !== void 0 ? { repeat: k.repeat } : {} }));
            m.length && i.set(`${h}history/parameter-metadata/${f}.json`, at(m));
            const _ = l[f].parameters.filter(k => k.name !== void 0).map(k => ({ id: k.id, name: k.name }));
            _.length && i.set(`${h}history/parameter-names/${f}.json`, at(_)), l[f].materialLibrary && i.set(`${h}history/materials/${f}.json`, at(l[f].materialLibrary)), l[f].viewAssets && i.set(`${h}history/view-assets/${f}.json`, at(l[f].viewAssets)), l[f].deformPaths && i.set(`${h}history/paths/${f}.json`, at(l[f].deformPaths)), l[f].rigPhysics && i.set(`${h}history/rig-physics/${f}.json`, at(l[f].rigPhysics)), l[f].authoring && i.set(`${h}history/authoring/${f}.json`, at(l[f].authoring)), i.set(`${h}history/snapshots/${f}.a2dr`, await Br(ps(l[f]))), i.set(`${h}history/nodes/${f}.json`, at({ id: String(f), parentId: f ? String(f - 1) : null, snapshot: `${h}history/snapshots/${f}.a2dr` }));
        }
        i.set(`${h}HEAD.json`, at({ nodeId: String(c), order: l.map((f, m) => String(m)) })), i.set("workspace.json", at({ schema: "web-p1-workspace-4", projectId: s, past: c, future: n.future.length })), o && i.set(`${h}branches.json`, at({ version: 1, head: o.head, nodes: o.nodes.map(f => ({ id: f.id, parent: f.parent, children: f.children, label: f.label })) }));
        const u = {};
        for (const [f, m] of [...i]) {
            if (!f.startsWith(`${h}history/snapshots/`))
                continue;
            const _ = await ut(ht(m).zip);
            for (const [k, A] of _) {
                const B = `resources/${await it(A)}`;
                u[`${f}/${k}`] = B, i.set(B, A);
            }
            i.delete(f);
        }
        i.set(`${h}resources.json`, at({ schema: "workspace-resources-1", entries: u }));
        const d = [];
        for (const [f, m] of i)
            d.push({ path: f, bytes: m.length, sha256: await it(m) });
        return i.set("manifest.json", at({ format: Qt, kind: "workspace", editable: !0, version: 1, workspaceSchemaVersion: "web-p1-workspace-1", projectId: s, runtimeSchemaVersion: a.runtimeSchemaVersion, entry: "model.json", requiredFeatures: a.requiredFeatures, files: d })), _t(St(i), "A2DW");
    }
    async function xi(e) {
        if (Mr(e) === "A2DR")
            throw new RangeError(xo);
        const r = await ut(ht(e).zip), s = x => {
            const E = r.get(x);
            if (!E)
                throw new RangeError(`Missing workspace file: ${x}`);
            const M = xt.decode(E);
            if (M.length > 8 * 1024 * 1024)
                throw new RangeError("Workspace JSON budget");
            let S = 0, I = !1, U = !1;
            for (const Z of M)
                if (I)
                    U ? U = !1 : Z === "\\" ? U = !0 : Z === '"' && (I = !1);
                else if (Z === '"')
                    I = !0;
                else if (Z === "{" || Z === "[") {
                    if (++S > 32)
                        throw new RangeError("Workspace depth");
                }
                else
                    (Z === "}" || Z === "]") && S--;
            return JSON.parse(M);
        }, o = (x, E) => {
            if (Object.keys(x).sort().join("|") !== E.sort().join("|"))
                throw new RangeError("Unsupported workspace fields; refuse lossy load");
        }, n = s("manifest.json");
        if (n.workspaceSchemaVersion === "python-rig-workspace-1")
            return Ca(ht(e).zip);
        if (o(n, ["format", "kind", "editable", "version", "workspaceSchemaVersion", "projectId", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]), n.format !== "A2DEditor" && !Dn(n.format) || n.kind !== "workspace" || n.editable !== !0 || n.version !== 1 || n.workspaceSchemaVersion !== "web-p1-workspace-1" || !["1.0-minimal", "1.0-textured"].includes(n.runtimeSchemaVersion) || n.entry !== "model.json" || !/^[a-zA-Z0-9-]{1,64}$/.test(n.projectId) || !Array.isArray(n.requiredFeatures) || n.requiredFeatures.some(x => ![...qt, Cn, "texture.rgba8-v1", "mask.rect-v1", "physics.pendulum-fixture-v1"].includes(x)))
            throw new RangeError("Unsupported or contradictory workspace manifest");
        if (!Array.isArray(n.files) || n.files.length + 1 !== r.size)
            throw new RangeError("Workspace inventory mismatch");
        const i = new Set;
        for (const x of n.files) {
            if (o(x, ["path", "bytes", "sha256"]), typeof x.path != "string" || x.path === "manifest.json" || i.has(x.path))
                throw new RangeError("Duplicate inventory");
            i.add(x.path);
            const E = r.get(x.path);
            if (!E || x.bytes !== E.length || x.sha256 !== await it(E))
                throw new RangeError("Workspace integrity mismatch");
        }
        const a = `workspace/${n.projectId}/`, l = `${a}resources.json`;
        if (r.has(l)) {
            const x = s(l);
            if (o(x, ["schema", "entries"]), x.schema !== "workspace-resources-1" || !x.entries || typeof x.entries != "object" || Array.isArray(x.entries))
                throw new RangeError("Invalid resource index");
            const E = Object.entries(x.entries);
            if (E.length > 32768)
                throw new RangeError("Resource reference budget");
            const M = new Set;
            let S = 0;
            for (const [U, Z] of E) {
                if (!U.startsWith(`${a}history/snapshots/`) || U.split("/").some(g => !g || g === "." || g === "..") || r.has(U) || typeof Z != "string" || !/^resources\/[0-9a-f]{64}$/.test(Z))
                    throw new RangeError("Invalid resource reference");
                const W = r.get(Z);
                if (!W || Z !== `resources/${await it(W)}`)
                    throw new RangeError("Missing or corrupt resource");
                if (S += W.length, S > 512 * 1024 * 1024)
                    throw new RangeError("Expanded resource budget");
                M.add(Z);
            }
            for (const U of r.keys())
                if (U.startsWith("resources/") && !M.has(U))
                    throw new RangeError("Unreferenced resource");
            const I = new Map;
            for (const [U, Z] of E) {
                const W = U.match(/^(.*\/history\/snapshots\/[0-9]+\.a2dr)\/(.+)$/);
                if (!W)
                    throw new RangeError("Invalid snapshot resource");
                const g = I.get(W[1]) ?? new Map;
                g.set(W[2], r.get(Z)), I.set(W[1], g);
            }
            for (const [U, Z] of I)
                r.set(U, _t(St(Z), "A2DR"));
            for (const U of M)
                r.delete(U);
            r.delete(l);
        }
        const h = s("workspace.json"), c = `workspace/${n.projectId}/`, u = s(`${c}HEAD.json`);
        if (o(h, ["schema", "projectId", "past", "future"]), o(u, ["nodeId", "order"]), !["web-p1-workspace-1", "web-p1-workspace-2", "web-p1-workspace-3", "web-p1-workspace-4"].includes(h.schema) || h.projectId !== n.projectId || !Number.isInteger(h.past) || h.past < 0 || !Number.isInteger(h.future) || h.future < 0 || h.past + h.future > 100 || u.nodeId !== String(h.past) || !Array.isArray(u.order) || u.order.length !== h.past + h.future + 1)
            throw new RangeError("Workspace history mismatch");
        const d = new Set(["manifest.json", "model.json", "workspace.json", `${c}HEAD.json`, "thumbnail.png"]);
        if (n.runtimeSchemaVersion === "1.0-textured")
            for (const x of r.keys())
                /^textures\/(0|[1-9]\d*)\.png$/.test(x) && d.add(x);
        n.requiredFeatures.includes("physics.pendulum-fixture-v1") && d.add("physics.json");
        const f = async (x) => {
            const E = new Map([["model.json", x]]);
            if (n.runtimeSchemaVersion === "1.0-textured")
                for (const [S, I] of r)
                    /^textures\/(0|[1-9]\d*)\.png$/.test(S) && E.set(S, I);
            if (n.requiredFeatures.includes("physics.pendulum-fixture-v1")) {
                const S = r.get("physics.json");
                if (!S)
                    throw new RangeError("Missing physics");
                E.set("physics.json", S);
            }
            const M = [];
            for (const [S, I] of E)
                M.push({ path: S, bytes: I.length, sha256: await it(I) });
            return E.set("manifest.json", at({ format: Qt, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: n.runtimeSchemaVersion, entry: "model.json", requiredFeatures: n.requiredFeatures, files: M })), Nr(_t(St(E), "A2DR"));
        }, m = [];
        for (let x = 0; x < u.order.length; x++) {
            if (u.order[x] !== String(x))
                throw new RangeError("Invalid history order");
            const E = `${c}history/nodes/${x}.json`, M = `${c}history/snapshots/${x}.${h.schema !== "web-p1-workspace-1" ? "a2dr" : "json"}`, S = s(E);
            if (o(S, ["id", "parentId", "snapshot"]), d.add(E), d.add(M), S.id !== String(x) || S.parentId !== (x ? String(x - 1) : null) || S.snapshot !== M)
                throw new RangeError("Invalid history node");
            const I = r.get(M);
            if (!I)
                throw new RangeError("Missing snapshot");
            const U = h.schema !== "web-p1-workspace-1" ? await Nr(I) : await f(I), Z = `${c}history/materials/${x}.json`;
            r.has(Z) && (d.add(Z), U.materialLibrary = JSON.parse(xt.decode(r.get(Z))), qe(U));
            const W = `${c}history/view-assets/${x}.json`;
            r.has(W) && (d.add(W), U.viewAssets = JSON.parse(xt.decode(r.get(W))), qe(U));
            const g = `${c}history/paths/${x}.json`;
            r.has(g) && (d.add(g), U.deformPaths = JSON.parse(xt.decode(r.get(g))), qe(U));
            const O = `${c}history/rig-physics/${x}.json`;
            r.has(O) && (d.add(O), U.rigPhysics = JSON.parse(xt.decode(r.get(O))), qe(U));
            const C = `${c}history/authoring/${x}.json`;
            if (r.has(C) && (d.add(C), U.authoring = JSON.parse(xt.decode(r.get(C))), qe(U)), h.schema === "web-p1-workspace-3" || h.schema === "web-p1-workspace-4") {
                const V = `${c}history/parameter-names/${x}.json`, q = `${c}history/parameter-metadata/${x}.json`;
                if (h.schema === "web-p1-workspace-4" && r.has(q)) {
                    d.add(q);
                    const J = s(q);
                    if (!Array.isArray(J) || J.length > 256)
                        throw new RangeError("Parameter metadata budget");
                    const fe = new Set;
                    for (const Q of J) {
                        if (!Q || typeof Q != "object" || Object.keys(Q).some(re => !["id", "kind", "repeat"].includes(re)) || typeof Q.id != "string" || fe.has(Q.id) || !U.parameters.some(re => re.id === Q.id) || Q.kind === void 0 && Q.repeat === void 0 || Q.kind !== void 0 && !["normal", "blend_shape"].includes(Q.kind) || Q.repeat !== void 0 && typeof Q.repeat != "boolean")
                            throw new RangeError("Invalid parameter metadata");
                        fe.add(Q.id), U.parameters = U.parameters.map(re => re.id === Q.id ? { ...re, ...Q } : re);
                    }
                }
                if (r.has(V)) {
                    d.add(V);
                    const J = s(V);
                    if (!Array.isArray(J) || J.length > 256)
                        throw new RangeError("Invalid parameter names");
                    const fe = new Map;
                    for (const Q of J) {
                        if (o(Q, ["id", "name"]), typeof Q.id != "string" || typeof Q.name != "string" || fe.has(Q.id) || !U.parameters.some(re => re.id === Q.id))
                            throw new RangeError("Invalid parameter name reference");
                        fe.set(Q.id, Q.name);
                    }
                    U.parameters = U.parameters.map(Q => fe.has(Q.id) ? { ...Q, name: fe.get(Q.id) } : Q);
                }
            }
            qe(U), m.push(U);
        }
        if (r.has(`${c}branches.json`) && d.add(`${c}branches.json`), [...r.keys()].some(x => !d.has(x)))
            throw new RangeError("Unsupported workspace data: refuse destructive save");
        const _ = await f(r.get("model.json")), k = r.get(`${c}history/snapshots/${h.past}.${h.schema !== "web-p1-workspace-1" ? "a2dr" : "json"}`), A = h.schema !== "web-p1-workspace-1" ? (await ut(ht(k).zip)).get("model.json") : k;
        if (xt.decode(r.get("model.json")) !== xt.decode(A))
            throw new RangeError("Runtime/editor revision mismatch");
        _.parameters = _.parameters.map(x => { const E = m[h.past].parameters.find(M => M.id === x.id); return E ? { ...E } : x; }), m[h.past].viewAssets && (_.viewAssets = m[h.past].viewAssets), m[h.past].deformPaths && (_.deformPaths = m[h.past].deformPaths), m[h.past].rigPhysics && (_.rigPhysics = m[h.past].rigPhysics), m[h.past].authoring && (_.authoring = m[h.past].authoring), m[h.past].materialLibrary && (_.materialLibrary = m[h.past].materialLibrary), qe(_);
        let B;
        const N = r.get(`${c}branches.json`);
        if (N) {
            const x = JSON.parse(xt.decode(N));
            if (x.version !== 1 || !Array.isArray(x.nodes) || x.nodes.length !== m.length)
                throw new RangeError("Invalid branch schema");
            B = { head: x.head, nodes: x.nodes.map((E, M) => ({ ...E, document: m[M] })) }, ms(B);
        }
        return { journal: B, projectId: n.projectId, history: { past: m.slice(0, h.past), present: _, future: m.slice(h.past + 1) } };
    }
    function ms(e) {
        if (!e.nodes.length || e.nodes.length > 101)
            throw new RangeError("Branch budget");
        const r = new Map;
        for (const s of e.nodes) {
            if (!/^n[0-9]+$/.test(s.id) || r.has(s.id) || (s.parent === null ? r.size !== 0 : !r.has(s.parent)) || !Array.isArray(s.children) || s.label !== void 0 && (typeof s.label != "string" || s.label.length > 256))
                throw new RangeError("Invalid branch ancestry");
            r.set(s.id, s);
        }
        if (!r.has(e.head))
            throw new RangeError("Missing branch head");
        for (const s of e.nodes) {
            const o = e.nodes.filter(n => n.parent === s.id).map(n => n.id);
            if (o.length !== s.children.length || new Set(s.children).size !== o.length || s.children.some(n => !o.includes(n)))
                throw new RangeError("Invalid branch children");
        }
    }
    const Ei = self;
    Ei.onmessage = async (e) => {
        try {
            const r = e.data;
            let s;
            const o = r.op === "export" ? await Fa(r.doc, { onReport: n => { s = n; } }) : r.op === "save" ? await $n(r.workspace) : await Ua(r.bytes);
            Ei.postMessage({ ok: !0, value: o, report: s }, o instanceof Uint8Array ? [o.buffer] : []);
        }
        catch (r) {
            Ei.postMessage({ ok: !1, error: r instanceof Error ? r.message : String(r) });
        }
    };
    async function Ua(e) { return e[0] === 56 && e[1] === 66 && e[2] === 80 && e[3] === 83 ? Pa(ho(e)) : xi(e); }
})();
