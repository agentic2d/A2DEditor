(function () {
    "use strict";
    var zt = {}, Ye = {}, Wn = {}, yt = {}, Vt = {}, wt = {}, Gt = {}, Ci;
    function Ds() {
        if (Ci)
            return Gt;
        Ci = 1;
        const e = 4, i = 0, s = 1, o = 2;
        function n(F) {
            let Q = F.length;
            for (; --Q >= 0;)
                F[Q] = 0;
        }
        const r = 0, a = 1, l = 2, h = 3, c = 258, u = 29, f = 256, d = f + 1 + u, m = 30, k = 19, S = 2 * d + 1, x = 15, N = 16, z = 7, M = 256, A = 16, E = 17, D = 18, I = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]), T = new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]), W = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7]), P = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), p = 512, _ = new Array((d + 2) * 2);
        n(_);
        const C = new Array(m * 2);
        n(C);
        const V = new Array(p);
        n(V);
        const Z = new Array(c - h + 1);
        n(Z);
        const Y = new Array(u);
        n(Y);
        const oe = new Array(m);
        n(oe);
        function re(F, Q, w, G, H) { this.static_tree = F, this.extra_bits = Q, this.extra_base = w, this.elems = G, this.max_length = H, this.has_stree = F && F.length; }
        let ne, me, ae;
        function ve(F, Q) { this.dyn_tree = F, this.max_code = 0, this.stat_desc = Q; }
        const we = F => F < 256 ? V[F] : V[256 + (F >>> 7)], Fe = (F, Q) => { F.pending_buf[F.pending++] = Q & 255, F.pending_buf[F.pending++] = Q >>> 8 & 255; }, be = (F, Q, w) => { F.bi_valid > N - w ? (F.bi_buf |= Q << F.bi_valid & 65535, Fe(F, F.bi_buf), F.bi_buf = Q >> N - F.bi_valid, F.bi_valid += w - N) : (F.bi_buf |= Q << F.bi_valid & 65535, F.bi_valid += w); }, xe = (F, Q, w) => { be(F, w[Q * 2], w[Q * 2 + 1]); }, Ae = (F, Q) => {
            let w = 0;
            do
                w |= F & 1, F >>>= 1, w <<= 1;
            while (--Q > 0);
            return w >>> 1;
        }, De = F => { F.bi_valid === 16 ? (Fe(F, F.bi_buf), F.bi_buf = 0, F.bi_valid = 0) : F.bi_valid >= 8 && (F.pending_buf[F.pending++] = F.bi_buf & 255, F.bi_buf >>= 8, F.bi_valid -= 8); }, Le = (F, Q) => {
            const w = Q.dyn_tree, G = Q.max_code, H = Q.stat_desc.static_tree, q = Q.stat_desc.has_stree, j = Q.stat_desc.extra_bits, fe = Q.stat_desc.extra_base, R = Q.stat_desc.max_length;
            let le, ke, Ie, Ue, Ce, Ge, v = 0;
            for (Ue = 0; Ue <= x; Ue++)
                F.bl_count[Ue] = 0;
            for (w[F.heap[F.heap_max] * 2 + 1] = 0, le = F.heap_max + 1; le < S; le++)
                ke = F.heap[le], Ue = w[w[ke * 2 + 1] * 2 + 1] + 1, Ue > R && (Ue = R, v++), w[ke * 2 + 1] = Ue, !(ke > G) && (F.bl_count[Ue]++, Ce = 0, ke >= fe && (Ce = j[ke - fe]), Ge = w[ke * 2], F.opt_len += Ge * (Ue + Ce), q && (F.static_len += Ge * (H[ke * 2 + 1] + Ce)));
            if (v !== 0) {
                do {
                    for (Ue = R - 1; F.bl_count[Ue] === 0;)
                        Ue--;
                    F.bl_count[Ue]--, F.bl_count[Ue + 1] += 2, F.bl_count[R]--, v -= 2;
                } while (v > 0);
                for (Ue = R; Ue !== 0; Ue--)
                    for (ke = F.bl_count[Ue]; ke !== 0;)
                        Ie = F.heap[--le], !(Ie > G) && (w[Ie * 2 + 1] !== Ue && (F.opt_len += (Ue - w[Ie * 2 + 1]) * w[Ie * 2], w[Ie * 2 + 1] = Ue), ke--);
            }
        }, se = (F, Q, w) => {
            const G = new Array(x + 1);
            let H = 0, q, j;
            for (q = 1; q <= x; q++)
                H = H + w[q - 1] << 1, G[q] = H;
            for (j = 0; j <= Q; j++) {
                let fe = F[j * 2 + 1];
                fe !== 0 && (F[j * 2] = Ae(G[fe]++, fe));
            }
        }, ge = () => {
            let F, Q, w, G, H;
            const q = new Array(x + 1);
            for (w = 0, G = 0; G < u - 1; G++)
                for (Y[G] = w, F = 0; F < 1 << I[G]; F++)
                    Z[w++] = G;
            for (Z[w - 1] = G, H = 0, G = 0; G < 16; G++)
                for (oe[G] = H, F = 0; F < 1 << T[G]; F++)
                    V[H++] = G;
            for (H >>= 7; G < m; G++)
                for (oe[G] = H << 7, F = 0; F < 1 << T[G] - 7; F++)
                    V[256 + H++] = G;
            for (Q = 0; Q <= x; Q++)
                q[Q] = 0;
            for (F = 0; F <= 143;)
                _[F * 2 + 1] = 8, F++, q[8]++;
            for (; F <= 255;)
                _[F * 2 + 1] = 9, F++, q[9]++;
            for (; F <= 279;)
                _[F * 2 + 1] = 7, F++, q[7]++;
            for (; F <= 287;)
                _[F * 2 + 1] = 8, F++, q[8]++;
            for (se(_, d + 1, q), F = 0; F < m; F++)
                C[F * 2 + 1] = 5, C[F * 2] = Ae(F, 5);
            ne = new re(_, I, f + 1, d, x), me = new re(C, T, 0, m, x), ae = new re(new Array(0), W, 0, k, z);
        }, Oe = F => {
            let Q;
            for (Q = 0; Q < d; Q++)
                F.dyn_ltree[Q * 2] = 0;
            for (Q = 0; Q < m; Q++)
                F.dyn_dtree[Q * 2] = 0;
            for (Q = 0; Q < k; Q++)
                F.bl_tree[Q * 2] = 0;
            F.dyn_ltree[M * 2] = 1, F.opt_len = F.static_len = 0, F.sym_next = F.matches = 0;
        }, Ee = F => { F.bi_valid > 8 ? Fe(F, F.bi_buf) : F.bi_valid > 0 && (F.pending_buf[F.pending++] = F.bi_buf), F.bi_buf = 0, F.bi_valid = 0; }, Me = (F, Q, w, G) => { const H = Q * 2, q = w * 2; return F[H] < F[q] || F[H] === F[q] && G[Q] <= G[w]; }, Pe = (F, Q, w) => {
            const G = F.heap[w];
            let H = w << 1;
            for (; H <= F.heap_len && (H < F.heap_len && Me(Q, F.heap[H + 1], F.heap[H], F.depth) && H++, !Me(Q, G, F.heap[H], F.depth));)
                F.heap[w] = F.heap[H], w = H, H <<= 1;
            F.heap[w] = G;
        }, U = (F, Q, w) => {
            let G, H, q = 0, j, fe;
            if (F.sym_next !== 0)
                do
                    G = F.pending_buf[F.sym_buf + q++] & 255, G += (F.pending_buf[F.sym_buf + q++] & 255) << 8, H = F.pending_buf[F.sym_buf + q++], G === 0 ? xe(F, H, Q) : (j = Z[H], xe(F, j + f + 1, Q), fe = I[j], fe !== 0 && (H -= Y[j], be(F, H, fe)), G--, j = we(G), xe(F, j, w), fe = T[j], fe !== 0 && (G -= oe[j], be(F, G, fe)));
                while (q < F.sym_next);
            xe(F, M, Q);
        }, $ = (F, Q) => {
            const w = Q.dyn_tree, G = Q.stat_desc.static_tree, H = Q.stat_desc.has_stree, q = Q.stat_desc.elems;
            let j, fe, R = -1, le;
            for (F.heap_len = 0, F.heap_max = S, j = 0; j < q; j++)
                w[j * 2] !== 0 ? (F.heap[++F.heap_len] = R = j, F.depth[j] = 0) : w[j * 2 + 1] = 0;
            for (; F.heap_len < 2;)
                le = F.heap[++F.heap_len] = R < 2 ? ++R : 0, w[le * 2] = 1, F.depth[le] = 0, F.opt_len--, H && (F.static_len -= G[le * 2 + 1]);
            for (Q.max_code = R, j = F.heap_len >> 1; j >= 1; j--)
                Pe(F, w, j);
            le = q;
            do
                j = F.heap[1], F.heap[1] = F.heap[F.heap_len--], Pe(F, w, 1), fe = F.heap[1], F.heap[--F.heap_max] = j, F.heap[--F.heap_max] = fe, w[le * 2] = w[j * 2] + w[fe * 2], F.depth[le] = (F.depth[j] >= F.depth[fe] ? F.depth[j] : F.depth[fe]) + 1, w[j * 2 + 1] = w[fe * 2 + 1] = le, F.heap[1] = le++, Pe(F, w, 1);
            while (F.heap_len >= 2);
            F.heap[--F.heap_max] = F.heap[1], Le(F, Q), se(w, R, F.bl_count);
        }, K = (F, Q, w) => {
            let G, H = -1, q, j = Q[1], fe = 0, R = 7, le = 4;
            for (j === 0 && (R = 138, le = 3), Q[(w + 1) * 2 + 1] = 65535, G = 0; G <= w; G++)
                q = j, j = Q[(G + 1) * 2 + 1], !(++fe < R && q === j) && (fe < le ? F.bl_tree[q * 2] += fe : q !== 0 ? (q !== H && F.bl_tree[q * 2]++, F.bl_tree[A * 2]++) : fe <= 10 ? F.bl_tree[E * 2]++ : F.bl_tree[D * 2]++, fe = 0, H = q, j === 0 ? (R = 138, le = 3) : q === j ? (R = 6, le = 3) : (R = 7, le = 4));
        }, ue = (F, Q, w) => {
            let G, H = -1, q, j = Q[1], fe = 0, R = 7, le = 4;
            for (j === 0 && (R = 138, le = 3), G = 0; G <= w; G++)
                if (q = j, j = Q[(G + 1) * 2 + 1], !(++fe < R && q === j)) {
                    if (fe < le)
                        do
                            xe(F, q, F.bl_tree);
                        while (--fe !== 0);
                    else
                        q !== 0 ? (q !== H && (xe(F, q, F.bl_tree), fe--), xe(F, A, F.bl_tree), be(F, fe - 3, 2)) : fe <= 10 ? (xe(F, E, F.bl_tree), be(F, fe - 3, 3)) : (xe(F, D, F.bl_tree), be(F, fe - 11, 7));
                    fe = 0, H = q, j === 0 ? (R = 138, le = 3) : q === j ? (R = 6, le = 3) : (R = 7, le = 4);
                }
        }, pe = F => {
            let Q;
            for (K(F, F.dyn_ltree, F.l_desc.max_code), K(F, F.dyn_dtree, F.d_desc.max_code), $(F, F.bl_desc), Q = k - 1; Q >= 3 && F.bl_tree[P[Q] * 2 + 1] === 0; Q--)
                ;
            return F.opt_len += 3 * (Q + 1) + 5 + 5 + 4, Q;
        }, de = (F, Q, w, G) => {
            let H;
            for (be(F, Q - 257, 5), be(F, w - 1, 5), be(F, G - 4, 4), H = 0; H < G; H++)
                be(F, F.bl_tree[P[H] * 2 + 1], 3);
            ue(F, F.dyn_ltree, Q - 1), ue(F, F.dyn_dtree, w - 1);
        }, t = F => {
            let Q = 4093624447, w;
            for (w = 0; w <= 31; w++, Q >>>= 1)
                if (Q & 1 && F.dyn_ltree[w * 2] !== 0)
                    return i;
            if (F.dyn_ltree[18] !== 0 || F.dyn_ltree[20] !== 0 || F.dyn_ltree[26] !== 0)
                return s;
            for (w = 32; w < f; w++)
                if (F.dyn_ltree[w * 2] !== 0)
                    return s;
            return i;
        };
        let y = !1;
        const b = F => { y || (ge(), y = !0), F.l_desc = new ve(F.dyn_ltree, ne), F.d_desc = new ve(F.dyn_dtree, me), F.bl_desc = new ve(F.bl_tree, ae), F.bi_buf = 0, F.bi_valid = 0, Oe(F); }, O = (F, Q, w, G) => { be(F, (r << 1) + (G ? 1 : 0), 3), Ee(F), Fe(F, w), Fe(F, ~w), w && F.pending_buf.set(F.window.subarray(Q, Q + w), F.pending), F.pending += w; }, B = F => { be(F, a << 1, 3), xe(F, M, _), De(F); }, J = (F, Q, w, G) => { let H, q, j = 0; F.level > 0 ? (F.strm.data_type === o && (F.strm.data_type = t(F)), $(F, F.l_desc), $(F, F.d_desc), j = pe(F), H = F.opt_len + 3 + 7 >>> 3, q = F.static_len + 3 + 7 >>> 3, q <= H && (H = q)) : H = q = w + 5, w + 4 <= H && Q !== -1 ? O(F, Q, w, G) : F.strategy === e || q === H ? (be(F, (a << 1) + (G ? 1 : 0), 3), U(F, _, C)) : (be(F, (l << 1) + (G ? 1 : 0), 3), de(F, F.l_desc.max_code + 1, F.d_desc.max_code + 1, j + 1), U(F, F.dyn_ltree, F.dyn_dtree)), Oe(F), G && Ee(F); }, ce = (F, Q, w) => (F.pending_buf[F.sym_buf + F.sym_next++] = Q, F.pending_buf[F.sym_buf + F.sym_next++] = Q >> 8, F.pending_buf[F.sym_buf + F.sym_next++] = w, Q === 0 ? F.dyn_ltree[w * 2]++ : (F.matches++, Q--, F.dyn_ltree[(Z[w] + f + 1) * 2]++, F.dyn_dtree[we(Q) * 2]++), F.sym_next === F.sym_end);
        return Gt._tr_init = b, Gt._tr_stored_block = O, Gt._tr_flush_block = J, Gt._tr_tally = ce, Gt._tr_align = B, Gt;
    }
    var Xn, Mi;
    function Pi() {
        return Mi || (Mi = 1, Xn = (i, s, o, n) => {
            let r = i & 65535 | 0, a = i >>> 16 & 65535 | 0, l = 0;
            for (; o !== 0;) {
                l = o > 2e3 ? 2e3 : o, o -= l;
                do
                    r = r + s[n++] | 0, a = a + r | 0;
                while (--l);
                r %= 65521, a %= 65521;
            }
            return r | a << 16 | 0;
        }), Xn;
    }
    var qn, Ui;
    function Li() {
        if (Ui)
            return qn;
        Ui = 1;
        const e = () => {
            let o, n = [];
            for (var r = 0; r < 256; r++) {
                o = r;
                for (var a = 0; a < 8; a++)
                    o = o & 1 ? 3988292384 ^ o >>> 1 : o >>> 1;
                n[r] = o;
            }
            return n;
        }, i = new Uint32Array(e());
        return qn = (o, n, r, a) => {
            const l = i, h = a + r;
            o ^= -1;
            for (let c = a; c < h; c++)
                o = o >>> 8 ^ l[(o ^ n[c]) & 255];
            return o ^ -1;
        }, qn;
    }
    var Zn, Ti;
    function Yn() { return Ti || (Ti = 1, Zn = { 2: "need dictionary", 1: "stream end", 0: "", "-1": "file error", "-2": "stream error", "-3": "data error", "-4": "insufficient memory", "-5": "buffer error", "-6": "incompatible version" }), Zn; }
    var Kn, ji;
    function Ht() { return ji || (ji = 1, Kn = { Z_NO_FLUSH: 0, Z_PARTIAL_FLUSH: 1, Z_SYNC_FLUSH: 2, Z_FULL_FLUSH: 3, Z_FINISH: 4, Z_BLOCK: 5, Z_TREES: 6, Z_OK: 0, Z_STREAM_END: 1, Z_NEED_DICT: 2, Z_ERRNO: -1, Z_STREAM_ERROR: -2, Z_DATA_ERROR: -3, Z_MEM_ERROR: -4, Z_BUF_ERROR: -5, Z_NO_COMPRESSION: 0, Z_BEST_SPEED: 1, Z_BEST_COMPRESSION: 9, Z_DEFAULT_COMPRESSION: -1, Z_FILTERED: 1, Z_HUFFMAN_ONLY: 2, Z_RLE: 3, Z_FIXED: 4, Z_DEFAULT_STRATEGY: 0, Z_BINARY: 0, Z_TEXT: 1, Z_UNKNOWN: 2, Z_DEFLATED: 8 }), Kn; }
    var Bi;
    function Cs() {
        if (Bi)
            return wt;
        Bi = 1;
        const { _tr_init: e, _tr_stored_block: i, _tr_flush_block: s, _tr_tally: o, _tr_align: n } = Ds(), r = Pi(), a = Li(), l = Yn(), { Z_NO_FLUSH: h, Z_PARTIAL_FLUSH: c, Z_FULL_FLUSH: u, Z_FINISH: f, Z_BLOCK: d, Z_OK: m, Z_STREAM_END: k, Z_STREAM_ERROR: S, Z_DATA_ERROR: x, Z_BUF_ERROR: N, Z_DEFAULT_COMPRESSION: z, Z_FILTERED: M, Z_HUFFMAN_ONLY: A, Z_RLE: E, Z_FIXED: D, Z_DEFAULT_STRATEGY: I, Z_UNKNOWN: T, Z_DEFLATED: W } = Ht(), P = 9, p = 15, _ = 8, Z = 256 + 1 + 29, Y = 30, oe = 19, re = 2 * Z + 1, ne = 15, me = 3, ae = 258, ve = ae + me + 1, we = 32, Fe = 42, be = 57, xe = 69, Ae = 73, De = 91, Le = 103, se = 113, ge = 666, Oe = 1, Ee = 2, Me = 3, Pe = 4, U = 3, $ = (g, ee) => (g.msg = l[ee], ee), K = g => g * 2 - (g > 4 ? 9 : 0), ue = g => {
            let ee = g.length;
            for (; --ee >= 0;)
                g[ee] = 0;
        }, pe = g => {
            let ee, L, ie, te = g.w_size;
            ee = g.hash_size, ie = ee;
            do
                L = g.head[--ie], g.head[ie] = L >= te ? L - te : 0;
            while (--ee);
            ee = te, ie = ee;
            do
                L = g.prev[--ie], g.prev[ie] = L >= te ? L - te : 0;
            while (--ee);
        };
        let t = (g, ee, L) => (ee << g.hash_shift ^ L) & g.hash_mask;
        const y = g => { const ee = g.state; let L = ee.pending; L > g.avail_out && (L = g.avail_out), L !== 0 && (g.output.set(ee.pending_buf.subarray(ee.pending_out, ee.pending_out + L), g.next_out), g.next_out += L, ee.pending_out += L, g.total_out += L, g.avail_out -= L, ee.pending -= L, ee.pending === 0 && (ee.pending_out = 0)); }, b = (g, ee) => { s(g, g.block_start >= 0 ? g.block_start : -1, g.strstart - g.block_start, ee), g.block_start = g.strstart, y(g.strm); }, O = (g, ee) => { g.pending_buf[g.pending++] = ee; }, B = (g, ee) => { g.pending_buf[g.pending++] = ee >>> 8 & 255, g.pending_buf[g.pending++] = ee & 255; }, J = (g, ee, L, ie) => { let te = g.avail_in; return te > ie && (te = ie), te === 0 ? 0 : (g.avail_in -= te, ee.set(g.input.subarray(g.next_in, g.next_in + te), L), g.state.wrap === 1 ? g.adler = r(g.adler, ee, te, L) : g.state.wrap === 2 && (g.adler = a(g.adler, ee, te, L)), g.next_in += te, g.total_in += te, te); }, ce = (g, ee) => {
            let L = g.max_chain_length, ie = g.strstart, te, Se, Re = g.prev_length, _e = g.nice_match;
            const Te = g.strstart > g.w_size - ve ? g.strstart - (g.w_size - ve) : 0, je = g.window, Be = g.w_mask, We = g.prev, Ne = g.strstart + ae;
            let Ve = je[ie + Re - 1], ze = je[ie + Re];
            g.prev_length >= g.good_match && (L >>= 2), _e > g.lookahead && (_e = g.lookahead);
            do
                if (te = ee, !(je[te + Re] !== ze || je[te + Re - 1] !== Ve || je[te] !== je[ie] || je[++te] !== je[ie + 1])) {
                    ie += 2, te++;
                    do
                        ;
                    while (je[++ie] === je[++te] && je[++ie] === je[++te] && je[++ie] === je[++te] && je[++ie] === je[++te] && je[++ie] === je[++te] && je[++ie] === je[++te] && je[++ie] === je[++te] && je[++ie] === je[++te] && ie < Ne);
                    if (Se = ae - (Ne - ie), ie = Ne - ae, Se > Re) {
                        if (g.match_start = ee, Re = Se, Se >= _e)
                            break;
                        Ve = je[ie + Re - 1], ze = je[ie + Re];
                    }
                }
            while ((ee = We[ee & Be]) > Te && --L !== 0);
            return Re <= g.lookahead ? Re : g.lookahead;
        }, F = g => {
            const ee = g.w_size;
            let L, ie, te;
            do {
                if (ie = g.window_size - g.lookahead - g.strstart, g.strstart >= ee + (ee - ve) && (g.window.set(g.window.subarray(ee, ee + ee - ie), 0), g.match_start -= ee, g.strstart -= ee, g.block_start -= ee, g.insert > g.strstart && (g.insert = g.strstart), pe(g), ie += ee), g.strm.avail_in === 0)
                    break;
                if (L = J(g.strm, g.window, g.strstart + g.lookahead, ie), g.lookahead += L, g.lookahead + g.insert >= me)
                    for (te = g.strstart - g.insert, g.ins_h = g.window[te], g.ins_h = t(g, g.ins_h, g.window[te + 1]); g.insert && (g.ins_h = t(g, g.ins_h, g.window[te + me - 1]), g.prev[te & g.w_mask] = g.head[g.ins_h], g.head[g.ins_h] = te, te++, g.insert--, !(g.lookahead + g.insert < me));)
                        ;
            } while (g.lookahead < ve && g.strm.avail_in !== 0);
        }, Q = (g, ee) => {
            let L = g.pending_buf_size - 5 > g.w_size ? g.w_size : g.pending_buf_size - 5, ie, te, Se, Re = 0, _e = g.strm.avail_in;
            do {
                if (ie = 65535, Se = g.bi_valid + 42 >> 3, g.strm.avail_out < Se || (Se = g.strm.avail_out - Se, te = g.strstart - g.block_start, ie > te + g.strm.avail_in && (ie = te + g.strm.avail_in), ie > Se && (ie = Se), ie < L && (ie === 0 && ee !== f || ee === h || ie !== te + g.strm.avail_in)))
                    break;
                Re = ee === f && ie === te + g.strm.avail_in ? 1 : 0, i(g, 0, 0, Re), g.pending_buf[g.pending - 4] = ie, g.pending_buf[g.pending - 3] = ie >> 8, g.pending_buf[g.pending - 2] = ~ie, g.pending_buf[g.pending - 1] = ~ie >> 8, y(g.strm), te && (te > ie && (te = ie), g.strm.output.set(g.window.subarray(g.block_start, g.block_start + te), g.strm.next_out), g.strm.next_out += te, g.strm.avail_out -= te, g.strm.total_out += te, g.block_start += te, ie -= te), ie && (J(g.strm, g.strm.output, g.strm.next_out, ie), g.strm.next_out += ie, g.strm.avail_out -= ie, g.strm.total_out += ie);
            } while (Re === 0);
            return _e -= g.strm.avail_in, _e && (_e >= g.w_size ? (g.matches = 2, g.window.set(g.strm.input.subarray(g.strm.next_in - g.w_size, g.strm.next_in), 0), g.strstart = g.w_size, g.insert = g.strstart) : (g.window_size - g.strstart <= _e && (g.strstart -= g.w_size, g.window.set(g.window.subarray(g.w_size, g.w_size + g.strstart), 0), g.matches < 2 && g.matches++, g.insert > g.strstart && (g.insert = g.strstart)), g.window.set(g.strm.input.subarray(g.strm.next_in - _e, g.strm.next_in), g.strstart), g.strstart += _e, g.insert += _e > g.w_size - g.insert ? g.w_size - g.insert : _e), g.block_start = g.strstart), g.high_water < g.strstart && (g.high_water = g.strstart), Re ? Pe : ee !== h && ee !== f && g.strm.avail_in === 0 && g.strstart === g.block_start ? Ee : (Se = g.window_size - g.strstart, g.strm.avail_in > Se && g.block_start >= g.w_size && (g.block_start -= g.w_size, g.strstart -= g.w_size, g.window.set(g.window.subarray(g.w_size, g.w_size + g.strstart), 0), g.matches < 2 && g.matches++, Se += g.w_size, g.insert > g.strstart && (g.insert = g.strstart)), Se > g.strm.avail_in && (Se = g.strm.avail_in), Se && (J(g.strm, g.window, g.strstart, Se), g.strstart += Se, g.insert += Se > g.w_size - g.insert ? g.w_size - g.insert : Se), g.high_water < g.strstart && (g.high_water = g.strstart), Se = g.bi_valid + 42 >> 3, Se = g.pending_buf_size - Se > 65535 ? 65535 : g.pending_buf_size - Se, L = Se > g.w_size ? g.w_size : Se, te = g.strstart - g.block_start, (te >= L || (te || ee === f) && ee !== h && g.strm.avail_in === 0 && te <= Se) && (ie = te > Se ? Se : te, Re = ee === f && g.strm.avail_in === 0 && ie === te ? 1 : 0, i(g, g.block_start, ie, Re), g.block_start += ie, y(g.strm)), Re ? Me : Oe);
        }, w = (g, ee) => {
            let L, ie;
            for (;;) {
                if (g.lookahead < ve) {
                    if (F(g), g.lookahead < ve && ee === h)
                        return Oe;
                    if (g.lookahead === 0)
                        break;
                }
                if (L = 0, g.lookahead >= me && (g.ins_h = t(g, g.ins_h, g.window[g.strstart + me - 1]), L = g.prev[g.strstart & g.w_mask] = g.head[g.ins_h], g.head[g.ins_h] = g.strstart), L !== 0 && g.strstart - L <= g.w_size - ve && (g.match_length = ce(g, L)), g.match_length >= me)
                    if (ie = o(g, g.strstart - g.match_start, g.match_length - me), g.lookahead -= g.match_length, g.match_length <= g.max_lazy_match && g.lookahead >= me) {
                        g.match_length--;
                        do
                            g.strstart++, g.ins_h = t(g, g.ins_h, g.window[g.strstart + me - 1]), L = g.prev[g.strstart & g.w_mask] = g.head[g.ins_h], g.head[g.ins_h] = g.strstart;
                        while (--g.match_length !== 0);
                        g.strstart++;
                    }
                    else
                        g.strstart += g.match_length, g.match_length = 0, g.ins_h = g.window[g.strstart], g.ins_h = t(g, g.ins_h, g.window[g.strstart + 1]);
                else
                    ie = o(g, 0, g.window[g.strstart]), g.lookahead--, g.strstart++;
                if (ie && (b(g, !1), g.strm.avail_out === 0))
                    return Oe;
            }
            return g.insert = g.strstart < me - 1 ? g.strstart : me - 1, ee === f ? (b(g, !0), g.strm.avail_out === 0 ? Me : Pe) : g.sym_next && (b(g, !1), g.strm.avail_out === 0) ? Oe : Ee;
        }, G = (g, ee) => {
            let L, ie, te;
            for (;;) {
                if (g.lookahead < ve) {
                    if (F(g), g.lookahead < ve && ee === h)
                        return Oe;
                    if (g.lookahead === 0)
                        break;
                }
                if (L = 0, g.lookahead >= me && (g.ins_h = t(g, g.ins_h, g.window[g.strstart + me - 1]), L = g.prev[g.strstart & g.w_mask] = g.head[g.ins_h], g.head[g.ins_h] = g.strstart), g.prev_length = g.match_length, g.prev_match = g.match_start, g.match_length = me - 1, L !== 0 && g.prev_length < g.max_lazy_match && g.strstart - L <= g.w_size - ve && (g.match_length = ce(g, L), g.match_length <= 5 && (g.strategy === M || g.match_length === me && g.strstart - g.match_start > 4096) && (g.match_length = me - 1)), g.prev_length >= me && g.match_length <= g.prev_length) {
                    te = g.strstart + g.lookahead - me, ie = o(g, g.strstart - 1 - g.prev_match, g.prev_length - me), g.lookahead -= g.prev_length - 1, g.prev_length -= 2;
                    do
                        ++g.strstart <= te && (g.ins_h = t(g, g.ins_h, g.window[g.strstart + me - 1]), L = g.prev[g.strstart & g.w_mask] = g.head[g.ins_h], g.head[g.ins_h] = g.strstart);
                    while (--g.prev_length !== 0);
                    if (g.match_available = 0, g.match_length = me - 1, g.strstart++, ie && (b(g, !1), g.strm.avail_out === 0))
                        return Oe;
                }
                else if (g.match_available) {
                    if (ie = o(g, 0, g.window[g.strstart - 1]), ie && b(g, !1), g.strstart++, g.lookahead--, g.strm.avail_out === 0)
                        return Oe;
                }
                else
                    g.match_available = 1, g.strstart++, g.lookahead--;
            }
            return g.match_available && (ie = o(g, 0, g.window[g.strstart - 1]), g.match_available = 0), g.insert = g.strstart < me - 1 ? g.strstart : me - 1, ee === f ? (b(g, !0), g.strm.avail_out === 0 ? Me : Pe) : g.sym_next && (b(g, !1), g.strm.avail_out === 0) ? Oe : Ee;
        }, H = (g, ee) => {
            let L, ie, te, Se;
            const Re = g.window;
            for (;;) {
                if (g.lookahead <= ae) {
                    if (F(g), g.lookahead <= ae && ee === h)
                        return Oe;
                    if (g.lookahead === 0)
                        break;
                }
                if (g.match_length = 0, g.lookahead >= me && g.strstart > 0 && (te = g.strstart - 1, ie = Re[te], ie === Re[++te] && ie === Re[++te] && ie === Re[++te])) {
                    Se = g.strstart + ae;
                    do
                        ;
                    while (ie === Re[++te] && ie === Re[++te] && ie === Re[++te] && ie === Re[++te] && ie === Re[++te] && ie === Re[++te] && ie === Re[++te] && ie === Re[++te] && te < Se);
                    g.match_length = ae - (Se - te), g.match_length > g.lookahead && (g.match_length = g.lookahead);
                }
                if (g.match_length >= me ? (L = o(g, 1, g.match_length - me), g.lookahead -= g.match_length, g.strstart += g.match_length, g.match_length = 0) : (L = o(g, 0, g.window[g.strstart]), g.lookahead--, g.strstart++), L && (b(g, !1), g.strm.avail_out === 0))
                    return Oe;
            }
            return g.insert = 0, ee === f ? (b(g, !0), g.strm.avail_out === 0 ? Me : Pe) : g.sym_next && (b(g, !1), g.strm.avail_out === 0) ? Oe : Ee;
        }, q = (g, ee) => {
            let L;
            for (;;) {
                if (g.lookahead === 0 && (F(g), g.lookahead === 0)) {
                    if (ee === h)
                        return Oe;
                    break;
                }
                if (g.match_length = 0, L = o(g, 0, g.window[g.strstart]), g.lookahead--, g.strstart++, L && (b(g, !1), g.strm.avail_out === 0))
                    return Oe;
            }
            return g.insert = 0, ee === f ? (b(g, !0), g.strm.avail_out === 0 ? Me : Pe) : g.sym_next && (b(g, !1), g.strm.avail_out === 0) ? Oe : Ee;
        };
        function j(g, ee, L, ie, te) { this.good_length = g, this.max_lazy = ee, this.nice_length = L, this.max_chain = ie, this.func = te; }
        const fe = [new j(0, 0, 0, 0, Q), new j(4, 4, 8, 4, w), new j(4, 5, 16, 8, w), new j(4, 6, 32, 32, w), new j(4, 4, 16, 16, G), new j(8, 16, 32, 32, G), new j(8, 16, 128, 128, G), new j(8, 32, 128, 256, G), new j(32, 128, 258, 1024, G), new j(32, 258, 258, 4096, G)], R = g => { g.window_size = 2 * g.w_size, ue(g.head), g.max_lazy_match = fe[g.level].max_lazy, g.good_match = fe[g.level].good_length, g.nice_match = fe[g.level].nice_length, g.max_chain_length = fe[g.level].max_chain, g.strstart = 0, g.block_start = 0, g.lookahead = 0, g.insert = 0, g.match_length = g.prev_length = me - 1, g.match_available = 0, g.ins_h = 0; };
        function le() { this.strm = null, this.status = 0, this.pending_buf = null, this.pending_buf_size = 0, this.pending_out = 0, this.pending = 0, this.wrap = 0, this.gzhead = null, this.gzindex = 0, this.method = W, this.last_flush = -1, this.w_size = 0, this.w_bits = 0, this.w_mask = 0, this.window = null, this.window_size = 0, this.prev = null, this.head = null, this.ins_h = 0, this.hash_size = 0, this.hash_bits = 0, this.hash_mask = 0, this.hash_shift = 0, this.block_start = 0, this.match_length = 0, this.prev_match = 0, this.match_available = 0, this.strstart = 0, this.match_start = 0, this.lookahead = 0, this.prev_length = 0, this.max_chain_length = 0, this.max_lazy_match = 0, this.level = 0, this.strategy = 0, this.good_match = 0, this.nice_match = 0, this.dyn_ltree = new Uint16Array(re * 2), this.dyn_dtree = new Uint16Array((2 * Y + 1) * 2), this.bl_tree = new Uint16Array((2 * oe + 1) * 2), ue(this.dyn_ltree), ue(this.dyn_dtree), ue(this.bl_tree), this.l_desc = null, this.d_desc = null, this.bl_desc = null, this.bl_count = new Uint16Array(ne + 1), this.heap = new Uint16Array(2 * Z + 1), ue(this.heap), this.heap_len = 0, this.heap_max = 0, this.depth = new Uint16Array(2 * Z + 1), ue(this.depth), this.sym_buf = 0, this.lit_bufsize = 0, this.sym_next = 0, this.sym_end = 0, this.opt_len = 0, this.static_len = 0, this.matches = 0, this.insert = 0, this.bi_buf = 0, this.bi_valid = 0; }
        const ke = g => {
            if (!g)
                return 1;
            const ee = g.state;
            return !ee || ee.strm !== g || ee.status !== Fe && ee.status !== be && ee.status !== xe && ee.status !== Ae && ee.status !== De && ee.status !== Le && ee.status !== se && ee.status !== ge ? 1 : 0;
        }, Ie = g => {
            if (ke(g))
                return $(g, S);
            g.total_in = g.total_out = 0, g.data_type = T;
            const ee = g.state;
            return ee.pending = 0, ee.pending_out = 0, ee.wrap < 0 && (ee.wrap = -ee.wrap), ee.status = ee.wrap === 2 ? be : ee.wrap ? Fe : se, g.adler = ee.wrap === 2 ? 0 : 1, ee.last_flush = -2, e(ee), m;
        }, Ue = g => { const ee = Ie(g); return ee === m && R(g.state), ee; }, Ce = (g, ee) => ke(g) || g.state.wrap !== 2 ? S : (g.state.gzhead = ee, m), Ge = (g, ee, L, ie, te, Se) => {
            if (!g)
                return S;
            let Re = 1;
            if (ee === z && (ee = 6), ie < 0 ? (Re = 0, ie = -ie) : ie > 15 && (Re = 2, ie -= 16), te < 1 || te > P || L !== W || ie < 8 || ie > 15 || ee < 0 || ee > 9 || Se < 0 || Se > D || ie === 8 && Re !== 1)
                return $(g, S);
            ie === 8 && (ie = 9);
            const _e = new le;
            return g.state = _e, _e.strm = g, _e.status = Fe, _e.wrap = Re, _e.gzhead = null, _e.w_bits = ie, _e.w_size = 1 << _e.w_bits, _e.w_mask = _e.w_size - 1, _e.hash_bits = te + 7, _e.hash_size = 1 << _e.hash_bits, _e.hash_mask = _e.hash_size - 1, _e.hash_shift = ~~((_e.hash_bits + me - 1) / me), _e.window = new Uint8Array(_e.w_size * 2), _e.head = new Uint16Array(_e.hash_size), _e.prev = new Uint16Array(_e.w_size), _e.lit_bufsize = 1 << te + 6, _e.pending_buf_size = _e.lit_bufsize * 4, _e.pending_buf = new Uint8Array(_e.pending_buf_size), _e.sym_buf = _e.lit_bufsize, _e.sym_end = (_e.lit_bufsize - 1) * 3, _e.level = ee, _e.strategy = Se, _e.method = L, Ue(g);
        }, v = (g, ee) => Ge(g, ee, W, p, _, I), X = (g, ee) => {
            if (ke(g) || ee > d || ee < 0)
                return g ? $(g, S) : S;
            const L = g.state;
            if (!g.output || g.avail_in !== 0 && !g.input || L.status === ge && ee !== f)
                return $(g, g.avail_out === 0 ? N : S);
            const ie = L.last_flush;
            if (L.last_flush = ee, L.pending !== 0) {
                if (y(g), g.avail_out === 0)
                    return L.last_flush = -1, m;
            }
            else if (g.avail_in === 0 && K(ee) <= K(ie) && ee !== f)
                return $(g, N);
            if (L.status === ge && g.avail_in !== 0)
                return $(g, N);
            if (L.status === Fe && L.wrap === 0 && (L.status = se), L.status === Fe) {
                let te = W + (L.w_bits - 8 << 4) << 8, Se = -1;
                if (L.strategy >= A || L.level < 2 ? Se = 0 : L.level < 6 ? Se = 1 : L.level === 6 ? Se = 2 : Se = 3, te |= Se << 6, L.strstart !== 0 && (te |= we), te += 31 - te % 31, B(L, te), L.strstart !== 0 && (B(L, g.adler >>> 16), B(L, g.adler & 65535)), g.adler = 1, L.status = se, y(g), L.pending !== 0)
                    return L.last_flush = -1, m;
            }
            if (L.status === be) {
                if (g.adler = 0, O(L, 31), O(L, 139), O(L, 8), L.gzhead)
                    O(L, (L.gzhead.text ? 1 : 0) + (L.gzhead.hcrc ? 2 : 0) + (L.gzhead.extra ? 4 : 0) + (L.gzhead.name ? 8 : 0) + (L.gzhead.comment ? 16 : 0)), O(L, L.gzhead.time & 255), O(L, L.gzhead.time >> 8 & 255), O(L, L.gzhead.time >> 16 & 255), O(L, L.gzhead.time >> 24 & 255), O(L, L.level === 9 ? 2 : L.strategy >= A || L.level < 2 ? 4 : 0), O(L, L.gzhead.os & 255), L.gzhead.extra && L.gzhead.extra.length && (O(L, L.gzhead.extra.length & 255), O(L, L.gzhead.extra.length >> 8 & 255)), L.gzhead.hcrc && (g.adler = a(g.adler, L.pending_buf, L.pending, 0)), L.gzindex = 0, L.status = xe;
                else if (O(L, 0), O(L, 0), O(L, 0), O(L, 0), O(L, 0), O(L, L.level === 9 ? 2 : L.strategy >= A || L.level < 2 ? 4 : 0), O(L, U), L.status = se, y(g), L.pending !== 0)
                    return L.last_flush = -1, m;
            }
            if (L.status === xe) {
                if (L.gzhead.extra) {
                    let te = L.pending, Se = (L.gzhead.extra.length & 65535) - L.gzindex;
                    for (; L.pending + Se > L.pending_buf_size;) {
                        let _e = L.pending_buf_size - L.pending;
                        if (L.pending_buf.set(L.gzhead.extra.subarray(L.gzindex, L.gzindex + _e), L.pending), L.pending = L.pending_buf_size, L.gzhead.hcrc && L.pending > te && (g.adler = a(g.adler, L.pending_buf, L.pending - te, te)), L.gzindex += _e, y(g), L.pending !== 0)
                            return L.last_flush = -1, m;
                        te = 0, Se -= _e;
                    }
                    let Re = new Uint8Array(L.gzhead.extra);
                    L.pending_buf.set(Re.subarray(L.gzindex, L.gzindex + Se), L.pending), L.pending += Se, L.gzhead.hcrc && L.pending > te && (g.adler = a(g.adler, L.pending_buf, L.pending - te, te)), L.gzindex = 0;
                }
                L.status = Ae;
            }
            if (L.status === Ae) {
                if (L.gzhead.name) {
                    let te = L.pending, Se;
                    do {
                        if (L.pending === L.pending_buf_size) {
                            if (L.gzhead.hcrc && L.pending > te && (g.adler = a(g.adler, L.pending_buf, L.pending - te, te)), y(g), L.pending !== 0)
                                return L.last_flush = -1, m;
                            te = 0;
                        }
                        L.gzindex < L.gzhead.name.length ? Se = L.gzhead.name.charCodeAt(L.gzindex++) & 255 : Se = 0, O(L, Se);
                    } while (Se !== 0);
                    L.gzhead.hcrc && L.pending > te && (g.adler = a(g.adler, L.pending_buf, L.pending - te, te)), L.gzindex = 0;
                }
                L.status = De;
            }
            if (L.status === De) {
                if (L.gzhead.comment) {
                    let te = L.pending, Se;
                    do {
                        if (L.pending === L.pending_buf_size) {
                            if (L.gzhead.hcrc && L.pending > te && (g.adler = a(g.adler, L.pending_buf, L.pending - te, te)), y(g), L.pending !== 0)
                                return L.last_flush = -1, m;
                            te = 0;
                        }
                        L.gzindex < L.gzhead.comment.length ? Se = L.gzhead.comment.charCodeAt(L.gzindex++) & 255 : Se = 0, O(L, Se);
                    } while (Se !== 0);
                    L.gzhead.hcrc && L.pending > te && (g.adler = a(g.adler, L.pending_buf, L.pending - te, te));
                }
                L.status = Le;
            }
            if (L.status === Le) {
                if (L.gzhead.hcrc) {
                    if (L.pending + 2 > L.pending_buf_size && (y(g), L.pending !== 0))
                        return L.last_flush = -1, m;
                    O(L, g.adler & 255), O(L, g.adler >> 8 & 255), g.adler = 0;
                }
                if (L.status = se, y(g), L.pending !== 0)
                    return L.last_flush = -1, m;
            }
            if (g.avail_in !== 0 || L.lookahead !== 0 || ee !== h && L.status !== ge) {
                let te = L.level === 0 ? Q(L, ee) : L.strategy === A ? q(L, ee) : L.strategy === E ? H(L, ee) : fe[L.level].func(L, ee);
                if ((te === Me || te === Pe) && (L.status = ge), te === Oe || te === Me)
                    return g.avail_out === 0 && (L.last_flush = -1), m;
                if (te === Ee && (ee === c ? n(L) : ee !== d && (i(L, 0, 0, !1), ee === u && (ue(L.head), L.lookahead === 0 && (L.strstart = 0, L.block_start = 0, L.insert = 0))), y(g), g.avail_out === 0))
                    return L.last_flush = -1, m;
            }
            return ee !== f ? m : L.wrap <= 0 ? k : (L.wrap === 2 ? (O(L, g.adler & 255), O(L, g.adler >> 8 & 255), O(L, g.adler >> 16 & 255), O(L, g.adler >> 24 & 255), O(L, g.total_in & 255), O(L, g.total_in >> 8 & 255), O(L, g.total_in >> 16 & 255), O(L, g.total_in >> 24 & 255)) : (B(L, g.adler >>> 16), B(L, g.adler & 65535)), y(g), L.wrap > 0 && (L.wrap = -L.wrap), L.pending !== 0 ? m : k);
        }, ye = g => {
            if (ke(g))
                return S;
            const ee = g.state.status;
            return g.state = null, ee === se ? $(g, x) : m;
        }, he = (g, ee) => {
            let L = ee.length;
            if (ke(g))
                return S;
            const ie = g.state, te = ie.wrap;
            if (te === 2 || te === 1 && ie.status !== Fe || ie.lookahead)
                return S;
            if (te === 1 && (g.adler = r(g.adler, ee, L, 0)), ie.wrap = 0, L >= ie.w_size) {
                te === 0 && (ue(ie.head), ie.strstart = 0, ie.block_start = 0, ie.insert = 0);
                let Te = new Uint8Array(ie.w_size);
                Te.set(ee.subarray(L - ie.w_size, L), 0), ee = Te, L = ie.w_size;
            }
            const Se = g.avail_in, Re = g.next_in, _e = g.input;
            for (g.avail_in = L, g.next_in = 0, g.input = ee, F(ie); ie.lookahead >= me;) {
                let Te = ie.strstart, je = ie.lookahead - (me - 1);
                do
                    ie.ins_h = t(ie, ie.ins_h, ie.window[Te + me - 1]), ie.prev[Te & ie.w_mask] = ie.head[ie.ins_h], ie.head[ie.ins_h] = Te, Te++;
                while (--je);
                ie.strstart = Te, ie.lookahead = me - 1, F(ie);
            }
            return ie.strstart += ie.lookahead, ie.block_start = ie.strstart, ie.insert = ie.lookahead, ie.lookahead = 0, ie.match_length = ie.prev_length = me - 1, ie.match_available = 0, g.next_in = Re, g.input = _e, g.avail_in = Se, ie.wrap = te, m;
        };
        return wt.deflateInit = v, wt.deflateInit2 = Ge, wt.deflateReset = Ue, wt.deflateResetKeep = Ie, wt.deflateSetHeader = Ce, wt.deflate = X, wt.deflateEnd = ye, wt.deflateSetDictionary = he, wt.deflateInfo = "pako deflate (from Nodeca project)", wt;
    }
    var xn = {}, Ni;
    function zi() {
        if (Ni)
            return xn;
        Ni = 1;
        const e = (i, s) => Object.prototype.hasOwnProperty.call(i, s);
        return xn.assign = function (i) {
            const s = Array.prototype.slice.call(arguments, 1);
            for (; s.length;) {
                const o = s.shift();
                if (o) {
                    if (typeof o != "object")
                        throw new TypeError(o + "must be non-object");
                    for (const n in o)
                        e(o, n) && (i[n] = o[n]);
                }
            }
            return i;
        }, xn.flattenChunks = i => {
            let s = 0;
            for (let n = 0, r = i.length; n < r; n++)
                s += i[n].length;
            const o = new Uint8Array(s);
            for (let n = 0, r = 0, a = i.length; n < a; n++) {
                let l = i[n];
                o.set(l, r), r += l.length;
            }
            return o;
        }, xn;
    }
    var an = {}, Vi;
    function Gi() {
        if (Vi)
            return an;
        Vi = 1;
        let e = !0;
        try {
            String.fromCharCode.apply(null, new Uint8Array(1));
        }
        catch {
            e = !1;
        }
        const i = new Uint8Array(256);
        for (let o = 0; o < 256; o++)
            i[o] = o >= 252 ? 6 : o >= 248 ? 5 : o >= 240 ? 4 : o >= 224 ? 3 : o >= 192 ? 2 : 1;
        i[254] = i[254] = 1, an.string2buf = o => {
            if (typeof TextEncoder == "function" && TextEncoder.prototype.encode)
                return new TextEncoder().encode(o);
            let n, r, a, l, h, c = o.length, u = 0;
            for (l = 0; l < c; l++)
                r = o.charCodeAt(l), (r & 64512) === 55296 && l + 1 < c && (a = o.charCodeAt(l + 1), (a & 64512) === 56320 && (r = 65536 + (r - 55296 << 10) + (a - 56320), l++)), u += r < 128 ? 1 : r < 2048 ? 2 : r < 65536 ? 3 : 4;
            for (n = new Uint8Array(u), h = 0, l = 0; h < u; l++)
                r = o.charCodeAt(l), (r & 64512) === 55296 && l + 1 < c && (a = o.charCodeAt(l + 1), (a & 64512) === 56320 && (r = 65536 + (r - 55296 << 10) + (a - 56320), l++)), r < 128 ? n[h++] = r : r < 2048 ? (n[h++] = 192 | r >>> 6, n[h++] = 128 | r & 63) : r < 65536 ? (n[h++] = 224 | r >>> 12, n[h++] = 128 | r >>> 6 & 63, n[h++] = 128 | r & 63) : (n[h++] = 240 | r >>> 18, n[h++] = 128 | r >>> 12 & 63, n[h++] = 128 | r >>> 6 & 63, n[h++] = 128 | r & 63);
            return n;
        };
        const s = (o, n) => {
            if (n < 65534 && o.subarray && e)
                return String.fromCharCode.apply(null, o.length === n ? o : o.subarray(0, n));
            let r = "";
            for (let a = 0; a < n; a++)
                r += String.fromCharCode(o[a]);
            return r;
        };
        return an.buf2string = (o, n) => {
            const r = n || o.length;
            if (typeof TextDecoder == "function" && TextDecoder.prototype.decode)
                return new TextDecoder().decode(o.subarray(0, n));
            let a, l;
            const h = new Array(r * 2);
            for (l = 0, a = 0; a < r;) {
                let c = o[a++];
                if (c < 128) {
                    h[l++] = c;
                    continue;
                }
                let u = i[c];
                if (u > 4) {
                    h[l++] = 65533, a += u - 1;
                    continue;
                }
                for (c &= u === 2 ? 31 : u === 3 ? 15 : 7; u > 1 && a < r;)
                    c = c << 6 | o[a++] & 63, u--;
                if (u > 1) {
                    h[l++] = 65533;
                    continue;
                }
                c < 65536 ? h[l++] = c : (c -= 65536, h[l++] = 55296 | c >> 10 & 1023, h[l++] = 56320 | c & 1023);
            }
            return s(h, l);
        }, an.utf8border = (o, n) => {
            n = n || o.length, n > o.length && (n = o.length);
            let r = n - 1;
            for (; r >= 0 && (o[r] & 192) === 128;)
                r--;
            return r < 0 || r === 0 ? n : r + i[o[r]] > n ? r : n;
        }, an;
    }
    var Jn, Hi;
    function $i() {
        if (Hi)
            return Jn;
        Hi = 1;
        function e() { this.input = null, this.next_in = 0, this.avail_in = 0, this.total_in = 0, this.output = null, this.next_out = 0, this.avail_out = 0, this.total_out = 0, this.msg = "", this.state = null, this.data_type = 2, this.adler = 0; }
        return Jn = e, Jn;
    }
    var Wi;
    function Ms() {
        if (Wi)
            return Vt;
        Wi = 1;
        const e = Cs(), i = zi(), s = Gi(), o = Yn(), n = $i(), r = Object.prototype.toString, { Z_NO_FLUSH: a, Z_SYNC_FLUSH: l, Z_FULL_FLUSH: h, Z_FINISH: c, Z_OK: u, Z_STREAM_END: f, Z_DEFAULT_COMPRESSION: d, Z_DEFAULT_STRATEGY: m, Z_DEFLATED: k } = Ht();
        function S(M) {
            this.options = i.assign({ level: d, method: k, chunkSize: 16384, windowBits: 15, memLevel: 8, strategy: m }, M || {});
            let A = this.options;
            A.raw && A.windowBits > 0 ? A.windowBits = -A.windowBits : A.gzip && A.windowBits > 0 && A.windowBits < 16 && (A.windowBits += 16), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new n, this.strm.avail_out = 0;
            let E = e.deflateInit2(this.strm, A.level, A.method, A.windowBits, A.memLevel, A.strategy);
            if (E !== u)
                throw new Error(o[E]);
            if (A.header && e.deflateSetHeader(this.strm, A.header), A.dictionary) {
                let D;
                if (typeof A.dictionary == "string" ? D = s.string2buf(A.dictionary) : r.call(A.dictionary) === "[object ArrayBuffer]" ? D = new Uint8Array(A.dictionary) : D = A.dictionary, E = e.deflateSetDictionary(this.strm, D), E !== u)
                    throw new Error(o[E]);
                this._dict_set = !0;
            }
        }
        S.prototype.push = function (M, A) {
            const E = this.strm, D = this.options.chunkSize;
            let I, T;
            if (this.ended)
                return !1;
            for (A === ~~A ? T = A : T = A === !0 ? c : a, typeof M == "string" ? E.input = s.string2buf(M) : r.call(M) === "[object ArrayBuffer]" ? E.input = new Uint8Array(M) : E.input = M, E.next_in = 0, E.avail_in = E.input.length;;) {
                if (E.avail_out === 0 && (E.output = new Uint8Array(D), E.next_out = 0, E.avail_out = D), (T === l || T === h) && E.avail_out <= 6) {
                    this.onData(E.output.subarray(0, E.next_out)), E.avail_out = 0;
                    continue;
                }
                if (I = e.deflate(E, T), I === f)
                    return E.next_out > 0 && this.onData(E.output.subarray(0, E.next_out)), I = e.deflateEnd(this.strm), this.onEnd(I), this.ended = !0, I === u;
                if (E.avail_out === 0) {
                    this.onData(E.output);
                    continue;
                }
                if (T > 0 && E.next_out > 0) {
                    this.onData(E.output.subarray(0, E.next_out)), E.avail_out = 0;
                    continue;
                }
                if (E.avail_in === 0)
                    break;
            }
            return !0;
        }, S.prototype.onData = function (M) { this.chunks.push(M); }, S.prototype.onEnd = function (M) { M === u && (this.result = i.flattenChunks(this.chunks)), this.chunks = [], this.err = M, this.msg = this.strm.msg; };
        function x(M, A) {
            const E = new S(A);
            if (E.push(M, !0), E.err)
                throw E.msg || o[E.err];
            return E.result;
        }
        function N(M, A) { return A = A || {}, A.raw = !0, x(M, A); }
        function z(M, A) { return A = A || {}, A.gzip = !0, x(M, A); }
        return Vt.Deflate = S, Vt.deflate = x, Vt.deflateRaw = N, Vt.gzip = z, Vt.constants = Ht(), Vt;
    }
    var $t = {}, ft = {}, Qn, Xi;
    function Ps() {
        if (Xi)
            return Qn;
        Xi = 1;
        const e = 16209, i = 16191;
        return Qn = function (o, n) {
            let r, a, l, h, c, u, f, d, m, k, S, x, N, z, M, A, E, D, I, T, W, P, p, _;
            const C = o.state;
            r = o.next_in, p = o.input, a = r + (o.avail_in - 5), l = o.next_out, _ = o.output, h = l - (n - o.avail_out), c = l + (o.avail_out - 257), u = C.dmax, f = C.wsize, d = C.whave, m = C.wnext, k = C.window, S = C.hold, x = C.bits, N = C.lencode, z = C.distcode, M = (1 << C.lenbits) - 1, A = (1 << C.distbits) - 1;
            e: do {
                x < 15 && (S += p[r++] << x, x += 8, S += p[r++] << x, x += 8), E = N[S & M];
                t: for (;;) {
                    if (D = E >>> 24, S >>>= D, x -= D, D = E >>> 16 & 255, D === 0)
                        _[l++] = E & 65535;
                    else if (D & 16) {
                        I = E & 65535, D &= 15, D && (x < D && (S += p[r++] << x, x += 8), I += S & (1 << D) - 1, S >>>= D, x -= D), x < 15 && (S += p[r++] << x, x += 8, S += p[r++] << x, x += 8), E = z[S & A];
                        n: for (;;) {
                            if (D = E >>> 24, S >>>= D, x -= D, D = E >>> 16 & 255, D & 16) {
                                if (T = E & 65535, D &= 15, x < D && (S += p[r++] << x, x += 8, x < D && (S += p[r++] << x, x += 8)), T += S & (1 << D) - 1, T > u) {
                                    o.msg = "invalid distance too far back", C.mode = e;
                                    break e;
                                }
                                if (S >>>= D, x -= D, D = l - h, T > D) {
                                    if (D = T - D, D > d && C.sane) {
                                        o.msg = "invalid distance too far back", C.mode = e;
                                        break e;
                                    }
                                    if (W = 0, P = k, m === 0) {
                                        if (W += f - D, D < I) {
                                            I -= D;
                                            do
                                                _[l++] = k[W++];
                                            while (--D);
                                            W = l - T, P = _;
                                        }
                                    }
                                    else if (m < D) {
                                        if (W += f + m - D, D -= m, D < I) {
                                            I -= D;
                                            do
                                                _[l++] = k[W++];
                                            while (--D);
                                            if (W = 0, m < I) {
                                                D = m, I -= D;
                                                do
                                                    _[l++] = k[W++];
                                                while (--D);
                                                W = l - T, P = _;
                                            }
                                        }
                                    }
                                    else if (W += m - D, D < I) {
                                        I -= D;
                                        do
                                            _[l++] = k[W++];
                                        while (--D);
                                        W = l - T, P = _;
                                    }
                                    for (; I > 2;)
                                        _[l++] = P[W++], _[l++] = P[W++], _[l++] = P[W++], I -= 3;
                                    I && (_[l++] = P[W++], I > 1 && (_[l++] = P[W++]));
                                }
                                else {
                                    W = l - T;
                                    do
                                        _[l++] = _[W++], _[l++] = _[W++], _[l++] = _[W++], I -= 3;
                                    while (I > 2);
                                    I && (_[l++] = _[W++], I > 1 && (_[l++] = _[W++]));
                                }
                            }
                            else if ((D & 64) === 0) {
                                E = z[(E & 65535) + (S & (1 << D) - 1)];
                                continue n;
                            }
                            else {
                                o.msg = "invalid distance code", C.mode = e;
                                break e;
                            }
                            break;
                        }
                    }
                    else if ((D & 64) === 0) {
                        E = N[(E & 65535) + (S & (1 << D) - 1)];
                        continue t;
                    }
                    else if (D & 32) {
                        C.mode = i;
                        break e;
                    }
                    else {
                        o.msg = "invalid literal/length code", C.mode = e;
                        break e;
                    }
                    break;
                }
            } while (r < a && l < c);
            I = x >> 3, r -= I, x -= I << 3, S &= (1 << x) - 1, o.next_in = r, o.next_out = l, o.avail_in = r < a ? 5 + (a - r) : 5 - (r - a), o.avail_out = l < c ? 257 + (c - l) : 257 - (l - c), C.hold = S, C.bits = x;
        }, Qn;
    }
    var ei, qi;
    function Us() {
        if (qi)
            return ei;
        qi = 1;
        const e = 15, i = 852, s = 592, o = 0, n = 1, r = 2, a = new Uint16Array([3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258, 0, 0]), l = new Uint8Array([16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 16, 72, 78]), h = new Uint16Array([1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577, 0, 0]), c = new Uint8Array([16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29, 64, 64]);
        return ei = (f, d, m, k, S, x, N, z) => {
            const M = z.bits;
            let A = 0, E = 0, D = 0, I = 0, T = 0, W = 0, P = 0, p = 0, _ = 0, C = 0, V, Z, Y, oe, re, ne = null, me;
            const ae = new Uint16Array(e + 1), ve = new Uint16Array(e + 1);
            let we = null, Fe, be, xe;
            for (A = 0; A <= e; A++)
                ae[A] = 0;
            for (E = 0; E < k; E++)
                ae[d[m + E]]++;
            for (T = M, I = e; I >= 1 && ae[I] === 0; I--)
                ;
            if (T > I && (T = I), I === 0)
                return S[x++] = 1 << 24 | 64 << 16 | 0, S[x++] = 1 << 24 | 64 << 16 | 0, z.bits = 1, 0;
            for (D = 1; D < I && ae[D] === 0; D++)
                ;
            for (T < D && (T = D), p = 1, A = 1; A <= e; A++)
                if (p <<= 1, p -= ae[A], p < 0)
                    return -1;
            if (p > 0 && (f === o || I !== 1))
                return -1;
            for (ve[1] = 0, A = 1; A < e; A++)
                ve[A + 1] = ve[A] + ae[A];
            for (E = 0; E < k; E++)
                d[m + E] !== 0 && (N[ve[d[m + E]]++] = E);
            if (f === o ? (ne = we = N, me = 20) : f === n ? (ne = a, we = l, me = 257) : (ne = h, we = c, me = 0), C = 0, E = 0, A = D, re = x, W = T, P = 0, Y = -1, _ = 1 << T, oe = _ - 1, f === n && _ > i || f === r && _ > s)
                return 1;
            for (;;) {
                Fe = A - P, N[E] + 1 < me ? (be = 0, xe = N[E]) : N[E] >= me ? (be = we[N[E] - me], xe = ne[N[E] - me]) : (be = 96, xe = 0), V = 1 << A - P, Z = 1 << W, D = Z;
                do
                    Z -= V, S[re + (C >> P) + Z] = Fe << 24 | be << 16 | xe | 0;
                while (Z !== 0);
                for (V = 1 << A - 1; C & V;)
                    V >>= 1;
                if (V !== 0 ? (C &= V - 1, C += V) : C = 0, E++, --ae[A] === 0) {
                    if (A === I)
                        break;
                    A = d[m + N[E]];
                }
                if (A > T && (C & oe) !== Y) {
                    for (P === 0 && (P = T), re += D, W = A - P, p = 1 << W; W + P < I && (p -= ae[W + P], !(p <= 0));)
                        W++, p <<= 1;
                    if (_ += 1 << W, f === n && _ > i || f === r && _ > s)
                        return 1;
                    Y = C & oe, S[Y] = T << 24 | W << 16 | re - x | 0;
                }
            }
            return C !== 0 && (S[re + C] = A - P << 24 | 64 << 16 | 0), z.bits = T, 0;
        }, ei;
    }
    var Zi;
    function Ls() {
        if (Zi)
            return ft;
        Zi = 1;
        const e = Pi(), i = Li(), s = Ps(), o = Us(), n = 0, r = 1, a = 2, { Z_FINISH: l, Z_BLOCK: h, Z_TREES: c, Z_OK: u, Z_STREAM_END: f, Z_NEED_DICT: d, Z_STREAM_ERROR: m, Z_DATA_ERROR: k, Z_MEM_ERROR: S, Z_BUF_ERROR: x, Z_DEFLATED: N } = Ht(), z = 16180, M = 16181, A = 16182, E = 16183, D = 16184, I = 16185, T = 16186, W = 16187, P = 16188, p = 16189, _ = 16190, C = 16191, V = 16192, Z = 16193, Y = 16194, oe = 16195, re = 16196, ne = 16197, me = 16198, ae = 16199, ve = 16200, we = 16201, Fe = 16202, be = 16203, xe = 16204, Ae = 16205, De = 16206, Le = 16207, se = 16208, ge = 16209, Oe = 16210, Ee = 16211, Me = 852, Pe = 592, $ = 15, K = j => (j >>> 24 & 255) + (j >>> 8 & 65280) + ((j & 65280) << 8) + ((j & 255) << 24);
        function ue() { this.strm = null, this.mode = 0, this.last = !1, this.wrap = 0, this.havedict = !1, this.flags = 0, this.dmax = 0, this.check = 0, this.total = 0, this.head = null, this.wbits = 0, this.wsize = 0, this.whave = 0, this.wnext = 0, this.window = null, this.hold = 0, this.bits = 0, this.length = 0, this.offset = 0, this.extra = 0, this.lencode = null, this.distcode = null, this.lenbits = 0, this.distbits = 0, this.ncode = 0, this.nlen = 0, this.ndist = 0, this.have = 0, this.next = null, this.lens = new Uint16Array(320), this.work = new Uint16Array(288), this.lendyn = null, this.distdyn = null, this.sane = 0, this.back = 0, this.was = 0; }
        const pe = j => {
            if (!j)
                return 1;
            const fe = j.state;
            return !fe || fe.strm !== j || fe.mode < z || fe.mode > Ee ? 1 : 0;
        }, de = j => {
            if (pe(j))
                return m;
            const fe = j.state;
            return j.total_in = j.total_out = fe.total = 0, j.msg = "", fe.wrap && (j.adler = fe.wrap & 1), fe.mode = z, fe.last = 0, fe.havedict = 0, fe.flags = -1, fe.dmax = 32768, fe.head = null, fe.hold = 0, fe.bits = 0, fe.lencode = fe.lendyn = new Int32Array(Me), fe.distcode = fe.distdyn = new Int32Array(Pe), fe.sane = 1, fe.back = -1, u;
        }, t = j => {
            if (pe(j))
                return m;
            const fe = j.state;
            return fe.wsize = 0, fe.whave = 0, fe.wnext = 0, de(j);
        }, y = (j, fe) => {
            let R;
            if (pe(j))
                return m;
            const le = j.state;
            return fe < 0 ? (R = 0, fe = -fe) : (R = (fe >> 4) + 5, fe < 48 && (fe &= 15)), fe && (fe < 8 || fe > 15) ? m : (le.window !== null && le.wbits !== fe && (le.window = null), le.wrap = R, le.wbits = fe, t(j));
        }, b = (j, fe) => {
            if (!j)
                return m;
            const R = new ue;
            j.state = R, R.strm = j, R.window = null, R.mode = z;
            const le = y(j, fe);
            return le !== u && (j.state = null), le;
        }, O = j => b(j, $);
        let B = !0, J, ce;
        const F = j => {
            if (B) {
                J = new Int32Array(512), ce = new Int32Array(32);
                let fe = 0;
                for (; fe < 144;)
                    j.lens[fe++] = 8;
                for (; fe < 256;)
                    j.lens[fe++] = 9;
                for (; fe < 280;)
                    j.lens[fe++] = 7;
                for (; fe < 288;)
                    j.lens[fe++] = 8;
                for (o(r, j.lens, 0, 288, J, 0, j.work, { bits: 9 }), fe = 0; fe < 32;)
                    j.lens[fe++] = 5;
                o(a, j.lens, 0, 32, ce, 0, j.work, { bits: 5 }), B = !1;
            }
            j.lencode = J, j.lenbits = 9, j.distcode = ce, j.distbits = 5;
        }, Q = (j, fe, R, le) => { let ke; const Ie = j.state; return Ie.window === null && (Ie.wsize = 1 << Ie.wbits, Ie.wnext = 0, Ie.whave = 0, Ie.window = new Uint8Array(Ie.wsize)), le >= Ie.wsize ? (Ie.window.set(fe.subarray(R - Ie.wsize, R), 0), Ie.wnext = 0, Ie.whave = Ie.wsize) : (ke = Ie.wsize - Ie.wnext, ke > le && (ke = le), Ie.window.set(fe.subarray(R - le, R - le + ke), Ie.wnext), le -= ke, le ? (Ie.window.set(fe.subarray(R - le, R), 0), Ie.wnext = le, Ie.whave = Ie.wsize) : (Ie.wnext += ke, Ie.wnext === Ie.wsize && (Ie.wnext = 0), Ie.whave < Ie.wsize && (Ie.whave += ke))), 0; }, w = (j, fe) => {
            let R, le, ke, Ie, Ue, Ce, Ge, v, X, ye, he, g, ee, L, ie = 0, te, Se, Re, _e, Te, je, Be, We;
            const Ne = new Uint8Array(4);
            let Ve, ze;
            const Xe = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
            if (pe(j) || !j.output || !j.input && j.avail_in !== 0)
                return m;
            R = j.state, R.mode === C && (R.mode = V), Ue = j.next_out, ke = j.output, Ge = j.avail_out, Ie = j.next_in, le = j.input, Ce = j.avail_in, v = R.hold, X = R.bits, ye = Ce, he = Ge, We = u;
            e: for (;;)
                switch (R.mode) {
                    case z:
                        if (R.wrap === 0) {
                            R.mode = V;
                            break;
                        }
                        for (; X < 16;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        if (R.wrap & 2 && v === 35615) {
                            R.wbits === 0 && (R.wbits = 15), R.check = 0, Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, R.check = i(R.check, Ne, 2, 0), v = 0, X = 0, R.mode = M;
                            break;
                        }
                        if (R.head && (R.head.done = !1), !(R.wrap & 1) || (((v & 255) << 8) + (v >> 8)) % 31) {
                            j.msg = "incorrect header check", R.mode = ge;
                            break;
                        }
                        if ((v & 15) !== N) {
                            j.msg = "unknown compression method", R.mode = ge;
                            break;
                        }
                        if (v >>>= 4, X -= 4, Be = (v & 15) + 8, R.wbits === 0 && (R.wbits = Be), Be > 15 || Be > R.wbits) {
                            j.msg = "invalid window size", R.mode = ge;
                            break;
                        }
                        R.dmax = 1 << R.wbits, R.flags = 0, j.adler = R.check = 1, R.mode = v & 512 ? p : C, v = 0, X = 0;
                        break;
                    case M:
                        for (; X < 16;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        if (R.flags = v, (R.flags & 255) !== N) {
                            j.msg = "unknown compression method", R.mode = ge;
                            break;
                        }
                        if (R.flags & 57344) {
                            j.msg = "unknown header flags set", R.mode = ge;
                            break;
                        }
                        R.head && (R.head.text = v >> 8 & 1), R.flags & 512 && R.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, R.check = i(R.check, Ne, 2, 0)), v = 0, X = 0, R.mode = A;
                    case A:
                        for (; X < 32;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        R.head && (R.head.time = v), R.flags & 512 && R.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, Ne[2] = v >>> 16 & 255, Ne[3] = v >>> 24 & 255, R.check = i(R.check, Ne, 4, 0)), v = 0, X = 0, R.mode = E;
                    case E:
                        for (; X < 16;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        R.head && (R.head.xflags = v & 255, R.head.os = v >> 8), R.flags & 512 && R.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, R.check = i(R.check, Ne, 2, 0)), v = 0, X = 0, R.mode = D;
                    case D:
                        if (R.flags & 1024) {
                            for (; X < 16;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            R.length = v, R.head && (R.head.extra_len = v), R.flags & 512 && R.wrap & 4 && (Ne[0] = v & 255, Ne[1] = v >>> 8 & 255, R.check = i(R.check, Ne, 2, 0)), v = 0, X = 0;
                        }
                        else
                            R.head && (R.head.extra = null);
                        R.mode = I;
                    case I:
                        if (R.flags & 1024 && (g = R.length, g > Ce && (g = Ce), g && (R.head && (Be = R.head.extra_len - R.length, R.head.extra || (R.head.extra = new Uint8Array(R.head.extra_len)), R.head.extra.set(le.subarray(Ie, Ie + g), Be)), R.flags & 512 && R.wrap & 4 && (R.check = i(R.check, le, g, Ie)), Ce -= g, Ie += g, R.length -= g), R.length))
                            break e;
                        R.length = 0, R.mode = T;
                    case T:
                        if (R.flags & 2048) {
                            if (Ce === 0)
                                break e;
                            g = 0;
                            do
                                Be = le[Ie + g++], R.head && Be && R.length < 65536 && (R.head.name += String.fromCharCode(Be));
                            while (Be && g < Ce);
                            if (R.flags & 512 && R.wrap & 4 && (R.check = i(R.check, le, g, Ie)), Ce -= g, Ie += g, Be)
                                break e;
                        }
                        else
                            R.head && (R.head.name = null);
                        R.length = 0, R.mode = W;
                    case W:
                        if (R.flags & 4096) {
                            if (Ce === 0)
                                break e;
                            g = 0;
                            do
                                Be = le[Ie + g++], R.head && Be && R.length < 65536 && (R.head.comment += String.fromCharCode(Be));
                            while (Be && g < Ce);
                            if (R.flags & 512 && R.wrap & 4 && (R.check = i(R.check, le, g, Ie)), Ce -= g, Ie += g, Be)
                                break e;
                        }
                        else
                            R.head && (R.head.comment = null);
                        R.mode = P;
                    case P:
                        if (R.flags & 512) {
                            for (; X < 16;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            if (R.wrap & 4 && v !== (R.check & 65535)) {
                                j.msg = "header crc mismatch", R.mode = ge;
                                break;
                            }
                            v = 0, X = 0;
                        }
                        R.head && (R.head.hcrc = R.flags >> 9 & 1, R.head.done = !0), j.adler = R.check = 0, R.mode = C;
                        break;
                    case p:
                        for (; X < 32;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        j.adler = R.check = K(v), v = 0, X = 0, R.mode = _;
                    case _:
                        if (R.havedict === 0)
                            return j.next_out = Ue, j.avail_out = Ge, j.next_in = Ie, j.avail_in = Ce, R.hold = v, R.bits = X, d;
                        j.adler = R.check = 1, R.mode = C;
                    case C: if (fe === h || fe === c)
                        break e;
                    case V:
                        if (R.last) {
                            v >>>= X & 7, X -= X & 7, R.mode = De;
                            break;
                        }
                        for (; X < 3;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        switch (R.last = v & 1, v >>>= 1, X -= 1, v & 3) {
                            case 0:
                                R.mode = Z;
                                break;
                            case 1:
                                if (F(R), R.mode = ae, fe === c) {
                                    v >>>= 2, X -= 2;
                                    break e;
                                }
                                break;
                            case 2:
                                R.mode = re;
                                break;
                            case 3: j.msg = "invalid block type", R.mode = ge;
                        }
                        v >>>= 2, X -= 2;
                        break;
                    case Z:
                        for (v >>>= X & 7, X -= X & 7; X < 32;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        if ((v & 65535) !== (v >>> 16 ^ 65535)) {
                            j.msg = "invalid stored block lengths", R.mode = ge;
                            break;
                        }
                        if (R.length = v & 65535, v = 0, X = 0, R.mode = Y, fe === c)
                            break e;
                    case Y: R.mode = oe;
                    case oe:
                        if (g = R.length, g) {
                            if (g > Ce && (g = Ce), g > Ge && (g = Ge), g === 0)
                                break e;
                            ke.set(le.subarray(Ie, Ie + g), Ue), Ce -= g, Ie += g, Ge -= g, Ue += g, R.length -= g;
                            break;
                        }
                        R.mode = C;
                        break;
                    case re:
                        for (; X < 14;) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        if (R.nlen = (v & 31) + 257, v >>>= 5, X -= 5, R.ndist = (v & 31) + 1, v >>>= 5, X -= 5, R.ncode = (v & 15) + 4, v >>>= 4, X -= 4, R.nlen > 286 || R.ndist > 30) {
                            j.msg = "too many length or distance symbols", R.mode = ge;
                            break;
                        }
                        R.have = 0, R.mode = ne;
                    case ne:
                        for (; R.have < R.ncode;) {
                            for (; X < 3;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            R.lens[Xe[R.have++]] = v & 7, v >>>= 3, X -= 3;
                        }
                        for (; R.have < 19;)
                            R.lens[Xe[R.have++]] = 0;
                        if (R.lencode = R.lendyn, R.lenbits = 7, Ve = { bits: R.lenbits }, We = o(n, R.lens, 0, 19, R.lencode, 0, R.work, Ve), R.lenbits = Ve.bits, We) {
                            j.msg = "invalid code lengths set", R.mode = ge;
                            break;
                        }
                        R.have = 0, R.mode = me;
                    case me:
                        for (; R.have < R.nlen + R.ndist;) {
                            for (; ie = R.lencode[v & (1 << R.lenbits) - 1], te = ie >>> 24, Se = ie >>> 16 & 255, Re = ie & 65535, !(te <= X);) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            if (Re < 16)
                                v >>>= te, X -= te, R.lens[R.have++] = Re;
                            else {
                                if (Re === 16) {
                                    for (ze = te + 2; X < ze;) {
                                        if (Ce === 0)
                                            break e;
                                        Ce--, v += le[Ie++] << X, X += 8;
                                    }
                                    if (v >>>= te, X -= te, R.have === 0) {
                                        j.msg = "invalid bit length repeat", R.mode = ge;
                                        break;
                                    }
                                    Be = R.lens[R.have - 1], g = 3 + (v & 3), v >>>= 2, X -= 2;
                                }
                                else if (Re === 17) {
                                    for (ze = te + 3; X < ze;) {
                                        if (Ce === 0)
                                            break e;
                                        Ce--, v += le[Ie++] << X, X += 8;
                                    }
                                    v >>>= te, X -= te, Be = 0, g = 3 + (v & 7), v >>>= 3, X -= 3;
                                }
                                else {
                                    for (ze = te + 7; X < ze;) {
                                        if (Ce === 0)
                                            break e;
                                        Ce--, v += le[Ie++] << X, X += 8;
                                    }
                                    v >>>= te, X -= te, Be = 0, g = 11 + (v & 127), v >>>= 7, X -= 7;
                                }
                                if (R.have + g > R.nlen + R.ndist) {
                                    j.msg = "invalid bit length repeat", R.mode = ge;
                                    break;
                                }
                                for (; g--;)
                                    R.lens[R.have++] = Be;
                            }
                        }
                        if (R.mode === ge)
                            break;
                        if (R.lens[256] === 0) {
                            j.msg = "invalid code -- missing end-of-block", R.mode = ge;
                            break;
                        }
                        if (R.lenbits = 9, Ve = { bits: R.lenbits }, We = o(r, R.lens, 0, R.nlen, R.lencode, 0, R.work, Ve), R.lenbits = Ve.bits, We) {
                            j.msg = "invalid literal/lengths set", R.mode = ge;
                            break;
                        }
                        if (R.distbits = 6, R.distcode = R.distdyn, Ve = { bits: R.distbits }, We = o(a, R.lens, R.nlen, R.ndist, R.distcode, 0, R.work, Ve), R.distbits = Ve.bits, We) {
                            j.msg = "invalid distances set", R.mode = ge;
                            break;
                        }
                        if (R.mode = ae, fe === c)
                            break e;
                    case ae: R.mode = ve;
                    case ve:
                        if (Ce >= 6 && Ge >= 258) {
                            j.next_out = Ue, j.avail_out = Ge, j.next_in = Ie, j.avail_in = Ce, R.hold = v, R.bits = X, s(j, he), Ue = j.next_out, ke = j.output, Ge = j.avail_out, Ie = j.next_in, le = j.input, Ce = j.avail_in, v = R.hold, X = R.bits, R.mode === C && (R.back = -1);
                            break;
                        }
                        for (R.back = 0; ie = R.lencode[v & (1 << R.lenbits) - 1], te = ie >>> 24, Se = ie >>> 16 & 255, Re = ie & 65535, !(te <= X);) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        if (Se && (Se & 240) === 0) {
                            for (_e = te, Te = Se, je = Re; ie = R.lencode[je + ((v & (1 << _e + Te) - 1) >> _e)], te = ie >>> 24, Se = ie >>> 16 & 255, Re = ie & 65535, !(_e + te <= X);) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            v >>>= _e, X -= _e, R.back += _e;
                        }
                        if (v >>>= te, X -= te, R.back += te, R.length = Re, Se === 0) {
                            R.mode = Ae;
                            break;
                        }
                        if (Se & 32) {
                            R.back = -1, R.mode = C;
                            break;
                        }
                        if (Se & 64) {
                            j.msg = "invalid literal/length code", R.mode = ge;
                            break;
                        }
                        R.extra = Se & 15, R.mode = we;
                    case we:
                        if (R.extra) {
                            for (ze = R.extra; X < ze;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            R.length += v & (1 << R.extra) - 1, v >>>= R.extra, X -= R.extra, R.back += R.extra;
                        }
                        R.was = R.length, R.mode = Fe;
                    case Fe:
                        for (; ie = R.distcode[v & (1 << R.distbits) - 1], te = ie >>> 24, Se = ie >>> 16 & 255, Re = ie & 65535, !(te <= X);) {
                            if (Ce === 0)
                                break e;
                            Ce--, v += le[Ie++] << X, X += 8;
                        }
                        if ((Se & 240) === 0) {
                            for (_e = te, Te = Se, je = Re; ie = R.distcode[je + ((v & (1 << _e + Te) - 1) >> _e)], te = ie >>> 24, Se = ie >>> 16 & 255, Re = ie & 65535, !(_e + te <= X);) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            v >>>= _e, X -= _e, R.back += _e;
                        }
                        if (v >>>= te, X -= te, R.back += te, Se & 64) {
                            j.msg = "invalid distance code", R.mode = ge;
                            break;
                        }
                        R.offset = Re, R.extra = Se & 15, R.mode = be;
                    case be:
                        if (R.extra) {
                            for (ze = R.extra; X < ze;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            R.offset += v & (1 << R.extra) - 1, v >>>= R.extra, X -= R.extra, R.back += R.extra;
                        }
                        if (R.offset > R.dmax) {
                            j.msg = "invalid distance too far back", R.mode = ge;
                            break;
                        }
                        R.mode = xe;
                    case xe:
                        if (Ge === 0)
                            break e;
                        if (g = he - Ge, R.offset > g) {
                            if (g = R.offset - g, g > R.whave && R.sane) {
                                j.msg = "invalid distance too far back", R.mode = ge;
                                break;
                            }
                            g > R.wnext ? (g -= R.wnext, ee = R.wsize - g) : ee = R.wnext - g, g > R.length && (g = R.length), L = R.window;
                        }
                        else
                            L = ke, ee = Ue - R.offset, g = R.length;
                        g > Ge && (g = Ge), Ge -= g, R.length -= g;
                        do
                            ke[Ue++] = L[ee++];
                        while (--g);
                        R.length === 0 && (R.mode = ve);
                        break;
                    case Ae:
                        if (Ge === 0)
                            break e;
                        ke[Ue++] = R.length, Ge--, R.mode = ve;
                        break;
                    case De:
                        if (R.wrap) {
                            for (; X < 32;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v |= le[Ie++] << X, X += 8;
                            }
                            if (he -= Ge, j.total_out += he, R.total += he, R.wrap & 4 && he && (j.adler = R.check = R.flags ? i(R.check, ke, he, Ue - he) : e(R.check, ke, he, Ue - he)), he = Ge, R.wrap & 4 && (R.flags ? v : K(v)) !== R.check) {
                                j.msg = "incorrect data check", R.mode = ge;
                                break;
                            }
                            v = 0, X = 0;
                        }
                        R.mode = Le;
                    case Le:
                        if (R.wrap && R.flags) {
                            for (; X < 32;) {
                                if (Ce === 0)
                                    break e;
                                Ce--, v += le[Ie++] << X, X += 8;
                            }
                            if (R.wrap & 4 && v !== (R.total & 4294967295)) {
                                j.msg = "incorrect length check", R.mode = ge;
                                break;
                            }
                            v = 0, X = 0;
                        }
                        R.mode = se;
                    case se:
                        We = f;
                        break e;
                    case ge:
                        We = k;
                        break e;
                    case Oe: return S;
                    case Ee:
                    default: return m;
                }
            return j.next_out = Ue, j.avail_out = Ge, j.next_in = Ie, j.avail_in = Ce, R.hold = v, R.bits = X, (R.wsize || he !== j.avail_out && R.mode < ge && (R.mode < De || fe !== l)) && Q(j, j.output, j.next_out, he - j.avail_out), ye -= j.avail_in, he -= j.avail_out, j.total_in += ye, j.total_out += he, R.total += he, R.wrap & 4 && he && (j.adler = R.check = R.flags ? i(R.check, ke, he, j.next_out - he) : e(R.check, ke, he, j.next_out - he)), j.data_type = R.bits + (R.last ? 64 : 0) + (R.mode === C ? 128 : 0) + (R.mode === ae || R.mode === Y ? 256 : 0), (ye === 0 && he === 0 || fe === l) && We === u && (We = x), We;
        }, G = j => {
            if (pe(j))
                return m;
            let fe = j.state;
            return fe.window && (fe.window = null), j.state = null, u;
        }, H = (j, fe) => {
            if (pe(j))
                return m;
            const R = j.state;
            return (R.wrap & 2) === 0 ? m : (R.head = fe, fe.done = !1, u);
        }, q = (j, fe) => { const R = fe.length; let le, ke, Ie; return pe(j) || (le = j.state, le.wrap !== 0 && le.mode !== _) ? m : le.mode === _ && (ke = 1, ke = e(ke, fe, R, 0), ke !== le.check) ? k : (Ie = Q(j, fe, R, R), Ie ? (le.mode = Oe, S) : (le.havedict = 1, u)); };
        return ft.inflateReset = t, ft.inflateReset2 = y, ft.inflateResetKeep = de, ft.inflateInit = O, ft.inflateInit2 = b, ft.inflate = w, ft.inflateEnd = G, ft.inflateGetHeader = H, ft.inflateSetDictionary = q, ft.inflateInfo = "pako inflate (from Nodeca project)", ft;
    }
    var ti, Yi;
    function Ts() {
        if (Yi)
            return ti;
        Yi = 1;
        function e() { this.text = 0, this.time = 0, this.xflags = 0, this.os = 0, this.extra = null, this.extra_len = 0, this.name = "", this.comment = "", this.hcrc = 0, this.done = !1; }
        return ti = e, ti;
    }
    var Ki;
    function js() {
        if (Ki)
            return $t;
        Ki = 1;
        const e = Ls(), i = zi(), s = Gi(), o = Yn(), n = $i(), r = Ts(), a = Object.prototype.toString, { Z_NO_FLUSH: l, Z_FINISH: h, Z_OK: c, Z_STREAM_END: u, Z_NEED_DICT: f, Z_STREAM_ERROR: d, Z_DATA_ERROR: m, Z_MEM_ERROR: k } = Ht();
        function S(z) {
            this.options = i.assign({ chunkSize: 1024 * 64, windowBits: 15, to: "" }, z || {});
            const M = this.options;
            M.raw && M.windowBits >= 0 && M.windowBits < 16 && (M.windowBits = -M.windowBits, M.windowBits === 0 && (M.windowBits = -15)), M.windowBits >= 0 && M.windowBits < 16 && !(z && z.windowBits) && (M.windowBits += 32), M.windowBits > 15 && M.windowBits < 48 && (M.windowBits & 15) === 0 && (M.windowBits |= 15), this.err = 0, this.msg = "", this.ended = !1, this.chunks = [], this.strm = new n, this.strm.avail_out = 0;
            let A = e.inflateInit2(this.strm, M.windowBits);
            if (A !== c)
                throw new Error(o[A]);
            if (this.header = new r, e.inflateGetHeader(this.strm, this.header), M.dictionary && (typeof M.dictionary == "string" ? M.dictionary = s.string2buf(M.dictionary) : a.call(M.dictionary) === "[object ArrayBuffer]" && (M.dictionary = new Uint8Array(M.dictionary)), M.raw && (A = e.inflateSetDictionary(this.strm, M.dictionary), A !== c)))
                throw new Error(o[A]);
        }
        S.prototype.push = function (z, M) {
            const A = this.strm, E = this.options.chunkSize, D = this.options.dictionary;
            let I, T, W;
            if (this.ended)
                return !1;
            for (M === ~~M ? T = M : T = M === !0 ? h : l, a.call(z) === "[object ArrayBuffer]" ? A.input = new Uint8Array(z) : A.input = z, A.next_in = 0, A.avail_in = A.input.length;;) {
                for (A.avail_out === 0 && (A.output = new Uint8Array(E), A.next_out = 0, A.avail_out = E), I = e.inflate(A, T), I === f && D && (I = e.inflateSetDictionary(A, D), I === c ? I = e.inflate(A, T) : I === m && (I = f)); A.avail_in > 0 && I === u && A.state.wrap > 0 && z[A.next_in] !== 0;)
                    e.inflateReset(A), I = e.inflate(A, T);
                switch (I) {
                    case d:
                    case m:
                    case f:
                    case k: return this.onEnd(I), this.ended = !0, !1;
                }
                if (W = A.avail_out, A.next_out && (A.avail_out === 0 || I === u))
                    if (this.options.to === "string") {
                        let P = s.utf8border(A.output, A.next_out), p = A.next_out - P, _ = s.buf2string(A.output, P);
                        A.next_out = p, A.avail_out = E - p, p && A.output.set(A.output.subarray(P, P + p), 0), this.onData(_);
                    }
                    else
                        this.onData(A.output.length === A.next_out ? A.output : A.output.subarray(0, A.next_out));
                if (!(I === c && W === 0)) {
                    if (I === u)
                        return I = e.inflateEnd(this.strm), this.onEnd(I), this.ended = !0, !0;
                    if (A.avail_in === 0)
                        break;
                }
            }
            return !0;
        }, S.prototype.onData = function (z) { this.chunks.push(z); }, S.prototype.onEnd = function (z) { z === c && (this.options.to === "string" ? this.result = this.chunks.join("") : this.result = i.flattenChunks(this.chunks)), this.chunks = [], this.err = z, this.msg = this.strm.msg; };
        function x(z, M) {
            const A = new S(M);
            if (A.push(z), A.err)
                throw A.msg || o[A.err];
            return A.result;
        }
        function N(z, M) { return M = M || {}, M.raw = !0, x(z, M); }
        return $t.Inflate = S, $t.inflate = x, $t.inflateRaw = N, $t.ungzip = x, $t.constants = Ht(), $t;
    }
    var Ji;
    function Qi() {
        if (Ji)
            return yt;
        Ji = 1;
        const { Deflate: e, deflate: i, deflateRaw: s, gzip: o } = Ms(), { Inflate: n, inflate: r, inflateRaw: a, ungzip: l } = js(), h = Ht();
        return yt.Deflate = e, yt.deflate = i, yt.deflateRaw = s, yt.gzip = o, yt.Inflate = n, yt.inflate = r, yt.inflateRaw = a, yt.ungzip = l, yt.constants = h, yt;
    }
    var An = {}, er;
    function Bs() {
        if (er)
            return An;
        er = 1, Object.defineProperty(An, "__esModule", { value: !0 }), An.decodeJpeg = M;
        const e = new Int32Array([0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63]), i = 4017, s = 799, o = 3406, n = 2276, r = 1567, a = 3784, l = 5793, h = 2896, c = 100, u = 64 * 1024 * 1024;
        let f = 0;
        function d(A) {
            const E = f + A;
            if (E > u) {
                const D = Math.ceil((E - u) / 1024 / 1024);
                throw new Error(`Max memory limit exceeded by at least ${D}MB`);
            }
            f = E;
        }
        function m(A, E) {
            let D = 16;
            for (; D > 0 && !A[D - 1];)
                D--;
            const I = [{ children: [], index: 0 }];
            let T = 0, W = I[0];
            for (let P = 0; P < D; P++) {
                for (let p = 0; p < A[P]; p++) {
                    for (W = I.pop(), W.children[W.index] = E[T]; W.index > 0;) {
                        if (I.length === 0)
                            throw new Error("Could not recreate Huffman Table");
                        W = I.pop();
                    }
                    for (W.index++, I.push(W); I.length <= P;) {
                        const _ = { children: [], index: 0 };
                        I.push(_), W.children[W.index] = _.children, W = _;
                    }
                    T++;
                }
                if (P + 1 < D) {
                    const p = { children: [], index: 0 };
                    I.push(p), W.children[W.index] = p.children, W = p;
                }
            }
            return I[0].children;
        }
        function k(A, E, D, I, T, W, P, p, _) {
            const C = D.mcusPerLine, V = D.progressive, Z = E;
            let Y = 0, oe = 0;
            function re() {
                if (oe > 0)
                    return oe--, Y >> oe & 1;
                if (Y = A[E++], Y == 255) {
                    const pe = A[E++];
                    if (pe)
                        throw new Error(`unexpected marker: ${(Y << 8 | pe).toString(16)}`);
                }
                return oe = 7, Y >>> 7;
            }
            function ne(pe) {
                let de = pe;
                for (;;) {
                    if (de = de[re()], typeof de == "number")
                        return de;
                    if (de === void 0)
                        throw new Error("invalid huffman sequence");
                }
            }
            function me(pe) {
                let de = 0;
                for (; pe > 0;)
                    de = de << 1 | re(), pe--;
                return de;
            }
            function ae(pe) { let de = me(pe); return de >= 1 << pe - 1 ? de : de + (-1 << pe) + 1; }
            function ve(pe, de) {
                const t = ne(pe.huffmanTableDC), y = t === 0 ? 0 : ae(t);
                de[0] = pe.pred += y;
                let b = 1;
                for (; b < 64;) {
                    const O = ne(pe.huffmanTableAC), B = O & 15, J = O >> 4;
                    if (B === 0) {
                        if (J < 15)
                            break;
                        b += 16;
                        continue;
                    }
                    b += J;
                    const ce = e[b];
                    de[ce] = ae(B), b++;
                }
            }
            function we(pe, de) { const t = ne(pe.huffmanTableDC), y = t === 0 ? 0 : ae(t) << _; de[0] = pe.pred += y; }
            function Fe(pe, de) { de[0] |= re() << _; }
            let be = 0;
            function xe(pe, de) {
                if (be > 0) {
                    be--;
                    return;
                }
                let t = W, y = P;
                for (; t <= y;) {
                    const b = ne(pe.huffmanTableAC), O = b & 15, B = b >> 4;
                    if (O === 0) {
                        if (B < 15) {
                            be = me(B) + (1 << B) - 1;
                            break;
                        }
                        t += 16;
                        continue;
                    }
                    t += B;
                    const J = e[t];
                    de[J] = ae(O) * (1 << _), t++;
                }
            }
            let Ae = 0, De = 0;
            function Le(pe, de) {
                let t = W, y = P, b = 0;
                for (; t <= y;) {
                    const O = e[t], B = de[O] < 0 ? -1 : 1;
                    switch (Ae) {
                        case 0:
                            const J = ne(pe.huffmanTableAC), ce = J & 15;
                            if (b = J >> 4, ce === 0)
                                b < 15 ? (be = me(b) + (1 << b), Ae = 4) : (b = 16, Ae = 1);
                            else {
                                if (ce !== 1)
                                    throw new Error("invalid ACn encoding");
                                De = ae(ce), Ae = b ? 2 : 3;
                            }
                            continue;
                        case 1:
                        case 2:
                            de[O] ? de[O] += (re() << _) * B : (b--, b === 0 && (Ae = Ae == 2 ? 3 : 0));
                            break;
                        case 3:
                            de[O] ? de[O] += (re() << _) * B : (de[O] = De << _, Ae = 0);
                            break;
                        case 4:
                            de[O] && (de[O] += (re() << _) * B);
                            break;
                    }
                    t++;
                }
                Ae === 4 && (be--, be === 0 && (Ae = 0));
            }
            function se(pe, de, t, y, b) { const O = t / C | 0, B = t % C, J = O * pe.v + y, ce = B * pe.h + b; pe.blocks[J] !== void 0 && de(pe, pe.blocks[J][ce]); }
            function ge(pe, de, t) { const y = t / pe.blocksPerLine | 0, b = t % pe.blocksPerLine; pe.blocks[y] !== void 0 && de(pe, pe.blocks[y][b]); }
            const Oe = I.length;
            let Ee, Me;
            V ? W === 0 ? Me = p === 0 ? we : Fe : Me = p === 0 ? xe : Le : Me = ve;
            let Pe = 0, U;
            Oe == 1 ? U = I[0].blocksPerLine * I[0].blocksPerColumn : U = C * D.mcusPerColumn, T || (T = U);
            let $, K, ue;
            for (; Pe < U;) {
                for (let pe = 0; pe < Oe; pe++)
                    I[pe].pred = 0;
                if (be = 0, Oe == 1) {
                    Ee = I[0];
                    for (let pe = 0; pe < T; pe++)
                        ge(Ee, Me, Pe), Pe++;
                }
                else
                    for (let pe = 0; pe < T; pe++) {
                        for (let de = 0; de < Oe; de++) {
                            Ee = I[de], $ = Ee.h, K = Ee.v;
                            for (let t = 0; t < K; t++)
                                for (let y = 0; y < $; y++)
                                    se(Ee, Me, Pe, t, y);
                        }
                        if (Pe++, Pe === U)
                            break;
                    }
                if (Pe === U)
                    do {
                        if (A[E] === 255 && A[E + 1] !== 0)
                            break;
                        E += 1;
                    } while (E < A.length - 2);
                if (oe = 0, ue = A[E] << 8 | A[E + 1], ue < 65280)
                    throw new Error("marker was not found");
                if (ue >= 65488 && ue <= 65495)
                    E += 2;
                else
                    break;
            }
            return E - Z;
        }
        function S(A) {
            const E = [], D = A.blocksPerLine, I = A.blocksPerColumn, T = D << 3, W = new Int32Array(64), P = new Uint8Array(64);
            function p(_, C, V) {
                const Z = A.quantizationTable, Y = V;
                for (let oe = 0; oe < 64; oe++)
                    Y[oe] = _[oe] * Z[oe];
                for (let oe = 0; oe < 8; ++oe) {
                    const re = 8 * oe;
                    if (Y[1 + re] == 0 && Y[2 + re] == 0 && Y[3 + re] == 0 && Y[4 + re] == 0 && Y[5 + re] == 0 && Y[6 + re] == 0 && Y[7 + re] == 0) {
                        const De = l * Y[0 + re] + 512 >> 10;
                        Y[0 + re] = De, Y[1 + re] = De, Y[2 + re] = De, Y[3 + re] = De, Y[4 + re] = De, Y[5 + re] = De, Y[6 + re] = De, Y[7 + re] = De;
                        continue;
                    }
                    let ne = l * Y[0 + re] + 128 >> 8, me = l * Y[4 + re] + 128 >> 8, ae = Y[2 + re], ve = Y[6 + re], we = h * (Y[1 + re] - Y[7 + re]) + 128 >> 8, Fe = h * (Y[1 + re] + Y[7 + re]) + 128 >> 8, be = Y[3 + re] << 4, xe = Y[5 + re] << 4, Ae = ne - me + 1 >> 1;
                    ne = ne + me + 1 >> 1, me = Ae, Ae = ae * a + ve * r + 128 >> 8, ae = ae * r - ve * a + 128 >> 8, ve = Ae, Ae = we - xe + 1 >> 1, we = we + xe + 1 >> 1, xe = Ae, Ae = Fe + be + 1 >> 1, be = Fe - be + 1 >> 1, Fe = Ae, Ae = ne - ve + 1 >> 1, ne = ne + ve + 1 >> 1, ve = Ae, Ae = me - ae + 1 >> 1, me = me + ae + 1 >> 1, ae = Ae, Ae = we * n + Fe * o + 2048 >> 12, we = we * o - Fe * n + 2048 >> 12, Fe = Ae, Ae = be * s + xe * i + 2048 >> 12, be = be * i - xe * s + 2048 >> 12, xe = Ae, Y[0 + re] = ne + Fe, Y[7 + re] = ne - Fe, Y[1 + re] = me + xe, Y[6 + re] = me - xe, Y[2 + re] = ae + be, Y[5 + re] = ae - be, Y[3 + re] = ve + we, Y[4 + re] = ve - we;
                }
                for (let oe = 0; oe < 8; ++oe) {
                    const re = oe;
                    if (Y[8 + re] == 0 && Y[16 + re] == 0 && Y[24 + re] == 0 && Y[32 + re] == 0 && Y[40 + re] == 0 && Y[48 + re] == 0 && Y[56 + re] == 0) {
                        const De = l * V[oe + 0] + 8192 >> 14;
                        Y[0 + re] = De, Y[8 + re] = De, Y[16 + re] = De, Y[24 + re] = De, Y[32 + re] = De, Y[40 + re] = De, Y[48 + re] = De, Y[56 + re] = De;
                        continue;
                    }
                    let ne = l * Y[0 + re] + 2048 >> 12, me = l * Y[32 + re] + 2048 >> 12, ae = Y[16 + re], ve = Y[48 + re], we = h * (Y[8 + re] - Y[56 + re]) + 2048 >> 12, Fe = h * (Y[8 + re] + Y[56 + re]) + 2048 >> 12, be = Y[24 + re], xe = Y[40 + re], Ae = ne - me + 1 >> 1;
                    ne = ne + me + 1 >> 1, me = Ae, Ae = ae * a + ve * r + 2048 >> 12, ae = ae * r - ve * a + 2048 >> 12, ve = Ae, Ae = we - xe + 1 >> 1, we = we + xe + 1 >> 1, xe = Ae, Ae = Fe + be + 1 >> 1, be = Fe - be + 1 >> 1, Fe = Ae, Ae = ne - ve + 1 >> 1, ne = ne + ve + 1 >> 1, ve = Ae, Ae = me - ae + 1 >> 1, me = me + ae + 1 >> 1, ae = Ae, Ae = we * n + Fe * o + 2048 >> 12, we = we * o - Fe * n + 2048 >> 12, Fe = Ae, Ae = be * s + xe * i + 2048 >> 12, be = be * i - xe * s + 2048 >> 12, xe = Ae, Y[0 + re] = ne + Fe, Y[56 + re] = ne - Fe, Y[8 + re] = me + xe, Y[48 + re] = me - xe, Y[16 + re] = ae + be, Y[40 + re] = ae - be, Y[24 + re] = ve + we, Y[32 + re] = ve - we;
                }
                for (let oe = 0; oe < 64; ++oe) {
                    const re = 128 + (Y[oe] + 8 >> 4);
                    C[oe] = re < 0 ? 0 : re > 255 ? 255 : re;
                }
            }
            d(T * I * 8);
            for (let _ = 0; _ < I; _++) {
                const C = _ << 3;
                for (let V = 0; V < 8; V++)
                    E.push(new Uint8Array(T));
                for (let V = 0; V < D; V++) {
                    p(A.blocks[_][V], P, W);
                    let Z = 0;
                    const Y = V << 3;
                    for (let oe = 0; oe < 8; oe++) {
                        const re = E[C + oe];
                        for (let ne = 0; ne < 8; ne++)
                            re[Y + ne] = P[Z++];
                    }
                }
            }
            return E;
        }
        function x(A) { return A < 0 ? 0 : A > 255 ? 255 : A; }
        function N(A) {
            const E = { width: 0, height: 0, adobe: void 0, components: [], exifBuffer: void 0, jfif: void 0 }, D = c * 1e3 * 1e3;
            let I = 0;
            function T() { const ae = A[I] << 8 | A[I + 1]; return I += 2, ae; }
            function W() { const ae = T(), ve = A.subarray(I, I + ae - 2); return I += ve.length, ve; }
            function P(ae) {
                let ve = 0, we = 0;
                for (let xe in ae.components)
                    if (ae.components.hasOwnProperty(xe)) {
                        const Ae = ae.components[xe];
                        ve < Ae.h && (ve = Ae.h), we < Ae.v && (we = Ae.v);
                    }
                const Fe = Math.ceil(ae.samplesPerLine / 8 / ve), be = Math.ceil(ae.scanLines / 8 / we);
                for (let xe in ae.components)
                    if (ae.components.hasOwnProperty(xe)) {
                        const Ae = ae.components[xe], De = Math.ceil(Math.ceil(ae.samplesPerLine / 8) * Ae.h / ve), Le = Math.ceil(Math.ceil(ae.scanLines / 8) * Ae.v / we), se = Fe * Ae.h, ge = be * Ae.v, Oe = ge * se, Ee = [];
                        d(Oe * 256);
                        for (let Me = 0; Me < ge; Me++) {
                            const Pe = [];
                            for (let U = 0; U < se; U++)
                                Pe.push(new Int32Array(64));
                            Ee.push(Pe);
                        }
                        Ae.blocksPerLine = De, Ae.blocksPerColumn = Le, Ae.blocks = Ee;
                    }
                ae.maxH = ve, ae.maxV = we, ae.mcusPerLine = Fe, ae.mcusPerColumn = be;
            }
            let p = null, _ = null, C, V = 0, Z = [], Y = [], oe = [], re = [], ne = T(), me = -1;
            if (ne != 65496)
                throw new Error("SOI not found");
            for (ne = T(); ne != 65497;) {
                switch (ne) {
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
                        const ae = W();
                        ne === 65504 && ae[0] === 74 && ae[1] === 70 && ae[2] === 73 && ae[3] === 70 && ae[4] === 0 && (p = { version: { major: ae[5], minor: ae[6] }, densityUnits: ae[7], xDensity: ae[8] << 8 | ae[9], yDensity: ae[10] << 8 | ae[11], thumbWidth: ae[12], thumbHeight: ae[13], thumbData: ae.subarray(14, 14 + 3 * ae[12] * ae[13]) }), ne === 65505 && ae[0] === 69 && ae[1] === 120 && ae[2] === 105 && ae[3] === 102 && ae[4] === 0 && (E.exifBuffer = ae.subarray(5, ae.length)), ne === 65518 && ae[0] === 65 && ae[1] === 100 && ae[2] === 111 && ae[3] === 98 && ae[4] === 101 && ae[5] === 0 && (_ = { version: ae[6], flags0: ae[7] << 8 | ae[8], flags1: ae[9] << 8 | ae[10], transformCode: ae[11] });
                        break;
                    }
                    case 65499: {
                        const ve = T() + I - 2;
                        for (; I < ve;) {
                            const we = A[I++];
                            d(256);
                            const Fe = new Int32Array(64);
                            if (we >> 4 === 0)
                                for (let be = 0; be < 64; be++) {
                                    const xe = e[be];
                                    Fe[xe] = A[I++];
                                }
                            else if (we >> 4 === 1)
                                for (let be = 0; be < 64; be++) {
                                    const xe = e[be];
                                    Fe[xe] = T();
                                }
                            else
                                throw new Error("DQT: invalid table spec");
                            Z[we & 15] = Fe;
                        }
                        break;
                    }
                    case 65472:
                    case 65473:
                    case 65474: {
                        T(), C = { extended: ne === 65473, progressive: ne === 65474, precision: A[I++], scanLines: T(), samplesPerLine: T(), components: {}, componentsOrder: [], maxH: 0, maxV: 0, mcusPerLine: 0, mcusPerColumn: 0 };
                        const ae = C.scanLines * C.samplesPerLine;
                        if (ae > D) {
                            const we = Math.ceil((ae - D) / 1e6);
                            throw new Error(`maxResolutionInMP limit exceeded by ${we}MP`);
                        }
                        const ve = A[I++];
                        for (let we = 0; we < ve; we++) {
                            const Fe = A[I], be = A[I + 1] >> 4, xe = A[I + 1] & 15, Ae = A[I + 2];
                            C.componentsOrder.push(Fe), C.components[Fe] = { h: be, v: xe, quantizationIdx: Ae, blocksPerColumn: 0, blocksPerLine: 0, blocks: [], pred: 0 }, I += 3;
                        }
                        P(C), Y.push(C);
                        break;
                    }
                    case 65476: {
                        const ae = T();
                        for (let ve = 2; ve < ae;) {
                            const we = A[I++], Fe = new Uint8Array(16);
                            let be = 0;
                            for (let Le = 0; Le < 16; Le++, I++)
                                be += Fe[Le] = A[I];
                            d(16 + be);
                            const xe = new Uint8Array(be);
                            for (let Le = 0; Le < be; Le++, I++)
                                xe[Le] = A[I];
                            ve += 17 + be;
                            const Ae = we & 15, De = we >> 4 === 0 ? re : oe;
                            De[Ae] = m(Fe, xe);
                        }
                        break;
                    }
                    case 65501:
                        T(), V = T();
                        break;
                    case 65500:
                        T(), T();
                        break;
                    case 65498: {
                        T();
                        const ae = A[I++], ve = [];
                        for (let Ae = 0; Ae < ae; Ae++) {
                            const De = C.components[A[I++]], Le = A[I++];
                            De.huffmanTableDC = re[Le >> 4], De.huffmanTableAC = oe[Le & 15], ve.push(De);
                        }
                        const we = A[I++], Fe = A[I++], be = A[I++], xe = k(A, I, C, ve, V, we, Fe, be >> 4, be & 15);
                        I += xe;
                        break;
                    }
                    case 65535:
                        A[I] !== 255 && I--;
                        break;
                    default: {
                        if (A[I - 3] == 255 && A[I - 2] >= 192 && A[I - 2] <= 254) {
                            I -= 3;
                            break;
                        }
                        else if (ne === 224 || ne == 225) {
                            if (me !== -1)
                                throw new Error(`first unknown JPEG marker at offset ${me.toString(16)}, second unknown JPEG marker ${ne.toString(16)} at offset ${(I - 1).toString(16)}`);
                            me = I - 1;
                            const ae = T();
                            if (A[I + ae - 2] === 255) {
                                I += ae - 2;
                                break;
                            }
                        }
                        throw new Error("unknown JPEG marker " + ne.toString(16));
                    }
                }
                ne = T();
            }
            if (Y.length != 1)
                throw new Error("only single frame JPEGs supported");
            for (let ae = 0; ae < Y.length; ae++) {
                const ve = Y[ae].components;
                for (let we in ve)
                    ve[we].quantizationTable = Z[ve[we].quantizationIdx], delete ve[we].quantizationIdx;
            }
            E.width = C.samplesPerLine, E.height = C.scanLines, E.jfif = p, E.adobe = _, E.components = [];
            for (let ae = 0; ae < C.componentsOrder.length; ae++) {
                const ve = C.components[C.componentsOrder[ae]];
                E.components.push({ lines: S(ve), scaleX: ve.h / C.maxH, scaleY: ve.v / C.maxV });
            }
            return E;
        }
        function z(A) {
            let E = 0, D = !1;
            const I = A.width, T = A.height, W = I * T * A.components.length;
            d(W);
            const P = new Uint8Array(W);
            switch (A.components.length) {
                case 1: {
                    const p = A.components[0];
                    for (let _ = 0; _ < T; _++) {
                        const C = p.lines[0 | _ * p.scaleY];
                        for (let V = 0; V < I; V++) {
                            const Z = C[0 | V * p.scaleX];
                            P[E++] = Z;
                        }
                    }
                    break;
                }
                case 2: {
                    const p = A.components[0], _ = A.components[1];
                    for (let C = 0; C < T; C++) {
                        const V = p.lines[0 | C * p.scaleY], Z = _.lines[0 | C * _.scaleY];
                        for (let Y = 0; Y < I; Y++) {
                            const oe = V[0 | Y * p.scaleX];
                            P[E++] = oe;
                            const re = Z[0 | Y * _.scaleX];
                            P[E++] = re;
                        }
                    }
                    break;
                }
                case 3: {
                    D = !0, A.adobe && A.adobe.transformCode && (D = !0);
                    const p = A.components[0], _ = A.components[1], C = A.components[2];
                    for (let V = 0; V < T; V++) {
                        const Z = p.lines[0 | V * p.scaleY], Y = _.lines[0 | V * _.scaleY], oe = C.lines[0 | V * C.scaleY];
                        for (let re = 0; re < I; re++) {
                            let ne, me, ae, ve, we, Fe;
                            D ? (ne = Z[0 | re * p.scaleX], me = Y[0 | re * _.scaleX], ae = oe[0 | re * C.scaleX], ve = x(ne + 1.402 * (ae - 128)), we = x(ne - .3441363 * (me - 128) - .71413636 * (ae - 128)), Fe = x(ne + 1.772 * (me - 128))) : (ve = Z[0 | re * p.scaleX], we = Y[0 | re * _.scaleX], Fe = oe[0 | re * C.scaleX]), P[E++] = ve, P[E++] = we, P[E++] = Fe;
                        }
                    }
                    break;
                }
                case 4: {
                    if (!A.adobe)
                        throw new Error("Unsupported color mode (4 components)");
                    D = !1, A.adobe && A.adobe.transformCode && (D = !0);
                    const p = A.components[0], _ = A.components[1], C = A.components[2], V = A.components[3];
                    for (let Z = 0; Z < T; Z++) {
                        const Y = p.lines[0 | Z * p.scaleY], oe = _.lines[0 | Z * _.scaleY], re = C.lines[0 | Z * C.scaleY], ne = V.lines[0 | Z * V.scaleY];
                        for (let me = 0; me < I; me++) {
                            let ae, ve, we, Fe, be, xe, Ae;
                            D ? (ae = Y[0 | me * p.scaleX], ve = oe[0 | me * _.scaleX], we = re[0 | me * C.scaleX], Fe = ne[0 | me * V.scaleX], be = 255 - x(ae + 1.402 * (we - 128)), xe = 255 - x(ae - .3441363 * (ve - 128) - .71413636 * (we - 128)), Ae = 255 - x(ae + 1.772 * (ve - 128))) : (be = Y[0 | me * p.scaleX], xe = oe[0 | me * _.scaleX], Ae = re[0 | me * C.scaleX], Fe = ne[0 | me * V.scaleX]), P[E++] = 255 - be, P[E++] = 255 - xe, P[E++] = 255 - Ae, P[E++] = 255 - Fe;
                        }
                    }
                    break;
                }
                default: throw new Error("Unsupported color mode");
            }
            return P;
        }
        function M(A, E) {
            if (f = 0, A.length === 0)
                throw new Error("Empty jpeg buffer");
            const D = N(A);
            d(D.width * D.height * 4);
            const I = z(D), T = E(D.width, D.height), W = T.width, P = T.height, p = T.data;
            let _ = 0, C = 0;
            switch (D.components.length) {
                case 1:
                    for (let V = 0; V < P; V++)
                        for (let Z = 0; Z < W; Z++) {
                            const Y = I[_++];
                            p[C++] = Y, p[C++] = Y, p[C++] = Y, p[C++] = 255;
                        }
                    break;
                case 2:
                    for (let V = 0; V < P; V++)
                        for (let Z = 0; Z < W; Z++) {
                            const Y = I[_++], oe = I[_++];
                            p[C++] = Y, p[C++] = Y, p[C++] = Y, p[C++] = oe;
                        }
                    break;
                case 3:
                    for (let V = 0; V < P; V++)
                        for (let Z = 0; Z < W; Z++) {
                            const Y = I[_++], oe = I[_++], re = I[_++];
                            p[C++] = Y, p[C++] = oe, p[C++] = re, p[C++] = 255;
                        }
                    break;
                case 4:
                    for (let V = 0; V < P; V++)
                        for (let Z = 0; Z < W; Z++) {
                            const Y = I[_++], oe = I[_++], re = I[_++], ne = I[_++], me = 255 - x(Y * (1 - ne / 255) + ne), ae = 255 - x(oe * (1 - ne / 255) + ne), ve = 255 - x(re * (1 - ne / 255) + ne);
                            p[C++] = me, p[C++] = ae, p[C++] = ve, p[C++] = 255;
                        }
                    break;
                default: throw new Error("Unsupported color mode");
            }
            return T;
        }
        return An;
    }
    var tr;
    function Wt() {
        return tr || (tr = 1, (function (e) {
            Object.defineProperty(e, "__esModule", { value: !0 }), e.createImageData = e.createCanvas = e.MaskParams = e.LayerMaskFlags = e.ColorSpace = e.largeAdditionalInfoKeys = e.layerColors = e.toBlendMode = e.fromBlendMode = e.RAW_IMAGE_DATA = e.MOCK_HANDLERS = void 0, e.revMap = o, e.createEnum = n, e.offsetForChannel = h, e.clamp = c, e.hasAlpha = u, e.resetImageData = f, e.imageDataToCanvas = d, e.decodeBitmap = m, e.writeDataRaw = k, e.writeDataRLE = S, e.writeDataZipWithoutPrediction = x, e.createCanvasFromData = N, e.initializeCanvas = E;
            const i = Qi(), s = Bs();
            e.MOCK_HANDLERS = !1, e.RAW_IMAGE_DATA = !1, e.fromBlendMode = {}, e.toBlendMode = { pass: "pass through", norm: "normal", diss: "dissolve", dark: "darken", "mul ": "multiply", idiv: "color burn", lbrn: "linear burn", dkCl: "darker color", lite: "lighten", scrn: "screen", "div ": "color dodge", lddg: "linear dodge", lgCl: "lighter color", over: "overlay", sLit: "soft light", hLit: "hard light", vLit: "vivid light", lLit: "linear light", pLit: "pin light", hMix: "hard mix", diff: "difference", smud: "exclusion", fsub: "subtract", fdiv: "divide", "hue ": "hue", "sat ": "saturation", colr: "color", "lum ": "luminosity" }, Object.keys(e.toBlendMode).forEach(D => e.fromBlendMode[e.toBlendMode[D]] = D), e.layerColors = ["none", "red", "orange", "yellow", "green", "blue", "violet", "gray"], e.largeAdditionalInfoKeys = ["LMsk", "Lr16", "Lr32", "Layr", "Mt16", "Mt32", "Mtrn", "Alph", "FMsk", "lnk2", "FEid", "FXid", "PxSD", "cinf"];
            function o(D) { const I = {}; return Object.keys(D).forEach(T => I[D[T]] = T), I; }
            function n(D, I, T) {
                const W = o(T);
                return { decode: _ => {
                        const C = _.split(".")[1];
                        if (C && !W[C]) {
                            if (Object.prototype.hasOwnProperty.call(T, C))
                                return C;
                            const V = C.replace(/([A-Z])/g, " $1").toLowerCase();
                            if (Object.prototype.hasOwnProperty.call(T, V))
                                return V;
                            throw new Error(`Unrecognized value for enum: '${_}'`);
                        }
                        return W[C] || I;
                    }, encode: _ => {
                        if (_ && !T[_])
                            throw new Error(`Invalid value for enum: '${_}'`);
                        return `${D}.${_ ? T[_] : T[I]}`;
                    } };
            }
            var r;
            (function (D) { D[D.RGB = 0] = "RGB", D[D.HSB = 1] = "HSB", D[D.CMYK = 2] = "CMYK", D[D.Lab = 7] = "Lab", D[D.Grayscale = 8] = "Grayscale"; })(r || (e.ColorSpace = r = {}));
            var a;
            (function (D) { D[D.PositionRelativeToLayer = 1] = "PositionRelativeToLayer", D[D.LayerMaskDisabled = 2] = "LayerMaskDisabled", D[D.InvertLayerMaskWhenBlending = 4] = "InvertLayerMaskWhenBlending", D[D.LayerMaskFromRenderingOtherData = 8] = "LayerMaskFromRenderingOtherData", D[D.MaskHasParametersAppliedToIt = 16] = "MaskHasParametersAppliedToIt"; })(a || (e.LayerMaskFlags = a = {}));
            var l;
            (function (D) { D[D.UserMaskDensity = 1] = "UserMaskDensity", D[D.UserMaskFeather = 2] = "UserMaskFeather", D[D.VectorMaskDensity = 4] = "VectorMaskDensity", D[D.VectorMaskFeather = 8] = "VectorMaskFeather"; })(l || (e.MaskParams = l = {}));
            function h(D, I) {
                switch (D) {
                    case 0: return 0;
                    case 1: return 1;
                    case 2: return 2;
                    case 3: return I ? 3 : D + 1;
                    case -1: return I ? 4 : 3;
                    default: return D + 1;
                }
            }
            function c(D, I, T) { return D < I ? I : D > T ? T : D; }
            function u(D) {
                const I = D.width * D.height * 4;
                for (let T = 3; T < I; T += 4)
                    if (D.data[T] !== 255)
                        return !0;
                return !1;
            }
            function f({ data: D }) {
                const I = D instanceof Float32Array ? 1 : D instanceof Uint16Array ? 65535 : 255;
                for (let T = 0, W = D.length | 0; T < W; T = T + 4 | 0)
                    D[T + 0] = 0, D[T + 1] = 0, D[T + 2] = 0, D[T + 3] = I;
            }
            function d(D) {
                const I = (0, e.createCanvas)(D.width, D.height);
                let T;
                if (D.data instanceof Uint8ClampedArray)
                    T = D;
                else {
                    T = (0, e.createImageData)(D.width, D.height);
                    const W = D.data, P = T.data;
                    if (W instanceof Float32Array)
                        for (let p = 0, _ = W.length; p < _; p += 4)
                            P[p + 0] = Math.round(Math.pow(W[p + 0], 1 / 2.2) * 255), P[p + 1] = Math.round(Math.pow(W[p + 1], 1 / 2.2) * 255), P[p + 2] = Math.round(Math.pow(W[p + 2], 1 / 2.2) * 255), P[p + 3] = Math.round(W[p + 3] * 255);
                    else {
                        const p = W instanceof Uint16Array ? 8 : 0;
                        for (let _ = 0, C = W.length; _ < C; _++)
                            P[_] = W[_] >>> p;
                    }
                }
                return I.getContext("2d").putImageData(T, 0, 0), I;
            }
            function m(D, I, T, W) {
                if (!(D instanceof Uint8Array || D instanceof Uint8ClampedArray))
                    throw new Error("Invalid bit depth");
                for (let P = 0, p = 0, _ = 0; P < W; P++)
                    for (let C = 0; C < T;) {
                        let V = D[_++];
                        for (let Z = 0; Z < 8 && C < T; Z++, C++, p += 4) {
                            const Y = V & 128 ? 0 : 255;
                            V = V << 1, I[p + 0] = Y, I[p + 1] = Y, I[p + 2] = Y, I[p + 3] = 255;
                        }
                    }
            }
            function k(D, I, T, W) {
                if (!T || !W)
                    return;
                const P = new Uint8Array(T * W);
                for (let p = 0; p < P.length; p++)
                    P[p] = D.data[p * 4 + I];
                return P;
            }
            function S(D, { data: I, width: T, height: W }, P, p) {
                if (!T || !W)
                    return;
                const _ = 4 * T | 0;
                let C = 0, V = P.length * (p ? 4 : 2) * W | 0;
                for (const Z of P)
                    for (let Y = 0, oe = Z | 0; Y < W; Y++) {
                        const re = Y * _ | 0, ne = re + _ | 0, me = ne + Z - 4 | 0, ae = me - 4 | 0, ve = V;
                        for (oe = re + Z | 0; oe < ne; oe = oe + 4 | 0)
                            if (oe < ae) {
                                let Fe = I[oe];
                                oe = oe + 4 | 0;
                                let be = I[oe];
                                oe = oe + 4 | 0;
                                let xe = I[oe];
                                if (Fe === be && Fe === xe) {
                                    let Ae = 3;
                                    for (; Ae < 128 && oe < me && I[oe + 4 | 0] === Fe;)
                                        Ae = Ae + 1 | 0, oe = oe + 4 | 0;
                                    D[V++] = 1 - Ae, D[V++] = Fe;
                                }
                                else {
                                    const Ae = V;
                                    let De = !0, Le = 1;
                                    for (D[V++] = 0, D[V++] = Fe; oe < me && Le < 128;)
                                        if (oe = oe + 4 | 0, Fe = be, be = xe, xe = I[oe], Fe === be && Fe === xe) {
                                            oe = oe - 12 | 0, De = !1;
                                            break;
                                        }
                                        else
                                            Le++, D[V++] = Fe;
                                    De && (Le < 127 ? (D[V++] = be, D[V++] = xe, Le += 2) : Le < 128 ? (D[V++] = be, Le++, oe = oe - 4 | 0) : oe = oe - 8 | 0), D[Ae] = Le - 1;
                                }
                            }
                            else
                                oe === me ? (D[V++] = 0, D[V++] = I[oe]) : (D[V++] = 1, D[V++] = I[oe], oe = oe + 4 | 0, D[V++] = I[oe]);
                        const we = V - ve;
                        p && (D[C++] = we >> 24 & 255, D[C++] = we >> 16 & 255), D[C++] = we >> 8 & 255, D[C++] = we & 255;
                    }
                return D.slice(0, V);
            }
            function x({ data: D, width: I, height: T }, W) {
                const P = I * T, p = new Uint8Array(P), _ = [];
                let C = 0;
                for (const V of W) {
                    for (let Y = 0, oe = V; Y < P; Y++, oe += 4)
                        p[Y] = D[oe];
                    const Z = (0, i.deflate)(p);
                    _.push(Z), C += Z.byteLength;
                }
                if (_.length > 0) {
                    const V = new Uint8Array(C);
                    let Z = 0;
                    for (const Y of _)
                        V.set(Y, Z), Z += Y.byteLength;
                    return V;
                }
                else
                    return _[0];
            }
            function N(D) {
                const I = (0, e.createCanvas)(100, 100);
                try {
                    const T = I.getContext("2d"), W = (0, s.decodeJpeg)(D, (P, p) => T.createImageData(P, p));
                    I.width = W.width, I.height = W.height, T.putImageData(W, 0, 0);
                }
                catch (T) {
                    console.error("JPEG decompression error", T.message);
                }
                return I;
            }
            let z = () => { throw new Error("Canvas not initialized, use initializeCanvas method to set up createCanvas method"); };
            e.createCanvas = z;
            let M, A = (D, I) => (M || (M = (0, e.createCanvas)(1, 1)), M.getContext("2d").createImageData(D, I));
            e.createImageData = A, typeof document < "u" && (e.createCanvas = (D, I) => { const T = document.createElement("canvas"); return T.width = D, T.height = I, T; });
            function E(D, I) { e.createCanvas = D, e.createImageData = I || e.createImageData; }
        })(Wn)), Wn;
    }
    var ni = {}, ln = {}, nr;
    function ii() {
        if (nr)
            return ln;
        nr = 1, ln.byteLength = l, ln.toByteArray = c, ln.fromByteArray = d;
        for (var e = [], i = [], s = typeof Uint8Array < "u" ? Uint8Array : Array, o = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", n = 0, r = o.length; n < r; ++n)
            e[n] = o[n], i[o.charCodeAt(n)] = n;
        i[45] = 62, i[95] = 63;
        function a(m) {
            var k = m.length;
            if (k % 4 > 0)
                throw new Error("Invalid string. Length must be a multiple of 4");
            var S = m.indexOf("=");
            S === -1 && (S = k);
            var x = S === k ? 0 : 4 - S % 4;
            return [S, x];
        }
        function l(m) { var k = a(m), S = k[0], x = k[1]; return (S + x) * 3 / 4 - x; }
        function h(m, k, S) { return (k + S) * 3 / 4 - S; }
        function c(m) {
            var k, S = a(m), x = S[0], N = S[1], z = new s(h(m, x, N)), M = 0, A = N > 0 ? x - 4 : x, E;
            for (E = 0; E < A; E += 4)
                k = i[m.charCodeAt(E)] << 18 | i[m.charCodeAt(E + 1)] << 12 | i[m.charCodeAt(E + 2)] << 6 | i[m.charCodeAt(E + 3)], z[M++] = k >> 16 & 255, z[M++] = k >> 8 & 255, z[M++] = k & 255;
            return N === 2 && (k = i[m.charCodeAt(E)] << 2 | i[m.charCodeAt(E + 1)] >> 4, z[M++] = k & 255), N === 1 && (k = i[m.charCodeAt(E)] << 10 | i[m.charCodeAt(E + 1)] << 4 | i[m.charCodeAt(E + 2)] >> 2, z[M++] = k >> 8 & 255, z[M++] = k & 255), z;
        }
        function u(m) { return e[m >> 18 & 63] + e[m >> 12 & 63] + e[m >> 6 & 63] + e[m & 63]; }
        function f(m, k, S) {
            for (var x, N = [], z = k; z < S; z += 3)
                x = (m[z] << 16 & 16711680) + (m[z + 1] << 8 & 65280) + (m[z + 2] & 255), N.push(u(x));
            return N.join("");
        }
        function d(m) {
            for (var k, S = m.length, x = S % 3, N = [], z = 16383, M = 0, A = S - x; M < A; M += z)
                N.push(f(m, M, M + z > A ? A : M + z));
            return x === 1 ? (k = m[S - 1], N.push(e[k >> 2] + e[k << 4 & 63] + "==")) : x === 2 && (k = (m[S - 2] << 8) + m[S - 1], N.push(e[k >> 10] + e[k >> 4 & 63] + e[k << 2 & 63] + "=")), N.join("");
        }
        return ln;
    }
    var cn = {}, dn = {}, ri = {}, Xt = {}, ir;
    function Ns() {
        if (ir)
            return Xt;
        ir = 1, Object.defineProperty(Xt, "__esModule", { value: !0 }), Xt.stringLengthInBytes = s, Xt.encodeStringTo = n, Xt.encodeString = r, Xt.decodeString = a;
        function e(l) { return (l & 4294967168) === 0 ? 1 : (l & 4294965248) === 0 ? 2 : (l & 4294901760) === 0 ? 3 : 4; }
        function i(l, h) {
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
                const { code: u, size: f } = i(l, c);
                h += e(u), c += f;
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
                const { code: f, size: d } = i(c, u);
                h += o(l, h, f), u += d;
            }
            return h;
        }
        function r(l) {
            if (l.length > 1e3 && typeof TextEncoder < "u")
                return new TextEncoder().encode(l);
            const h = new Uint8Array(s(l));
            return n(h, 0, l), h;
        }
        function a(l) {
            if (l.byteLength > 1e3 && typeof TextDecoder < "u")
                return new TextDecoder().decode(l);
            const h = [];
            function c(S) { S > 65535 && (S -= 65536, h.push(String.fromCharCode(S >>> 10 & 1023 | 55296)), S = 56320 | S & 1023), h.push(String.fromCharCode(S)); }
            let u = 0, f = 0, d = 0, m = 128, k = 191;
            for (let S = 0; S < l.length; S++) {
                const x = l[S];
                if (d === 0) {
                    x <= 127 ? c(x) : x >= 194 && x <= 223 ? (d = 1, u = x & 31) : x >= 224 && x <= 239 ? (x === 224 && (m = 160), x === 237 && (k = 159), d = 2, u = x & 15) : x >= 240 && x <= 244 ? (x === 240 && (m = 144), x === 244 && (k = 143), d = 3, u = x & 7) : c(65533);
                    continue;
                }
                if (x < m || x > k) {
                    u = 0, d = 0, f = 0, m = 128, k = 191, c(65533), S--;
                    continue;
                }
                m = 128, k = 191, u = u << 6 | x & 63, f++, f === d && (c(u), u = 0, d = 0, f = 0);
            }
            return d !== 0 && c(65533), h.join("");
        }
        return Xt;
    }
    var fn = {}, rr;
    function si() {
        return rr || (rr = 1, (function (e) {
            var i = fn && fn.__rest || function (w, G) {
                var H = {};
                for (var q in w)
                    Object.prototype.hasOwnProperty.call(w, q) && G.indexOf(q) < 0 && (H[q] = w[q]);
                if (w != null && typeof Object.getOwnPropertySymbols == "function")
                    for (var j = 0, q = Object.getOwnPropertySymbols(w); j < q.length; j++)
                        G.indexOf(q[j]) < 0 && Object.prototype.propertyIsEnumerable.call(w, q[j]) && (H[q[j]] = w[q[j]]);
                return H;
            };
            Object.defineProperty(e, "__esModule", { value: !0 }), e.IntC = e.IntE = e.Drct = e.WndM = e.CntE = e.FlCl = e.ExtR = e.ExtT = e.DfsM = e.blurType = e.Lns = e.MztT = e.Chnl = e.Dstr = e.ZZTy = e.Wvtp = e.SphM = e.RplS = e.Cnvr = e.UndA = e.DspM = e.SmBQ = e.SmBM = e.BlrQ = e.BlrM = e.strokeStyleLineAlignment = e.strokeStyleLineJoinType = e.strokeStyleLineCapType = e.ESliceBGColorType = e.ESliceOrigin = e.ESliceVertAlign = e.ESliceHorzAlign = e.ESliceType = e.FrFl = e.FStl = e.ClrS = e.gradientInterpolationMethodType = e.stdTrackID = e.animInterpStyleEnum = e.GrdT = e.IGSr = e.BETE = e.BESs = e.bvlT = e.BESl = e.BlnM = e.warpStyle = e.Annt = e.Ornt = e.textGridding = void 0, e.presetKindType = e.prjM = e.FlMd = void 0, e.setLogErrors = c, e.readAsciiStringOrClassId = M, e.readDescriptorStructure = E, e.writeDescriptorStructure = D, e.readVersionAndDescriptor = V, e.writeVersionAndDescriptor = Z, e.horzVrtcToXY = Y, e.xyToHorzVrtc = oe, e.descBoundsToBounds = re, e.boundsToDescBounds = ne, e.serializeEffects = ve, e.parseEffects = we, e.parseTrackList = xe, e.serializeTrackList = Ae, e.parseVectorContent = Me, e.serializeVectorContent = $, e.parseColor = K, e.serializeColor = ue, e.parseAngle = pe, e.parsePercent = de, e.parsePercentOrAngle = t, e.parseUnits = y, e.parseUnitsOrNumber = b, e.parseUnitsToNumber = O, e.unitsAngle = B, e.unitsPercent = J, e.unitsPercentF = ce, e.unitsValue = F, e.frac = Q;
            const s = Wt(), o = qt(), n = pn();
            function r(w) { const G = {}; return Object.keys(w).forEach(H => G[w[H]] = H), G; }
            const a = { "#Ang": "Angle", "#Rsl": "Density", "#Rlt": "Distance", "#Nne": "None", "#Prc": "Percent", "#Pxl": "Pixels", "#Mlm": "Millimeters", "#Pnt": "Points", RrPi: "Picas", RrIn: "Inches", RrCm: "Centimeters" }, l = r(a);
            let h = !1;
            function c(w) { h = w; }
            function u(w, G) { return { name: w, classID: G }; }
            const f = u("", "null"), d = { strokeStyleContent: u("", "solidColorLayer"), printProofSetup: u("Proof Setup", "proofSetup"), Grad: u("Gradient", "Grdn"), Trnf: u("Transform", "Trnf"), patternFill: u("", "patternFill"), ebbl: u("", "ebbl"), SoFi: u("", "SoFi"), GrFl: u("", "GrFl"), sdwC: u("", "RGBC"), hglC: u("", "RGBC"), "Clr ": u("", "RGBC"), tintColor: u("", "RGBC"), Ofst: u("", "Pnt "), ChFX: u("", "ChFX"), MpgS: u("", "ShpC"), DrSh: u("", "DrSh"), IrSh: u("", "IrSh"), OrGl: u("", "OrGl"), IrGl: u("", "IrGl"), TrnS: u("", "ShpC"), Ptrn: u("", "Ptrn"), FrFX: u("", "FrFX"), phase: u("", "Pnt "), frameStep: f, duration: f, workInTime: f, workOutTime: f, audioClipGroupList: f, bounds: u("", "Rctn"), customEnvelopeWarp: u("", "customEnvelopeWarp"), warp: u("", "warp"), "Sz  ": u("", "Pnt "), origin: u("", "Pnt "), autoExpandOffset: u("", "Pnt "), keyOriginShapeBBox: u("", "unitRect"), Vrsn: f, psVersion: f, docDefaultNewArtboardBackgroundColor: u("", "RGBC"), artboardRect: u("", "classFloatRect"), keyOriginRRectRadii: u("", "radii"), keyOriginBoxCorners: f, rectangleCornerA: u("", "Pnt "), rectangleCornerB: u("", "Pnt "), rectangleCornerC: u("", "Pnt "), rectangleCornerD: u("", "Pnt "), compInfo: f, quiltWarp: u("", "quiltWarp"), generatorSettings: f, crema: f, FrIn: f, blendOptions: f, FXRf: f, Lefx: f, time: f, animKey: f, timeScope: f, inTime: f, outTime: f, sheetStyle: f, translation: f, Skew: f, boundingBox: u("", "boundingBox"), "Lnk ": u("", "ExternalFileLink"), frameReader: u("", "FrameReader"), effectParams: u("", "motionTrackEffectParams"), Impr: u("None", "none"), Anch: u("", "Pnt "), "Fwd ": u("", "Pnt "), "Bwd ": u("", "Pnt "), FlrC: u("", "Pnt "), meshBoundaryPath: u("", "pathClass"), filterFX: u("", "filterFXStyle"), Fltr: u("", "rigidTransform"), FrgC: u("", "RGBC"), BckC: u("", "RGBC"), sdwM: u("Parameters", "adaptCorrectTones"), hglM: u("Parameters", "adaptCorrectTones"), customShape: u("", "customShape"), origFXRefPoint: f, FXRefPoint: f, ClMg: u("", "ClMg") }, m = { "Crv ": u("", "CrPt"), Clrs: u("", "Clrt"), Trns: u("", "TrnS"), keyDescriptorList: f, solidFillMulti: u("", "SoFi"), gradientFillMulti: u("", "GrFl"), dropShadowMulti: u("", "DrSh"), innerShadowMulti: u("", "IrSh"), frameFXMulti: u("", "FrFX"), FrIn: f, FSts: f, LaSt: f, sheetTimelineOptions: f, trackList: u("", "animationTrack"), globalTrackList: u("", "animationTrack"), keyList: f, audioClipGroupList: f, audioClipList: f, countObjectList: u("", "countObject"), countGroupList: u("", "countGroup"), slices: u("", "slice"), "Pts ": u("", "Pthp"), SbpL: u("", "SbpL"), pathComponents: u("", "PaCm"), filterFXList: u("", "filterFX"), puppetShapeList: u("", "puppetShape"), channelDenoise: u("", "channelDenoiseParams"), ShrP: u("", "Pnt "), layerSettings: f, list: f, Adjs: u("", "CrvA") }, k = { TEXT: ["Txt ", "printerName", "Nm  ", "Idnt", "blackAndWhitePresetFileName", "LUT3DFileName", "presetFileName", "curvesPresetFileName", "mixerPresetFileName", "placed", "description", "reason", "artboardPresetName", "json", "clipID", "relPath", "fullPath", "mediaDescriptor", "Msge", "altTag", "url", "cellText", "preset", "KnNm", "FPth", "comment", "originalPath"], tdta: ["EngineData", "LUT3DFileData", "indexArray", "originalVertexArray", "deformedVertexArray", "LqMe"], long: ["TextIndex", "RndS", "Mdpn", "Smth", "Lctn", "strokeStyleVersion", "LaID", "Vrsn", "Cnt ", "Brgh", "Cntr", "means", "vibrance", "Strt", "bwPresetKind", "comp", "compID", "originalCompID", "curvesPresetKind", "mixerPresetKind", "uOrder", "vOrder", "PgNm", "totalPages", "Crop", "numerator", "denominator", "frameCount", "Annt", "keyOriginType", "unitValueQuadVersion", "keyOriginIndex", "major", "minor", "fix", "docDefaultNewArtboardBackgroundType", "artboardBackgroundType", "numModifyingFX", "deformNumRows", "deformNumCols", "FrID", "FrDl", "FsID", "LCnt", "AFrm", "AFSt", "numBefore", "numAfter", "Spcn", "minOpacity", "maxOpacity", "BlnM", "sheetID", "gblA", "globalAltitude", "descVersion", "frameReaderType", "LyrI", "zoomOrigin", "fontSize", "Rds ", "sliceID", "topOutset", "leftOutset", "bottomOutset", "rightOutset", "filterID", "meshQuality", "meshExpansion", "meshRigidity", "VrsM", "VrsN", "NmbG", "WLMn", "WLMx", "AmMn", "AmMx", "SclH", "SclV", "Lvl ", "TlNm", "TlOf", "FlRs", "Thsh", "ShrS", "ShrE", "FlRs", "Vrnc", "Strg", "ExtS", "ExtD", "HrzS", "VrtS", "NmbR", "EdgF", "Ang1", "Ang2", "Ang3", "Ang4", "lastAppliedComp", "capturedInfo"], enum: ["textGridding", "Ornt", "warpStyle", "warpRotate", "Inte", "Bltn", "ClrS", "BlrQ", "bvlT", "bvlS", "bvlD", "Md  ", "glwS", "GrdF", "GlwT", "RplS", "BlrM", "SmBM", "strokeStyleLineCapType", "strokeStyleLineJoinType", "strokeStyleLineAlignment", "strokeStyleBlendMode", "PntT", "Styl", "lookupType", "LUTFormat", "dataOrder", "tableOrder", "enableCompCore", "enableCompCoreGPU", "compCoreSupport", "compCoreGPUSupport", "Engn", "enableCompCoreThreads", "gs99", "FrDs", "trackID", "animInterpStyle", "horzAlign", "vertAlign", "bgColorType", "shapeOperation", "UndA", "Wvtp", "Drct", "WndM", "Edg ", "FlCl", "IntE", "IntC", "Cnvr", "Fl  ", "Dstr", "MztT", "Lns ", "ExtT", "DspM", "ExtR", "ZZTy", "SphM", "SmBQ", "placedLayerOCIOConversion", "gradientsInterpolationMethod"], bool: ["PstS", "printSixteenBit", "masterFXSwitch", "enab", "uglg", "antialiasGloss", "useShape", "useTexture", "uglg", "antialiasGloss", "useShape", "Vsbl", "useTexture", "Algn", "Rvrs", "Dthr", "Invr", "VctC", "ShTr", "layerConceals", "strokeEnabled", "fillEnabled", "strokeStyleScaleLock", "strokeStyleStrokeAdjust", "hardProof", "MpBl", "paperWhite", "useLegacy", "Auto", "Lab ", "useTint", "keyShapeInvalidated", "autoExpandEnabled", "autoNestEnabled", "autoPositionEnabled", "shrinkwrapOnSaveEnabled", "present", "showInDialog", "overprint", "sheetDisclosed", "lightsDisclosed", "meshesDisclosed", "materialsDisclosed", "hasMotion", "muted", "Effc", "selected", "autoScope", "fillCanvas", "cellTextIsHTML", "Smoo", "Clsp", "validAtPosition", "rigidType", "hasoptions", "filterMaskEnable", "filterMaskLinked", "filterMaskExtendWithWhite", "removeJPEGArtifact", "Mnch", "ExtF", "ExtM", "moreAccurate", "GpuY", "LIWy", "Cnty"], doub: ["warpValue", "warpPerspective", "warpPerspectiveOther", "Intr", "Wdth", "Hght", "strokeStyleMiterLimit", "strokeStyleResolution", "layerTime", "keyOriginResolution", "xx", "xy", "yx", "yy", "tx", "ty", "FrGA", "frameRate", "audioLevel", "rotation", "X   ", "Y   ", "redFloat", "greenFloat", "blueFloat", "imageResolution", "PuX0", "PuX1", "PuX2", "PuX3", "PuY0", "PuY1", "PuY2", "PuY3"], UntF: ["sdwO", "hglO", "lagl", "Lald", "srgR", "blur", "Sftn", "Opct", "Dstn", "Angl", "Ckmt", "Nose", "Inpr", "ShdN", "strokeStyleLineWidth", "strokeStyleLineDashOffset", "strokeStyleOpacity", "H   ", "Top ", "Left", "Btom", "Rght", "Rslt", "topRight", "topLeft", "bottomLeft", "bottomRight", "ClNs", "Shrp"], VlLs: ["Crv ", "Clrs", "Mnm ", "Mxm ", "Trns", "pathList", "strokeStyleLineDashSet", "FrLs", "slices", "LaSt", "Trnf", "nonAffineTransform", "keyDescriptorList", "guideIndeces", "gradientFillMulti", "solidFillMulti", "frameFXMulti", "innerShadowMulti", "dropShadowMulti", "FrIn", "FSts", "FsFr", "sheetTimelineOptions", "audioClipList", "trackList", "globalTrackList", "keyList", "audioClipList", "warpValues", "selectedPin", "Pts ", "SbpL", "pathComponents", "pinOffsets", "posFinalPins", "pinVertexIndices", "PinP", "PnRt", "PnOv", "PnDp", "filterFXList", "puppetShapeList", "ShrP", "channelDenoise", "Mtrx", "layerSettings", "list", "compList", "Adjs"], ObAr: ["meshPoints", "quiltSliceX", "quiltSliceY"], "obj ": ["null", "Chnl"], "Pth ": ["DspF"] }, S = ["Rd  ", "Grn ", "Bl  ", "Yllw", "Ylw ", "Cyn ", "Mgnt", "Blck", "Gry ", "Lmnc", "A   ", "B   "], x = { "Mnm ": "long", "Mxm ": "long", FrLs: "long", strokeStyleLineDashSet: "UntF", Trnf: "doub", nonAffineTransform: "doub", keyDescriptorList: "Objc", gradientFillMulti: "Objc", solidFillMulti: "Objc", frameFXMulti: "Objc", innerShadowMulti: "Objc", dropShadowMulti: "Objc", LaSt: "Objc", FrIn: "Objc", FSts: "Objc", FsFr: "long", blendOptions: "Objc", sheetTimelineOptions: "Objc", keyList: "Objc", warpValues: "doub", selectedPin: "long", "Pts ": "Objc", SbpL: "Objc", pathComponents: "Objc", pinOffsets: "doub", posFinalPins: "doub", pinVertexIndices: "long", PinP: "doub", PnRt: "long", PnOv: "bool", PnDp: "doub", filterFXList: "Objc", puppetShapeList: "Objc", ShrP: "Objc", channelDenoise: "Objc", Mtrx: "long", compList: "long", Chnl: "enum" }, N = {};
            for (const w of Object.keys(k))
                for (const G of k[w])
                    N[G] = w;
            for (const w of Object.keys(d))
                N[w] || (N[w] = "Objc");
            for (const w of Object.keys(m))
                x[w] = "Objc";
            function z(w, G, H, q) { return w === "presetKind" ? typeof G == "string" ? "enum" : "long" : w === "null" && H === "slices" ? "TEXT" : w === "groupID" ? H === "slices" ? "long" : "TEXT" : w === "Sz  " ? "Wdth" in G ? "Objc" : "units" in G ? "UntF" : "doub" : w === "Type" ? typeof G == "string" ? "enum" : "long" : w === "AntA" ? typeof G == "string" ? "enum" : "bool" : (w === "Hrzn" || w === "Vrtc") && (q.Type === "keyType.Pstn" || q._classID === "Ofst") ? "long" : w === "Hrzn" || w === "Vrtc" || w === "Top " || w === "Left" || w === "Btom" || w === "Rght" ? H === "slices" ? "long" : typeof G == "number" ? "doub" : "UntF" : w === "Vrsn" ? typeof G == "number" ? "long" : "Objc" : w === "Rd  " || w === "Grn " || w === "Bl  " ? H === "artd" ? "long" : "doub" : w === "Trnf" ? Array.isArray(G) ? "VlLs" : "Objc" : N[w]; }
            function M(w) { const G = (0, o.readInt32)(w); return (0, o.readAsciiString)(w, G || 4); }
            function A(w, G) {
                if (G.length === 4 && G !== "warp" && G !== "time" && G !== "hold" && G !== "list")
                    (0, n.writeInt32)(w, 0), (0, n.writeSignature)(w, G);
                else {
                    (0, n.writeInt32)(w, G.length);
                    for (let H = 0; H < G.length; H++)
                        (0, n.writeUint8)(w, G.charCodeAt(H));
                }
            }
            function E(w, G) {
                const H = _(w), q = G ? { _name: H.name, _classID: H.classID } : {}, j = (0, o.readUint32)(w);
                for (let fe = 0; fe < j; fe++) {
                    const R = M(w), le = (0, o.readSignature)(w), ke = I(w, le, G);
                    q[R] = ke;
                }
                return q;
            }
            function D(w, G, H, q, j) {
                h && !H && console.log("Missing classId for: ", G, H, q), (0, n.writeUnicodeStringWithPadding)(w, G), A(w, H);
                const fe = Object.keys(q);
                let R = fe.length;
                "_name" in q && R--, "_classID" in q && R--, (0, n.writeUint32)(w, R);
                for (const le of fe) {
                    if (le === "_name" || le === "_classID")
                        continue;
                    let ke = z(le, q[le], j, q), Ie = d[le];
                    le === "bounds" && j === "text" ? Ie = u("", "bounds") : le === "origin" ? ke = j === "slices" ? "enum" : "Objc" : (le === "Cyn " || le === "Mgnt" || le === "Ylw " || le === "Blck") && q._classID === "CMYC" ? ke = "doub" : /^PN[a-z][a-z]$/.test(le) ? ke = "TEXT" : /^PT[a-z][a-z]$/.test(le) ? ke = "long" : /^PF[a-z][a-z]$/.test(le) || (le === "Rds " || le === "Thsh") && typeof q[le] == "number" && q._classID === "SmrB" ? ke = "doub" : le === "ClSz" || le === "Rds " || le === "Amnt" ? ke = typeof q[le] == "number" ? "long" : "UntF" : (le === "sdwM" || le === "hglM") && typeof q[le] == "string" || le === "blur" && typeof q[le] == "string" ? ke = "enum" : le === "Hght" && typeof q[le] == "number" && q._classID === "Embs" || le === "Angl" && typeof q[le] == "number" && (q._classID === "Embs" || q._classID === "smartSharpen" || q._classID === "Twrl" || q._classID === "MtnB") ? ke = "long" : le === "Angl" && typeof q[le] == "number" ? ke = "doub" : le === "bounds" && j === "slices" ? (ke = "Objc", Ie = u("", "Rct1")) : le === "Scl " ? typeof q[le] == "object" && "Hrzn" in q[le] ? (ke = "Objc", Ie = f) : typeof q[le] == "number" ? ke = "long" : ke = "UntF" : le === "audioClipGroupList" && fe.length === 1 ? ke = "VlLs" : (le === "Strt" || le === "Brgh") && "H   " in q ? ke = "doub" : le === "Wdth" && typeof q[le] == "object" ? ke = "UntF" : le === "Ofst" && typeof q[le] == "number" ? ke = "long" : le === "Strt" && typeof q[le] == "object" ? (ke = "Objc", Ie = f) : S.indexOf(le) !== -1 ? ke = H === "RGBC" && j !== "artd" ? "doub" : "long" : le === "profile" ? ke = H === "printOutput" ? "TEXT" : "tdta" : le === "strokeStyleContent" ? q[le]["Clr "] ? Ie = u("", "solidColorLayer") : q[le].Grad ? Ie = u("", "gradientLayer") : q[le].Ptrn ? Ie = u("", "patternLayer") : h && console.log("Invalid strokeStyleContent value", q[le]) : le === "bounds" && j === "quiltWarp" && (Ie = u("", "classFloatRect")), Ie && Ie.classID === "RGBC" && "H   " in q[le] && (Ie = { classID: "HSBC", name: "" }), A(w, le), (0, n.writeSignature)(w, ke || "long"), W(w, ke || "long", q[le], le, Ie, j), h && !ke && console.log(`Missing descriptor field type for: '${le}' in`, q);
                }
            }
            function I(w, G, H) {
                switch (G) {
                    case "obj ": return P(w);
                    case "Objc":
                    case "GlbO": return E(w, H);
                    case "VlLs": {
                        const q = (0, o.readInt32)(w), j = [];
                        for (let fe = 0; fe < q; fe++) {
                            const R = (0, o.readSignature)(w);
                            j.push(I(w, R, H));
                        }
                        return j;
                    }
                    case "doub": return (0, o.readFloat64)(w);
                    case "UntF": {
                        const q = (0, o.readSignature)(w), j = (0, o.readFloat64)(w);
                        if (!a[q])
                            throw new Error(`Invalid units: ${q}`);
                        return { units: a[q], value: j };
                    }
                    case "UnFl": {
                        const q = (0, o.readSignature)(w), j = (0, o.readFloat32)(w);
                        if (!a[q])
                            throw new Error(`Invalid units: ${q}`);
                        return { units: a[q], value: j };
                    }
                    case "TEXT": return (0, o.readUnicodeString)(w);
                    case "enum": {
                        const q = M(w), j = M(w);
                        return `${q}.${j}`;
                    }
                    case "long": return (0, o.readInt32)(w);
                    case "comp": {
                        const q = (0, o.readUint32)(w), j = (0, o.readUint32)(w);
                        return { low: q, high: j };
                    }
                    case "bool": return !!(0, o.readUint8)(w);
                    case "type":
                    case "GlbC": return _(w);
                    case "alis": {
                        const q = (0, o.readInt32)(w);
                        return (0, o.readAsciiString)(w, q);
                    }
                    case "tdta": {
                        const q = (0, o.readInt32)(w);
                        return (0, o.readBytes)(w, q);
                    }
                    case "ObAr": {
                        (0, o.readInt32)(w), (0, o.readUnicodeString)(w), M(w);
                        const q = (0, o.readInt32)(w), j = [];
                        for (let fe = 0; fe < q; fe++) {
                            const R = M(w);
                            (0, o.readSignature)(w), (0, o.readSignature)(w);
                            const le = (0, o.readInt32)(w), ke = [];
                            for (let Ie = 0; Ie < le; Ie++)
                                ke.push((0, o.readFloat64)(w));
                            j.push({ type: R, values: ke });
                        }
                        return j;
                    }
                    case "Pth ": {
                        (0, o.readInt32)(w);
                        const q = (0, o.readSignature)(w);
                        (0, o.readInt32LE)(w);
                        const j = (0, o.readInt32LE)(w), fe = (0, o.readUnicodeStringWithLengthLE)(w, j);
                        return { sig: q, path: fe };
                    }
                    default: throw new Error(`Invalid TySh descriptor OSType: ${G} at ${w.offset.toString(16)}`);
                }
            }
            const T = { meshPoints: "rationalPoint", quiltSliceX: "UntF", quiltSliceY: "UntF" };
            function W(w, G, H, q, j, fe) {
                switch (G) {
                    case "obj ":
                        p(w, q, H);
                        break;
                    case "Objc":
                    case "GlbO": {
                        if (typeof H != "object")
                            throw new Error(`Invalid struct value: ${JSON.stringify(H)}, key: ${q}`);
                        if (!j)
                            throw new Error(`Missing ext type for: '${q}' (${JSON.stringify(H)})`);
                        const R = H._name || j.name, le = H._classID || j.classID;
                        D(w, R, le, H, fe);
                        break;
                    }
                    case "VlLs":
                        if (!Array.isArray(H))
                            throw new Error(`Invalid list value: ${JSON.stringify(H)}, key: ${q}`);
                        (0, n.writeInt32)(w, H.length);
                        for (let R = 0; R < H.length; R++) {
                            const le = x[q];
                            (0, n.writeSignature)(w, le || "long"), W(w, le || "long", H[R], `${q}[]`, m[q], fe), h && !le && console.log(`Missing descriptor array type for: '${q}' in`, H);
                        }
                        break;
                    case "doub":
                        if (typeof H != "number")
                            throw new Error(`Invalid number value: ${JSON.stringify(H)}, key: ${q}`);
                        (0, n.writeFloat64)(w, H);
                        break;
                    case "UntF":
                        if (!l[H.units])
                            throw new Error(`Invalid units: ${H.units} in ${q}`);
                        (0, n.writeSignature)(w, l[H.units]), (0, n.writeFloat64)(w, H.value);
                        break;
                    case "UnFl":
                        if (!l[H.units])
                            throw new Error(`Invalid units: ${H.units} in ${q}`);
                        (0, n.writeSignature)(w, l[H.units]), (0, n.writeFloat32)(w, H.value);
                        break;
                    case "TEXT":
                        (0, n.writeUnicodeStringWithPadding)(w, H);
                        break;
                    case "enum": {
                        if (typeof H != "string")
                            throw new Error(`Invalid enum value: ${JSON.stringify(H)}, key: ${q}`);
                        const [R, le] = H.split(".");
                        A(w, R), A(w, le);
                        break;
                    }
                    case "long":
                        if (typeof H != "number")
                            throw new Error(`Invalid integer value: ${JSON.stringify(H)}, key: ${q}`);
                        (0, n.writeInt32)(w, H);
                        break;
                    case "bool":
                        if (typeof H != "boolean")
                            throw new Error(`Invalid boolean value: ${JSON.stringify(H)}, key: ${q}`);
                        (0, n.writeUint8)(w, H ? 1 : 0);
                        break;
                    case "tdta":
                        (0, n.writeInt32)(w, H.byteLength), (0, n.writeBytes)(w, H);
                        break;
                    case "ObAr": {
                        (0, n.writeInt32)(w, 16), (0, n.writeUnicodeStringWithPadding)(w, "");
                        const R = T[q];
                        if (!R)
                            throw new Error(`Not implemented ObArType for: ${q}`);
                        A(w, R), (0, n.writeInt32)(w, H.length);
                        for (let le = 0; le < H.length; le++) {
                            A(w, H[le].type), (0, n.writeSignature)(w, "UnFl"), (0, n.writeSignature)(w, "#Pxl"), (0, n.writeInt32)(w, H[le].values.length);
                            for (let ke = 0; ke < H[le].values.length; ke++)
                                (0, n.writeFloat64)(w, H[le].values[ke]);
                        }
                        break;
                    }
                    case "Pth ": {
                        const R = 12 + H.path.length * 2;
                        (0, n.writeInt32)(w, R), (0, n.writeSignature)(w, H.sig), (0, n.writeInt32LE)(w, R), (0, n.writeInt32LE)(w, H.path.length), (0, n.writeUnicodeStringWithoutLengthLE)(w, H.path);
                        break;
                    }
                    default: throw new Error(`Not implemented descriptor OSType: ${G}`);
                }
            }
            function P(w) {
                const G = (0, o.readInt32)(w), H = [];
                for (let q = 0; q < G; q++) {
                    const j = (0, o.readSignature)(w);
                    switch (j) {
                        case "prop": {
                            _(w);
                            const fe = M(w);
                            H.push(fe);
                            break;
                        }
                        case "Clss":
                            H.push(_(w));
                            break;
                        case "Enmr": {
                            _(w);
                            const fe = M(w), R = M(w);
                            H.push(`${fe}.${R}`);
                            break;
                        }
                        case "rele": {
                            _(w), H.push((0, o.readUint32)(w));
                            break;
                        }
                        case "Idnt":
                            H.push((0, o.readInt32)(w));
                            break;
                        case "indx":
                            H.push((0, o.readInt32)(w));
                            break;
                        case "name": {
                            _(w), H.push((0, o.readUnicodeString)(w));
                            break;
                        }
                        default: throw new Error(`Invalid descriptor reference type: ${j}`);
                    }
                }
                return H;
            }
            function p(w, G, H) {
                (0, n.writeInt32)(w, H.length);
                for (let q = 0; q < H.length; q++) {
                    const j = H[q];
                    let fe = "unknown";
                    switch (typeof j == "string" && (/^[a-z ]+\.[a-z ]+$/i.test(j) ? fe = "Enmr" : fe = "name"), (0, n.writeSignature)(w, fe), fe) {
                        case "Enmr": {
                            const [R, le] = j.split(".");
                            C(w, "\0", R), A(w, R), A(w, le);
                            break;
                        }
                        case "name": {
                            C(w, "\0", "Lyr "), (0, n.writeUnicodeString)(w, j + "\0");
                            break;
                        }
                        default: throw new Error(`Invalid descriptor reference type: ${fe}`);
                    }
                }
                return H;
            }
            function _(w) { const G = (0, o.readUnicodeString)(w), H = M(w); return { name: G, classID: H }; }
            function C(w, G, H) { (0, n.writeUnicodeString)(w, G), A(w, H); }
            function V(w, G = !1) {
                const H = (0, o.readUint32)(w);
                if (H !== 16)
                    throw new Error(`Invalid descriptor version: ${H}`);
                return E(w, G);
            }
            function Z(w, G, H, q, j = "") { (0, n.writeUint32)(w, 16), D(w, G, H, q, j); }
            function Y(w) { return { x: w.Hrzn, y: w.Vrtc }; }
            function oe(w) { return { Hrzn: w.x, Vrtc: w.y }; }
            function re(w) { return { top: y(w["Top "]), left: y(w.Left), right: y(w.Rght), bottom: y(w.Btom) }; }
            function ne(w) { return { Left: F(w.left, "bounds.left"), "Top ": F(w.top, "bounds.top"), Rght: F(w.right, "bounds.right"), Btom: F(w.bottom, "bounds.bottom") }; }
            function me(w) { const G = { enabled: !!w.enab, position: e.FStl.decode(w.Styl), fillType: e.FrFl.decode(w.PntT), blendMode: e.BlnM.decode(w["Md  "]), opacity: de(w.Opct), size: y(w["Sz  "]) }; return w.present !== void 0 && (G.present = w.present), w.showInDialog !== void 0 && (G.showInDialog = w.showInDialog), w.overprint !== void 0 && (G.overprint = w.overprint), w["Clr "] && (G.color = K(w["Clr "])), w.Grad && (G.gradient = Oe(w)), w.Ptrn && (G.pattern = Ee(w)), G; }
            function ae(w) { let G = {}; return G.enab = !!w.enabled, w.present !== void 0 && (G.present = !!w.present), w.showInDialog !== void 0 && (G.showInDialog = !!w.showInDialog), G.Styl = e.FStl.encode(w.position), G.PntT = e.FrFl.encode(w.fillType), G["Md  "] = e.BlnM.encode(w.blendMode), G.Opct = J(w.opacity), G["Sz  "] = F(w.size, "size"), w.color && (G["Clr "] = ue(w.color)), w.gradient && (G = Object.assign(Object.assign({}, G), Pe(w.gradient))), w.pattern && (G = Object.assign(Object.assign({}, G), U(w.pattern))), w.overprint !== void 0 && (G.overprint = !!w.overprint), G; }
            function ve(w, G, H) {
                var q, j, fe;
                const R = H ? { "Scl ": ce((q = w.scale) !== null && q !== void 0 ? q : 1), masterFXSwitch: !w.disabled } : { masterFXSwitch: !w.disabled, "Scl ": ce((j = w.scale) !== null && j !== void 0 ? j : 1) }, le = ["dropShadow", "innerShadow", "solidFill", "gradientOverlay", "stroke"];
                for (const Ue of le)
                    if (w[Ue] && !Array.isArray(w[Ue]))
                        throw new Error(`${Ue} should be an array`);
                const ke = Ue => !!Ue && Ue.length > 1 && H, Ie = Ue => !!Ue && Ue.length >= 1 && (!H || Ue.length === 1);
                if (Ie(w.dropShadow) && (R.DrSh = Le(w.dropShadow[0], "dropShadow", G)), ke(w.dropShadow) && (R.dropShadowMulti = w.dropShadow.map(Ue => Le(Ue, "dropShadow", G))), Ie(w.innerShadow) && (R.IrSh = Le(w.innerShadow[0], "innerShadow", G)), ke(w.innerShadow) && (R.innerShadowMulti = w.innerShadow.map(Ue => Le(Ue, "innerShadow", G))), w.outerGlow && (R.OrGl = Le(w.outerGlow, "outerGlow", G)), ke(w.solidFill) && (R.solidFillMulti = w.solidFill.map(Ue => Le(Ue, "solidFill", G))), ke(w.gradientOverlay) && (R.gradientFillMulti = w.gradientOverlay.map(Ue => Le(Ue, "gradientOverlay", G))), ke(w.stroke) && (R.frameFXMulti = w.stroke.map(Ue => ae(Ue))), w.innerGlow && (R.IrGl = Le(w.innerGlow, "innerGlow", G)), w.bevel && (R.ebbl = Le(w.bevel, "bevel", G)), Ie(w.solidFill) && (R.SoFi = Le(w.solidFill[0], "solidFill", G)), w.patternOverlay && (R.patternFill = Le(w.patternOverlay, "patternOverlay", G)), Ie(w.gradientOverlay) && (R.GrFl = Le(w.gradientOverlay[0], "gradientOverlay", G)), w.satin && (R.ChFX = Le(w.satin, "satin", G)), Ie(w.stroke) && (R.FrFX = ae((fe = w.stroke) === null || fe === void 0 ? void 0 : fe[0])), H) {
                    R.numModifyingFX = 0;
                    for (const Ue of Object.keys(w)) {
                        const Ce = w[Ue];
                        if (Array.isArray(Ce))
                            for (const Ge of Ce)
                                Ge.enabled && R.numModifyingFX++;
                        else
                            Ce.enabled && R.numModifyingFX++;
                    }
                }
                return R;
            }
            function we(w, G) { const H = {}, { masterFXSwitch: q, DrSh: j, dropShadowMulti: fe, IrSh: R, innerShadowMulti: le, OrGl: ke, IrGl: Ie, ebbl: Ue, SoFi: Ce, solidFillMulti: Ge, patternFill: v, GrFl: X, gradientFillMulti: ye, ChFX: he, FrFX: g, frameFXMulti: ee, numModifyingFX: L } = w, ie = i(w, ["masterFXSwitch", "DrSh", "dropShadowMulti", "IrSh", "innerShadowMulti", "OrGl", "IrGl", "ebbl", "SoFi", "solidFillMulti", "patternFill", "GrFl", "gradientFillMulti", "ChFX", "FrFX", "frameFXMulti", "numModifyingFX"]); return q || (H.disabled = !0), w["Scl "] && (H.scale = de(w["Scl "])), j && (H.dropShadow = [De(j, G)]), fe && (H.dropShadow = fe.map(te => De(te, G))), R && (H.innerShadow = [De(R, G)]), le && (H.innerShadow = le.map(te => De(te, G))), ke && (H.outerGlow = De(ke, G)), Ie && (H.innerGlow = De(Ie, G)), Ue && (H.bevel = De(Ue, G)), Ce && (H.solidFill = [De(Ce, G)]), Ge && (H.solidFill = Ge.map(te => De(te, G))), v && (H.patternOverlay = De(v, G)), X && (H.gradientOverlay = [De(X, G)]), ye && (H.gradientOverlay = ye.map(te => De(te, G))), he && (H.satin = De(he, G)), g && (H.stroke = [me(g)]), ee && (H.stroke = ee.map(te => me(te))), G && Object.keys(ie).length > 1 && console.log("Unhandled effect keys:", ie), H; }
            function Fe(w, G) {
                const H = [];
                for (let q = 0; q < w.length; q++) {
                    const j = w[q], { time: { denominator: fe, numerator: R }, selected: le, animKey: ke } = j, Ie = { numerator: R, denominator: fe }, Ue = e.animInterpStyleEnum.decode(j.animInterpStyle);
                    switch (ke.Type) {
                        case "keyType.Opct":
                            H.push({ interpolation: Ue, time: Ie, selected: le, type: "opacity", value: de(ke.Opct) });
                            break;
                        case "keyType.Pstn":
                            H.push({ interpolation: Ue, time: Ie, selected: le, type: "position", x: ke.Hrzn, y: ke.Vrtc });
                            break;
                        case "keyType.Trnf":
                            H.push({ interpolation: Ue, time: Ie, selected: le, type: "transform", scale: Y(ke["Scl "]), skew: Y(ke.Skew), rotation: ke.rotation, translation: Y(ke.translation) });
                            break;
                        case "keyType.sheetStyle": {
                            const Ce = { interpolation: Ue, time: Ie, selected: le, type: "style" };
                            ke.sheetStyle.Lefx && (Ce.style = we(ke.sheetStyle.Lefx, G)), H.push(Ce);
                            break;
                        }
                        case "keyType.globalLighting": {
                            H.push({ interpolation: Ue, time: Ie, selected: le, type: "globalLighting", globalAngle: ke.gblA, globalAltitude: ke.globalAltitude });
                            break;
                        }
                        default: throw new Error("Unsupported keyType value");
                    }
                }
                return H;
            }
            function be(w) {
                const G = [];
                for (let H = 0; H < w.length; H++) {
                    const q = w[H], { time: j, selected: fe = !1, interpolation: R } = q, le = e.animInterpStyleEnum.encode(R);
                    let ke;
                    switch (q.type) {
                        case "opacity":
                            ke = { Type: "keyType.Opct", Opct: J(q.value) };
                            break;
                        case "position":
                            ke = { Type: "keyType.Pstn", Hrzn: q.x, Vrtc: q.y };
                            break;
                        case "transform":
                            ke = { Type: "keyType.Trnf", "Scl ": oe(q.scale), Skew: oe(q.skew), rotation: q.rotation, translation: oe(q.translation) };
                            break;
                        case "style":
                            ke = { Type: "keyType.sheetStyle", sheetStyle: { Vrsn: 1, blendOptions: {} } }, q.style && (ke.sheetStyle = { Vrsn: 1, Lefx: ve(q.style, !1, !1), blendOptions: {} });
                            break;
                        case "globalLighting": {
                            ke = { Type: "keyType.globalLighting", gblA: q.globalAngle, globalAltitude: q.globalAltitude };
                            break;
                        }
                        default: throw new Error("Unsupported keyType value");
                    }
                    G.push({ Vrsn: 1, animInterpStyle: le, time: j, animKey: ke, selected: fe });
                }
                return G;
            }
            function xe(w, G) {
                const H = [];
                for (let q = 0; q < w.length; q++) {
                    const j = w[q], fe = { type: e.stdTrackID.decode(j.trackID), enabled: j.enab, keys: Fe(j.keyList, G) };
                    j.effectParams && (fe.effectParams = { fillCanvas: j.effectParams.fillCanvas, zoomOrigin: j.effectParams.zoomOrigin, keys: Fe(j.effectParams.keyList, G) }), H.push(fe);
                }
                return H;
            }
            function Ae(w) {
                const G = [];
                for (let H = 0; H < w.length; H++) {
                    const q = w[H];
                    G.push(Object.assign(Object.assign({ trackID: e.stdTrackID.encode(q.type), Vrsn: 1, enab: !!q.enabled, Effc: !!q.effectParams }, q.effectParams ? { effectParams: { keyList: be(q.keys), fillCanvas: q.effectParams.fillCanvas, zoomOrigin: q.effectParams.zoomOrigin } } : {}), { keyList: be(q.keys) }));
                }
                return G;
            }
            function De(w, G) {
                const H = {};
                for (const q of Object.keys(w)) {
                    const j = w[q];
                    switch (q) {
                        case "enab":
                            H.enabled = !!j;
                            break;
                        case "uglg":
                            H.useGlobalLight = !!j;
                            break;
                        case "AntA":
                            H.antialiased = !!j;
                            break;
                        case "Algn":
                            H.align = !!j;
                            break;
                        case "Dthr":
                            H.dither = !!j;
                            break;
                        case "Invr":
                            H.invert = !!j;
                            break;
                        case "Rvrs":
                            H.reverse = !!j;
                            break;
                        case "Clr ":
                            H.color = K(j);
                            break;
                        case "hglC":
                            H.highlightColor = K(j);
                            break;
                        case "sdwC":
                            H.shadowColor = K(j);
                            break;
                        case "Styl":
                            H.position = e.FStl.decode(j);
                            break;
                        case "Md  ":
                            H.blendMode = e.BlnM.decode(j);
                            break;
                        case "hglM":
                            H.highlightBlendMode = e.BlnM.decode(j);
                            break;
                        case "sdwM":
                            H.shadowBlendMode = e.BlnM.decode(j);
                            break;
                        case "bvlS":
                            H.style = e.BESl.decode(j);
                            break;
                        case "bvlD":
                            H.direction = e.BESs.decode(j);
                            break;
                        case "bvlT":
                            H.technique = e.bvlT.decode(j);
                            break;
                        case "GlwT":
                            H.technique = e.BETE.decode(j);
                            break;
                        case "glwS":
                            H.source = e.IGSr.decode(j);
                            break;
                        case "Type":
                            H.type = e.GrdT.decode(j);
                            break;
                        case "gs99":
                            H.interpolationMethod = e.gradientInterpolationMethodType.decode(j);
                            break;
                        case "Opct":
                            H.opacity = de(j);
                            break;
                        case "hglO":
                            H.highlightOpacity = de(j);
                            break;
                        case "sdwO":
                            H.shadowOpacity = de(j);
                            break;
                        case "lagl":
                            H.angle = pe(j);
                            break;
                        case "Angl":
                            H.angle = pe(j);
                            break;
                        case "Lald":
                            H.altitude = pe(j);
                            break;
                        case "Sftn":
                            H.soften = y(j);
                            break;
                        case "srgR":
                            H.strength = de(j);
                            break;
                        case "blur":
                            H.size = y(j);
                            break;
                        case "Nose":
                            H.noise = de(j);
                            break;
                        case "Inpr":
                            H.range = de(j);
                            break;
                        case "Ckmt":
                            H.choke = y(j);
                            break;
                        case "ShdN":
                            H.jitter = de(j);
                            break;
                        case "Dstn":
                            H.distance = y(j);
                            break;
                        case "Scl ":
                            H.scale = de(j);
                            break;
                        case "Ptrn":
                            H.pattern = { name: j["Nm  "], id: j.Idnt };
                            break;
                        case "phase":
                            H.phase = { x: j.Hrzn, y: j.Vrtc };
                            break;
                        case "Ofst":
                            H.offset = { x: de(j.Hrzn), y: de(j.Vrtc) };
                            break;
                        case "MpgS":
                        case "TrnS":
                            H.contour = { name: j["Nm  "], curve: j["Crv "].map(fe => ({ x: fe.Hrzn, y: fe.Vrtc })) };
                            break;
                        case "Grad":
                            H.gradient = se(j);
                            break;
                        case "useTexture":
                        case "useShape":
                        case "layerConceals":
                        case "present":
                        case "showInDialog":
                        case "antialiasGloss":
                            H[q] = j;
                            break;
                        case "_name":
                        case "_classID": break;
                        default: G && console.log(`Invalid effect key: '${q}', value:`, j);
                    }
                }
                return H;
            }
            function Le(w, G, H) {
                const q = { enab: !1 };
                G === "dropShadow" && (q.TrnS = { "Nm  ": "", "Crv ": [] });
                for (const j of Object.keys(w)) {
                    const fe = j, R = w[fe];
                    switch (fe) {
                        case "enabled":
                            q.enab = !!R;
                            break;
                        case "useGlobalLight":
                            q.uglg = !!R;
                            break;
                        case "antialiased":
                            q.AntA = !!R;
                            break;
                        case "align":
                            q.Algn = !!R;
                            break;
                        case "dither":
                            q.Dthr = !!R;
                            break;
                        case "invert":
                            q.Invr = !!R;
                            break;
                        case "reverse":
                            q.Rvrs = !!R;
                            break;
                        case "color":
                            q["Clr "] = ue(R);
                            break;
                        case "highlightColor":
                            q.hglC = ue(R);
                            break;
                        case "shadowColor":
                            q.sdwC = ue(R);
                            break;
                        case "position":
                            q.Styl = e.FStl.encode(R);
                            break;
                        case "blendMode":
                            q["Md  "] = e.BlnM.encode(R);
                            break;
                        case "highlightBlendMode":
                            q.hglM = e.BlnM.encode(R);
                            break;
                        case "shadowBlendMode":
                            q.sdwM = e.BlnM.encode(R);
                            break;
                        case "style":
                            q.bvlS = e.BESl.encode(R);
                            break;
                        case "direction":
                            q.bvlD = e.BESs.encode(R);
                            break;
                        case "technique":
                            G === "bevel" ? q.bvlT = e.bvlT.encode(R) : q.GlwT = e.BETE.encode(R);
                            break;
                        case "source":
                            q.glwS = e.IGSr.encode(R);
                            break;
                        case "type":
                            q.Type = e.GrdT.encode(R);
                            break;
                        case "interpolationMethod":
                            q.gs99 = e.gradientInterpolationMethodType.encode(R);
                            break;
                        case "opacity":
                            q.Opct = J(R);
                            break;
                        case "highlightOpacity":
                            q.hglO = J(R);
                            break;
                        case "shadowOpacity":
                            q.sdwO = J(R);
                            break;
                        case "angle":
                            G === "gradientOverlay" || G === "patternFill" ? q.Angl = B(R) : q.lagl = B(R);
                            break;
                        case "altitude":
                            q.Lald = B(R);
                            break;
                        case "soften":
                            q.Sftn = F(R, fe);
                            break;
                        case "strength":
                            q.srgR = J(R);
                            break;
                        case "size":
                            q.blur = F(R, fe);
                            break;
                        case "noise":
                            q.Nose = J(R);
                            break;
                        case "range":
                            q.Inpr = J(R);
                            break;
                        case "choke":
                            q.Ckmt = F(R, fe);
                            break;
                        case "jitter":
                            q.ShdN = J(R);
                            break;
                        case "distance":
                            q.Dstn = F(R, fe);
                            break;
                        case "scale":
                            q["Scl "] = J(R);
                            break;
                        case "pattern":
                            q.Ptrn = { "Nm  ": R.name, Idnt: R.id };
                            break;
                        case "phase":
                            q.phase = { Hrzn: R.x, Vrtc: R.y };
                            break;
                        case "offset":
                            q.Ofst = { Hrzn: J(R.x), Vrtc: J(R.y) };
                            break;
                        case "contour": {
                            q[G === "satin" ? "MpgS" : "TrnS"] = { "Nm  ": R.name, "Crv ": R.curve.map(le => ({ Hrzn: le.x, Vrtc: le.y })) };
                            break;
                        }
                        case "gradient":
                            q.Grad = ge(R);
                            break;
                        case "useTexture":
                        case "useShape":
                        case "layerConceals":
                        case "present":
                        case "showInDialog":
                        case "antialiasGloss":
                            q[fe] = R;
                            break;
                        default: H && console.log(`Invalid effect key: '${fe}', value:`, R);
                    }
                }
                return q;
            }
            function se(w) {
                if (w.GrdF === "GrdF.CstS") {
                    const G = w.Intr || 4096;
                    return { type: "solid", name: w["Nm  "], smoothness: w.Intr / 4096, colorStops: w.Clrs.map(H => ({ color: K(H["Clr "]), location: H.Lctn / G, midpoint: H.Mdpn / 100 })), opacityStops: w.Trns.map(H => ({ opacity: de(H.Opct), location: H.Lctn / G, midpoint: H.Mdpn / 100 })) };
                }
                else
                    return { type: "noise", name: w["Nm  "], roughness: w.Smth / 4096, colorModel: e.ClrS.decode(w.ClrS), randomSeed: w.RndS, restrictColors: !!w.VctC, addTransparency: !!w.ShTr, min: w["Mnm "].map(G => G / 100), max: w["Mxm "].map(G => G / 100) };
            }
            function ge(w) {
                var G, H;
                if (w.type === "solid") {
                    const q = Math.round(((G = w.smoothness) !== null && G !== void 0 ? G : 1) * 4096);
                    return { "Nm  ": w.name || "", GrdF: "GrdF.CstS", Intr: q, Clrs: w.colorStops.map(j => { var fe; return { "Clr ": ue(j.color), Type: "Clry.UsrS", Lctn: Math.round(j.location * q), Mdpn: Math.round(((fe = j.midpoint) !== null && fe !== void 0 ? fe : .5) * 100) }; }), Trns: w.opacityStops.map(j => { var fe; return { Opct: J(j.opacity), Lctn: Math.round(j.location * q), Mdpn: Math.round(((fe = j.midpoint) !== null && fe !== void 0 ? fe : .5) * 100) }; }) };
                }
                else
                    return { GrdF: "GrdF.ClNs", "Nm  ": w.name || "", ShTr: !!w.addTransparency, VctC: !!w.restrictColors, ClrS: e.ClrS.encode(w.colorModel), RndS: w.randomSeed || 0, Smth: Math.round(((H = w.roughness) !== null && H !== void 0 ? H : 1) * 4096), "Mnm ": (w.min || [0, 0, 0, 0]).map(q => q * 100), "Mxm ": (w.max || [1, 1, 1, 1]).map(q => q * 100) };
            }
            function Oe(w) { const G = se(w.Grad); return G.style = e.GrdT.decode(w.Type), w.Dthr !== void 0 && (G.dither = w.Dthr), w.gradientsInterpolationMethod !== void 0 && (G.interpolationMethod = e.gradientInterpolationMethodType.decode(w.gradientsInterpolationMethod)), w.Rvrs !== void 0 && (G.reverse = w.Rvrs), w.Angl !== void 0 && (G.angle = pe(w.Angl)), w["Scl "] !== void 0 && (G.scale = de(w["Scl "])), w.Algn !== void 0 && (G.align = w.Algn), w.Ofst !== void 0 && (G.offset = { x: de(w.Ofst.Hrzn), y: de(w.Ofst.Vrtc) }), G; }
            function Ee(w) { const G = { name: w.Ptrn["Nm  "], id: w.Ptrn.Idnt }; return w.Lnkd !== void 0 && (G.linked = w.Lnkd), w.phase !== void 0 && (G.phase = { x: w.phase.Hrzn, y: w.phase.Vrtc }), G; }
            function Me(w) {
                if ("Grad" in w)
                    return Oe(w);
                if ("Ptrn" in w)
                    return Object.assign({ type: "pattern" }, Ee(w));
                if ("Clr " in w)
                    return { type: "color", color: K(w["Clr "]) };
                throw new Error("Invalid vector content");
            }
            function Pe(w) { const G = {}; return w.dither !== void 0 && (G.Dthr = w.dither), w.interpolationMethod !== void 0 && (G.gradientsInterpolationMethod = e.gradientInterpolationMethodType.encode(w.interpolationMethod)), w.reverse !== void 0 && (G.Rvrs = w.reverse), w.angle !== void 0 && (G.Angl = B(w.angle)), G.Type = e.GrdT.encode(w.style), w.align !== void 0 && (G.Algn = w.align), w.scale !== void 0 && (G["Scl "] = J(w.scale)), w.offset && (G.Ofst = { Hrzn: J(w.offset.x), Vrtc: J(w.offset.y) }), G.Grad = ge(w), G; }
            function U(w) { const G = { Ptrn: { "Nm  ": w.name || "", Idnt: w.id || "" } }; return w.linked !== void 0 && (G.Lnkd = !!w.linked), w.phase !== void 0 && (G.phase = { Hrzn: w.phase.x, Vrtc: w.phase.y }), G; }
            function $(w) { return w.type === "color" ? { key: "SoCo", descriptor: { "Clr ": ue(w.color) } } : w.type === "pattern" ? { key: "PtFl", descriptor: U(w) } : { key: "GdFl", descriptor: Pe(w) }; }
            function K(w) {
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
                        return { _name: "", _classID: "HSBC", "H   ": B(w.h * 360), Strt: w.s || 0, Brgh: w.b || 0 };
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
            function de(w) {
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
            function y({ units: w, value: G }) {
                if (w !== "Pixels" && w !== "Millimeters" && w !== "Points" && w !== "None" && w !== "Picas" && w !== "Inches" && w !== "Centimeters" && w !== "Density")
                    throw new Error(`Invalid units: ${JSON.stringify({ units: w, value: G })}`);
                return { value: G, units: w };
            }
            function b(w, G = "Pixels") { return typeof w == "number" ? { value: w, units: G } : y(w); }
            function O({ units: w, value: G }, H) {
                if (w !== H)
                    throw new Error(`Invalid units: ${JSON.stringify({ units: w, value: G })}`);
                return G;
            }
            function B(w) { return { units: "Angle", value: w || 0 }; }
            function J(w) { return { units: "Percent", value: Math.round((w || 0) * 100) }; }
            function ce(w) { return { units: "Percent", value: (w || 0) * 100 }; }
            function F(w, G) {
                if (w == null)
                    return { units: "Pixels", value: 0 };
                if (typeof w != "object")
                    throw new Error(`Invalid value: ${JSON.stringify(w)} (key: ${G}) (should have value and units)`);
                const { units: H, value: q } = w;
                if (typeof q != "number")
                    throw new Error(`Invalid value in ${JSON.stringify(w)} (key: ${G})`);
                if (H !== "Pixels" && H !== "Millimeters" && H !== "Points" && H !== "None" && H !== "Picas" && H !== "Inches" && H !== "Centimeters" && H !== "Density")
                    throw new Error(`Invalid units in ${JSON.stringify(w)} (key: ${G})`);
                return { units: H, value: q };
            }
            function Q({ numerator: w, denominator: G }) { return { numerator: w, denominator: G }; }
            e.textGridding = (0, s.createEnum)("textGridding", "none", { none: "None", round: "Rnd " }), e.Ornt = (0, s.createEnum)("Ornt", "horizontal", { horizontal: "Hrzn", vertical: "Vrtc" }), e.Annt = (0, s.createEnum)("Annt", "sharp", { none: "Anno", sharp: "antiAliasSharp", crisp: "AnCr", strong: "AnSt", smooth: "AnSm", platform: "antiAliasPlatformGray", platformLCD: "antiAliasPlatformLCD" }), e.warpStyle = (0, s.createEnum)("warpStyle", "none", { none: "warpNone", arc: "warpArc", arcLower: "warpArcLower", arcUpper: "warpArcUpper", arch: "warpArch", bulge: "warpBulge", shellLower: "warpShellLower", shellUpper: "warpShellUpper", flag: "warpFlag", wave: "warpWave", fish: "warpFish", rise: "warpRise", fisheye: "warpFisheye", inflate: "warpInflate", squeeze: "warpSqueeze", twist: "warpTwist", cylinder: "warpCylinder", custom: "warpCustom" }), e.BlnM = (0, s.createEnum)("BlnM", "normal", { normal: "Nrml", dissolve: "Dslv", darken: "Drkn", multiply: "Mltp", "color burn": "CBrn", "linear burn": "linearBurn", "darker color": "darkerColor", lighten: "Lghn", screen: "Scrn", "color dodge": "CDdg", "linear dodge": "linearDodge", "lighter color": "lighterColor", overlay: "Ovrl", "soft light": "SftL", "hard light": "HrdL", "vivid light": "vividLight", "linear light": "linearLight", "pin light": "pinLight", "hard mix": "hardMix", difference: "Dfrn", exclusion: "Xclu", subtract: "blendSubtraction", divide: "blendDivide", hue: "H   ", saturation: "Strt", color: "Clr ", luminosity: "Lmns", "linear height": "linearHeight", height: "Hght", subtraction: "Sbtr", "pass through": "????" }), e.BESl = (0, s.createEnum)("BESl", "inner bevel", { "inner bevel": "InrB", "outer bevel": "OtrB", emboss: "Embs", "pillow emboss": "PlEb", "stroke emboss": "strokeEmboss" }), e.bvlT = (0, s.createEnum)("bvlT", "smooth", { smooth: "SfBL", "chisel hard": "PrBL", "chisel soft": "Slmt" }), e.BESs = (0, s.createEnum)("BESs", "up", { up: "In  ", down: "Out " }), e.BETE = (0, s.createEnum)("BETE", "softer", { softer: "SfBL", precise: "PrBL" }), e.IGSr = (0, s.createEnum)("IGSr", "edge", { edge: "SrcE", center: "SrcC" }), e.GrdT = (0, s.createEnum)("GrdT", "linear", { linear: "Lnr ", radial: "Rdl ", angle: "Angl", reflected: "Rflc", diamond: "Dmnd" }), e.animInterpStyleEnum = (0, s.createEnum)("animInterpStyle", "linear", { linear: "Lnr ", hold: "hold" }), e.stdTrackID = (0, s.createEnum)("stdTrackID", "opacity", { opacity: "opacityTrack", style: "styleTrack", sheetTransform: "sheetTransformTrack", sheetPosition: "sheetPositionTrack", globalLighting: "globalLightingTrack" }), e.gradientInterpolationMethodType = (0, s.createEnum)("gradientInterpolationMethodType", "perceptual", { perceptual: "Perc", linear: "Lnr ", classic: "Gcls", smooth: "Smoo" }), e.ClrS = (0, s.createEnum)("ClrS", "rgb", { rgb: "RGBC", hsb: "HSBl", lab: "LbCl", hsl: "HSLC" }), e.FStl = (0, s.createEnum)("FStl", "outside", { outside: "OutF", center: "CtrF", inside: "InsF" }), e.FrFl = (0, s.createEnum)("FrFl", "color", { color: "SClr", gradient: "GrFl", pattern: "Ptrn" }), e.ESliceType = (0, s.createEnum)("ESliceType", "image", { image: "Img ", noImage: "noImage" }), e.ESliceHorzAlign = (0, s.createEnum)("ESliceHorzAlign", "default", { default: "default" }), e.ESliceVertAlign = (0, s.createEnum)("ESliceVertAlign", "default", { default: "default" }), e.ESliceOrigin = (0, s.createEnum)("ESliceOrigin", "userGenerated", { userGenerated: "userGenerated", autoGenerated: "autoGenerated", layer: "layer" }), e.ESliceBGColorType = (0, s.createEnum)("ESliceBGColorType", "none", { none: "None", matte: "matte", color: "Clr " }), e.strokeStyleLineCapType = (0, s.createEnum)("strokeStyleLineCapType", "butt", { butt: "strokeStyleButtCap", round: "strokeStyleRoundCap", square: "strokeStyleSquareCap" }), e.strokeStyleLineJoinType = (0, s.createEnum)("strokeStyleLineJoinType", "miter", { miter: "strokeStyleMiterJoin", round: "strokeStyleRoundJoin", bevel: "strokeStyleBevelJoin" }), e.strokeStyleLineAlignment = (0, s.createEnum)("strokeStyleLineAlignment", "inside", { inside: "strokeStyleAlignInside", center: "strokeStyleAlignCenter", outside: "strokeStyleAlignOutside" }), e.BlrM = (0, s.createEnum)("BlrM", "spin", { spin: "Spn ", zoom: "Zm  " }), e.BlrQ = (0, s.createEnum)("BlrQ", "good", { draft: "Drft", good: "Gd  ", best: "Bst " }), e.SmBM = (0, s.createEnum)("SmBM", "normal", { normal: "SBMN", "edge only": "SBME", "overlay edge": "SBMO" }), e.SmBQ = (0, s.createEnum)("SmBQ", "medium", { low: "SBQL", medium: "SBQM", high: "SBQH" }), e.DspM = (0, s.createEnum)("DspM", "stretch to fit", { "stretch to fit": "StrF", tile: "Tile" }), e.UndA = (0, s.createEnum)("UndA", "repeat edge pixels", { "wrap around": "WrpA", "repeat edge pixels": "RptE" }), e.Cnvr = (0, s.createEnum)("Cnvr", "rectangular to polar", { "rectangular to polar": "RctP", "polar to rectangular": "PlrR" }), e.RplS = (0, s.createEnum)("RplS", "medium", { small: "Sml ", medium: "Mdm ", large: "Lrg " }), e.SphM = (0, s.createEnum)("SphM", "normal", { normal: "Nrml", "horizontal only": "HrzO", "vertical only": "VrtO" }), e.Wvtp = (0, s.createEnum)("Wvtp", "sine", { sine: "WvSn", triangle: "WvTr", square: "WvSq" }), e.ZZTy = (0, s.createEnum)("ZZTy", "pond ripples", { "around center": "ArnC", "out from center": "OtFr", "pond ripples": "PndR" }), e.Dstr = (0, s.createEnum)("Dstr", "uniform", { uniform: "Unfr", gaussian: "Gsn " }), e.Chnl = (0, s.createEnum)("Chnl", "composite", { red: "Rd  ", green: "Grn ", blue: "Bl  ", composite: "Cmps" }), e.MztT = (0, s.createEnum)("MztT", "fine dots", { "fine dots": "FnDt", "medium dots": "MdmD", "grainy dots": "GrnD", "coarse dots": "CrsD", "short lines": "ShrL", "medium lines": "MdmL", "long lines": "LngL", "short strokes": "ShSt", "medium strokes": "MdmS", "long strokes": "LngS" }), e.Lns = (0, s.createEnum)("Lns ", "50-300mm zoom", { "50-300mm zoom": "Zm  ", "32mm prime": "Nkn ", "105mm prime": "Nkn1", "movie prime": "PnVs" }), e.blurType = (0, s.createEnum)("blurType", "gaussian blur", { "gaussian blur": "GsnB", "lens blur": "lensBlur", "motion blur": "MtnB" }), e.DfsM = (0, s.createEnum)("DfsM", "normal", { normal: "Nrml", "darken only": "DrkO", "lighten only": "LghO", anisotropic: "anisotropic" }), e.ExtT = (0, s.createEnum)("ExtT", "blocks", { blocks: "Blks", pyramids: "Pyrm" }), e.ExtR = (0, s.createEnum)("ExtR", "random", { random: "Rndm", "level-based": "LvlB" }), e.FlCl = (0, s.createEnum)("FlCl", "background color", { "background color": "FlBc", "foreground color": "FlFr", "inverse image": "FlIn", "unaltered image": "FlSm" }), e.CntE = (0, s.createEnum)("CntE", "upper", { lower: "Lwr ", upper: "Upr " }), e.WndM = (0, s.createEnum)("WndM", "wind", { wind: "Wnd ", blast: "Blst", stagger: "Stgr" }), e.Drct = (0, s.createEnum)("Drct", "right", { left: "Left", right: "Rght" }), e.IntE = (0, s.createEnum)("IntE", "odd lines", { "odd lines": "ElmO", "even lines": "ElmE" }), e.IntC = (0, s.createEnum)("IntC", "interpolation", { duplication: "CrtD", interpolation: "CrtI" }), e.FlMd = (0, s.createEnum)("FlMd", "wrap around", { "set to transparent": "Bckg", "repeat edge pixels": "Rpt ", "wrap around": "Wrp " }), e.prjM = (0, s.createEnum)("prjM", "fisheye", { fisheye: "fisP", perspective: "perP", auto: "auto", "full spherical": "fusP" }), e.presetKindType = (0, s.createEnum)("presetKindType", "custom", { custom: "presetKindCustom", default: "presetKindDefault" });
        })(fn)), fn;
    }
    var sr;
    function or() {
        return sr || (sr = 1, (function (e) {
            Object.defineProperty(e, "__esModule", { value: !0 }), e.resourceHandlersMap = e.resourceHandlers = void 0;
            const i = ii(), s = qt(), o = pn(), n = Wt(), r = Ns(), a = si();
            e.resourceHandlers = [], e.resourceHandlersMap = {};
            function l(p, _, C, V) { const Z = { key: p, has: _, read: C, write: V }; e.resourceHandlers.push(Z), e.resourceHandlersMap[Z.key] = Z; }
            const h = [void 0, "PPI", "PPCM"], c = [void 0, "Inches", "Centimeters", "Points", "Picas", "Columns"], u = "0123456789abcdef";
            function f(p) { return p <= 57 ? p - 48 : p >= 97 ? p - 87 : p - 55; }
            function d(p, _) { return f(p.charCodeAt(_)) << 4 | f(p.charCodeAt(_ + 1)); }
            function m(p, _) { const C = (0, s.readBytes)(p, _); return (0, r.decodeString)(C); }
            function k(p, _) { const C = (0, r.encodeString)(_); (0, o.writeBytes)(p, C); }
            function S(p) {
                const _ = (0, s.readUint8)(p), C = (0, s.readBytes)(p, _);
                let V = !1;
                for (let Z = 0; Z < C.byteLength; Z++)
                    if (C[Z] & 128) {
                        V = !0;
                        break;
                    }
                if (V)
                    try {
                        return new TextDecoder("gbk").decode(C);
                    }
                    catch { }
                return (0, r.decodeString)(C);
            }
            function x(p, _) {
                let C = "";
                for (let Z = 0, Y = _.codePointAt(Z++); Y !== void 0; Y = _.codePointAt(Z++))
                    C += Y > 127 ? "?" : String.fromCodePoint(Y);
                const V = (0, r.encodeString)(C);
                (0, o.writeUint8)(p, V.byteLength), (0, o.writeBytes)(p, V);
            }
            n.MOCK_HANDLERS && l(1028, p => p._ir1028 !== void 0, (p, _, C) => { _._ir1028 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1028); }), l(1061, p => p.captionDigest !== void 0, (p, _) => {
                let C = "";
                for (let V = 0; V < 16; V++) {
                    const Z = (0, s.readUint8)(p);
                    C += u[Z >> 4], C += u[Z & 15];
                }
                _.captionDigest = C;
            }, (p, _) => {
                for (let C = 0; C < 16; C++)
                    (0, o.writeUint8)(p, d(_.captionDigest, C * 2));
            }), l(1060, p => p.xmpMetadata !== void 0, (p, _, C) => { _.xmpMetadata = m(p, C()); }, (p, _) => { k(p, _.xmpMetadata); });
            const N = (0, n.createEnum)("Inte", "perceptual", { perceptual: "Img ", saturation: "Grp ", "relative colorimetric": "Clrm", "absolute colorimetric": "AClr" });
            n.MOCK_HANDLERS && l(1085, p => p._ir1085 !== void 0, (p, _, C) => { _._ir1085 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1085); }), l(1082, p => p.printInformation !== void 0, (p, _) => { var C, V; const Z = (0, a.readVersionAndDescriptor)(p); _.printInformation = { printerName: Z.printerName || "", renderingIntent: N.decode((C = Z.Inte) !== null && C !== void 0 ? C : "Inte.Img ") }; const Y = _.printInformation; Z.PstS !== void 0 && (Y.printerManagesColors = Z.PstS), Z["Nm  "] !== void 0 && (Y.printerProfile = Z["Nm  "]), Z.MpBl !== void 0 && (Y.blackPointCompensation = Z.MpBl), Z.printSixteenBit !== void 0 && (Y.printSixteenBit = Z.printSixteenBit), Z.hardProof !== void 0 && (Y.hardProof = Z.hardProof), Z.printProofSetup && ("Bltn" in Z.printProofSetup ? Y.proofSetup = { builtin: Z.printProofSetup.Bltn.split(".")[1] } : Y.proofSetup = { profile: Z.printProofSetup.profile, renderingIntent: N.decode((V = Z.printProofSetup.Inte) !== null && V !== void 0 ? V : "Inte.Img "), blackPointCompensation: !!Z.printProofSetup.MpBl, paperWhite: !!Z.printProofSetup.paperWhite }); }, (p, _) => { var C, V; const Z = _.printInformation, Y = {}; Z.printerManagesColors ? Y.PstS = !0 : (Z.hardProof !== void 0 && (Y.hardProof = !!Z.hardProof), Y.ClrS = "ClrS.RGBC", Y["Nm  "] = (C = Z.printerProfile) !== null && C !== void 0 ? C : "CIE RGB"), Y.Inte = N.encode(Z.renderingIntent), Z.printerManagesColors || (Y.MpBl = !!Z.blackPointCompensation), Y.printSixteenBit = !!Z.printSixteenBit, Y.printerName = Z.printerName || "", Z.proofSetup && "profile" in Z.proofSetup ? Y.printProofSetup = { profile: Z.proofSetup.profile || "", Inte: N.encode(Z.proofSetup.renderingIntent), MpBl: !!Z.proofSetup.blackPointCompensation, paperWhite: !!Z.proofSetup.paperWhite } : Y.printProofSetup = { Bltn: !((V = Z.proofSetup) === null || V === void 0) && V.builtin ? `builtinProof.${Z.proofSetup.builtin}` : "builtinProof.proofCMYK" }, (0, a.writeVersionAndDescriptor)(p, "", "printOutput", Y); }), n.MOCK_HANDLERS && l(1083, p => p._ir1083 !== void 0, (p, _, C) => { _._ir1083 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1083); }), l(1005, p => p.resolutionInfo !== void 0, (p, _) => { const C = (0, s.readFixedPoint32)(p), V = (0, s.readUint16)(p), Z = (0, s.readUint16)(p), Y = (0, s.readFixedPoint32)(p), oe = (0, s.readUint16)(p), re = (0, s.readUint16)(p); _.resolutionInfo = { horizontalResolution: C, horizontalResolutionUnit: h[V] || "PPI", widthUnit: c[Z] || "Inches", verticalResolution: Y, verticalResolutionUnit: h[oe] || "PPI", heightUnit: c[re] || "Inches" }; }, (p, _) => { const C = _.resolutionInfo; (0, o.writeFixedPoint32)(p, C.horizontalResolution || 0), (0, o.writeUint16)(p, Math.max(1, h.indexOf(C.horizontalResolutionUnit))), (0, o.writeUint16)(p, Math.max(1, c.indexOf(C.widthUnit))), (0, o.writeFixedPoint32)(p, C.verticalResolution || 0), (0, o.writeUint16)(p, Math.max(1, h.indexOf(C.verticalResolutionUnit))), (0, o.writeUint16)(p, Math.max(1, c.indexOf(C.heightUnit))); });
            const z = ["centered", "size to fit", "user defined"];
            l(1062, p => p.printScale !== void 0, (p, _) => { _.printScale = { style: z[(0, s.readInt16)(p)], x: (0, s.readFloat32)(p), y: (0, s.readFloat32)(p), scale: (0, s.readFloat32)(p) }; }, (p, _) => { const { style: C, x: V, y: Z, scale: Y } = _.printScale; (0, o.writeInt16)(p, Math.max(0, z.indexOf(C))), (0, o.writeFloat32)(p, V || 0), (0, o.writeFloat32)(p, Z || 0), (0, o.writeFloat32)(p, Y || 0); }), l(1006, p => p.alphaChannelNames !== void 0, (p, _, C) => {
                if (_.alphaChannelNames)
                    (0, s.skipBytes)(p, C());
                else
                    for (_.alphaChannelNames = []; C() > 0;) {
                        const V = S(p);
                        _.alphaChannelNames.push(V);
                    }
            }, (p, _) => {
                for (const C of _.alphaChannelNames)
                    x(p, C);
            }), l(1045, p => p.alphaChannelNames !== void 0, (p, _, C) => {
                for (_.alphaChannelNames = []; C() > 0;)
                    _.alphaChannelNames.push((0, s.readUnicodeString)(p));
            }, (p, _) => {
                for (const C of _.alphaChannelNames)
                    (0, o.writeUnicodeStringWithPadding)(p, C);
            }), n.MOCK_HANDLERS && l(1077, p => p._ir1077 !== void 0, (p, _, C) => { _._ir1077 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1077); }), l(1053, p => p.alphaIdentifiers !== void 0, (p, _, C) => {
                for (_.alphaIdentifiers = []; C() >= 4;)
                    _.alphaIdentifiers.push((0, s.readUint32)(p));
            }, (p, _) => {
                for (const C of _.alphaIdentifiers)
                    (0, o.writeUint32)(p, C);
            }), l(1010, p => p.backgroundColor !== void 0, (p, _) => _.backgroundColor = (0, s.readColor)(p), (p, _) => (0, o.writeColor)(p, _.backgroundColor)), l(1037, p => p.globalAngle !== void 0, (p, _) => _.globalAngle = (0, s.readInt32)(p), (p, _) => (0, o.writeInt32)(p, _.globalAngle)), l(1049, p => p.globalAltitude !== void 0, (p, _) => _.globalAltitude = (0, s.readUint32)(p), (p, _) => (0, o.writeUint32)(p, _.globalAltitude)), l(1011, p => p.printFlags !== void 0, (p, _) => { _.printFlags = { labels: !!(0, s.readUint8)(p), cropMarks: !!(0, s.readUint8)(p), colorBars: !!(0, s.readUint8)(p), registrationMarks: !!(0, s.readUint8)(p), negative: !!(0, s.readUint8)(p), flip: !!(0, s.readUint8)(p), interpolate: !!(0, s.readUint8)(p), caption: !!(0, s.readUint8)(p), printFlags: !!(0, s.readUint8)(p) }; }, (p, _) => { const C = _.printFlags; (0, o.writeUint8)(p, C.labels ? 1 : 0), (0, o.writeUint8)(p, C.cropMarks ? 1 : 0), (0, o.writeUint8)(p, C.colorBars ? 1 : 0), (0, o.writeUint8)(p, C.registrationMarks ? 1 : 0), (0, o.writeUint8)(p, C.negative ? 1 : 0), (0, o.writeUint8)(p, C.flip ? 1 : 0), (0, o.writeUint8)(p, C.interpolate ? 1 : 0), (0, o.writeUint8)(p, C.caption ? 1 : 0), (0, o.writeUint8)(p, C.printFlags ? 1 : 0); }), l(1034, p => p.copyrighted !== void 0, (p, _) => { _.copyrighted = !!(0, s.readUint8)(p); }, (p, _) => { (0, o.writeUint8)(p, _.copyrighted ? 1 : 0); }), l(1035, p => p.url !== void 0, (p, _, C) => { _.url = (0, s.readAsciiString)(p, C()); }, (p, _) => { (0, o.writeAsciiString)(p, _.url); }), n.MOCK_HANDLERS && l(1e4, p => p._ir10000 !== void 0, (p, _, C) => { _._ir10000 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir10000); }), n.MOCK_HANDLERS && l(1013, p => p._ir1013 !== void 0, (p, _, C) => { _._ir1013 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1013); }), n.MOCK_HANDLERS && l(1016, p => p._ir1016 !== void 0, (p, _, C) => { _._ir1016 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1016); }), l(1080, p => p.countInformation !== void 0, (p, _) => { const C = (0, a.readVersionAndDescriptor)(p); _.countInformation = C.countGroupList.map(V => ({ color: { r: V["Rd  "], g: V["Grn "], b: V["Bl  "] }, name: V["Nm  "], size: V["Rds "], fontSize: V.fontSize, visible: V.Vsbl, points: V.countObjectList.map(Z => ({ x: Z["X   "], y: Z["Y   "] })) })); }, (p, _) => { const C = { Vrsn: 1, countGroupList: _.countInformation.map(V => ({ "Rd  ": V.color.r, "Grn ": V.color.g, "Bl  ": V.color.b, "Nm  ": V.name, "Rds ": V.size, fontSize: V.fontSize, Vsbl: V.visible, countObjectList: V.points.map(Z => ({ "X   ": Z.x, "Y   ": Z.y })) })) }; (0, a.writeVersionAndDescriptor)(p, "", "Cnt ", C); }), l(1024, p => p.layerState !== void 0, (p, _) => _.layerState = (0, s.readUint16)(p), (p, _) => (0, o.writeUint16)(p, _.layerState)), l(1026, p => p.layersGroup !== void 0, (p, _, C) => {
                for (_.layersGroup = []; C() > 0;)
                    _.layersGroup.push((0, s.readUint16)(p));
            }, (p, _) => {
                for (const C of _.layersGroup)
                    (0, o.writeUint16)(p, C);
            }), l(1072, p => p.layerGroupsEnabledId !== void 0, (p, _, C) => {
                for (_.layerGroupsEnabledId = []; C() > 0;)
                    _.layerGroupsEnabledId.push((0, s.readUint8)(p));
            }, (p, _) => {
                for (const C of _.layerGroupsEnabledId)
                    (0, o.writeUint8)(p, C);
            }), l(1069, p => p.layerSelectionIds !== void 0, (p, _) => {
                let C = (0, s.readUint16)(p);
                for (_.layerSelectionIds = []; C--;)
                    _.layerSelectionIds.push((0, s.readUint32)(p));
            }, (p, _) => {
                (0, o.writeUint16)(p, _.layerSelectionIds.length);
                for (const C of _.layerSelectionIds)
                    (0, o.writeUint32)(p, C);
            }), l(1032, p => p.gridAndGuidesInformation !== void 0, (p, _) => {
                const C = (0, s.readUint32)(p), V = (0, s.readUint32)(p), Z = (0, s.readUint32)(p), Y = (0, s.readUint32)(p);
                if (C !== 1)
                    throw new Error(`Invalid 1032 resource version: ${C}`);
                _.gridAndGuidesInformation = { grid: { horizontal: V, vertical: Z }, guides: [] };
                for (let oe = 0; oe < Y; oe++)
                    _.gridAndGuidesInformation.guides.push({ location: (0, s.readUint32)(p) / 32, direction: (0, s.readUint8)(p) ? "horizontal" : "vertical" });
            }, (p, _) => {
                const C = _.gridAndGuidesInformation, V = C.grid || { horizontal: 576, vertical: 576 }, Z = C.guides || [];
                (0, o.writeUint32)(p, 1), (0, o.writeUint32)(p, V.horizontal), (0, o.writeUint32)(p, V.vertical), (0, o.writeUint32)(p, Z.length);
                for (const Y of Z)
                    (0, o.writeUint32)(p, Y.location * 32), (0, o.writeUint8)(p, Y.direction === "horizontal" ? 1 : 0);
            }), l(1065, p => p.layerComps !== void 0, (p, _) => {
                const C = (0, a.readVersionAndDescriptor)(p, !0);
                _.layerComps = { list: [] };
                for (const V of C.list)
                    _.layerComps.list.push({ id: V.compID, name: V["Nm  "], capturedInfo: V.capturedInfo }), "comment" in V && (_.layerComps.list[_.layerComps.list.length - 1].comment = V.comment);
                "lastAppliedComp" in C && (_.layerComps.lastApplied = C.lastAppliedComp);
            }, (p, _) => {
                const C = _.layerComps, V = { list: [] };
                for (const Z of C.list) {
                    const Y = {};
                    Y._classID = "Comp", Y["Nm  "] = Z.name, "comment" in Z && (Y.comment = Z.comment), Y.compID = Z.id, Y.capturedInfo = Z.capturedInfo, V.list.push(Y);
                }
                "lastApplied" in C && (V.lastAppliedComp = C.lastApplied), (0, a.writeVersionAndDescriptor)(p, "", "CompList", V);
            }), n.MOCK_HANDLERS && l(1092, p => p._ir1092 !== void 0, (p, _, C) => { _._ir1092 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1092); });
            const M = ["normal", void 0, void 0, void 0, void 0, void 0, void 0, "multiply", "screen", void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, void 0, "difference"];
            l(1078, p => p.onionSkins !== void 0, (p, _) => { const C = (0, a.readVersionAndDescriptor)(p); _.onionSkins = { enabled: C.enab, framesBefore: C.numBefore, framesAfter: C.numAfter, frameSpacing: C.Spcn, minOpacity: C.minOpacity / 100, maxOpacity: C.maxOpacity / 100, blendMode: M[C.BlnM] || "normal" }; }, (p, _) => { const C = _.onionSkins, V = { Vrsn: 1, enab: C.enabled, numBefore: C.framesBefore, numAfter: C.framesAfter, Spcn: C.frameSpacing, minOpacity: C.minOpacity * 100 | 0, maxOpacity: C.maxOpacity * 100 | 0, BlnM: Math.max(0, M.indexOf(C.blendMode)) }; (0, a.writeVersionAndDescriptor)(p, "", "null", V); }), l(1075, p => p.timelineInformation !== void 0, (p, _) => { var C, V; const Z = (0, a.readVersionAndDescriptor)(p); _.timelineInformation = { enabled: Z.enab, frameStep: (0, a.frac)(Z.frameStep), frameRate: Z.frameRate, time: (0, a.frac)(Z.time), duration: (0, a.frac)(Z.duration), workInTime: (0, a.frac)(Z.workInTime), workOutTime: (0, a.frac)(Z.workOutTime), repeats: Z.LCnt, hasMotion: Z.hasMotion, globalTracks: (0, a.parseTrackList)(Z.globalTrackList, !!p.logMissingFeatures) }, !((V = (C = Z.audioClipGroupList) === null || C === void 0 ? void 0 : C.audioClipGroupList) === null || V === void 0) && V.length && (_.timelineInformation.audioClipGroups = Z.audioClipGroupList.audioClipGroupList.map(Y => ({ id: Y.groupID, muted: Y.muted, audioClips: Y.audioClipList.map(({ clipID: oe, timeScope: re, muted: ne, audioLevel: me, frameReader: ae }) => ({ id: oe, start: (0, a.frac)(re.Strt), duration: (0, a.frac)(re.duration), inTime: (0, a.frac)(re.inTime), outTime: (0, a.frac)(re.outTime), muted: ne, audioLevel: me, frameReader: { type: ae.frameReaderType, mediaDescriptor: ae.mediaDescriptor, link: { name: ae["Lnk "]["Nm  "], fullPath: ae["Lnk "].fullPath, relativePath: ae["Lnk "].relPath } } })) }))); }, (p, _) => { var C; const V = _.timelineInformation, Z = { Vrsn: 1, enab: V.enabled, frameStep: V.frameStep, frameRate: V.frameRate, time: V.time, duration: V.duration, workInTime: V.workInTime, workOutTime: V.workOutTime, LCnt: V.repeats, globalTrackList: (0, a.serializeTrackList)(V.globalTracks), audioClipGroupList: { audioClipGroupList: (C = V.audioClipGroups) === null || C === void 0 ? void 0 : C.map(Y => ({ groupID: Y.id, muted: Y.muted, audioClipList: Y.audioClips.map(oe => ({ clipID: oe.id, timeScope: { Vrsn: 1, Strt: oe.start, duration: oe.duration, inTime: oe.inTime, outTime: oe.outTime }, frameReader: { frameReaderType: oe.frameReader.type, descVersion: 1, "Lnk ": { descVersion: 1, "Nm  ": oe.frameReader.link.name, fullPath: oe.frameReader.link.fullPath, relPath: oe.frameReader.link.relativePath }, mediaDescriptor: oe.frameReader.mediaDescriptor }, muted: oe.muted, audioLevel: oe.audioLevel })) })) }, hasMotion: V.hasMotion }; (0, a.writeVersionAndDescriptor)(p, "", "null", Z, "anim"); }), l(1076, p => p.sheetDisclosure !== void 0, (p, _) => { const C = (0, a.readVersionAndDescriptor)(p); _.sheetDisclosure = {}, C.sheetTimelineOptions && (_.sheetDisclosure.sheetTimelineOptions = C.sheetTimelineOptions.map(V => ({ sheetID: V.sheetID, sheetDisclosed: V.sheetDisclosed, lightsDisclosed: V.lightsDisclosed, meshesDisclosed: V.meshesDisclosed, materialsDisclosed: V.materialsDisclosed }))); }, (p, _) => { const C = _.sheetDisclosure, V = { Vrsn: 1 }; C.sheetTimelineOptions && (V.sheetTimelineOptions = C.sheetTimelineOptions.map(Z => ({ Vrsn: 2, sheetID: Z.sheetID, sheetDisclosed: Z.sheetDisclosed, lightsDisclosed: Z.lightsDisclosed, meshesDisclosed: Z.meshesDisclosed, materialsDisclosed: Z.materialsDisclosed }))), (0, a.writeVersionAndDescriptor)(p, "", "null", V); }), l(1054, p => p.urlsList !== void 0, (p, _) => {
                const C = (0, s.readUint32)(p);
                _.urlsList = [];
                for (let V = 0; V < C; V++) {
                    if ((0, s.readSignature)(p) !== "slic" && p.throwForMissingFeatures)
                        throw new Error("Unknown long");
                    const Y = (0, s.readUint32)(p), oe = (0, s.readUnicodeString)(p);
                    _.urlsList.push({ id: Y, url: oe, ref: "slice" });
                }
            }, (p, _) => {
                const C = _.urlsList;
                (0, o.writeUint32)(p, C.length);
                for (let V = 0; V < C.length; V++)
                    (0, o.writeSignature)(p, "slic"), (0, o.writeUint32)(p, C[V].id), (0, o.writeUnicodeString)(p, C[V].url);
            });
            function A(p) { return { "Top ": p.top, Left: p.left, Btom: p.bottom, Rght: p.right }; }
            function E(p) { return { top: p["Top "], left: p.Left, bottom: p.Btom, right: p.Rght }; }
            function D(p, _) { return p[Math.max(0, Math.min(p.length - 1, _))]; }
            const I = ["autoGenerated", "layer", "userGenerated"], T = ["noImage", "image"], W = ["default"];
            l(1050, p => p.slices ? p.slices.length : 0, (p, _) => {
                const C = (0, s.readUint32)(p);
                if (C === 6) {
                    _.slices || (_.slices = []);
                    const V = (0, s.readInt32)(p), Z = (0, s.readInt32)(p), Y = (0, s.readInt32)(p), oe = (0, s.readInt32)(p), re = (0, s.readUnicodeString)(p), ne = (0, s.readUint32)(p);
                    _.slices.push({ bounds: { top: V, left: Z, bottom: Y, right: oe }, groupName: re, slices: [] });
                    const me = _.slices[_.slices.length - 1].slices;
                    for (let ve = 0; ve < ne; ve++) {
                        const we = (0, s.readUint32)(p), Fe = (0, s.readUint32)(p), be = D(I, (0, s.readUint32)(p)), xe = be == "layer" ? (0, s.readUint32)(p) : 0, Ae = (0, s.readUnicodeString)(p), De = D(T, (0, s.readUint32)(p)), Le = (0, s.readInt32)(p), se = (0, s.readInt32)(p), ge = (0, s.readInt32)(p), Oe = (0, s.readInt32)(p), Ee = (0, s.readUnicodeString)(p), Me = (0, s.readUnicodeString)(p), Pe = (0, s.readUnicodeString)(p), U = (0, s.readUnicodeString)(p), $ = !!(0, s.readUint8)(p), K = (0, s.readUnicodeString)(p), ue = D(W, (0, s.readUint32)(p)), pe = D(W, (0, s.readUint32)(p)), de = (0, s.readUint8)(p), t = (0, s.readUint8)(p), y = (0, s.readUint8)(p), b = (0, s.readUint8)(p), O = de + t + y + b === 0 ? "none" : de === 0 ? "matte" : "color";
                        me.push({ id: we, groupId: Fe, origin: be, associatedLayerId: xe, name: Ae, target: Me, message: Pe, altTag: U, cellTextIsHTML: $, cellText: K, horizontalAlignment: ue, verticalAlignment: pe, type: De, url: Ee, bounds: { top: se, left: Le, bottom: Oe, right: ge }, backgroundColorType: O, backgroundColor: { r: t, g: y, b, a: de } });
                    }
                    (0, a.readVersionAndDescriptor)(p).slices.forEach(ve => { const we = me.find(Fe => ve.sliceID == Fe.id); we && (we.topOutset = ve.topOutset, we.leftOutset = ve.leftOutset, we.bottomOutset = ve.bottomOutset, we.rightOutset = ve.rightOutset); });
                }
                else if (C === 7 || C === 8) {
                    const V = (0, a.readVersionAndDescriptor)(p);
                    _.slices || (_.slices = []), _.slices.push({ groupName: V.baseName, bounds: E(V.bounds), slices: V.slices.map(Z => Object.assign(Object.assign({}, Z["Nm  "] ? { name: Z["Nm  "] } : {}), { id: Z.sliceID, groupId: Z.groupID, associatedLayerId: 0, origin: a.ESliceOrigin.decode(Z.origin), type: a.ESliceType.decode(Z.Type), bounds: E(Z.bounds), url: Z.url, target: Z.null, message: Z.Msge, altTag: Z.altTag, cellTextIsHTML: Z.cellTextIsHTML, cellText: Z.cellText, horizontalAlignment: a.ESliceHorzAlign.decode(Z.horzAlign), verticalAlignment: a.ESliceVertAlign.decode(Z.vertAlign), backgroundColorType: a.ESliceBGColorType.decode(Z.bgColorType), backgroundColor: Z.bgColor ? { r: Z.bgColor["Rd  "], g: Z.bgColor["Grn "], b: Z.bgColor["Bl  "], a: Z.bgColor.alpha } : { r: 0, g: 0, b: 0, a: 0 }, topOutset: Z.topOutset || 0, leftOutset: Z.leftOutset || 0, bottomOutset: Z.bottomOutset || 0, rightOutset: Z.rightOutset || 0 })) });
                }
                else
                    throw new Error(`Invalid slices version (${C})`);
            }, (p, _, C) => {
                const { bounds: V, groupName: Z, slices: Y } = _.slices[C];
                (0, o.writeUint32)(p, 6), (0, o.writeInt32)(p, V.top), (0, o.writeInt32)(p, V.left), (0, o.writeInt32)(p, V.bottom), (0, o.writeInt32)(p, V.right), (0, o.writeUnicodeString)(p, Z), (0, o.writeUint32)(p, Y.length);
                for (let re = 0; re < Y.length; re++) {
                    const ne = Y[re];
                    let { a: me, r: ae, g: ve, b: we } = ne.backgroundColor;
                    ne.backgroundColorType === "none" ? me = ae = ve = we = 0 : ne.backgroundColorType === "matte" && (me = 0, ae = ve = we = 255), (0, o.writeUint32)(p, ne.id), (0, o.writeUint32)(p, ne.groupId), (0, o.writeUint32)(p, I.indexOf(ne.origin)), ne.origin === "layer" && (0, o.writeUint32)(p, ne.associatedLayerId), (0, o.writeUnicodeString)(p, ne.name || ""), (0, o.writeUint32)(p, T.indexOf(ne.type)), (0, o.writeInt32)(p, ne.bounds.left), (0, o.writeInt32)(p, ne.bounds.top), (0, o.writeInt32)(p, ne.bounds.right), (0, o.writeInt32)(p, ne.bounds.bottom), (0, o.writeUnicodeString)(p, ne.url), (0, o.writeUnicodeString)(p, ne.target), (0, o.writeUnicodeString)(p, ne.message), (0, o.writeUnicodeString)(p, ne.altTag), (0, o.writeUint8)(p, ne.cellTextIsHTML ? 1 : 0), (0, o.writeUnicodeString)(p, ne.cellText), (0, o.writeUint32)(p, W.indexOf(ne.horizontalAlignment)), (0, o.writeUint32)(p, W.indexOf(ne.verticalAlignment)), (0, o.writeUint8)(p, me), (0, o.writeUint8)(p, ae), (0, o.writeUint8)(p, ve), (0, o.writeUint8)(p, we);
                }
                const oe = { bounds: A(V), slices: [] };
                Y.forEach(re => {
                    const ne = Object.assign(Object.assign({ sliceID: re.id, groupID: re.groupId, origin: a.ESliceOrigin.encode(re.origin), Type: a.ESliceType.encode(re.type), bounds: A(re.bounds) }, re.name ? { "Nm  ": re.name } : {}), { url: re.url, null: re.target, Msge: re.message, altTag: re.altTag, cellTextIsHTML: re.cellTextIsHTML, cellText: re.cellText, horzAlign: a.ESliceHorzAlign.encode(re.horizontalAlignment), vertAlign: a.ESliceVertAlign.encode(re.verticalAlignment), bgColorType: a.ESliceBGColorType.encode(re.backgroundColorType) });
                    if (re.backgroundColorType === "color") {
                        const { r: me, g: ae, b: ve, a: we } = re.backgroundColor;
                        ne.bgColor = { "Rd  ": me, "Grn ": ae, "Bl  ": ve, alpha: we };
                    }
                    ne.topOutset = re.topOutset || 0, ne.leftOutset = re.leftOutset || 0, ne.bottomOutset = re.bottomOutset || 0, ne.rightOutset = re.rightOutset || 0, oe.slices.push(ne);
                }), (0, a.writeVersionAndDescriptor)(p, "", "null", oe, "slices");
            }), l(1064, p => p.pixelAspectRatio !== void 0, (p, _) => {
                if ((0, s.readUint32)(p) > 2)
                    throw new Error("Invalid pixelAspectRatio version");
                _.pixelAspectRatio = { aspect: (0, s.readFloat64)(p) };
            }, (p, _) => { (0, o.writeUint32)(p, 2), (0, o.writeFloat64)(p, _.pixelAspectRatio.aspect); }), l(1041, p => p.iccUntaggedProfile !== void 0, (p, _) => { _.iccUntaggedProfile = !!(0, s.readUint8)(p); }, (p, _) => { (0, o.writeUint8)(p, _.iccUntaggedProfile ? 1 : 0); }), n.MOCK_HANDLERS && l(1039, p => p._ir1039 !== void 0, (p, _, C) => { _._ir1039 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1039); }), l(1044, p => p.idsSeedNumber !== void 0, (p, _) => _.idsSeedNumber = (0, s.readUint32)(p), (p, _) => (0, o.writeUint32)(p, _.idsSeedNumber)), l(1036, p => p.thumbnail !== void 0 || p.thumbnailRaw !== void 0, (p, _, C) => {
                const V = (0, s.readUint32)(p), Z = (0, s.readUint32)(p), Y = (0, s.readUint32)(p);
                (0, s.readUint32)(p), (0, s.readUint32)(p), (0, s.readUint32)(p);
                const oe = (0, s.readUint16)(p), re = (0, s.readUint16)(p);
                if (V !== 1 || oe !== 24 || re !== 1) {
                    p.logMissingFeatures && p.log(`Invalid thumbnail data (format: ${V}, bitsPerPixel: ${oe}, planes: ${re})`), (0, s.skipBytes)(p, C());
                    return;
                }
                const ne = C(), me = (0, s.readBytes)(p, ne);
                p.useRawThumbnail ? _.thumbnailRaw = { width: Z, height: Y, data: me } : me.byteLength && (_.thumbnail = (0, n.createCanvasFromData)(me));
            }, (p, _) => {
                var C;
                let V = 0, Z = 0, Y = new Uint8Array(0);
                if (_.thumbnailRaw)
                    V = _.thumbnailRaw.width, Z = _.thumbnailRaw.height, Y = _.thumbnailRaw.data;
                else
                    try {
                        const ve = (C = _.thumbnail.toDataURL("image/jpeg", 1)) === null || C === void 0 ? void 0 : C.substring(23);
                        ve && (Y = (0, i.toByteArray)(ve), V = _.thumbnail.width, Z = _.thumbnail.height);
                    }
                    catch { }
                const oe = 24, re = Math.floor((V * oe + 31) / 32) * 4, ne = 1, me = re * Z * ne, ae = Y.length;
                (0, o.writeUint32)(p, 1), (0, o.writeUint32)(p, V), (0, o.writeUint32)(p, Z), (0, o.writeUint32)(p, re), (0, o.writeUint32)(p, me), (0, o.writeUint32)(p, ae), (0, o.writeUint16)(p, oe), (0, o.writeUint16)(p, ne), (0, o.writeBytes)(p, Y);
            }), l(1057, p => p.versionInfo !== void 0, (p, _, C) => {
                if ((0, s.readUint32)(p) !== 1)
                    throw new Error("Invalid versionInfo version");
                _.versionInfo = { hasRealMergedData: !!(0, s.readUint8)(p), writerName: (0, s.readUnicodeString)(p), readerName: (0, s.readUnicodeString)(p), fileVersion: (0, s.readUint32)(p) }, (0, s.skipBytes)(p, C());
            }, (p, _) => { const C = _.versionInfo; (0, o.writeUint32)(p, 1), (0, o.writeUint8)(p, C.hasRealMergedData ? 1 : 0), (0, o.writeUnicodeString)(p, C.writerName), (0, o.writeUnicodeString)(p, C.readerName), (0, o.writeUint32)(p, C.fileVersion); }), n.MOCK_HANDLERS && l(1058, p => p._ir1058 !== void 0, (p, _, C) => { _._ir1058 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1058); }), l(7e3, p => p.imageReadyVariables !== void 0, (p, _, C) => { _.imageReadyVariables = m(p, C()); }, (p, _) => { k(p, _.imageReadyVariables); }), l(7001, p => p.imageReadyDataSets !== void 0, (p, _, C) => { _.imageReadyDataSets = m(p, C()); }, (p, _) => { k(p, _.imageReadyDataSets); }), l(1088, p => p.pathSelectionState !== void 0, (p, _, C) => { const V = (0, a.readVersionAndDescriptor)(p); _.pathSelectionState = V.null; }, (p, _) => { const C = { null: _.pathSelectionState }; (0, a.writeVersionAndDescriptor)(p, "", "null", C); }), n.MOCK_HANDLERS && l(1025, p => p._ir1025 !== void 0, (p, _, C) => { _._ir1025 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir1025); });
            const P = (0, n.createEnum)("FrmD", "auto", { auto: "Auto", none: "None", dispose: "Disp" });
            l(4e3, p => p.animations !== void 0, (p, _, C) => {
                const V = (0, s.readSignature)(p);
                if (V === "mani")
                    (0, s.checkSignature)(p, "IRFR"), (0, s.readSection)(p, 1, Z => {
                        for (; Z() > 0;) {
                            (0, s.checkSignature)(p, "8BIM");
                            const Y = (0, s.readSignature)(p);
                            (0, s.readSection)(p, 1, oe => {
                                if (Y === "AnDs") {
                                    const re = (0, a.readVersionAndDescriptor)(p);
                                    _.animations = { frames: re.FrIn.map(ne => ({ id: ne.FrID, delay: (ne.FrDl || 0) / 100, dispose: ne.FrDs ? P.decode(ne.FrDs) : "auto" })), animations: re.FSts.map(ne => ({ id: ne.FsID, frames: ne.FsFr, repeats: ne.LCnt, activeFrame: ne.AFrm || 0 })) };
                                }
                                else if (Y === "Roll") {
                                    const re = (0, s.readBytes)(p, oe());
                                    p.logDevFeatures && p.log("#4000 Roll", re);
                                }
                                else
                                    p.logMissingFeatures && p.log("Unhandled subsection in #4000", Y);
                            });
                        }
                    });
                else if (V === "mopt") {
                    const Z = (0, s.readBytes)(p, C());
                    p.logDevFeatures && p.log("#4000 mopt", Z);
                }
                else
                    p.logMissingFeatures && p.log("Unhandled key in #4000:", V);
            }, (p, _) => {
                _.animations && ((0, o.writeSignature)(p, "mani"), (0, o.writeSignature)(p, "IRFR"), (0, o.writeSection)(p, 1, () => {
                    (0, o.writeSignature)(p, "8BIM"), (0, o.writeSignature)(p, "AnDs"), (0, o.writeSection)(p, 1, () => {
                        const C = { FrIn: [], FSts: [] };
                        for (let V = 0; V < _.animations.frames.length; V++) {
                            const Z = _.animations.frames[V], Y = { FrID: Z.id };
                            Z.delay && (Y.FrDl = Z.delay * 100 | 0), Y.FrDs = P.encode(Z.dispose), C.FrIn.push(Y);
                        }
                        for (let V = 0; V < _.animations.animations.length; V++) {
                            const Z = _.animations.animations[V], Y = { FsID: Z.id, AFrm: Z.activeFrame | 0, FsFr: Z.frames, LCnt: Z.repeats | 0 };
                            C.FSts.push(Y);
                        }
                        (0, a.writeVersionAndDescriptor)(p, "", "null", C);
                    });
                }));
            }), n.MOCK_HANDLERS && l(4001, p => p._ir4001 !== void 0, (p, _, C) => {
                if (n.MOCK_HANDLERS) {
                    _._ir4001 = (0, s.readBytes)(p, C());
                    return;
                }
                const V = (0, s.readSignature)(p);
                if (V === "mfri") {
                    if ((0, s.readUint32)(p) !== 2)
                        throw new Error("Invalid mfri version");
                    const Y = (0, s.readUint32)(p), oe = (0, s.readBytes)(p, Y);
                    p.logDevFeatures && p.log("mfri", oe);
                }
                else if (V === "mset") {
                    const Z = (0, a.readVersionAndDescriptor)(p);
                    p.logDevFeatures && p.log("mset", Z);
                }
                else
                    p.logMissingFeatures && p.log("Unhandled key in #4001", V);
            }, (p, _) => { (0, o.writeBytes)(p, _._ir4001); }), n.MOCK_HANDLERS && l(4002, p => p._ir4002 !== void 0, (p, _, C) => { _._ir4002 = (0, s.readBytes)(p, C()); }, (p, _) => { (0, o.writeBytes)(p, _._ir4002); });
        })(ri)), ri;
    }
    var ar;
    function qt() {
        return ar || (ar = 1, (function (e) {
            var i = dn && dn.__rest || function (v, X) {
                var ye = {};
                for (var he in v)
                    Object.prototype.hasOwnProperty.call(v, he) && X.indexOf(he) < 0 && (ye[he] = v[he]);
                if (v != null && typeof Object.getOwnPropertySymbols == "function")
                    for (var g = 0, he = Object.getOwnPropertySymbols(v); g < he.length; g++)
                        X.indexOf(he[g]) < 0 && Object.prototype.propertyIsEnumerable.call(v, he[g]) && (ye[he[g]] = v[he[g]]);
                return ye;
            };
            Object.defineProperty(e, "__esModule", { value: !0 }), e.supportedColorModes = void 0, e.createReader = h, e.warnOrThrow = c, e.readUint8 = u, e.peekUint8 = f, e.readInt16 = d, e.readUint16 = m, e.readUint16LE = k, e.readInt32 = S, e.readInt32LE = x, e.readUint32 = N, e.readFloat32 = z, e.readFloat64 = M, e.readFixedPoint32 = A, e.readFixedPointPath32 = E, e.readBytes = D, e.readSignature = I, e.validSignatureAt = T, e.readPascalString = W, e.readUnicodeString = P, e.readUnicodeStringWithLength = p, e.readUnicodeStringWithLengthLE = _, e.readAsciiString = C, e.skipBytes = V, e.checkSignature = Z, e.readPsd = re, e.readLayerInfo = ne, e.getCompositeImageData = Ae, e.getCompositeCanvas = De, e.getLayerImageData = Le, e.getLayerMaskImageData = se, e.getLayerRealMaskImageData = ge, e.getLayerCanvas = Oe, e.getLayerMaskCanvas = Ee, e.getLayerRealMaskCanvas = Me, e.decodeLayerPixels = $, e.readGlobalLayerMaskInfo = t, e.readAdditionalLayerInfo = B, e.readDataZip = fe, e.readDataRLE = R, e.readSection = le, e.readColor = ke, e.readPattern = Ie;
            const s = Qi(), o = Wt(), n = oi(), r = or();
            e.supportedColorModes = [0, 1, 3, 2];
            const a = ["bitmap", "grayscale", "indexed", "RGB", "CMYK", "", "", "multichannel", "duotone", "lab"];
            function l(v) {
                const X = v.width * v.height * 4;
                for (let ye = 0; ye < X; ye += 4) {
                    const he = v.data[ye];
                    v.data[ye + 1] = he, v.data[ye + 2] = he;
                }
            }
            function h(v, X, ye) { return { view: new DataView(v, X, ye), offset: 0, strict: !1, debug: !1, large: !1, globalAlpha: !1, log: console.log }; }
            function c(v, X) {
                if (v.strict)
                    throw new Error(X);
                v.debug && v.log(X);
            }
            function u(v) { return v.offset += 1, v.view.getUint8(v.offset - 1); }
            function f(v) { return v.view.getUint8(v.offset); }
            function d(v) { return v.offset += 2, v.view.getInt16(v.offset - 2, !1); }
            function m(v) { return v.offset += 2, v.view.getUint16(v.offset - 2, !1); }
            function k(v) { return v.offset += 2, v.view.getUint16(v.offset - 2, !0); }
            function S(v) { return v.offset += 4, v.view.getInt32(v.offset - 4, !1); }
            function x(v) { return v.offset += 4, v.view.getInt32(v.offset - 4, !0); }
            function N(v) { return v.offset += 4, v.view.getUint32(v.offset - 4, !1); }
            function z(v) { return v.offset += 4, v.view.getFloat32(v.offset - 4, !1); }
            function M(v) { return v.offset += 8, v.view.getFloat64(v.offset - 8, !1); }
            function A(v) { return S(v) / 65536; }
            function E(v) { return S(v) / (1 << 24); }
            function D(v, X) {
                const ye = v.view.byteOffset + v.offset;
                if (v.offset += X, ye + X > v.view.buffer.byteLength) {
                    if (c(v, "Reading bytes exceeding buffer length"), X > 100 * 1024 * 1024)
                        throw new Error("Reading past end of file");
                    const he = new Uint8Array(X), g = Math.min(X, v.view.byteLength - ye);
                    return g > 0 && he.set(new Uint8Array(v.view.buffer, ye, g)), he;
                }
                else
                    return new Uint8Array(v.view.buffer, ye, X);
            }
            function I(v) { return Y(v, 4); }
            function T(v, X) { const ye = String.fromCharCode(v.view.getUint8(X)) + String.fromCharCode(v.view.getUint8(X + 1)) + String.fromCharCode(v.view.getUint8(X + 2)) + String.fromCharCode(v.view.getUint8(X + 3)); return ye == "8BIM" || ye == "8B64"; }
            function W(v, X) {
                let ye = u(v);
                const he = ye ? Y(v, ye) : "";
                for (; ++ye % X;)
                    v.offset++;
                return he;
            }
            function P(v) { const X = N(v); return p(v, X); }
            function p(v, X) {
                let ye = "";
                for (; X--;) {
                    const he = m(v);
                    (he || X > 0) && (ye += String.fromCharCode(he));
                }
                return ye;
            }
            function _(v, X) {
                let ye = "";
                for (; X--;) {
                    const he = k(v);
                    (he || X > 0) && (ye += String.fromCharCode(he));
                }
                return ye;
            }
            function C(v, X) {
                let ye = "";
                for (; X--;)
                    ye += String.fromCharCode(u(v));
                return ye;
            }
            function V(v, X) { v.offset += X; }
            function Z(v, X, ye) {
                const he = v.offset, g = I(v);
                if (g !== X && g !== ye)
                    throw new Error(`Invalid signature: '${g}' at 0x${he.toString(16)}`);
            }
            function Y(v, X) {
                const ye = D(v, X);
                let he = "";
                for (let g = 0; g < ye.length; g++)
                    he += String.fromCharCode(ye[g]);
                return he;
            }
            function oe(v) { return v === "8BIM" || v === "MeSa" || v === "AgHg" || v === "PHUT" || v === "DCSR"; }
            function re(v, X = {}) {
                var ye;
                Z(v, "8BPS");
                const he = m(v);
                if (he !== 1 && he !== 2)
                    throw new Error(`Invalid PSD file version: ${he}`);
                V(v, 6);
                const g = m(v), ee = N(v), L = N(v), ie = m(v), te = m(v), Se = he === 1 ? 3e4 : 3e5;
                if (L > Se || ee > Se)
                    throw new Error(`Invalid size: ${L}x${ee}`);
                if (g > 16)
                    throw new Error(`Invalid channel count: ${g}`);
                if (![1, 8, 16, 32].includes(ie))
                    throw new Error(`Invalid bitsPerChannel: ${ie}`);
                if (e.supportedColorModes.indexOf(te) === -1)
                    throw new Error(`Color mode not supported: ${(ye = a[te]) !== null && ye !== void 0 ? ye : te}`);
                const Re = { width: L, height: ee, channels: g, bitsPerChannel: ie, colorMode: te };
                Object.assign(v, X), v.large = he === 2, v.globalAlpha = !1, "totalMemoryLimit" in v || (v.totalMemoryLimit = 2 * 1024 * 1024 * 1024), le(v, 1, Ve => {
                    if (Ve()) {
                        if (te === 2) {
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
                const _e = {};
                le(v, 1, Ve => {
                    for (; Ve() > 0;) {
                        b(v, oe);
                        const ze = m(v);
                        W(v, 2), le(v, 2, Xe => {
                            const Je = r.resourceHandlersMap[ze], ot = ze === 1036 && !!v.skipThumbnail;
                            if (Je && !ot)
                                try {
                                    Je.read(v, _e, Xe);
                                }
                                catch (Bt) {
                                    if (v.throwForMissingFeatures)
                                        throw Bt;
                                    V(v, Xe());
                                }
                            else
                                V(v, Xe());
                        });
                    }
                });
                const { layersGroup: Te, layerGroupsEnabledId: je } = _e, Be = i(_e, ["layersGroup", "layerGroupsEnabledId"]);
                Object.keys(Be).length && (Re.imageResources = Be), le(v, 1, Ve => {
                    if (le(v, 2, ze => { ne(v, Re, _e), V(v, ze()); }, void 0, v.large), Ve() > 0) {
                        const ze = t(v);
                        ze && (Re.globalLayerMaskInfo = ze);
                    }
                    else
                        V(v, Ve());
                    for (; Ve() > 0;) {
                        for (; Ve() && f(v) === 0;)
                            V(v, 1);
                        Ve() >= 12 ? B(v, Re, Re, _e) : V(v, Ve());
                    }
                }, void 0, v.large);
                const We = Re.children && Re.children.length;
                if (!(v.skipCompositeImageData && (v.skipLayerImageData || We)))
                    if (v.useRawData)
                        Re.rawCompositeData = new Uint8Array(v.view.buffer, v.view.byteOffset + v.offset);
                    else {
                        const Ve = ce(v, Re);
                        v.useImageData ? Re.imageData = Ve : Re.canvas = (0, o.imageDataToCanvas)(Ve);
                    }
                return Re;
            }
            function ne(v, X, ye) {
                var he, g;
                const { layersGroup: ee = [], layerGroupsEnabledId: L = [] } = ye;
                let ie = d(v);
                ie < 0 && (v.globalAlpha = !0, ie = -ie);
                const te = [], Se = [];
                for (let _e = 0; _e < ie; _e++) {
                    const { layer: Te, channels: je } = me(v, X, ye);
                    ee[_e] !== void 0 && (Te.linkGroup = ee[_e]), L[_e] !== void 0 && (Te.linkGroupEnabled = !!L[_e]), te.push(Te), Se.push(je);
                }
                for (let _e = 0; _e < ie; _e++)
                    be(v, X, te[_e], Se[_e]);
                X.children || (X.children = []);
                const Re = [X];
                for (let _e = te.length - 1; _e >= 0; _e--) {
                    const Te = te[_e], je = Te.sectionDivider ? Te.sectionDivider.type : 0;
                    je === 1 || je === 2 ? (Te.opened = je === 1, Te.children = [], !((he = Te.sectionDivider) === null || he === void 0) && he.key && (Te.blendMode = (g = o.toBlendMode[Te.sectionDivider.key]) !== null && g !== void 0 ? g : Te.blendMode), Re[Re.length - 1].children.unshift(Te), Re.push(Te)) : je === 3 ? Re.pop() : Re[Re.length - 1].children.unshift(Te);
                }
            }
            function me(v, X, ye) {
                const he = {};
                if (he.top = S(v), he.left = S(v), he.bottom = S(v), he.right = S(v), !ae(he, v))
                    throw new Error("Invalid layer size");
                const g = m(v), ee = [];
                for (let te = 0; te < g; te++) {
                    let Se = d(v), Re = N(v);
                    if (v.large) {
                        if (Re !== 0)
                            throw new Error("Sizes larger than 4GB are not supported");
                        Re = N(v);
                    }
                    ee.push({ id: Se, length: Re });
                }
                Z(v, "8BIM");
                const L = I(v);
                if (!o.toBlendMode[L])
                    throw new Error(`Invalid blend mode: '${L}'`);
                he.blendMode = o.toBlendMode[L], he.opacity = u(v) / 255, he.clipping = u(v) === 1;
                const ie = u(v);
                return he.transparencyProtected = (ie & 1) !== 0, he.hidden = (ie & 2) !== 0, ie & 32 && (he.effectsOpen = !0), V(v, 1), le(v, 1, te => {
                    ve(v, he);
                    const Se = Fe(v);
                    for (Se && (he.blendingRanges = Se), he.name = W(v, 1); te() > 4 && !T(v, v.offset);)
                        v.offset++;
                    for (; te() >= 12;)
                        B(v, he, X, ye);
                    V(v, te());
                }), { layer: he, channels: ee };
            }
            function ae(v, X) { const ye = (v.right || 0) - (v.left || 0), he = (v.bottom || 0) - (v.top || 0), g = X.large ? 3e5 : 3e4; return ye >= 0 && he >= 0 && ye <= g && he <= g; }
            function ve(v, X) {
                return le(v, 1, ye => {
                    if (!ye())
                        return;
                    const he = {};
                    if (X.mask = he, he.top = S(v), he.left = S(v), he.bottom = S(v), he.right = S(v), !ae(he, v))
                        throw new Error("Invalid mask size");
                    he.defaultColor = u(v);
                    const g = u(v);
                    if (he.positionRelativeToLayer = (g & 1) !== 0, he.disabled = (g & 2) !== 0, he.fromVectorData = (g & 8) !== 0, ye() >= 18) {
                        const ee = {};
                        X.realMask = ee;
                        const L = u(v);
                        if (ee.positionRelativeToLayer = (L & 1) !== 0, ee.disabled = (L & 2) !== 0, ee.fromVectorData = (L & 8) !== 0, ee.defaultColor = u(v), ee.top = S(v), ee.left = S(v), ee.bottom = S(v), ee.right = S(v), !ae(ee, v))
                            throw new Error("Invalid realMask size");
                    }
                    if (g & 16) {
                        const ee = u(v);
                        ee & 1 && (he.userMaskDensity = u(v) / 255), ee & 2 && (he.userMaskFeather = M(v)), ee & 4 && (he.vectorMaskDensity = u(v) / 255), ee & 8 && (he.vectorMaskFeather = M(v));
                    }
                    V(v, ye());
                });
            }
            function we(v) { return [u(v), u(v), u(v), u(v)]; }
            function Fe(v) {
                return le(v, 1, X => {
                    const ye = we(v), he = we(v), g = [];
                    for (; X() > 0;) {
                        const ee = we(v), L = we(v);
                        g.push({ sourceRange: ee, destRange: L });
                    }
                    return { compositeGrayBlendSource: ye, compositeGraphBlendDestinationRange: he, ranges: g };
                });
            }
            function be(v, X, ye, he) {
                if (v.skipLayerImageData)
                    return;
                const { colorMode: g = 3, bitsPerChannel: ee = 8 } = X;
                ye.rawData = { colorMode: g, bitsPerChannel: ee, channels: [], large: v.large };
                for (const L of he) {
                    const ie = v.offset;
                    let te = 0, Se;
                    if (L.length === 1)
                        throw new Error("Invalid channel length");
                    if (L.length) {
                        if (te = m(v), te > 3 && (v.offset -= 1, te = m(v)), te > 3 && (v.offset -= 3, te = m(v)), te > 3)
                            throw new Error(`Invalid compression: ${te}`);
                        L.length > 2 && (Se = D(v, L.length - 2));
                    }
                    v.offset = ie + L.length, ye.rawData.channels.push({ id: L.id, compression: te, data: Se });
                }
                v.useRawData || K(ye, v);
            }
            function xe({ data: v }, X) {
                const ye = v instanceof Float32Array ? 1 : v instanceof Uint16Array ? 65535 : 255, he = (X ? 4 : 3) | 0, g = v.length | 0, ee = (X ? 5 : 4) | 0;
                for (let L = he; L < g; L = L + ee | 0)
                    v[L] = ye;
            }
            function Ae(v) {
                const X = v.rawCompositeData;
                if (!X)
                    return;
                const ye = h(X.buffer, X.byteOffset, X.byteLength);
                return ce(ye, v);
            }
            function De(v) { return Pe(Ae(v)); }
            function Le(v) { return pe(v, ue.Layer, !1, void 0); }
            function se(v) { return pe(v, ue.Mask, !1, void 0); }
            function ge(v) { return pe(v, ue.RealMask, !1, void 0); }
            function Oe(v) { return Pe(Le(v)); }
            function Ee(v) { return Pe(se(v)); }
            function Me(v) { return Pe(ge(v)); }
            function Pe(v) { return v && (0, o.imageDataToCanvas)(v); }
            function U(v, X, ye) { X && (ye ? v.imageData = X : v.canvas = (0, o.imageDataToCanvas)(X)); }
            function $(v, X) { K(v, { useImageData: X }); }
            function K(v, X) {
                var ye, he, g;
                let { throwForMissingFeatures: ee, useImageData: L } = X;
                const ie = pe(v, ue.Layer, ee, X.totalMemoryLimit);
                if (U(v, ie, L), X.totalMemoryLimit !== void 0 && (X.totalMemoryLimit -= (ye = ie?.data.byteLength) !== null && ye !== void 0 ? ye : 0), v.mask) {
                    const te = pe(v, ue.Mask, ee, X.totalMemoryLimit);
                    U(v.mask, te, L), X.totalMemoryLimit !== void 0 && (X.totalMemoryLimit -= (he = te?.data.byteLength) !== null && he !== void 0 ? he : 0);
                }
                if (v.realMask) {
                    const te = pe(v, ue.RealMask, ee, X.totalMemoryLimit);
                    U(v.realMask, te, L), X.totalMemoryLimit !== void 0 && (X.totalMemoryLimit -= (g = te?.data.byteLength) !== null && g !== void 0 ? g : 0);
                }
                delete v.rawData;
            }
            var ue;
            (function (v) { v[v.Layer = 0] = "Layer", v[v.Mask = 1] = "Mask", v[v.RealMask = 2] = "RealMask"; })(ue || (ue = {}));
            function pe(v, X, ye, he) {
                if (!v.rawData)
                    return;
                const { colorMode: g, bitsPerChannel: ee, channels: L, large: ie } = v.rawData, te = Math.max(0, (v.right || 0) - (v.left || 0)), Se = Math.max(0, (v.bottom || 0) - (v.top || 0)), Re = g === 4;
                let _e, Te, je = !1;
                if (te && Se && X === ue.Layer)
                    if (Re) {
                        if (ee !== 8)
                            throw new Error("bitsPerChannel Not supproted");
                        _e = { width: te, height: Se, data: new Uint8ClampedArray(te * Se * 5) };
                    }
                    else
                        _e = J(te, Se, ee, 4, he);
                o.RAW_IMAGE_DATA && (v.imageDataRaw = [], v.imageDataRawCompression = []);
                for (const { id: Be, compression: We, data: Ne } of L) {
                    if (!Ne)
                        continue;
                    const Ve = h(Ne.buffer, Ne.byteOffset, Ne.byteLength);
                    if (Be === -2 || Be === -3) {
                        if (Be === -2 && X !== ue.Mask || Be === -3 && X !== ue.RealMask)
                            continue;
                        const ze = Be === -2 ? v.mask : v.realMask;
                        if (!ze)
                            throw new Error(`Missing layer ${Be === -2 ? "mask" : "real mask"} data`);
                        const Xe = Math.max(0, (ze.right || 0) - (ze.left || 0)), Je = Math.max(0, (ze.bottom || 0) - (ze.top || 0));
                        Xe && Je && (Te = J(Xe, Je, ee, 4, he), de(Ve, Ne.byteLength, Te, We, Xe, Je, ee, 0, ie, 4), o.RAW_IMAGE_DATA && (Be === -2 ? (v.maskDataRawCompression = We, v.maskDataRaw = Ne) : (v.realMaskDataRawCompression = We, v.realMaskDataRaw = Ne)), l(Te), xe(Te, !1));
                    }
                    else {
                        if (X !== ue.Layer)
                            continue;
                        const ze = (0, o.offsetForChannel)(Be, Re);
                        let Xe = _e;
                        if (ze < 0 && (Xe = void 0, ye))
                            throw new Error(`Channel not supported: ${Be}`);
                        de(Ve, Ne.byteLength, Xe, We, te, Se, ee, ze, ie, Re ? 5 : 4), o.RAW_IMAGE_DATA && (v.imageDataRawCompression[Be] = We, v.imageDataRaw[Be] = Ne), Xe && g === 1 && l(Xe);
                    }
                    Be === -1 && (je = !0);
                }
                if (_e && (je || xe(_e, Re), Re)) {
                    const Be = _e;
                    _e = (0, o.createImageData)(Be.width, Be.height), F(Be, _e, !1);
                }
                return X === ue.Layer ? _e : Te;
            }
            function de(v, X, ye, he, g, ee, L, ie, te, Se) {
                if (X)
                    if (he === 0) {
                        X !== g * ee * Math.floor(L / 8) && v.log(`Invalid length (${X}, ${g * ee * Math.floor(L / 8)})`);
                        const Re = D(v, X);
                        q(Re, ye, L, Se, ie);
                    }
                    else if (he === 1)
                        R(v, ye, g, ee, L, Se, [ie], te);
                    else if (he === 2) {
                        const Re = D(v, X);
                        fe(Re, ye, g, ee, L, Se, ie, !1);
                    }
                    else if (he === 3) {
                        const Re = D(v, X);
                        fe(Re, ye, g, ee, L, Se, ie, !0);
                    }
                    else
                        throw new Error(`Invalid Compression type: ${he}`);
            }
            function t(v) {
                return le(v, 1, X => {
                    if (!X())
                        return;
                    const ye = m(v), he = m(v), g = m(v), ee = m(v), L = m(v), ie = m(v) / 255, te = u(v);
                    return V(v, X()), { overlayColorSpace: ye, colorSpace1: he, colorSpace2: g, colorSpace3: ee, colorSpace4: L, opacity: ie, kind: te };
                });
            }
            const y = [0, 1, -1, 2, -2, 3, -3, 4, -4];
            function b(v, X) {
                const ye = v.offset;
                let he = "";
                for (const g of y) {
                    try {
                        v.offset = ye + g, he = I(v);
                    }
                    catch { }
                    if (X(he))
                        break;
                }
                if (!X(he))
                    throw new Error(`Invalid signature: '${he}' at 0x${ye.toString(16)}`);
                return he;
            }
            function O(v) { return v === "8BIM" || v === "8B64"; }
            function B(v, X, ye, he) {
                const g = b(v, O), ee = I(v), L = g === "8B64" || v.large && o.largeAdditionalInfoKeys.indexOf(ee) !== -1;
                le(v, 2, ie => {
                    const te = n.infoHandlersMap[ee];
                    if (te)
                        try {
                            te.read(v, X, ie, ye, he);
                        }
                        catch (Se) {
                            if (v.throwForMissingFeatures)
                                throw Se;
                        }
                    else
                        v.logMissingFeatures && v.log(`Unhandled additional info: ${ee}`), V(v, ie());
                    ie() && (v.logMissingFeatures && v.log(`Unread ${ie()} bytes left for additional info: ${ee}`), V(v, ie()));
                }, !1, L);
            }
            function J(v, X, ye, he, g) {
                const ee = v * X * he * Math.max(1, ye / 8);
                if (g !== void 0 && ee > g)
                    throw new Error("Exceeded memory limit");
                if (ye === 1 || ye === 8)
                    return (0, o.createImageData)(v, X);
                if (ye === 16)
                    return { width: v, height: X, data: new Uint16Array(v * X * he) };
                if (ye === 32)
                    return { width: v, height: X, data: new Float32Array(v * X * he) };
                throw new Error(`Invalid bitDepth (${ye})`);
            }
            function ce(v, X) {
                var ye;
                const he = m(v), g = (ye = X.bitsPerChannel) !== null && ye !== void 0 ? ye : 8;
                if (e.supportedColorModes.indexOf(X.colorMode) === -1)
                    throw new Error(`Color mode not supported: ${X.colorMode}`);
                if (he !== 0 && he !== 1)
                    throw new Error(`Compression type not supported: ${he}`);
                const ee = J(X.width, X.height, g, 4, v.totalMemoryLimit);
                switch (v.totalMemoryLimit !== void 0 && (v.totalMemoryLimit -= ee.data.byteLength), (0, o.resetImageData)(ee), X.colorMode) {
                    case 0: {
                        if (g !== 1)
                            throw new Error("Invalid bitsPerChannel for bitmap color mode");
                        let L;
                        if (he === 0)
                            L = D(v, Math.ceil(X.width / 8) * X.height);
                        else if (he === 1)
                            L = new Uint8Array(X.width * X.height), R(v, { data: L, width: X.width, height: X.height }, X.width, X.height, 8, 1, [0], v.large);
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        (0, o.decodeBitmap)(L, ee.data, X.width, X.height);
                        break;
                    }
                    case 3:
                    case 1: {
                        const L = X.colorMode === 1 ? [0] : [0, 1, 2];
                        if (X.channels && X.channels > 3)
                            for (let ie = 3; ie < X.channels; ie++)
                                L.push(ie);
                        else
                            v.globalAlpha && L.push(3);
                        if (he === 0)
                            for (let ie = 0; ie < L.length; ie++) {
                                const te = D(v, X.width * X.height * Math.floor(g / 8));
                                q(te, ee, g, 4, L[ie]);
                            }
                        else if (he === 1) {
                            const ie = v.offset;
                            R(v, ee, X.width, X.height, g, 4, L, v.large), o.RAW_IMAGE_DATA && (X.imageDataRaw = new Uint8Array(v.view.buffer, v.view.byteOffset + ie, v.offset - ie));
                        }
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        X.colorMode === 1 && l(ee);
                        break;
                    }
                    case 2: {
                        if (g !== 8)
                            throw new Error("bitsPerChannel Not supproted");
                        if (X.channels !== 1)
                            throw new Error("Invalid channel count");
                        if (!X.palette)
                            throw new Error("Missing color palette");
                        if (he === 0)
                            throw new Error(`Compression not supported: ${he}`);
                        if (he === 1) {
                            const L = { width: ee.width, height: ee.height, data: new Uint8Array(ee.width * ee.height) };
                            R(v, L, X.width, X.height, g, 1, [0], v.large), Q(L, ee, X.palette);
                        }
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        break;
                    }
                    case 4: {
                        if (g !== 8)
                            throw new Error("bitsPerChannel Not supproted");
                        if (X.channels !== 4)
                            throw new Error("Invalid channel count");
                        const L = [0, 1, 2, 3];
                        if (v.globalAlpha && L.push(4), he === 0)
                            throw new Error(`Compression not supported: ${he}`);
                        if (he === 1) {
                            const ie = { width: ee.width, height: ee.height, data: new Uint8Array(ee.width * ee.height * 5) }, te = v.offset;
                            R(v, ie, X.width, X.height, g, 5, L, v.large), F(ie, ee, !0), o.RAW_IMAGE_DATA && (X.imageDataRaw = new Uint8Array(v.view.buffer, v.view.byteOffset + te, v.offset - te));
                        }
                        else
                            throw new Error(`Compression not supported: ${he}`);
                        break;
                    }
                    default: throw new Error(`Color mode not supported: ${X.colorMode}`);
                }
                if (v.globalAlpha) {
                    if (X.bitsPerChannel !== 8)
                        throw new Error("bitsPerChannel Not supproted");
                    const L = ee.data, ie = ee.width * ee.height * 4;
                    for (let te = 0; te < ie; te += 4) {
                        const Se = L[te + 3];
                        if (Se != 0 && Se != 255) {
                            const _e = 1 / (Se / 255), Te = 255 * (1 - _e);
                            L[te + 0] = L[te + 0] * _e + Te, L[te + 1] = L[te + 1] * _e + Te, L[te + 2] = L[te + 2] * _e + Te;
                        }
                    }
                }
                return ee;
            }
            function F(v, X, ye) {
                const he = X.width * X.height * 4, g = v.data, ee = X.data;
                for (let L = 0, ie = 0; ie < he; L += 5, ie += 4) {
                    const te = g[L], Se = g[L + 1], Re = g[L + 2], _e = g[L + 3];
                    ee[ie] = (te * _e | 0) / 255 | 0, ee[ie + 1] = (Se * _e | 0) / 255 | 0, ee[ie + 2] = (Re * _e | 0) / 255 | 0, ee[ie + 3] = ye ? 255 - g[L + 4] : g[L + 4];
                }
            }
            function Q(v, X, ye) {
                const he = v.width * v.height, g = v.data, ee = X.data;
                for (let L = 0, ie = 0; L < he; L++, ie += 4) {
                    const te = ye[g[L]];
                    ee[ie + 0] = te.r, ee[ie + 1] = te.g, ee[ie + 2] = te.b, ee[ie + 3] = 255;
                }
            }
            function w(v, X) {
                if (v.byteLength / v.length !== X.byteLength / X.length)
                    throw new Error("Invalid array types");
            }
            function G(v, X) {
                if (X === 8)
                    return v;
                if (X === 16) {
                    for (let ye = 0; ye < v.byteLength; ye += 2) {
                        const he = v[ye];
                        v[ye] = v[ye + 1], v[ye + 1] = he;
                    }
                    if (v.byteOffset % 2) {
                        const ye = new Uint16Array(v.byteLength / 2);
                        return new Uint8Array(ye.buffer, ye.byteOffset, ye.byteLength).set(v), ye;
                    }
                    else
                        return new Uint16Array(v.buffer, v.byteOffset, v.byteLength / 2);
                }
                else if (X === 32)
                    if (v.byteOffset % 4) {
                        const ye = new Float32Array(v.byteLength / 4);
                        return new Uint8Array(ye.buffer, ye.byteOffset, ye.byteLength).set(v), ye;
                    }
                    else
                        return new Float32Array(v.buffer, v.byteOffset, v.byteLength / 4);
                else
                    throw new Error(`Invalid bitDepth (${X})`);
            }
            function H(v, X, ye, he) {
                w(v.data, X);
                const g = v.width * v.height, ee = v.data;
                for (let L = 0, ie = ye | 0; L < g; L++, ie = ie + he | 0)
                    ee[ie] = X[L];
            }
            function q(v, X, ye, he, g) {
                if (ye == 32)
                    for (let L = 0; L < v.byteLength; L += 4) {
                        const ie = v[L + 0], te = v[L + 1], Se = v[L + 2], Re = v[L + 3];
                        v[L + 0] = Re, v[L + 1] = Se, v[L + 2] = te, v[L + 3] = ie;
                    }
                const ee = G(v, ye);
                X && g < he && H(X, ee, g, he);
            }
            function j(v, X, ye, he) {
                for (let g = 0; g < ye; g++) {
                    const ee = g * X;
                    for (let L = 1, ie = ee + 1; L < X; L++, ie++)
                        v[ie] = (v[ie - 1] + v[ie]) % he;
                }
            }
            function fe(v, X, ye, he, g, ee, L, ie) {
                const te = (0, s.inflate)(v);
                if (X && L < ee) {
                    const Se = G(te, g);
                    if (g === 8)
                        ie && j(te, ye, he, 256), H(X, te, L, ee);
                    else if (g === 16)
                        ie && j(Se, ye, he, 65536), H(X, Se, L, ee);
                    else if (g === 32) {
                        ie && j(te, ye * 4, he, 256);
                        let Re = L;
                        const _e = new Uint32Array(X.data.buffer, X.data.byteOffset, X.data.length);
                        for (let Te = 0; Te < he; Te++) {
                            let je = ye * 4 * Te;
                            for (let Be = 0; Be < ye; Be++, je++, Re += ee) {
                                const We = je + ye, Ne = We + ye, Ve = Ne + ye;
                                _e[Re] = (te[je] << 24 | te[We] << 16 | te[Ne] << 8 | te[Ve]) >>> 0;
                            }
                        }
                    }
                    else
                        throw new Error("Invalid bitDepth");
                }
            }
            function R(v, X, ye, he, g, ee, L, ie) {
                const te = X && X.data;
                let Se;
                if (ie) {
                    Ce(v, L.length * he * 4), Se = new Uint32Array(L.length * he);
                    for (let _e = 0, Te = 0; _e < L.length; _e++)
                        for (let je = 0; je < he; je++, Te++)
                            Se[Te] = N(v);
                }
                else {
                    Ce(v, L.length * he * 2), Se = new Uint16Array(L.length * he);
                    for (let _e = 0, Te = 0; _e < L.length; _e++)
                        for (let je = 0; je < he; je++, Te++)
                            Se[Te] = m(v);
                }
                const Re = ee - 1 | 0;
                for (let _e = 0, Te = 0; _e < L.length; _e++) {
                    const je = L[_e] | 0, Be = _e > Re || je > Re;
                    if (!te || Be)
                        for (let We = 0; We < he; We++, Te++)
                            V(v, Se[Te]);
                    else
                        for (let We = 0, Ne = je | 0; We < he; We++, Te++) {
                            const Ve = Se[Te], ze = D(v, Ve);
                            for (let Xe = 0, Je = 0; Xe < Ve; Xe++) {
                                let ot = ze[Xe];
                                if (ot > 128) {
                                    const Bt = ze[++Xe];
                                    ot = 256 - ot | 0;
                                    for (let In = 0; In <= ot && Je < ye; In = In + 1 | 0, Je = Je + 1 | 0)
                                        te[Ne] = Bt, Ne = Ne + ee | 0;
                                }
                                else if (ot < 128)
                                    for (let Bt = 0; Bt <= ot && Je < ye; Bt = Bt + 1 | 0, Je = Je + 1 | 0)
                                        te[Ne] = ze[++Xe], Ne = Ne + ee | 0;
                            }
                        }
                }
                Ge(v, Se.byteLength);
            }
            function le(v, X, ye, he = !0, g = !1) {
                let ee = N(v);
                if (g) {
                    if (ee !== 0)
                        throw new Error("Sizes larger than 4GB are not supported");
                    ee = N(v);
                }
                if (ee <= 0 && he)
                    return;
                let L = v.offset + ee;
                if (L > v.view.byteLength)
                    throw new Error("Section exceeds file size");
                const ie = ye(() => L - v.offset);
                for (v.offset !== L && (v.offset > L ? c(v, "Exceeded section limits") : c(v, "Unread section data")); ee % X;)
                    ee++, L++;
                return v.offset = L, ie;
            }
            function ke(v) {
                switch (m(v)) {
                    case 0: {
                        const ye = m(v) / 257, he = m(v) / 257, g = m(v) / 257;
                        return V(v, 2), { r: ye, g: he, b: g };
                    }
                    case 1: {
                        const ye = m(v) / 65535, he = m(v) / 65535, g = m(v) / 65535;
                        return V(v, 2), { h: ye, s: he, b: g };
                    }
                    case 2: {
                        const ye = m(v) / 257, he = m(v) / 257, g = m(v) / 257, ee = m(v) / 257;
                        return { c: ye, m: he, y: g, k: ee };
                    }
                    case 7: {
                        const ye = d(v) / 1e4, he = d(v), g = d(v), ee = he < 0 ? he / 12800 : he / 12700, L = g < 0 ? g / 12800 : g / 12700;
                        return V(v, 2), { l: ye, a: ee, b: L };
                    }
                    case 8: {
                        const ye = m(v) * 255 / 1e4;
                        return V(v, 6), { k: ye };
                    }
                    default: throw new Error("Invalid color space");
                }
            }
            function Ie(v) {
                let X = N(v);
                for (; X % 4;)
                    X++;
                const ye = v.offset + X, he = N(v);
                if (he !== 1)
                    throw new Error(`Invalid pattern version: ${he}`);
                const g = N(v), ee = d(v), L = d(v);
                if (g !== 3 && g !== 1 && g !== 2)
                    throw new Error(`Unsupported pattern color mode: ${g}`);
                let ie = P(v);
                const te = W(v, 1), Se = [];
                if (g === 2) {
                    for (let Je = 0; Je < 256; Je++)
                        Se.push({ r: u(v), g: u(v), b: u(v) });
                    V(v, 4);
                }
                const Re = N(v);
                if (Re !== 3)
                    throw new Error(`Invalid pattern VMAL version: ${Re}`);
                N(v);
                const _e = N(v), Te = N(v), je = N(v), Be = N(v), We = N(v), Ne = Be - Te, Ve = je - _e, ze = Ne * Ve * 4;
                Ce(v, ze);
                const Xe = new Uint8Array(ze);
                for (let Je = 3; Je < Xe.byteLength; Je += 4)
                    Xe[Je] = 255;
                for (let Je = 0, ot = 0; Je < We + 2; Je++) {
                    if (!N(v))
                        continue;
                    const In = N(v), Ja = N(v), Os = N(v), Rs = N(v), Qa = N(v), el = N(v), tl = m(v), Fs = u(v), nl = In - 23, on = D(v, nl);
                    if (Ja !== 8 || tl !== 8)
                        throw new Error("16bit pixel depth not supported for patterns");
                    const gt = el - Rs, Ct = Qa - Os, kn = Rs - Te, Sn = Os - _e;
                    if (Fs === 0) {
                        if (g === 3 && ot < 3)
                            for (let nt = 0; nt < Ct; nt++)
                                for (let et = 0; et < gt; et++) {
                                    const Nt = et + nt * gt, Mt = (kn + et + (nt + Sn) * Ne) * 4;
                                    Xe[Mt + ot] = on[Nt];
                                }
                        else if (g === 1 && ot < 1)
                            for (let nt = 0; nt < Ct; nt++)
                                for (let et = 0; et < gt; et++) {
                                    const Nt = et + nt * gt, Mt = (kn + et + (nt + Sn) * Ne) * 4, _n = on[Nt];
                                    Xe[Mt + 0] = _n, Xe[Mt + 1] = _n, Xe[Mt + 2] = _n;
                                }
                        else if (g === 2)
                            for (let nt = 0; nt < Ct; nt++)
                                for (let et = 0; et < gt; et++) {
                                    const Nt = et + nt * gt, Mt = (kn + et + (nt + Sn) * Ne) * 4, _n = on[Nt], Di = Se[_n];
                                    Xe[Mt + 0] = Di.r, Xe[Mt + 1] = Di.g, Xe[Mt + 2] = Di.b;
                                }
                        else if (v.throwForMissingFeatures)
                            throw new Error("Invalid color pattern");
                    }
                    else if (Fs === 1) {
                        Ce(v, gt * Ct);
                        const nt = { data: Xe, width: Ne, height: Ve }, et = { data: new Uint8Array(gt * Ct), width: gt, height: Ct }, Nt = h(on.buffer, on.byteOffset, on.byteLength);
                        if (g === 3 && ot < 3 && (R(Nt, et, gt, Ct, 8, 1, [0], !1), Ue(et, nt, kn, Sn, ot)), g === 1 && ot < 1 && (R(Nt, et, gt, Ct, 8, 1, [0], !1), Ue(et, nt, kn, Sn, 0), l(nt)), g === 2)
                            throw new Error("Indexed pattern color mode not implemented");
                        Ge(v, gt * Ct);
                    }
                    else
                        throw new Error("Invalid pattern compression mode");
                    ot++;
                }
                return v.offset = ye, { id: te, name: ie, x: ee, y: L, bounds: { x: Te, y: _e, w: Ne, h: Ve }, data: Xe };
            }
            function Ue(v, X, ye, he, g) {
                const ee = v.width, L = v.height, ie = X.width;
                for (let te = 0; te < L; te++)
                    for (let Se = 0; Se < ee; Se++) {
                        const Re = Se + te * ee, _e = (ye + Se + (te + he) * ie) * 4, Te = v.data[Re];
                        X.data[_e + g] = Te;
                    }
            }
            function Ce(v, X) {
                if (v.totalMemoryLimit !== void 0) {
                    if (v.totalMemoryLimit < X)
                        throw new Error("Exceeded memory limit");
                    v.totalMemoryLimit -= X;
                }
            }
            function Ge(v, X) { v.totalMemoryLimit !== void 0 && (v.totalMemoryLimit += X); }
        })(dn)), dn;
    }
    var lr;
    function zs() {
        if (lr)
            return cn;
        lr = 1, Object.defineProperty(cn, "__esModule", { value: !0 }), cn.readEffects = h, cn.writeEffects = u;
        const e = Wt(), i = qt(), s = pn(), o = [void 0, "outer bevel", "inner bevel", "emboss", "pillow emboss", "stroke emboss"];
        function n(f) { return (0, i.checkSignature)(f, "8BIM"), e.toBlendMode[(0, i.readSignature)(f)] || "normal"; }
        function r(f, d) { (0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, e.fromBlendMode[d] || "norm"); }
        function a(f) { return (0, i.readUint8)(f) / 255; }
        function l(f, d) { (0, s.writeUint8)(f, Math.round(d * 255) | 0); }
        function h(f) {
            const d = (0, i.readUint16)(f);
            if (d !== 0)
                throw new Error(`Invalid effects layer version: ${d}`);
            const m = (0, i.readUint16)(f), k = {};
            for (let S = 0; S < m; S++) {
                (0, i.checkSignature)(f, "8BIM");
                const x = (0, i.readSignature)(f);
                switch (x) {
                    case "cmnS": {
                        const N = (0, i.readUint32)(f), z = (0, i.readUint32)(f), M = !!(0, i.readUint8)(f);
                        if ((0, i.skipBytes)(f, 2), N !== 7 || z !== 0 || !M)
                            throw new Error("Invalid effects common state");
                        break;
                    }
                    case "dsdw":
                    case "isdw": {
                        const N = (0, i.readUint32)(f), z = (0, i.readUint32)(f);
                        if (N !== 41 && N !== 51)
                            throw new Error(`Invalid shadow size: ${N}`);
                        if (z !== 0 && z !== 2)
                            throw new Error(`Invalid shadow version: ${z}`);
                        const M = (0, i.readFixedPoint32)(f);
                        (0, i.readFixedPoint32)(f);
                        const A = (0, i.readFixedPoint32)(f), E = (0, i.readFixedPoint32)(f), D = (0, i.readColor)(f), I = n(f), T = !!(0, i.readUint8)(f), W = !!(0, i.readUint8)(f), P = a(f);
                        N >= 51 && (0, i.readColor)(f);
                        const p = { size: { units: "Pixels", value: M }, distance: { units: "Pixels", value: E }, angle: A, color: D, blendMode: I, enabled: T, useGlobalLight: W, opacity: P };
                        x === "dsdw" ? k.dropShadow = [p] : k.innerShadow = [p];
                        break;
                    }
                    case "oglw": {
                        const N = (0, i.readUint32)(f), z = (0, i.readUint32)(f);
                        if (N !== 32 && N !== 42)
                            throw new Error(`Invalid outer glow size: ${N}`);
                        if (z !== 0 && z !== 2)
                            throw new Error(`Invalid outer glow version: ${z}`);
                        const M = (0, i.readFixedPoint32)(f);
                        (0, i.readFixedPoint32)(f);
                        const A = (0, i.readColor)(f), E = n(f), D = !!(0, i.readUint8)(f), I = a(f);
                        N >= 42 && (0, i.readColor)(f), k.outerGlow = { size: { units: "Pixels", value: M }, color: A, blendMode: E, enabled: D, opacity: I };
                        break;
                    }
                    case "iglw": {
                        const N = (0, i.readUint32)(f), z = (0, i.readUint32)(f);
                        if (N !== 32 && N !== 43)
                            throw new Error(`Invalid inner glow size: ${N}`);
                        if (z !== 0 && z !== 2)
                            throw new Error(`Invalid inner glow version: ${z}`);
                        const M = (0, i.readFixedPoint32)(f);
                        (0, i.readFixedPoint32)(f);
                        const A = (0, i.readColor)(f), E = n(f), D = !!(0, i.readUint8)(f), I = a(f);
                        N >= 43 && ((0, i.readUint8)(f), (0, i.readColor)(f)), k.innerGlow = { size: { units: "Pixels", value: M }, color: A, blendMode: E, enabled: D, opacity: I };
                        break;
                    }
                    case "bevl": {
                        const N = (0, i.readUint32)(f), z = (0, i.readUint32)(f);
                        if (N !== 58 && N !== 78)
                            throw new Error(`Invalid bevel size: ${N}`);
                        if (z !== 0 && z !== 2)
                            throw new Error(`Invalid bevel version: ${z}`);
                        const M = (0, i.readFixedPoint32)(f), A = (0, i.readFixedPoint32)(f), E = (0, i.readFixedPoint32)(f), D = n(f), I = n(f), T = (0, i.readColor)(f), W = (0, i.readColor)(f), P = o[(0, i.readUint8)(f)] || "inner bevel", p = a(f), _ = a(f), C = !!(0, i.readUint8)(f), V = !!(0, i.readUint8)(f), Z = (0, i.readUint8)(f) ? "down" : "up";
                        N >= 78 && ((0, i.readColor)(f), (0, i.readColor)(f)), k.bevel = { size: { units: "Pixels", value: E }, angle: M, strength: A, highlightBlendMode: D, shadowBlendMode: I, highlightColor: T, shadowColor: W, style: P, highlightOpacity: p, shadowOpacity: _, enabled: C, useGlobalLight: V, direction: Z };
                        break;
                    }
                    case "sofi": {
                        const N = (0, i.readUint32)(f), z = (0, i.readUint32)(f);
                        if (N !== 34)
                            throw new Error(`Invalid effects solid fill info size: ${N}`);
                        if (z !== 2)
                            throw new Error(`Invalid effects solid fill info version: ${z}`);
                        const M = n(f), A = (0, i.readColor)(f), E = a(f), D = !!(0, i.readUint8)(f);
                        (0, i.readColor)(f), k.solidFill = [{ blendMode: M, color: A, opacity: E, enabled: D }];
                        break;
                    }
                    default: throw new Error(`Invalid effect type: '${x}'`);
                }
            }
            return k;
        }
        function c(f, d) { var m; (0, s.writeUint32)(f, 51), (0, s.writeUint32)(f, 2), (0, s.writeFixedPoint32)(f, d.size && d.size.value || 0), (0, s.writeFixedPoint32)(f, 0), (0, s.writeFixedPoint32)(f, d.angle || 0), (0, s.writeFixedPoint32)(f, d.distance && d.distance.value || 0), (0, s.writeColor)(f, d.color), r(f, d.blendMode), (0, s.writeUint8)(f, d.enabled ? 1 : 0), (0, s.writeUint8)(f, d.useGlobalLight ? 1 : 0), l(f, (m = d.opacity) !== null && m !== void 0 ? m : 1), (0, s.writeColor)(f, d.color); }
        function u(f, d) {
            var m, k, S, x, N, z;
            const M = (m = d.dropShadow) === null || m === void 0 ? void 0 : m[0], A = (k = d.innerShadow) === null || k === void 0 ? void 0 : k[0], E = d.outerGlow, D = d.innerGlow, I = d.bevel, T = (S = d.solidFill) === null || S === void 0 ? void 0 : S[0];
            let W = 1;
            if (M && W++, A && W++, E && W++, D && W++, I && W++, T && W++, (0, s.writeUint16)(f, 0), (0, s.writeUint16)(f, W), (0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "cmnS"), (0, s.writeUint32)(f, 7), (0, s.writeUint32)(f, 0), (0, s.writeUint8)(f, 1), (0, s.writeZeros)(f, 2), M && ((0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "dsdw"), c(f, M)), A && ((0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "isdw"), c(f, A)), E && ((0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "oglw"), (0, s.writeUint32)(f, 42), (0, s.writeUint32)(f, 2), (0, s.writeFixedPoint32)(f, ((x = E.size) === null || x === void 0 ? void 0 : x.value) || 0), (0, s.writeFixedPoint32)(f, 0), (0, s.writeColor)(f, E.color), r(f, E.blendMode), (0, s.writeUint8)(f, E.enabled ? 1 : 0), l(f, E.opacity || 0), (0, s.writeColor)(f, E.color)), D && ((0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "iglw"), (0, s.writeUint32)(f, 43), (0, s.writeUint32)(f, 2), (0, s.writeFixedPoint32)(f, ((N = D.size) === null || N === void 0 ? void 0 : N.value) || 0), (0, s.writeFixedPoint32)(f, 0), (0, s.writeColor)(f, D.color), r(f, D.blendMode), (0, s.writeUint8)(f, D.enabled ? 1 : 0), l(f, D.opacity || 0), (0, s.writeUint8)(f, 0), (0, s.writeColor)(f, D.color)), I) {
                (0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "bevl"), (0, s.writeUint32)(f, 78), (0, s.writeUint32)(f, 2), (0, s.writeFixedPoint32)(f, I.angle || 0), (0, s.writeFixedPoint32)(f, I.strength || 0), (0, s.writeFixedPoint32)(f, ((z = I.size) === null || z === void 0 ? void 0 : z.value) || 0), r(f, I.highlightBlendMode), r(f, I.shadowBlendMode), (0, s.writeColor)(f, I.highlightColor), (0, s.writeColor)(f, I.shadowColor);
                const P = o.indexOf(I.style);
                (0, s.writeUint8)(f, P <= 0 ? 1 : P), l(f, I.highlightOpacity || 0), l(f, I.shadowOpacity || 0), (0, s.writeUint8)(f, I.enabled ? 1 : 0), (0, s.writeUint8)(f, I.useGlobalLight ? 1 : 0), (0, s.writeUint8)(f, I.direction === "down" ? 1 : 0), (0, s.writeColor)(f, I.highlightColor), (0, s.writeColor)(f, I.shadowColor);
            }
            T && ((0, s.writeSignature)(f, "8BIM"), (0, s.writeSignature)(f, "sofi"), (0, s.writeUint32)(f, 34), (0, s.writeUint32)(f, 2), r(f, T.blendMode), (0, s.writeColor)(f, T.color), l(f, T.opacity || 0), (0, s.writeUint8)(f, T.enabled ? 1 : 0), (0, s.writeColor)(f, T.color));
        }
        return cn;
    }
    var un = {}, cr;
    function Vs() {
        if (cr)
            return un;
        cr = 1, Object.defineProperty(un, "__esModule", { value: !0 }), un.parseEngineData = s, un.serializeEngineData = r;
        function e(a) { return a === 32 || a === 10 || a === 13 || a === 9; }
        function i(a) { return a >= 48 && a <= 57 || a === 46 || a === 45; }
        function s(a) {
            let l = 0;
            function h() {
                for (; l < a.length && e(a[l]);)
                    l++;
            }
            function c() { let z = a[l]; return l++, z === 92 && (z = a[l], l++), z; }
            function u() {
                let z = "";
                if (a[l] === 41)
                    return l++, z;
                if (a[l] !== 254 || a[l + 1] !== 255)
                    throw new Error("Invalid utf-16 BOM");
                for (l += 2; l < a.length && a[l] !== 41;) {
                    const M = c(), A = c(), E = M << 8 | A;
                    z += String.fromCharCode(E);
                }
                return l++, z;
            }
            let f = null;
            const d = [];
            function m(z) { d.length ? (k(z), d.push(z)) : (d.push(z), f = z); }
            function k(z) {
                if (!d.length)
                    throw new Error("Invalid data");
                const M = d[d.length - 1];
                if (typeof M == "string")
                    d[d.length - 2][M] = z, x();
                else if (Array.isArray(M))
                    M.push(z);
                else
                    throw new Error("Invalid data");
            }
            function S(z) {
                d.length || m({});
                const M = d[d.length - 1];
                if (M && typeof M == "string")
                    k(z === "nil" ? null : `/${z}`);
                else if (M && typeof M == "object")
                    d.push(z);
                else
                    throw new Error("Invalid data");
            }
            function x() {
                if (!d.length)
                    throw new Error("Invalid data");
                d.pop();
            }
            h();
            let N = a.length;
            for (; N > 0 && a[N - 1] === 0;)
                N--;
            for (; l < N;) {
                const z = l, M = a[z];
                if (M === 60 && a[z + 1] === 60)
                    l += 2, m({});
                else if (M === 62 && a[z + 1] === 62)
                    l += 2, x();
                else if (M === 47) {
                    l += 1;
                    const A = l;
                    for (; l < a.length && !e(a[l]);)
                        l++;
                    let E = "";
                    for (let D = A; D < l; D++)
                        E += String.fromCharCode(a[D]);
                    S(E);
                }
                else if (M === 40)
                    l += 1, k(u());
                else if (M === 91)
                    l += 1, m([]);
                else if (M === 93)
                    l += 1, x();
                else if (M === 110 && a[z + 1] === 117 && a[z + 2] === 108 && a[z + 3] === 108)
                    l += 4, k(null);
                else if (M === 116 && a[z + 1] === 114 && a[z + 2] === 117 && a[z + 3] === 101)
                    l += 4, k(!0);
                else if (M === 102 && a[z + 1] === 97 && a[z + 2] === 108 && a[z + 3] === 115 && a[z + 4] === 101)
                    l += 5, k(!1);
                else if (i(M)) {
                    let A = "";
                    for (; l < a.length && i(a[l]);)
                        A += String.fromCharCode(a[l]), l++;
                    k(parseFloat(A));
                }
                else
                    l += 1, console.log(`Invalid token '${String.fromCharCode(M)}' (${M}) at ${l}`);
                h();
            }
            return f;
        }
        const o = ["Axis", "XY", "Zone", "WordSpacing", "FirstLineIndent", "GlyphSpacing", "StartIndent", "EndIndent", "SpaceBefore", "SpaceAfter", "LetterSpacing", "Values", "GridSize", "GridLeading", "PointBase", "BoxBounds", "TransformPoint0", "TransformPoint1", "TransformPoint2", "FontSize", "Leading", "HorizontalScale", "VerticalScale", "BaselineShift", "Tsume", "OutlineWidth", "AutoLeading"], n = ["RunLengthArray"];
        function r(a, l = !1) {
            let h = new Uint8Array(1024), c = 0, u = 0;
            function f(E) {
                if (c >= h.length) {
                    const D = new Uint8Array(h.length * 2);
                    D.set(h), h = D;
                }
                h[c] = E, c++;
            }
            function d(E) {
                for (let D = 0; D < E.length; D++)
                    f(E.charCodeAt(D));
            }
            function m() {
                if (l)
                    d(" ");
                else
                    for (let E = 0; E < u; E++)
                        d("	");
            }
            function k(E, D) {
                m(), d(`/${E}`), A(D, E, !0), l || d(`
`);
            }
            function S(E) { return E.toString(); }
            function x(E) { return E.toFixed(5).replace(/(\d)0+$/g, "$1").replace(/^0+\.([1-9])/g, ".$1").replace(/^-0+\.0(\d)/g, "-.0$1"); }
            function N(E, D) { return D && o.indexOf(D) !== -1 || (E | 0) !== E ? x(E) : S(E); }
            function z(E) { const D = Object.keys(E); return D.indexOf("98") !== -1 && D.unshift(...D.splice(D.indexOf("98"), 1)), D.indexOf("99") !== -1 && D.unshift(...D.splice(D.indexOf("99"), 1)), D; }
            function M(E) { (E === 40 || E === 41 || E === 92) && f(92), f(E); }
            function A(E, D, I = !1) {
                function T() { I ? d(" ") : m(); }
                if (E === null)
                    T(), d(l ? "/nil" : "null");
                else if (typeof E == "number")
                    T(), d(N(E, D));
                else if (typeof E == "boolean")
                    T(), d(E ? "true" : "false");
                else if (typeof E == "string")
                    if (T(), (D === "99" || D === "98") && E.charAt(0) === "/")
                        d(E);
                    else {
                        d("("), f(254), f(255);
                        for (let W = 0; W < E.length; W++) {
                            const P = E.charCodeAt(W);
                            M(P >> 8 & 255), M(P & 255);
                        }
                        d(")");
                    }
                else if (Array.isArray(E))
                    if (T(), E.every(W => typeof W == "number")) {
                        d("[");
                        const W = n.indexOf(D) !== -1;
                        for (const P of E)
                            d(" "), d(W ? N(P) : x(P));
                        d(" ]");
                    }
                    else {
                        d("["), l || d(`
`);
                        for (const W of E)
                            A(W, D), l || d(`
`);
                        m(), d("]");
                    }
                else if (typeof E == "object") {
                    I && !l && d(`
`), m(), d("<<"), l || d(`
`), u++;
                    for (const W of z(E))
                        k(W, E[W]);
                    u--, m(), d(">>");
                }
            }
            if (l) {
                if (typeof a == "object")
                    for (const E of z(a))
                        k(E, a[E]);
            }
            else
                d(`

`), A(a);
            return h.slice(0, c);
        }
        return un;
    }
    var hn = {}, dr;
    function Gs() {
        if (dr)
            return hn;
        dr = 1, Object.defineProperty(hn, "__esModule", { value: !0 }), hn.decodeEngineData = E, hn.encodeEngineData = D;
        const e = { name: "MyriadPro-Regular", script: 0, type: 0, synthetic: 0 }, i = { justification: "left", firstLineIndent: 0, startIndent: 0, endIndent: 0, spaceBefore: 0, spaceAfter: 0, autoHyphenate: !0, hyphenatedWordSize: 6, preHyphen: 2, postHyphen: 2, consecutiveHyphens: 8, zone: 36, wordSpacing: [.8, 1, 1.33], letterSpacing: [0, 0, 0], glyphSpacing: [1, 1, 1], autoLeading: 1.2, leadingType: 0, hanging: !1, burasagari: !1, kinsokuOrder: 0, everyLineComposer: !1 }, s = { font: e, fontSize: 12, fauxBold: !1, fauxItalic: !1, autoLeading: !0, leading: 0, horizontalScale: 1, verticalScale: 1, tracking: 0, autoKerning: !0, kerning: 0, baselineShift: 0, fontCaps: 0, fontBaseline: 0, underline: !1, strikethrough: !1, ligatures: !0, dLigatures: !1, baselineDirection: 2, tsume: 0, styleRunAlignment: 2, language: 0, noBreak: !1, fillColor: { r: 0, g: 0, b: 0 }, strokeColor: { r: 0, g: 0, b: 0 }, fillFlag: !0, strokeFlag: !1, fillFirst: !0, yUnderline: 1, outlineWidth: 1, characterDirection: 0, hindiNumbers: !1, kashida: 1, diacriticPos: 2 }, o = { isOn: !1, show: !1, size: 18, leading: 22, color: { r: 0, g: 0, b: 255 }, leadingFillColor: { r: 0, g: 0, b: 255 }, alignLineHeightToGridFlags: !1 }, n = ["justification", "firstLineIndent", "startIndent", "endIndent", "spaceBefore", "spaceAfter", "autoHyphenate", "hyphenatedWordSize", "preHyphen", "postHyphen", "consecutiveHyphens", "zone", "wordSpacing", "letterSpacing", "glyphSpacing", "autoLeading", "leadingType", "hanging", "burasagari", "kinsokuOrder", "everyLineComposer"], r = ["font", "fontSize", "fauxBold", "fauxItalic", "autoLeading", "leading", "horizontalScale", "verticalScale", "tracking", "autoKerning", "kerning", "baselineShift", "fontCaps", "fontBaseline", "underline", "strikethrough", "ligatures", "dLigatures", "baselineDirection", "tsume", "styleRunAlignment", "language", "noBreak", "fillColor", "strokeColor", "fillFlag", "strokeFlag", "fillFirst", "yUnderline", "outlineWidth", "characterDirection", "hindiNumbers", "kashida", "diacriticPos"], a = ["none", "crisp", "strong", "smooth", "sharp"], l = ["left", "right", "center", "justify-left", "justify-right", "justify-center", "justify-all"];
        function h(I) { return I.substring(0, 1).toUpperCase() + I.substring(1); }
        function c(I) {
            const T = I.Values;
            switch (I.Type) {
                case 0: return { k: T[1] * 255 };
                case 1: return T[0] === 1 ? { r: T[1] * 255, g: T[2] * 255, b: T[3] * 255 } : { r: T[1] * 255, g: T[2] * 255, b: T[3] * 255, a: T[0] * 255 };
                case 2: return { c: T[1] * 255, m: T[2] * 255, y: T[3] * 255, k: T[4] * 255 };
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
        function f(I, T) {
            if (!I || !T || I.length !== T.length)
                return !1;
            for (let W = 0; W < I.length; W++)
                if (I[W] !== T[W])
                    return !1;
            return !0;
        }
        function d(I, T) {
            if (!I || !T)
                return !1;
            for (const W of Object.keys(I))
                if (I[W] !== T[W])
                    return !1;
            for (const W of Object.keys(T))
                if (I[W] !== T[W])
                    return !1;
            return !0;
        }
        function m(I, T) {
            for (let W = 0; W < I.length; W++)
                if (I[W].name === T.name)
                    return W;
            return I.push(T), I.length - 1;
        }
        function k(I, T, W) {
            const P = {};
            for (const p of T) {
                const _ = h(p);
                I[_] !== void 0 && (p === "justification" ? P[p] = l[I[_]] : p === "font" ? P[p] = W[I[_]] : p === "fillColor" || p === "strokeColor" ? P[p] = c(I[_]) : P[p] = I[_]);
            }
            return P;
        }
        function S(I, T, W) {
            var P;
            const p = {};
            for (const _ of T) {
                const C = h(_);
                I[_] !== void 0 && (_ === "justification" ? p[C] = l.indexOf((P = I[_]) !== null && P !== void 0 ? P : "left") : _ === "font" ? p[C] = m(W, I[_]) : _ === "fillColor" || _ === "strokeColor" ? p[C] = u(I[_]) : p[C] = I[_]);
            }
            return p;
        }
        function x(I, T) { return k(I, n, T); }
        function N(I, T) { return k(I, r, T); }
        function z(I, T) { return S(I, n, T); }
        function M(I, T) { return S(I, r, T); }
        function A(I, T, W) {
            if (T.length) {
                for (const P of W) {
                    const p = T[0].style[P];
                    if (p !== void 0) {
                        let C = !1;
                        Array.isArray(p) ? C = T.every(V => f(V.style[P], p)) : typeof p == "object" ? C = T.every(V => d(V.style[P], p)) : C = T.every(V => V.style[P] === p), C && (I[P] = p);
                    }
                    if (I[P] !== void 0)
                        for (const C of T) {
                            let V = !1;
                            Array.isArray(p) ? V = f(C.style[P], p) : typeof p == "object" ? V = d(C.style[P], p) : V = C.style[P] === p, V && delete C.style[P];
                        }
                }
                T.every(P => Object.keys(P.style).length === 0) && (T.length = 0);
            }
        }
        function E(I) {
            var T, W, P, p, _, C;
            const V = I.EngineDict, Z = I.ResourceDict, Y = Z.FontSet.map(we => ({ name: we.Name, script: we.Script, type: we.FontType, synthetic: we.Synthetic }));
            let oe = V.Editor.Text.replace(/\r/g, `
`), re = 0;
            for (; /\n$/.test(oe);)
                oe = oe.substring(0, oe.length - 1), re++;
            const ne = { text: oe, antiAlias: (T = a[V.AntiAlias]) !== null && T !== void 0 ? T : "smooth", useFractionalGlyphWidths: !!V.UseFractionalGlyphWidths, superscriptSize: Z.SuperscriptSize, superscriptPosition: Z.SuperscriptPosition, subscriptSize: Z.SubscriptSize, subscriptPosition: Z.SubscriptPosition, smallCapSize: Z.SmallCapSize }, me = (C = (_ = (p = (P = (W = V.Rendered) === null || W === void 0 ? void 0 : W.Shapes) === null || P === void 0 ? void 0 : P.Children) === null || p === void 0 ? void 0 : p[0]) === null || _ === void 0 ? void 0 : _.Cookie) === null || C === void 0 ? void 0 : C.Photoshop;
            me && (ne.shapeType = me.ShapeType === 1 ? "box" : "point", me.PointBase && (ne.pointBase = me.PointBase), me.BoxBounds && (ne.boxBounds = me.BoxBounds));
            const ae = V.ParagraphRun;
            ne.paragraphStyle = {}, ne.paragraphStyleRuns = [];
            for (let we = 0; we < ae.RunArray.length; we++) {
                const Fe = ae.RunArray[we], be = ae.RunLengthArray[we], xe = x(Fe.ParagraphSheet.Properties, Y);
                ne.paragraphStyleRuns.push({ length: be, style: xe });
            }
            for (let we = re; ne.paragraphStyleRuns.length && we > 0; we--)
                --ne.paragraphStyleRuns[ne.paragraphStyleRuns.length - 1].length === 0 && ne.paragraphStyleRuns.pop();
            A(ne.paragraphStyle, ne.paragraphStyleRuns, n), ne.paragraphStyleRuns.length || delete ne.paragraphStyleRuns;
            const ve = V.StyleRun;
            ne.style = {}, ne.styleRuns = [];
            for (let we = 0; we < ve.RunArray.length; we++) {
                const Fe = ve.RunLengthArray[we], be = N(ve.RunArray[we].StyleSheet.StyleSheetData, Y);
                be.font || (be.font = Y[0]), ne.styleRuns.push({ length: Fe, style: be });
            }
            for (let we = re; ne.styleRuns.length && we > 0; we--)
                --ne.styleRuns[ne.styleRuns.length - 1].length === 0 && ne.styleRuns.pop();
            return A(ne.style, ne.styleRuns, r), ne.styleRuns.length || delete ne.styleRuns, ne;
        }
        function D(I) {
            var T, W, P, p, _, C, V, Z, Y, oe, re, ne;
            const me = `${(I.text || "").replace(/\r?\n/g, "\r")}\r`, ae = [{ name: "AdobeInvisFont", script: 0, type: 0, synthetic: 0 }], ve = ((T = I.style) === null || T === void 0 ? void 0 : T.font) || ((P = (W = I.styleRuns) === null || W === void 0 ? void 0 : W.find(K => K.style.font)) === null || P === void 0 ? void 0 : P.style.font) || e, we = [], Fe = [], be = I.paragraphStyleRuns;
            if (be && be.length) {
                let K = me.length;
                for (const ue of be) {
                    let pe = Math.min(ue.length, K);
                    K -= pe, pe && (K === 1 && ue === be[be.length - 1] && (pe++, K--), Fe.push(pe), we.push({ ParagraphSheet: { DefaultStyleSheet: 0, Properties: z(Object.assign(Object.assign(Object.assign({}, i), I.paragraphStyle), ue.style), ae) }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }));
                }
                K && (Fe.push(K), we.push({ ParagraphSheet: { DefaultStyleSheet: 0, Properties: z(Object.assign(Object.assign({}, i), I.paragraphStyle), ae) }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }));
            }
            else
                for (let K = 0, ue = 0; K < me.length; K++)
                    me.charCodeAt(K) === 13 && (Fe.push(K - ue + 1), we.push({ ParagraphSheet: { DefaultStyleSheet: 0, Properties: z(Object.assign(Object.assign({}, i), I.paragraphStyle), ae) }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }), ue = K + 1);
            const xe = M(Object.assign(Object.assign({}, s), { font: ve }), ae), Ae = I.styleRuns || [{ length: me.length, style: I.style || {} }], De = [], Le = [];
            let se = me.length;
            for (const K of Ae) {
                let ue = Math.min(K.length, se);
                se -= ue, ue && (se === 1 && K === Ae[Ae.length - 1] && (ue++, se--), Le.push(ue), De.push({ StyleSheet: { StyleSheetData: M(Object.assign(Object.assign({ kerning: 0, autoKerning: !0, fillColor: { r: 0, g: 0, b: 0 } }, I.style), K.style), ae) } }));
            }
            se && Ae.length && (Le.push(se), De.push({ StyleSheet: { StyleSheetData: M(Object.assign({ kerning: 0, autoKerning: !0, fillColor: { r: 0, g: 0, b: 0 } }, I.style), ae) } }));
            const ge = Object.assign(Object.assign({}, o), I.gridInfo), Oe = I.orientation === "vertical" ? 2 : 0, Ee = I.orientation === "vertical" ? 1 : 0, Me = I.shapeType === "box" ? 1 : 0, Pe = { ShapeType: Me };
            Me === 0 ? Pe.PointBase = I.pointBase || [0, 0] : Pe.BoxBounds = I.boxBounds || [0, 0, 0, 0], Pe.Base = { ShapeType: Me, TransformPoint0: [1, 0], TransformPoint1: [0, 1], TransformPoint2: [0, 0] };
            const U = { KinsokuSet: [{ Name: "PhotoshopKinsokuHard", NoStart: "、。，．・：；？！ー―’”）〕］｝〉》」』】ヽヾゝゞ々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ゛゜?!)]},.:;℃℉¢％‰", NoEnd: "‘“（〔［｛〈《「『【([{￥＄£＠§〒＃", Keep: "―‥", Hanging: "、。.," }, { Name: "PhotoshopKinsokuSoft", NoStart: "、。，．・：；？！’”）〕］｝〉》」』】ヽヾゝゞ々", NoEnd: "‘“（〔［｛〈《「『【", Keep: "―‥", Hanging: "、。.," }], MojiKumiSet: [{ InternalName: "Photoshop6MojiKumiSet1" }, { InternalName: "Photoshop6MojiKumiSet2" }, { InternalName: "Photoshop6MojiKumiSet3" }, { InternalName: "Photoshop6MojiKumiSet4" }], TheNormalStyleSheet: 0, TheNormalParagraphSheet: 0, ParagraphSheetSet: [{ Name: "Normal RGB", DefaultStyleSheet: 0, Properties: z(Object.assign(Object.assign({}, i), I.paragraphStyle), ae) }], StyleSheetSet: [{ Name: "Normal RGB", StyleSheetData: xe }], FontSet: ae.map(K => ({ Name: K.name, Script: K.script || 0, FontType: K.type || 0, Synthetic: K.synthetic || 0 })), SuperscriptSize: (p = I.superscriptSize) !== null && p !== void 0 ? p : .583, SuperscriptPosition: (_ = I.superscriptPosition) !== null && _ !== void 0 ? _ : .333, SubscriptSize: (C = I.subscriptSize) !== null && C !== void 0 ? C : .583, SubscriptPosition: (V = I.subscriptPosition) !== null && V !== void 0 ? V : .333, SmallCapSize: (Z = I.smallCapSize) !== null && Z !== void 0 ? Z : .7 };
            return { EngineDict: { Editor: { Text: me }, ParagraphRun: { DefaultRunData: { ParagraphSheet: { DefaultStyleSheet: 0, Properties: {} }, Adjustments: { Axis: [1, 0, 1], XY: [0, 0] } }, RunArray: we, RunLengthArray: Fe, IsJoinable: 1 }, StyleRun: { DefaultRunData: { StyleSheet: { StyleSheetData: {} } }, RunArray: De, RunLengthArray: Le, IsJoinable: 2 }, GridInfo: { GridIsOn: !!ge.isOn, ShowGrid: !!ge.show, GridSize: (Y = ge.size) !== null && Y !== void 0 ? Y : 18, GridLeading: (oe = ge.leading) !== null && oe !== void 0 ? oe : 22, GridColor: u(ge.color), GridLeadingFillColor: u(ge.color), AlignLineHeightToGridFlags: !!ge.alignLineHeightToGridFlags }, AntiAlias: a.indexOf((re = I.antiAlias) !== null && re !== void 0 ? re : "sharp"), UseFractionalGlyphWidths: (ne = I.useFractionalGlyphWidths) !== null && ne !== void 0 ? ne : !0, Rendered: { Version: 1, Shapes: { WritingDirection: Oe, Children: [{ ShapeType: Me, Procession: Ee, Lines: { WritingDirection: Oe, Children: [] }, Cookie: { Photoshop: Pe } }] } } }, ResourceDict: Object.assign({}, U), DocumentResources: Object.assign({}, U) };
        }
        return hn;
    }
    var En = {}, fr;
    function Hs() {
        if (fr)
            return En;
        fr = 1, Object.defineProperty(En, "__esModule", { value: !0 }), En.decodeEngineData2 = a;
        const e = { 0: { uproot: !0, children: { 0: { name: "Type" }, 1: { name: "Values" } } } }, i = { 0: { name: "Font" }, 1: { name: "FontSize" }, 2: { name: "FauxBold" }, 3: { name: "FauxItalic" }, 4: { name: "AutoLeading" }, 5: { name: "Leading" }, 6: { name: "HorizontalScale" }, 7: { name: "VerticalScale" }, 8: { name: "Tracking" }, 9: { name: "BaselineShift" }, 11: { name: "Kerning?" }, 12: { name: "FontCaps" }, 13: { name: "FontBaseline" }, 15: { name: "Strikethrough?" }, 16: { name: "Underline?" }, 18: { name: "Ligatures" }, 19: { name: "DLigatures" }, 23: { name: "Fractions" }, 24: { name: "Ordinals" }, 28: { name: "StylisticAlternates" }, 30: { name: "OldStyle?" }, 35: { name: "BaselineDirection" }, 38: { name: "Language" }, 52: { name: "NoBreak" }, 53: { name: "FillColor", children: e }, 54: { name: "StrokeColor", children: e }, 55: { children: { 99: { uproot: !0 } } }, 79: { children: e } }, s = { 0: { name: "Justification" }, 1: { name: "FirstLineIndent" }, 2: { name: "StartIndent" }, 3: { name: "EndIndent" }, 4: { name: "SpaceBefore" }, 5: { name: "SpaceAfter" }, 7: { name: "AutoLeading" }, 9: { name: "AutoHyphenate" }, 10: { name: "HyphenatedWordSize" }, 11: { name: "PreHyphen" }, 12: { name: "PostHyphen" }, 13: { name: "ConsecutiveHyphens?" }, 14: { name: "Zone" }, 15: { name: "HypenateCapitalizedWords" }, 17: { name: "WordSpacing" }, 18: { name: "LetterSpacing" }, 19: { name: "GlyphSpacing" }, 32: { name: "StyleSheet", children: i } }, o = { name: "StyleSheetData", children: i }, n = { 0: { name: "ResourceDict", children: { 1: { name: "FontSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 2: { name: "FontType" } } } } } } } } }, 2: { name: "2", children: {} }, 3: { name: "MojiKumiSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "InternalName" } } } } } } }, 4: { name: "KinsokuSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 5: { uproot: !0, children: { 0: { name: "NoStart" }, 1: { name: "NoEnd" }, 2: { name: "Keep" }, 3: { name: "Hanging" }, 4: { name: "Name" } } } } } } } } }, 5: { name: "StyleSheetSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 6: o } } } } } }, 6: { name: "ParagraphSheetSet", children: { 0: { uproot: !0, children: { 0: { uproot: !0, children: { 0: { name: "Name" }, 5: { name: "Properties", children: s }, 6: { name: "DefaultStyleSheet" } } } } } } }, 8: { name: "TextFrameSet", children: { 0: { uproot: !0, children: { 0: { name: "path", children: { 0: { name: "name" }, 1: { name: "bezierCurve", children: { 0: { name: "controlPoints" } } }, 2: { name: "data", children: { 0: { name: "type" }, 1: { name: "orientation" }, 2: { name: "frameMatrix" }, 4: { name: "4" }, 6: { name: "textRange" }, 7: { name: "rowGutter" }, 8: { name: "columnGutter" }, 9: { name: "9" }, 10: { name: "baselineAlignment", children: { 0: { name: "flag" }, 1: { name: "min" } } }, 11: { name: "pathData", children: { 1: { name: "1" }, 0: { name: "reversed" }, 2: { name: "2" }, 3: { name: "3" }, 4: { name: "spacing" }, 5: { name: "5" }, 6: { name: "6" }, 7: { name: "7" }, 18: { name: "18" } } }, 12: { name: "12" }, 13: { name: "13" } } }, 3: { name: "3" }, 97: { name: "uuid" } } } } } } }, 9: { name: "Predefined", children: { 0: { children: { 0: { uproot: !0 } } }, 1: { children: { 0: { uproot: !0 } } } } } } }, 1: { name: "EngineDict", children: { 0: { name: "0", children: { 3: { name: "SuperscriptSize" }, 4: { name: "SuperscriptPosition" }, 5: { name: "SubscriptSize" }, 6: { name: "SubscriptPosition" }, 7: { name: "SmallCapSize" }, 8: { name: "UseFractionalGlyphWidths" }, 15: { children: { 0: { uproot: !0 } } } } }, 1: { name: "Editors?", children: { 0: { name: "Editor", children: { 0: { name: "Text" }, 5: { name: "ParagraphRun", children: { 0: { name: "RunArray", children: { 0: { name: "ParagraphSheet", children: { 0: { uproot: !0, children: { 0: { name: "0" }, 5: { name: "5", children: s }, 6: { name: "6" } } } } }, 1: { name: "RunLength" } } } } }, 6: { name: "StyleRun", children: { 0: { name: "RunArray", children: { 0: { name: "StyleSheet", children: { 0: { uproot: !0, children: { 6: o } } } }, 1: { name: "RunLength" } } } } } } }, 1: { name: "FontVectorData ???" } } }, 2: { name: "StyleSheet", children: i }, 3: { name: "ParagraphSheet", children: s } } } };
        function r(l, h) {
            var c, u;
            if (l === null)
                return l;
            if (Array.isArray(l))
                return l.map(d => r(d, h));
            if (typeof l != "object")
                return l;
            let f = {};
            for (const d of Object.keys(l))
                if (h[d])
                    if (h[d].uproot) {
                        d !== "99" && (f = r(l[d], (c = h[d].children) !== null && c !== void 0 ? c : {})), l[99] && (f._type = l[99]);
                        break;
                    }
                    else
                        f[h[d].name || d] = r(l[d], (u = h[d].children) !== null && u !== void 0 ? u : {});
                else
                    d === "99" ? f._type = l[d] : f[d] = r(l[d], {});
            return f;
        }
        function a(l) { return r(l, n); }
        return En;
    }
    var ur;
    function oi() {
        return ur || (ur = 1, (function (e) {
            Object.defineProperty(e, "__esModule", { value: !0 }), e.booleanOperations = e.infoHandlersMap = e.infoHandlers = void 0, e.readBezierKnot = x, e.readVectorMask = z, e.hasMultiEffects = de;
            const i = ii(), s = zs(), o = Wt(), n = qt(), r = pn(), a = si(), l = Vs(), h = Gs(), c = Hs(), u = "abcdefghijklmnopqrstuvwxyz";
            e.infoHandlers = [], e.infoHandlersMap = {};
            function f(t, y, b, O) { const B = { key: t, has: y, read: b, write: O }; e.infoHandlers.push(B), e.infoHandlersMap[B.key] = B; }
            function d(t, y) { e.infoHandlersMap[t] = e.infoHandlersMap[y]; }
            function m(t) { return y => y[t] !== void 0; }
            function k(t) {
                if ((0, n.readUint32)(t))
                    throw new Error(`Resource size above 4 GB limit at ${t.offset.toString(16)}`);
                return (0, n.readUint32)(t);
            }
            function S(t, y) { (0, r.writeUint32)(t, 0), (0, r.writeUint32)(t, y); }
            f("TySh", m("text"), (t, y, b) => {
                if ((0, n.readInt16)(t) !== 1)
                    throw new Error("Invalid TySh version");
                const O = [];
                for (let ce = 0; ce < 6; ce++)
                    O.push((0, n.readFloat64)(t));
                if ((0, n.readInt16)(t) !== 50)
                    throw new Error("Invalid TySh text version");
                const B = (0, a.readVersionAndDescriptor)(t);
                if ((0, n.readInt16)(t) !== 1)
                    throw new Error("Invalid TySh warp version");
                const J = (0, a.readVersionAndDescriptor)(t);
                if (y.text = { transform: O, left: (0, n.readFloat32)(t), top: (0, n.readFloat32)(t), right: (0, n.readFloat32)(t), bottom: (0, n.readFloat32)(t), text: B["Txt "].replace(/\r/g, `
`), index: B.TextIndex || 0, gridding: a.textGridding.decode(B.textGridding), antiAlias: a.Annt.decode(B.AntA), orientation: a.Ornt.decode(B.Ornt), warp: { style: a.warpStyle.decode(J.warpStyle), value: J.warpValue || 0, perspective: J.warpPerspective || 0, perspectiveOther: J.warpPerspectiveOther || 0, rotate: a.Ornt.decode(J.warpRotate) } }, B.bounds && (y.text.bounds = (0, a.descBoundsToBounds)(B.bounds)), B.boundingBox && (y.text.boundingBox = (0, a.descBoundsToBounds)(B.boundingBox)), B.EngineData) {
                    const ce = (0, l.parseEngineData)(B.EngineData), F = (0, h.decodeEngineData)(ce);
                    y.text = Object.assign(Object.assign({}, y.text), F);
                }
                (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.text, O = b.warp || {}, B = b.transform || [1, 0, 0, 1, 0, 0], J = Object.assign(Object.assign(Object.assign({ "Txt ": (b.text || "").replace(/\r?\n/g, "\r"), textGridding: a.textGridding.encode(b.gridding), Ornt: a.Ornt.encode(b.orientation), AntA: a.Annt.encode(b.antiAlias) }, b.bounds ? { bounds: (0, a.boundsToDescBounds)(b.bounds) } : {}), b.boundingBox ? { boundingBox: (0, a.boundsToDescBounds)(b.boundingBox) } : {}), { TextIndex: b.index || 0, EngineData: (0, l.serializeEngineData)((0, h.encodeEngineData)(b)) });
                (0, r.writeInt16)(t, 1);
                for (let ce = 0; ce < 6; ce++)
                    (0, r.writeFloat64)(t, B[ce]);
                (0, r.writeInt16)(t, 50), (0, a.writeVersionAndDescriptor)(t, "", "TxLr", J, "text"), (0, r.writeInt16)(t, 1), (0, a.writeVersionAndDescriptor)(t, "", "warp", D(O)), (0, r.writeFloat32)(t, b.left), (0, r.writeFloat32)(t, b.top), (0, r.writeFloat32)(t, b.right), (0, r.writeFloat32)(t, b.bottom);
            }), f("SoCo", t => t.vectorFill !== void 0 && t.vectorStroke === void 0 && t.vectorFill.type === "color", (t, y) => { const b = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(b); }, (t, y) => { const { descriptor: b } = (0, a.serializeVectorContent)(y.vectorFill); (0, a.writeVersionAndDescriptor)(t, "", "null", b); }), f("GdFl", t => t.vectorFill !== void 0 && t.vectorStroke === void 0 && (t.vectorFill.type === "solid" || t.vectorFill.type === "noise"), (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(O), (0, n.skipBytes)(t, b()); }, (t, y) => { const { descriptor: b } = (0, a.serializeVectorContent)(y.vectorFill); (0, a.writeVersionAndDescriptor)(t, "", "null", b); }), f("PtFl", t => t.vectorFill !== void 0 && t.vectorStroke === void 0 && t.vectorFill.type === "pattern", (t, y) => { const b = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(b); }, (t, y) => { const { descriptor: b } = (0, a.serializeVectorContent)(y.vectorFill); (0, a.writeVersionAndDescriptor)(t, "", "null", b); }), f("vscg", t => t.vectorFill !== void 0 && t.vectorStroke !== void 0, (t, y, b) => { (0, n.readSignature)(t); const O = (0, a.readVersionAndDescriptor)(t); y.vectorFill = (0, a.parseVectorContent)(O), (0, n.skipBytes)(t, b()); }, (t, y) => { const { descriptor: b, key: O } = (0, a.serializeVectorContent)(y.vectorFill); (0, r.writeSignature)(t, O), (0, a.writeVersionAndDescriptor)(t, "", "null", b); });
            function x(t, y, b) { const O = (0, n.readFixedPointPath32)(t) * b, B = (0, n.readFixedPointPath32)(t) * y, J = (0, n.readFixedPointPath32)(t) * b, ce = (0, n.readFixedPointPath32)(t) * y, F = (0, n.readFixedPointPath32)(t) * b, Q = (0, n.readFixedPointPath32)(t) * y; return [B, O, ce, J, Q, F]; }
            function N(t, y, b, O) { (0, r.writeFixedPointPath32)(t, y[1] / O), (0, r.writeFixedPointPath32)(t, y[0] / b), (0, r.writeFixedPointPath32)(t, y[3] / O), (0, r.writeFixedPointPath32)(t, y[2] / b), (0, r.writeFixedPointPath32)(t, y[5] / O), (0, r.writeFixedPointPath32)(t, y[4] / b); }
            e.booleanOperations = ["exclude", "combine", "subtract", "intersect"];
            function z(t, y, b, O, B) {
                const J = t.offset + B, ce = y.paths;
                let F;
                for (; J - t.offset >= 26;) {
                    const Q = (0, n.readUint16)(t);
                    switch (Q) {
                        case 0:
                        case 3: {
                            (0, n.readUint16)(t);
                            const w = (0, n.readInt16)(t), G = (0, n.readUint16)(t);
                            (0, n.skipBytes)(t, 18), F = { open: Q === 3, knots: [], fillRule: G === 2 ? "non-zero" : "even-odd" }, w !== -1 && (F.operation = e.booleanOperations[w]), ce.push(F);
                            break;
                        }
                        case 1:
                        case 2:
                        case 4:
                        case 5:
                            F.knots.push({ linked: Q === 1 || Q === 4, points: x(t, b, O) });
                            break;
                        case 6:
                            (0, n.skipBytes)(t, 24);
                            break;
                        case 7: {
                            const w = (0, n.readFixedPointPath32)(t), G = (0, n.readFixedPointPath32)(t), H = (0, n.readFixedPointPath32)(t), q = (0, n.readFixedPointPath32)(t), j = (0, n.readFixedPointPath32)(t);
                            (0, n.skipBytes)(t, 4), y.clipboard = { top: w, left: G, bottom: H, right: q, resolution: j };
                            break;
                        }
                        case 8:
                            y.fillStartsWithAllPixels = !!(0, n.readUint16)(t), (0, n.skipBytes)(t, 22);
                            break;
                        default: throw new Error("Invalid vmsk section");
                    }
                }
                return ce;
            }
            f("vmsk", m("vectorMask"), (t, y, b, { width: O, height: B }) => {
                if ((0, n.readUint32)(t) !== 3)
                    throw new Error("Invalid vmsk version");
                y.vectorMask = { paths: [] };
                const J = y.vectorMask, ce = (0, n.readUint32)(t);
                J.invert = (ce & 1) !== 0, J.notLink = (ce & 2) !== 0, J.disable = (ce & 4) !== 0, z(t, J, O, B, b()), (0, n.skipBytes)(t, b());
            }, (t, y, { width: b, height: O }) => {
                const B = y.vectorMask, J = (B.invert ? 1 : 0) | (B.notLink ? 2 : 0) | (B.disable ? 4 : 0);
                (0, r.writeUint32)(t, 3), (0, r.writeUint32)(t, J), (0, r.writeUint16)(t, 6), (0, r.writeZeros)(t, 24);
                const ce = B.clipboard;
                ce && ((0, r.writeUint16)(t, 7), (0, r.writeFixedPointPath32)(t, ce.top), (0, r.writeFixedPointPath32)(t, ce.left), (0, r.writeFixedPointPath32)(t, ce.bottom), (0, r.writeFixedPointPath32)(t, ce.right), (0, r.writeFixedPointPath32)(t, ce.resolution), (0, r.writeZeros)(t, 4)), (0, r.writeUint16)(t, 8), (0, r.writeUint16)(t, B.fillStartsWithAllPixels ? 1 : 0), (0, r.writeZeros)(t, 22);
                for (const F of B.paths) {
                    (0, r.writeUint16)(t, F.open ? 3 : 0), (0, r.writeUint16)(t, F.knots.length), (0, r.writeUint16)(t, F.operation ? e.booleanOperations.indexOf(F.operation) : -1), (0, r.writeUint16)(t, F.fillRule === "non-zero" ? 2 : 1), (0, r.writeZeros)(t, 18);
                    const Q = F.open ? 4 : 1, w = F.open ? 5 : 2;
                    for (const { linked: G, points: H } of F.knots)
                        (0, r.writeUint16)(t, G ? Q : w), N(t, H, b, O);
                }
            }), d("vsms", "vmsk"), f("vowv", m("vowv"), (t, y) => { y.vowv = (0, n.readUint32)(t); }, (t, y) => { (0, r.writeUint32)(t, y.vowv); }), f("vogk", m("vectorOrigination"), (t, y, b) => {
                if ((0, n.readInt32)(t) !== 1)
                    throw new Error("Invalid vogk version");
                const O = (0, a.readVersionAndDescriptor)(t);
                y.vectorOrigination = { keyDescriptorList: [] };
                for (const B of O.keyDescriptorList) {
                    const J = {};
                    B.keyShapeInvalidated != null && (J.keyShapeInvalidated = B.keyShapeInvalidated), B.keyOriginType != null && (J.keyOriginType = B.keyOriginType), B.keyOriginResolution != null && (J.keyOriginResolution = B.keyOriginResolution), B.keyOriginShapeBBox && (J.keyOriginShapeBoundingBox = { top: (0, a.parseUnitsOrNumber)(B.keyOriginShapeBBox["Top "]), left: (0, a.parseUnitsOrNumber)(B.keyOriginShapeBBox.Left), bottom: (0, a.parseUnitsOrNumber)(B.keyOriginShapeBBox.Btom), right: (0, a.parseUnitsOrNumber)(B.keyOriginShapeBBox.Rght) });
                    const ce = B.keyOriginRRectRadii;
                    ce && (J.keyOriginRRectRadii = { topRight: (0, a.parseUnits)(ce.topRight), topLeft: (0, a.parseUnits)(ce.topLeft), bottomLeft: (0, a.parseUnits)(ce.bottomLeft), bottomRight: (0, a.parseUnits)(ce.bottomRight) });
                    const F = B.keyOriginBoxCorners;
                    F && (J.keyOriginBoxCorners = [{ x: F.rectangleCornerA.Hrzn, y: F.rectangleCornerA.Vrtc }, { x: F.rectangleCornerB.Hrzn, y: F.rectangleCornerB.Vrtc }, { x: F.rectangleCornerC.Hrzn, y: F.rectangleCornerC.Vrtc }, { x: F.rectangleCornerD.Hrzn, y: F.rectangleCornerD.Vrtc }]);
                    const Q = B.Trnf;
                    Q && (J.transform = [Q.xx, Q.xy, Q.yx, Q.yy, Q.tx, Q.ty]), y.vectorOrigination.keyDescriptorList.push(J);
                }
                (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.vectorOrigination, O = { keyDescriptorList: [] };
                for (let B = 0; B < b.keyDescriptorList.length; B++) {
                    const J = b.keyDescriptorList[B];
                    O.keyDescriptorList.push({});
                    const ce = O.keyDescriptorList[O.keyDescriptorList.length - 1];
                    J.keyOriginType != null && (ce.keyOriginType = J.keyOriginType), J.keyOriginResolution != null && (ce.keyOriginResolution = J.keyOriginResolution);
                    const F = J.keyOriginRRectRadii;
                    F && (ce.keyOriginRRectRadii = { unitValueQuadVersion: 1, topRight: (0, a.unitsValue)(F.topRight, "topRight"), topLeft: (0, a.unitsValue)(F.topLeft, "topLeft"), bottomLeft: (0, a.unitsValue)(F.bottomLeft, "bottomLeft"), bottomRight: (0, a.unitsValue)(F.bottomRight, "bottomRight") });
                    const Q = J.keyOriginShapeBoundingBox;
                    Q && (ce.keyOriginShapeBBox = { unitValueQuadVersion: 1, "Top ": (0, a.unitsValue)(Q.top, "top"), Left: (0, a.unitsValue)(Q.left, "left"), Btom: (0, a.unitsValue)(Q.bottom, "bottom"), Rght: (0, a.unitsValue)(Q.right, "right") });
                    const w = J.keyOriginBoxCorners;
                    w && w.length === 4 && (ce.keyOriginBoxCorners = { rectangleCornerA: { Hrzn: w[0].x, Vrtc: w[0].y }, rectangleCornerB: { Hrzn: w[1].x, Vrtc: w[1].y }, rectangleCornerC: { Hrzn: w[2].x, Vrtc: w[2].y }, rectangleCornerD: { Hrzn: w[3].x, Vrtc: w[3].y } });
                    const G = J.transform;
                    G && G.length === 6 && (ce.Trnf = { xx: G[0], xy: G[1], yx: G[2], yy: G[3], tx: G[4], ty: G[5] }), J.keyShapeInvalidated != null && (ce.keyShapeInvalidated = J.keyShapeInvalidated), ce.keyOriginIndex = B;
                }
                (0, r.writeInt32)(t, 1), (0, a.writeVersionAndDescriptor)(t, "", "null", O);
            }), f("lmfx", t => t.effects !== void 0 && de(t.effects), (t, y, b) => {
                if ((0, n.readUint32)(t) !== 0)
                    throw new Error("Invalid lmfx version");
                const B = (0, a.readVersionAndDescriptor)(t);
                y.effects = (0, a.parseEffects)(B, !!t.logMissingFeatures), (0, n.skipBytes)(t, b());
            }, (t, y, b, O) => { const B = (0, a.serializeEffects)(y.effects, !!O.logMissingFeatures, !0); (0, r.writeUint32)(t, 0), (0, a.writeVersionAndDescriptor)(t, "", "null", B); }), f("lrFX", m("effects"), (t, y, b) => { y.effects || (y.effects = (0, s.readEffects)(t)), (0, n.skipBytes)(t, b()); }, (t, y) => { (0, s.writeEffects)(t, y.effects); }), f("luni", m("name"), (t, y, b) => {
                if (b() > 4) {
                    const O = (0, n.readUint32)(t);
                    b() >= O * 2 ? y.name = (0, n.readUnicodeStringWithLength)(t, O) : t.logDevFeatures && t.log("name in luni section is too long");
                }
                else
                    t.logDevFeatures && t.log("empty luni section");
                (0, n.skipBytes)(t, b());
            }, (t, y) => { (0, r.writeUnicodeString)(t, y.name); }), f("lnsr", m("nameSource"), (t, y) => y.nameSource = (0, n.readSignature)(t), (t, y) => (0, r.writeSignature)(t, y.nameSource)), f("lyid", m("id"), (t, y) => { y.id = (0, n.readUint32)(t); }, (t, y, b, O) => {
                let B = y.id;
                for (; O.layerIds.has(B);)
                    B += 100;
                (0, r.writeUint32)(t, B), O.layerIds.add(B), O.layerToId.set(y, B);
            }), f("lsct", m("sectionDivider"), (t, y, b) => { y.sectionDivider = { type: (0, n.readUint32)(t) }, b() && ((0, n.checkSignature)(t, "8BIM"), y.sectionDivider.key = (0, n.readSignature)(t)), b() && (y.sectionDivider.subType = (0, n.readUint32)(t)); }, (t, y) => { (0, r.writeUint32)(t, y.sectionDivider.type), y.sectionDivider.key && ((0, r.writeSignature)(t, "8BIM"), (0, r.writeSignature)(t, y.sectionDivider.key), y.sectionDivider.subType !== void 0 && (0, r.writeUint32)(t, y.sectionDivider.subType)); }), d("lsdk", "lsct"), f("clbl", m("blendClippendElements"), (t, y) => { y.blendClippendElements = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, r.writeUint8)(t, y.blendClippendElements ? 1 : 0), (0, r.writeZeros)(t, 3); }), f("infx", m("blendInteriorElements"), (t, y) => { y.blendInteriorElements = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, r.writeUint8)(t, y.blendInteriorElements ? 1 : 0), (0, r.writeZeros)(t, 3); }), f("knko", m("knockout"), (t, y) => { y.knockout = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, r.writeUint8)(t, y.knockout ? 1 : 0), (0, r.writeZeros)(t, 3); }), f("lmgm", m("layerMaskAsGlobalMask"), (t, y) => { y.layerMaskAsGlobalMask = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, r.writeUint8)(t, y.layerMaskAsGlobalMask ? 1 : 0), (0, r.writeZeros)(t, 3); }), f("lspf", m("protected"), (t, y) => { const b = (0, n.readUint32)(t); y.protected = { transparency: (b & 1) !== 0, composite: (b & 2) !== 0, position: (b & 4) !== 0 }, b & 8 && (y.protected.artboards = !0); }, (t, y) => { const b = (y.protected.transparency ? 1 : 0) | (y.protected.composite ? 2 : 0) | (y.protected.position ? 4 : 0) | (y.protected.artboards ? 8 : 0); (0, r.writeUint32)(t, b); }), f("lclr", m("layerColor"), (t, y) => { const b = (0, n.readUint16)(t); (0, n.skipBytes)(t, 6), y.layerColor = o.layerColors[b]; }, (t, y) => { const b = o.layerColors.indexOf(y.layerColor); (0, r.writeUint16)(t, b === -1 ? 0 : b), (0, r.writeZeros)(t, 6); }), f("shmd", t => t.timestamp !== void 0 || t.animationFrames !== void 0 || t.animationFrameFlags !== void 0 || t.timeline !== void 0 || t.comps !== void 0, (t, y, b) => {
                const O = (0, n.readUint32)(t);
                for (let B = 0; B < O; B++) {
                    (0, n.checkSignature)(t, "8BIM");
                    const J = (0, n.readSignature)(t);
                    (0, n.readUint8)(t), (0, n.skipBytes)(t, 3), (0, n.readSection)(t, 1, ce => {
                        if (J === "cust") {
                            const F = (0, a.readVersionAndDescriptor)(t);
                            F.layerTime !== void 0 && (y.timestamp = F.layerTime);
                        }
                        else if (J === "mlst") {
                            const F = (0, a.readVersionAndDescriptor)(t);
                            y.animationFrames = [];
                            for (let Q = 0; Q < F.LaSt.length; Q++) {
                                const w = F.LaSt[Q], G = { frames: w.FrLs };
                                w.enab !== void 0 && (G.enable = w.enab), w.Ofst && (G.offset = (0, a.horzVrtcToXY)(w.Ofst)), w.FXRf && (G.referencePoint = (0, a.horzVrtcToXY)(w.FXRf)), w.Lefx && (G.effects = (0, a.parseEffects)(w.Lefx, !!t.logMissingFeatures)), w.blendOptions && w.blendOptions.Opct && (G.opacity = (0, a.parsePercent)(w.blendOptions.Opct)), y.animationFrames.push(G);
                            }
                        }
                        else if (J === "mdyn") {
                            (0, n.readUint16)(t);
                            const F = (0, n.readUint8)(t), Q = (0, n.readUint8)(t);
                            y.animationFrameFlags = { propagateFrameOne: !F, unifyLayerPosition: (Q & 1) !== 0, unifyLayerStyle: (Q & 2) !== 0, unifyLayerVisibility: (Q & 4) !== 0 };
                        }
                        else if (J === "tmln") {
                            const F = (0, a.readVersionAndDescriptor)(t), Q = F.timeScope, w = { start: (0, a.frac)(Q.Strt), duration: (0, a.frac)(Q.duration), inTime: (0, a.frac)(Q.inTime), outTime: (0, a.frac)(Q.outTime), autoScope: F.autoScope, audioLevel: F.audioLevel };
                            F.trackList && (w.tracks = (0, a.parseTrackList)(F.trackList, !!t.logMissingFeatures)), y.timeline = w;
                        }
                        else if (J === "cmls") {
                            const F = (0, a.readVersionAndDescriptor)(t);
                            y.comps = { settings: [] }, F.origFXRefPoint && (y.comps.originalEffectsReferencePoint = { x: F.origFXRefPoint.Hrzn, y: F.origFXRefPoint.Vrtc });
                            for (const Q of F.layerSettings) {
                                y.comps.settings.push({ compList: Q.compList });
                                const w = y.comps.settings[y.comps.settings.length - 1];
                                "enab" in Q && (w.enabled = Q.enab), Q.Ofst && (w.offset = { x: Q.Ofst.Hrzn, y: Q.Ofst.Vrtc }), Q.FXRefPoint && (w.effectsReferencePoint = { x: Q.FXRefPoint.Hrzn, y: Q.FXRefPoint.Vrtc });
                            }
                        }
                        else
                            J === "extn" && (0, a.readVersionAndDescriptor)(t), t.logMissingFeatures && t.log('Unhandled "shmd" section key', J);
                        (0, n.skipBytes)(t, ce());
                    });
                }
                (0, n.skipBytes)(t, b());
            }, (t, y, b, O) => {
                const { animationFrames: B, animationFrameFlags: J, timestamp: ce, timeline: F, comps: Q } = y;
                let w = 0;
                B && w++, J && w++, F && w++, ce !== void 0 && w++, Q && w++, (0, r.writeUint32)(t, w), B && ((0, r.writeSignature)(t, "8BIM"), (0, r.writeSignature)(t, "mlst"), (0, r.writeUint8)(t, 0), (0, r.writeZeros)(t, 3), (0, r.writeSection)(t, 2, () => {
                    var G;
                    const H = { LaID: (G = y.id) !== null && G !== void 0 ? G : 0, LaSt: [] };
                    for (let q = 0; q < B.length; q++) {
                        const j = B[q], fe = {};
                        j.enable !== void 0 && (fe.enab = j.enable), fe.FrLs = j.frames, j.offset && (fe.Ofst = (0, a.xyToHorzVrtc)(j.offset)), j.referencePoint && (fe.FXRf = (0, a.xyToHorzVrtc)(j.referencePoint)), j.effects && (fe.Lefx = (0, a.serializeEffects)(j.effects, !1, !1)), j.opacity !== void 0 && (fe.blendOptions = { Opct: (0, a.unitsPercent)(j.opacity) }), H.LaSt.push(fe);
                    }
                    (0, a.writeVersionAndDescriptor)(t, "", "null", H);
                }, !0)), J && ((0, r.writeSignature)(t, "8BIM"), (0, r.writeSignature)(t, "mdyn"), (0, r.writeUint8)(t, 0), (0, r.writeZeros)(t, 3), (0, r.writeSection)(t, 2, () => { (0, r.writeUint16)(t, 0), (0, r.writeUint8)(t, J.propagateFrameOne ? 0 : 15), (0, r.writeUint8)(t, (J.unifyLayerPosition ? 1 : 0) | (J.unifyLayerStyle ? 2 : 0) | (J.unifyLayerVisibility ? 4 : 0)); })), F && ((0, r.writeSignature)(t, "8BIM"), (0, r.writeSignature)(t, "tmln"), (0, r.writeUint8)(t, 0), (0, r.writeZeros)(t, 3), (0, r.writeSection)(t, 2, () => {
                    const G = { Vrsn: 1, timeScope: { Vrsn: 1, Strt: F.start, duration: F.duration, inTime: F.inTime, outTime: F.outTime }, autoScope: F.autoScope, audioLevel: F.audioLevel };
                    F.tracks && (G.trackList = (0, a.serializeTrackList)(F.tracks));
                    const H = O.layerToId.get(y) || y.id;
                    if (!H)
                        throw new Error("You need to provide layer.id value whan writing document with animations");
                    G.LyrI = H, (0, a.writeVersionAndDescriptor)(t, "", "null", G, "anim");
                }, !0)), ce !== void 0 && ((0, r.writeSignature)(t, "8BIM"), (0, r.writeSignature)(t, "cust"), (0, r.writeUint8)(t, 0), (0, r.writeZeros)(t, 3), (0, r.writeSection)(t, 2, () => { const G = { layerTime: ce }; (0, a.writeVersionAndDescriptor)(t, "", "metadata", G); }, !0)), Q && ((0, r.writeSignature)(t, "8BIM"), (0, r.writeSignature)(t, "cmls"), (0, r.writeUint8)(t, 0), (0, r.writeZeros)(t, 3), (0, r.writeSection)(t, 2, () => {
                    const G = O.layerToId.get(y) || y.id;
                    if (!G)
                        throw new Error("You need to provide layer.id value whan writing document with layer comps");
                    const H = {};
                    Q.originalEffectsReferencePoint && (H.origFXRefPoint = { Hrzn: Q.originalEffectsReferencePoint.x, Vrtc: Q.originalEffectsReferencePoint.y }), H.LyrI = G, H.layerSettings = [];
                    for (const q of Q.settings) {
                        const j = {};
                        q.enabled !== void 0 && (j.enab = q.enabled), q.offset && (j.Ofst = { Hrzn: q.offset.x, Vrtc: q.offset.y }), q.effectsReferencePoint && (j.FXRefPoint = { Hrzn: q.effectsReferencePoint.x, Vrtc: q.effectsReferencePoint.y }), j.compList = q.compList, H.layerSettings.push(j);
                    }
                    (0, a.writeVersionAndDescriptor)(t, "", "null", H);
                }, !0));
            }), f("PxSc", () => !1, (t, y) => { const b = (0, a.readVersionAndDescriptor)(t, !0); b.pixelSourceType === 1986285651 ? y.pixelSource = { type: "vdPS", origin: { x: b.origin.Hrzn, y: b.origin.Vrtc }, interpretation: { interpretAlpha: b.interpretation.interpretAlpha.split(".")[1], profile: b.interpretation.profile }, frameReader: { type: "QTFR", link: { name: b.frameReader["Lnk "]["Nm  "], fullPath: b.frameReader["Lnk "].fullPath, originalPath: b.frameReader["Lnk "].originalPath, relativePath: b.frameReader["Lnk "].relPath, alias: b.frameReader["Lnk "].alis }, mediaDescriptor: b.frameReader.mediaDescriptor }, showAlteredVideo: b.showAlteredVideo } : t.log("Unknown pixelSourceType"); }, (t, y) => { const b = y.pixelSource, O = { _name: "", _classID: "PixelSource", pixelSourceType: 1986285651, descVersion: 1, origin: { Hrzn: b.origin.x, Vrtc: b.origin.y }, interpretation: { _name: "", _classID: "footageInterpretation", Vrsn: 1, interpretAlpha: `alphaInterpretation.${b.interpretation.interpretAlpha}`, profile: b.interpretation.profile }, frameReader: { _name: "", _classID: "FrameReader", frameReaderType: 1364477522, descVersion: 1, "Lnk ": { _name: "", _classID: "ExternalFileLink", descVersion: 2, "Nm  ": b.frameReader.link.name, fullPath: b.frameReader.link.fullPath, originalPath: b.frameReader.link.originalPath, alis: b.frameReader.link.alias, relPath: b.frameReader.link.relativePath }, mediaDescriptor: b.frameReader.mediaDescriptor }, showAlteredVideo: b.showAlteredVideo }; (0, a.writeVersionAndDescriptor)(t, "", "PixelSource", O); }), f("vstk", m("vectorStroke"), (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t); y.vectorStroke = { strokeEnabled: O.strokeEnabled, fillEnabled: O.fillEnabled, lineWidth: (0, a.parseUnits)(O.strokeStyleLineWidth), lineDashOffset: (0, a.parseUnits)(O.strokeStyleLineDashOffset), miterLimit: O.strokeStyleMiterLimit, lineCapType: a.strokeStyleLineCapType.decode(O.strokeStyleLineCapType), lineJoinType: a.strokeStyleLineJoinType.decode(O.strokeStyleLineJoinType), lineAlignment: a.strokeStyleLineAlignment.decode(O.strokeStyleLineAlignment), scaleLock: O.strokeStyleScaleLock, strokeAdjust: O.strokeStyleStrokeAdjust, lineDashSet: O.strokeStyleLineDashSet.map(a.parseUnits), blendMode: a.BlnM.decode(O.strokeStyleBlendMode), opacity: (0, a.parsePercent)(O.strokeStyleOpacity), content: (0, a.parseVectorContent)(O.strokeStyleContent), resolution: O.strokeStyleResolution }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b, O, B; const J = y.vectorStroke, ce = { strokeStyleVersion: 2, strokeEnabled: !!J.strokeEnabled, fillEnabled: !!J.fillEnabled, strokeStyleLineWidth: J.lineWidth || { value: 3, units: "Points" }, strokeStyleLineDashOffset: J.lineDashOffset || { value: 0, units: "Points" }, strokeStyleMiterLimit: (b = J.miterLimit) !== null && b !== void 0 ? b : 100, strokeStyleLineCapType: a.strokeStyleLineCapType.encode(J.lineCapType), strokeStyleLineJoinType: a.strokeStyleLineJoinType.encode(J.lineJoinType), strokeStyleLineAlignment: a.strokeStyleLineAlignment.encode(J.lineAlignment), strokeStyleScaleLock: !!J.scaleLock, strokeStyleStrokeAdjust: !!J.strokeAdjust, strokeStyleLineDashSet: J.lineDashSet || [], strokeStyleBlendMode: a.BlnM.encode(J.blendMode), strokeStyleOpacity: (0, a.unitsPercent)((O = J.opacity) !== null && O !== void 0 ? O : 1), strokeStyleContent: (0, a.serializeVectorContent)(J.content || { type: "color", color: { r: 0, g: 0, b: 0 } }).descriptor, strokeStyleResolution: (B = J.resolution) !== null && B !== void 0 ? B : 72 }; (0, a.writeVersionAndDescriptor)(t, "", "strokeStyle", ce); }), f("artb", m("artboard"), (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t), B = O.artboardRect; y.artboard = { rect: { top: B["Top "], left: B.Left, bottom: B.Btom, right: B.Rght }, guideIndices: O.guideIndeces, presetName: O.artboardPresetName, color: (0, a.parseColor)(O["Clr "]), backgroundType: O.artboardBackgroundType }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const O = y.artboard, B = O.rect, J = { artboardRect: { "Top ": B.top, Left: B.left, Btom: B.bottom, Rght: B.right }, guideIndeces: O.guideIndices || [], artboardPresetName: O.presetName || "", "Clr ": (0, a.serializeColor)(O.color), artboardBackgroundType: (b = O.backgroundType) !== null && b !== void 0 ? b : 1 }; (0, a.writeVersionAndDescriptor)(t, "", "artboard", J); }), f("sn2P", m("usingAlignedRendering"), (t, y) => y.usingAlignedRendering = !!(0, n.readUint32)(t), (t, y) => (0, r.writeUint32)(t, y.usingAlignedRendering ? 1 : 0));
            const M = ["unknown", "vector", "raster", "image stack"];
            function A(t) {
                var y, b, O, B, J, ce;
                const F = Object.assign(Object.assign({ style: a.warpStyle.decode(t.warpStyle) }, t.warpValues ? { values: t.warpValues } : { value: t.warpValue || 0 }), { perspective: t.warpPerspective || 0, perspectiveOther: t.warpPerspectiveOther || 0, rotate: a.Ornt.decode(t.warpRotate), bounds: t.bounds && { top: (0, a.parseUnitsOrNumber)(t.bounds["Top "]), left: (0, a.parseUnitsOrNumber)(t.bounds.Left), bottom: (0, a.parseUnitsOrNumber)(t.bounds.Btom), right: (0, a.parseUnitsOrNumber)(t.bounds.Rght) }, uOrder: t.uOrder, vOrder: t.vOrder });
                (t.deformNumRows != null || t.deformNumCols != null) && (F.deformNumRows = t.deformNumRows, F.deformNumCols = t.deformNumCols);
                const Q = t.customEnvelopeWarp;
                if (Q) {
                    F.customEnvelopeWarp = { meshPoints: [] };
                    const w = ((y = Q.meshPoints.find(H => H.type === "Hrzn")) === null || y === void 0 ? void 0 : y.values) || [], G = ((b = Q.meshPoints.find(H => H.type === "Vrtc")) === null || b === void 0 ? void 0 : b.values) || [];
                    for (let H = 0; H < w.length; H++)
                        F.customEnvelopeWarp.meshPoints.push({ x: w[H], y: G[H] });
                    (Q.quiltSliceX || Q.quiltSliceY) && (F.customEnvelopeWarp.quiltSliceX = ((B = (O = Q.quiltSliceX) === null || O === void 0 ? void 0 : O[0]) === null || B === void 0 ? void 0 : B.values) || [], F.customEnvelopeWarp.quiltSliceY = ((ce = (J = Q.quiltSliceY) === null || J === void 0 ? void 0 : J[0]) === null || ce === void 0 ? void 0 : ce.values) || []);
                }
                return F;
            }
            function E(t) { var y, b; return t.deformNumCols != null || t.deformNumRows != null || ((y = t.customEnvelopeWarp) === null || y === void 0 ? void 0 : y.quiltSliceX) || ((b = t.customEnvelopeWarp) === null || b === void 0 ? void 0 : b.quiltSliceY); }
            function D(t) {
                const y = t.bounds, b = Object.assign(Object.assign({ warpStyle: a.warpStyle.encode(t.style) }, t.values ? { warpValues: t.values } : { warpValue: t.value || 0 }), { warpPerspective: t.perspective || 0, warpPerspectiveOther: t.perspectiveOther || 0, warpRotate: a.Ornt.encode(t.rotate), bounds: { "Top ": (0, a.unitsValue)(y && y.top || { units: "Pixels", value: 0 }, "bounds.top"), Left: (0, a.unitsValue)(y && y.left || { units: "Pixels", value: 0 }, "bounds.left"), Btom: (0, a.unitsValue)(y && y.bottom || { units: "Pixels", value: 0 }, "bounds.bottom"), Rght: (0, a.unitsValue)(y && y.right || { units: "Pixels", value: 0 }, "bounds.right") }, uOrder: t.uOrder || 0, vOrder: t.vOrder || 0 }), O = E(t);
                if (O) {
                    const J = b;
                    J.deformNumRows = t.deformNumRows || 0, J.deformNumCols = t.deformNumCols || 0;
                }
                const B = t.customEnvelopeWarp;
                if (B) {
                    const J = B.meshPoints || [];
                    if (O) {
                        const ce = b;
                        ce.customEnvelopeWarp = { _name: "", _classID: "customEnvelopeWarp", quiltSliceX: [{ type: "quiltSliceX", values: B.quiltSliceX || [] }], quiltSliceY: [{ type: "quiltSliceY", values: B.quiltSliceY || [] }], meshPoints: [{ type: "Hrzn", values: J.map(F => F.x) }, { type: "Vrtc", values: J.map(F => F.y) }] };
                    }
                    else
                        b.customEnvelopeWarp = { _name: "", _classID: "customEnvelopeWarp", meshPoints: [{ type: "Hrzn", values: J.map(ce => ce.x) }, { type: "Vrtc", values: J.map(ce => ce.y) }] };
                }
                return b;
            }
            f("PlLd", m("placedLayer"), (t, y, b) => {
                if ((0, n.readSignature)(t) !== "plcL")
                    throw new Error("Invalid PlLd signature");
                if ((0, n.readInt32)(t) !== 3)
                    throw new Error("Invalid PlLd version");
                const O = (0, n.readPascalString)(t, 1), B = (0, n.readInt32)(t), J = (0, n.readInt32)(t);
                (0, n.readInt32)(t);
                const ce = (0, n.readInt32)(t);
                if (!M[ce])
                    throw new Error("Invalid PlLd type");
                const F = [];
                for (let G = 0; G < 8; G++)
                    F.push((0, n.readFloat64)(t));
                const Q = (0, n.readInt32)(t);
                if (Q !== 0)
                    throw new Error(`Invalid Warp version ${Q}`);
                const w = (0, a.readVersionAndDescriptor)(t);
                y.placedLayer = y.placedLayer || { id: O, type: M[ce], pageNumber: B, totalPages: J, transform: F, warp: A(w) }, (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.placedLayer;
                if ((0, r.writeSignature)(t, "plcL"), (0, r.writeInt32)(t, 3), !b.id || typeof b.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(b.id))
                    throw new Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
                if ((0, r.writePascalString)(t, b.id, 1), (0, r.writeInt32)(t, b.pageNumber || 1), (0, r.writeInt32)(t, b.totalPages || 1), (0, r.writeInt32)(t, 16), M.indexOf(b.type) === -1)
                    throw new Error("Invalid placedLayer type");
                (0, r.writeInt32)(t, M.indexOf(b.type));
                for (let ce = 0; ce < 8; ce++)
                    (0, r.writeFloat64)(t, b.transform[ce]);
                (0, r.writeInt32)(t, 0);
                const O = ne(b), J = E(O) ? "quiltWarp" : "warp";
                (0, a.writeVersionAndDescriptor)(t, "", J, D(O), J);
            });
            function I(t) { return new Float32Array(t.buffer.slice(t.byteOffset), 0, t.byteLength / 4); }
            function T(t) { return new Uint32Array(t.buffer.slice(t.byteOffset), 0, t.byteLength / 4); }
            function W(t) { return new Uint8Array(t.buffer, t.byteOffset, t.byteLength); }
            function P(t) {
                const y = [];
                for (let b = 0; b < t.length; b += 2)
                    y.push({ x: t[b], y: t[b + 1] });
                return y;
            }
            function p(t) {
                const y = [];
                for (let b = 0; b < t.length; b++)
                    y.push(t[b].x, t[b].y);
                return y;
            }
            function _(t) { return P(I(t)); }
            function C(t) { return { x: (0, a.parseUnits)(t.Hrzn), y: (0, a.parseUnits)(t.Vrtc) }; }
            function V(t) { return { _name: "", _classID: "Pnt ", Hrzn: (0, a.unitsValue)(t.x, "x"), Vrtc: (0, a.unitsValue)(t.y, "y") }; }
            function Z(t, y) {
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
                        case "Shr ": return Object.assign(Object.assign({}, b), { type: "shear", filter: { shearPoints: t.Fltr.ShrP.map(O => ({ x: O.Hrzn, y: O.Vrtc })), shearStart: t.Fltr.ShrS, shearEnd: t.Fltr.ShrE, undefinedAreas: a.UndA.decode(t.Fltr.UndA) } });
                        case "Sphr": return Object.assign(Object.assign({}, b), { type: "spherize", filter: { amount: t.Fltr.Amnt, mode: a.SphM.decode(t.Fltr.SphM) } });
                        case "Twrl": return Object.assign(Object.assign({}, b), { type: "twirl", filter: { angle: t.Fltr.Angl } });
                        case "Wave": return Object.assign(Object.assign({}, b), { type: "wave", filter: { numberOfGenerators: t.Fltr.NmbG, type: a.Wvtp.decode(t.Fltr.Wvtp), wavelength: { min: t.Fltr.WLMn, max: t.Fltr.WLMx }, amplitude: { min: t.Fltr.AmMn, max: t.Fltr.AmMx }, scale: { x: t.Fltr.SclH, y: t.Fltr.SclV }, randomSeed: t.Fltr.RndS, undefinedAreas: a.UndA.decode(t.Fltr.UndA) } });
                        case "ZgZg": return Object.assign(Object.assign({}, b), { type: "zigzag", filter: { amount: t.Fltr.Amnt, ridges: t.Fltr.NmbR, style: a.ZZTy.decode(t.Fltr.ZZTy) } });
                        case "AdNs": return Object.assign(Object.assign({}, b), { type: "add noise", filter: { amount: (0, a.parsePercent)(t.Fltr.Nose), distribution: a.Dstr.decode(t.Fltr.Dstr), monochromatic: t.Fltr.Mnch, randomSeed: t.Fltr.FlRs } });
                        case "DstS": return Object.assign(Object.assign({}, b), { type: "dust and scratches", filter: { radius: t.Fltr["Rds "], threshold: t.Fltr.Thsh } });
                        case "Mdn ": return Object.assign(Object.assign({}, b), { type: "median", filter: { radius: (0, a.parseUnits)(t.Fltr["Rds "]) } });
                        case "denoise": return Object.assign(Object.assign({}, b), { type: "reduce noise", filter: { preset: t.Fltr.preset, removeJpegArtifact: t.Fltr.removeJPEGArtifact, reduceColorNoise: (0, a.parsePercent)(t.Fltr.ClNs), sharpenDetails: (0, a.parsePercent)(t.Fltr.Shrp), channelDenoise: t.Fltr.channelDenoise.map(O => Object.assign({ channels: O.Chnl.map(a.Chnl.decode), amount: O.Amnt }, O.EdgF ? { preserveDetails: O.EdgF } : {})) } });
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
                        case "rigidTransform": return Object.assign(Object.assign({}, b), { type: "puppet", filter: { rigidType: t.Fltr.rigidType, bounds: [{ x: t.Fltr.PuX0, y: t.Fltr.PuY0 }, { x: t.Fltr.PuX1, y: t.Fltr.PuY1 }, { x: t.Fltr.PuX2, y: t.Fltr.PuY2 }, { x: t.Fltr.PuX3, y: t.Fltr.PuY3 }], puppetShapeList: t.Fltr.puppetShapeList.map(O => ({ rigidType: O.rigidType, originalVertexArray: _(O.originalVertexArray), deformedVertexArray: _(O.deformedVertexArray), indexArray: Array.from(T(O.indexArray)), pinOffsets: P(O.pinOffsets), posFinalPins: P(O.posFinalPins), pinVertexIndices: O.pinVertexIndices, selectedPin: O.selectedPin, pinPosition: P(O.PinP), pinRotation: O.PnRt, pinOverlay: O.PnOv, pinDepth: O.PnDp, meshQuality: O.meshQuality, meshExpansion: O.meshExpansion, meshRigidity: O.meshRigidity, imageResolution: O.imageResolution, meshBoundaryPath: { pathComponents: O.meshBoundaryPath.pathComponents.map(B => ({ shapeOperation: B.shapeOperation.split(".")[1], paths: B.SbpL.map(J => ({ closed: J.Clsp, points: J["Pts "].map(ce => ({ anchor: C(ce.Anch), forward: C(ce["Fwd "]), backward: C(ce["Bwd "]), smooth: ce.Smoo })) })) })) } })) } });
                        case "PbPl": {
                            const O = [], B = t.Fltr;
                            for (let J = 0; J < u.length && B[`PN${u[J]}a`]; J++)
                                for (let ce = 0; ce < u.length && B[`PN${u[J]}${u[ce]}`]; ce++)
                                    O.push({ name: B[`PN${u[J]}${u[ce]}`], value: B[`PF${u[J]}${u[ce]}`] });
                            return Object.assign(Object.assign({}, b), { type: "oil paint plugin", filter: { name: t.Fltr.KnNm, gpu: t.Fltr.GpuY, lighting: t.Fltr.LIWy, parameters: O } });
                        }
                        case "HsbP": return Object.assign(Object.assign({}, b), { type: "hsb/hsl", filter: { inputMode: a.ClrS.decode(t.Fltr.Inpt), rowOrder: a.ClrS.decode(t.Fltr.Otpt) } });
                        case "oilPaint": return Object.assign(Object.assign({}, b), { type: "oil paint", filter: { lightingOn: t.Fltr.lightingOn, stylization: t.Fltr.stylization, cleanliness: t.Fltr.cleanliness, brushScale: t.Fltr.brushScale, microBrush: t.Fltr.microBrush, lightDirection: t.Fltr.LghD, specularity: t.Fltr.specularity } });
                        case "LqFy": return Object.assign(Object.assign({}, b), { type: "liquify", filter: { liquifyMesh: t.Fltr.LqMe } });
                        case "perspectiveWarpTransform": return Object.assign(Object.assign({}, b), { type: "perspective warp", filter: { vertices: t.Fltr.vertices.map(C), warpedVertices: t.Fltr.warpedVertices.map(C), quads: t.Fltr.quads.map(O => O.indices) } });
                        case "Crvs": return Object.assign(Object.assign({}, b), { type: "curves", filter: Object.assign({ presetKind: a.presetKindType.decode(t.Fltr.presetKind) }, t.Fltr.Adjs ? { adjustments: t.Fltr.Adjs.map(O => {
                                    const B = O.Chnl.map(a.Chnl.decode);
                                    if (O["Crv "])
                                        return { channels: B, curve: O["Crv "].map(J => { const ce = { x: J.Hrzn, y: J.Vrtc }; return J.Cnty && (ce.curved = !0), ce; }) };
                                    if (O.Mpng)
                                        return { channels: B, values: O.Mpng };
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
            function Y(t, y) { return { enabled: t.enab, validAtPosition: t.validAtPosition, maskEnabled: t.filterMaskEnable, maskLinked: t.filterMaskLinked, maskExtendWithWhite: t.filterMaskExtendWithWhite, list: t.filterFXList.map(b => Z(b, y)).filter(b => !!b) }; }
            function oe(t) { return (0, a.unitsValue)(t.radius, "radius"); }
            function re(t) {
                const y = { _name: "", _classID: "filterFX", "Nm  ": t.name, blendOptions: { _name: "", _classID: "blendOptions", Opct: (0, a.unitsPercentF)(t.opacity), "Md  ": a.BlnM.encode(t.blendMode) }, enab: t.enabled, hasoptions: t.hasOptions, FrgC: (0, a.serializeColor)(t.foregroundColor), BckC: (0, a.serializeColor)(t.backgroundColor) };
                switch (t.type) {
                    case "average": return Object.assign(Object.assign({}, y), { filterID: 1098281575 });
                    case "blur": return Object.assign(Object.assign({}, y), { filterID: 1114403360 });
                    case "blur more": return Object.assign(Object.assign({}, y), { filterID: 1114403405 });
                    case "box blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Box Blur", _classID: "boxblur", "Rds ": oe(t.filter) }, filterID: 697 });
                    case "gaussian blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Gaussian Blur", _classID: "GsnB", "Rds ": oe(t.filter) }, filterID: 1198747202 });
                    case "motion blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Motion Blur", _classID: "MtnB", Angl: t.filter.angle, Dstn: (0, a.unitsValue)(t.filter.distance, "distance") }, filterID: 1299476034 });
                    case "radial blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Radial Blur", _classID: "RdlB", Amnt: t.filter.amount, BlrM: a.BlrM.encode(t.filter.method), BlrQ: a.BlrQ.encode(t.filter.quality) }, filterID: 1382313026 });
                    case "shape blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Shape Blur", _classID: "shapeBlur", "Rds ": oe(t.filter), customShape: { _name: "", _classID: "customShape", "Nm  ": t.filter.customShape.name, Idnt: t.filter.customShape.id } }, filterID: 702 });
                    case "smart blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Smart Blur", _classID: "SmrB", "Rds ": t.filter.radius, Thsh: t.filter.threshold, SmBQ: a.SmBQ.encode(t.filter.quality), SmBM: a.SmBM.encode(t.filter.mode) }, filterID: 1399681602 });
                    case "surface blur": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Surface Blur", _classID: "surfaceBlur", "Rds ": oe(t.filter), Thsh: t.filter.threshold }, filterID: 701 });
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
                    case "median": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Median", _classID: "Mdn ", "Rds ": oe(t.filter) }, filterID: 1298427424 });
                    case "reduce noise": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Reduce Noise", _classID: "denoise", ClNs: (0, a.unitsPercentF)(t.filter.reduceColorNoise), Shrp: (0, a.unitsPercentF)(t.filter.sharpenDetails), removeJPEGArtifact: t.filter.removeJpegArtifact, channelDenoise: t.filter.channelDenoise.map(b => Object.assign({ _name: "", _classID: "channelDenoiseParams", Chnl: b.channels.map(O => a.Chnl.encode(O)), Amnt: b.amount }, b.preserveDetails ? { EdgF: b.preserveDetails } : {})), preset: t.filter.preset }, filterID: 633 });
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
                    case "smart sharpen": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Smart Sharpen", _classID: "smartSharpen", Amnt: (0, a.unitsPercentF)(t.filter.amount), "Rds ": oe(t.filter), Thsh: t.filter.threshold, Angl: t.filter.angle, moreAccurate: t.filter.moreAccurate, blur: a.blurType.encode(t.filter.blur), preset: t.filter.preset, sdwM: { _name: "Parameters", _classID: "adaptCorrectTones", Amnt: (0, a.unitsPercentF)(t.filter.shadow.fadeAmount), Wdth: (0, a.unitsPercentF)(t.filter.shadow.tonalWidth), "Rds ": t.filter.shadow.radius }, hglM: { _name: "Parameters", _classID: "adaptCorrectTones", Amnt: (0, a.unitsPercentF)(t.filter.highlight.fadeAmount), Wdth: (0, a.unitsPercentF)(t.filter.highlight.tonalWidth), "Rds ": t.filter.highlight.radius } }, filterID: 698 });
                    case "unsharp mask": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Unsharp Mask", _classID: "UnsM", Amnt: (0, a.unitsPercentF)(t.filter.amount), "Rds ": oe(t.filter), Thsh: t.filter.threshold }, filterID: 1433301837 });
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
                    case "high pass": return Object.assign(Object.assign({}, y), { Fltr: { _name: "High Pass", _classID: "HghP", "Rds ": oe(t.filter) }, filterID: 1214736464 });
                    case "maximum": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Maximum", _classID: "Mxm ", "Rds ": oe(t.filter) }, filterID: 1299737888 });
                    case "minimum": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Minimum", _classID: "Mnm ", "Rds ": oe(t.filter) }, filterID: 1299082528 });
                    case "offset": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Offset", _classID: "Ofst", Hrzn: t.filter.horizontal, Vrtc: t.filter.vertical, "Fl  ": a.FlMd.encode(t.filter.undefinedAreas) }, filterID: 1332114292 });
                    case "puppet": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Rigid Transform", _classID: "rigidTransform", null: ["Ordn.Trgt"], rigidType: t.filter.rigidType, puppetShapeList: t.filter.puppetShapeList.map(b => ({ _name: "", _classID: "puppetShape", rigidType: b.rigidType, VrsM: 1, VrsN: 0, originalVertexArray: W(new Float32Array(p(b.originalVertexArray))), deformedVertexArray: W(new Float32Array(p(b.deformedVertexArray))), indexArray: W(new Uint32Array(b.indexArray)), pinOffsets: p(b.pinOffsets), posFinalPins: p(b.posFinalPins), pinVertexIndices: b.pinVertexIndices, PinP: p(b.pinPosition), PnRt: b.pinRotation, PnOv: b.pinOverlay, PnDp: b.pinDepth, meshQuality: b.meshQuality, meshExpansion: b.meshExpansion, meshRigidity: b.meshRigidity, imageResolution: b.imageResolution, meshBoundaryPath: { _name: "", _classID: "pathClass", pathComponents: b.meshBoundaryPath.pathComponents.map(O => ({ _name: "", _classID: "PaCm", shapeOperation: `shapeOperation.${O.shapeOperation}`, SbpL: O.paths.map(B => ({ _name: "", _classID: "Sbpl", Clsp: B.closed, "Pts ": B.points.map(J => ({ _name: "", _classID: "Pthp", Anch: V(J.anchor), "Fwd ": V(J.forward), "Bwd ": V(J.backward), Smoo: J.smooth })) })) })) }, selectedPin: b.selectedPin })), PuX0: t.filter.bounds[0].x, PuX1: t.filter.bounds[1].x, PuX2: t.filter.bounds[2].x, PuX3: t.filter.bounds[3].x, PuY0: t.filter.bounds[0].y, PuY1: t.filter.bounds[1].y, PuY2: t.filter.bounds[2].y, PuY3: t.filter.bounds[3].y }, filterID: 991 });
                    case "oil paint plugin": {
                        const b = {};
                        for (let O = 0; O < t.filter.parameters.length; O++) {
                            const { name: B, value: J } = t.filter.parameters[O], ce = `${u[Math.floor(O / u.length)]}${u[O % u.length]}`;
                            b[`PN${ce}`] = B, b[`PT${ce}`] = 0, b[`PF${ce}`] = J;
                        }
                        return Object.assign(Object.assign({}, y), { Fltr: Object.assign({ _name: "Oil Paint Plugin", _classID: "PbPl", KnNm: t.filter.name, GpuY: t.filter.gpu, LIWy: t.filter.lighting, FPth: "1" }, b), filterID: 1348620396 });
                    }
                    case "oil paint": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Oil Paint", _classID: "oilPaint", lightingOn: t.filter.lightingOn, stylization: t.filter.stylization, cleanliness: t.filter.cleanliness, brushScale: t.filter.brushScale, microBrush: t.filter.microBrush, LghD: t.filter.lightDirection, specularity: t.filter.specularity }, filterID: 1122 });
                    case "liquify": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Liquify", _classID: "LqFy", LqMe: t.filter.liquifyMesh }, filterID: 1282492025 });
                    case "perspective warp": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Perspective Warp", _classID: "perspectiveWarpTransform", vertices: t.filter.vertices.map(V), warpedVertices: t.filter.warpedVertices.map(V), quads: t.filter.quads.map(b => ({ indices: b })) }, filterID: 442 });
                    case "curves": return Object.assign(Object.assign({}, y), { Fltr: Object.assign({ _name: "Curves", _classID: "Crvs", presetKind: a.presetKindType.encode(t.filter.presetKind) }, t.filter.adjustments ? { Adjs: t.filter.adjustments.map(b => "curve" in b ? { _name: "", _classID: "CrvA", Chnl: b.channels.map(a.Chnl.encode), "Crv ": b.curve.map(O => Object.assign({ _name: "", _classID: "Pnt ", Hrzn: O.x, Vrtc: O.y }, O.curved ? { Cnty: !0 } : {})) } : { _name: "", _classID: "CrvA", Chnl: b.channels.map(a.Chnl.encode), Mpng: b.values }) } : {}), filterID: 1131574899 });
                    case "brightness/contrast": return Object.assign(Object.assign({}, y), { Fltr: { _name: "Brightness/Contrast", _classID: "BrgC", Brgh: t.filter.brightness, Cntr: t.filter.contrast, useLegacy: !!t.filter.useLegacy }, filterID: 1114793795 });
                    default: throw new Error(`Unknow filter type: ${t.type}`);
                }
            }
            function ne(t) {
                if (t.warp)
                    return t.warp;
                if (!t.width || !t.height)
                    throw new Error("You must provide width and height of the linked image in placedLayer");
                const y = t.width, b = t.height, O = 0, B = y / 3, J = y * 2 / 3, ce = y, F = 0, Q = b / 3, w = b * 2 / 3, G = b;
                return { style: "custom", value: 0, perspective: 0, perspectiveOther: 0, rotate: "horizontal", bounds: { top: { value: 0, units: "Pixels" }, left: { value: 0, units: "Pixels" }, bottom: { value: b, units: "Pixels" }, right: { value: y, units: "Pixels" } }, uOrder: 4, vOrder: 4, customEnvelopeWarp: { meshPoints: [{ x: O, y: F }, { x: B, y: F }, { x: J, y: F }, { x: ce, y: F }, { x: O, y: Q }, { x: B, y: Q }, { x: J, y: Q }, { x: ce, y: Q }, { x: O, y: w }, { x: B, y: w }, { x: J, y: w }, { x: ce, y: w }, { x: O, y: G }, { x: B, y: G }, { x: J, y: G }, { x: ce, y: G }] } };
            }
            f("SoLd", m("placedLayer"), (t, y, b) => {
                if ((0, n.readSignature)(t) !== "soLD")
                    throw new Error("Invalid SoLd type");
                const O = (0, n.readInt32)(t);
                if (O !== 4 && O !== 5)
                    throw new Error("Invalid SoLd version");
                const B = (0, a.readVersionAndDescriptor)(t, !0);
                y.placedLayer = { id: B.Idnt, placed: B.placed, type: M[B.Type], pageNumber: B.PgNm, totalPages: B.totalPages, frameStep: (0, a.frac)(B.frameStep), duration: (0, a.frac)(B.duration), frameCount: B.frameCount, transform: B.Trnf, width: B["Sz  "].Wdth, height: B["Sz  "].Hght, resolution: (0, a.parseUnits)(B.Rslt), warp: A(B.quiltWarp || B.warp) }, B.nonAffineTransform && B.nonAffineTransform.some((J, ce) => J !== B.Trnf[ce]) && (y.placedLayer.nonAffineTransform = B.nonAffineTransform), B.Crop && (y.placedLayer.crop = B.Crop), B.comp && (y.placedLayer.comp = B.comp), B.compInfo && (y.placedLayer.compInfo = { compID: B.compInfo.compID, originalCompID: B.compInfo.originalCompID }), B.filterFX && (y.placedLayer.filter = Y(B.filterFX, t)), (0, n.skipBytes)(t, b());
            }, (t, y) => {
                var b, O;
                (0, r.writeSignature)(t, "soLD"), (0, r.writeInt32)(t, 4);
                const B = y.placedLayer;
                if (!B.id || typeof B.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(B.id))
                    throw new Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
                const J = Object.assign(Object.assign({ Idnt: B.id, placed: (b = B.placed) !== null && b !== void 0 ? b : B.id, PgNm: B.pageNumber || 1, totalPages: B.totalPages || 1 }, B.crop ? { Crop: B.crop } : {}), { frameStep: B.frameStep || { numerator: 0, denominator: 600 }, duration: B.duration || { numerator: 0, denominator: 600 }, frameCount: B.frameCount || 0, Annt: 16, Type: M.indexOf(B.type), Trnf: B.transform, nonAffineTransform: (O = B.nonAffineTransform) !== null && O !== void 0 ? O : B.transform, warp: D(ne(B)), "Sz  ": { _name: "", _classID: "Pnt ", Wdth: B.width || 0, Hght: B.height || 0 }, Rslt: B.resolution ? (0, a.unitsValue)(B.resolution, "resolution") : { units: "Density", value: 72 } });
                if (B.filter && (J.filterFX = { _name: "", _classID: "filterFXStyle", enab: B.filter.enabled, validAtPosition: B.filter.validAtPosition, filterMaskEnable: B.filter.maskEnabled, filterMaskLinked: B.filter.maskLinked, filterMaskExtendWithWhite: B.filter.maskExtendWithWhite, filterFXList: B.filter.list.map(ce => re(ce)) }), B.warp && E(B.warp)) {
                    const ce = D(B.warp);
                    J.quiltWarp = ce, J.warp = { warpStyle: "warpStyle.warpNone", warpValue: ce.warpValue, warpPerspective: ce.warpPerspective, warpPerspectiveOther: ce.warpPerspectiveOther, warpRotate: ce.warpRotate, bounds: ce.bounds, uOrder: ce.uOrder, vOrder: ce.vOrder };
                }
                else
                    delete J.quiltWarp;
                B.comp && (J.comp = B.comp), B.compInfo && (J.compInfo = B.compInfo), (0, a.writeVersionAndDescriptor)(t, "", "null", J, J.quiltWarp ? "quiltWarp" : "warp");
            }), d("SoLE", "SoLd"), f("fxrp", m("referencePoint"), (t, y) => { y.referencePoint = { x: (0, n.readFloat64)(t), y: (0, n.readFloat64)(t) }; }, (t, y) => { (0, r.writeFloat64)(t, y.referencePoint.x), (0, r.writeFloat64)(t, y.referencePoint.y); }), f("Lr16", () => !1, (t, y, b, O, B) => { (0, n.readLayerInfo)(t, O, B); }, (t, y) => { }), f("Lr32", () => !1, (t, y, b, O, B) => { (0, n.readLayerInfo)(t, O, B); }, (t, y) => { }), f("LMsk", m("userMask"), (t, y) => {
                if (y.userMask = { colorSpace: (0, n.readColor)(t), opacity: (0, n.readUint16)(t) / 255 }, (0, n.readUint8)(t) !== 128)
                    throw new Error("Invalid flag value");
                (0, n.skipBytes)(t, 1);
            }, (t, y) => { const b = y.userMask; (0, r.writeColor)(t, b.colorSpace), (0, r.writeUint16)(t, (0, o.clamp)(b.opacity, 0, 1) * 255), (0, r.writeUint8)(t, 128), (0, r.writeZeros)(t, 1); }), o.MOCK_HANDLERS ? f("Patt", t => t._Patt !== void 0, (t, y, b) => { y._Patt = (0, n.readBytes)(t, b()); }, (t, y) => !1) : f("Patt", t => !!(t.patterns && t.patterns.length > 0), (t, y, b) => {
                for (; b() > 0;) {
                    const O = (0, n.readPattern)(t);
                    y.patterns === void 0 && (y.patterns = []), y.patterns.push(O);
                }
            }, (t, y, b, O) => {
                const B = y.patterns || [];
                for (const J of B)
                    (0, r.writePattern)(t, J);
            }), d("Pat2", "Patt"), d("Pat3", "Patt"), o.MOCK_HANDLERS && f("CAI ", t => t._CAI_ !== void 0, (t, y, b) => { y._CAI_ = (0, n.readBytes)(t, b()); }, (t, y) => { (0, r.writeBytes)(t, y._CAI_); }), o.MOCK_HANDLERS && f("OCIO", t => t._OCIO !== void 0, (t, y, b) => { y._OCIO = (0, n.readBytes)(t, b()); }, (t, y) => { (0, r.writeBytes)(t, y._OCIO); }), o.MOCK_HANDLERS && f("GenI", t => t._GenI !== void 0, (t, y, b) => { y._GenI = (0, n.readBytes)(t, b()); }, (t, y) => { (0, r.writeBytes)(t, y._GenI); });
            function me(t) { const y = (0, n.readInt32)(t), b = (0, n.readInt32)(t), O = (0, n.readInt32)(t), B = (0, n.readInt32)(t); return { top: y, left: b, bottom: O, right: B }; }
            function ae(t, y) { (0, r.writeInt32)(t, y.top), (0, r.writeInt32)(t, y.left), (0, r.writeInt32)(t, y.bottom), (0, r.writeInt32)(t, y.right); }
            f("Anno", t => t.annotations !== void 0, (t, y, b) => {
                const O = (0, n.readUint16)(t), B = (0, n.readUint16)(t);
                if (O !== 2 || B !== 1)
                    throw new Error("Invalid Anno version");
                const J = (0, n.readUint32)(t), ce = [];
                for (let F = 0; F < J; F++) {
                    (0, n.readUint32)(t);
                    const Q = (0, n.readSignature)(t), w = !!(0, n.readUint8)(t);
                    (0, n.readUint8)(t), (0, n.readUint16)(t);
                    const G = me(t), H = me(t), q = (0, n.readColor)(t), j = (0, n.readPascalString)(t, 2), fe = (0, n.readPascalString)(t, 2), R = (0, n.readPascalString)(t, 2);
                    (0, n.readUint32)(t), (0, n.readSignature)(t);
                    const le = (0, n.readUint32)(t);
                    let ke;
                    if (Q === "txtA")
                        le >= 2 && (0, n.readUint16)(t) === 65279 ? ke = (0, n.readUnicodeStringWithLength)(t, (le - 2) / 2) : (t.offset -= 2, ke = (0, n.readAsciiString)(t, le)), ke = ke.replace(/\r/g, `
`);
                    else if (Q === "sndA")
                        ke = (0, n.readBytes)(t, le);
                    else
                        throw new Error("Unknown annotation type");
                    ce.push({ type: Q === "txtA" ? "text" : "sound", open: w, iconLocation: G, popupLocation: H, color: q, author: j, name: fe, date: R, data: ke });
                }
                y.annotations = ce, (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.annotations;
                (0, r.writeUint16)(t, 2), (0, r.writeUint16)(t, 1), (0, r.writeUint32)(t, b.length);
                for (const O of b) {
                    const B = O.type === "sound";
                    if (B && !(O.data instanceof Uint8Array))
                        throw new Error("Sound annotation data should be Uint8Array");
                    if (!B && typeof O.data != "string")
                        throw new Error("Text annotation data should be string");
                    const J = t.offset;
                    (0, r.writeUint32)(t, 0), (0, r.writeSignature)(t, B ? "sndA" : "txtA"), (0, r.writeUint8)(t, O.open ? 1 : 0), (0, r.writeUint8)(t, 28), (0, r.writeUint16)(t, 1), ae(t, O.iconLocation), ae(t, O.popupLocation), (0, r.writeColor)(t, O.color), (0, r.writePascalString)(t, O.author || "", 2), (0, r.writePascalString)(t, O.name || "", 2), (0, r.writePascalString)(t, O.date || "", 2);
                    const ce = t.offset;
                    (0, r.writeUint32)(t, 0), (0, r.writeSignature)(t, B ? "sndM" : "txtC"), (0, r.writeUint32)(t, 0);
                    const F = t.offset;
                    if (B)
                        (0, r.writeBytes)(t, O.data);
                    else {
                        (0, r.writeUint16)(t, 65279);
                        const Q = O.data.replace(/\n/g, "\r");
                        for (let w = 0; w < Q.length; w++)
                            (0, r.writeUint16)(t, Q.charCodeAt(w));
                    }
                    t.view.setUint32(J, t.offset - J, !1), t.view.setUint32(ce, t.offset - ce, !1), t.view.setUint32(F - 4, t.offset - F, !1);
                }
            });
            function ve(t) {
                f(t, y => { const b = y; return !(!b.linkedFiles || !b.linkedFiles.length || t === "lnkE" && !b.linkedFiles.some(O => O.linkedFile)); }, (y, b, O, B) => {
                    const J = b;
                    for (J.linkedFiles = J.linkedFiles || []; O() > 8;) {
                        let ce = k(y);
                        const F = y.offset, Q = (0, n.readSignature)(y), w = (0, n.readInt32)(y), G = (0, n.readPascalString)(y, 1), H = (0, n.readUnicodeString)(y), q = (0, n.readSignature)(y).trim(), j = (0, n.readSignature)(y).trim(), fe = k(y), le = (0, n.readUint8)(y) ? (0, a.readVersionAndDescriptor)(y) : void 0, ke = Q === "liFE" ? (0, a.readVersionAndDescriptor)(y) : void 0, Ie = { id: G, name: H };
                        if (q && (Ie.type = q), j && (Ie.creator = j), le && (Ie.descriptor = { compInfo: { compID: le.compInfo.compID, originalCompID: le.compInfo.originalCompID } }), Q === "liFE" && w > 3) {
                            const Ce = (0, n.readInt32)(y), Ge = (0, n.readUint8)(y), v = (0, n.readUint8)(y), X = (0, n.readUint8)(y), ye = (0, n.readUint8)(y), he = (0, n.readFloat64)(y), g = Math.floor(he), ee = (he - g) * 1e3;
                            Ie.time = new Date(Date.UTC(Ce, Ge, v, X, ye, g, ee)).toISOString();
                        }
                        const Ue = Q === "liFE" ? k(y) : 0;
                        for (Q === "liFA" && (0, n.skipBytes)(y, 8), Q === "liFD" && (Ie.data = (0, n.readBytes)(y, fe)), w >= 5 && (Ie.childDocumentID = (0, n.readUnicodeString)(y)), w >= 6 && (Ie.assetModTime = (0, n.readFloat64)(y)), w >= 7 && (Ie.assetLockedState = (0, n.readUint8)(y)), Q === "liFE" && w === 2 && (Ie.data = (0, n.readBytes)(y, Ue)), y.skipLinkedFilesData && (Ie.data = void 0), t === "lnkE" && (Ie.linkedFile = { fileSize: Ue, name: ke?.["Nm  "] || "", fullPath: ke?.fullPath || "", originalPath: ke?.originalPath || "", relativePath: ke?.relPath || "" }), J.linkedFiles.push(Ie); ce % 4;)
                            ce++;
                        y.offset = F + ce;
                    }
                    (0, n.skipBytes)(y, O());
                }, (y, b) => {
                    var O, B, J, ce, F, Q, w, G, H;
                    const q = b;
                    for (const j of q.linkedFiles) {
                        if (t === "lnkE" != !!j.linkedFile)
                            continue;
                        let fe = 2;
                        j.assetLockedState != null ? fe = 7 : j.assetModTime != null ? fe = 6 : j.childDocumentID != null ? fe = 5 : t === "lnkE" && (fe = 3), S(y, 0);
                        const R = y.offset;
                        if ((0, r.writeSignature)(y, t === "lnkE" ? "liFE" : j.data ? "liFD" : "liFA"), (0, r.writeInt32)(y, fe), !j.id || typeof j.id != "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(j.id))
                            throw new Error("Linked file ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
                        if ((0, r.writePascalString)(y, j.id, 1), (0, r.writeUnicodeStringWithPadding)(y, j.name || ""), (0, r.writeSignature)(y, j.type ? `${j.type}    `.substring(0, 4) : "    "), (0, r.writeSignature)(y, j.creator ? `${j.creator}    `.substring(0, 4) : "\0\0\0\0"), S(y, j.data ? j.data.byteLength : 0), j.descriptor && j.descriptor.compInfo) {
                            const ke = { compInfo: { compID: j.descriptor.compInfo.compID, originalCompID: j.descriptor.compInfo.originalCompID } };
                            (0, r.writeUint8)(y, 1), (0, a.writeVersionAndDescriptor)(y, "", "null", ke);
                        }
                        else
                            (0, r.writeUint8)(y, 0);
                        if (t === "lnkE") {
                            const ke = { descVersion: 2, "Nm  ": (B = (O = j.linkedFile) === null || O === void 0 ? void 0 : O.name) !== null && B !== void 0 ? B : "", fullPath: (ce = (J = j.linkedFile) === null || J === void 0 ? void 0 : J.fullPath) !== null && ce !== void 0 ? ce : "", originalPath: (Q = (F = j.linkedFile) === null || F === void 0 ? void 0 : F.originalPath) !== null && Q !== void 0 ? Q : "", relPath: (G = (w = j.linkedFile) === null || w === void 0 ? void 0 : w.relativePath) !== null && G !== void 0 ? G : "" };
                            (0, a.writeVersionAndDescriptor)(y, "", "ExternalFileLink", ke);
                            const Ie = j.time ? new Date(j.time) : new Date;
                            (0, r.writeInt32)(y, Ie.getUTCFullYear()), (0, r.writeUint8)(y, Ie.getUTCMonth()), (0, r.writeUint8)(y, Ie.getUTCDate()), (0, r.writeUint8)(y, Ie.getUTCHours()), (0, r.writeUint8)(y, Ie.getUTCMinutes()), (0, r.writeFloat64)(y, Ie.getUTCSeconds() + Ie.getUTCMilliseconds() / 1e3);
                        }
                        j.data ? (0, r.writeBytes)(y, j.data) : S(y, ((H = j.linkedFile) === null || H === void 0 ? void 0 : H.fileSize) || 0), fe >= 5 && (0, r.writeUnicodeStringWithPadding)(y, j.childDocumentID || ""), fe >= 6 && (0, r.writeFloat64)(y, j.assetModTime || 0), fe >= 7 && (0, r.writeUint8)(y, j.assetLockedState || 0);
                        let le = y.offset - R;
                        for (y.view.setUint32(R - 4, le, !1); le % 4;)
                            le++, (0, r.writeUint8)(y, 0);
                    }
                });
            }
            ve("lnk2"), ve("lnkE"), d("lnkD", "lnk2"), d("lnk3", "lnk2"), f("pths", m("pathList"), (t, y) => { (0, a.readVersionAndDescriptor)(t, !0), y.pathList = []; }, (t, y) => { const b = { pathList: [] }; (0, a.writeVersionAndDescriptor)(t, "", "pathsDataClass", b); }), f("lyvr", m("version"), (t, y) => y.version = (0, n.readUint32)(t), (t, y) => (0, r.writeUint32)(t, y.version)), f("lfxs", () => !1, (t, y, b) => {
                if ((0, n.readUint32)(t) !== 0)
                    throw new Error("Invalid lfxs version");
                const B = (0, a.readVersionAndDescriptor)(t);
                y.effects = (0, a.parseEffects)(B, !!t.logMissingFeatures), (0, n.skipBytes)(t, b());
            }, (t, y, b, O) => { const B = (0, a.serializeEffects)(y.effects, !!O.logMissingFeatures, !0); (0, r.writeUint32)(t, 0), (0, a.writeVersionAndDescriptor)(t, "", "null", B); });
            function we(t) { return y => !!y.adjustment && y.adjustment.type === t; }
            f("brit", we("brightness/contrast"), (t, y, b) => { y.adjustment || (y.adjustment = { type: "brightness/contrast", brightness: (0, n.readInt16)(t), contrast: (0, n.readInt16)(t), meanValue: (0, n.readInt16)(t), labColorOnly: !!(0, n.readUint8)(t), useLegacy: !0 }), (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const O = y.adjustment; (0, r.writeInt16)(t, O.brightness || 0), (0, r.writeInt16)(t, O.contrast || 0), (0, r.writeInt16)(t, (b = O.meanValue) !== null && b !== void 0 ? b : 127), (0, r.writeUint8)(t, O.labColorOnly ? 1 : 0), (0, r.writeZeros)(t, 1); });
            function Fe(t) { const y = (0, n.readInt16)(t), b = (0, n.readInt16)(t), O = (0, n.readInt16)(t), B = (0, n.readInt16)(t), J = (0, n.readInt16)(t) / 100; return { shadowInput: y, highlightInput: b, shadowOutput: O, highlightOutput: B, midtoneInput: J }; }
            function be(t, y) { (0, r.writeInt16)(t, y.shadowInput), (0, r.writeInt16)(t, y.highlightInput), (0, r.writeInt16)(t, y.shadowOutput), (0, r.writeInt16)(t, y.highlightOutput), (0, r.writeInt16)(t, Math.round(y.midtoneInput * 100)); }
            f("levl", we("levels"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 2)
                    throw new Error("Invalid levl version");
                y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "levels", rgb: Fe(t), red: Fe(t), green: Fe(t), blue: Fe(t) }), (0, n.skipBytes)(t, b());
            }, (t, y) => {
                const b = y.adjustment, O = { shadowInput: 0, highlightInput: 255, shadowOutput: 0, highlightOutput: 255, midtoneInput: 1 };
                (0, r.writeUint16)(t, 2), be(t, b.rgb || O), be(t, b.red || O), be(t, b.green || O), be(t, b.blue || O);
                for (let B = 0; B < 59; B++)
                    be(t, O);
            });
            function xe(t) {
                const y = (0, n.readUint16)(t), b = [];
                for (let O = 0; O < y; O++) {
                    const B = (0, n.readInt16)(t), J = (0, n.readInt16)(t);
                    b.push({ input: J, output: B });
                }
                return b;
            }
            function Ae(t, y) {
                (0, r.writeUint16)(t, y.length);
                for (const b of y)
                    (0, r.writeUint16)(t, b.output), (0, r.writeUint16)(t, b.input);
            }
            f("curv", we("curves"), (t, y, b) => {
                if ((0, n.readUint8)(t), (0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid curv version");
                (0, n.readUint16)(t);
                const O = (0, n.readUint16)(t), B = { type: "curves" };
                O & 1 && (B.rgb = xe(t)), O & 2 && (B.red = xe(t)), O & 4 && (B.green = xe(t)), O & 8 && (B.blue = xe(t)), y.adjustment = Object.assign(Object.assign({}, y.adjustment), B), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment, { rgb: O, red: B, green: J, blue: ce } = b; let F = 0, Q = 0; O && O.length && (F |= 1, Q++), B && B.length && (F |= 2, Q++), J && J.length && (F |= 4, Q++), ce && ce.length && (F |= 8, Q++), (0, r.writeUint8)(t, 0), (0, r.writeUint16)(t, 1), (0, r.writeUint16)(t, 0), (0, r.writeUint16)(t, F), O && O.length && Ae(t, O), B && B.length && Ae(t, B), J && J.length && Ae(t, J), ce && ce.length && Ae(t, ce), (0, r.writeSignature)(t, "Crv "), (0, r.writeUint16)(t, 4), (0, r.writeUint16)(t, 0), (0, r.writeUint16)(t, Q), O && O.length && ((0, r.writeUint16)(t, 0), Ae(t, O)), B && B.length && ((0, r.writeUint16)(t, 1), Ae(t, B)), J && J.length && ((0, r.writeUint16)(t, 2), Ae(t, J)), ce && ce.length && ((0, r.writeUint16)(t, 3), Ae(t, ce)); }), f("expA", we("exposure"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid expA version");
                y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "exposure", exposure: (0, n.readFloat32)(t), offset: (0, n.readFloat32)(t), gamma: (0, n.readFloat32)(t) }), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, r.writeUint16)(t, 1), (0, r.writeFloat32)(t, b.exposure), (0, r.writeFloat32)(t, b.offset), (0, r.writeFloat32)(t, b.gamma), (0, r.writeZeros)(t, 2); }), f("vibA", we("vibrance"), (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t); y.adjustment = { type: "vibrance" }, O.vibrance !== void 0 && (y.adjustment.vibrance = O.vibrance), O.Strt !== void 0 && (y.adjustment.saturation = O.Strt), (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.adjustment, O = {}; b.vibrance !== void 0 && (O.vibrance = b.vibrance), b.saturation !== void 0 && (O.Strt = b.saturation), (0, a.writeVersionAndDescriptor)(t, "", "null", O); });
            function De(t) { return { a: (0, n.readInt16)(t), b: (0, n.readInt16)(t), c: (0, n.readInt16)(t), d: (0, n.readInt16)(t), hue: (0, n.readInt16)(t), saturation: (0, n.readInt16)(t), lightness: (0, n.readInt16)(t) }; }
            function Le(t, y) { const b = y || {}; (0, r.writeInt16)(t, b.a || 0), (0, r.writeInt16)(t, b.b || 0), (0, r.writeInt16)(t, b.c || 0), (0, r.writeInt16)(t, b.d || 0), (0, r.writeInt16)(t, b.hue || 0), (0, r.writeInt16)(t, b.saturation || 0), (0, r.writeInt16)(t, b.lightness || 0); }
            f("hue2", we("hue/saturation"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 2)
                    throw new Error("Invalid hue2 version");
                y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "hue/saturation", master: De(t), reds: De(t), yellows: De(t), greens: De(t), cyans: De(t), blues: De(t), magentas: De(t) }), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, r.writeUint16)(t, 2), Le(t, b.master), Le(t, b.reds), Le(t, b.yellows), Le(t, b.greens), Le(t, b.cyans), Le(t, b.blues), Le(t, b.magentas); });
            function se(t) { return { cyanRed: (0, n.readInt16)(t), magentaGreen: (0, n.readInt16)(t), yellowBlue: (0, n.readInt16)(t) }; }
            function ge(t, y) { (0, r.writeInt16)(t, y.cyanRed || 0), (0, r.writeInt16)(t, y.magentaGreen || 0), (0, r.writeInt16)(t, y.yellowBlue || 0); }
            f("blnc", we("color balance"), (t, y, b) => { y.adjustment = { type: "color balance", shadows: se(t), midtones: se(t), highlights: se(t), preserveLuminosity: !!(0, n.readUint8)(t) }, (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.adjustment; ge(t, b.shadows || {}), ge(t, b.midtones || {}), ge(t, b.highlights || {}), (0, r.writeUint8)(t, b.preserveLuminosity ? 1 : 0), (0, r.writeZeros)(t, 1); }), f("blwh", we("black & white"), (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t); y.adjustment = { type: "black & white", reds: O["Rd  "], yellows: O.Yllw, greens: O["Grn "], cyans: O["Cyn "], blues: O["Bl  "], magentas: O.Mgnt, useTint: !!O.useTint, presetKind: O.bwPresetKind, presetFileName: O.blackAndWhitePresetFileName }, O.tintColor !== void 0 && (y.adjustment.tintColor = (0, a.parseColor)(O.tintColor)), (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.adjustment, O = { "Rd  ": b.reds || 0, Yllw: b.yellows || 0, "Grn ": b.greens || 0, "Cyn ": b.cyans || 0, "Bl  ": b.blues || 0, Mgnt: b.magentas || 0, useTint: !!b.useTint, tintColor: (0, a.serializeColor)(b.tintColor), bwPresetKind: b.presetKind || 0, blackAndWhitePresetFileName: b.presetFileName || "" }; (0, a.writeVersionAndDescriptor)(t, "", "null", O); }), f("phfl", we("photo filter"), (t, y, b) => {
                const O = (0, n.readUint16)(t);
                if (O !== 2 && O !== 3)
                    throw new Error("Invalid phfl version");
                let B;
                O === 2 ? B = (0, n.readColor)(t) : B = { l: (0, n.readInt32)(t) / 100, a: (0, n.readInt32)(t) / 100, b: (0, n.readInt32)(t) / 100 }, y.adjustment = { type: "photo filter", color: B, density: (0, n.readUint32)(t) / 100, preserveLuminosity: !!(0, n.readUint8)(t) }, (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, r.writeUint16)(t, 2), (0, r.writeColor)(t, b.color || { l: 0, a: 0, b: 0 }), (0, r.writeUint32)(t, (b.density || 0) * 100), (0, r.writeUint8)(t, b.preserveLuminosity ? 1 : 0), (0, r.writeZeros)(t, 3); });
            function Oe(t) { const y = (0, n.readInt16)(t), b = (0, n.readInt16)(t), O = (0, n.readInt16)(t); (0, n.skipBytes)(t, 2); const B = (0, n.readInt16)(t); return { red: y, green: b, blue: O, constant: B }; }
            function Ee(t, y) { const b = y || {}; (0, r.writeInt16)(t, b.red), (0, r.writeInt16)(t, b.green), (0, r.writeInt16)(t, b.blue), (0, r.writeZeros)(t, 2), (0, r.writeInt16)(t, b.constant); }
            f("mixr", we("channel mixer"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid mixr version");
                const O = y.adjustment = Object.assign(Object.assign({}, y.adjustment), { type: "channel mixer", monochrome: !!(0, n.readUint16)(t) });
                O.monochrome || (O.red = Oe(t), O.green = Oe(t), O.blue = Oe(t)), O.gray = Oe(t), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment; (0, r.writeUint16)(t, 1), (0, r.writeUint16)(t, b.monochrome ? 1 : 0), b.monochrome ? (Ee(t, b.gray), (0, r.writeZeros)(t, 30)) : (Ee(t, b.red), Ee(t, b.green), Ee(t, b.blue), Ee(t, b.gray)); });
            const Me = (0, o.createEnum)("colorLookupType", "3dlut", { "3dlut": "3DLUT", abstractProfile: "abstractProfile", deviceLinkProfile: "deviceLinkProfile" }), Pe = (0, o.createEnum)("LUTFormatType", "look", { look: "LUTFormatLOOK", cube: "LUTFormatCUBE", "3dl": "LUTFormat3DL" }), U = (0, o.createEnum)("colorLookupOrder", "rgb", { rgb: "rgbOrder", bgr: "bgrOrder" });
            f("clrL", we("color lookup"), (t, y, b) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid clrL version");
                const O = (0, a.readVersionAndDescriptor)(t);
                y.adjustment = { type: "color lookup" };
                const B = y.adjustment;
                O.lookupType !== void 0 && (B.lookupType = Me.decode(O.lookupType)), O["Nm  "] !== void 0 && (B.name = O["Nm  "]), O.Dthr !== void 0 && (B.dither = O.Dthr), O.profile !== void 0 && (B.profile = O.profile), O.LUTFormat !== void 0 && (B.lutFormat = Pe.decode(O.LUTFormat)), O.dataOrder !== void 0 && (B.dataOrder = U.decode(O.dataOrder)), O.tableOrder !== void 0 && (B.tableOrder = U.decode(O.tableOrder)), O.LUT3DFileData !== void 0 && (B.lut3DFileData = O.LUT3DFileData), O.LUT3DFileName !== void 0 && (B.lut3DFileName = O.LUT3DFileName), (0, n.skipBytes)(t, b());
            }, (t, y) => { const b = y.adjustment, O = {}; b.lookupType !== void 0 && (O.lookupType = Me.encode(b.lookupType)), b.name !== void 0 && (O["Nm  "] = b.name), b.dither !== void 0 && (O.Dthr = b.dither), b.profile !== void 0 && (O.profile = b.profile), b.lutFormat !== void 0 && (O.LUTFormat = Pe.encode(b.lutFormat)), b.dataOrder !== void 0 && (O.dataOrder = U.encode(b.dataOrder)), b.tableOrder !== void 0 && (O.tableOrder = U.encode(b.tableOrder)), b.lut3DFileData !== void 0 && (O.LUT3DFileData = b.lut3DFileData), b.lut3DFileName !== void 0 && (O.LUT3DFileName = b.lut3DFileName), (0, r.writeUint16)(t, 1), (0, a.writeVersionAndDescriptor)(t, "", "null", O); }), f("nvrt", we("invert"), (t, y, b) => { y.adjustment = { type: "invert" }, (0, n.skipBytes)(t, b()); }, () => { }), f("post", we("posterize"), (t, y, b) => { y.adjustment = { type: "posterize", levels: (0, n.readUint16)(t) }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const O = y.adjustment; (0, r.writeUint16)(t, (b = O.levels) !== null && b !== void 0 ? b : 4), (0, r.writeZeros)(t, 2); }), f("thrs", we("threshold"), (t, y, b) => { y.adjustment = { type: "threshold", level: (0, n.readUint16)(t) }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b; const O = y.adjustment; (0, r.writeUint16)(t, (b = O.level) !== null && b !== void 0 ? b : 128), (0, r.writeZeros)(t, 2); });
            const $ = ["", "", "", "rgb", "hsb", "", "lab"];
            f("grdm", we("gradient map"), (t, y, b) => {
                const O = (0, n.readUint16)(t);
                if (O !== 1 && O !== 3)
                    throw new Error("Invalid grdm version");
                const B = { type: "gradient map", gradientType: "solid" };
                B.reverse = !!(0, n.readUint8)(t), B.dither = !!(0, n.readUint8)(t);
                const J = !!(0, n.readUint8)(t);
                if (t.offset--, J) {
                    const H = (0, n.readSignature)(t);
                    B.method = a.gradientInterpolationMethodType.decode(H);
                }
                B.name = (0, n.readUnicodeString)(t), B.colorStops = [], B.opacityStops = [];
                const ce = (0, n.readUint16)(t);
                for (let H = 0; H < ce; H++)
                    B.colorStops.push({ location: (0, n.readUint32)(t), midpoint: (0, n.readUint32)(t) / 100, color: (0, n.readColor)(t) }), (0, n.skipBytes)(t, 2);
                const F = (0, n.readUint16)(t);
                for (let H = 0; H < F; H++)
                    B.opacityStops.push({ location: (0, n.readUint32)(t), midpoint: (0, n.readUint32)(t) / 100, opacity: (0, n.readUint16)(t) / 255 });
                if ((0, n.readUint16)(t) !== 2)
                    throw new Error("Invalid grdm expansion count");
                const w = (0, n.readUint16)(t);
                if (B.smoothness = w / 4096, (0, n.readUint16)(t) !== 32)
                    throw new Error("Invalid grdm length");
                B.gradientType = (0, n.readUint16)(t) ? "noise" : "solid", B.randomSeed = (0, n.readUint32)(t), B.addTransparency = !!(0, n.readUint16)(t), B.restrictColors = !!(0, n.readUint16)(t), B.roughness = (0, n.readUint32)(t) / 4096, B.colorModel = $[(0, n.readUint16)(t)] || "rgb", B.min = [(0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768], B.max = [(0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768, (0, n.readUint16)(t) / 32768], (0, n.skipBytes)(t, b());
                for (const H of B.colorStops)
                    H.location /= w;
                for (const H of B.opacityStops)
                    H.location /= w;
                y.adjustment = B;
            }, (t, y) => {
                var b, O, B;
                const J = y.adjustment;
                (0, r.writeUint16)(t, J.method !== void 0 ? 3 : 1), (0, r.writeUint8)(t, J.reverse ? 1 : 0), (0, r.writeUint8)(t, J.dither ? 1 : 0), J.method !== void 0 && (0, r.writeSignature)(t, a.gradientInterpolationMethodType.encode(J.method)), (0, r.writeUnicodeStringWithPadding)(t, J.name || ""), (0, r.writeUint16)(t, J.colorStops && J.colorStops.length || 0);
                const ce = Math.round(((b = J.smoothness) !== null && b !== void 0 ? b : 1) * 4096);
                for (const Q of J.colorStops || [])
                    (0, r.writeUint32)(t, Math.round(Q.location * ce)), (0, r.writeUint32)(t, Math.round(Q.midpoint * 100)), (0, r.writeColor)(t, Q.color), (0, r.writeZeros)(t, 2);
                (0, r.writeUint16)(t, J.opacityStops && J.opacityStops.length || 0);
                for (const Q of J.opacityStops || [])
                    (0, r.writeUint32)(t, Math.round(Q.location * ce)), (0, r.writeUint32)(t, Math.round(Q.midpoint * 100)), (0, r.writeUint16)(t, Math.round(Q.opacity * 255));
                (0, r.writeUint16)(t, 2), (0, r.writeUint16)(t, ce), (0, r.writeUint16)(t, 32), (0, r.writeUint16)(t, J.gradientType === "noise" ? 1 : 0), (0, r.writeUint32)(t, J.randomSeed || 0), (0, r.writeUint16)(t, J.addTransparency ? 1 : 0), (0, r.writeUint16)(t, J.restrictColors ? 1 : 0), (0, r.writeUint32)(t, Math.round(((O = J.roughness) !== null && O !== void 0 ? O : 1) * 4096));
                const F = $.indexOf((B = J.colorModel) !== null && B !== void 0 ? B : "rgb");
                (0, r.writeUint16)(t, F === -1 ? 3 : F);
                for (let Q = 0; Q < 4; Q++)
                    (0, r.writeUint16)(t, Math.round((J.min && J.min[Q] || 0) * 32768));
                for (let Q = 0; Q < 4; Q++)
                    (0, r.writeUint16)(t, Math.round((J.max && J.max[Q] || 0) * 32768));
                (0, r.writeZeros)(t, 4);
            });
            function K(t) { return { c: (0, n.readInt16)(t), m: (0, n.readInt16)(t), y: (0, n.readInt16)(t), k: (0, n.readInt16)(t) }; }
            function ue(t, y) { const b = y || {}; (0, r.writeInt16)(t, b.c), (0, r.writeInt16)(t, b.m), (0, r.writeInt16)(t, b.y), (0, r.writeInt16)(t, b.k); }
            f("selc", we("selective color"), (t, y) => {
                if ((0, n.readUint16)(t) !== 1)
                    throw new Error("Invalid selc version");
                const b = (0, n.readUint16)(t) ? "absolute" : "relative";
                (0, n.skipBytes)(t, 8), y.adjustment = { type: "selective color", mode: b, reds: K(t), yellows: K(t), greens: K(t), cyans: K(t), blues: K(t), magentas: K(t), whites: K(t), neutrals: K(t), blacks: K(t) };
            }, (t, y) => { const b = y.adjustment; (0, r.writeUint16)(t, 1), (0, r.writeUint16)(t, b.mode === "absolute" ? 1 : 0), (0, r.writeZeros)(t, 8), ue(t, b.reds), ue(t, b.yellows), ue(t, b.greens), ue(t, b.cyans), ue(t, b.blues), ue(t, b.magentas), ue(t, b.whites), ue(t, b.neutrals), ue(t, b.blacks); }), f("CgEd", t => { const y = t.adjustment; return y ? y.type === "brightness/contrast" && !y.useLegacy || (y.type === "levels" || y.type === "curves" || y.type === "exposure" || y.type === "channel mixer" || y.type === "hue/saturation") && y.presetFileName !== void 0 : !1; }, (t, y, b) => {
                const O = (0, a.readVersionAndDescriptor)(t);
                if (O.Vrsn !== 1)
                    throw new Error("Invalid CgEd version");
                "presetFileName" in O ? y.adjustment = Object.assign(Object.assign({}, y.adjustment), { presetKind: O.presetKind, presetFileName: O.presetFileName }) : "curvesPresetFileName" in O ? y.adjustment = Object.assign(Object.assign({}, y.adjustment), { presetKind: O.curvesPresetKind, presetFileName: O.curvesPresetFileName }) : "mixerPresetFileName" in O ? y.adjustment = Object.assign(Object.assign({}, y.adjustment), { presetKind: O.mixerPresetKind, presetFileName: O.mixerPresetFileName }) : y.adjustment = { type: "brightness/contrast", brightness: O.Brgh, contrast: O.Cntr, meanValue: O.means, useLegacy: !!O.useLegacy, labColorOnly: !!O["Lab "], auto: !!O.Auto }, (0, n.skipBytes)(t, b());
            }, (t, y) => {
                var b, O, B, J;
                const ce = y.adjustment;
                if (ce.type === "levels" || ce.type === "exposure" || ce.type === "hue/saturation") {
                    const F = { Vrsn: 1, presetKind: (b = ce.presetKind) !== null && b !== void 0 ? b : 1, presetFileName: ce.presetFileName || "" };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", F);
                }
                else if (ce.type === "curves") {
                    const F = { Vrsn: 1, curvesPresetKind: (O = ce.presetKind) !== null && O !== void 0 ? O : 1, curvesPresetFileName: ce.presetFileName || "" };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", F);
                }
                else if (ce.type === "channel mixer") {
                    const F = { Vrsn: 1, mixerPresetKind: (B = ce.presetKind) !== null && B !== void 0 ? B : 1, mixerPresetFileName: ce.presetFileName || "" };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", F);
                }
                else if (ce.type === "brightness/contrast") {
                    const F = { Vrsn: 1, Brgh: ce.brightness || 0, Cntr: ce.contrast || 0, means: (J = ce.meanValue) !== null && J !== void 0 ? J : 127, "Lab ": !!ce.labColorOnly, useLegacy: !!ce.useLegacy, Auto: !!ce.auto };
                    (0, a.writeVersionAndDescriptor)(t, "", "null", F);
                }
                else
                    throw new Error("Unhandled CgEd case");
            });
            function pe(t) {
                const y = [];
                function b(O) {
                    var B;
                    if (O.children)
                        for (const J of O.children)
                            ((B = J.text) === null || B === void 0 ? void 0 : B.index) !== void 0 && (y[J.text.index] = J), b(J);
                }
                return b(t), y;
            }
            f("Txt2", m("engineData"), (t, y, b, O) => {
                const B = (0, n.readBytes)(t, b());
                y.engineData = (0, i.fromByteArray)(B);
                const J = pe(O), ce = (0, l.parseEngineData)(B), Q = (0, c.decodeEngineData2)(ce).ResourceDict.TextFrameSet;
                if (Q)
                    for (let w = 0; w < Q.length; w++) {
                        const G = J[w];
                        Q[w].path && G?.text && (G.text.textPath = Q[w].path);
                    }
            }, (t, y) => { const b = (0, i.toByteArray)(y.engineData); (0, r.writeBytes)(t, b); }), f("FEid", m("filterEffectsMasks"), (t, y, b) => {
                const O = (0, n.readInt32)(t);
                if (O < 1 || O > 3)
                    throw new Error(`Invalid filterEffects version ${O}`);
                for (y.filterEffectsMasks = []; b() > 8;) {
                    if ((0, n.readUint32)(t))
                        throw new Error("filterEffects: 64 bit length is not supported");
                    const B = (0, n.readUint32)(t), J = t.offset + B, ce = (0, n.readPascalString)(t, 1), F = (0, n.readInt32)(t);
                    if (F !== 1)
                        throw new Error(`Invalid filterEffect version ${F}`);
                    if ((0, n.readUint32)(t))
                        throw new Error("filterEffect: 64 bit length is not supported");
                    (0, n.readUint32)(t);
                    const Q = (0, n.readInt32)(t), w = (0, n.readInt32)(t), G = (0, n.readInt32)(t), H = (0, n.readInt32)(t), q = (0, n.readInt32)(t), j = (0, n.readInt32)(t), fe = [];
                    for (let le = 0; le < j + 2; le++)
                        if ((0, n.readInt32)(t)) {
                            if ((0, n.readUint32)(t))
                                throw new Error("filterEffect: 64 bit length is not supported");
                            const Ie = (0, n.readUint32)(t);
                            if (!Ie)
                                throw new Error("filterEffect: Empty channel");
                            const Ue = (0, n.readUint16)(t), Ce = (0, n.readBytes)(t, Ie - 2);
                            fe.push({ compressionMode: Ue, data: Ce });
                        }
                        else
                            fe.push(void 0);
                    if (y.filterEffectsMasks.push({ id: ce, top: Q, left: w, bottom: G, right: H, depth: q, channels: fe }), t.offset < J && (0, n.readUint8)(t)) {
                        const le = (0, n.readInt32)(t), ke = (0, n.readInt32)(t), Ie = (0, n.readInt32)(t), Ue = (0, n.readInt32)(t);
                        if ((0, n.readUint32)(t))
                            throw new Error("filterEffect: 64 bit length is not supported");
                        const Ce = (0, n.readUint32)(t), Ge = (0, n.readUint16)(t), v = (0, n.readBytes)(t, Ce - 2);
                        y.filterEffectsMasks[y.filterEffectsMasks.length - 1].extra = { top: le, left: ke, bottom: Ie, right: Ue, compressionMode: Ge, data: v };
                    }
                    t.offset = J;
                    let R = B;
                    for (; R % 4;)
                        t.offset++, R++;
                }
            }, (t, y) => {
                var b;
                (0, r.writeInt32)(t, 3);
                for (const O of y.filterEffectsMasks) {
                    (0, r.writeUint32)(t, 0), (0, r.writeUint32)(t, 0);
                    const B = t.offset;
                    (0, r.writePascalString)(t, O.id, 1), (0, r.writeInt32)(t, 1), (0, r.writeUint32)(t, 0), (0, r.writeUint32)(t, 0);
                    const J = t.offset;
                    (0, r.writeInt32)(t, O.top), (0, r.writeInt32)(t, O.left), (0, r.writeInt32)(t, O.bottom), (0, r.writeInt32)(t, O.right), (0, r.writeInt32)(t, O.depth);
                    const ce = Math.max(0, O.channels.length - 2);
                    (0, r.writeInt32)(t, ce);
                    for (let w = 0; w < ce + 2; w++) {
                        const G = O.channels[w];
                        (0, r.writeInt32)(t, G ? 1 : 0), G && ((0, r.writeUint32)(t, 0), (0, r.writeUint32)(t, G.data.length + 2), (0, r.writeUint16)(t, G.compressionMode), (0, r.writeBytes)(t, G.data));
                    }
                    t.view.setUint32(J - 4, t.offset - J, !1);
                    const F = (b = y.filterEffectsMasks[y.filterEffectsMasks.length - 1]) === null || b === void 0 ? void 0 : b.extra;
                    F && ((0, r.writeUint8)(t, 1), (0, r.writeInt32)(t, F.top), (0, r.writeInt32)(t, F.left), (0, r.writeInt32)(t, F.bottom), (0, r.writeInt32)(t, F.right), (0, r.writeUint32)(t, 0), (0, r.writeUint32)(t, F.data.byteLength + 2), (0, r.writeUint16)(t, F.compressionMode), (0, r.writeBytes)(t, F.data));
                    let Q = t.offset - B;
                    for (t.view.setUint32(B - 4, Q, !1); Q % 4;)
                        (0, r.writeZeros)(t, 1), Q++;
                }
            }), d("FXid", "FEid"), f("FMsk", m("filterMask"), (t, y) => { y.filterMask = { colorSpace: (0, n.readColor)(t), opacity: (0, n.readUint16)(t) / 255 }; }, (t, y) => { var b; (0, r.writeColor)(t, y.filterMask.colorSpace), (0, r.writeUint16)(t, (0, o.clamp)((b = y.filterMask.opacity) !== null && b !== void 0 ? b : 1, 0, 1) * 255); }), f("artd", t => t.artboards !== void 0, (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t); y.artboards = { count: O["Cnt "], autoExpandOffset: { horizontal: O.autoExpandOffset.Hrzn, vertical: O.autoExpandOffset.Vrtc }, origin: { horizontal: O.origin.Hrzn, vertical: O.origin.Vrtc }, autoExpandEnabled: O.autoExpandEnabled, autoNestEnabled: O.autoNestEnabled, autoPositionEnabled: O.autoPositionEnabled, shrinkwrapOnSaveEnabled: !!O.shrinkwrapOnSaveEnabled, docDefaultNewArtboardBackgroundColor: (0, a.parseColor)(O.docDefaultNewArtboardBackgroundColor), docDefaultNewArtboardBackgroundType: O.docDefaultNewArtboardBackgroundType }, (0, n.skipBytes)(t, b()); }, (t, y) => { var b, O, B, J, ce; const F = y.artboards, Q = { "Cnt ": F.count, autoExpandOffset: F.autoExpandOffset ? { Hrzn: F.autoExpandOffset.horizontal, Vrtc: F.autoExpandOffset.vertical } : { Hrzn: 0, Vrtc: 0 }, origin: F.origin ? { Hrzn: F.origin.horizontal, Vrtc: F.origin.vertical } : { Hrzn: 0, Vrtc: 0 }, autoExpandEnabled: (b = F.autoExpandEnabled) !== null && b !== void 0 ? b : !0, autoNestEnabled: (O = F.autoNestEnabled) !== null && O !== void 0 ? O : !0, autoPositionEnabled: (B = F.autoPositionEnabled) !== null && B !== void 0 ? B : !0, shrinkwrapOnSaveEnabled: (J = F.shrinkwrapOnSaveEnabled) !== null && J !== void 0 ? J : !0, docDefaultNewArtboardBackgroundColor: (0, a.serializeColor)(F.docDefaultNewArtboardBackgroundColor), docDefaultNewArtboardBackgroundType: (ce = F.docDefaultNewArtboardBackgroundType) !== null && ce !== void 0 ? ce : 1 }; (0, a.writeVersionAndDescriptor)(t, "", "null", Q, "artd"); });
            function de(t) { return Object.keys(t).map(y => t[y]).some(y => Array.isArray(y) && y.length > 1); }
            f("lfx2", t => t.effects !== void 0 && !de(t.effects), (t, y, b) => {
                if ((0, n.readUint32)(t) !== 0)
                    throw new Error("Invalid lfx2 version");
                const B = (0, a.readVersionAndDescriptor)(t);
                y.effects = (0, a.parseEffects)(B, !!t.logMissingFeatures), (0, n.skipBytes)(t, b());
            }, (t, y, b, O) => { const B = (0, a.serializeEffects)(y.effects, !!O.logMissingFeatures, !0); (0, r.writeUint32)(t, 0), (0, a.writeVersionAndDescriptor)(t, "", "null", B); }), f("cinf", m("compositorUsed"), (t, y, b) => { const O = (0, a.readVersionAndDescriptor)(t); function B(J) { return J.split(".")[1]; } y.compositorUsed = { description: O.description, reason: O.reason, engine: B(O.Engn) }, O.Vrsn && (y.compositorUsed.version = O.Vrsn), O.psVersion && (y.compositorUsed.photoshopVersion = O.psVersion), O.enableCompCore && (y.compositorUsed.enableCompCore = B(O.enableCompCore)), O.enableCompCoreGPU && (y.compositorUsed.enableCompCoreGPU = B(O.enableCompCoreGPU)), O.enableCompCoreThreads && (y.compositorUsed.enableCompCoreThreads = B(O.enableCompCoreThreads)), O.compCoreSupport && (y.compositorUsed.compCoreSupport = B(O.compCoreSupport)), O.compCoreGPUSupport && (y.compositorUsed.compCoreGPUSupport = B(O.compCoreGPUSupport)), (0, n.skipBytes)(t, b()); }, (t, y) => { const b = y.compositorUsed, O = { Vrsn: b.version || { major: 1, minor: 0, fix: 0 } }; b.photoshopVersion && (O.psVersion = b.photoshopVersion), O.description = b.description, O.reason = b.reason, O.Engn = `Engn.${b.engine}`, b.enableCompCore && (O.enableCompCore = `enable.${b.enableCompCore}`), b.enableCompCoreGPU && (O.enableCompCoreGPU = `enable.${b.enableCompCoreGPU}`), b.enableCompCoreThreads && (O.enableCompCoreThreads = `enable.${b.enableCompCoreThreads}`), b.compCoreSupport && (O.compCoreSupport = `reason.${b.compCoreSupport}`), b.compCoreGPUSupport && (O.compCoreGPUSupport = `reason.${b.compCoreGPUSupport}`), (0, a.writeVersionAndDescriptor)(t, "", "null", O); }), f("extn", t => t._extn !== void 0, (t, y) => { const b = (0, a.readVersionAndDescriptor)(t); o.MOCK_HANDLERS && (y._extn = b); }, (t, y) => { o.MOCK_HANDLERS && (0, a.writeVersionAndDescriptor)(t, "", "null", y._extn); }), f("iOpa", m("fillOpacity"), (t, y) => { y.fillOpacity = (0, n.readUint8)(t) / 255, (0, n.skipBytes)(t, 3); }, (t, y) => { (0, r.writeUint8)(t, y.fillOpacity * 255), (0, r.writeZeros)(t, 3); }), f("brst", m("channelBlendingRestrictions"), (t, y, b) => {
                for (y.channelBlendingRestrictions = []; b() > 4;)
                    y.channelBlendingRestrictions.push((0, n.readInt32)(t));
            }, (t, y) => {
                for (const b of y.channelBlendingRestrictions)
                    (0, r.writeInt32)(t, b);
            }), f("tsly", m("transparencyShapesLayer"), (t, y) => { y.transparencyShapesLayer = !!(0, n.readUint8)(t), (0, n.skipBytes)(t, 3); }, (t, y) => { (0, r.writeUint8)(t, y.transparencyShapesLayer ? 1 : 0), (0, r.writeZeros)(t, 3); });
        })(ni)), ni;
    }
    var hr;
    function pn() {
        if (hr)
            return Ye;
        hr = 1, Object.defineProperty(Ye, "__esModule", { value: !0 }), Ye.createWriter = o, Ye.getWriterBuffer = n, Ye.getWriterBufferNoCopy = r, Ye.writeUint8 = a, Ye.writeInt16 = l, Ye.writeUint16 = h, Ye.writeUint16LE = c, Ye.writeInt32 = u, Ye.writeInt32LE = f, Ye.writeUint32 = d, Ye.writeFloat32 = m, Ye.writeFloat64 = k, Ye.writeFixedPoint32 = S, Ye.writeFixedPointPath32 = x, Ye.writeBytes = N, Ye.writeZeros = z, Ye.writeSignature = M, Ye.writeAsciiString = A, Ye.writePascalString = E, Ye.writeUnicodeStringWithoutLength = D, Ye.writeUnicodeStringWithoutLengthLE = I, Ye.writeUnicodeString = T, Ye.writeUnicodeStringWithPadding = W, Ye.writeSection = p, Ye.writePsd = C, Ye.writeColor = Me, Ye.writePattern = Pe;
        const e = Wt(), i = oi(), s = or();
        function o(U = 4096) { const $ = new ArrayBuffer(U), K = new DataView($); return { buffer: $, view: K, offset: 0, tempBuffer: void 0 }; }
        function n(U) { return U.buffer.slice(0, U.offset); }
        function r(U) { return new Uint8Array(U.buffer, 0, U.offset); }
        function a(U, $) { const K = we(U, 1); U.view.setUint8(K, $); }
        function l(U, $) { const K = we(U, 2); U.view.setInt16(K, $, !1); }
        function h(U, $) { const K = we(U, 2); U.view.setUint16(K, $, !1); }
        function c(U, $) { const K = we(U, 2); U.view.setUint16(K, $, !0); }
        function u(U, $) { const K = we(U, 4); U.view.setInt32(K, $, !1); }
        function f(U, $) { const K = we(U, 4); U.view.setInt32(K, $, !0); }
        function d(U, $) { const K = we(U, 4); U.view.setUint32(K, $, !1); }
        function m(U, $) { const K = we(U, 4); U.view.setFloat32(K, $, !1); }
        function k(U, $) { const K = we(U, 8); U.view.setFloat64(K, $, !1); }
        function S(U, $) { u(U, $ * 65536); }
        function x(U, $) { u(U, $ * (1 << 24)); }
        function N(U, $) { $ && (ve(U, U.offset + $.length), new Uint8Array(U.buffer).set($, U.offset), U.offset += $.length); }
        function z(U, $) {
            for (let K = 0; K < $; K++)
                a(U, 0);
        }
        function M(U, $) {
            if ($.length !== 4)
                throw new Error(`Invalid signature: '${$}'`);
            for (let K = 0; K < 4; K++)
                a(U, $.charCodeAt(K));
        }
        function A(U, $) {
            for (let K = 0; K < $.length; K++)
                a(U, $.charCodeAt(K));
        }
        function E(U, $, K) {
            let ue = $.length;
            if (ue > 255)
                throw new Error("String too long");
            a(U, ue);
            for (let pe = 0; pe < ue; pe++) {
                const de = $.charCodeAt(pe);
                a(U, de < 128 ? de : 63);
            }
            for (; ++ue % K;)
                a(U, 0);
        }
        function D(U, $) {
            for (let K = 0; K < $.length; K++)
                h(U, $.charCodeAt(K));
        }
        function I(U, $) {
            for (let K = 0; K < $.length; K++)
                c(U, $.charCodeAt(K));
        }
        function T(U, $) { d(U, $.length), D(U, $); }
        function W(U, $) {
            d(U, $.length + 1);
            for (let K = 0; K < $.length; K++)
                h(U, $.charCodeAt(K));
            h(U, 0);
        }
        function P(U = []) {
            let $ = 0;
            for (const K of U) {
                const { width: ue, height: pe } = De(K);
                if ($ = Math.max($, 2 * pe + 2 * ue * pe), K.mask) {
                    const { width: de, height: t } = De(K.mask);
                    $ = Math.max($, 2 * t + 2 * de * t);
                }
                if (K.realMask) {
                    const { width: de, height: t } = De(K.realMask);
                    $ = Math.max($, 2 * t + 2 * de * t);
                }
                K.children && ($ = Math.max($, P(K.children)));
            }
            return $;
        }
        function p(U, $, K, ue = !1, pe = !1) {
            pe && d(U, 0);
            const de = U.offset;
            d(U, 0), K();
            let t = U.offset - de - 4, y = t;
            for (; y % $;)
                a(U, 0), y++;
            ue && (t = y), U.view.setUint32(de, t, !1);
        }
        function _(U) {
            var $;
            ($ = U.children) === null || $ === void 0 || $.forEach(_);
            const K = U.imageData;
            if (K && (K.data instanceof Uint32Array || K.data instanceof Uint16Array))
                throw new Error("imageData has incorrect bitDepth");
            if ("mask" in U && U.mask) {
                const ue = U.mask.imageData;
                if (ue && (ue.data instanceof Uint32Array || ue.data instanceof Uint16Array))
                    throw new Error("mask imageData has incorrect bitDepth");
            }
        }
        function C(U, $, K = {}) {
            var ue;
            if (!(+$.width > 0 && +$.height > 0))
                throw new Error("Invalid document size");
            if (($.width > 3e4 || $.height > 3e4) && !K.psb)
                throw new Error("Document size is too large (max is 30000x30000, use PSB format instead)");
            const pe = (ue = $.bitsPerChannel) !== null && ue !== void 0 ? ue : 8;
            if (pe !== 8)
                throw new Error("bitsPerChannel other than 8 are not supported for writing");
            _($);
            const de = Object.assign({}, $.imageResources), t = Object.assign(Object.assign({}, K), { layerIds: new Set, layerToId: new Map });
            t.generateThumbnail && (de.thumbnail = Fe($));
            let y = $.imageData;
            if (!y && $.canvas && (y = $.canvas.getContext("2d").getImageData(0, 0, $.canvas.width, $.canvas.height)), y && ($.width !== y.width || $.height !== y.height))
                throw new Error("Document canvas must have the same size as document");
            const b = !!y && (0, e.hasAlpha)(y), O = Math.max(P($.children), 8 * $.width * $.height + 2 * $.height);
            U.tempBuffer = new Uint8Array(O), M(U, "8BPS"), h(U, K.psb ? 2 : 1), z(U, 6), h(U, b ? 4 : 3), d(U, $.height), d(U, $.width), h(U, pe), h(U, 3), p(U, 1, () => {
                var w, G, H;
                if ($.palette) {
                    for (let q = 0; q < 256; q++)
                        a(U, ((w = $.palette[q]) === null || w === void 0 ? void 0 : w.r) || 0);
                    for (let q = 0; q < 256; q++)
                        a(U, ((G = $.palette[q]) === null || G === void 0 ? void 0 : G.g) || 0);
                    for (let q = 0; q < 256; q++)
                        a(U, ((H = $.palette[q]) === null || H === void 0 ? void 0 : H.b) || 0);
                }
            });
            const B = [];
            me(B, $.children), B.length || B.push({}), de.layersGroup = B.map(w => w.linkGroup || 0), de.layerGroupsEnabledId = B.map(w => w.linkGroupEnabled == !1 ? 0 : 1), p(U, 1, () => {
                for (const w of s.resourceHandlers) {
                    const G = w.has(de), H = G === !1 ? 0 : G === !0 ? 1 : G;
                    for (let q = 0; q < H; q++)
                        M(U, "8BIM"), h(U, w.key), E(U, "", 2), p(U, 2, () => w.write(U, de, q));
                }
            }), p(U, 2, () => { V(U, B, $, b, t), re(U, $.globalLayerMaskInfo), ne(U, $, $, t); }, void 0, !!t.psb);
            const J = b ? [0, 1, 2, 3] : [0, 1, 2], ce = y ? y.width : $.width, F = y ? y.height : $.height, Q = { data: new Uint8Array(ce * F * 4), width: ce, height: F };
            if (h(U, 1), e.RAW_IMAGE_DATA && $.imageDataRaw)
                console.log("writing raw image data"), N(U, $.imageDataRaw);
            else {
                if (y && Q.data.set(new Uint8Array(y.data.buffer, y.data.byteOffset, y.data.byteLength)), b) {
                    const w = Q.width * Q.height * 4, G = Q.data;
                    for (let H = 0; H < w; H += 4) {
                        const q = G[H + 3];
                        if (q != 0 && q != 255) {
                            const j = q / 255, fe = 255 * (1 - j);
                            G[H + 0] = G[H + 0] * j + fe, G[H + 1] = G[H + 1] * j + fe, G[H + 2] = G[H + 2] * j + fe;
                        }
                    }
                }
                N(U, (0, e.writeDataRLE)(U.tempBuffer, Q, J, !!K.psb));
            }
        }
        function V(U, $, K, ue, pe) {
            p(U, 4, () => {
                var de;
                l(U, ue ? -$.length : $.length);
                const t = $.map((y, b) => Ae(U.tempBuffer, y, b === 0, pe));
                for (const y of t) {
                    const { layer: b, top: O, left: B, bottom: J, right: ce, channels: F } = y;
                    u(U, O), u(U, B), u(U, J), u(U, ce), h(U, F.length);
                    for (const w of F)
                        l(U, w.id), pe.psb && d(U, 0), d(U, w.length);
                    M(U, "8BIM"), M(U, e.fromBlendMode[b.blendMode] || "norm"), a(U, Math.round((0, e.clamp)((de = b.opacity) !== null && de !== void 0 ? de : 1, 0, 1) * 255)), a(U, b.clipping ? 1 : 0);
                    let Q = 8;
                    b.transparencyProtected && (Q |= 1), b.hidden && (Q |= 2), (b.vectorMask || b.sectionDivider && b.sectionDivider.type !== 0 || b.adjustment) && (Q |= 16), b.effectsOpen && (Q |= 32), a(U, Q), a(U, 0), p(U, 1, () => { Z(U, b, y), oe(U, b), E(U, (b.name || "").substring(0, 255), 4), ne(U, b, K, pe); });
                }
                for (const y of t)
                    for (const b of y.channels)
                        h(U, b.compression), b.data && N(U, b.data);
            }, !0, pe.psb);
        }
        function Z(U, { mask: $, realMask: K }, ue) {
            p(U, 1, () => {
                if (!$ && !K)
                    return;
                let pe = 0, de = 0, t = 0;
                $ && ($.userMaskDensity !== void 0 && (pe |= 1), $.userMaskFeather !== void 0 && (pe |= 2), $.vectorMaskDensity !== void 0 && (pe |= 4), $.vectorMaskFeather !== void 0 && (pe |= 8), $.disabled && (de |= 2), $.positionRelativeToLayer && (de |= 1), $.fromVectorData && (de |= 8), pe && (de |= 16));
                const y = ue.mask || {};
                if (u(U, y.top || 0), u(U, y.left || 0), u(U, y.bottom || 0), u(U, y.right || 0), a(U, $ && $.defaultColor || 0), a(U, de), K) {
                    K.disabled && (t |= 2), K.positionRelativeToLayer && (t |= 1), K.fromVectorData && (t |= 8);
                    const b = ue.realMask || {};
                    a(U, t), a(U, K.defaultColor || 0), u(U, b.top || 0), u(U, b.left || 0), u(U, b.bottom || 0), u(U, b.right || 0);
                }
                pe && $ && (a(U, pe), $.userMaskDensity !== void 0 && a(U, Math.round($.userMaskDensity * 255)), $.userMaskFeather !== void 0 && k(U, $.userMaskFeather), $.vectorMaskDensity !== void 0 && a(U, Math.round($.vectorMaskDensity * 255)), $.vectorMaskFeather !== void 0 && k(U, $.vectorMaskFeather)), z(U, 2);
            });
        }
        function Y(U, $) { a(U, $[0]), a(U, $[1]), a(U, $[2]), a(U, $[3]); }
        function oe(U, $) {
            p(U, 1, () => {
                const K = $.blendingRanges;
                if (K) {
                    Y(U, K.compositeGrayBlendSource), Y(U, K.compositeGraphBlendDestinationRange);
                    for (const ue of K.ranges)
                        Y(U, ue.sourceRange), Y(U, ue.destRange);
                }
            });
        }
        function re(U, $) { p(U, 1, () => { $ && (h(U, $.overlayColorSpace), h(U, $.colorSpace1), h(U, $.colorSpace2), h(U, $.colorSpace3), h(U, $.colorSpace4), h(U, Math.round($.opacity * 255)), a(U, $.kind), z(U, 3)); }); }
        function ne(U, $, K, ue) {
            for (const pe of i.infoHandlers) {
                let de = pe.key;
                if (!(de === "Txt2" && ue.invalidateTextLayers) && (de === "vmsk" && ue.psb && (de = "vsms"), pe.has($))) {
                    const t = ue.psb && e.largeAdditionalInfoKeys.indexOf(de) !== -1, y = de !== "Txt2" && de !== "cinf" && de !== "extn" && de !== "CAI " && de !== "OCIO", b = de === "Txt2" || de === "luni" || de === "vmsk" || de === "artb" || de === "artd" || de === "vogk" || de === "SoLd" || de === "lnk2" || de === "vscg" || de === "vsms" || de === "GdFl" || de === "lmfx" || de === "lrFX" || de === "cinf" || de === "PlLd" || de === "Anno" || de === "CAI " || de === "OCIO" || de === "GenI" || de === "FEid" || de === "curv" || de === "CgEd" || de === "vibA" || de === "blwh" || de === "grdm";
                    M(U, t ? "8B64" : "8BIM"), M(U, de), p(U, b ? 4 : 2, () => { pe.write(U, $, K, ue); }, y, t);
                }
            }
        }
        function me(U, $) {
            if ($)
                for (const K of $) {
                    if (K.children && K.canvas)
                        throw new Error("Invalid layer, cannot have both 'canvas' and 'children' properties");
                    if (K.children && K.imageData)
                        throw new Error("Invalid layer, cannot have both 'imageData' and 'children' properties");
                    K.children ? (U.push({ name: "</Layer group>", sectionDivider: { type: 3 } }), me(U, K.children), U.push(Object.assign(Object.assign({}, K), { blendMode: K.blendMode === "pass through" ? "normal" : K.blendMode, sectionDivider: { type: K.opened === !1 ? 2 : 1, key: e.fromBlendMode[K.blendMode] || "pass", subType: 0 } }))) : U.push(Object.assign({}, K));
                }
        }
        function ae(U, $) {
            let K = U.buffer.byteLength;
            do
                K *= 2;
            while ($ > K);
            const ue = new ArrayBuffer(K), pe = new Uint8Array(ue), de = new Uint8Array(U.buffer);
            pe.set(de), U.buffer = ue, U.view = new DataView(U.buffer);
        }
        function ve(U, $) { $ > U.buffer.byteLength && ae(U, $); }
        function we(U, $) { const K = U.offset; return ve(U, U.offset += $), K; }
        function Fe(U) { const $ = (0, e.createCanvas)(10, 10); let K = 1; U.width > U.height ? ($.width = 160, $.height = Math.floor(U.height * ($.width / U.width)), K = $.width / U.width) : ($.height = 160, $.width = Math.floor(U.width * ($.height / U.height)), K = $.height / U.height); const ue = $.getContext("2d"); return ue.scale(K, K), U.imageData ? ue.drawImage((0, e.imageDataToCanvas)(U.imageData), 0, 0) : U.canvas && ue.drawImage(U.canvas, 0, 0), $; }
        function be(U, $, K, ue, pe, de) {
            let t = ue.top | 0, y = ue.left | 0, b = ue.right | 0, O = ue.bottom | 0, { width: B, height: J } = De(ue), ce = ue.imageData;
            if (!ce && ue.canvas && B && J && (ce = ue.canvas.getContext("2d").getImageData(0, 0, B, J)), ce && (ce.width !== B || ce.height !== J))
                throw new Error("Invalid imageData dimentions");
            b = y + B, O = t + J;
            let F, Q;
            e.RAW_IMAGE_DATA && K[de ? "realMaskDataRaw" : "maskDataRaw"] ? (F = K[de ? "realMaskDataRaw" : "maskDataRaw"], Q = K[de ? "realMaskDataRawCompression" : "maskDataRawCompression"]) : ce ? pe.compress ? (F = (0, e.writeDataZipWithoutPrediction)(ce, [0]), Q = 2) : (F = (0, e.writeDataRLE)(U, ce, [0], !!pe.psb), Q = 1) : (F = new Uint8Array(0), Q = 1), $.channels.push({ id: de ? -3 : -2, compression: Q, data: F, length: 2 + F.length }), $[de ? "realMask" : "mask"] = { top: t, left: y, right: b, bottom: O };
        }
        function xe(U) { return U ? { top: U.top || 0, left: U.left || 0, right: U.right || 0, bottom: U.bottom || 0 } : void 0; }
        function Ae(U, $, K, ue) {
            if ($.rawData)
                return Object.assign(Object.assign({ layer: $, channels: $.rawData.channels.map(de => { var t, y; return Object.assign(Object.assign({}, de), { length: 2 + ((y = (t = de.data) === null || t === void 0 ? void 0 : t.byteLength) !== null && y !== void 0 ? y : 0) }); }) }, xe($)), { mask: xe($.mask), realMask: xe($.realMask) });
            const pe = se(U, $, K, ue);
            return $.mask && be(U, pe, $, $.mask, ue, !1), $.realMask && be(U, pe, $, $.realMask, ue, !0), pe;
        }
        function De({ canvas: U, imageData: $ }) { var K, ue, pe, de; const t = (ue = (K = $?.width) !== null && K !== void 0 ? K : U?.width) !== null && ue !== void 0 ? ue : 0, y = (de = (pe = $?.height) !== null && pe !== void 0 ? pe : U?.height) !== null && de !== void 0 ? de : 0; return { width: t, height: y }; }
        function Le(U, $, K, ue, pe) {
            if (U.data instanceof Uint32Array || U.data instanceof Uint16Array)
                throw new Error("imageData has incorrect bit depth");
            const de = (0, e.createImageData)(ue, pe), t = U.data, y = de.data;
            for (let b = 0; b < pe; b++)
                for (let O = 0; O < ue; O++) {
                    let B = (O + $ + (b + K) * U.width) * 4, J = (O + b * ue) * 4;
                    y[J] = t[B], y[J + 1] = t[B + 1], y[J + 2] = t[B + 2], y[J + 3] = t[B + 3];
                }
            return de;
        }
        function se(U, $, K, ue) {
            var pe;
            let de = $.top | 0, t = $.left | 0, y = $.right | 0, b = $.bottom | 0, O = [{ id: -1, compression: 0, data: void 0, length: 2 }, { id: 0, compression: 0, data: void 0, length: 2 }, { id: 1, compression: 0, data: void 0, length: 2 }, { id: 2, compression: 0, data: void 0, length: 2 }], { width: B, height: J } = De($);
            if (!($.canvas || $.imageData) || !B || !J)
                return y = t, b = de, { layer: $, top: de, left: t, right: y, bottom: b, channels: O };
            y = t + B, b = de + J;
            let ce = $.imageData || $.canvas.getContext("2d").getImageData(0, 0, B, J);
            if (ue.trimImageData) {
                const Q = Ee(ce);
                if (Q.left !== 0 || Q.top !== 0 || Q.right !== ce.width || Q.bottom !== ce.height) {
                    if (t += Q.left, de += Q.top, y -= ce.width - Q.right, b -= ce.height - Q.bottom, B = y - t, J = b - de, !B || !J)
                        return { layer: $, top: de, left: t, right: y, bottom: b, channels: O };
                    ce = Le(ce, Q.left, Q.top, B, J);
                }
            }
            const F = [0, 1, 2];
            return (!K || ue.noBackground || $.mask || (0, e.hasAlpha)(ce) || e.RAW_IMAGE_DATA && (!((pe = $.imageDataRaw) === null || pe === void 0) && pe[-1])) && F.unshift(-1), O = F.map(Q => { const w = (0, e.offsetForChannel)(Q, !1); let G, H; return e.RAW_IMAGE_DATA && $.imageDataRaw ? (G = $.imageDataRaw[Q], H = $.imageDataRawCompression[Q]) : ue.compress ? (G = (0, e.writeDataZipWithoutPrediction)(ce, [w]), H = 2) : (G = (0, e.writeDataRLE)(U, ce, [w], !!ue.psb), H = 1), { id: Q, compression: H, data: G, length: 2 + G.length }; }), { layer: $, top: de, left: t, right: y, bottom: b, channels: O };
        }
        function ge({ data: U, width: $ }, K, ue, pe) {
            const de = (K * $ + ue) * 4 + 3 | 0, t = de + (pe - ue) * 4 | 0;
            for (let y = de; y < t; y = y + 4 | 0)
                if (U[y] !== 0)
                    return !1;
            return !0;
        }
        function Oe({ data: U, width: $ }, K, ue, pe) {
            const de = $ * 4 | 0, t = ue * de + K * 4 + 3 | 0;
            for (let y = ue, b = t; y < pe; y++, b = b + de | 0)
                if (U[b] !== 0)
                    return !1;
            return !0;
        }
        function Ee(U) {
            let $ = 0, K = 0, ue = U.width, pe = U.height;
            for (; $ < pe && ge(U, $, K, ue);)
                $++;
            for (; pe > $ && ge(U, pe - 1, K, ue);)
                pe--;
            for (; K < ue && Oe(U, K, $, pe);)
                K++;
            for (; ue > K && Oe(U, ue - 1, $, pe);)
                ue--;
            return { top: $, left: K, right: ue, bottom: pe };
        }
        function Me(U, $) { $ ? "r" in $ ? (h(U, 0), h(U, Math.round($.r * 257)), h(U, Math.round($.g * 257)), h(U, Math.round($.b * 257)), h(U, 0)) : "fr" in $ ? (h(U, 0), h(U, Math.round($.fr * 255 * 257)), h(U, Math.round($.fg * 255 * 257)), h(U, Math.round($.fb * 255 * 257)), h(U, 0)) : "l" in $ ? (h(U, 7), l(U, Math.round($.l * 1e4)), l(U, Math.round($.a < 0 ? $.a * 12800 : $.a * 12700)), l(U, Math.round($.b < 0 ? $.b * 12800 : $.b * 12700)), h(U, 0)) : "h" in $ ? (h(U, 1), h(U, Math.round($.h * 65535)), h(U, Math.round($.s * 65535)), h(U, Math.round($.b * 65535)), h(U, 0)) : "c" in $ ? (h(U, 2), h(U, Math.round($.c * 257)), h(U, Math.round($.m * 257)), h(U, Math.round($.y * 257)), h(U, Math.round($.k * 257))) : (h(U, 8), h(U, Math.round($.k * 1e4 / 255)), z(U, 6)) : (h(U, 0), z(U, 8)); }
        function Pe(U, $) {
            const K = $.bounds.w, ue = $.bounds.h, pe = { width: K, height: ue, data: $.data };
            d(U, 0);
            const de = U.offset;
            d(U, 1), d(U, 3), l(U, $.x), l(U, $.y), T(U, $.name + "\0"), E(U, $.id, 1), d(U, 3), d(U, 0);
            const t = U.offset, y = $.bounds.y, b = $.bounds.x, O = y + ue, B = b + K;
            d(U, y), d(U, b), d(U, O), d(U, B), d(U, 24);
            for (let F = 0; F < 26; F++) {
                const Q = F < 3 ? F : F === 25 ? 3 : -1;
                if (Q < 0) {
                    d(U, 0);
                    continue;
                }
                const w = new Uint8Array(K * ue + 2 * ue + 2 * K + 16), G = (0, e.writeDataRLE)(w, pe, [Q], !1);
                d(U, 1), d(U, G.length + 4 + 16 + 2 + 1), d(U, 8), d(U, y), d(U, b), d(U, O), d(U, B), h(U, 8), a(U, 1), N(U, G);
            }
            const J = U.offset - t;
            let ce = U.offset - de;
            for (; ce % 4;)
                z(U, 1), ce++;
            U.view.setUint32(t - 4, J, !1), U.view.setUint32(de - 4, ce, !1);
        }
        return Ye;
    }
    var On = {}, pr;
    function $s() {
        if (pr)
            return On;
        pr = 1, Object.defineProperty(On, "__esModule", { value: !0 }), On.readAbr = c;
        const e = si(), i = qt(), s = ["off", "fade", "pen pressure", "pen tilt", "stylus wheel", "initial direction", "direction", "initial rotation", "rotation"], o = ["round point", "round blunt", "round curve", "round angle", "round fan", "flat point", "flat blunt", "flat curve", "flat angle", "flat fan"], n = ["erodible point", "erodible flat", "erodible round", "erodible square", "erodible triangle", "custom"], r = { _: "brush", MixB: "mixer brush", SmTl: "smudge brush" };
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
            const f = [];
            for (let d = 0; d < u.byteLength; d++)
                f.push(u[d]);
            return f;
        }
        function c(u, f = {}) {
            var d, m, k, S;
            const x = (0, i.createReader)(u.buffer, u.byteOffset, u.byteLength), N = (0, i.readInt16)(x), z = [], M = [], A = [];
            if (N === 1 || N === 2)
                throw new Error(`Unsupported ABR version (${N})`);
            if (N === 6 || N === 7 || N === 9 || N === 10) {
                const E = (0, i.readInt16)(x);
                if (E !== 1 && E !== 2)
                    throw new Error("Unsupported ABR minor version");
                for (; x.offset < x.view.byteLength;) {
                    (0, i.checkSignature)(x, "8BIM");
                    const D = (0, i.readSignature)(x);
                    let I = (0, i.readUint32)(x);
                    const T = x.offset + I;
                    switch (D) {
                        case "samp": {
                            for (; x.offset < T;) {
                                let W = (0, i.readUint32)(x);
                                for (; W & 3;)
                                    W++;
                                const P = x.offset + W, p = (0, i.readPascalString)(x, 1);
                                (0, i.skipBytes)(x, E === 1 ? 10 : 264);
                                const _ = (0, i.readInt32)(x), C = (0, i.readInt32)(x), V = (0, i.readInt32)(x) - _, Z = (0, i.readInt32)(x) - C;
                                if (Z <= 0 || V <= 0)
                                    throw new Error("Invalid bounds");
                                const Y = (0, i.readInt16)(x), oe = (0, i.readUint8)(x), re = new Uint8Array(Z * V);
                                if (Y === 8)
                                    if (oe === 0)
                                        re.set((0, i.readBytes)(x, re.byteLength));
                                    else if (oe === 1)
                                        (0, i.readDataRLE)(x, { width: Z, height: V, data: re }, Z, V, Y, 1, [0], !1);
                                    else
                                        throw new Error("Invalid compression");
                                else if (Y === 16)
                                    if (oe === 0)
                                        for (let ne = 0; ne < re.byteLength; ne++)
                                            re[ne] = (0, i.readUint16)(x) >> 8;
                                    else
                                        throw oe === 1 ? new Error("not implemented (16bit RLE)") : new Error("Invalid compression");
                                else
                                    throw new Error("Invalid depth");
                                z.push({ id: p, bounds: { x: C, y: _, w: Z, h: V }, alpha: re }), x.offset = P;
                            }
                            break;
                        }
                        case "desc": {
                            const W = (0, e.readVersionAndDescriptor)(x, !0);
                            for (const P of W.Brsh) {
                                const p = { name: P["Nm  "], shape: l(P.Brsh), spacing: (0, e.parsePercent)(P.Spcn), wetEdges: P.Wtdg, noise: P.Nose, useBrushSize: P.useBrushSize };
                                P.interpretation != null && (p.interpretation = P.interpretation), P.protectTexture != null && (p.protectTexture = P.protectTexture), P.useTipDynamics && (p.shapeDynamics = { tiltScale: (0, e.parsePercent)(P.tiltScale), sizeDynamics: a(P.szVr), angleDynamics: a(P.angleDynamics), roundnessDynamics: a(P.roundnessDynamics), flipX: P.flipX, flipY: P.flipY, brushProjection: P.brushProjection, minimumDiameter: (0, e.parsePercent)(P.minimumDiameter), minimumRoundness: (0, e.parsePercent)(P.minimumRoundness) }), P.useScatter && (p.scatter = { count: P["Cnt "], bothAxes: P.bothAxes, countDynamics: a(P.countDynamics), scatterDynamics: a(P.scatterDynamics) }), P.useTexture && P.Txtr && (p.texture = { id: P.Txtr.Idnt, name: P.Txtr["Nm  "], blendMode: e.BlnM.decode(P.textureBlendMode), depth: (0, e.parsePercent)(P.textureDepth), depthMinimum: (0, e.parsePercent)(P.minimumDepth), depthDynamics: a(P.textureDepthDynamics), scale: (0, e.parsePercent)(P.textureScale), invert: P.InvT, brightness: P.textureBrightness, contrast: P.textureContrast, textureEachTip: !!P.TxtC });
                                const _ = P.dualBrush;
                                _ && _.useDualBrush && (p.dualBrush = { flip: _.Flip, shape: l(_.Brsh), blendMode: e.BlnM.decode(_.BlnM), useScatter: _.useScatter, spacing: (0, e.parsePercent)(_.Spcn), count: _["Cnt "], bothAxes: _.bothAxes, countDynamics: a(_.countDynamics), scatterDynamics: a(_.scatterDynamics) }), P.useColorDynamics && (p.colorDynamics = { foregroundBackground: a(P.clVr), hue: (0, e.parsePercent)(P["H   "]), saturation: (0, e.parsePercent)(P.Strt), brightness: (0, e.parsePercent)(P.Brgh), purity: (0, e.parsePercent)(P.purity), perTip: P.colorDynamicsPerTip }), P.usePaintDynamics && (p.transfer = { flowDynamics: a(P.prVr), opacityDynamics: a(P.opVr), wetnessDynamics: a(P.wtVr), mixDynamics: a(P.mxVr) }), P.useBrushPose && (p.brushPose = { overrideAngle: P.overridePoseAngle, overrideTiltX: P.overridePoseTiltX, overrideTiltY: P.overridePoseTiltY, overridePressure: P.overridePosePressure, pressure: (0, e.parsePercent)(P.brushPosePressure), tiltX: P.brushPoseTiltX, tiltY: P.brushPoseTiltY, angle: P.brushPoseAngle });
                                const C = P.toolOptions;
                                C && (p.toolOptions = { type: r[C._classID] || "brush", brushPreset: C.brushPreset, flow: (d = C.flow) !== null && d !== void 0 ? d : 100, smooth: (m = C.Smoo) !== null && m !== void 0 ? m : 0, mode: e.BlnM.decode(C["Md  "] || "BlnM.Nrml"), opacity: (k = C.Opct) !== null && k !== void 0 ? k : 100, smoothing: !!C.smoothing, smoothingValue: C.smoothingValue || 0, smoothingRadiusMode: !!C.smoothingRadiusMode, smoothingCatchup: !!C.smoothingCatchup, smoothingCatchupAtEnd: !!C.smoothingCatchupAtEnd, smoothingZoomCompensation: !!C.smoothingZoomCompensation, pressureSmoothing: !!C.pressureSmoothing, usePressureOverridesSize: !!C.usePressureOverridesSize, usePressureOverridesOpacity: !!C.usePressureOverridesOpacity, useLegacy: !!C.useLegacy }, C.prVr && (p.toolOptions.flowDynamics = a(C.prVr)), C.opVr && (p.toolOptions.opacityDynamics = a(C.opVr)), C.szVr && (p.toolOptions.sizeDynamics = a(C.szVr)), "wetness" in C && (p.toolOptions.wetness = C.wetness), "dryness" in C && (p.toolOptions.dryness = C.dryness), "mix" in C && (p.toolOptions.mix = C.mix), "autoFill" in C && (p.toolOptions.autoFill = C.autoFill), "autoClean" in C && (p.toolOptions.autoClean = C.autoClean), "loadSolidColorOnly" in C && (p.toolOptions.loadSolidColorOnly = C.loadSolidColorOnly), "sampleAllLayers" in C && (p.toolOptions.sampleAllLayers = C.sampleAllLayers), "SmdF" in C && (p.toolOptions.smudgeFingerPainting = C.SmdF), "SmdS" in C && (p.toolOptions.smudgeSampleAllLayers = C.SmdS), "Prs " in C && (p.toolOptions.strength = C["Prs "])), M.push(p);
                            }
                            break;
                        }
                        case "patt": {
                            for (; x.offset < T;)
                                A.push((0, i.readPattern)(x));
                            x.offset = T;
                            break;
                        }
                        case "phry": {
                            const W = (0, e.readVersionAndDescriptor)(x);
                            f.logMissingFeatures && !((S = W.hierarchy) === null || S === void 0) && S.length;
                            break;
                        }
                        default: throw new Error(`Invalid brush type: ${D}`);
                    }
                    for (; I % 4;)
                        x.offset++, I++;
                }
            }
            else
                throw new Error(`Unsupported ABR version (${N})`);
            return { samples: z, patterns: A, brushes: M };
        }
        return On;
    }
    var Rn = {}, mr;
    function Ws() {
        if (mr)
            return Rn;
        mr = 1, Object.defineProperty(Rn, "__esModule", { value: !0 }), Rn.readCsh = s;
        const e = oi(), i = qt();
        function s(o) {
            const n = (0, i.createReader)(o.buffer, o.byteOffset, o.byteLength), r = { shapes: [] };
            if ((0, i.checkSignature)(n, "cush"), (0, i.readUint32)(n) !== 2)
                throw new Error("Invalid version");
            const a = (0, i.readUint32)(n);
            for (let l = 0; l < a; l++) {
                const h = (0, i.readUnicodeString)(n);
                for (; n.offset % 4;)
                    n.offset++;
                if ((0, i.readUint32)(n) !== 1)
                    throw new Error("Invalid shape version");
                const c = (0, i.readUint32)(n), u = n.offset + c, f = (0, i.readPascalString)(n, 1), d = (0, i.readUint32)(n), m = (0, i.readUint32)(n), k = (0, i.readUint32)(n), x = (0, i.readUint32)(n) - m, N = k - d, z = { paths: [] };
                (0, e.readVectorMask)(n, z, x, N, u - n.offset), r.shapes.push(Object.assign({ name: h, id: f, width: x, height: N }, z)), n.offset = u;
            }
            return r;
        }
        return Rn;
    }
    var lt = {}, gr;
    function Xs() {
        if (gr)
            return lt;
        gr = 1, Object.defineProperty(lt, "__esModule", { value: !0 }), lt.Compression = lt.ChannelID = lt.LayerCompCapturedInfo = lt.SectionDividerType = lt.ColorMode = void 0;
        var e;
        (function (r) { r[r.Bitmap = 0] = "Bitmap", r[r.Grayscale = 1] = "Grayscale", r[r.Indexed = 2] = "Indexed", r[r.RGB = 3] = "RGB", r[r.CMYK = 4] = "CMYK", r[r.Multichannel = 7] = "Multichannel", r[r.Duotone = 8] = "Duotone", r[r.Lab = 9] = "Lab"; })(e || (lt.ColorMode = e = {}));
        var i;
        (function (r) { r[r.Other = 0] = "Other", r[r.OpenFolder = 1] = "OpenFolder", r[r.ClosedFolder = 2] = "ClosedFolder", r[r.BoundingSectionDivider = 3] = "BoundingSectionDivider"; })(i || (lt.SectionDividerType = i = {}));
        var s;
        (function (r) { r[r.None = 0] = "None", r[r.Visibility = 1] = "Visibility", r[r.Position = 2] = "Position", r[r.Appearance = 4] = "Appearance"; })(s || (lt.LayerCompCapturedInfo = s = {}));
        var o;
        (function (r) { r[r.Color0 = 0] = "Color0", r[r.Color1 = 1] = "Color1", r[r.Color2 = 2] = "Color2", r[r.Color3 = 3] = "Color3", r[r.Transparency = -1] = "Transparency", r[r.UserMask = -2] = "UserMask", r[r.RealUserMask = -3] = "RealUserMask"; })(o || (lt.ChannelID = o = {}));
        var n;
        return (function (r) { r[r.RawData = 0] = "RawData", r[r.RleCompressed = 1] = "RleCompressed", r[r.ZipWithoutPrediction = 2] = "ZipWithoutPrediction", r[r.ZipWithPrediction = 3] = "ZipWithPrediction"; })(n || (lt.Compression = n = {})), lt;
    }
    var yr;
    function qs() {
        return yr || (yr = 1, (function (e) {
            var i = zt && zt.__createBinding || (Object.create ? (function (f, d, m, k) { k === void 0 && (k = m); var S = Object.getOwnPropertyDescriptor(d, m); (!S || ("get" in S ? !d.__esModule : S.writable || S.configurable)) && (S = { enumerable: !0, get: function () { return d[m]; } }), Object.defineProperty(f, k, S); }) : (function (f, d, m, k) { k === void 0 && (k = m), f[k] = d[m]; })), s = zt && zt.__exportStar || function (f, d) {
                for (var m in f)
                    m !== "default" && !Object.prototype.hasOwnProperty.call(d, m) && i(d, f, m);
            };
            Object.defineProperty(e, "__esModule", { value: !0 }), e.getCompositeCanvas = e.getCompositeImageData = e.getLayerRealMaskCanvas = e.getLayerMaskCanvas = e.getLayerCanvas = e.getLayerRealMaskImageData = e.getLayerMaskImageData = e.getLayerImageData = e.decodeLayerPixels = e.byteArrayToBase64 = e.initializeCanvas = void 0, e.readPsd = l, e.writePsd = h, e.writePsdUint8Array = c, e.writePsdBuffer = u;
            const o = pn(), n = qt();
            Object.defineProperty(e, "decodeLayerPixels", { enumerable: !0, get: function () { return n.decodeLayerPixels; } }), Object.defineProperty(e, "getLayerImageData", { enumerable: !0, get: function () { return n.getLayerImageData; } }), Object.defineProperty(e, "getLayerMaskImageData", { enumerable: !0, get: function () { return n.getLayerMaskImageData; } }), Object.defineProperty(e, "getLayerRealMaskImageData", { enumerable: !0, get: function () { return n.getLayerRealMaskImageData; } }), Object.defineProperty(e, "getLayerCanvas", { enumerable: !0, get: function () { return n.getLayerCanvas; } }), Object.defineProperty(e, "getLayerMaskCanvas", { enumerable: !0, get: function () { return n.getLayerMaskCanvas; } }), Object.defineProperty(e, "getLayerRealMaskCanvas", { enumerable: !0, get: function () { return n.getLayerRealMaskCanvas; } }), Object.defineProperty(e, "getCompositeImageData", { enumerable: !0, get: function () { return n.getCompositeImageData; } }), Object.defineProperty(e, "getCompositeCanvas", { enumerable: !0, get: function () { return n.getCompositeCanvas; } });
            const r = ii();
            s($s(), e), s(Ws(), e);
            var a = Wt();
            Object.defineProperty(e, "initializeCanvas", { enumerable: !0, get: function () { return a.initializeCanvas; } }), s(Xs(), e), e.byteArrayToBase64 = r.fromByteArray;
            function l(f, d) { const m = "buffer" in f ? (0, n.createReader)(f.buffer, f.byteOffset, f.byteLength) : (0, n.createReader)(f); return (0, n.readPsd)(m, d); }
            function h(f, d) { const m = (0, o.createWriter)(); return (0, o.writePsd)(m, f, d), (0, o.getWriterBuffer)(m); }
            function c(f, d) { const m = (0, o.createWriter)(); return (0, o.writePsd)(m, f, d), (0, o.getWriterBufferNoCopy)(m); }
            function u(f, d) {
                if (typeof Buffer > "u")
                    throw new Error("Buffer not supported on this platform");
                return Buffer.from(c(f, d));
            }
        })(zt)), zt;
    }
    var wr = qs();
    function Zs(e) {
        const i = e.rigPhysics;
        if (i === void 0)
            return;
        const s = (a, l) => {
            if (!a || typeof a != "object" || Array.isArray(a) || Object.keys(a).some(h => !l.includes(h)))
                throw new RangeError("Invalid physics fields");
        }, o = a => {
            if (typeof a != "number" || !Number.isFinite(a) || !Number.isFinite(Math.fround(a)) || Math.abs(a) > 1e6)
                throw new RangeError("Invalid physics number");
        };
        if (s(i, ["version", "fps", "groups"]), i.version !== 1 || i.fps !== null && (!Number.isFinite(i.fps) || i.fps < 1 || i.fps > 240) || !Array.isArray(i.groups) || i.groups.length > 128)
            throw new RangeError("Invalid physics version/fps/group budget");
        const n = new Set, r = new Set(e.parameters.map(a => a.id));
        for (const a of i.groups) {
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
                for (const f of h) {
                    if (s(f, c ? ["parameter", "weight", "type", "reflect", "vertex", "scale"] : ["parameter", "weight", "type", "reflect"]), !r.has(f.parameter) || u.has(f.parameter) || !Number.isFinite(f.weight) || f.weight < 0 || f.weight > 100 || !["x", "angle"].includes(f.type) || typeof f.reflect != "boolean")
                        throw new RangeError("Invalid physics link");
                    if (u.add(f.parameter), c) {
                        const d = f;
                        if (!Number.isInteger(d.vertex) || d.vertex < 1 || d.vertex > a.segments.length || !Number.isFinite(d.scale))
                            throw new RangeError("Invalid physics output");
                    }
                }
            }
        }
    }
    function Ys(e) {
        const i = e.viewAssets;
        if (i) {
            if (Object.keys(i).sort().join() !== "materials,references")
                throw new RangeError("Invalid view assets");
            for (const s of [i.references, i.materials]) {
                if (!Array.isArray(s) || s.length > 256)
                    throw new RangeError("View asset budget");
                const o = new Set;
                for (const n of s) {
                    if (Object.keys(n).some(r => !["id", "opacity", "rect", "rotation", "textureId", "flipX", "flipY", "pins"].includes(r)) || n.flipX !== void 0 && typeof n.flipX != "boolean" || n.flipY !== void 0 && typeof n.flipY != "boolean" || n.pins !== void 0 && (!Array.isArray(n.pins) || n.pins.length > 256 || n.pins.some(r => !r || typeof r != "object" || !Object.keys(r).length || Object.entries(r).some(([a, l]) => !e.parameters.some(h => h.id === a && l >= h.min && l <= h.max) || !Number.isFinite(l)))) || !n.id?.trim() || o.has(n.id) || !e.textures?.some(r => r.id === n.textureId) || !Number.isFinite(n.rotation) || !Number.isFinite(n.opacity) || n.opacity < 0 || n.opacity > 1 || !n.rect || Object.keys(n.rect).sort().join() !== "height,left,top,width" || !Object.values(n.rect).every(Number.isFinite) || n.rect.width <= 0 || n.rect.height <= 0)
                        throw new RangeError("Invalid view raster");
                    o.add(n.id);
                }
            }
        }
    }
    function Ks(e) {
        const i = e.deformPaths ?? [];
        if (!Array.isArray(i) || i.length > 4096)
            throw new RangeError("Path budget");
        const s = new Set;
        for (const o of i) {
            const n = e.meshes.find(r => r.id === o.drawableId);
            if (!n || !o.id?.trim() || s.has(o.id) || Object.keys(o).sort().join() !== "closed,drawableId,editLevel,hardness,id,points,width" || !Number.isFinite(o.width) || o.width < 0 || !Number.isFinite(o.hardness) || o.hardness < 0 || o.hardness > 100 || ![2, 3].includes(o.editLevel) || typeof o.closed != "boolean" || !Array.isArray(o.points) || o.points.length < (o.closed ? 3 : 2) || o.points.length > 128)
                throw new RangeError("Invalid deform path");
            s.add(o.id);
            for (const r of o.points) {
                if (Object.keys(r).sort().join() !== "a,b,c,corner,wa,wb,wc" || typeof r.corner != "boolean" || ![r.a, r.b, r.c].every(l => Number.isInteger(l) && l >= 0 && l < n.forms[0].length / 2) || ![r.wa, r.wb, r.wc].every(Number.isFinite) || Math.abs(r.wa + r.wb + r.wc - 1) >= .001)
                    throw new RangeError("Invalid path binding");
                let a = !1;
                for (let l = 0; l < n.indices.length; l += 3)
                    n.indices[l] === r.a && n.indices[l + 1] === r.b && n.indices[l + 2] === r.c && (a = !0);
                if (!a)
                    throw new RangeError("Path binding must reference a mesh triangle");
            }
        }
    }
    function br(e, i) {
        const s = [], o = new Set;
        for (; i !== null;) {
            if (o.has(i))
                throw new RangeError("Material folder cycle");
            o.add(i);
            const n = e.folders.find(r => r.id === i);
            if (!n)
                throw new RangeError("Missing material folder");
            s.push(n), i = n.parentId;
        }
        return s;
    }
    function vr(e) {
        if (!e || typeof e != "object" || Object.keys(e).some(a => !["folders", "items"].includes(a)) || !Array.isArray(e.folders) || !Array.isArray(e.items) || e.folders.length > 4096 || e.items.length > 4096)
            throw new RangeError("Material library budget");
        if (new TextEncoder().encode(JSON.stringify(e)).byteLength > 4 * 1024 * 1024)
            throw new RangeError("Material metadata byte budget");
        for (const a of [...e.folders, ...e.items])
            if (a.tags !== void 0 && (!Array.isArray(a.tags) || a.tags.length > 32 || new Set(a.tags).size !== a.tags.length || a.tags.some(l => typeof l != "string" || !l || l.length > 64 || /[\s,;#]/u.test(l) || [...l].some(h => h.charCodeAt(0) < 32))))
                throw new RangeError("Invalid material tags");
        const i = new Set, s = a => typeof a == "string" && a.length > 0 && a.length <= 1024 && ![...a].some(l => l.charCodeAt(0) < 32 || l.charCodeAt(0) === 127);
        for (const a of [...e.folders, ...e.items]) {
            if (!a || typeof a != "object" || !s(a.id) || !s(a.name) || i.has(a.id))
                throw new RangeError("Invalid material metadata");
            i.add(a.id);
        }
        const o = a => s(a) && ![".", ".."].includes(a) && !/[\\/:]/.test(a), n = new Set;
        for (const a of e.folders) {
            if (Object.keys(a).some(h => !["id", "name", "parentId", "tags"].includes(h)) || !o(a.name) || a.parentId !== null && !s(a.parentId))
                throw new RangeError("Invalid material folder");
            const l = JSON.stringify([a.parentId, a.name]);
            if (n.has(l))
                throw new RangeError("Duplicate material folder");
            n.add(l), br(e, a.id);
        }
        const r = new Set;
        for (const a of e.items) {
            if (Object.keys(a).some(u => !["id", "name", "folderId", "path", "tags", "placement"].includes(u)) || !o(a.name) || a.folderId !== null && !s(a.folderId) || !s(a.path) || a.path.includes("\\") || a.path.includes(":") || a.path.split("/").some(u => !u || u === "." || u === ".."))
                throw new RangeError("Invalid material path");
            const l = a.path.split("/"), h = l.pop(), c = br(e, a.folderId).reverse().map(u => u.name).join("/");
            if (l.join("/") !== c || h.replace(/\.[^.]+$/, "") !== a.name || r.has(a.path))
                throw new RangeError("Inconsistent or duplicate material path");
            if (a.placement != null) {
                const u = a.placement;
                if (Object.keys(u).sort().join(",") !== "height,left,top,width" || !Object.values(u).every(Number.isFinite) || u.width <= 0 || u.height <= 0)
                    throw new RangeError("Invalid material placement");
            }
            r.add(a.path);
        }
    }
    function Js(e) {
        if (!e || Object.keys(e).some(i => !["anchors", "head", "roll"].includes(i)) || !Array.isArray(e.anchors) || e.anchors.length !== 6 || !Array.isArray(e.head) || e.head.length !== 4 || ![...e.anchors, ...e.head].every(Number.isFinite) || e.anchors[2] <= e.anchors[0] || e.anchors[3] <= e.anchors[1] || e.roll !== void 0 && !Number.isFinite(e.roll))
            throw new RangeError("Invalid skeleton calibration");
    }
    function Qs(e) {
        const i = e.authoring?.swingAuthors;
        if (i === void 0)
            return;
        if (!Array.isArray(i))
            throw new RangeError("Invalid swing authors");
        const s = new Set, o = (r, a) => {
            if (!r || Object.keys(r).sort().join() !== [...a].sort().join())
                throw new RangeError("Invalid swing author fields");
        }, n = r => {
            if (!Array.isArray(r) || r.some(a => typeof a != "string" || !a.trim()) || new Set(r).size !== r.length)
                throw new RangeError("Invalid swing author IDs");
        };
        for (const r of i) {
            if (o(r, ["id", "name", "targets", "motions", "journal"]), typeof r.id != "string" || !r.id.trim() || s.has(r.id) || typeof r.name != "string")
                throw new RangeError("Invalid swing author identity");
            if (s.add(r.id), n(r.targets), !r.targets.length || !Array.isArray(r.motions) || !r.motions.length || r.motions.length > 2)
                throw new RangeError("Invalid swing author motions");
            const a = new Set;
            for (const l of r.motions) {
                if (o(l, ["config", "parameterIds", "generatedIds"]), n(l.parameterIds), n(l.generatedIds), !l.generatedIds.length || a.has(l.config.kind))
                    throw new RangeError("Invalid swing author direction");
                a.add(l.config.kind);
                for (const h of l.generatedIds) {
                    const c = e.authoring?.swings?.find(u => u.id === h);
                    if (!c || c.authorGroup !== r.id || JSON.stringify(c.swingAuthor) !== JSON.stringify(l.config) || JSON.stringify(c.swingNative?.parameterIds) !== JSON.stringify(l.parameterIds))
                        throw new RangeError("Stale swing author projection");
                }
            }
            if (!Array.isArray(r.journal))
                throw new RangeError("Invalid swing author journal");
            for (const l of r.journal)
                o(l, ["added", "removed"]), n(l.added), n(l.removed);
        }
    }
    function eo(e) {
        const i = e.authoring?.hairPhysics;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 32)
            throw new RangeError("Hair physics budget");
        const s = new Set;
        for (const o of i) {
            if (!o || typeof o.id != "string" || !o.id || s.has(o.id) || !e.parameters.some(n => n.id === o.output) || !Array.isArray(o.inputs) || o.inputs.length !== 4 || o.inputs.some(n => !e.parameters.some(r => r.id === n.parameterId) || !Number.isFinite(n.weight) || n.weight < 0 || n.weight > 100 || !["X", "Angle"].includes(n.type) || typeof n.reflect != "boolean") || !o.normalization || [o.normalization.position, o.normalization.angle].some(n => !Array.isArray(n) || n.length !== 3 || !n.every(Number.isFinite) || !(n[0] < n[1] && n[1] < n[2])) || !Array.isArray(o.vertices) || o.vertices.length !== 2 || o.vertices.some(n => ![n.x, n.y, n.mobility, n.delay, n.acceleration, n.radius].every(Number.isFinite) || n.mobility < 0 || n.mobility > 1 || n.radius < 0 || n.delay < 0) || o.vertexIndex !== 1 || ![o.scale, o.weight, o.angleScale].every(Number.isFinite) || typeof o.reflect != "boolean")
                throw new RangeError("Invalid hair physics");
            s.add(o.id);
        }
    }
    const to = new Set("hair back front headwear face detail eye iris brow white lash closed eyewear ear accessory nose mouth teeth upper lower tongue neck accessory top arm bottom leg foot tail wings object open left right".split(" "));
    function no(e) {
        if (!Array.isArray(e) || e.some(s => typeof s != "string"))
            throw new RangeError("Expected tag strings");
        const i = [...new Set(e.map(s => (() => { const o = s.normalize("NFKC").trim().replace(/\s+/g, " "); return to.has(o.toLowerCase()) ? o.toLowerCase() : o; })()))];
        if (i.some(s => !s || s.length > 48 || /[,\p{Cc}]/u.test(s)))
            throw new RangeError("Invalid layer tags");
        return i;
    }
    function io(e) {
        if (Array.isArray(e) && e.includes("left") && e.includes("right"))
            throw new RangeError("A layer is left or right, not both");
        if (JSON.stringify(no(e)) !== JSON.stringify(e))
            throw new RangeError("Layer tags must be normalized and unique");
    }
    const ro = [["BACK_HAIR", ["hair", "back"]], ["FRONT_HAIR", ["hair", "front"]], ["HEADWEAR", ["headwear"]], ["FACE", ["face"]], ["FACE_DETAIL", ["face", "detail"]], ["IRIDES", ["eye", "iris"]], ["EYEBROW", ["brow"]], ["EYEWHITE", ["eye", "white"]], ["EYELASH", ["eye", "lash"]], ["EYE_CLOSE", ["eye", "closed"]], ["EYEWEAR", ["eyewear"]], ["EARS", ["ear"]], ["EARWEAR", ["ear", "accessory"]], ["NOSE", ["nose"]], ["MOUTH", ["mouth"]], ["MOUTH_OPEN", ["mouth", "open"]], ["MOUTH_CLOSE", ["mouth", "closed"]], ["TOOTH_T", ["teeth", "upper"]], ["TOOTH_B", ["teeth", "lower"]], ["TONGUE", ["tongue"]], ["NECK", ["neck"]], ["NECKWEAR", ["neck", "accessory"]], ["TOPWEAR", ["top"]], ["HANDWEAR", ["arm"]], ["BOTTOMWEAR", ["bottom"]], ["LEGWEAR", ["leg"]], ["FOOTWEAR", ["foot"]], ["TAIL", ["tail"]], ["WINGS", ["wings"]], ["OBJECTS", ["object"]]].map(([e]) => e);
    function Ir(e) {
        if (!e || Object.keys(e).sort().join(",") !== "parameter,role,side,switch_id,type" || !["PRESET", "TOGGLE", "SWITCH"].includes(e.type) || ![...ro, "UNKNOWN"].includes(e.role) || !["LEFT", "RIGHT", "NONE"].includes(e.side) || typeof e.parameter != "string" || !Number.isSafeInteger(e.switch_id) || e.switch_id < 0)
            throw new RangeError("Invalid layer classification");
    }
    function so(e, i) {
        if (!e || Object.keys(e).filter(o => o !== "baseline").sort().join(",") !== "generated,layerIds,pendingClassifications,referenceLayerIds,refreshLayerIds" || typeof e.generated != "boolean")
            throw new RangeError("Invalid generation state");
        const s = new Set(i.map(o => o.id));
        for (const o of [e.layerIds, e.referenceLayerIds, e.refreshLayerIds])
            if (!Array.isArray(o) || new Set(o).size !== o.length || o.some(n => !s.has(n)))
                throw new RangeError("Invalid generation layer IDs");
        if (!e.pendingClassifications || typeof e.pendingClassifications != "object" || Array.isArray(e.pendingClassifications))
            throw new RangeError("Invalid pending classifications");
        for (const [o, n] of Object.entries(e.pendingClassifications)) {
            if (!e.generated || !e.layerIds.includes(o) || e.referenceLayerIds.includes(o))
                throw new RangeError("Pending classification requires generated layer");
            Ir(n);
        }
        if (e.refreshLayerIds.some(o => !e.generated || !e.layerIds.includes(o) || e.referenceLayerIds.includes(o)))
            throw new RangeError("Cannot refresh ungenerated layer");
    }
    function oo(e) {
        const i = Float32Array.from(e);
        for (let s = 0; s < i.length; s++)
            if (!Number.isFinite(i[s]) || s > 0 && i[s] <= i[s - 1])
                throw new RangeError("Axis keys must be finite and strictly increasing after Float32 conversion");
        return i;
    }
    const ao = 1e6;
    function Qe(e) {
        const i = new Set;
        let s = 1;
        return { axes: e.map(n => {
                if (!n.parameterId || i.has(n.parameterId))
                    throw new RangeError("Empty or duplicate parameter ID");
                i.add(n.parameterId);
                const r = oo(n.keys);
                if (!r.length)
                    throw new RangeError("Grid axis must have keys");
                if (s *= r.length, !Number.isSafeInteger(s) || s > ao)
                    throw new RangeError("Grid cell budget exceeded");
                return { parameterId: n.parameterId, keys: r };
            }), cellCount: s };
    }
    function lo(e) {
        if (!e || e.schemaVersion !== 1 || !Array.isArray(e.meshes) || e.meshes.length > 256 || Object.keys(e).some(n => !["meshes", "parameters", "rotations", "schemaVersion", "nativeCascade"].includes(n)))
            throw new RangeError("Invalid generated rig");
        const i = e.meshes.map(n => {
            if (!n || Object.keys(n).some(r => !["id", "parentId", "textureId", "uvs", "grid", "forms", "indices"].includes(r)) || !Array.isArray(n.grid) || n.grid.length > 4 || n.grid.some(r => !r || Object.keys(r).sort().join() !== "keys,parameterId" || typeof r.parameterId != "string" || !Array.isArray(r.keys) || r.keys.length > 256 || r.keys.some(a => typeof a != "number" || !Number.isFinite(a))) || !Array.isArray(n.indices) || n.indices.length > 393216 || n.indices.some(r => !Number.isInteger(r) || r < 0 || r > 65535) || !Array.isArray(n.forms) || n.forms.length > 256 || n.forms.some(r => !Array.isArray(r) || r.length > 131072 || r.some(a => typeof a != "number" || !Number.isFinite(a))) || n.uvs !== void 0 && (!Array.isArray(n.uvs) || n.uvs.some(r => typeof r != "number" || !Number.isFinite(r))))
                throw new RangeError("Invalid generated mesh");
            return { ...n, grid: Qe(n.grid), forms: n.forms.map(r => new Float32Array(r)), indices: new Uint16Array(n.indices), uvs: n.uvs ? new Float32Array(n.uvs) : void 0 };
        }), s = { schemaVersion: 1, parameters: structuredClone(e.parameters), rotations: structuredClone(e.rotations), meshes: i, ...e.nativeCascade ? { authoring: { canvas: { width: 1, height: 1 }, layers: [], bones: [], nativeCascade: structuredClone(e.nativeCascade) } } : {} }, o = [...new Set(s.meshes.flatMap(n => n.textureId === void 0 ? [] : [n.textureId]))];
        return qe({ ...s, textures: o.map(n => ({ id: n, width: 1, height: 1, rgba: new Uint8Array(4) })) }), s;
    }
    function co(e) {
        if (e !== void 0) {
            if (!e || Object.keys(e).some(i => !["baseline", "generation", "version", "issues"].includes(i)) || e.version !== 1 || !Number.isSafeInteger(e.generation) || e.generation < 0)
                throw new RangeError("Invalid regeneration checkpoint");
            if (e.issues !== void 0 && (!Array.isArray(e.issues) || e.issues.length > 4096 || e.issues.some(i => !i || !["CONFLICT", "REMOVED_EDITED", "AUTHORED_DELETED", "REPARENTED", "RETIRED_KEPT", "SAMPLED", "ASSOCIATION_KEPT"].includes(i.kind) || typeof i.target != "string" || i.field !== void 0 && typeof i.field != "string")))
                throw new RangeError("Invalid regeneration issues");
            lo(e.baseline);
        }
    }
    function it(e, i) { return e.authoring?.objectChannelOverrides?.find(s => s.target.kind === i.kind && s.target.id === i.id)?.channels; }
    function fo(e) {
        const i = e.authoring?.objectChannelOverrides;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 768)
            throw new RangeError("Override budget");
        const s = (n, r) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(a => !r.includes(a)))
                throw new RangeError("Invalid override fields");
        }, o = new Set;
        for (const n of i) {
            s(n, ["target", "channels"]), s(n.target, ["kind", "id"]);
            const { kind: r, id: a } = n.target, l = r === "mesh" ? e.meshes : r === "part" ? e.authoring?.parts : r === "glue" ? e.authoring?.glues : void 0;
            if (typeof a != "string" || !l?.some(c => c.id === a))
                throw new RangeError("Missing override target");
            const h = `${r}:${a}`;
            if (o.has(h))
                throw new RangeError("Duplicate override target");
            o.add(h), s(n.channels, r === "glue" ? ["intensity"] : r === "mesh" ? ["positions", "visible", "opacity", "drawOrder", "multiply", "screen", "culling", "invertMask"] : ["visible", "opacity", "drawOrder", "multiply", "screen"]);
            for (const [c, u] of Object.entries(n.channels))
                if (c === "positions") {
                    const f = e.meshes.find(d => d.id === a)?.forms[0]?.length ?? 0;
                    if (r !== "mesh" || !Array.isArray(u) || u.length !== f || f < 6 || f > 131072 || f % 2 || Array.from(u).some(d => typeof d != "number" || !Number.isFinite(Math.fround(d))))
                        throw new RangeError("Invalid override positions");
                }
                else if (c === "visible" || c === "culling" || c === "invertMask") {
                    if (typeof u != "boolean")
                        throw new RangeError("Invalid override visibility");
                }
                else if (c === "multiply" || c === "screen") {
                    if (!Array.isArray(u) || u.length !== 3 || u.some(f => !Number.isFinite(f) || f < 0 || f > 1))
                        throw new RangeError("Invalid override color");
                }
                else if (typeof u != "number" || !Number.isFinite(u) || c !== "drawOrder" && (u < 0 || u > 1))
                    throw new RangeError("Invalid override scalar");
        }
    }
    function uo(e) {
        const i = e.authoring?.objectBlendShapes;
        if (i === void 0)
            return;
        const s = () => { throw new RangeError("Invalid object blend shape"); }, o = (c, u, f = []) => { (!c || typeof c != "object" || Array.isArray(c) || u.some(d => !(d in c)) || Object.keys(c).some(d => ![...u, ...f].includes(d))) && s(); }, n = c => typeof c == "number" && Number.isFinite(c), r = c => n(c) && c >= 0 && c <= 1, a = c => e.parameters.find(u => u.id === c) ?? s();
        (!Array.isArray(i) || i.length > 1024) && s();
        const l = new Set;
        let h = 0;
        for (const c of i) {
            o(c, ["id", "target", "binding"]), (typeof c.id != "string" || !c.id.length || c.id.length > 256 || l.has(c.id)) && s(), l.add(c.id), o(c.target, ["kind", "id"]);
            const { kind: u, id: f } = c.target;
            typeof f != "string" && s();
            const d = e.meshes.find(S => S.id === f);
            (u === "mesh" ? d : u === "part" ? e.authoring?.parts?.find(S => S.id === f) : u === "glue" && e.authoring?.glues?.find(S => S.id === f)) || s();
            const m = c.binding;
            o(m, ["parameterId", "keys", "neutralIndex", "forms"], ["limits"]);
            const k = a(m.parameterId);
            (!Array.isArray(m.keys) || m.keys.length < 2 || m.keys.length > 64 || m.keys.some((S, x) => !n(S) || S < k.min || S > k.max || x > 0 && S <= m.keys[x - 1]) || !Number.isInteger(m.neutralIndex) || m.neutralIndex < 0 || m.neutralIndex >= m.keys.length || !Array.isArray(m.forms) || m.forms.length !== m.keys.length || m.forms[m.neutralIndex] !== null) && s();
            for (const S of m.forms)
                if (S !== null) {
                    o(S, [], u === "mesh" ? ["positions", "opacity", "drawOrder", "multiply", "screen"] : u === "part" ? ["opacity", "drawOrder", "multiply", "screen"] : ["intensity"]), Object.keys(S).length || s();
                    for (const x of ["opacity", "intensity"])
                        S[x] !== void 0 && !r(S[x]) && s();
                    S.drawOrder !== void 0 && (!n(S.drawOrder) || Math.abs(S.drawOrder) > 1e6) && s();
                    for (const x of ["multiply", "screen"])
                        S[x] !== void 0 && (!Array.isArray(S[x]) || S[x].length !== 3 || !S[x].every(r)) && s();
                    S.positions !== void 0 && (!Array.isArray(S.positions) || S.positions.length !== d.forms[0].length || !S.positions.every(n)) && s(), h += (S.positions?.length ?? 0) + 9, h > 1e6 && s();
                }
            if (m.limits !== void 0) {
                (!Array.isArray(m.limits) || m.limits.length > 64) && s();
                const S = new Set;
                for (const x of m.limits) {
                    o(x, ["parameterId", "points"]);
                    const N = a(x.parameterId);
                    S.has(x.parameterId) && s(), S.add(x.parameterId), (!Array.isArray(x.points) || !x.points.length || x.points.length > 64) && s(), x.points.forEach((z, M) => { o(z, ["value", "weight"]), (!n(z.value) || z.value < N.min || z.value > N.max || !r(z.weight) || M > 0 && z.value <= x.points[M - 1].value) && s(); });
                }
            }
        }
    }
    function kr(e) {
        const i = e.authoring?.nativeCascade;
        if (!i)
            return;
        const s = (c, u, f = []) => {
            if (!c || typeof c != "object" || Array.isArray(c) || u.some(d => !(d in c)) || Object.keys(c).some(d => ![...u, ...f].includes(d)))
                throw new RangeError(`Invalid native cascade fields: expected ${u.join(",")}; got ${Object.keys(c ?? {}).join(",")}`);
        };
        if (s(i, ["coordinateSpace", "deformers", "bindings"], ["runtimeCanvas", "ownershipOnlyParts", "renderGroups"]), i.coordinateSpace !== "cubism-y-down" || !Array.isArray(i.deformers) || i.deformers.length > 256 || !Array.isArray(i.bindings) || i.bindings.length > 256)
            throw new RangeError("Native cascade budget/space");
        const o = new Set;
        let n = 0;
        for (const c of i.deformers) {
            if (s(c, ["id", "parentId", "type", "grid"], ["partId", "enabled", "visible", "baseAngle", "handleLength", "rows", "columns", "bilinear", "channelOverrides", "channelGrids", "geometryOverrides", "blendShapes"]), typeof c.id != "string" || !c.id || c.id.length > 128 || o.has(c.id) || !["warp", "rotation"].includes(c.type))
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
            if (c.handleLength !== void 0 && (c.type !== "rotation" || typeof c.handleLength != "number" || !Number.isFinite(Math.fround(c.handleLength)) || c.handleLength < 1e-4))
                throw new RangeError("Invalid rotation placement");
            if (c.type === "warp" && (!Number.isInteger(c.rows) || !Number.isInteger(c.columns) || c.rows < 1 || c.columns < 1 || c.rows > 64 || c.columns > 64 || typeof c.bilinear != "boolean"))
                throw new RangeError("Native warp dimensions");
            if ("geometryOverrides" in c) {
                const m = c.geometryOverrides;
                s(m, [], c.type === "rotation" ? ["origin", "angleDegrees", "scale"] : ["controlPoints"]);
                const k = x => typeof x == "number" && Number.isFinite(x) && Number.isFinite(Math.fround(x)), S = (x, N) => {
                    if (!Array.isArray(x) || x.length !== N || Object.keys(x).length !== N)
                        return !1;
                    for (let z = 0; z < N; z++)
                        if (!Object.prototype.hasOwnProperty.call(x, z) || !k(x[z]))
                            return !1;
                    return !0;
                };
                if (!m || "origin" in m && !S(m.origin, 2) || "angleDegrees" in m && !k(m.angleDegrees) || "scale" in m && (!k(m.scale) || m.scale < 0) || "controlPoints" in m && !S(m.controlPoints, 2 * (c.rows + 1) * (c.columns + 1)))
                    throw new RangeError("Invalid native geometry override");
            }
            if (c.channelOverrides) {
                s(c.channelOverrides, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                const m = c.channelOverrides;
                if (m.opacity !== void 0 && (!Number.isFinite(m.opacity) || m.opacity < 0 || m.opacity > 1))
                    throw new RangeError("Native override opacity");
                for (const k of ["multiplyColor", "screenColor"])
                    if (m[k] !== void 0 && (!Array.isArray(m[k]) || m[k].length !== 4 || m[k].some(S => !Number.isFinite(S) || S < 0 || S > 1)))
                        throw new RangeError("Native override color");
                for (const k of ["reflectX", "reflectY"])
                    if (m[k] !== void 0 && (c.type !== "rotation" || typeof m[k] != "boolean"))
                        throw new RangeError("Native override flag");
            }
            if (c.channelGrids !== void 0) {
                s(c.channelGrids, [], ["opacity", "multiplyColor", "screenColor", "reflectX", "reflectY"]);
                for (const [m, k] of Object.entries(c.channelGrids)) {
                    if (s(k, ["axes", "cells"]), !Array.isArray(k.axes) || k.axes.length > 8 || !Array.isArray(k.cells))
                        throw new RangeError("Native channel grid");
                    let S = 1;
                    const x = new Set;
                    for (const M of k.axes) {
                        s(M, ["parameterId", "keys"]);
                        const A = e.parameters.find(E => E.id === M.parameterId);
                        if (!A || x.has(M.parameterId) || !Array.isArray(M.keys) || !M.keys.length || M.keys.some((E, D) => typeof E != "number" || !Number.isFinite(Math.fround(E)) || E < A.min || E > A.max || Math.fround(E) < A.min || Math.fround(E) > A.max || D > 0 && Math.fround(E) <= Math.fround(M.keys[D - 1])))
                            throw new RangeError("Native channel axis");
                        if (x.add(M.parameterId), S *= M.keys.length, !Number.isSafeInteger(S) || S > 65536)
                            throw new RangeError("Native channel grid budget");
                    }
                    if (n += S, n > 262144 || k.cells.length > S)
                        throw new RangeError("Native channel global budget");
                    const N = new Set, z = M => typeof M == "number" && Number.isFinite(M) && M >= 0 && M <= 1;
                    for (const M of k.cells) {
                        if (s(M, ["coordinate", "form"]), !Array.isArray(M.coordinate) || M.coordinate.length !== k.axes.length || M.coordinate.some((A, E) => !Number.isInteger(A) || A < 0 || A >= k.axes[E].keys.length) || N.has(M.coordinate.join(",")))
                            throw new RangeError("Native channel coordinate");
                        if (N.add(M.coordinate.join(",")), m === "reflectX" || m === "reflectY") {
                            if (s(M.form, ["kind", "flag"]), M.form.kind !== "Flag" || typeof M.form.flag != "boolean")
                                throw new RangeError("Native channel flag");
                        }
                        else if (m === "opacity") {
                            if (s(M.form, ["kind", "value"]), M.form.kind !== "Scalar" || !z(M.form.value))
                                throw new RangeError("Native channel scalar");
                        }
                        else {
                            if (s(M.form, ["kind", "color"]), M.form.kind !== "Color")
                                throw new RangeError("Native channel color kind");
                            if (s(M.form.color, ["red", "green", "blue"]), !Object.values(M.form.color).every(z))
                                throw new RangeError("Native channel color");
                        }
                    }
                }
            }
            if (s(c.grid, ["axes", "cells"]), !Array.isArray(c.grid.axes) || !Array.isArray(c.grid.cells) || c.grid.axes.length > 8)
                throw new RangeError("Native grid");
            let u = 1;
            const f = new Set;
            for (const m of c.grid.axes) {
                s(m, ["parameterId", "keys"]);
                const k = e.parameters.find(S => S.id === m.parameterId);
                if (!k || f.has(m.parameterId) || !Array.isArray(m.keys) || !m.keys.length || m.keys.some((S, x) => !Number.isFinite(S) || S < k.min || S > k.max || x > 0 && S <= m.keys[x - 1]))
                    throw new RangeError("Native axis");
                f.add(m.parameterId), u *= m.keys.length;
            }
            if (!Number.isSafeInteger(u) || u > 65536 || u !== c.grid.cells.length)
                throw new RangeError("Native grid budget/completeness");
            const d = new Set;
            for (const m of c.grid.cells) {
                if (s(m, ["coordinate", "form"]), !Array.isArray(m.coordinate) || m.coordinate.length !== c.grid.axes.length || m.coordinate.some((S, x) => !Number.isInteger(S) || S < 0 || S >= c.grid.axes[x].keys.length) || d.has(m.coordinate.join(",")))
                    throw new RangeError("Native coordinate");
                d.add(m.coordinate.join(",")), s(m.form, [], ["origin", "angleDegrees", "scale", "reflectX", "reflectY", "controlPoints", "opacity", "multiplyColor", "screenColor"]);
                const k = m.form;
                for (const S of ["angleDegrees", "scale", "opacity"])
                    if (k[S] !== void 0 && (!Number.isFinite(k[S]) || S === "opacity" && (k[S] < 0 || k[S] > 1)))
                        throw new RangeError("Native scalar");
                for (const S of ["reflectX", "reflectY"])
                    if (k[S] !== void 0 && typeof k[S] != "boolean")
                        throw new RangeError("Native flag");
                for (const [S, x] of [["origin", 2], ["multiplyColor", 4], ["screenColor", 4], ["controlPoints", c.type === "warp" ? 2 * (c.rows + 1) * (c.columns + 1) : 0]]) {
                    const N = k[S];
                    if (N !== void 0 && (!Array.isArray(N) || N.length !== x || N.some(z => !Number.isFinite(z))))
                        throw new RangeError("Native vector");
                    if ((S === "multiplyColor" || S === "screenColor") && N?.some(z => z < 0 || z > 1))
                        throw new RangeError("Native color range");
                    n += N?.length ?? 0;
                }
                if (c.type === "warp" && !k.controlPoints)
                    throw new RangeError("Missing native control points");
                if (n > 2e6)
                    throw new RangeError("Native geometry budget");
            }
        }
        for (const c of i.deformers) {
            if (c.blendShapes === void 0)
                continue;
            if (!Array.isArray(c.blendShapes) || c.blendShapes.length > 64)
                throw new RangeError("Native blendshape budget");
            const u = new Set;
            for (const f of c.blendShapes) {
                if (s(f, ["id", "parameterId", "keys", "neutralIndex", "forms"], ["limits"]), !e.parameters.find(m => m.id === f.parameterId) || typeof f.id != "string" || !f.id || u.has(f.id) || !Array.isArray(f.keys) || !Array.isArray(f.forms) || f.keys.length > 64 || f.keys.length !== f.forms.length || !Number.isInteger(f.neutralIndex) || f.neutralIndex < 0 || f.neutralIndex >= f.keys.length || f.keys[f.neutralIndex] !== 0 || f.keys.some((m, k) => !Number.isFinite(m) || k > 0 && m <= f.keys[k - 1]))
                    throw new RangeError("Invalid native blendshape");
                if (u.add(f.id), f.forms[f.neutralIndex] !== null)
                    throw new RangeError("Native neutral blend form must be null");
                for (const m of f.forms) {
                    if (m === null)
                        continue;
                    const k = { ...c, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: m }] } };
                    delete k.blendShapes, kr({ ...e, authoring: { ...e.authoring, nativeCascade: { ...i, deformers: [{ ...k, parentId: null }], bindings: [] } } });
                }
                if (f.limits !== void 0) {
                    if (!Array.isArray(f.limits) || f.limits.length > 16)
                        throw new RangeError("Native blend limits");
                    for (const m of f.limits) {
                        if (s(m, ["parameterId", "points"]), !e.parameters.some(k => k.id === m.parameterId) || !Array.isArray(m.points) || !m.points.length || m.points.length > 64)
                            throw new RangeError("Native blend limit");
                        for (let k = 0; k < m.points.length; k++) {
                            const S = m.points[k];
                            if (s(S, ["value", "weight"]), !Number.isFinite(S.value) || !Number.isFinite(S.weight) || S.weight < 0 || S.weight > 1 || k > 0 && S.value <= m.points[k - 1].value)
                                throw new RangeError("Native blend limit point");
                        }
                    }
                }
            }
        }
        const r = new Set, a = new Set, l = c => {
            if (a.has(c))
                return;
            const u = i.deformers.find(f => f.id === c);
            if (!u)
                throw new RangeError("Missing native parent");
            if (r.has(c))
                throw new RangeError("Native cascade cycle");
            r.add(c), u.parentId !== null && l(u.parentId), r.delete(c), a.add(c);
        };
        for (const c of i.deformers)
            l(c.id);
        const h = new Set;
        for (const c of i.bindings) {
            if (s(c, ["meshId", "parentId"], ["skinPose"]), c.skinPose !== void 0 && (!c.skinPose || typeof c.skinPose != "object" || Array.isArray(c.skinPose) || Object.entries(c.skinPose).some(([f, d]) => { const m = e.parameters.find(k => k.id === f); return !m || typeof d != "number" || !Number.isFinite(d) || d < m.min || d > m.max; })))
                throw new RangeError("Invalid skin bind pose");
            const u = e.meshes.find(f => f.id === c.meshId);
            if (!u || h.has(c.meshId) || c.parentId !== null && !o.has(c.parentId))
                throw new RangeError("Native binding");
            if (h.add(c.meshId), u.parentId !== null || e.authoring?.warps?.some(f => f.meshIds.includes(u.id)))
                throw new RangeError("Ambiguous native/legacy geometry binding");
        }
    }
    function Sr(e) {
        const i = e.authoring;
        if (!i)
            return;
        const s = new Set, o = c => {
            if (typeof c != "string" || !c || c.length > 64 || s.has(c))
                throw new RangeError("Invalid deformation id");
            s.add(c);
        }, n = (c, u) => {
            if (Object.keys(c).sort().join("|") !== u.sort().join("|"))
                throw new RangeError("Invalid deformation fields");
        }, r = i.warps ?? [], a = i.glues ?? [], l = i.swings ?? [], h = i.modelPresets ?? [];
        if (![r, a, l, h].every(c => Array.isArray(c) && c.length <= 128))
            throw new RangeError("Deformation budget");
        for (const c of r) {
            if (o(c.id), n(c, ["id", "parentId", "meshIds", "bounds", "cols", "rows", "bilinear", "axes", "forms"]), !Number.isInteger(c.cols) || !Number.isInteger(c.rows) || c.cols < 1 || c.rows < 1 || c.cols > 32 || c.rows > 32 || typeof c.bilinear != "boolean" || !Array.isArray(c.bounds) || c.bounds.length !== 4 || c.bounds.some(f => !Number.isFinite(f)) || c.bounds[2] <= 0 || c.bounds[3] <= 0 || !Array.isArray(c.meshIds) || !c.meshIds.length || new Set(c.meshIds).size !== c.meshIds.length || c.meshIds.some(f => !e.meshes.some(d => d.id === f)))
                throw new RangeError("Invalid warp");
            if (!Array.isArray(c.axes) || c.axes.length > 4)
                throw new RangeError("Warp axis budget");
            if (c.axes.some(f => !f || !Array.isArray(f.keys) || Object.keys(f).sort().join("|") !== "keys|parameterId"))
                throw new RangeError("Invalid warp axis");
            const u = Qe(c.axes);
            if (u.cellCount > 256 || c.axes.some(f => !e.parameters.some(d => d.id === f.parameterId && f.keys.every(m => m >= d.min && m <= d.max))) || !Array.isArray(c.forms) || c.forms.length !== u.cellCount || c.forms.some(f => !Array.isArray(f) || f.length !== (c.cols + 1) * (c.rows + 1) * 2 || f.some(d => !Number.isFinite(d))))
                throw new RangeError("Invalid warp forms");
        }
        for (const c of r) {
            if (c.parentId !== null && typeof c.parentId != "string")
                throw new RangeError("Invalid warp parent");
            const u = new Set([c.id]);
            let f = c.parentId;
            for (; f !== null;) {
                const d = r.find(m => m.id === f);
                if (!d || u.has(f) || c.meshIds.some(m => !d.meshIds.includes(m)))
                    throw new RangeError("Invalid warp hierarchy");
                if (u.size >= 32)
                    throw new RangeError("Warp nesting budget");
                u.add(f), f = d.parentId;
            }
        }
        for (const c of e.meshes) {
            const u = r.filter(f => f.meshIds.includes(c.id));
            if (u.filter(f => !u.some(d => d.parentId === f.id)).length > 1)
                throw new RangeError("Mesh has unrelated warps");
        }
        for (const c of a) {
            o(c.id), n(c, ["id", "meshA", "meshB", "intensity", "pairs"]);
            const u = e.meshes.find(m => m.id === c.meshA), f = e.meshes.find(m => m.id === c.meshB);
            if (!u || !f || u === f || !Number.isFinite(c.intensity) || c.intensity < 0 || c.intensity > 1 || !Array.isArray(c.pairs) || !c.pairs.length || c.pairs.length > 65536)
                throw new RangeError("Invalid glue");
            const d = new Set;
            for (const m of c.pairs) {
                if (n(m, ["a", "b", "weightA", "weightB"]), !Number.isInteger(m.a) || !Number.isInteger(m.b) || m.a < 0 || m.b < 0 || m.a >= u.forms[0].length / 2 || m.b >= f.forms[0].length / 2 || ![m.weightA, m.weightB].every(k => Number.isFinite(k) && k >= 0 && k <= 1) || d.has(`${m.a}:${m.b}`))
                    throw new RangeError("Invalid glue pair");
                d.add(`${m.a}:${m.b}`);
            }
        }
        for (const c of l) {
            if (o(c.id), c.authorGroup !== void 0 && (typeof c.authorGroup != "string" || !c.authorGroup.trim()))
                throw new RangeError("Invalid swing author group");
            if (n(c, ["id", "warpId", "parameterId", "amplitude", "axis", ...c.swingNative ? ["swingNative"] : [], ...c.swingAuthor ? ["swingAuthor"] : [], ...c.authorGroup !== void 0 ? ["authorGroup"] : []]), !r.some(u => u.id === c.warpId) || !e.parameters.some(u => u.id === c.parameterId && u.min < u.max) || !Number.isFinite(c.amplitude) || Math.abs(c.amplitude) > 10 || !["x", "y"].includes(c.axis))
                throw new RangeError("Invalid swing");
        }
        for (const c of l) {
            if (c.swingAuthor !== void 0) {
                const d = c.swingAuthor;
                if (!d || typeof d != "object")
                    throw new RangeError("Invalid swing author");
                if (!["AUTO", "TOP", "BOTTOM", "LEFT", "RIGHT"].includes(d.fulcrum))
                    throw new RangeError("Invalid author fulcrum");
                const { swingAuthor: m, ...k } = c;
                if (Sr({ ...e, authoring: { ...i, swings: [{ ...k, swingNative: { ...c.swingNative, shape: { ...d, fulcrum: d.fulcrum === "AUTO" ? "TOP" : d.fulcrum } } }] } }), !c.swingNative)
                    throw new RangeError("Swing author requires native binding");
            }
            if (!c.swingNative)
                continue;
            const u = c.swingNative;
            n(u, ["shape", "parameterIds", "scale"]);
            const f = u.shape;
            if (n(f, ["version", "kind", "fulcrum", "flip", "magnitude", "lift", "softness", "zoom", "segments", "parallel", "placement"]), n(f.placement, ["tilt", "x", "y"]), f.version !== 1 || !["LATERAL", "VERTICAL"].includes(f.kind) || !["TOP", "BOTTOM", "LEFT", "RIGHT"].includes(f.fulcrum) || typeof f.flip != "boolean" || !Number.isInteger(f.segments) || f.segments < 1 || f.segments > 3 || ![f.magnitude, f.lift, f.softness, f.zoom, f.parallel].every(d => Number.isFinite(d) && d >= 0 && d <= 1) || !Object.values(f.placement).every(d => Number.isFinite(d)) || Math.abs(f.placement.tilt) > 75 || Math.abs(f.placement.x) > 1 || Math.abs(f.placement.y) > 1 || !Array.isArray(u.parameterIds) || u.parameterIds.length !== f.segments || !u.parameterIds.every(d => e.parameters.some(m => m.id === d && m.min < m.max)) || !Array.isArray(u.scale) || u.scale.length !== 2 || !u.scale.every(d => Number.isFinite(d) && d > 0))
                throw new RangeError("Invalid native Swing v1");
        }
        for (const c of h) {
            if (o(c.id), n(c, ["id", "name", "parameters"]), typeof c.name != "string" || !c.name || c.name.length > 120 || !c.parameters || typeof c.parameters != "object" || Array.isArray(c.parameters) || Object.keys(c.parameters).length > 256)
                throw new RangeError("Invalid preset");
            for (const [u, f] of Object.entries(c.parameters)) {
                const d = e.parameters.find(m => m.id === u);
                if (!d || !Number.isFinite(f) || f < d.min || f > d.max)
                    throw new RangeError("Invalid preset parameter");
            }
        }
    }
    function ho(e) {
        const i = e.authoring?.parameterSprings;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 32)
            throw new RangeError("Spring budget");
        const s = new Set, o = new Set;
        for (const n of i) {
            if (!n || typeof n != "object" || Object.keys(n).sort().join("|") !== ["id", "input", "output", "stiffness", "damping", "gain"].sort().join("|") || typeof n.id != "string" || !n.id || n.id.length > 64 || s.has(n.id) || o.has(n.output) || !e.parameters.some(r => r.id === n.input) || !e.parameters.some(r => r.id === n.output) || n.input === n.output || !Number.isFinite(n.stiffness) || n.stiffness < .01 || n.stiffness > 400 || !Number.isFinite(n.damping) || n.damping < 0 || n.damping > 40 || !Number.isFinite(n.gain) || Math.abs(n.gain) > 4)
                throw new RangeError("Invalid parameter spring");
            s.add(n.id), o.add(n.output);
        }
        if (i.some(n => o.has(n.input)))
            throw new RangeError("Chained spring inputs unsupported");
    }
    const po = ["pin", "stiffness", "mass", "damping", "wind", "goal"];
    function mo(e) {
        const i = e.authoring?.vertexGroups;
        if (i === void 0)
            return;
        if (!Array.isArray(i) || i.length > 1024)
            throw new RangeError("Vertex group budget");
        const s = new Set;
        let o = 0;
        for (const n of i) {
            if (!n || Object.keys(n).some(l => !["meshId", "name", "kind", "weights"].includes(l)) || typeof n.name != "string" || !n.name.trim() || n.name.length > 256 || !po.includes(n.kind))
                throw new RangeError("Invalid vertex group");
            const r = e.meshes.find(l => l.id === n.meshId), a = JSON.stringify([n.meshId, n.name]);
            if (!r || s.has(a) || !Array.isArray(n.weights) || n.weights.length !== r.forms[0].length / 2 || n.weights.some(l => typeof l != "number" || !Number.isFinite(l) || l < 0 || l > 1))
                throw new RangeError("Invalid vertex group reference/weights");
            if (s.add(a), o += n.weights.length, o > 1e6)
                throw new RangeError("Vertex group weight budget");
        }
    }
    function ai(e, i) {
        const s = (n, r) => {
            if (!n || typeof n != "object" || Array.isArray(n) || Object.keys(n).some(a => !r.includes(a)))
                throw new RangeError("Invalid expression fields");
        };
        if (s(e, ["id", "name", "fadeIn", "fadeOut", "parameters"]), typeof e.id != "string" || !e.id.length || e.id.length > 256 || typeof e.name != "string" || !e.name.length || e.name.length > 256 || ![e.fadeIn, e.fadeOut].every(n => Number.isFinite(n) && n >= 0) || !Array.isArray(e.parameters) || e.parameters.length > 256)
            throw new RangeError("Invalid expression");
        const o = new Set;
        for (const n of e.parameters) {
            if (s(n, ["parameterId", "value", "blend"]), o.has(n.parameterId) || !i.parameters.some(r => r.id === n.parameterId) || !Number.isFinite(n.value) || !["Add", "Multiply", "Overwrite"].includes(n.blend))
                throw new RangeError("Invalid expression parameter");
            o.add(n.parameterId);
        }
    }
    function go(e) {
        const i = e.authoring?.expressions ?? [];
        if (!Array.isArray(i) || i.length > 128)
            throw new RangeError("Expression budget");
        const s = new Set;
        for (const o of i) {
            if (ai(o, e), s.has(o.id))
                throw new RangeError("Duplicate expression");
            s.add(o.id);
        }
    }
    function yo(e) {
        const i = e.authoring?.motions ?? [];
        if (!Array.isArray(i) || i.length > 128)
            throw new RangeError("Motion budget");
        const s = new Set;
        let o = 0;
        const n = (r, a) => {
            if (!r || typeof r != "object" || Array.isArray(r) || Object.keys(r).sort().join("|") !== a.sort().join("|"))
                throw new RangeError("Invalid motion fields");
        };
        for (const r of i) {
            if (n(r, ["id", "name", "duration", "loop", "curves", ...r.fps !== void 0 ? ["fps"] : [], ...r.events !== void 0 ? ["events"] : [], ...r.fadeIn !== void 0 ? ["fadeIn"] : [], ...r.fadeOut !== void 0 ? ["fadeOut"] : []]), r.fps !== void 0 && (!Number.isFinite(r.fps) || r.fps < 1 || r.fps > 120))
                throw new RangeError("Invalid motion FPS");
            for (const l of [r.fadeIn, r.fadeOut])
                if (l !== void 0 && (!Number.isFinite(l) || l < 0 || l > 3600))
                    throw new RangeError("Invalid fade");
            if (r.events !== void 0) {
                if (!Array.isArray(r.events) || r.events.length > 4096)
                    throw new RangeError("Motion event budget");
                let l = -1, h = 0;
                for (const c of r.events) {
                    if (n(c, ["time", "value"]), !Number.isFinite(c.time) || c.time < 0 || c.time > r.duration || c.time < l || typeof c.value != "string")
                        throw new RangeError("Invalid motion event");
                    if (l = c.time, h += new TextEncoder().encode(c.value).length, h > 65536)
                        throw new RangeError("Motion event byte budget");
                }
            }
            if (typeof r.id != "string" || !r.id || r.id.length > 240 || s.has(r.id) || typeof r.name != "string" || !r.name || !Number.isFinite(r.duration) || r.duration <= 0 || r.duration > 3600 || typeof r.loop != "boolean" || !Array.isArray(r.curves) || r.curves.length > 256)
                throw new RangeError("Invalid motion");
            s.add(r.id);
            const a = new Set;
            for (const l of r.curves) {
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
                    if (n(u, ["time", "value", "interpolation", "outHandle", "inHandle"]), ++o > 65536 || !Number.isFinite(u.time) || u.time < 0 || u.time > r.duration || u.time <= c || !Number.isFinite(u.value) || u.value < h.min || u.value > h.max || !["linear", "stepped", "inverse-stepped", "bezier"].includes(u.interpolation))
                        throw new RangeError("Invalid motion key");
                    c = u.time;
                    for (const f of [u.outHandle, u.inHandle])
                        if (!Array.isArray(f) || f.length !== 2 || !f.every(Number.isFinite) || f[0] < 0 || f[0] > 1)
                            throw new RangeError("Invalid motion handle");
                }
            }
        }
    }
    function wo(e) {
        const i = e.authoring?.masks ?? [];
        if (!Array.isArray(i) || i.length > 256)
            throw new RangeError("Mask budget");
        const s = new Set;
        for (const a of i) {
            if (!a || Object.keys(a).sort().join("|") !== "culling|invert|maskedBy|meshId" || s.has(a.meshId) || !e.meshes.some(l => l.id === a.meshId) || !Array.isArray(a.maskedBy) || a.maskedBy.length > 64 || new Set(a.maskedBy).size !== a.maskedBy.length || typeof a.invert != "boolean" || typeof a.culling != "boolean")
                throw new RangeError("Invalid mask");
            s.add(a.meshId);
            for (const l of a.maskedBy)
                if (l === a.meshId || !e.meshes.some(h => h.id === l))
                    throw new RangeError("Invalid mask reference");
        }
        const o = new Map(i.map(a => [a.meshId, a])), n = new Map;
        function r(a, l) {
            if (l.has(a))
                throw new RangeError("Cyclic masks");
            const h = n.get(a);
            if (h !== void 0)
                return h;
            l.add(a);
            let c = 0;
            for (const u of o.get(a)?.maskedBy ?? [])
                c = Math.max(c, 1 + r(u, l));
            if (l.delete(a), c > 8)
                throw new RangeError("Mask nesting budget");
            return n.set(a, c), c;
        }
        for (const a of i)
            r(a.meshId, new Set);
    }
    function _r(e, i) { const s = e.authoring?.masks?.find(n => n.meshId === i), o = it(e, { kind: "mesh", id: i }); return { meshId: i, maskedBy: s?.maskedBy ?? [], invert: o?.invertMask ?? s?.invert ?? !1, culling: o?.culling ?? s?.culling ?? !1 }; }
    const bo = ["Normal", "AdditivePremultiplied", "MultiplyPremultiplied", "Additive", "AdditiveGlow", "Darken", "Multiply", "ColorBurn", "LinearBurn", "Lighten", "Screen", "ColorDodge", "Overlay", "SoftLight", "HardLight", "LinearLight", "Hue", "Color"], vo = ["Over", "Atop", "Out", "Conjoint", "Disjoint"];
    function Io(e) {
        const i = e.authoring;
        if (!i)
            return;
        const s = i.parts ?? [], o = i.appearances ?? [];
        if (!Array.isArray(s) || !Array.isArray(o) || s.length > 256 || o.length > 256)
            throw new RangeError("Appearance budget");
        const n = (d, m) => {
            if (!d || typeof d != "object" || Array.isArray(d) || Object.keys(d).sort().join("|") !== m.sort().join("|"))
                throw new RangeError("Invalid appearance fields");
        }, r = d => typeof d == "number" && Number.isFinite(d) && d >= 0 && d <= 1, a = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...i.bones, ...i.layers, ...i.chains ?? [], ...i.poses ?? []].map(d => d.id));
        for (const d of s) {
            if (d.composite && (!d.offscreen || Object.keys(d.composite).some(m => !["alpha", "color", "maskedBy", "invertMask"].includes(m)) || !bo.includes(d.composite.color) || !vo.includes(d.composite.alpha)))
                throw new RangeError("Invalid Part composite");
            if (d.composite?.maskedBy && (!Array.isArray(d.composite.maskedBy) || d.composite.maskedBy.length > 64 || new Set(d.composite.maskedBy).size !== d.composite.maskedBy.length || d.composite.maskedBy.some(m => !e.meshes.some(k => k.id === m))))
                throw new RangeError("Invalid Part mask sources");
            if (d.composite?.invertMask !== void 0 && typeof d.composite.invertMask != "boolean")
                throw new RangeError("Invalid Part mask inversion");
            if (d.offscreen !== void 0 && typeof d.offscreen != "boolean")
                throw new RangeError("Invalid offscreen");
            if (n(d, d.offscreen === void 0 ? ["id", "name", "parentId", "visible", "opacity", ...d.composite ? ["composite"] : [], ...d.drawOrder !== void 0 ? ["drawOrder"] : []] : ["id", "name", "parentId", "visible", "opacity", "offscreen", ...d.groupMode !== void 0 ? ["groupMode"] : [], ...d.enabled !== void 0 ? ["enabled"] : [], ...d.composite ? ["composite"] : [], ...d.drawOrder !== void 0 ? ["drawOrder"] : []]), typeof d.id != "string" || !d.id || d.id.length > 240 || a.has(d.id) || typeof d.name != "string" || typeof d.visible != "boolean" || !r(d.opacity) || d.drawOrder !== void 0 && (typeof d.drawOrder != "number" || !Number.isFinite(d.drawOrder)))
                throw new RangeError("Invalid part");
            a.add(d.id);
        }
        for (const d of s) {
            const m = new Set([d.id]);
            let k = d.parentId;
            for (; k !== null;) {
                const S = s.find(x => x.id === k);
                if (!S || m.has(k))
                    throw new RangeError("Part cycle or missing parent");
                m.add(k), k = S.parentId;
            }
        }
        const l = i.partForms ?? [];
        if (!Array.isArray(l) || l.length > 256)
            throw new RangeError("Part animation budget");
        const h = new Set;
        for (const d of l) {
            if (n(d, ["partId", "axes", "forms"]), !s.some(m => m.id === d.partId) || h.has(d.partId) || !Array.isArray(d.axes) || d.axes.length > 4 || !Array.isArray(d.forms) || d.forms.length > 256)
                throw new RangeError("Invalid part animation");
            h.add(d.partId);
            for (const m of d.axes) {
                n(m, ["parameterId", "keys"]);
                const k = e.parameters.find(S => S.id === m.parameterId);
                if (!k || !Array.isArray(m.keys) || !m.keys.length || m.keys.length > 32 || m.keys.some(S => typeof S != "number" || !Number.isFinite(S) || S < k.min || S > k.max))
                    throw new RangeError("Invalid part axis");
            }
            if (Qe(d.axes).cellCount !== d.forms.length)
                throw new RangeError("Part form coverage");
            for (const m of d.forms) {
                n(m, ["opacity", ...m.multiply !== void 0 ? ["multiply"] : [], ...m.screen !== void 0 ? ["screen"] : []]);
                for (const k of [m.multiply, m.screen])
                    if (k !== void 0 && (!Array.isArray(k) || k.length !== 3 || !k.every(r)))
                        throw new RangeError("Invalid part RGB");
                if (!r(m.opacity))
                    throw new RangeError("Invalid part opacity");
            }
        }
        const c = new Set, u = i.appearanceForms ?? [];
        if (!Array.isArray(u) || u.length > 256)
            throw new RangeError("Appearance keyform budget");
        for (const d of u) {
            if (n(d, ["meshId", "axes", "forms"]), !e.meshes.some(m => m.id === d.meshId) || c.has(d.meshId) || !Array.isArray(d.axes) || d.axes.length > 4 || !Array.isArray(d.forms) || d.forms.length > 256)
                throw new RangeError("Invalid appearance animation");
            c.add(d.meshId);
            for (const m of d.axes) {
                n(m, ["parameterId", "keys"]);
                const k = e.parameters.find(S => S.id === m.parameterId);
                if (!k || !Array.isArray(m.keys) || !m.keys.length || m.keys.length > 32 || m.keys.some(S => typeof S != "number" || !Number.isFinite(S) || S < k.min || S > k.max))
                    throw new RangeError("Invalid appearance axis");
            }
            if (Qe(d.axes).cellCount !== d.forms.length)
                throw new RangeError("Appearance form coverage");
            for (const m of d.forms) {
                if (n(m, ["opacity", "drawOrder", "multiply", "screen"]), !r(m.opacity) || !Number.isFinite(m.drawOrder) || Math.abs(m.drawOrder) > 1e6)
                    throw new RangeError("Invalid appearance form");
                for (const k of [m.multiply, m.screen])
                    if (!Array.isArray(k) || k.length !== 3 || !k.every(r))
                        throw new RangeError("Invalid form RGB");
            }
        }
        const f = new Set;
        for (const d of o) {
            if (n(d, ["meshId", "partId", "visible", "opacity", "drawOrder", "multiply", "screen", "blend"]), !e.meshes.some(m => m.id === d.meshId) || f.has(d.meshId) || d.partId !== null && !s.some(m => m.id === d.partId) || typeof d.visible != "boolean" || !r(d.opacity) || typeof d.drawOrder != "number" || !Number.isFinite(d.drawOrder) || Math.abs(d.drawOrder) > 1e6 || !["normal", "additive", "multiplicative"].includes(d.blend))
                throw new RangeError("Invalid mesh appearance");
            f.add(d.meshId);
            for (const m of [d.multiply, d.screen])
                if (!Array.isArray(m) || m.length !== 3 || !m.every(r))
                    throw new RangeError("Invalid RGB color");
        }
    }
    function ko(e, i, s) {
        const o = e.authoring?.appearances?.find(a => a.meshId === i), n = o ? { ...o } : { meshId: i, partId: null, visible: !0, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" };
        let r = n.partId;
        for (; r !== null && r !== s;) {
            const a = e.authoring.parts.find(l => l.id === r);
            n.visible &&= a.visible, n.opacity *= a.opacity, r = a.parentId;
        }
        return n;
    }
    const So = 32;
    function _o(e, i) { return i.parentId === e.id && Math.hypot(i.head[0] - e.tail[0], i.head[1] - e.tail[1]) <= 1e-5; }
    function xo(e) { return new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? [], ...e.authoring?.bones ?? [], ...e.authoring?.layers ?? []].map(i => i.id)); }
    function Ao(e) {
        const i = e.authoring;
        if (!i)
            return;
        const s = i.chains ?? [], o = i.skins ?? [], n = i.poses ?? [];
        if (!Array.isArray(s) || !Array.isArray(o) || !Array.isArray(n) || s.length > 256 || o.length > 256 || n.length > 128)
            throw new RangeError("Skeleton collection budget");
        const r = xo(e), a = c => {
            if (typeof c != "string" || !c || c.length > 240 || r.has(c))
                throw new RangeError("Skeleton duplicate ID");
            r.add(c);
        }, l = (c, u) => {
            if (!c || typeof c != "object" || Array.isArray(c) || Object.keys(c).sort().join("|") !== u.sort().join("|"))
                throw new RangeError("Invalid skeleton fields");
        };
        for (const c of s) {
            if (l(c, ["id", "name", "boneIds", "bend"]), a(c.id), typeof c.name != "string" || !Array.isArray(c.boneIds) || c.boneIds.length < 2 || c.boneIds.length > So || ![1, -1].includes(c.bend) || new Set(c.boneIds).size !== c.boneIds.length)
                throw new RangeError("Invalid bone chain");
            for (let u = 0; u < c.boneIds.length; u++) {
                const f = i.bones.find(d => d.id === c.boneIds[u]);
                if (!f)
                    throw new RangeError("Missing chain bone");
                if (u) {
                    const d = i.bones.find(m => m.id === c.boneIds[u - 1]);
                    if (!_o(d, f))
                        throw new RangeError("Chain must be connected and ordered");
                }
            }
            if (new Set(c.boneIds.map(u => i.bones.find(f => f.id === u).parameterId)).size !== c.boneIds.length)
                throw new RangeError("Chain parameters must be independent");
        }
        const h = new Set;
        for (const c of o) {
            if (l(c, c.mode === void 0 ? ["meshId", "vertices"] : ["meshId", "vertices", "mode"]), c.mode !== void 0 && !["linear", "joint-angle"].includes(c.mode))
                throw new RangeError("Unknown skin mode");
            const u = e.meshes.find(f => f.id === c.meshId);
            if (!u || h.has(c.meshId) || !Array.isArray(c.vertices) || c.vertices.length !== u.forms[0].length / 2)
                throw new RangeError("Invalid skin topology");
            if (h.add(c.meshId), i.bones.some(f => f.drawableIds.includes(c.meshId)))
                throw new RangeError("Cannot combine rigid binding and skin binding");
            for (const f of c.vertices) {
                if (!Array.isArray(f) || f.length > 4)
                    throw new RangeError("At most four influences");
                const d = new Set;
                let m = 0;
                for (const k of f) {
                    if (l(k, ["boneId", "weight"]), !i.bones.some(S => S.id === k.boneId) || d.has(k.boneId) || !Number.isFinite(k.weight) || k.weight <= 0 || k.weight > 1)
                        throw new RangeError("Invalid skin influence");
                    d.add(k.boneId), m += k.weight;
                }
                if (c.mode === "joint-angle" && f.length > 1 && (f.length !== 2 || i.bones.find(k => k.id === f[1].boneId)?.parentId !== f[0].boneId))
                    throw new RangeError("Joint-angle weights require ordered parent/child");
                if (f.length && Math.abs(m - 1) > 1e-6)
                    throw new RangeError("Skin weights must sum to one");
            }
        }
        for (const c of n) {
            if (l(c, ["id", "name", "values"]), a(c.id), typeof c.name != "string" || !c.values || typeof c.values != "object" || Array.isArray(c.values) || Object.keys(c.values).length > 256)
                throw new RangeError("Invalid skeleton pose");
            for (const [u, f] of Object.entries(c.values)) {
                const d = i.bones.find(k => k.id === u), m = e.parameters.find(k => k.id === d?.parameterId);
                if (!d || !m || typeof f != "number" || !Number.isFinite(f) || f < m.min || f > m.max)
                    throw new RangeError("Invalid pose value");
            }
        }
    }
    function Eo(e) {
        const i = e.authoring;
        if (!i)
            return;
        if (i.bezierWarps !== void 0) {
            if (!Array.isArray(i.bezierWarps) || i.bezierWarps.length > 4096)
                throw new RangeError("Invalid Bezier records");
            const h = new Set;
            for (const c of i.bezierWarps) {
                const u = c.state, f = i.nativeCascade?.deformers.find(m => m.id === c.id), d = `${c.id}:${c.blendId ?? "base"}:${c.cell}`;
                if (!f || f.type !== "warp" || !Number.isInteger(c.cell) || !(c.blendId ? f.blendShapes?.find(m => m.id === c.blendId)?.forms[c.cell] : f.grid.cells[c.cell]) || h.has(d) || !u || ![u.rows, u.columns].every(m => Number.isInteger(m) && m >= 1 && m <= 16) || !Array.isArray(u.anchors) || u.anchors.length !== (u.rows + 1) * (u.columns + 1) || !u.handles)
                    throw new RangeError("Invalid Bezier record");
                if (u.residual && u.residual.some(m => !Number.isFinite(m)))
                    throw new RangeError("Invalid Bezier residual");
                h.add(d);
                for (const m of [...u.anchors, ...Object.values(u.handles)])
                    if (!Array.isArray(m) || m.length !== 2 || m.some(k => !Number.isFinite(k)))
                        throw new RangeError("Invalid Bezier point");
                for (let m = 0; m <= u.rows; m++)
                    for (let k = 0; k <= u.columns; k++)
                        for (const S of ["left", "right", "top", "bottom"])
                            if (!u.handles[`${m}:${k}:${S}`])
                                throw new RangeError("Missing Bezier handle");
            }
        }
        if (mo(e), i.skeletonCalibration && Js(i.skeletonCalibration), i.skeletonEnabled !== void 0 && typeof i.skeletonEnabled != "boolean")
            throw new RangeError("Invalid skeleton enabled flag");
        const s = (h, c, u = []) => {
            if (!h || typeof h != "object" || Array.isArray(h) || c.some(f => !(f in h)) || Object.keys(h).some(f => ![...c, ...u].includes(f)))
                throw new RangeError("Invalid authoring fields");
        };
        if (s(i, ["canvas", "layers", "bones"], ["regeneration", "generation", "objectBlendShapes", "objectChannelOverrides", "nativeCascade", "bezierWarps", "warps", "glues", "swings", "swingAuthors", "modelPresets", "parameterSprings", "hairPhysics", "vertexGroups", "chains", "skins", "poses", "parts", "appearances", "appearanceForms", "masks", "partForms", "expressions", "motions", "skeletonEnabled", "skeletonCalibration"]), co(i.regeneration), i.generation !== void 0 && so(i.generation, i.layers), kr(e), ho(e), Sr(e), Qs(e), s(i.canvas, ["width", "height"]), !Array.isArray(i.layers) || !Array.isArray(i.bones))
            throw new RangeError("Authoring arrays required");
        for (const h of i.layers)
            s(h, ["id", "name", "parentId", "kind", "visible", "opacity", "bounds"], ["textureId", "meshId", "tags", "classificationOverride"]);
        for (const h of i.layers)
            h.classificationOverride !== void 0 && Ir(h.classificationOverride), h.tags !== void 0 && io(h.tags);
        for (const h of i.bones) {
            if (s(h, ["id", "name", "parentId", "head", "tail", "parameterId", "direction", "minAngle", "maxAngle", "drawableIds"], ["role", "side", "ik", "ikTarget", "deformerId"]), h.deformerId !== void 0 && (typeof h.deformerId != "string" || !i.nativeCascade?.deformers.some(c => c.id === h.deformerId)))
                throw new RangeError("Missing bone native deformer");
            if (h.role !== void 0 && (typeof h.role != "string" || !h.role))
                throw new RangeError("Invalid bone role");
            if (h.side !== void 0 && !["LEFT", "RIGHT", "NONE"].includes(h.side))
                throw new RangeError("Invalid bone side");
            if (!Array.isArray(h.drawableIds) || h.drawableIds.length > 256)
                throw new RangeError("Bone binding budget");
        }
        if (!Number.isInteger(i.canvas.width) || !Number.isInteger(i.canvas.height) || i.canvas.width < 1 || i.canvas.height < 1 || i.canvas.width * i.canvas.height > 16777216 || i.layers.length > 256 || i.bones.length > 256)
            throw new RangeError("Authoring budget");
        const o = new Set, n = new Set([...e.parameters, ...e.rotations, ...e.meshes, ...e.textures ?? []].map(h => h.id)), r = h => {
            if (typeof h != "string" || !h || h.length > 240 || n.has(h))
                throw new RangeError("Authoring duplicate ID");
            n.add(h);
        };
        function a(h) {
            const c = new Map(h.map(u => [u.id, u]));
            for (const u of h) {
                const f = new Set([u.id]);
                let d = u.parentId;
                for (; d !== null;) {
                    if (f.has(d) || !c.has(d))
                        throw new RangeError("Authoring hierarchy cycle or missing parent");
                    f.add(d), d = c.get(d).parentId;
                }
            }
        }
        for (const h of i.layers) {
            if (r(h.id), h.meshId) {
                if (o.has(h.meshId))
                    throw new RangeError("Duplicate layer mesh");
                o.add(h.meshId);
            }
            if (typeof h.name != "string" || typeof h.visible != "boolean" || !["group", "raster"].includes(h.kind) || !Number.isFinite(h.opacity) || h.opacity < 0 || h.opacity > 1 || h.bounds.length !== 4 || !h.bounds.every(Number.isFinite) || h.bounds[2] < h.bounds[0] || h.bounds[3] < h.bounds[1])
                throw new RangeError("Invalid source layer");
            if (h.parentId !== null && !i.layers.some(c => c.id === h.parentId && c.kind === "group"))
                throw new RangeError("Invalid layer group");
            if (h.textureId && !e.textures?.some(c => c.id === h.textureId) || h.meshId && !e.meshes.some(c => c.id === h.meshId))
                throw new RangeError("Missing layer resource");
        }
        Ao(e), Io(e), uo(e), fo(e), eo(e), wo(e), go(e), yo(e), a(i.layers), a(i.bones);
        const l = new Set;
        for (const h of i.bones) {
            if (h.ikTarget && (Object.keys(h.ikTarget).sort().join() !== "enabled,x,y" || !Number.isFinite(h.ikTarget.x) || !Number.isFinite(h.ikTarget.y) || typeof h.ikTarget.enabled != "boolean"))
                throw new RangeError("Invalid IK target");
            if (h.ik && (Object.keys(h.ik).some(u => !["chainLength", "iterations", "tolerance", "bendDirection"].includes(u)) || !Number.isInteger(h.ik.chainLength) || h.ik.chainLength < 1 || h.ik.chainLength > 32 || !Number.isInteger(h.ik.iterations) || h.ik.iterations < 1 || h.ik.iterations > 256 || !Number.isFinite(h.ik.tolerance) || h.ik.tolerance < 1e-8 || h.ik.tolerance > 1 || ![-1, 0, 1].includes(h.ik.bendDirection)))
                throw new RangeError("Invalid bone IK settings");
            r(h.id);
            const c = e.parameters.find(u => u.id === h.parameterId);
            if (!c || c.min < h.minAngle || c.max > h.maxAngle || typeof h.name != "string" || h.head.length !== 2 || h.tail.length !== 2 || ![...h.head, ...h.tail, h.minAngle, h.maxAngle, h.direction].every(u => Number.isFinite(Math.fround(u))) || h.minAngle >= h.maxAngle || Math.hypot(h.tail[0] - h.head[0], h.tail[1] - h.head[1]) < 1e-8 || Math.abs(h.direction) !== 1)
                throw new RangeError("Invalid bone");
            for (const u of h.drawableIds) {
                if (l.has(u) || !e.meshes.some(f => f.id === u))
                    throw new RangeError("Invalid or duplicate bone binding");
                l.add(u);
            }
        }
    }
    function xr(e, i) {
        let s = e.authoring?.layers.find(r => r.meshId === i), o = !0, n = 1;
        for (; s;)
            o &&= s.visible, n *= s.opacity, s = e.authoring?.layers.find(r => r.id === s.parentId);
        return { visible: o, opacity: n };
    }
    function qe(e) {
        if (Zs(e), e.materialLibrary !== void 0 && vr(e.materialLibrary), e.parameters.length > 256 || e.rotations.length > 256 || e.meshes.length > 256 || (e.textures?.length ?? 0) > 64)
            throw new RangeError("Document node budget");
        if (e.materialLibrary !== void 0 && vr(e.materialLibrary), Eo(e), Ks(e), Ys(e), e.schemaVersion !== 1)
            throw new RangeError("Unsupported schema");
        const i = new Set, s = new Map, o = l => {
            if (typeof l != "string" || !l || l.length > 256 || i.has(l))
                throw new RangeError("Duplicate/empty ID");
            i.add(l);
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
        const r = new Map(e.rotations.map(l => [l.id, l]));
        for (const l of e.rotations)
            if (o(l.id), typeof l.transform.flipX != "boolean" || typeof l.transform.flipY != "boolean" || l.angleParameterId !== null && !s.has(l.angleParameterId) || l.angleParameterId === null && l.degreesPerUnit !== 0 || !Number.isFinite(Math.fround(l.degreesPerUnit)) || ![l.transform.angleDegrees, l.transform.scale, l.transform.ox, l.transform.oy].every(h => Number.isFinite(Math.fround(h))))
                throw new RangeError("Invalid rotation reference/value");
        const a = l => {
            const h = new Set;
            for (; l !== null;) {
                if (h.has(l))
                    throw new RangeError("Cyclic parent");
                h.add(l);
                const c = r.get(l);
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
            for (const f of l.grid.axes) {
                if (!s.has(f.parameterId) || c.has(f.parameterId) || !f.keys.length)
                    throw new RangeError("Invalid grid axis");
                c.add(f.parameterId);
                for (let d = 0; d < f.keys.length; d++)
                    if (!Number.isFinite(f.keys[d]) || d > 0 && f.keys[d] <= f.keys[d - 1])
                        throw new RangeError("Invalid keys");
                h *= f.keys.length;
            }
            if (h !== l.grid.cellCount || h > 1e6 || l.forms.length !== h)
                throw new RangeError("Invalid grid size");
            const u = l.forms[0]?.length ?? 0;
            if (u !== 0 && u < 6 || u > 131072 || u % 2 || l.forms.some(f => f.length !== u || f.some(d => !Number.isFinite(d))))
                throw new RangeError("Invalid forms");
            if (l.textureId !== void 0 && (!n.has(l.textureId) || !l.uvs || l.uvs.length !== u || l.uvs.some(f => !Number.isFinite(f))))
                throw new RangeError("Invalid texture reference/UV");
            if (l.textureId === void 0 && l.uvs !== void 0)
                throw new RangeError("UV without texture");
            if (!l.indices.length && u !== 0 || l.indices.length > 196608 || l.indices.length % 3 || l.indices.some(f => f >= u / 2))
                throw new RangeError("Invalid topology");
        }
    }
    function Oo(e) {
        if (e.length < 26 || e.length > 32 * 1024 * 1024)
            throw new RangeError("PSD byte budget");
        const i = new DataView(e.buffer, e.byteOffset, e.byteLength);
        if (String.fromCharCode(...e.slice(0, 4)) !== "8BPS" || i.getUint16(4) !== 1 || i.getUint16(22) !== 8 || i.getUint16(24) !== 3)
            throw new RangeError("Only 8-bit RGB PSD supported");
        const s = i.getUint32(14), o = i.getUint32(18);
        if (!o || !s || o * s > 16777216)
            throw new RangeError("PSD canvas budget");
        let n = 0;
        wr.initializeCanvas(() => { throw new Error("Unexpected PSD canvas operation"); }, (u, f) => {
            if (!Number.isSafeInteger(u * f) || u < 1 || f < 1 || u * f > 1048576 || (n += u * f * 4) > 64 * 1024 * 1024)
                throw new RangeError("PSD decoded pixel budget");
            return { width: u, height: f, data: new Uint8ClampedArray(u * f * 4), colorSpace: "srgb" };
        });
        const r = wr.readPsd(e, { useImageData: !0, skipCompositeImageData: !0, skipThumbnail: !0, throwForMissingFeatures: !0 }), a = [], l = [];
        function h(u, f) {
            for (const d of u) {
                if (a.length >= 256)
                    throw new RangeError("PSD layer budget");
                const m = [d.text && "text", d.placedLayer && "smart object", (d.vectorFill || d.vectorStroke || d.vectorMask) && "vector data", d.effects && "layer effects", d.adjustment && "adjustment", d.clipping && "clipping", d.blendMode && !["normal", "pass through"].includes(d.blendMode) && `blend mode ${d.blendMode}`, d.children && d.opacity !== void 0 && d.opacity !== 1 && "group opacity"].filter(Boolean);
                if (m.length)
                    throw new RangeError(`Unsupported PSD compositing in layer ${d.name ?? "(unnamed)"}: ${m.join(", ")}. Rasterize or flatten the affected layer and export the PSD again.`);
                const k = `layer-${a.length}`, S = [d.left ?? 0, d.top ?? 0, d.right ?? 0, d.bottom ?? 0], x = { id: k, name: d.name ?? k, parentId: f, kind: d.children ? "group" : "raster", visible: !d.hidden, opacity: d.opacity ?? 1, bounds: S };
                if (d.imageData) {
                    const N = d.imageData;
                    if (N.width * N.height > 1048576 || l.length >= 64)
                        throw new RangeError("PSD texture budget");
                    const z = `texture-${l.length}`;
                    l.push({ id: z, width: N.width, height: N.height, rgba: Ro(d) }), x.textureId = z;
                }
                a.push(x), d.children && h(d.children, k);
            }
        }
        if (h(r.children ?? [], null), !l.length)
            throw new RangeError("PSD has no raster layers");
        const c = { schemaVersion: 1, parameters: [], rotations: [], meshes: [], textures: l, authoring: { canvas: { width: o, height: s }, layers: a, bones: [] } };
        return qe(c), c;
    }
    function Ro(e) {
        const i = e.imageData, s = new Uint8Array(i.data), o = e.mask;
        if (!o || o.disabled)
            return s;
        if (!o.imageData)
            throw new RangeError("PSD raster mask pixels unavailable");
        if (o.userMaskDensity !== void 0 || o.userMaskFeather !== void 0)
            throw new RangeError("PSD mask density/feather unsupported");
        const n = o.imageData, r = (o.left ?? 0) + (o.positionRelativeToLayer ? e.left ?? 0 : 0), a = (o.top ?? 0) + (o.positionRelativeToLayer ? e.top ?? 0 : 0);
        for (let l = 0; l < i.height; l++)
            for (let h = 0; h < i.width; h++) {
                const c = h + (e.left ?? 0) - r, u = l + (e.top ?? 0) - a, f = c >= 0 && u >= 0 && c < n.width && u < n.height ? n.data[(u * n.width + c) * 4] : o.defaultColor ?? 0, d = (l * i.width + h) * 4 + 3;
                s[d] = Math.floor(s[d] * f / 255);
            }
        return s;
    }
    const Zt = "a2deditor";
    function Fn(e) { return e === Zt; }
    const li = "python-rig-workspace-1", ci = Math.imul, bt = e => e << 24 >> 24;
    function Ar(e, i) { const s = new Int8Array(i); return s.set(e.subarray(0, i)), s; }
    function Fo(e, i, s, o, n) {
        if (n > e.length || o > n || s < 0 || s + n - o > i.length)
            throw new RangeError("Invalid byte-array copy range");
        i.set(e.subarray(o, n), s);
    }
    const Dn = new DataView(new ArrayBuffer(4));
    function Er(e) { return Dn.setFloat32(0, e, !0), Dn.getInt32(0, !0); }
    function Do(e) { const i = new TextEncoder().encode(e); return new Int8Array(i.buffer, i.byteOffset, i.byteLength); }
    function Or(e, i, s) { e[i] = s, e[i + 1] = s >>> 8, e[i + 2] = s >>> 16, e[i + 3] = s >>> 24; }
    function Co(e) { return Dn.setInt32(0, e, !0), Dn.getFloat32(0, !0); }
    function Mo(e, i, s) { return e.slice(i, s); }
    function Po(e, i, s) { return new TextDecoder().decode(e.subarray(i, s)); }
    class Uo {
        buffer_1;
        handedOut_1 = !1;
        position_1 = 0;
        constructor(i = 65536) { i = i === void 0 ? 65536 : i, this.buffer_1 = new Int8Array(i), this.handedOut_1 = !1, this.position_1 = 0; }
        ensure(i) {
            const s = this.position_1 + i | 0;
            if (s > this.buffer_1.length) {
                let o = ci(this.buffer_1.length, 2);
                o < s && (o = s), this.buffer_1 = Ar(this.buffer_1, o), this.handedOut_1 = !1;
            }
            else
                this.handedOut_1 && (this.buffer_1 = this.buffer_1.slice(), this.handedOut_1 = !1);
        }
        get position() { return this.position_1; }
        toByteArray() { return this.position_1 !== this.buffer_1.length ? Ar(this.buffer_1, this.position_1) : (this.handedOut_1 = !0, this.buffer_1); }
        zeroPad(i) { this.ensure(i), this.position_1 = this.position_1 + i | 0; }
        alignTo(i) { const s = this.position_1 % i | 0; s !== 0 && this.zeroPad(i - s | 0); }
        writeU8(i) { this.ensure(1), this.buffer_1[this.position_1] = bt(i), this.position_1 = this.position_1 + 1 | 0; }
        writeU16(i) { this.ensure(2), this.buffer_1[this.position_1] = bt(i), this.buffer_1[this.position_1 + 1 | 0] = bt(i >>> 8 | 0), this.position_1 = this.position_1 + 2 | 0; }
        writeInt32(i) { this.ensure(4), this.buffer_1[this.position_1] = bt(i), this.buffer_1[this.position_1 + 1 | 0] = bt(i >>> 8 | 0), this.buffer_1[this.position_1 + 2 | 0] = bt(i >>> 16 | 0), this.buffer_1[this.position_1 + 3 | 0] = bt(i >>> 24 | 0), this.position_1 = this.position_1 + 4 | 0; }
        writeFloat32(i) { return this.writeInt32(Er(i)); }
        writeFloats(i) {
            this.ensure(ci(i.length, 4));
            let s = this.position_1, o = 0;
            const n = i.length;
            for (; o < n;) {
                const r = i[o];
                o = o + 1 | 0, Or(this.buffer_1, s, Er(r)), s = s + 4 | 0;
            }
            this.position_1 = s;
        }
        writeInts(i) {
            this.ensure(ci(i.length, 4));
            let s = this.position_1, o = 0;
            const n = i.length;
            for (; o < n;) {
                const r = i[o];
                o = o + 1 | 0, Or(this.buffer_1, s, r), s = s + 4 | 0;
            }
            this.position_1 = s;
        }
        writeBytes(i) { this.ensure(i.length); const s = this.buffer_1, o = this.position_1, n = i.length; Fo(i, s, o, 0, n), this.position_1 = this.position_1 + i.length | 0; }
        writeFixedString(i, s) {
            const o = Do(i);
            if (!(o.length < s)) {
                const n = 'id "' + i + '" (' + o.length + " bytes) does not fit a " + s + "-byte record";
                throw new RangeError(String(n));
            }
            this.writeBytes(o), this.zeroPad(s - o.length | 0);
        }
        patchInt32(i, s) { this.handedOut_1 && (this.buffer_1 = this.buffer_1.slice(), this.handedOut_1 = !1), this.buffer_1[i] = bt(s), this.buffer_1[i + 1 | 0] = bt(s >>> 8 | 0), this.buffer_1[i + 2 | 0] = bt(s >>> 16 | 0), this.buffer_1[i + 3 | 0] = bt(s >>> 24 | 0); }
    }
    class Lo {
        data_1;
        position_1;
        constructor(i) { this.data_1 = i, this.position_1 = 0; }
        ensure(i) {
            let s;
            if (i >= 0 && this.position_1 >= 0 ? s = this.position_1 + i <= this.data_1.length : s = !1, !s) {
                const o = "MOC3 read past end at " + this.position_1 + " length " + i + " (size " + this.data_1.length + ")";
                throw new RangeError(String(o));
            }
        }
        get_position() { return this.position_1; }
        get_size() { return this.data_1.length; }
        seek(i) {
            if (!(0 <= i && i <= this.data_1.length)) {
                const s = "MOC3 seek " + i + " is outside 0.." + this.data_1.length;
                throw new RangeError(String(s));
            }
            this.position_1 = i;
        }
        skip(i) { this.ensure(i), this.position_1 = this.position_1 + i | 0; }
        readU8() { this.ensure(1); const i = this.data_1[this.position_1] & 255; return this.position_1 = this.position_1 + 1 | 0, i; }
        readU16() { this.ensure(2); const i = this.data_1[this.position_1] & 255, s = this.data_1[this.position_1 + 1 | 0] & 255; return this.position_1 = this.position_1 + 2 | 0, s << 8 | i; }
        readInt32() { this.ensure(4); const i = this.data_1[this.position_1] & 255, s = this.data_1[this.position_1 + 1 | 0] & 255, o = this.data_1[this.position_1 + 2 | 0] & 255, n = this.data_1[this.position_1 + 3 | 0] & 255; return this.position_1 = this.position_1 + 4 | 0, i | s << 8 | o << 16 | n << 24; }
        readU32() { return this.readInt32() >>> 0; }
        readFloat32() { const i = this.readInt32(); return Co(i); }
        readBytes(i) { this.ensure(i); const s = Mo(this.data_1, this.position_1, this.position_1 + i | 0); return this.position_1 = this.position_1 + i | 0, s; }
        readFixedString(i) {
            const s = this.readBytes(i);
            let o = 0;
            for (; o < s.length && s[o] !== 0;)
                o = o + 1 | 0;
            return Po(s, 0, o);
        }
    }
    const To = (() => {
        let e = 0;
        const i = new Int32Array(256);
        for (; e < 256;) {
            const s = e;
            let o = s, n = 0;
            if (n < 8)
                do {
                    n = n + 1 | 0;
                    let r;
                    (o & 1) !== 0 ? r = (o >>> 1 | 0) ^ -306674912 : r = o >>> 1 | 0, o = r;
                } while (n < 8);
            i[s] = o, e = e + 1 | 0;
        }
        return i;
    })();
    class jo {
        remainder = -1;
        update(i) {
            let s = this.remainder, o = 0;
            const n = i.length;
            for (; o < n;) {
                const r = i[o];
                o = o + 1 | 0, s = To[(s ^ r) & 255] ^ (s >>> 8 | 0);
            }
            this.remainder = s;
        }
        get value() { return ~this.remainder >>> 0; }
    }
    function mn(e) { const i = new jo; return i.update(e), i.value; }
    const At = { archive: 16 * 1024 * 1024, total: 32 * 1024 * 1024, file: 8 * 1024 * 1024, entries: 128, ratio: 200 }, Rr = new TextDecoder("utf-8", { fatal: !0 }), di = new TextEncoder;
    function Fr(e) {
        if (!e || e.length > 240 || !/^[-a-zA-Z0-9_./]+$/.test(e) && !/^[-\p{L}\p{M}\p{N}_./ ()]+\.png$/iu.test(e) || e.startsWith("/") || e.split("/").some(i => !i || i.trim() !== i || i === "." || i === ".."))
            throw new RangeError("Unsafe ZIP path");
    }
    function Dr(e) {
        const i = new Set;
        for (const s of e) {
            Fr(s);
            const o = s.toLowerCase();
            if (i.has(o))
                throw new RangeError("Duplicate ZIP path");
            i.add(o);
        }
        for (const s of i) {
            const o = s.split("/");
            for (let n = 1; n < o.length; n++)
                if (i.has(o.slice(0, n).join("/")))
                    throw new RangeError("ZIP file/directory conflict");
        }
    }
    function vt(e) {
        const i = [...e].sort(([c], [u]) => c.localeCompare(u));
        if (Dr(i.map(c => c[0])), !i.length || i.length > At.entries)
            throw new RangeError("ZIP entry budget");
        let s = 0, o = 0, n = 0;
        for (const [c, u] of i) {
            const f = di.encode(c).length;
            if (u.length > At.file)
                throw new RangeError("ZIP file budget");
            s += 30 + f + u.length, o += 46 + f, n += u.length;
        }
        if (n > At.total || s + o + 22 > At.archive)
            throw new RangeError("ZIP archive budget");
        const r = new Uo(s + o + 22), a = c => { r.writeBytes(new Int8Array(c.buffer, c.byteOffset, c.byteLength)); }, l = [];
        for (const [c, u] of i) {
            const f = di.encode(c);
            l.push(r.position), r.writeInt32(67324752), r.writeU16(20), r.writeU16(2048), r.zeroPad(4), r.writeU16(33), r.writeInt32(mn(u)), r.writeInt32(u.length), r.writeInt32(u.length), r.writeU16(f.length), r.zeroPad(2), a(f), a(u);
        }
        for (const [c, [u, f]] of i.entries()) {
            const d = di.encode(u);
            r.writeInt32(33639248), r.writeU16(20), r.writeU16(20), r.writeU16(2048), r.zeroPad(4), r.writeU16(33), r.writeInt32(mn(f)), r.writeInt32(f.length), r.writeInt32(f.length), r.writeU16(d.length), r.zeroPad(12), r.writeInt32(l[c]), a(d);
        }
        r.writeInt32(101010256), r.zeroPad(4), r.writeU16(i.length), r.writeU16(i.length), r.writeInt32(o), r.writeInt32(s), r.zeroPad(2);
        const h = r.toByteArray();
        return new Uint8Array(h.buffer, h.byteOffset, h.byteLength);
    }
    async function ut(e, i, s) {
        if (e.length < 22 || e.length > At.archive)
            throw new RangeError("ZIP archive budget/truncated");
        const o = new Lo(new Int8Array(e.buffer, e.byteOffset, e.byteLength)), n = x => (o.seek(x), o.readU16()), r = x => (o.seek(x), o.readInt32() >>> 0), a = (x, N) => {
            if (x < 0 || N < 0 || x + N > e.length)
                throw new RangeError("Truncated ZIP");
        };
        let l = -1;
        for (let x = e.length - 22; x >= Math.max(0, e.length - 65557); x--)
            if (r(x) === 101010256 && x + 22 + n(x + 20) === e.length) {
                l = x;
                break;
            }
        if (l < 0)
            throw new RangeError("ZIP end missing");
        const h = n(l + 10), c = r(l + 12), u = r(l + 16);
        if (n(l + 4) || n(l + 6) || n(l + 8) !== h || !h || h > At.entries || u + c !== l)
            throw new RangeError("Unsupported ZIP directory");
        const f = [];
        let d = u, m = 0;
        for (let x = 0; x < h; x++) {
            if (a(d, 46), r(d) !== 33639248)
                throw new RangeError("Bad ZIP central signature");
            const N = n(d + 8), z = n(d + 10), M = r(d + 16), A = r(d + 20), E = r(d + 24), D = n(d + 28), I = n(d + 30), T = n(d + 32), W = r(d + 42);
            if (N & -2049 || ![0, 8].includes(z) || n(d + 6) > 20 || n(d + 34))
                throw new RangeError("Unsupported ZIP flags/method/version");
            if ((r(d + 38) >>> 16 & 61440) === 40960 || r(d + 38) & 16)
                throw new RangeError("ZIP links/directories unsupported");
            a(d + 46, D + I + T);
            const p = Rr.decode(e.subarray(d + 46, d + 46 + D));
            if (Fr(p), m += E, E > At.file || m > At.total || E / Math.max(1, A) > At.ratio)
                throw new RangeError("ZIP decompression budget");
            if (a(W, 30), W >= u || r(W) !== 67324752 || n(W + 6) !== N || n(W + 8) !== z || r(W + 14) !== M || r(W + 18) !== A || r(W + 22) !== E)
                throw new RangeError("ZIP local/central mismatch");
            const _ = n(W + 26), C = n(W + 28), V = W + 30 + _ + C, Z = V + A;
            if (a(W + 30, _ + C), Rr.decode(e.subarray(W + 30, W + 30 + _)) !== p || Z > u)
                throw new RangeError("ZIP local path/range mismatch");
            f.push({ name: p, start: W, dataStart: V, dataEnd: Z, packed: A, raw: E, method: z, crc: M }), d += 46 + D + I + T;
        }
        if (d !== l)
            throw new RangeError("ZIP directory size mismatch");
        Dr(f.map(x => x.name));
        let k = 0;
        for (const x of [...f].sort((N, z) => N.start - z.start)) {
            if (x.start !== k)
                throw new RangeError("ZIP overlap/gap/preamble");
            k = x.dataEnd;
        }
        if (k !== u)
            throw new RangeError("ZIP unlisted local bytes");
        const S = new Map;
        for (const x of f) {
            let N;
            const z = e.slice(x.dataStart, x.dataEnd);
            if (x.method === 0) {
                if (x.packed !== x.raw)
                    throw new RangeError("STORE size mismatch");
                N = z;
            }
            else {
                const M = new Blob([z]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), A = [];
                let E = 0;
                try {
                    for (;;) {
                        i?.throwIfAborted();
                        const { value: I, done: T } = await M.read();
                        if (T)
                            break;
                        if (E += I.length, E > x.raw || E > At.file)
                            throw new RangeError("Actual decompression exceeds budget");
                        A.push(I);
                    }
                    if (E !== x.raw)
                        throw new RangeError("DEFLATE size mismatch");
                    N = new Uint8Array(E);
                    let D = 0;
                    for (const I of A)
                        N.set(I, D), D += I.length;
                }
                catch (D) {
                    throw await M.cancel().catch(() => { }), D;
                }
                finally {
                    M.releaseLock();
                }
            }
            if (mn(N) !== x.crc)
                throw new RangeError("ZIP CRC mismatch");
            S.set(x.name, N);
        }
        return S;
    }
    const Bo = "导入失败：这是 A2DR 运行时模型，请用播放器或 SDK 播放。";
    function Cr(e) {
        const i = String.fromCharCode(...e.subarray(0, 4));
        if (i !== "A2DW" && i !== "A2DR")
            throw new RangeError("缺少或未知 A2D 四字节标志；旧工程须使用显式迁移入口");
        return i;
    }
    function It(e, i) { const s = new Uint8Array(e.length + 4); return s.set(new TextEncoder().encode(i)), s.set(e, 4), s; }
    function ht(e) {
        const i = Cr(e);
        if (e.length < 8 || e[4] !== 80 || e[5] !== 75 || e[6] !== 3 || e[7] !== 4)
            throw new RangeError("A2D 头后必须紧接独立 ZIP");
        return { kind: i, zip: e.subarray(4) };
    }
    const Cn = "rotation.static-v1";
    function Mn(e) { return e.rotations.some(i => i.angleParameterId === null) ? [Cn] : []; }
    const Yt = ["mesh.solid-v1", "keyforms.dense-absolute-f32-v1", "rotation.local-chain-v1"], Mr = new TextEncoder, No = new TextDecoder("utf-8", { fatal: !0 });
    async function rt(e) { const i = new Uint8Array(e.length); return i.set(e), Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", i)), s => s.toString(16).padStart(2, "0")).join(""); }
    function kt(e, i) {
        if (e === null || typeof e != "object" || Array.isArray(e))
            throw new RangeError("Expected object");
        const s = e;
        if (Object.keys(s).sort().join("|") !== [...i].sort().join("|"))
            throw new RangeError("Unexpected or missing schema fields");
        return s;
    }
    function Ot(e) {
        if (typeof e != "string" || !e || e.length > 240)
            throw new RangeError("Invalid string");
        return e;
    }
    function pt(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Invalid number");
        return e;
    }
    function Pr(e) {
        if (typeof e != "boolean")
            throw new RangeError("Invalid boolean");
        return e;
    }
    function ct(e, i = 1e5) {
        if (!Array.isArray(e) || e.length > i)
            throw new RangeError("Array budget");
        return e;
    }
    function Ur(e) { return e === null ? null : Ot(e); }
    function fi(e) {
        if (e.length > 8 * 1024 * 1024)
            throw new RangeError("JSON budget");
        const i = No.decode(e);
        let s = 0, o = !1, n = !1;
        for (const r of i)
            if (o)
                n ? n = !1 : r === "\\" ? n = !0 : r === '"' && (o = !1);
            else if (r === '"')
                o = !0;
            else if (r === "{" || r === "[") {
                if (++s > 32)
                    throw new RangeError("JSON depth budget");
            }
            else
                (r === "}" || r === "]") && s--;
        return JSON.parse(i);
    }
    function Lr(e) { return qe(e), { runtimeSchemaVersion: "1.0-minimal", coordinates: { space: "normalized-canvas", yAxis: "up", angleUnit: "degrees", float: "binary32" }, render: { color: [.2, .8, .6, 1], blend: "normal", opacity: 1 }, parameters: e.parameters.map(i => ({ id: i.id, min: i.min, max: i.max, defaultValue: i.defaultValue })), rotations: e.rotations.map(i => ({ id: i.id, parentId: i.parentId, angleParameterId: i.angleParameterId, degreesPerUnit: i.degreesPerUnit, transform: { angleDegrees: i.transform.angleDegrees, scale: i.transform.scale, flipX: i.transform.flipX, flipY: i.transform.flipY, ox: i.transform.ox, oy: i.transform.oy } })), meshes: e.meshes.map(i => ({ id: i.id, parentId: i.parentId, axes: i.grid.axes.map(s => ({ parameterId: s.parameterId, keys: Array.from(s.keys) })), forms: i.forms.map(s => Array.from(s)), indices: Array.from(i.indices) })), resources: { textures: [], motions: [], expressions: [], physics: null } }; }
    function ui(e) {
        const i = kt(e, ["runtimeSchemaVersion", "coordinates", "render", "parameters", "rotations", "meshes", "resources"]);
        if (i.runtimeSchemaVersion !== "1.0-minimal")
            throw new RangeError("Unsupported runtime schema");
        const s = kt(i.coordinates, ["space", "yAxis", "angleUnit", "float"]);
        if (s.space !== "normalized-canvas" || s.yAxis !== "up" || s.angleUnit !== "degrees" || s.float !== "binary32")
            throw new RangeError("Unsupported coordinates");
        const o = kt(i.render, ["color", "blend", "opacity"]);
        if (JSON.stringify(o.color) !== "[0.2,0.8,0.6,1]" || o.blend !== "normal" || o.opacity !== 1)
            throw new RangeError("Unsupported rendering feature");
        const n = kt(i.resources, ["textures", "motions", "expressions", "physics"]);
        if (ct(n.textures).length || ct(n.motions).length || ct(n.expressions).length || n.physics !== null)
            throw new RangeError("Resource capability not implemented");
        const r = ct(i.parameters, 256).map(u => { const f = kt(u, ["id", "min", "max", "defaultValue"]); return { id: Ot(f.id), min: pt(f.min), max: pt(f.max), defaultValue: pt(f.defaultValue) }; }), a = ct(i.rotations, 256).map(u => { const f = kt(u, ["id", "parentId", "angleParameterId", "degreesPerUnit", "transform"]), d = kt(f.transform, ["angleDegrees", "scale", "flipX", "flipY", "ox", "oy"]); return { id: Ot(f.id), parentId: Ur(f.parentId), angleParameterId: f.angleParameterId === null ? null : Ot(f.angleParameterId), degreesPerUnit: pt(f.degreesPerUnit), transform: { angleDegrees: pt(d.angleDegrees), scale: pt(d.scale), flipX: Pr(d.flipX), flipY: Pr(d.flipY), ox: pt(d.ox), oy: pt(d.oy) } }; });
        let l = 0;
        const h = ct(i.meshes, 128).map(u => {
            const f = kt(u, ["id", "parentId", "axes", "forms", "indices"]), d = ct(f.axes, 8).map(S => { const x = kt(S, ["parameterId", "keys"]); return { parameterId: Ot(x.parameterId), keys: ct(x.keys, 64).map(pt) }; }), m = ct(f.forms, 4096).map(S => {
                const x = ct(S, 131070).map(pt);
                if (l += x.length, l > 1e6)
                    throw new RangeError("Model coordinate budget");
                if (x.some(N => !Number.isFinite(Math.fround(N))))
                    throw new RangeError("Float32 overflow");
                return Float32Array.from(x);
            }), k = ct(f.indices, 3e5).map(pt);
            if (k.some(S => !Number.isInteger(S) || S < 0 || S > 65535))
                throw new RangeError("Invalid uint16 index");
            return { id: Ot(f.id), parentId: Ur(f.parentId), grid: Qe(d), forms: m, indices: Uint16Array.from(k) };
        }), c = { schemaVersion: 1, parameters: r, rotations: a, meshes: h };
        return qe(c), c;
    }
    async function Tr(e) {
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
            return Go(e);
        const i = Lr(e);
        ui(i);
        const s = Mr.encode(JSON.stringify(i)), o = { format: Zt, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.0-minimal", entry: "model.json", requiredFeatures: [...Yt, ...Mn(e)], files: [{ path: "model.json", bytes: s.length, sha256: await rt(s) }] };
        return It(vt(new Map([["manifest.json", Mr.encode(JSON.stringify(o))], ["model.json", s]])), "A2DR");
    }
    async function jr(e, i) {
        const s = ht(e);
        if (s.kind !== "A2DR")
            throw new RangeError("A2DW loader required");
        const o = await ut(s.zip, i), n = o.get("manifest.json");
        if (!n)
            throw new RangeError("Missing A2D manifest");
        if (fi(n).runtimeSchemaVersion === "1.0-textured")
            return Ho(e);
        const a = kt(fi(n), ["format", "kind", "editable", "version", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]);
        if (a.format !== "A2DEditor" && !Fn(a.format) || a.kind !== "runtime" || a.editable !== !1 || a.version !== 1 || a.runtimeSchemaVersion !== "1.0-minimal")
            throw new RangeError("Not supported A2D runtime (workspace ZIP is separate)");
        const l = ct(a.requiredFeatures, 32).map(Ot);
        if (l.some(f => ![...Yt, Cn].includes(f)))
            throw new RangeError("Unsupported required features");
        const h = ct(a.files, 128), c = new Set;
        for (const f of h) {
            const d = kt(f, ["path", "bytes", "sha256"]), m = Ot(d.path);
            if (m === "manifest.json" || c.has(m))
                throw new RangeError("Duplicate/self manifest entry");
            c.add(m);
            const k = o.get(m);
            if (!k || k.length !== pt(d.bytes) || await rt(k) !== Ot(d.sha256))
                throw new RangeError("A2D size/SHA256 mismatch");
        }
        if (o.size !== c.size + 1 || a.entry !== "model.json" || h.length !== 1 || !c.has("model.json"))
            throw new RangeError("Runtime resource closure mismatch");
        const u = ui(fi(o.get("model.json")));
        if ([...l].sort().join("|") !== [...Yt, ...Mn(u)].sort().join("|"))
            throw new RangeError("Feature closure mismatch");
        return u;
    }
    function Br(e, i) { return { Version: 3, Meta: { PhysicsSettingCount: 1, TotalInputCount: 1, TotalOutputCount: 1, VertexCount: 2, Fps: 60, EffectiveForces: { Gravity: { X: 0, Y: -1 }, Wind: { X: 0, Y: 0 } }, PhysicsDictionary: [{ Id: "P1Pendulum", Name: "P1 pendulum" }] }, PhysicsSettings: [{ Id: "P1Pendulum", Input: [{ Source: { Target: "Parameter", Id: e }, Weight: 100, Type: "X", Reflect: !1 }], Output: [{ Destination: { Target: "Parameter", Id: i }, VertexIndex: 1, Scale: 1, Weight: 100, Type: "Angle", Reflect: !1 }], Vertices: [{ Position: { X: 0, Y: 0 }, Mobility: 0, Delay: 0, Acceleration: 0, Radius: 0 }, { Position: { X: 0, Y: 1 }, Mobility: .8, Delay: .2, Acceleration: 1, Radius: 1 }], Normalization: { Position: { Minimum: -1, Maximum: 1, Default: 0 }, Angle: { Minimum: -30, Maximum: 30, Default: 0 } } }] }; }
    const Nr = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), zo = new TextEncoder, Vo = new TextDecoder;
    function hi(e, i) { const s = new Uint8Array(i.length + 12), o = new DataView(s.buffer); return o.setUint32(0, i.length), s.set(zo.encode(e), 4), s.set(i, 8), o.setUint32(i.length + 8, mn(s.subarray(4, i.length + 8))), s; }
    async function zr(e, i, s) {
        const o = new Uint8Array(e), n = new Blob([o]).stream().pipeThrough(i).getReader(), r = [];
        let a = 0;
        try {
            for (;;) {
                const { done: c, value: u } = await n.read();
                if (c)
                    break;
                if (a += u.length, a > s)
                    throw new RangeError("PNG inflation budget");
                r.push(u);
            }
            const l = new Uint8Array(a);
            let h = 0;
            for (const c of r)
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
    async function pi(e, i, s) {
        if (!Number.isInteger(e) || !Number.isInteger(i) || e < 1 || i < 1 || e * i > 2048 * 2048 || s.length !== e * i * 4)
            throw new RangeError("PNG dimension/data budget");
        const o = new Uint8Array(13), n = new DataView(o.buffer);
        n.setUint32(0, e), n.setUint32(4, i), o[8] = 8, o[9] = 6;
        const r = new Uint8Array(i * (e * 4 + 1));
        for (let c = 0; c < i; c++)
            r.set(s.subarray(c * e * 4, (c + 1) * e * 4), c * (e * 4 + 1) + 1);
        const a = [Nr, hi("IHDR", o), hi("IDAT", await zr(r, new CompressionStream("deflate"), 32 * 1024 * 1024)), hi("IEND", new Uint8Array)], l = new Uint8Array(a.reduce((c, u) => c + u.length, 0));
        let h = 0;
        for (const c of a)
            l.set(c, h), h += c.length;
        return l;
    }
    async function Vr(e) {
        if (e.length > 8 * 1024 * 1024 || Nr.some((k, S) => e[S] !== k))
            throw new RangeError("PNG signature/budget");
        const i = new DataView(e.buffer, e.byteOffset, e.byteLength);
        let s = 8, o = 0, n = 0, r = !1, a = !1, l = !1;
        const h = [];
        for (; s < e.length;) {
            if (s + 12 > e.length)
                throw new RangeError("PNG truncated");
            const k = i.getUint32(s), S = Vo.decode(e.subarray(s + 4, s + 8));
            if (s + 12 + k > e.length)
                throw new RangeError("PNG chunk bounds");
            const x = e.subarray(s + 8, s + 8 + k);
            if (mn(e.subarray(s + 4, s + 8 + k)) !== i.getUint32(s + 8 + k))
                throw new RangeError("PNG CRC");
            if (S === "IHDR") {
                if (s !== 8 || k !== 13)
                    throw new RangeError("PNG IHDR");
                if (o = i.getUint32(s + 8), n = i.getUint32(s + 12), !o || !n || o * n > 2048 * 2048 || x[8] !== 8 || x[9] !== 6 || x[10] !== 0 || x[11] !== 0 || x[12] !== 0)
                    throw new RangeError("Only noninterlaced RGBA8 PNG supported");
            }
            else if (o) {
                if (S === "IDAT") {
                    if (l)
                        throw new RangeError("Noncontiguous IDAT");
                    a = !0, h.push(x);
                }
                else if (a && (l = !0), S === "IEND") {
                    if (k || !a || s + 12 !== e.length)
                        throw new RangeError("PNG IEND");
                    r = !0;
                }
                else if (S[0] === S[0]?.toUpperCase())
                    throw new RangeError("Unsupported critical PNG chunk");
            }
            else
                throw new RangeError("PNG missing IHDR");
            s += 12 + k;
        }
        if (!r)
            throw new RangeError("PNG missing end");
        const c = new Uint8Array(h.reduce((k, S) => k + S.length, 0));
        let u = 0;
        for (const k of h)
            c.set(k, u), u += k.length;
        const f = o * 4, d = await zr(c, new DecompressionStream("deflate"), n * (f + 1));
        if (d.length !== n * (f + 1))
            throw new RangeError("PNG scanline size");
        const m = new Uint8Array(o * n * 4);
        for (let k = 0; k < n; k++) {
            const S = d[k * (f + 1)];
            if (S > 4)
                throw new RangeError("PNG filter");
            for (let x = 0; x < f; x++) {
                const N = k * f + x, z = x >= 4 ? m[N - 4] : 0, M = k ? m[N - f] : 0, A = x >= 4 && k ? m[N - f - 4] : 0;
                let E = 0;
                if (S === 1 && (E = z), S === 2 && (E = M), S === 3 && (E = Math.floor((z + M) / 2)), S === 4) {
                    const D = z + M - A, I = Math.abs(D - z), T = Math.abs(D - M), W = Math.abs(D - A);
                    E = I <= T && I <= W ? z : T <= W ? M : A;
                }
                m[N] = d[k * (f + 1) + x + 1] + E & 255;
            }
        }
        return { width: o, height: n, rgba: m };
    }
    const mi = new TextEncoder, gi = new TextDecoder("utf-8", { fatal: !0 });
    function gn(e, i) {
        if (!e || typeof e != "object" || Array.isArray(e) || Object.keys(e).sort().join("|") !== i.sort().join("|"))
            throw new RangeError("Unexpected textured schema fields");
    }
    function yi(e) {
        if (!e || e.length > 8 * 1024 * 1024)
            throw new RangeError("Texture JSON budget");
        const i = gi.decode(e);
        let s = 0, o = !1, n = !1;
        for (const r of i)
            if (o)
                n ? n = !1 : r === "\\" ? n = !0 : r === '"' && (o = !1);
            else if (r === '"')
                o = !0;
            else if (r === "{" || r === "[") {
                if (++s > 32)
                    throw new RangeError("JSON depth");
            }
            else
                (r === "}" || r === "]") && s--;
        return JSON.parse(i);
    }
    function Gr(e) {
        const s = yi(e).resources?.textures;
        if (!Array.isArray(s) || s.length > 64)
            throw new RangeError("Texture profile");
        return s.map(({ path: o }) => {
            if (typeof o != "string" || !/[.]png$/i.test(o))
                throw new RangeError("Texture reference");
            return o;
        });
    }
    async function Go(e) {
        if (qe(e), e.authoring?.warps?.length || e.authoring?.glues?.length || e.authoring?.swings?.length || e.authoring?.parts?.some(l => l.offscreen))
            throw new RangeError("Use A2DR document-v1 export for advanced deformation");
        const i = e.textures ?? [];
        if (!i.length)
            throw new RangeError("Texture profile requires assets");
        const s = Lr({ ...e, authoring: void 0, textures: void 0, meshes: e.meshes.map(l => { const { textureId: h, uvs: c, ...u } = l; return u; }) }), o = e.p1Effects, n = { ...s, ...o ? { p1Effects: o } : {}, runtimeSchemaVersion: "1.0-textured", meshes: s.meshes.map((l, h) => ({ ...l, ...e.meshes[h].textureId ? { textureId: e.meshes[h].textureId, uvs: Array.from(e.meshes[h].uvs) } : {} })), resources: { ...s.resources, textures: i.map((l, h) => ({ id: l.id, path: `textures/${h}.png`, width: l.width, height: l.height })), physics: o?.physics ? "physics.json" : null } }, r = new Map([["model.json", mi.encode(JSON.stringify(n))]]);
        for (let l = 0; l < i.length; l++) {
            const h = i[l];
            r.set(`textures/${l}.png`, await pi(h.width, h.height, h.rgba));
        }
        o?.physics && r.set("physics.json", mi.encode(JSON.stringify(Br(o.physics.input, o.physics.output))));
        const a = [];
        for (const [l, h] of r)
            a.push({ path: l, bytes: h.length, sha256: await rt(h) });
        return r.set("manifest.json", mi.encode(JSON.stringify({ format: Zt, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.0-textured", entry: "model.json", requiredFeatures: [...Yt, ...Mn(e), "texture.rgba8-v1", ...o?.maskRect ? ["mask.rect-v1"] : [], ...o?.physics ? ["physics.pendulum-fixture-v1"] : []], files: a }))), It(vt(r), "A2DR");
    }
    async function Ho(e) {
        const i = ht(e);
        if (i.kind !== "A2DR")
            throw new RangeError("Runtime envelope required");
        const s = await ut(i.zip), o = yi(s.get("manifest.json"));
        if (gn(o, ["format", "kind", "editable", "version", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]), o.format !== "A2DEditor" && !Fn(o.format) || o.kind !== "runtime" || o.editable !== !1 || o.version !== 1 || o.runtimeSchemaVersion !== "1.0-textured" || o.entry !== "model.json" || !Array.isArray(o.requiredFeatures) || o.requiredFeatures.some(S => ![...Yt, Cn, "texture.rgba8-v1", "mask.rect-v1", "physics.pendulum-fixture-v1"].includes(S)) || !Array.isArray(o.files) || o.files.length < 2 || o.files.length > 66 || s.size !== o.files.length + 1)
            throw new RangeError("Invalid textured manifest");
        const n = new Set;
        for (const S of o.files) {
            if (gn(S, ["path", "bytes", "sha256"]), n.has(S.path) || !["model.json", "physics.json"].includes(S.path) && !/[.]png$/i.test(S.path))
                throw new RangeError("Invalid resource closure");
            n.add(S.path);
            const x = s.get(S.path);
            if (!x || x.length !== S.bytes || await rt(x) !== S.sha256)
                throw new RangeError("Texture package integrity");
        }
        yi(s.get("model.json"));
        const r = JSON.parse(gi.decode(s.get("model.json")));
        if (gn(r, ["runtimeSchemaVersion", "coordinates", "render", "parameters", "rotations", "meshes", "resources", ...r.p1Effects ? ["p1Effects"] : []]), r.runtimeSchemaVersion !== "1.0-textured" || !Array.isArray(r.meshes) || !Array.isArray(r.resources?.textures) || r.resources.textures.length < 1 || r.resources.textures.length > 64)
            throw new RangeError("Texture profile");
        const a = [], l = new Set;
        for (const S of r.resources.textures) {
            if (gn(S, ["id", "path", "width", "height"]), typeof S.path != "string" || !/[.]png$/i.test(S.path) || l.has(S.path) || typeof S.id != "string")
                throw new RangeError("Texture reference");
            l.add(S.path);
            const x = await Vr(s.get(S.path));
            if (S.width !== x.width || S.height !== x.height)
                throw new RangeError("Texture dimensions");
            a.push({ id: S.id, ...x });
        }
        if (s.size !== a.length + 2 + (r.p1Effects?.physics ? 1 : 0))
            throw new RangeError("Texture resource closure");
        const h = r.meshes.map(S => {
            if (S.textureId === void 0 && S.uvs === void 0)
                return null;
            if (typeof S.textureId != "string" || !a.some(x => x.id === S.textureId) || !Array.isArray(S.uvs) || S.uvs.some(x => typeof x != "number" || !Number.isFinite(x)))
                throw new RangeError("Texture UV");
            return { textureId: S.textureId, uvs: Float32Array.from(S.uvs) };
        }), c = r.p1Effects;
        if (!c?.physics && (r.resources.physics !== null || s.has("physics.json")))
            throw new RangeError("Unclaimed physics resource");
        if (c) {
            if (Object.keys(c).some(S => !["maskRect", "physics"].includes(S)))
                throw new RangeError("Unknown P1 effects");
            if (c.physics) {
                gn(c.physics, ["input", "output"]);
                const S = JSON.stringify(Br(c.physics.input, c.physics.output));
                if (gi.decode(s.get("physics.json")) !== S || r.resources.physics !== "physics.json")
                    throw new RangeError("Unsupported physics fixture");
            }
        }
        const { p1Effects: u, ...f } = r, d = r.meshes.map(S => { const { textureId: x, uvs: N, ...z } = S; return z; }), m = ui({ ...f, runtimeSchemaVersion: "1.0-minimal", resources: { ...r.resources, textures: [], physics: null }, meshes: d });
        c && (m.p1Effects = c), m.textures = a, m.meshes = m.meshes.map((S, x) => ({ ...S, ...h[x] ?? {} })), qe(m);
        const k = [...Yt, ...Mn(m), "texture.rgba8-v1", ...c?.maskRect ? ["mask.rect-v1"] : [], ...c?.physics ? ["physics.pendulum-fixture-v1"] : []];
        if (JSON.stringify(o.requiredFeatures) !== JSON.stringify(k))
            throw new RangeError("Feature closure mismatch");
        return m;
    }
    function $o(e, i, s, o) {
        if (e.length > 256e3)
            throw new RangeError("Expression JSON budget");
        const n = JSON.parse(e);
        if (!n || !Array.isArray(n.Parameters) || n.Parameters.length > 256 || Object.keys(n).some(a => !["Type", "FadeInTime", "FadeOutTime", "Parameters"].includes(a)))
            throw new RangeError("Invalid exp3");
        const r = { id: i, name: s, fadeIn: n.FadeInTime ?? 1, fadeOut: n.FadeOutTime ?? 1, parameters: n.Parameters.map(a => {
                if (!a || typeof a != "object" || Object.keys(a).some(l => !["Id", "Value", "Blend"].includes(l)))
                    throw new RangeError("Invalid exp3 parameter");
                return { parameterId: a.Id, value: a.Value, blend: a.Blend ?? "Add" };
            }) };
        return ai(r, o), r;
    }
    function Wo(e, i) { return ai(e, i), JSON.stringify({ Type: "a2deditor Expression", FadeInTime: e.fadeIn, FadeOutTime: e.fadeOut, Parameters: e.parameters.map(s => ({ Id: s.parameterId, Value: s.value, Blend: s.blend })) }, null, 2); }
    const Pt = "web.legacy-document-v1";
    function Hr(e) { return qe(e), JSON.parse(JSON.stringify({ version: 1, document: e }, (i, s) => s instanceof Float32Array ? { $legacyArray: "f32", values: Array.from(s) } : s instanceof Uint16Array ? { $legacyArray: "u16", values: Array.from(s) } : s instanceof Uint8Array ? { $legacyArray: "u8", values: Array.from(s) } : s)); }
    function $r(e) {
        let i = 0, s = 0, o = 0;
        const n = (a, l) => {
            if (++i > 2e6 || l > 64)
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
                const f = u === "u8" ? 255 : 65535;
                if (!c.every(d => typeof d == "number" && Number.isFinite(d) && (u === "f32" ? Number.isFinite(Math.fround(d)) : Number.isInteger(d) && d >= 0 && d <= f)))
                    throw new RangeError("Invalid legacy array element");
                return u === "f32" ? Float32Array.from(c) : u === "u16" ? Uint16Array.from(c) : Uint8Array.from(c);
            }
            return h;
        }, r = n(e, 0);
        if (!r || Object.keys(r).length !== 2 || r.version !== 1 || !r.document)
            throw new RangeError("Unsupported legacy graph");
        return qe(r.document), r.document;
    }
    function Wr(e) {
        const i = new Set([Pt, "web.kotlin-physics-v1", "web.kotlin-swing-v1"]);
        if (e.requires !== void 0 && (!Array.isArray(e.requires) || e.requires.some(o => typeof o != "string" || !i.has(o))))
            throw new RangeError("Unsupported required runtime capability");
        if (e.extensions?.[Pt]?.document?.rigPhysics !== void 0 && (!Array.isArray(e.requires) || !e.requires.includes("web.kotlin-physics-v1")))
            throw new RangeError("Missing required physics capability");
    }
    function wi(e, i) {
        if (!Number.isFinite(i) || i <= 0)
            throw new RangeError("Invalid runtime pixel density");
        const s = i / e.canvas.pixelsPerUnit;
        if (s !== 1) {
            e.canvas.width *= s, e.canvas.height *= s, e.canvas.originX *= s, e.canvas.originY *= s, e.canvas.pixelsPerUnit = i;
            for (const o of e.deformers) {
                let n = o.parentId, r = !1;
                for (; n !== null;) {
                    const l = e.deformers.find(h => h.id === n);
                    if (!l)
                        break;
                    if (l.type === "rotation") {
                        r = !0;
                        break;
                    }
                    n = l.parentId;
                }
                const a = (o.blendShapes ?? []).flatMap(l => [l.reference, ...l.forms]);
                for (const l of a)
                    !r && l.scale !== void 0 && (l.scale *= s), o.parentId === null && (l.origin && (l.origin = l.origin.map(h => h * s)), l.controlPoints && (l.controlPoints = l.controlPoints.map(h => h * s)));
                if (!r)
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
                        for (const r of n.forms)
                            r.vertexOffsets && (r.vertexOffsets = r.vertexOffsets.map(a => a * s));
                    for (const n of o.grid.cells)
                        n.form.vertexOffsets = n.form.vertexOffsets.map(r => r * s);
                }
        }
    }
    const Xr = ["linear", "bezier", "stepped", "inverse-stepped"];
    function Pn(e, i, s = i) {
        if (!e || typeof e != "object" || Array.isArray(e) || s.some(o => !(o in e)) || Object.keys(e).some(o => !i.includes(o)))
            throw new RangeError("Unsupported motion3 fields");
        return e;
    }
    function Rt(e) {
        if (typeof e != "number" || !Number.isFinite(e))
            throw new RangeError("Invalid motion3 number");
        return e;
    }
    function qr(e) {
        const i = Rt(e);
        if (i < 0 || i > 3600)
            throw new RangeError("Invalid motion fade");
        return i;
    }
    function Xo(e, i, s) {
        const o = Pn(e, ["Version", "Meta", "Curves", "UserData", "FadeInTime", "FadeOutTime"], ["Version", "Meta", "Curves"]);
        if (o.Version !== 3)
            throw new RangeError("Motion3 version must be 3");
        const n = Pn(o.Meta, ["Duration", "Fps", "Loop", "AreBeziersRestricted", "CurveCount", "TotalSegmentCount", "TotalPointCount", "UserDataCount", "TotalUserDataSize"], ["Duration", "Fps", "Loop", "CurveCount", "TotalSegmentCount", "TotalPointCount"]);
        if (typeof n.Loop != "boolean" || Rt(n.Fps) < 1 || Rt(n.Fps) > 120 || n.AreBeziersRestricted !== void 0 && typeof n.AreBeziersRestricted != "boolean")
            throw new RangeError("Invalid motion3 metadata");
        const r = o.UserData ?? [];
        if (!Array.isArray(r) || r.length > 4096)
            throw new RangeError("Event budget");
        let a = 0, l = -1;
        const h = r.map(d => {
            const m = Pn(d, ["Time", "Value"]), k = Rt(m.Time);
            if (k < 0 || k > Rt(n.Duration) || k < l || typeof m.Value != "string")
                throw new RangeError("Invalid motion event");
            if (l = k, a += new TextEncoder().encode(m.Value).length, a > 65536)
                throw new RangeError("Event byte budget");
            return { time: k, value: m.Value };
        });
        if (n.UserDataCount !== void 0 && n.UserDataCount !== h.length || n.TotalUserDataSize !== void 0 && n.TotalUserDataSize !== a)
            throw new RangeError("Event inventory mismatch");
        if (!Array.isArray(o.Curves) || o.Curves.length > 256 || n.CurveCount !== o.Curves.length)
            throw new RangeError("Motion curve count");
        let c = 0, u = 0;
        const f = o.Curves.map(d => {
            const m = Pn(d, ["Target", "Id", "Segments", "FadeInTime", "FadeOutTime"], ["Target", "Id", "Segments"]);
            if (m.Target !== "Parameter" || typeof m.Id != "string" || !m.Id || !Array.isArray(m.Segments) || m.Segments.length < 2 || m.Segments.length > 28674)
                throw new RangeError("Unsupported motion3 curve");
            const k = m.Segments.map(Rt);
            let S = 2;
            const x = (M, A) => ({ time: M, value: A, interpolation: "linear", outHandle: [1 / 3, 0], inHandle: [1 / 3, 0] }), N = [x(k[0], k[1])];
            for (u++; S < k.length;) {
                const M = k[S++];
                if (!Number.isInteger(M) || M < 0 || M > 3)
                    throw new RangeError("Unknown segment");
                const A = M === 1 ? 6 : 2;
                if (S + A > k.length)
                    throw new RangeError("Truncated motion segment");
                const E = N.at(-1), D = k[S + A - 2], I = k[S + A - 1], T = D - E.time;
                if (T <= 0)
                    throw new RangeError("Motion times must increase");
                E.interpolation = Xr[M];
                const W = x(D, I);
                if (M === 1) {
                    const P = (k[S] - E.time) / T, p = (D - k[S + 2]) / T;
                    if (P < 0 || P > 1 || p < 0 || p > 1)
                        throw new RangeError("Bezier handles outside segment");
                    E.outHandle = [P, k[S + 1] - E.value], W.inHandle = [p, k[S + 3] - I];
                }
                if (N.push(W), c++, u += M === 1 ? 3 : 1, S += A, N.length > 4096 || u > 196608)
                    throw new RangeError("Motion point budget");
            }
            const z = M => {
                const A = Rt(M);
                if (A < -1 || A > 3600)
                    throw new RangeError("Invalid curve fade");
                return A;
            };
            return { parameterId: m.Id, keys: N, ...m.FadeInTime !== void 0 ? { fadeIn: z(m.FadeInTime) } : {}, ...m.FadeOutTime !== void 0 ? { fadeOut: z(m.FadeOutTime) } : {} };
        });
        if (n.TotalSegmentCount !== c || n.TotalPointCount !== u)
            throw new RangeError("Motion segment inventory mismatch");
        return { id: i, name: s, duration: Rt(n.Duration), fps: Rt(n.Fps), loop: n.Loop, curves: f, ...o.FadeInTime !== void 0 ? { fadeIn: qr(o.FadeInTime) } : {}, ...o.FadeOutTime !== void 0 ? { fadeOut: qr(o.FadeOutTime) } : {}, ...h.length ? { events: h } : {} };
    }
    function qo(e) {
        let i = 0, s = 0;
        const o = e.curves.map(n => {
            const r = n.keys[0], a = [r.time, r.value];
            s++;
            for (let l = 0; l < n.keys.length - 1; l++) {
                const h = n.keys[l], c = n.keys[l + 1], u = c.time - h.time, f = Xr.indexOf(h.interpolation);
                a.push(f), f === 1 && a.push(h.time + h.outHandle[0] * u, h.value + h.outHandle[1], c.time - c.inHandle[0] * u, c.value + c.inHandle[1]), a.push(c.time, c.value), i++, s += f === 1 ? 3 : 1;
            }
            return { Target: "Parameter", Id: n.parameterId, Segments: a, ...n.fadeIn !== void 0 ? { FadeInTime: n.fadeIn } : {}, ...n.fadeOut !== void 0 ? { FadeOutTime: n.fadeOut } : {} };
        });
        return { Version: 3, ...e.fadeIn !== void 0 ? { FadeInTime: e.fadeIn } : {}, ...e.fadeOut !== void 0 ? { FadeOutTime: e.fadeOut } : {}, Meta: { Duration: e.duration, Fps: e.fps ?? 30, Loop: e.loop, AreBeziersRestricted: !1, CurveCount: o.length, TotalSegmentCount: i, TotalPointCount: s, UserDataCount: e.events?.length ?? 0, TotalUserDataSize: (e.events ?? []).reduce((n, r) => n + new TextEncoder().encode(r.value).length, 0) }, Curves: o, UserData: (e.events ?? []).map(n => ({ Time: n.time, Value: n.value })) };
    }
    async function Zr(e) {
        const i = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(e.get("model.json")));
        if (Wr(i), i.extensions?.[Pt])
            return $r(i.extensions[Pt]);
        if (i.runtimeSchemaVersion !== "1.1-rig")
            throw new RangeError("Unsupported runtime model");
        const s = structuredClone(i.canvas), o = { width: i.canvas.width, height: i.canvas.height };
        wi(i, 1);
        const n = (d, m) => d ? [d[0], d[1], d[2]] : m, r = (d, m) => {
            const k = Qe(d.axes), S = Array(k.cellCount);
            for (const x of d.cells) {
                const N = x.coordinate.reduce((z, M, A) => z + M * d.axes.slice(0, A).reduce((E, D) => E * D.keys.length, 1), 0);
                if (S[N])
                    throw new RangeError("Duplicate runtime grid cell");
                S[N] = Float32Array.from(x.form[m]);
            }
            if (S.some(x => !x) || d.cells.length !== k.cellCount)
                throw new RangeError("Incomplete runtime grid");
            return { grid: k, forms: S };
        }, a = d => d === "__a2dr_solid" ? "__a2dr_imported_solid" : d, l = await Promise.all(i.resources.textures.map(async (d) => {
            const m = e.get(d.path);
            if (!m)
                throw new RangeError("Missing runtime texture");
            return { id: a(d.id), ...await Vr(m) };
        })), h = i.deformers.map(d => {
            if (d.type !== "warp" && d.type !== "rotation")
                throw new RangeError("Unsupported runtime deformer");
            const m = Object.fromEntries(Object.entries(d).filter(([S]) => ["id", "parentId", "partId", "visible", "enabled", "type", "baseAngle", "rows", "columns", "bilinear", "grid"].includes(S))), k = m.grid;
            for (const S of k.cells) {
                const { type: x, ...N } = S.form;
                if (x !== void 0 && x !== d.type)
                    throw new RangeError("Runtime deformer form type mismatch");
                for (const z of ["multiplyColor", "screenColor"]) {
                    const M = N[z];
                    Array.isArray(M) && M.length === 3 && (N[z] = [...M, z === "multiplyColor" ? 1 : 0]);
                }
                S.form = N;
            }
            if (Array.isArray(d.blendShapes)) {
                const S = d.blendShapes;
                Object.assign(m, { blendShapes: S.map((x, N) => ({ id: `${d.id}:${N}`, parameterId: x.parameterId, keys: x.keys, neutralIndex: x.keys.indexOf(x.neutralValue), forms: x.forms.map((z, M) => M === x.keys.indexOf(x.neutralValue) ? null : { ...Object.fromEntries(Object.entries(z).filter(([A]) => !["multiplyColor", "screenColor"].includes(A))), multiplyColor: n(z.multiplyColor, [1, 1, 1]), screenColor: n(z.screenColor, [0, 0, 0]) }), limits: (x.constraints ?? []).map(z => ({ parameterId: z.parameterId, points: z.keys.map(M => ({ value: M.key, weight: M.weight })) })) })) });
            }
            return m;
        }), c = i.drawables, u = { schemaVersion: 1, parameters: i.parameters.map(d => ({ id: d.id, min: d.minimum, max: d.maximum, defaultValue: d.default, repeat: d.repeat, kind: d.type === "BLEND_SHAPE" ? "blend_shape" : "normal" })), rotations: [], textures: l, meshes: c.map(d => ({ id: d.id, parentId: null, textureId: a(d.textureId), uvs: Float32Array.from(d.uvs), indices: Uint16Array.from(d.indices), ...(() => { const m = r(d.grid, "vertexOffsets"); return { grid: m.grid, forms: m.forms.map(k => Float32Array.from(k, (S, x) => S + d.positions[x])) }; })() })), authoring: { canvas: o, layers: [], bones: [], nativeCascade: { coordinateSpace: "cubism-y-down", runtimeCanvas: s, ...i.renderGroups ? { renderGroups: i.renderGroups } : {}, ...i.ownershipOnlyParts !== void 0 ? { ownershipOnlyParts: i.ownershipOnlyParts } : {}, deformers: h, bindings: c.map(d => ({ meshId: d.id, parentId: d.parentId })) }, parts: i.parts.map(d => ({ id: d.id, name: d.id, parentId: d.parentId, visible: d.visible ?? !0, opacity: d.opacity ?? 1, ...d.drawOrder !== void 0 ? { drawOrder: d.drawOrder } : {}, offscreen: d.groupMode !== "pass-through", groupMode: d.groupMode ?? "isolated", ...d.enabled !== void 0 ? { enabled: d.enabled } : {} })), masks: c.map(d => ({ meshId: d.id, maskedBy: d.maskedBy ?? [], invert: d.invertMask ?? !1, culling: d.culling ?? !1 })), appearances: c.map(d => ({ meshId: d.id, partId: d.partId, visible: d.visible, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: d.blendMode === 1 ? "additive" : d.blendMode === 2 ? "multiplicative" : "normal" })), appearanceForms: c.map(d => ({ meshId: d.id, axes: d.grid.axes, forms: [...d.grid.cells].sort((m, k) => { const S = x => x.coordinate.reduce((N, z, M) => N + z * d.grid.axes.slice(0, M).reduce((A, E) => A * E.keys.length, 1), 0); return S(m) - S(k); }).map(m => ({ opacity: m.form.opacity, drawOrder: m.form.drawOrder, multiply: n(m.form.multiplyColor, [1, 1, 1]), screen: n(m.form.screenColor, [0, 0, 0]) })) })), partForms: i.parts.filter(d => d.grid).map(d => ({ partId: d.id, axes: d.grid.axes, forms: [...d.grid.cells].sort((m, k) => { const S = x => x.coordinate.reduce((N, z, M) => N + z * d.grid.axes.slice(0, M).reduce((A, E) => A * E.keys.length, 1), 0); return S(m) - S(k); }).map(m => ({ opacity: m.form.opacity, multiply: n(m.form.multiplyColor, [1, 1, 1]), screen: n(m.form.screenColor, [0, 0, 0]) })) })), glues: (i.glues ?? []).map(d => ({ id: d.id, meshA: d.meshA, meshB: d.meshB, intensity: d.grid.cells[0].form.intensity, pairs: d.pairs.map(m => ({ a: m.indexA, b: m.indexB, weightA: m.weightA, weightB: m.weightB })) })), objectBlendShapes: [] } }, f = [];
        for (const [d, m] of [["mesh", i.drawables], ["part", i.parts], ["glue", i.glues ?? []]])
            for (const k of m)
                for (const [S, x] of (k.blendShapes ?? []).entries()) {
                    const N = x.forms.map(z => {
                        const M = {};
                        for (const A of ["opacity", "drawOrder", "intensity"])
                            typeof z[A] == "number" && Object.assign(M, { [A]: z[A] });
                        return Array.isArray(z.multiplyColor) && Object.assign(M, { multiply: z.multiplyColor.slice(0, 3) }), Array.isArray(z.screenColor) && Object.assign(M, { screen: z.screenColor.slice(0, 3) }), Array.isArray(z.vertexOffsets) && Object.assign(M, { positions: z.vertexOffsets.map((A, E) => A + k.positions[E]) }), M;
                    });
                    f.push({ id: `${d}:${k.id}:${S}`, target: { kind: d, id: k.id }, binding: { parameterId: x.parameterId, keys: x.keys, neutralIndex: x.keys.indexOf(x.neutralValue), forms: N.map((z, M) => x.keys[M] === x.neutralValue ? null : z), limits: (x.constraints ?? []).map(z => ({ parameterId: z.parameterId, points: z.keys.map(M => ({ value: M.key, weight: M.weight })) })) } });
                }
        return u.authoring.objectBlendShapes = f, u.authoring.motions = (i.resources.motions ?? []).map((d, m) => {
            const k = e.get(d.path);
            if (!k)
                throw new RangeError("Missing motion resource");
            return Xo(JSON.parse(new TextDecoder().decode(k)), d.id ?? `motion-${m}`, d.group ?? d.id ?? `Motion ${m + 1}`);
        }), u.authoring.expressions = (i.resources.expressions ?? []).map((d, m) => {
            const k = e.get(d.path);
            if (!k)
                throw new RangeError("Missing expression resource");
            return $o(new TextDecoder("utf-8", { fatal: !0 }).decode(k), d.id ?? `expression-${m}`, d.name ?? d.id ?? `Expression ${m + 1}`, u);
        }), qe(u), u;
    }
    function Zo(e) {
        if (!e.bilinear)
            return null;
        const [i, s, o, n] = e.bounds;
        let r;
        const a = [], l = (h, c) => Math.abs(h - c) <= 1e-10 * Math.max(1, Math.abs(h), Math.abs(c));
        for (const h of e.forms) {
            const c = (h[e.cols * 2] - h[0]) / o, u = (h[e.cols * 2 + 1] - h[1]) / o, f = Math.hypot(c, u);
            if (f <= 1e-8)
                return null;
            const d = [c / f, u / f];
            if (r && (!l(d[0], r[0]) || !l(d[1], r[1])))
                return null;
            r = d;
            const m = h[0] - c * i + u * s, k = h[1] - u * i - c * s;
            for (let S = 0; S <= e.rows; S++)
                for (let x = 0; x <= e.cols; x++) {
                    const N = i + o * x / e.cols, z = s + n * S / e.rows, M = 2 * (S * (e.cols + 1) + x);
                    if (!l(h[M], c * N - u * z + m) || !l(h[M + 1], u * N + c * z + k))
                        return null;
                }
            a.push({ angle: Math.atan2(u, c) * 180 / Math.PI, origin: [m, k], scale: f });
        }
        return a;
    }
    function yn(e) {
        const i = e.authoring?.warps ?? [];
        if (!i.length || e.authoring?.swings?.length || e.authoring?.skins?.length || e.authoring?.bones?.length)
            return null;
        const s = i.map(o => ({ warp: o, forms: Zo(o) }));
        return s.every(o => o.forms !== null) ? s : null;
    }
    function Kt(e) {
        const i = e.authoring;
        if (!i?.skins?.length || i.warps?.length || i.swings?.length || i.glues?.length || i.masks?.length || i.parts?.length || i.appearanceForms?.length || i.appearances?.length || i.layers.length || i.bones.some(M => M.drawableIds.length > 0) || i.skins.some(M => M.mode !== "linear"))
            return null;
        if (e.rotations.some(M => M.transform.scale < 0))
            return Kt({ ...e, rotations: e.rotations.map(M => M.transform.scale < 0 ? { ...M, transform: { ...M.transform, scale: -M.transform.scale, flipX: !M.transform.flipX, flipY: !M.transform.flipY } } : M) });
        if (e.rotations.some(M => !M.transform || M.transform.scale <= 0 || ![M.transform.ox, M.transform.oy, M.transform.scale, M.transform.angleDegrees, M.degreesPerUnit].every(Number.isFinite)) || i.bones.some(M => { const A = e.parameters.find(E => E.id === M.parameterId); return Math.min(A.min * M.direction, A.max * M.direction) < M.minAngle || Math.max(A.min * M.direction, A.max * M.direction) > M.maxAngle; }))
            return null;
        const s = new Map, o = M => {
            const A = s.get(M);
            if (A !== void 0)
                return A;
            const E = i.bones.find(I => I.id === M), D = JSON.stringify([E.parentId === null ? null : o(E.parentId), E.parameterId, E.direction, E.head]);
            return s.set(M, D), D;
        };
        if (!i.skins.some(M => { const A = new Set(M.vertices.flatMap(E => E.filter(D => D.weight > 0).map(D => o(D.boneId)))); return A.size > 1 || A.size === 1 && M.vertices.some(E => !E.some(D => D.weight > 0)); }) || i.skins.reduce((M, A) => M + new Set(A.vertices.flatMap(E => E.filter(D => D.weight > 0).map(D => D.boneId))).size, 0) + e.meshes.length > 128)
            return null;
        const a = [], l = [...e.meshes], h = [...i.skins], c = [...i.layers], u = [], f = new Set([...e.meshes.map(M => M.id), ...i.bones.map(M => M.id), ...e.rotations.map(M => M.id), ...e.parameters.map(M => M.id)]);
        let d = 0;
        const m = () => {
            let M;
            do
                M = `__lbs_${d++}`;
            while (f.has(M));
            return f.add(M), M;
        };
        for (const M of i.skins) {
            const A = e.meshes.find(I => I.id === M.meshId), E = [...new Set(M.vertices.flatMap(I => I.filter(T => T.weight > 0).map(T => T.boneId)))];
            if (!E.length)
                continue;
            h.splice(h.findIndex(I => I.meshId === A.id), 1);
            const D = M.vertices.map(I => I.some(T => T.weight > 0) ? 0 : 1);
            for (const I of E) {
                const T = m();
                l.push({ ...A, id: T });
                for (const P of i.objectBlendShapes ?? [])
                    P.target.kind === "mesh" && P.target.id === A.id && a.push({ ...P, id: m(), target: { kind: "mesh", id: T } });
                c.push({ id: m(), name: "Native linear skin helper", parentId: null, kind: "raster", visible: !0, opacity: 0, bounds: [0, 0, 1, 1], meshId: T }), h.push({ meshId: T, mode: "linear", vertices: M.vertices.map(() => [{ boneId: I, weight: 1 }]) });
                const W = M.vertices.flatMap((P, p) => { const _ = P.filter(C => C.boneId === I).reduce((C, V) => C + V.weight, 0); return _ ? (D[p] = D[p] + _, [{ a: p, b: p, weightA: _ / D[p], weightB: 0 }]) : []; });
                W.length && u.push({ id: m(), meshA: A.id, meshB: T, intensity: 1, pairs: W });
            }
        }
        if (!e.rotations.length && !i.objectBlendShapes?.length)
            return { ...e, meshes: l, authoring: { ...i, layers: c, skins: h, glues: u } };
        const k = [], S = new Map, x = M => {
            const A = S.get(M);
            if (A)
                return A;
            const E = i.bones.find(T => T.id === M), D = i.bones.find(T => T.id === E.parentId), I = m();
            return k.push({ id: I, parentId: D ? x(D.id) : null, angleParameterId: E.parameterId, degreesPerUnit: E.direction, transform: { ox: E.head[0] - (D?.head[0] ?? 0), oy: E.head[1] - (D?.head[1] ?? 0), angleDegrees: 0, scale: 1, flipX: !1, flipY: !1 } }), S.set(M, I), I;
        }, N = (M, A) => { const E = e.rotations.find(T => T.id === M), D = i.bones.find(T => T.id === A), I = m(); return k.push({ ...E, id: I, parentId: E.parentId !== null ? N(E.parentId, A) : D ? x(D.id) : null, transform: { ...E.transform, ox: E.transform.ox - (E.parentId === null ? D?.head[0] ?? 0 : 0), oy: E.transform.oy - (E.parentId === null ? D?.head[1] ?? 0 : 0) } }), I; }, z = l.map(M => { const E = h.find(I => I.meshId === M.id)?.vertices.flat().find(I => I.weight > 0)?.boneId ?? null, D = i.bones.find(I => I.id === E); return M.parentId !== null ? { ...M, parentId: N(M.parentId, E) } : { ...M, parentId: D ? x(D.id) : null, forms: D ? M.forms.map(I => Float32Array.from(I, (T, W) => T - D.head[W % 2])) : M.forms }; });
        return k.length > 128 || u.length > 128 ? null : { ...e, meshes: z, rotations: k, authoring: { ...i, bones: [], skins: [], chains: [], layers: c, glues: u, objectBlendShapes: [...i.objectBlendShapes ?? [], ...a].map(M => {
                    if (M.target.kind !== "mesh")
                        return M;
                    const A = l.find(D => D.id === M.target.id), E = z.find(D => D.id === M.target.id);
                    return { ...M, binding: { ...M.binding, forms: M.binding.forms.map(D => D?.positions ? { ...D, positions: D.positions.map((I, T) => I + E.forms[0][T] - A.forms[0][T]) } : D) } };
                }) } };
    }
    const Un = 128, Yr = (e, i) => JSON.stringify([e, i]);
    function tn(e) {
        const i = e.authoring;
        if (!i?.skins?.length || i.warps?.length || i.swings?.length || i.glues?.length || i.masks?.length || i.parts?.length || i.layers.length || i.appearances?.length || i.appearanceForms?.length || i.bones.some(u => u.drawableIds.length) || i.skins.some(u => u.mode !== "joint-angle"))
            return null;
        const s = [...e.rotations], o = new Map, n = [...e.meshes], r = [...i.layers], a = [...i.glues ?? []], l = new Set([...e.rotations.map(u => u.id), ...e.meshes.map(u => u.id), ...i.bones.map(u => u.id)]);
        let h = 0;
        const c = () => {
            let u;
            do
                u = `__joint_${h++}`;
            while (l.has(u));
            return l.add(u), u;
        };
        for (const u of i.skins) {
            const f = e.meshes.find(m => m.id === u.meshId), d = new Map;
            for (const [m, k] of u.vertices.entries()) {
                if (!k.length)
                    continue;
                if (k.length > 2)
                    return null;
                const S = k[k.length - 1], x = i.bones.find(E => E.id === S.boneId);
                if (k.length === 2 && x.parentId !== k[0].boneId)
                    return null;
                const N = k.reduce((E, D) => E + D.weight, 0);
                if (!(N > 0))
                    return null;
                const z = k.length === 1 ? 1 : S.weight / N, M = Yr(x.id, z), A = d.get(M) ?? { childId: x.id, fraction: z, vertices: [] };
                if (A.vertices.push(m), d.set(M, A), d.size > 1 && n.length + d.size > Un)
                    return null;
            }
            for (const m of d.values()) {
                const k = i.bones.find(E => E.id === m.childId), S = [k];
                let x = i.bones.find(E => E.id === k.parentId);
                for (; x;)
                    S.unshift(x), x = i.bones.find(E => E.id === x.parentId);
                let N = null, z = [0, 0];
                for (const E of S) {
                    const D = E === k ? m.fraction : 1, I = Yr(E.id, D), T = o.get(I);
                    if (T !== void 0) {
                        N = T, z = E.head;
                        continue;
                    }
                    const W = c();
                    o.set(I, W), s.push({ id: W, parentId: N, angleParameterId: E.parameterId, degreesPerUnit: E.direction * D, transform: { angleDegrees: 0, scale: 1, flipX: !1, flipY: !1, ox: E.head[0] - z[0], oy: E.head[1] - z[1] } }), N = W, z = E.head;
                }
                let M = N;
                if (f.parentId !== null) {
                    const E = c();
                    s.push({ id: E, parentId: M, angleParameterId: null, degreesPerUnit: 0, transform: { angleDegrees: 0, scale: 1, flipX: !1, flipY: !1, ox: -k.head[0], oy: -k.head[1] } }), M = E;
                    const D = [];
                    let I = e.rotations.find(T => T.id === f.parentId);
                    for (; I;)
                        D.push(I), I = e.rotations.find(T => T.id === I.parentId);
                    for (const T of D.reverse()) {
                        const W = c();
                        s.push({ ...T, id: W, parentId: M }), M = W;
                    }
                }
                const A = { ...f, parentId: M, forms: f.parentId === null ? f.forms.map(E => Float32Array.from(E, (D, I) => D - k.head[I % 2])) : f.forms };
                if (m.vertices.length === u.vertices.length)
                    n[n.findIndex(E => E.id === f.id)] = A;
                else {
                    const E = c();
                    n.push({ ...A, id: E }), r.push({ id: c(), name: "Native joint-angle helper", parentId: null, kind: "raster", visible: !0, opacity: 0, bounds: [0, 0, 1, 1], meshId: E }), a.push({ id: c(), meshA: f.id, meshB: E, intensity: 1, pairs: m.vertices.map(D => ({ a: D, b: D, weightA: 1, weightB: 0 })) });
                }
            }
        }
        return n.length > Un || s.length > Un || a.length > Un ? null : { ...e, meshes: n, rotations: s, authoring: { ...i, layers: r, glues: a, bones: [], skins: [], chains: [] } };
    }
    function Ln(e) {
        const i = e.authoring;
        if (!i?.skins?.length)
            return null;
        const s = i.skins.filter(k => k.mode !== "joint-angle"), o = i.skins.filter(k => k.mode === "joint-angle");
        if (!s.length || !o.length)
            return null;
        const n = new Set(s.map(k => k.meshId));
        if (s.every(k => k.vertices.every(S => S.length === 1 && S[0].weight === 1)))
            return tn({ ...e, authoring: { ...i, skins: i.skins.map(k => n.has(k.meshId) ? { ...k, mode: "joint-angle" } : k) } });
        const a = Kt({ ...e, authoring: { ...i, skins: s.map(k => ({ ...k, mode: "linear" })) } }), l = tn({ ...e, authoring: { ...i, skins: o } });
        if (!a || !l)
            return null;
        const h = new Set(e.meshes.map(k => k.id)), c = new Set(s.map(k => k.meshId)), u = new Set(o.map(k => k.meshId)), f = e.meshes.map(k => c.has(k.id) ? a.meshes.find(S => S.id === k.id) : u.has(k.id) ? l.meshes.find(S => S.id === k.id) : k);
        f.push(...a.meshes.filter(k => !h.has(k.id)), ...l.meshes.filter(k => !h.has(k.id)));
        const d = new Set(e.rotations.map(k => k.id)), m = [...e.rotations, ...a.rotations.filter(k => !d.has(k.id)), ...l.rotations.filter(k => !d.has(k.id))];
        return f.length > 128 || m.length > 128 || new Set(f.map(k => k.id)).size !== f.length || new Set(m.map(k => k.id)).size !== m.length ? null : { ...e, meshes: f, rotations: m, authoring: { ...i, bones: [], skins: [], layers: [...a.authoring.layers, ...l.authoring.layers], glues: [...a.authoring.glues ?? [], ...l.authoring.glues ?? []] } };
    }
    function Kr(e) {
        const i = e.authoring;
        if (!i?.skins?.length || i.warps?.length || i.swings?.length || i.bones.some(l => l.drawableIds.length) || !(i.layers.length || i.parts?.length || i.masks?.length || i.appearances?.length || i.appearanceForms?.length || i.glues?.length))
            return null;
        const o = { ...e, authoring: { ...i, layers: [], parts: [], masks: [], appearances: [], appearanceForms: [], glues: [] } }, n = Ln(o) ?? Kt(o) ?? tn(o);
        if (!n)
            return null;
        const r = new Set(e.meshes.map(l => l.id)), a = { ...n, meshes: n.meshes.map(l => r.has(l.id) ? l : { ...l, indices: Uint16Array.of(0, 0, 0) }), authoring: { ...i, bones: n.authoring.bones, skins: n.authoring.skins, chains: [], layers: [...i.layers, ...n.authoring.layers], glues: [...n.authoring.glues ?? [], ...i.glues ?? []] } };
        try {
            return qe(a), a;
        }
        catch {
            return null;
        }
    }
    function Jr(e) {
        const i = e.authoring;
        if (!i?.skins?.length || !i.warps?.length || i.swings?.length || !yn({ ...e, authoring: { ...i, bones: [], skins: [] } }))
            return null;
        const s = { ...e, authoring: { ...i, warps: [] } }, o = Kr(s) ?? Ln(s) ?? Kt(s) ?? tn(s);
        if (!o || o.authoring?.bones.length || o.authoring?.skins?.length)
            return null;
        const n = new Map(e.meshes.map(r => [r.id, r.id]));
        for (const r of o.authoring.glues ?? []) {
            const a = n.get(r.meshA);
            if (!e.meshes.some(l => l.id === r.meshB)) {
                if (!a || n.has(r.meshB))
                    return null;
                n.set(r.meshB, a);
            }
        }
        return { ...o, authoring: { ...o.authoring, warps: i.warps.map(r => ({ ...r, meshIds: o.meshes.filter(a => r.meshIds.includes(n.get(a.id) ?? a.id)).map(a => a.id) })) } };
    }
    const Qr = (e, i) => i ? Qr(i, e % i) : e < 0n ? -e : e;
    function St(e, i = 1n) {
        if (!i)
            throw new RangeError("Zero denominator");
        const s = Qr(e, i) * (i < 0n ? -1n : 1n);
        return [e / s, i / s];
    }
    function Ze(e) {
        if (!Number.isFinite(e))
            throw new RangeError("Non-finite proof input");
        if (!e)
            return [0n, 1n];
        const i = new DataView(new ArrayBuffer(8));
        i.setFloat64(0, e);
        const s = i.getBigUint64(0), o = Number(s >> 52n & 2047n), n = (s & (1n << 52n) - 1n) + (o ? 1n << 52n : 0n), r = (o || 1) - 1075, a = s >> 63n ? -1n : 1n;
        return r >= 0 ? St(a * (n << BigInt(r))) : St(a * n, 1n << BigInt(-r));
    }
    const tt = (e, i) => St(e[0] * i[1] + i[0] * e[1], e[1] * i[1]), Ft = (e, i) => St(e[0] * i[0], e[1] * i[1]), wn = e => [-e[0], e[1]], Tn = (e, i) => Ft(e, St(i[1], i[0])), st = (e, i) => { const s = e[0] * i[1] - i[0] * e[1]; return s < 0n ? -1 : s > 0n ? 1 : 0; }, bi = e => e.join(","), bn = (e, i) => new Map(e[0] ? [[bi(Array(i).fill(0)), e]] : []);
    function jn(e, i) { const s = Array(i).fill(0); return s[e] = 1, new Map([[bi(s), [1n, 1n]]]); }
    function dt(e, i) {
        const s = new Map(e);
        for (const [o, n] of i) {
            const r = tt(s.get(o) ?? [0n, 1n], n);
            r[0] ? s.set(o, r) : s.delete(o);
        }
        return s;
    }
    const Bn = (e, i) => new Map([...e].flatMap(([s, o]) => i[0] ? [[s, Ft(o, i)]] : []));
    function Dt(e, i) {
        let s = new Map;
        for (const [o, n] of e) {
            const r = o.split(",").map(Number);
            for (const [a, l] of i) {
                const h = a.split(",").map(Number);
                s = dt(s, new Map([[bi(r.map((c, u) => c + h[u])), Ft(n, l)]]));
            }
        }
        return s;
    }
    function es(e, i) {
        let s = [0n, 1n];
        for (const [o, n] of e) {
            let r = n;
            o.split(",").forEach((a, l) => {
                for (let h = 0; h < Number(a); h++)
                    r = Ft(r, i[l]);
            }), s = tt(s, r);
        }
        return s;
    }
    const Ut = [1n, 1n], Nn = [0n, 1n], mt = (e, i) => dt(e, Bn(i, [-1n, 1n]));
    function zn(e) {
        let i = [[]];
        for (const s of e)
            i = s.keys.flatMap((o, n) => i.map(r => [...r, n]));
        return i;
    }
    function Yo(e, i, s) {
        let o = [{ index: 0, weight: Ut }], n = 1;
        for (const r of e.axes) {
            const a = i[s.findIndex(h => h.parameterId === r.parameterId)];
            let l = 0;
            for (; l + 1 < r.keys.length && st(a, Ze(r.keys[l + 1])) >= 0;)
                l++;
            if (l === r.keys.length - 1 || st(a, Ze(r.keys[0])) <= 0)
                st(a, Ze(r.keys[0])) <= 0 && (l = 0), o = o.map(h => ({ index: h.index + l * n, weight: h.weight }));
            else {
                const h = Tn(tt(a, wn(Ze(r.keys[l]))), tt(Ze(r.keys[l + 1]), wn(Ze(r.keys[l]))));
                o = o.flatMap(c => [{ index: c.index + l * n, weight: Ft(c.weight, tt(Ut, wn(h))) }, { index: c.index + (l + 1) * n, weight: Ft(c.weight, h) }]);
            }
            n *= r.keys.length;
        }
        return e.forms[0].map((r, a) => o.reduce((l, h) => tt(l, Ft(h.weight, Ze(e.forms[h.index][a]))), Nn));
    }
    function ts(e, i, s) {
        const o = s.length + 2, n = s.map(() => ({ parameterId: "", keys: [0, 1] })), r = e.forms[0].map(() => bn(Nn, o));
        for (const a of zn(n)) {
            const l = a.map((u, f) => Ze(s[f].keys[Math.min(i[f] + u, s[f].keys.length - 1)])), h = Yo(e, l, s);
            let c = bn(Ut, o);
            a.forEach((u, f) => { c = Dt(c, u ? jn(f + 2, o) : mt(bn(Ut, o), jn(f + 2, o))); }), h.forEach((u, f) => { r[f] = dt(r[f], Bn(c, u)); });
        }
        return r;
    }
    function ns(e, i, s, o, n, r, a) { const l = (h, c, u) => e[2 * ((s + c) * (i + 1) + o + h) + u]; return [0, 1].map(h => { const c = l(0, 0, h), u = l(1, 0, h), f = l(0, 1, h), d = l(1, 1, h); return a === 0 ? dt(c, dt(Dt(mt(u, c), n), Dt(mt(f, c), r))) : a === 1 ? dt(dt(u, f), dt(Bn(d, [-1n, 1n]), dt(Dt(mt(d, f), n), Dt(mt(d, u), r)))) : dt(c, dt(Dt(mt(u, c), n), dt(Dt(mt(f, c), r), Dt(dt(mt(d, u), mt(c, f)), Dt(n, r))))); }); }
    function Ko(e, i) { return e.every((s, o) => mt(s, i[o]).size === 0); }
    function Jo(e, i) { return e.every(s => [...s.keys()].every(o => { const n = o.split(",").map(Number); return n.every(r => r <= 1) && (i || n[0] + n[1] <= 1); })); }
    function Qo(e) {
        const i = Number(e[0]) / Number(e[1]);
        if (!Number.isFinite(i) || st(Ze(i), e))
            throw new Error("Synthetic control point not exactly representable as a JS number");
        return i;
    }
    function ea(e, i, s) {
        const o = n => ({ ok: !1, reason: n });
        try {
            if (e.parentId !== i.id)
                return o("Not a direct parent edge");
            for (const d of [e, i]) {
                if (!Number.isInteger(d.cols) || !Number.isInteger(d.rows) || d.cols < 1 || d.rows < 1 || d.cols * d.rows > 256 || d.bounds.some(k => !Number.isFinite(k)) || d.bounds[2] <= 0 || d.bounds[3] <= 0)
                    return o("Invalid or oversized spatial grid");
                if (new Set(d.axes.map(k => k.parameterId)).size !== d.axes.length || d.axes.some(k => !k.keys.length || k.keys.some((S, x) => !Number.isFinite(S) || x > 0 && S <= k.keys[x - 1])))
                    return o("Invalid parameter axes");
                const m = d.axes.reduce((k, S) => k * S.keys.length, 1);
                if (d.forms.length !== m || d.forms.some(k => k.length !== (d.cols + 1) * (d.rows + 1) * 2 || k.some(S => !Number.isFinite(S))))
                    return o("Invalid forms");
            }
            const [n, r, a, l] = e.bounds;
            if (s.some(d => !Number.isFinite(d)) || s[2] < 0 || s[3] < 0 || s[0] < n || s[1] < r || st(tt(Ze(s[0]), Ze(s[2])), tt(Ze(n), Ze(a))) > 0 || st(tt(Ze(s[1]), Ze(s[3])), tt(Ze(r), Ze(l))) > 0)
                return o("Child input may extrapolate");
            const h = [];
            for (const d of [...e.axes, ...i.axes]) {
                const m = h.findIndex(k => k.parameterId === d.parameterId);
                m < 0 ? h.push(d) : h[m] = { parameterId: d.parameterId, keys: [...new Set([...h[m].keys, ...d.keys])].sort((k, S) => k - S) };
            }
            if (h.length > 4 || h.reduce((d, m) => d * m.keys.length, 1) > 4096)
                return o("Composition parameter budget");
            const c = h.length + 2, u = zn(h.map(d => ({ ...d, keys: d.keys.length > 1 ? d.keys.slice(0, -1) : d.keys }))), f = Array(h.reduce((d, m) => d * m.keys.length, 1));
            for (const d of u) {
                const m = ts(e, d, h), k = ts(i, d, h), S = [];
                for (let x = 0; x < e.rows; x++)
                    for (let N = 0; N < e.cols; N++)
                        for (const z of e.bilinear ? [null] : [0, 1]) {
                            const M = ns(m, e.cols, x, N, jn(0, c), jn(1, c), z), A = z === null ? [[0, 0], [1, 0], [0, 1], [1, 1]] : z === 0 ? [[0, 0], [1, 0], [0, 1]] : [[1, 0], [0, 1], [1, 1]], E = [];
                            for (const _ of zn(h.map(() => ({ parameterId: "", keys: [0, 1] }))))
                                for (const C of A)
                                    E.push(M.map(V => es(V, [...C, ..._].map(Ze))));
                            const [D, I, T, W] = i.bounds;
                            for (const _ of E)
                                if (st(_[0], Ze(D)) < 0 || st(_[1], Ze(I)) < 0 || st(_[0], tt(Ze(D), Ze(T))) > 0 || st(_[1], tt(Ze(I), Ze(W))) > 0)
                                    return o("Child output may extrapolate parent");
                            let P;
                            const p = [];
                            for (let _ = 0; _ < i.rows; _++)
                                for (let C = 0; C < i.cols; C++) {
                                    const V = (oe, re, ne, me, ae) => mt(Bn(mt(oe, bn(Ze(re), c)), Tn(St(BigInt(me)), Ze(ne))), bn(St(BigInt(ae)), c)), Z = V(M[0], D, T, i.cols, C), Y = V(M[1], I, W, i.rows, _);
                                    for (const oe of i.bilinear ? [null] : [0, 1]) {
                                        const re = E.every(ne => { const me = tt(Ft(tt(ne[0], wn(Ze(D))), Tn(St(BigInt(i.cols)), Ze(T))), St(BigInt(-C))), ae = tt(Ft(tt(ne[1], wn(Ze(I))), Tn(St(BigInt(i.rows)), Ze(W))), St(BigInt(-_))); return st(me, Nn) >= 0 && st(me, Ut) <= 0 && st(ae, Nn) >= 0 && st(ae, Ut) <= 0 && (oe === null || (oe === 0 ? st(tt(me, ae), Ut) <= 0 : st(tt(me, ae), Ut) >= 0)); });
                                        p.push({ value: ns(k, i.cols, _, C, Z, Y, oe), contains: re });
                                    }
                                }
                            if (P = p.find(_ => _.contains)?.value, !P && p.every(_ => Ko(_.value, p[0].value)) && (P = p[0].value), !P)
                                return o("Unproved parent cell/triangle crossing");
                            if (!Jo(P, e.bilinear))
                                return o("Composition exceeds spatial or parameter degree");
                            S.push(P);
                        }
                for (const x of zn(h.map(() => ({ parameterId: "", keys: [0, 1] })))) {
                    const N = x.map((I, T) => Math.min(d[T] + I, h[T].keys.length - 1));
                    let z = 0, M = 1;
                    N.forEach((I, T) => { z += I * M, M *= h[T].keys.length; });
                    const A = Array((e.cols + 1) * (e.rows + 1) * 2);
                    let E = 0;
                    for (let I = 0; I < e.rows; I++)
                        for (let T = 0; T < e.cols; T++)
                            for (const W of e.bilinear ? [null] : [0, 1]) {
                                const P = S[E++], p = W === null ? [[0, 0], [1, 0], [0, 1], [1, 1]] : W === 0 ? [[0, 0], [1, 0], [0, 1]] : [[1, 0], [0, 1], [1, 1]];
                                for (const _ of p)
                                    for (let C = 0; C < 2; C++) {
                                        const V = 2 * ((I + _[1]) * (e.cols + 1) + T + _[0]) + C, Z = Qo(es(P[C], [..._, ...x].map(Ze)));
                                        if (A[V] !== void 0 && A[V] !== Z)
                                            return o("Inconsistent spatial seam");
                                        A[V] = Z;
                                    }
                            }
                    if (A.some(I => I === void 0))
                        return o("Missing control point");
                    const D = A;
                    if (f[z] && f[z].some((I, T) => I !== D[T]))
                        return o("Inconsistent parameter seam");
                    f[z] = D;
                }
            }
            return { ok: !0, warp: { ...e, parentId: i.parentId, axes: h, forms: f }, parameterRegions: u.length, proof: "exact-rational-piecewise-polynomial" };
        }
        catch (n) {
            return o(n instanceof Error ? n.message : "Proof failed");
        }
    }
    function ta(e, i, s) {
        if (s <= 0)
            return [];
        var o = e.keys;
        if (o.length < 2)
            return [];
        for (var n = 0; (n + 1 | 0) < o.length && o[n + 1 | 0] <= i;)
            n = n + 1 | 0;
        var r = (n + 1 | 0) < o.length ? o[n + 1 | 0] - o[n] : 0, a = i <= o[0] || (n + 1 | 0) >= o.length ? 0 : r > 0 ? (i - o[n]) / r : 0, l = [], h = (1 - a) * s;
        n !== e.neutralIndex && h > 0 && l.push({ index: n, weight: h });
        var c = a * s;
        return a > 0 && (n + 1 | 0) !== e.neutralIndex && c > 0 && l.push({ index: n + 1 | 0, weight: c }), l;
    }
    function na(e, i) {
        var s = 1;
        e: for (const m of e) {
            var o = m.points;
            if (o.length === 0)
                continue e;
            var n = i(m.parameterId), r;
            if (n <= o[0].value)
                r = o[0].weight;
            else if (n >= o[o.length - 1].value)
                r = o[o.length - 1].weight;
            else {
                for (var a = 0; (a + 1 | 0) < o.length && o[a + 1 | 0].value <= n;)
                    a = a + 1 | 0;
                var l = o[a], h = o[a + 1 | 0], c = h.value - l.value, u;
                if (c > 0) {
                    var f = (n - l.value) / c;
                    u = l.weight + f * (h.weight - l.weight);
                }
                else
                    u = l.weight;
                r = u;
            }
            var d = r;
            d < s && (s = d);
        }
        return s;
    }
    const Jt = .001, ia = .0015;
    function ra(e, i) {
        const s = i, o = e.length;
        if (o === 0)
            return { index: 0, fraction: 0 };
        const n = e[0];
        if (o === 1)
            return s > n - Jt && s < n + Jt ? { index: 0, fraction: 0 } : null;
        if (s < n - Jt || s >= e[o - 1] + Jt)
            return null;
        if (s < n + Jt)
            return { index: 0, fraction: 0 };
        let r = 1;
        for (; r < o && e[r] + Jt <= s;)
            r++;
        if (s <= e[r] - Jt) {
            const a = e[r] - e[r - 1];
            return { index: r - 1, fraction: a >= ia ? (s - e[r - 1]) / a : 0 };
        }
        return { index: r, fraction: 0 };
    }
    const is = Math.fround;
    function _t(e, i) {
        let s = [{ linearIndex: 0, weight: 1 }], o = 1;
        for (const n of e.axes) {
            const r = i[n.parameterId];
            if (r === void 0)
                throw new RangeError(`Missing parameter: ${n.parameterId}`);
            const a = ra(n.keys, r);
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
    function xt(e, i, s) {
        if (i.length !== e.cellCount || !i.length)
            throw new RangeError("Incomplete dense forms");
        const o = i[0].length;
        if (o % 2 || i.some(a => a.length !== o || a.some(l => !Number.isFinite(l))))
            throw new RangeError("Invalid position form");
        const n = _t(e, s);
        if (!n)
            return null;
        const r = new Float32Array(o);
        for (const a of n) {
            const l = i[a.linearIndex];
            if (!l)
                throw new RangeError("Missing selected cell");
            for (let h = 0; h < o; h++)
                r[h] = is(r[h] + is(l[h] * a.weight));
        }
        if (r.some(a => !Number.isFinite(a)))
            throw new RangeError("Position sampling overflow");
        return r;
    }
    function rs(e, i, s) { return ta(e, i, na(e.limits ?? [], o => s[o])); }
    const vi = (e, i) => e[i] ?? (i === "angleDegrees" ? 0 : 1), Ii = (e, i, s) => e[i] ?? Array(s).fill(i === "multiplyColor" ? 1 : 0);
    function sa(e, i, s, o) {
        if (!e.blendShapes?.length)
            return i;
        const n = Qe(e.grid.axes), r = e.grid.cells, a = Array(n.cellCount);
        for (const u of r) {
            let f = 0, d = 1;
            for (let m = 0; m < u.coordinate.length; m++)
                f += u.coordinate[m] * d, d *= n.axes[m].keys.length;
            a[f] = u.form;
        }
        const l = u => xt(n, a.map(f => Float32Array.of(vi(f, u), 0)), o)[0], h = (u, f) => xt(n, a.map(d => Float32Array.from(Ii(d, u, f))), o), c = { ...i };
        for (const u of e.blendShapes)
            for (const f of rs(u, s[u.parameterId], s)) {
                const d = u.forms[f.index];
                if (d) {
                    for (const m of ["opacity", "angleDegrees", "scale"]) {
                        if (e.type === "warp" && m !== "opacity")
                            continue;
                        const k = (vi(d, m) - l(m)) * f.weight;
                        c[m] = (c[m] ?? vi(i, m)) + k;
                    }
                    for (const [m, k] of [["origin", 2], ["controlPoints", e.type === "warp" ? 2 * (e.rows + 1) * (e.columns + 1) : 0], ["multiplyColor", 4], ["screenColor", 4]]) {
                        if (e.type === "warp" && m === "origin" || e.type === "rotation" && m === "controlPoints")
                            continue;
                        const S = h(m, k), x = Ii(d, m, k), N = Ii(c, m, k);
                        c[m] = Array.from({ length: k }, (z, M) => m.endsWith("Color") && M === 3 ? N[M] : N[M] + (x[M] - S[M]) * f.weight);
                    }
                }
            }
        c.opacity = Math.max(0, Math.min(1, c.opacity ?? 1));
        for (const u of ["multiplyColor", "screenColor"])
            c[u] && (c[u] = c[u].map(f => Math.max(0, Math.min(1, f))));
        return c;
    }
    const ss = e => Math.min(1, Math.max(0, e));
    function oa(e, i) {
        return Object.fromEntries(e.parameters.map(s => {
            const o = i[s.id] ?? s.defaultValue;
            if (!Number.isFinite(o))
                throw new RangeError("Invalid object blend input");
            return [s.id, Math.fround(Math.max(s.min, Math.min(s.max, o)))];
        }));
    }
    function os(e, i, s) {
        const o = e.authoring?.parts ?? [], n = o.find(a => a.id === i);
        if (!n)
            throw new RangeError("Missing Part");
        if (n.drawOrder !== void 0)
            return n.drawOrder;
        const r = e.meshes.filter(a => {
            let l = e.authoring?.appearances?.find(h => h.meshId === a.id)?.partId ?? null;
            for (; l !== null;) {
                if (l === i)
                    return !0;
                l = o.find(h => h.id === l)?.parentId ?? null;
            }
            return !1;
        }).map(a => nn(e, { kind: "mesh", id: a.id }, s).drawOrder);
        return r.length ? Math.min(...r) : 0;
    }
    function nn(e, i, s, o = !0) {
        const n = e.authoring;
        if (i.kind === "glue")
            return { intensity: (o ? it(e, i)?.intensity : void 0) ?? n.glues.find(c => c.id === i.id).intensity };
        const r = i.kind === "part" ? n.parts.find(c => c.id === i.id) : void 0, a = n?.appearances?.find(c => c.meshId === i.id), l = { opacity: r?.opacity ?? a?.opacity ?? 1, multiply: a?.multiply ?? [1, 1, 1], screen: a?.screen ?? [0, 0, 0] };
        if (r && (l.drawOrder = os(e, r.id, s)), !r) {
            const c = e.meshes.find(f => f.id === i.id), u = xt(c.grid, c.forms, s);
            if (!u)
                throw new RangeError("Missing object blend mesh reference");
            l.positions = Array.from(u), l.drawOrder = a?.drawOrder ?? 0;
        }
        const h = r ? n?.partForms?.find(c => c.partId === i.id) : n?.appearanceForms?.find(c => c.meshId === i.id);
        if (h) {
            const c = _t(Qe(h.axes), s);
            if (!c)
                throw new RangeError("Missing object blend channel reference");
            let u = 0, f = 0;
            const d = [0, 0, 0], m = [0, 0, 0];
            for (const k of c) {
                const S = h.forms[k.linearIndex];
                u += k.weight * S.opacity, "drawOrder" in S && (f += k.weight * S.drawOrder);
                for (let x = 0; x < 3; x++)
                    d[x] += k.weight * (S.multiply?.[x] ?? 1), m[x] += k.weight * (S.screen?.[x] ?? 0);
            }
            l.opacity = r ? u : l.opacity * u, l.multiply = d, l.screen = m, r || (l.drawOrder = f);
        }
        return o ? { ...l, ...it(e, i) } : l;
    }
    function Vn(e, i) { return nn(e, i, Object.fromEntries(e.parameters.map(s => [s.id, s.defaultValue])), !1); }
    function aa(e, i, s, o) {
        for (const n of ["opacity", "drawOrder", "intensity"])
            i[n] !== void 0 && (e[n] = (e[n] ?? 0) + o * (i[n] - s[n]));
        for (const n of ["positions", "multiply", "screen"])
            i[n] !== void 0 && (e[n] = i[n].map((r, a) => (e[n]?.[a] ?? 0) + o * (r - s[n][a])));
    }
    function Qt(e, i, s) {
        const o = e.authoring?.objectBlendShapes?.filter(l => l.target.kind === i.kind && l.target.id === i.id), n = {};
        if (!o?.length)
            return n;
        const r = oa(e, s), a = Vn(e, i);
        for (const l of o) {
            const h = { ...l.binding, id: l.id, forms: l.binding.forms.map(() => null) };
            for (const c of rs(h, r[h.parameterId], r)) {
                const u = l.binding.forms[c.index];
                u && aa(n, u, a, c.weight);
            }
        }
        return n;
    }
    function Gn(e, i) {
        const s = { ...e };
        for (const o of ["opacity", "intensity", "drawOrder"])
            i[o] !== void 0 && e[o] !== void 0 && (s[o] = o === "drawOrder" ? e[o] + i[o] : ss(e[o] + i[o]));
        for (const o of ["positions", "multiply", "screen"])
            i[o] && e[o] && (s[o] = e[o].map((n, r) => o === "positions" ? n + i[o][r] : ss(n + i[o][r])));
        return s;
    }
    function la(e, i, s) { return Gn(nn(e, { kind: "glue", id: i }, s), Qt(e, { kind: "glue", id: i }, s)).intensity; }
    function ca(e, i) {
        const s = e.meshes.find(l => l.id === i);
        if (!s || !s.forms.length)
            throw new RangeError("Missing composition mesh forms");
        const o = s.forms[0], n = Vn(e, { kind: "mesh", id: i }).positions, r = o.map((l, h) => Math.min(...s.forms.map(c => c[h]))), a = o.map((l, h) => Math.max(...s.forms.map(c => c[h])));
        for (const l of e.authoring?.objectBlendShapes ?? []) {
            if (l.target.kind !== "mesh" || l.target.id !== i)
                continue;
            const h = l.binding.forms;
            for (let c = 0; c < o.length; c++) {
                const u = h.map(f => (f?.positions?.[c] ?? n[c]) - n[c]);
                r[c] += Math.min(0, ...u), a[c] += Math.max(0, ...u);
            }
        }
        if (![...r, ...a].every(Number.isFinite))
            throw new RangeError("Nonfinite composition morph domain");
        return [...r, ...a];
    }
    function as(e) {
        const i = l => ({ document: null, reason: l }), s = e.authoring?.warps ?? [];
        if (s.length < 2 || !s.some(l => l.parentId !== null))
            return i("composition requires at least two warp nodes");
        if (e.rotations.length || (e.authoring?.bones.length ?? 0) || e.authoring?.skins?.length || e.authoring?.swings?.length)
            return i("composition excludes rotation, bones, skin and swings");
        const o = [], n = new Set([...s.map(l => l.id), ...e.meshes.map(l => l.id), ...e.rotations.map(l => l.id)]);
        let r = 0, a = !1;
        for (const l of e.meshes) {
            const h = s.filter(x => x.meshIds.includes(l.id));
            if (!h.length)
                continue;
            const c = h.find(x => !h.some(N => N.parentId === x.id));
            if (!c)
                return i(`composition has no active leaf for ${l.id}`);
            const u = [c], f = new Set([c.id]);
            let d = c;
            for (; d.parentId !== null;) {
                const x = s.find(N => N.id === d.parentId);
                if (!x || f.has(x.id))
                    return i("composition has missing or cyclic parent");
                f.add(x.id), u.push(x), d = x;
            }
            if (h.some(x => !f.has(x.id)))
                return i("ambiguous active mesh warp paths");
            const m = da(e, l.id, c.bounds);
            if (!m)
                return i(`composition: mesh forms escape child input bounds: ${l.id}`);
            let k = c;
            for (const x of u.slice(1)) {
                const N = ea(k, x, m);
                if (!N.ok)
                    return i(`composition: ${N.reason}`);
                k = N.warp, a = !0;
            }
            let S;
            do
                S = `__composed_${r++}`;
            while (n.has(S));
            n.add(S), e.meshes.length === 1 && (S = c.id), o.push({ ...k, id: S, parentId: null, meshIds: [l.id] });
        }
        return a ? o.length > 128 ? i("composed warp node budget exceeded") : { document: { ...e, authoring: { ...e.authoring, warps: o } } } : i("no active nested warp path to compose");
    }
    function da(e, i, s) {
        let o = 1 / 0, n = 1 / 0, r = -1 / 0, a = -1 / 0;
        for (const h of [ca(e, i)])
            for (let c = 0; c < h.length; c += 2)
                o = Math.min(o, h[c]), n = Math.min(n, h[c + 1]), r = Math.max(r, h[c]), a = Math.max(a, h[c + 1]);
        if (!Number.isFinite(o) || o < s[0] || n < s[1] || r > s[0] + s[2] || a > s[1] + s[3])
            return null;
        const l = h => Math.min(1e-6, h / 4);
        if (r === o) {
            const h = l(s[2]);
            o = Math.max(s[0], o - h), r = Math.min(s[0] + s[2], r + h);
        }
        if (a === n) {
            const h = l(s[3]);
            n = Math.max(s[1], n - h), a = Math.min(s[1] + s[3], a + h);
        }
        return [o, n, r - o, a - n];
    }
    async function fa(e, i) {
        const s = Jr(e);
        s && (e = s);
        const o = yn(e);
        if (!o && (e.rotations.length || e.authoring?.bones.length || e.authoring?.skins?.length))
            throw new RangeError("Legacy warp morph lowering excludes rotation/bone/skin chains");
        if (!o && e.authoring?.warps?.some(u => u.parentId !== null)) {
            const u = as(e);
            if (!u.document)
                throw new RangeError(u.reason);
            e = u.document;
        }
        const n = { ...e, authoring: { ...e.authoring, objectBlendShapes: void 0 } }, r = await i(n), a = await ut(ht(r).zip), l = await Zr(a), h = l.authoring.nativeCascade.bindings, c = e.authoring.objectBlendShapes.map(u => {
            if (u.target.kind !== "mesh")
                return u;
            const f = h.find(m => m.meshId === u.target.id)?.parentId, d = e.authoring?.warps?.find(m => m.id === f);
            if (!o && !d && e.authoring?.warps?.some(m => m.meshIds.includes(u.target.id)))
                throw new RangeError("Legacy warp morph requires preserved native warp local coordinates");
            return { ...u, binding: { ...u.binding, forms: u.binding.forms.map(m => m === null ? null : { ...m, ...m.positions ? { positions: m.positions.map((k, S) => d && !o ? (k - d.bounds[S % 2]) / d.bounds[2 + S % 2] : k * (S % 2 ? -1 : 1)) } : {} }) } };
        });
        return { ...l, authoring: { ...l.authoring, objectBlendShapes: c } };
    }
    function ls(e) {
        if (qe(e), e.authoring?.skins?.length) {
            const s = Kt(e);
            if (s)
                return ls(s);
        }
        if ((e.authoring?.bones.length ?? 0) || (e.authoring?.skins?.length ?? 0) || (e.authoring?.warps?.length ?? 0) || (e.authoring?.swings?.length ?? 0))
            throw new RangeError("Legacy deformed object morphs require native local graph; export root morphs or convert rig first");
        const i = s => Array.from(s, (o, n) => n % 2 ? -o : o);
        return { ...e, rotations: [], meshes: e.meshes.map(s => ({ ...s, parentId: null, forms: s.forms.map(o => Float32Array.from(i(o))) })), authoring: { ...e.authoring, objectChannelOverrides: e.authoring?.objectChannelOverrides?.map(s => ({ ...s, channels: { ...s.channels, ...s.channels.positions ? { positions: i(s.channels.positions) } : {} } })), nativeCascade: { coordinateSpace: "cubism-y-down", deformers: e.rotations.map(s => {
                        const o = e.parameters.find(c => c.id === s.angleParameterId), n = o ? [...new Set([o.min, o.max])] : [], r = Math.fround;
                        let a = s.parentId, l = !1, h = !1;
                        for (; a !== null;) {
                            const c = e.rotations.find(u => u.id === a);
                            l = l !== c.transform.flipX, h = h !== c.transform.flipY, a = c.parentId;
                        }
                        return { id: s.id, parentId: s.parentId, type: "rotation", grid: { axes: o ? [{ parameterId: o.id, keys: n }] : [], cells: (o ? n : [0]).map((c, u) => ({ coordinate: o ? [u] : [], form: { origin: [s.transform.ox, -s.transform.oy], angleDegrees: (l !== h ? 1 : -1) * r(s.transform.angleDegrees + r(r(c) * s.degreesPerUnit)), scale: s.transform.scale, reflectX: s.transform.flipX !== (l !== h), reflectY: s.transform.flipY } })) } };
                    }), bindings: e.meshes.map(s => ({ meshId: s.id, parentId: s.parentId })) }, objectBlendShapes: (e.authoring.objectBlendShapes ?? []).map(s => s.target.kind !== "mesh" ? s : { ...s, binding: { ...s.binding, forms: s.binding.forms.map(o => o?.positions ? { ...o, positions: i(o.positions) } : o) } }) } };
    }
    const en = [1, 0, 0, 1, 0, 0];
    function Hn(e, i) { const [s, o, n, r, a, l] = e, [h, c, u, f, d, m] = i; return [s * h + n * c, o * h + r * c, s * u + n * f, o * u + r * f, s * d + n * m + a, o * d + r * m + l]; }
    function cs(e, i, s) { return [e[0] * i + e[2] * s + e[4], e[1] * i + e[3] * s + e[5]]; }
    function ds(e, i, s) {
        const o = e.authoring?.bones ?? [], n = new Map;
        function r(a) {
            if (s?.has(a))
                return n.set(a, en), en;
            const l = n.get(a);
            if (l)
                return l;
            const h = o.find(N => N.id === a), c = e.parameters.find(N => N.id === h.parameterId), u = Math.max(c.min, Math.min(c.max, i[h.parameterId] ?? c.defaultValue)) * h.direction * Math.PI / 180, f = Math.cos(u), d = Math.sin(u), [m, k] = h.head, S = [f, d, -d, f, m - f * m + d * k, k - d * m - f * k], x = Hn(h.parentId === null ? en : r(h.parentId), S);
            return n.set(a, x), x;
        }
        for (const a of o)
            r(a.id);
        return n;
    }
    function fs(e, i, s, o, n = {}) {
        if (e.authoring?.skeletonEnabled === !1)
            return en;
        const r = e.authoring?.skins?.find(l => l.meshId === i);
        if (r) {
            const l = r.vertices[s];
            if (!l.length)
                return en;
            if (r.mode === "joint-angle" && l.length === 2) {
                const c = o.get(l[0].boneId), u = e.authoring.bones.find(N => N.id === l[1].boneId), f = e.parameters.find(N => N.id === u.parameterId), d = Math.max(f.min, Math.min(f.max, n[f.id] ?? f.defaultValue)) * u.direction * l[1].weight * Math.PI / 180, m = Math.cos(d), k = Math.sin(d), [S, x] = u.head;
                return Hn(c, [m, k, -k, m, S - m * S + k * x, x - k * S - m * x]);
            }
            const h = [0, 0, 0, 0, 0, 0];
            for (const c of l) {
                const u = o.get(c.boneId);
                for (const f of [0, 1, 2, 3, 4, 5])
                    h[f] += c.weight * u[f];
            }
            return h;
        }
        const a = e.authoring?.bones.find(l => l.drawableIds.includes(i));
        return a ? o.get(a.id) : en;
    }
    function ua(e, i) { const s = `DeformSkel_${e.id.replace(/[^\p{L}\p{N}_]/gu, "")}`, o = (e.role ?? "").toUpperCase(), n = ["UPPER_BODY", "LOWER_BODY"].includes(o) ? i.has("DeformSkelTorso") ? "DeformSkelTorso" : void 0 : i.has(s) ? s : ["THIGH", "SHIN", "FOOT", "LEG", "CALF"].includes(o) && i.has("DeformLegs") ? "DeformLegs" : void 0; return e.deformerId ?? n; }
    function ha(e, i, s, o = {}) {
        const n = e.parameters.filter(a => i.has(a.id));
        let r = 4;
        for (;;) {
            const a = n.map(l => {
                const h = Math.min(128, Math.max(1, Math.ceil((l.max - l.min) / r))), c = new Set([l.min, l.max, l.defaultValue, Math.min(l.max, Math.max(l.min, 0))].map(Math.fround));
                o[l.id] !== void 0 && c.add(Math.fround(o[l.id]));
                for (let u = 1; u < h; u++)
                    c.add(Math.fround(l.min + (l.max - l.min) * u / h));
                return { parameterId: l.id, keys: [...c].sort((u, f) => u - f) };
            });
            if (a.reduce((l, h) => l * h.keys.length, 1) <= s || n.every(l => l.max - l.min <= r))
                return a;
            r *= 1.25;
        }
    }
    function pa(e, i, s) {
        const o = e.authoring;
        if (!o?.bones.length || o.skeletonEnabled === !1)
            return;
        const n = o.nativeCascade?.bindings.find(I => I.meshId === i);
        if (!n)
            return;
        const r = o.skins?.find(I => I.meshId === i), a = new Set(r ? r.vertices.flatMap(I => I.filter(T => T.weight > 0).map(T => T.boneId)) : o.bones.filter(I => I.drawableIds.includes(i)).map(I => I.id));
        if (!a.size)
            return;
        const l = new Map(o.nativeCascade.deformers.map(I => [I.id, I])), h = new Set;
        for (let I = n.parentId; I; I = l.get(I).parentId)
            h.add(I);
        const c = new Set(o.bones.filter(I => h.has(ua(I, l) ?? "")).map(I => I.id));
        if ([...a].every(I => c.has(I)))
            return;
        const u = new Set;
        for (const I of a) {
            const T = o.bones.find(W => W.id === I);
            c.has(I) || (u.add(T.parameterId), T.parentId && a.add(T.parentId));
        }
        const f = e.meshes.find(I => I.id === i), d = Object.fromEntries(e.parameters.map(I => [I.id, I.defaultValue])), m = { ...d };
        for (const I of u)
            m[I] = 0;
        const k = xt(f.grid, f.forms, { ...d, ...n.skinPose }) ?? f.forms[0], S = I => n.parentId ? s(n.parentId, I) : void 0, x = S(m), N = Math.min(4096, Math.floor(65536 / f.grid.cellCount), Math.floor(6e6 / ((200 + 24 * k.length) * f.grid.cellCount))), z = ha(e, u, N, n.skinPose), M = new Map;
        function A(I) {
            const T = ds(e, I, c), W = S(I), P = new Float32Array(k.length);
            for (let p = 0; p < k.length; p += 2) {
                if (r && !r.vertices[p / 2].length)
                    continue;
                const _ = k[p], C = k[p + 1], [V, Z] = x?.apply(_, C) ?? [_, C], [Y, oe] = cs(fs(e, i, p / 2, T, I), V, -Z);
                let re = W?.inverse?.(Y, -oe, [_, C], !0);
                if (W && re && !re.converged && (re = W.inverse?.(Y, -oe, [.5, .5], !0)), W && (!re || !(re.residual <= 1e-4 * Math.max(1, Math.abs(Y), Math.abs(oe)))))
                    throw new RangeError("Cannot invert skinned mesh parent for " + i);
                P[p] = (re?.local[0] ?? Y) - _, P[p + 1] = (re?.local[1] ?? -oe) - C;
            }
            return P;
        }
        const E = z.reduce((I, T) => I * T.keys.length, 1) <= 4096 ? Qe(z) : null;
        function D(I) {
            if (!E)
                return A({ ...d, ...Object.fromEntries(z.map(W => [W.parameterId, I[W.parameterId] ?? d[W.parameterId]])) });
            const T = new Float32Array(k.length);
            for (const W of _t(E, { ...d, ...I })) {
                let P = M.get(W.linearIndex);
                if (!P) {
                    const p = { ...d };
                    let _ = W.linearIndex;
                    for (const C of z)
                        p[C.parameterId] = C.keys[_ % C.keys.length], _ = Math.floor(_ / C.keys.length);
                    P = A(p), M.set(W.linearIndex, P);
                }
                for (let p = 0; p < T.length; p++)
                    T[p] = T[p] + W.weight * P[p];
            }
            return T;
        }
        return { axes: z, sample: D };
    }
    const us = new WeakMap;
    function rn(e) {
        const i = us.get(e);
        if (i)
            return i;
        const s = new Map;
        for (const o of e.cells) {
            let n = 0, r = 1;
            if (e.axes.forEach((a, l) => { n = n + Math.imul(o.coordinate[l] ?? 0, r) | 0, r = Math.imul(r, a.keys.length); }), s.has(n))
                throw new RangeError(`keyform grid has two cells at linear index ${n}`);
            s.set(n, o);
        }
        return us.set(e, s), s;
    }
    function ma(e, i) { return ki({ axes: e }, i)?.[0]?.linearIndex ?? null; }
    function ki(e, i) {
        const s = Object.create(null);
        for (const o of e.axes)
            s[o.parameterId] = i(o.parameterId);
        return _t({ axes: e.axes }, s);
    }
    function ga(e, i, s, o, n = null) { return ya(e, i, o, n) ?? s; }
    function ya(e, i, s, o = null) {
        if (o?.kind === "Scalar")
            return o.value;
        const n = e.get(i);
        if (!n)
            return null;
        const r = ki(n, s);
        if (!r)
            return null;
        const a = rn(n);
        let l = 0, h = !1;
        for (const c of r) {
            const u = a.get(c.linearIndex)?.form;
            u?.kind === "Scalar" && (h = !0, l += u.value * c.weight);
        }
        return h ? l : null;
    }
    function wa(e, i, s, o, n = null) {
        if (n?.kind === "Color")
            return n.color;
        const r = e.get(i);
        if (!r)
            return s;
        const a = ki(r, o);
        if (!a)
            return s;
        const l = rn(r);
        let h = 0, c = 0, u = 0, f = !1;
        for (const d of a) {
            const m = l.get(d.linearIndex)?.form;
            if (m?.kind !== "Color")
                continue;
            f = !0;
            const k = m.color;
            h += k.red * d.weight, c += k.green * d.weight, u += k.blue * d.weight;
        }
        return f ? { red: h, green: c, blue: u } : s;
    }
    function hs(e, i, s, o, n = null) {
        if (n?.kind === "Flag")
            return n.flag;
        const r = e.get(i);
        if (!r)
            return s;
        const a = ma(r.axes, o);
        if (a === null)
            return s;
        const l = rn(r).get(a)?.form;
        return l?.kind === "Flag" ? l.flag : s;
    }
    function Si(e) { return !e.geometryOverrides && !e.channelOverrides ? e : { ...e, grid: { ...e.grid, cells: e.grid.cells.map(i => ({ ...i, form: { ...i.form, ...e.geometryOverrides, ...e.channelOverrides } })) } }; }
    function _i(e, i, s) {
        const o = Si(e), n = Qe(e.grid.axes), r = _t(n, i);
        if (!r)
            throw new RangeError("Native pose out of grid");
        const a = u => { let f = u; const d = n.axes.map(m => { const k = f % m.keys.length; return f = Math.floor(f / m.keys.length), k; }); return o.grid.cells.find(m => m.coordinate.every((k, S) => k === d[S])).form; }, l = (u, f, d) => Array.from({ length: f }, (m, k) => r.reduce((S, x) => S + (a(x.linearIndex)[u]?.[k] ?? d) * x.weight, 0)), h = a(r[0].linearIndex), c = { opacity: r.reduce((u, f) => u + (a(f.linearIndex).opacity ?? 1) * f.weight, 0), multiplyColor: l("multiplyColor", 4, 1), screenColor: l("screenColor", 4, 0), ...e.type === "warp" ? { controlPoints: l("controlPoints", 2 * (e.rows + 1) * (e.columns + 1), 0) } : { origin: l("origin", 2, 0), angleDegrees: r.reduce((u, f) => u + (a(f.linearIndex).angleDegrees ?? 0) * f.weight, 0), scale: r.reduce((u, f) => u + (a(f.linearIndex).scale ?? 1) * f.weight, 0), reflectX: h.reflectX ?? !1, reflectY: h.reflectY ?? !1 } };
        return { ...e, geometryOverrides: void 0, channelOverrides: void 0, blendShapes: void 0, grid: { axes: [], cells: [{ coordinate: [], form: sa(e, c, i, s) }] } };
    }
    function ba(e, i) {
        const s = e.geometryGrid;
        if (!s)
            return null;
        const o = _t({ axes: s.axes }, Object.fromEntries(s.axes.map(a => [a.parameterId, i(a.parameterId)])));
        if (!o)
            return null;
        const n = new Float32Array(s.cells[0]?.form.positionDeltas.length ?? 0), r = rn(s);
        for (const a of o) {
            const l = r.get(a.linearIndex)?.form;
            if (l)
                for (let h = 0; h < n.length; h++)
                    n[h] = n[h] + a.weight * l.positionDeltas[h];
        }
        return n;
    }
    function va(e, i) {
        const s = ba(e, i);
        if (e.geometryGrid && s === null)
            return null;
        const o = e.mesh.positions.slice();
        if (s)
            for (let n = 0; n < o.length; n++)
                o[n] = o[n] + (s[n] ?? 0);
        return o;
    }
    function Ia(e, i) {
        if (!e)
            return null;
        const s = _t({ axes: e.axes }, Object.fromEntries(e.axes.map(r => [r.parameterId, i(r.parameterId)])));
        if (!s)
            return null;
        const o = rn(e);
        let n = null;
        for (const r of s) {
            const a = o.get(r.linearIndex)?.form;
            if (a) {
                n ??= new Float32Array(a.controlPoints.length);
                for (let l = 0; l < n.length; l++)
                    n[l] = n[l] + r.weight * a.controlPoints[l];
            }
        }
        return n;
    }
    function ka(e, i) {
        if (!e)
            return null;
        const s = _t({ axes: e.axes }, Object.fromEntries(e.axes.map(c => [c.parameterId, i(c.parameterId)])));
        if (!s)
            return null;
        const o = rn(e);
        let n = 0, r = 0, a = 0, l = 0, h = !1;
        for (const c of s) {
            const u = o.get(c.linearIndex)?.form;
            u && (h = !0, n += c.weight * u.originX, r += c.weight * u.originY, a += c.weight * u.angle, l += c.weight * u.scale);
        }
        return h ? { originX: n, originY: r, angle: a, scale: l } : null;
    }
    const He = Math.imul, Lt = e => e | 0;
    function xi(e, i, s, o, n, r, a, l) {
        if (n < 0 || r < 0 || n >= 1 || r >= 1)
            return !1;
        const h = i + 1 | 0, c = i * n, u = s * r, f = c - Lt(c), d = u - Lt(u), m = He(Lt(u), h) + Lt(c) | 0, k = He(m, 2), S = He(m + 1 | 0, 2), x = He(m + h | 0, 2), N = He((m + h | 0) + 1 | 0, 2);
        if (o) {
            const z = 1 - d;
            a[l] = e[S] * f * z + e[k] * (1 - f) * z + e[x] * (1 - f) * d + e[N] * f * d, a[l + 1 | 0] = z * e[S + 1 | 0] * f + e[k + 1 | 0] * (1 - f) * z + (1 - f) * e[x + 1 | 0] * d + f * e[N + 1 | 0] * d;
        }
        else if (f + d <= 1)
            a[l] = e[S] * f + e[k] * (1 - f - d) + e[x] * d, a[l + 1 | 0] = (1 - f - d) * e[k + 1 | 0] + e[S + 1 | 0] * f + e[x + 1 | 0] * d;
        else {
            const z = f - 1 + d;
            a[l] = e[x] * (1 - f) + e[N] * z + e[S] * (1 - d), a[l + 1 | 0] = z * e[N + 1 | 0] + (1 - f) * e[x + 1 | 0] + (1 - d) * e[S + 1 | 0];
        }
        return !0;
    }
    function Ai(e, i, s, o, n, r, a) {
        const l = i + 1 | 0, h = He(s, l), c = e[0], u = e[1], f = e[He(i, 2)], d = e[He(i, 2) + 1 | 0], m = e[He(h, 2)], k = e[He(h, 2) + 1 | 0], S = e[He(i + h | 0, 2)], x = e[He(i + h | 0, 2) + 1 | 0], N = i * o, z = s * n, M = (S - c + (f - m)) * .5, A = (S - c - (f - m)) * .5, E = (x - u + (d - k)) * .5, D = (x - u - (d - k)) * .5, I = (c + f + m + S) * .25 - (S - c) * .5, T = (u + d + k + x) * .25 - (x - u) * .5;
        if (o <= -2 || o >= 3 || n <= -2 || n >= 3) {
            r[a] = M * o + I + A * n, r[a + 1 | 0] = D * n + E * o + T;
            return;
        }
        let W = 0, P = 0, p = 0, _ = 0, C = 0, V = 0, Z = 0, Y = 0, oe = 0, re = 0;
        if (o <= 0)
            if (W = (o + 2) * .5, oe = I - 2 * M, re = T - 2 * E, n <= 0)
                Z = c, Y = u, P = (n + 2) * .5, C = I - 2 * A, p = oe - 2 * A, V = T - 2 * D, _ = re - 2 * D;
            else if (n < 1) {
                let ne = Lt(z), me, ae;
                s === ne ? (ne = s - 1 | 0, ae = s, me = s) : (ae = ne + 1 | 0, me = ne + 1 | 0), P = z - ne;
                const ve = ne / s;
                C = e[He(He(ne, l), 2)], V = e[He(He(ne, l), 2) + 1 | 0], Z = e[He(He(ae, l), 2)], Y = e[He(He(ae, l), 2) + 1 | 0], p = ve * A + oe, _ = ve * D + re, oe = me / s * A + oe, re = me / s * D + re;
            }
            else
                C = m, V = k, P = (n - 1) * .5, p = oe + A, _ = re + D, oe = 3 * A + oe, Z = 3 * A + I, re = 3 * D + re, Y = 3 * D + T;
        else if (o < 1)
            if (n <= 0) {
                let ne = Lt(N), me, ae, ve;
                i === ne ? (ne = i - 1 | 0, me = f, ae = d, ve = i) : (me = e[He(ne + 1 | 0, 2)], ae = e[He(ne + 1 | 0, 2) + 1 | 0], ve = ne + 1 | 0), Y = ae, P = (n + 2) * .5, W = N - ne;
                const we = ne / i;
                oe = e[He(ne, 2)], re = e[He(ne, 2) + 1 | 0], Z = me, p = we * M + I - 2 * A, _ = we * E + T - 2 * D, C = ve / i * M + I - 2 * A, V = ve / i * E + T - 2 * D;
            }
            else if (n >= 1) {
                let ne = Lt(N), me, ae;
                i === ne ? (ne = i - 1 | 0, ae = i, me = i) : (ae = ne + 1 | 0, me = ne + 1 | 0), P = (n - 1) * .5, W = N - ne;
                const ve = ne / i;
                p = e[He(ne + h | 0, 2)], _ = e[He(ne + h | 0, 2) + 1 | 0], C = e[He(h + ae | 0, 2)], V = e[He(h + ae | 0, 2) + 1 | 0], Z = me / i * M + I + 3 * A, oe = ve * M + I + 3 * A, re = ve * E + T + 3 * D, Y = me / i * E + T + 3 * D;
            }
            else {
                r[a] = I + M * o + A * n, r[a + 1 | 0] = T + D * n + E * o;
                return;
            }
        else if (W = (o - 1) * .5, Z = 3 * M + I, Y = 3 * E + T, n <= 0)
            oe = f, re = d, P = (n + 2) * .5, p = I + M - 2 * A, C = Z - 2 * A, V = Y - 2 * D, _ = T + E - 2 * D;
        else if (n < 1) {
            let ne = Lt(z), me, ae;
            s === ne ? (ne = s - 1 | 0, ae = s, me = s) : (ae = ne + 1 | 0, me = ne + 1 | 0), P = z - ne, p = e[He(He(ne, l) + i | 0, 2)], _ = e[He(He(ne, l) + i | 0, 2) + 1 | 0], oe = e[He(He(ae, l) + i | 0, 2)], re = e[He(He(ae, l) + i | 0, 2) + 1 | 0];
            const ve = ne / s;
            C = ve * A + Z, V = ve * D + Y, Z = me / s * A + Z, Y = me / s * D + Y;
        }
        else
            p = S, _ = x, P = (n - 1) * .5, C = Z + A, V = Y + D, oe = I + M + 3 * A, Z = 3 * A + Z, re = T + E + 3 * D, Y = 3 * D + Y;
        W + P <= 1 ? (r[a] = (C - p) * W + p + (oe - p) * P, r[a + 1 | 0] = (V - _) * W + _ + (re - _) * P) : (r[a] = (oe - Z) * (1 - W) + Z + (C - Z) * (1 - P), r[a + 1 | 0] = (1 - W) * (re - Y) + Y + (1 - P) * (V - Y));
    }
    const ps = Math.imul;
    function Tt(e, i, s, o, n, r, a, l) { xi(e, i, s, o, n, r, a, l) || Ai(e, i, s, n, r, a, l); }
    function Sa(e, i, s, o, n, r) {
        var a = Ei(e.cp), l = o[n], h = o[n + 1 | 0], c = l, u = h, f = 34028235e31, d = 0;
        if (d < 20)
            e: do {
                d = d + 1 | 0, Tt(e.cp, e.cols, e.rows, e.bilinear, l, h, r, 0);
                var m = r[0] - i, k = r[1] - s, S = m * m + k * k;
                if (S < f && (f = S, c = l, u = h), S <= a)
                    break e;
                Tt(e.cp, e.cols, e.rows, e.bilinear, l + 1e-4, h, r, 0);
                var x = (r[0] - (m + i)) / 1e-4, N = (r[1] - (k + s)) / 1e-4;
                Tt(e.cp, e.cols, e.rows, e.bilinear, l, h + 1e-4, r, 0);
                var z = (r[0] - (m + i)) / 1e-4, M = (r[1] - (k + s)) / 1e-4, A = x * M - z * N;
                if (Math.abs(A) < 1e-12)
                    break e;
                var E = (-m * M + z * k) / A, D = (-k * x + N * m) / A, I = E * E + D * D, T = Math.sqrt(I);
                if (T > .5) {
                    var W = .5 / T;
                    E = E * W, D = D * W;
                }
                l = l + E, h = h + D;
            } while (d < 20);
        o[n] = c, o[n + 1 | 0] = u;
    }
    function _a(e, i, s, o, n, r, a) {
        var l = o[n], h = o[n + 1 | 0], c = l, u = h, f = 34028235e31, d = 0;
        if (d < 24)
            e: do {
                d = d + 1 | 0, Tt(e.cp, e.cols, e.rows, e.bilinear, l, h, a, 0);
                var m = a[0] - i, k = a[1] - s, S = m * m + k * k;
                if (S < f && (f = S, c = l, u = h), S <= r)
                    break e;
                Tt(e.cp, e.cols, e.rows, e.bilinear, l + 1e-4, h, a, 0);
                var x = (a[0] - (m + i)) / 1e-4, N = (a[1] - (k + s)) / 1e-4;
                Tt(e.cp, e.cols, e.rows, e.bilinear, l, h + 1e-4, a, 0);
                var z = (a[0] - (m + i)) / 1e-4, M = (a[1] - (k + s)) / 1e-4, A = x * M - z * N;
                if (Math.abs(A) < 1e-12)
                    break e;
                l = l + (-m * M + z * k) / A, h = h + (-k * x + N * m) / A;
            } while (d < 24);
        o[n] = c, o[n + 1 | 0] = u;
    }
    function Ei(e) {
        var i = 34028235e31, s = -34028235e31, o = 34028235e31, n = -34028235e31, r = e.length / 2 | 0, a = 0;
        if (a < r)
            do {
                var l = a;
                a = a + 1 | 0;
                var h = e[ps(l, 2)], c = e[ps(l, 2) + 1 | 0], u = i;
                i = Math.min(u, h);
                var f = s;
                s = Math.max(f, h);
                var d = o;
                o = Math.min(d, c);
                var m = n;
                n = Math.max(m, c);
            } while (a < r);
        var k = s - i, S = n - o, x = Math.max(k, S), N = 1e-5 * x, z = Math.max(N, 1e-6);
        return z * z;
    }
    function xa(e, i, s, o, n, r) {
        if (!Number.isInteger(i) || !Number.isInteger(s) || i < 1 || s < 1 || e.length !== 2 * (i + 1) * (s + 1) || [...e, ...n, ...r].some(c => !Number.isFinite(c)))
            throw new RangeError("Invalid inverse input");
        const a = Float32Array.from(r);
        Sa({ cp: e, cols: i, rows: s, bilinear: o }, Math.fround(n[0]), Math.fround(n[1]), a, 0, new Float32Array(8));
        const l = new Float32Array(2);
        Tt(e, i, s, o, a[0], a[1], l, 0);
        const h = Math.hypot(l[0] - n[0], l[1] - n[1]);
        return { local: a, residual: h, converged: h * h <= Ei(e) };
    }
    function Aa(e, i, s, o, n, r) {
        if (!Number.isInteger(i) || !Number.isInteger(s) || i < 1 || s < 1 || e.length !== 2 * (i + 1) * (s + 1) || [...e, ...n, ...r].some(u => !Number.isFinite(u)))
            throw new RangeError("Invalid inverse input");
        const a = Float32Array.from(r), l = Ei(e);
        _a({ cp: e, cols: i, rows: s, bilinear: o }, Math.fround(n[0]), Math.fround(n[1]), a, 0, l, new Float32Array(8));
        const h = new Float32Array(2);
        Tt(e, i, s, o, a[0], a[1], h, 0);
        const c = Math.hypot(h[0] - n[0], h[1] - n[1]);
        return { local: a, residual: c, converged: c * c <= l };
    }
    const Ke = Math.fround;
    function ms(e) {
        const { angleDegrees: i, scale: s, flipX: o, flipY: n, ox: r, oy: a } = e;
        if (![i, s, r, a].every(m => Number.isFinite(Ke(m))))
            throw new RangeError("Invalid rotation");
        const l = Ke(Ke(Ke(i) * Ke(3.1415927)) / Ke(180)), h = Ke(Math.sin(l)), c = Ke(Math.cos(l)), u = Ke(s), f = o ? -1 : 1, d = n ? -1 : 1;
        return { c12: Ke(Ke(c * u) * f), c13: Ke(Ke(d * c) * u), c14: Ke(Ke(f * u) * h), c15: Ke(Ke(-h * u) * d), ox: Ke(r), oy: Ke(a) };
    }
    function gs(e, i, s) { return i = Ke(i), s = Ke(s), [Ke(Ke(Ke(e.c15 * s) + Ke(e.c12 * i)) + e.ox), Ke(Ke(Ke(s * e.c13) + Ke(i * e.c14)) + e.oy)]; }
    const $e = Math.fround, vn = $e(3.1415927);
    function Ea(e, i) {
        const s = new Float32Array(e.controlPoints);
        if (!Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || s.length !== 2 * (e.cols + 1) * (e.rows + 1) || s.some(o => !Number.isFinite(o)))
            throw new RangeError("Invalid cascade lattice");
        if (i)
            for (let o = 0; o < s.length; o += 2) {
                const n = i.apply(s[o], s[o + 1]);
                s[o] = n[0], s[o + 1] = n[1];
            }
        return { type: "warp", accY: i?.accY ?? 1, inverse(o, n, r, a = !1) { const l = (a ? Aa : xa)(s, e.cols, e.rows, e.bilinear, [o, n], r); return { ...l, local: [l.local[0], l.local[1]] }; }, apply(o, n) { const r = new Float32Array(2); return xi(s, e.cols, e.rows, e.bilinear, $e(o), $e(n), r, 0) || Ai(s, e.cols, e.rows, $e(o), $e(n), r, 0), [r[0], r[1]]; } };
    }
    function Oa(e, i) {
        const s = e.transform;
        let o = $e(s.ox), n = $e(s.oy), r = $e(s.angleDegrees);
        const a = $e((i?.accY ?? 1) * $e(s.scale));
        if (i) {
            const h = $e(i.type === "rotation" ? -10 : -.1), c = i.apply(o, n);
            let u = 0, f = 0, d = $e(1);
            for (let k = 0; k < 10; k++) {
                let S = i.apply(o, $e(n + $e(h * d)));
                if (u = $e(S[0] - c[0]), f = $e(S[1] - c[1]), u !== 0 || f !== 0 || (S = i.apply(o, $e(n - $e(h * d))), u = $e(c[0] - S[0]), f = $e(c[1] - S[1]), u !== 0 || f !== 0))
                    break;
                d = $e(d * $e(.1));
            }
            let m = $e($e(Math.atan2(h, 0)) - $e(Math.atan2(f, u)));
            for (; m > vn;)
                m = $e(m - $e(2 * vn));
            for (; m < -vn;)
                m = $e(m + $e(2 * vn));
            r = $e(r - $e($e(m * 180) / vn)), o = c[0], n = c[1];
        }
        const l = ms({ ...s, angleDegrees: r, scale: a, ox: o, oy: n });
        return { type: "rotation", accY: a, apply: (h, c) => gs(l, h, c), inverse(h, c, u) {
                const f = l.c12 * l.c13 - l.c15 * l.c14;
                if (Math.abs(f) < 1e-12)
                    return { local: u, residual: Math.hypot(h - l.ox, c - l.oy), converged: !1 };
                const d = h - l.ox, m = c - l.oy, k = [$e((d * l.c13 - l.c15 * m) / f), $e((l.c12 * m - l.c14 * d) / f)], S = gs(l, ...k);
                return { local: k, residual: Math.hypot(S[0] - h, S[1] - c), converged: !0 };
            } };
    }
    function Ra(e) {
        const i = new Map(e.map(r => [r.id, r]));
        if (i.size !== e.length)
            throw new RangeError("Duplicate cascade ID");
        const s = new Map, o = new Set, n = r => {
            const a = s.get(r);
            if (a)
                return a;
            const l = i.get(r);
            if (!l)
                throw new RangeError("Missing cascade parent");
            if (o.has(r))
                throw new RangeError("Cyclic cascade");
            o.add(r);
            const h = l.parentId === null ? void 0 : n(l.parentId), c = l.type === "warp" ? Ea(l, h) : Oa(l, h);
            return o.delete(r), s.set(r, c), c;
        };
        for (const r of e)
            n(r.id);
        return s;
    }
    function Oi(e) {
        const i = Qe(e.axes), s = Array(i.cellCount);
        for (const o of e.cells) {
            if (o.coordinate.length !== i.axes.length)
                throw new RangeError("Rig coordinate dimension");
            let n = 0;
            for (let r = 0; r < o.coordinate.length; r++) {
                const a = o.coordinate[r];
                if (!Number.isInteger(a) || a < 0 || a >= i.axes[r].keys.length)
                    throw new RangeError("Rig coordinate");
                n += a * i.axes.slice(0, r).reduce((l, h) => l * h.keys.length, 1);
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
    function Fa(e, i = {}) {
        const s = {};
        for (const n of e.parameters) {
            const r = i[n.id] ?? n.default;
            if (!Number.isFinite(r))
                throw new RangeError("Invalid rig parameter");
            s[n.id] = Math.fround(Math.max(n.minimum, Math.min(n.maximum, r)));
        }
        return { nodes: e.deformers.map(n => {
                const r = Oi(n.grid), a = Qe(n.grid.axes), l = f => ({ axes: a.axes, cells: n.grid.cells.map(d => ({ coordinate: d.coordinate, form: f(d.form) })) }), h = f => s[f] ?? 0;
                if (n.type === "warp") {
                    const f = Ia(l(d => ({ controlPoints: Float32Array.from(d.controlPoints ?? []) })), h);
                    if (!f)
                        throw new RangeError("Missing warp form");
                    return { id: n.id, parentId: n.parentId, type: "warp", cols: n.columns, rows: n.rows, bilinear: n.bilinear ?? !1, controlPoints: f };
                }
                const c = ka(l(f => ({ originX: f.origin?.[0] ?? 0, originY: f.origin?.[1] ?? 0, angle: f.angleDegrees ?? 0, scale: f.scale ?? 1 })), h);
                if (!c)
                    throw new RangeError("Missing rotation form");
                let u = 0;
                for (let f = 0; f < a.axes.length; f++) {
                    const d = a.axes[f], m = s[d.parameterId];
                    let k = 0;
                    for (; k + 1 < d.keys.length && d.keys[k + 1] <= m;)
                        k++;
                    u += k * a.axes.slice(0, f).reduce((S, x) => S * x.keys.length, 1);
                }
                return { id: n.id, parentId: n.parentId, type: "rotation", transform: { ox: c.originX, oy: c.originY, angleDegrees: Math.fround((n.baseAngle ?? 0) + c.angle), scale: c.scale, flipX: r[u].reflectX ?? !1, flipY: r[u].reflectY ?? !1 } };
            }), values: s };
    }
    function ys(e, i = {}) { const { nodes: s, values: o } = Fa(e, i); return { worlds: Ra(s), values: o }; }
    function Da(e, i = {}) {
        const { worlds: s, values: o } = ys(e, i);
        return e.drawables.map(n => {
            Oi(n.grid);
            const r = va({ mesh: { positions: new Float32Array(n.positions) }, geometryGrid: { axes: Qe(n.grid.axes).axes, cells: n.grid.cells.map(h => ({ coordinate: h.coordinate, form: { positionDeltas: new Float32Array(h.form.vertexOffsets ?? n.positions.map(() => 0)) } })) } }, h => o[h] ?? 0);
            if (!r || r.length !== n.positions.length)
                throw new RangeError("Invalid mesh form");
            const a = new Float32Array(r.length), l = n.parentId === null ? void 0 : s.get(n.parentId);
            if (n.parentId !== null && !l)
                throw new RangeError("Missing mesh parent");
            for (let h = 0; h < a.length; h += 2) {
                const c = r[h], u = r[h + 1], f = l?.apply(c, u) ?? [c, u];
                a[h] = f[0], a[h + 1] = -f[1];
            }
            return { id: n.id, positions: a };
        });
    }
    function ws(e, i = {}, s = !0) { return bs(e, i, s)?.rig ?? null; }
    function bs(e, i, s) {
        const o = e.authoring?.nativeCascade;
        if (!o)
            return null;
        const n = Object.fromEntries(e.parameters.map(l => [l.id, l.defaultValue])), r = Object.fromEntries(e.parameters.map(l => [l.id, Math.fround(Math.min(l.max, Math.max(l.min, i[l.id] ?? l.defaultValue)))]));
        return { rig: { parameters: e.parameters.map(l => ({ id: l.id, minimum: l.min, maximum: l.max, default: l.defaultValue })), deformers: o.deformers.map(l => {
                    let h = l;
                    if (l.channelGrids) {
                        const c = new Map(Object.entries(l.channelGrids).map(([f, d]) => [f, { axes: Qe(d.axes).axes, cells: d.cells }])), u = f => r[f] ?? 0;
                        h = { ...l, grid: { ...l.grid, cells: l.grid.cells.map(f => { const d = { ...f.form, ...l.channelOverrides }, m = (k, S) => { const x = wa(c, k, { red: S[0], green: S[1], blue: S[2] }, u); return [x.red, x.green, x.blue]; }; return { ...f, form: { ...f.form, opacity: ga(c, "opacity", d.opacity ?? 1, u), reflectX: hs(c, "reflectX", d.reflectX ?? !1, u), reflectY: hs(c, "reflectY", d.reflectY ?? !1, u), multiplyColor: m("multiplyColor", d.multiplyColor ?? [1, 1, 1]), screenColor: m("screenColor", d.screenColor ?? [0, 0, 0]) } }; }) }, channelOverrides: void 0 };
                    }
                    return h.blendShapes?.length ? _i(h, r, n) : Si(h);
                }), drawables: s ? o.bindings.map(l => {
                    const h = e.meshes.find(u => u.id === l.meshId), c = it(e, { kind: "mesh", id: h.id })?.positions;
                    return { id: h.id, parentId: l.parentId, positions: Array.from(Qt(e, { kind: "mesh", id: h.id }, r).positions ?? Array(h.forms[0].length).fill(0)), grid: { axes: h.grid.axes.map(u => ({ parameterId: u.parameterId, keys: Array.from(u.keys) })), cells: h.forms.map((u, f) => {
                                const d = [];
                                for (const m of h.grid.axes)
                                    d.push(f % m.keys.length), f = Math.floor(f / m.keys.length);
                                return { coordinate: d, form: { vertexOffsets: c ?? Array.from(u) } };
                            }) } };
                }) : [] }, values: r };
    }
    function vs(e, i) { return pa(e, i, (s, o) => ys(ws(e, o, !1), o).worlds.get(s)); }
    function Ca(e, i) {
        const s = ws(e, i);
        if (!s)
            return [];
        const o = s.drawables.map(n => { const r = vs(e, n.id)?.sample(i); return r ? { ...n, positions: n.positions.map((a, l) => a + r[l]) } : n; });
        return Da({ ...s, drawables: o }, i);
    }
    function Ma(e, i, s) {
        const o = e.authoring?.nativeCascade, n = o?.bindings.find(c => c.meshId === i), r = { opacity: 1, multiply: [1, 1, 1], screen: [0, 0, 0] };
        let a = n?.parentId ?? null;
        if (a === null)
            return r;
        const { rig: l, values: h } = bs(e, s, !1);
        for (; a !== null;) {
            const c = l.deformers.find(m => m.id === a);
            o.deformers.find(m => m.id === a).enabled === !1 && (r.opacity = 0);
            const f = Oi(c.grid), d = xt(Qe(c.grid.axes), f.map(m => Float32Array.of(m.opacity ?? 1, 0, ...(m.multiplyColor ?? [1, 1, 1, 1]).slice(0, 3), ...(m.screenColor ?? [0, 0, 0, 0]).slice(0, 3))), h);
            r.opacity = Math.fround(r.opacity * d[0]);
            for (let m = 0; m < 3; m++)
                r.multiply[m] = Math.fround(r.multiply[m] * d[2 + m]), r.screen[m] = Math.fround(r.screen[m] + d[5 + m] - Math.fround(r.screen[m] * d[5 + m]));
            a = c.parentId;
        }
        return r;
    }
    function Pa(e, i) {
        const s = e.authoring.nativeCascade, o = new Set, n = Object.fromEntries(e.parameters.map(h => [h.id, h.defaultValue])), r = { ...e, authoring: { ...e.authoring, objectBlendShapes: void 0 } }, a = (h, c) => {
            if (h.kind === "glue")
                return { intensity: c.intensity };
            const u = e.authoring.appearances?.find(m => m.meshId === h.id), f = Vn(r, h), d = { opacity: c.opacity ?? f.opacity ?? 1, drawOrder: c.drawOrder ?? f.drawOrder ?? 0, multiplyColor: [...c.multiply ?? f.multiply ?? [1, 1, 1], 1], screenColor: [...c.screen ?? f.screen ?? [0, 0, 0], 0] };
            if (h.kind === "mesh") {
                const m = e.meshes.find(x => x.id === h.id), k = s.bindings.some(x => x.meshId === m.id), S = c.positions ?? f.positions;
                d.vertexOffsets = S.map((x, N) => (x - m.forms[0][N]) * (k ? 1 : N % 2 ? -1 : 1)), u || (d.drawOrder = c.drawOrder ?? f.drawOrder ?? 0);
            }
            return d;
        };
        for (const h of e.authoring.objectBlendShapes ?? []) {
            const c = h.target;
            if (c.kind === "part" && !e.authoring.parts?.find(x => x.id === c.id)?.offscreen)
                throw new RangeError("Native Part render blend requires isolated surface");
            if (c.kind === "mesh" && !s.bindings.some(x => x.meshId === c.id))
                throw new RangeError("Object blend native export requires explicit native mesh binding");
            const u = c.kind === "mesh" ? i.drawables.find(x => x.id === c.id) : c.kind === "part" ? i.parts.find(x => x.id === c.id) : i.glues?.find(x => x.id === c.id);
            if (!u)
                throw new RangeError("Missing native object blend output");
            const f = Vn(r, c), d = nn(e, c, n), m = a(c, d), k = h.binding, S = k.forms.map(x => {
                if (!x)
                    return m;
                const N = { ...f, ...x };
                for (const z of ["opacity", "drawOrder", "intensity"])
                    N[z] !== void 0 && d[z] !== void 0 && (N[z] = N[z] + (d[z] - f[z]));
                for (const z of ["multiply", "screen"])
                    N[z] && d[z] && (N[z] = N[z].map((M, A) => M + d[z][A] - f[z][A]));
                return N.positions && d.positions && f.positions && (N.positions = N.positions.map((z, M) => z + d.positions[M] - f.positions[M])), a(c, N);
            });
            (u.blendShapes ??= []).push({ parameterId: k.parameterId, keys: k.keys, neutralValue: k.keys[k.neutralIndex], forms: S, constraints: (k.limits ?? []).map(x => ({ parameterId: x.parameterId, keys: x.points.map(N => ({ key: N.value, weight: N.weight })) })) }), o.add(k.parameterId);
        }
        for (const h of e.authoring.objectChannelOverrides ?? []) {
            const c = h.target, u = c.kind === "mesh" ? i.drawables.find(d => d.id === c.id) : c.kind === "part" ? i.parts.find(d => d.id === c.id) : i.glues?.find(d => d.id === c.id);
            if (!u && c.kind === "part" && Object.keys(h.channels).every(d => d === "visible"))
                continue;
            if (!u)
                throw new RangeError("Missing native object override output");
            if (h.channels.visible !== void 0 && (u.visible = h.channels.visible), c.kind === "mesh") {
                const d = i.drawables.find(m => m.id === c.id);
                h.channels.culling !== void 0 && (d.culling = h.channels.culling), h.channels.invertMask !== void 0 && (d.invertMask = h.channels.invertMask);
            }
            const f = u.grid;
            if (f)
                for (const d of f.cells) {
                    const m = h.channels;
                    m.opacity !== void 0 && (d.form.opacity = m.opacity), m.drawOrder !== void 0 && (d.form.drawOrder = m.drawOrder), m.intensity !== void 0 && (d.form.intensity = m.intensity), m.multiply && (d.form.multiplyColor = [...m.multiply, 1]), m.screen && (d.form.screenColor = [...m.screen, 0]);
                }
        }
        const l = Is(e);
        for (const h of i.drawables) {
            const c = l.authoring?.appearances?.find(d => d.meshId === h.id);
            let u = c?.visible ?? !0, f = c?.partId ?? null;
            for (; f !== null;) {
                const d = l.authoring.parts.find(m => m.id === f);
                u &&= d.visible, f = d.parentId;
            }
            if (h.visible = u, !u) {
                const d = h.grid;
                for (const m of d?.cells ?? [])
                    m.form.opacity = 0;
            }
        }
        for (const h of i.parameters)
            o.has(h.id) && (h.type = "BLEND_SHAPE");
    }
    function Is(e) {
        const i = structuredClone(e);
        for (const s of i.authoring?.objectChannelOverrides ?? []) {
            if (s.channels.visible === void 0)
                continue;
            const o = s.target.kind === "mesh" ? i.authoring?.appearances?.find(n => n.meshId === s.target.id) : i.authoring?.parts?.find(n => n.id === s.target.id);
            o ? o.visible = s.channels.visible : s.target.kind === "mesh" && (i.authoring.appearances = [...i.authoring.appearances ?? [], { meshId: s.target.id, partId: null, visible: s.channels.visible, opacity: 1, drawOrder: 0, multiply: [1, 1, 1], screen: [0, 0, 0], blend: "normal" }]);
        }
        return i;
    }
    function jt(e, i, s, o) {
        const n = e.authoring?.appearances?.find(u => u.meshId === i)?.partId ?? null, r = ko(e, i, n ?? o), a = e.authoring?.appearanceForms?.find(u => u.meshId === i);
        r.visible = it(e, { kind: "mesh", id: i })?.visible ?? r.visible;
        const l = Object.fromEntries(e.parameters.map(u => [u.id, Math.max(u.min, Math.min(u.max, s[u.id] ?? u.defaultValue))]));
        if (a) {
            const u = _t(Qe(a.axes), l);
            if (!u)
                r.visible = !1;
            else {
                let f = 0, d = 0;
                const m = [0, 0, 0], k = [0, 0, 0];
                for (const S of u) {
                    const x = a.forms[S.linearIndex];
                    f += x.opacity * S.weight, d += x.drawOrder * S.weight;
                    for (const N of [0, 1, 2])
                        m[N] += x.multiply[N] * S.weight, k[N] += x.screen[N] * S.weight;
                }
                r.opacity *= f, r.drawOrder = d, r.multiply = m, r.screen = k;
            }
        }
        Object.assign(r, it(e, { kind: "mesh", id: i })), Object.assign(r, Gn(r, Qt(e, { kind: "mesh", id: i }, l)));
        const h = Ma(e, i, l);
        r.opacity *= h.opacity, r.multiply = r.multiply.map((u, f) => u * h.multiply[f]), r.screen = r.screen.map((u, f) => u + h.screen[f] - u * h.screen[f]);
        let c = r.partId;
        for (; c !== null && c !== o;) {
            const u = e.authoring.parts.find(d => d.id === c), f = e.authoring?.partForms?.find(d => d.partId === c);
            if (e.authoring?.objectBlendShapes?.some(d => d.target.kind === "part" && d.target.id === c) || it(e, { kind: "part", id: c })) {
                const d = Gn(nn(e, { kind: "part", id: c }, l), Qt(e, { kind: "part", id: c }, l));
                f && !u.offscreen && it(e, { kind: "part", id: c })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(S => S.target.kind === "part" && S.target.id === c) && (d.opacity *= u.opacity), r.opacity *= d.opacity;
                const m = [0, 0, 0], k = [0, 0, 0];
                for (const S of [0, 1, 2]) {
                    k[S] = r.screen[S] * d.multiply[S] * (1 - d.screen[S]) + d.screen[S];
                    const x = r.multiply[S] * (1 - r.screen[S]) * d.multiply[S] * (1 - d.screen[S]);
                    m[S] = 1 - k[S] > 1e-12 ? x / (1 - k[S]) : 0;
                }
                r.multiply = m, r.screen = k;
            }
            else if (f) {
                const d = _t(Qe(f.axes), l);
                if (!d)
                    r.opacity = 0;
                else {
                    let m = 0;
                    const k = [0, 0, 0], S = [0, 0, 0];
                    for (const z of d) {
                        const M = f.forms[z.linearIndex];
                        m += M.opacity * z.weight;
                        for (const A of [0, 1, 2])
                            k[A] += (M.multiply?.[A] ?? 1) * z.weight, S[A] += (M.screen?.[A] ?? 0) * z.weight;
                    }
                    r.opacity *= m * (u.offscreen ? 1 : u.opacity);
                    const x = [0, 0, 0], N = [0, 0, 0];
                    for (const z of [0, 1, 2]) {
                        N[z] = r.screen[z] * k[z] * (1 - S[z]) + S[z];
                        const M = r.multiply[z] * (1 - r.screen[z]) * k[z] * (1 - S[z]);
                        x[z] = 1 - N[z] > 1e-12 ? M / (1 - N[z]) : 0;
                    }
                    r.multiply = x, r.screen = N;
                }
            }
            else
                r.opacity *= u.opacity;
            r.visible &&= it(e, { kind: "part", id: u.id })?.visible ?? u.visible, c = u.parentId;
        }
        return r;
    }
    function Ua(e, i, s, o) {
        let n = 1, r = !0, a = i, l = [1, 1, 1], h = [0, 0, 0];
        const c = Object.fromEntries(e.parameters.map(f => [f.id, Math.max(f.min, Math.min(f.max, s[f.id] ?? f.defaultValue))]));
        for (; a !== null && a !== o;) {
            const f = e.authoring?.parts?.find(m => m.id === a);
            if (!f)
                throw new RangeError("Missing Part");
            const d = e.authoring?.partForms?.find(m => m.partId === a);
            if (r &&= it(e, { kind: "part", id: f.id })?.visible ?? f.visible, e.authoring?.objectBlendShapes?.some(m => m.target.kind === "part" && m.target.id === a) || it(e, { kind: "part", id: a })) {
                const m = Gn(nn(e, { kind: "part", id: a }, c), Qt(e, { kind: "part", id: a }, c));
                d && !f.offscreen && it(e, { kind: "part", id: a })?.opacity === void 0 && !e.authoring?.objectBlendShapes?.some(x => x.target.kind === "part" && x.target.id === a) && (m.opacity *= f.opacity), n *= m.opacity;
                const k = [0, 0, 0], S = [0, 0, 0];
                for (const x of [0, 1, 2]) {
                    const N = m.multiply[x], z = m.screen[x];
                    S[x] = h[x] * N * (1 - z) + z;
                    const M = l[x] * (1 - h[x]) * N * (1 - z);
                    k[x] = S[x] < 1 ? M / (1 - S[x]) : 0;
                }
                l = k, h = S;
            }
            else {
                const m = e.authoring?.partForms?.find(k => k.partId === a);
                if (m) {
                    const k = _t(Qe(m.axes), c);
                    if (!k)
                        r = !1;
                    else {
                        let S = 0;
                        const x = [0, 0, 0], N = [0, 0, 0];
                        for (const A of k) {
                            const E = m.forms[A.linearIndex];
                            S += E.opacity * A.weight;
                            for (const D of [0, 1, 2])
                                x[D] += (E.multiply?.[D] ?? 1) * A.weight, N[D] += (E.screen?.[D] ?? 0) * A.weight;
                        }
                        n *= S;
                        const z = [0, 0, 0], M = [0, 0, 0];
                        for (const A of [0, 1, 2]) {
                            M[A] = h[A] * x[A] * (1 - N[A]) + N[A];
                            const E = l[A] * (1 - h[A]) * x[A] * (1 - N[A]);
                            z[A] = M[A] < 1 ? E / (1 - M[A]) : 0;
                        }
                        l = z, h = M;
                    }
                }
                else
                    n *= f.opacity;
            }
            a = f.parentId;
        }
        const u = (it(e, { kind: "part", id: i })?.drawOrder ?? os(e, i, c)) + (Qt(e, { kind: "part", id: i }, c).drawOrder ?? 0);
        return { visible: r, opacity: n, multiply: l, screen: h, drawOrder: u };
    }
    function La(e) { const i = new Map(e.deformers.map(r => [r.id, r])), s = new Set, o = []; function n(r) { s.has(r.id) || (r.parentId !== null && n(i.get(r.parentId)), s.add(r.id), o.push(r)); } return e.deformers.forEach(n), o; }
    function Ta(e, i) {
        let s = 1;
        for (const o of e.grid.axes) {
            if (o.parameterId === i) {
                const n = o.keys.length;
                return e.forms.every((r, a) => { const l = Math.floor(a / s) % n * s, h = e.forms[a - l], c = e.forms[l], u = e.forms[0]; return !l || r.every((f, d) => Math.abs(f - h[d] - (c[d] - u[d])) < 1e-6); });
            }
            s *= o.keys.length;
        }
        return !1;
    }
    async function ja(e, i, s) {
        const o = e.authoring.nativeCascade;
        if (i.geometry === "sampled")
            throw new RangeError("Native cascade uses native geometry; sampled override is not supported");
        const n = { ...Is(e).authoring };
        delete n.nativeCascade, delete n.bezierWarps, delete n.objectBlendShapes, n.masks = e.meshes.map(P => _r(e, P.id)), delete n.objectChannelOverrides, delete n.glues;
        const r = new Set(o.bindings.map(P => P.meshId)), a = Object.fromEntries(e.parameters.map(P => [P.id, P.defaultValue])), l = { ...n, appearanceForms: [], skins: n.skins?.filter(P => !r.has(P.meshId)) ?? [], bones: n.bones.map(P => { const p = { ...P, drawableIds: P.drawableIds.filter(_ => !r.has(_)) }; return delete p.deformerId, p; }) }, h = { ...e, authoring: l, meshes: e.meshes.map(P => r.has(P.id) ? { ...P, grid: Qe([]), forms: [xt(P.grid, P.forms, a)] } : P) }, c = await ut(ht(await s(h, { ...i, geometry: "native", requireLossless: !0 })).zip), u = P => JSON.parse(new TextDecoder().decode(c.get(P))), f = P => new TextEncoder().encode(JSON.stringify(P)), d = u("model.json");
        o.ownershipOnlyParts !== void 0 && (d.ownershipOnlyParts = o.ownershipOnlyParts);
        const m = new Set([...d.deformers.map(P => P.id), ...d.drawables.map(P => P.id), ...d.parts.map(P => P.id)]), k = new Map;
        let S = 0;
        for (const P of o.deformers) {
            let p = P.id;
            for (; m.has(p);)
                p = `__native_cascade_${S++}`;
            m.add(p), k.set(P.id, p);
        }
        const x = (P, p) => ({ opacity: P.opacity ?? 1, multiplyColor: P.multiplyColor ?? [1, 1, 1, 1], screenColor: P.screenColor ?? [0, 0, 0, 0], ...p === "warp" ? { controlPoints: P.controlPoints } : { origin: P.origin ?? [0, 0], angleDegrees: P.angleDegrees ?? 0, scale: P.scale ?? 1, reflectX: P.reflectX ?? !1, reflectY: P.reflectY ?? !1 } }), N = P => {
            if (!P.blendShapes?.length)
                return {};
            const p = { ...P };
            delete p.blendShapes, delete p.channelOverrides, delete p.geometryOverrides;
            const _ = x(_i(p, a, a).grid.cells[0].form, P.type), C = { ...P };
            delete C.blendShapes;
            const V = x(_i(C, a, a).grid.cells[0].form, P.type);
            return { blendShapes: P.blendShapes.map(Z => ({ parameterId: Z.parameterId, keys: Z.keys, neutralValue: Z.keys[Z.neutralIndex], reference: _, forms: Z.forms.map(Y => {
                        if (!Y)
                            return V;
                        const oe = x(Y, P.type);
                        return P.type === "rotation" ? (oe.origin = oe.origin.map((re, ne) => re + V.origin[ne] - _.origin[ne]), oe.angleDegrees = oe.angleDegrees + V.angleDegrees - _.angleDegrees, oe.scale = oe.scale + V.scale - _.scale) : oe.controlPoints = oe.controlPoints.map((re, ne) => re + V.controlPoints[ne] - _.controlPoints[ne]), oe.opacity += V.opacity - _.opacity, oe.multiplyColor = oe.multiplyColor.map((re, ne) => re + V.multiplyColor[ne] - _.multiplyColor[ne]), oe.screenColor = oe.screenColor.map((re, ne) => re + V.screenColor[ne] - _.screenColor[ne]), oe;
                    }), constraints: (Z.limits ?? []).map(Y => ({ parameterId: Y.parameterId, keys: Y.points.map(oe => ({ key: oe.value, weight: oe.weight })) })) })) };
        }, z = La(o), M = z.map(Si).map((P, p) => ({ id: k.get(P.id), parentId: P.parentId === null ? null : k.get(P.parentId), partId: P.partId ?? null, type: P.type, visible: P.visible ?? !0, enabled: P.enabled ?? !0, ...N(z[p]), ...P.type === "warp" ? { rows: P.rows, columns: P.columns, bilinear: P.bilinear } : { baseAngle: P.baseAngle ?? 0 }, grid: { axes: P.grid.axes, cells: P.grid.cells.map(_ => ({ coordinate: _.coordinate, form: { opacity: _.form.opacity ?? 1, multiplyColor: _.form.multiplyColor ?? [1, 1, 1, 1], screenColor: _.form.screenColor ?? [0, 0, 0, 0], ...P.type === "warp" ? { controlPoints: _.form.controlPoints } : { origin: _.form.origin ?? [0, 0], angleDegrees: _.form.angleDegrees ?? 0, scale: _.form.scale ?? 1, reflectX: _.form.reflectX ?? !1, reflectY: _.form.reflectY ?? !1 } } })) } })), A = new Set;
        for (const P of o.bindings) {
            const p = e.meshes.find(be => be.id === P.meshId), _ = d.drawables.find(be => be.id === p.id);
            if (!_)
                throw new RangeError("Missing native drawable scaffold");
            _.parentId = P.parentId === null ? null : k.get(P.parentId);
            const C = p.forms[0], V = new Map, Z = vs(e, p.id), Y = n.appearanceForms?.find(be => be.meshId === p.id), oe = new Set;
            let re = n.appearances?.find(be => be.meshId === p.id)?.partId ?? null;
            for (; re !== null && re !== _.partId;)
                oe.add(re), re = n.parts?.find(be => be.id === re)?.parentId ?? null;
            for (const be of [...Z ? [Z] : [], ...Y ? [Y] : [], ...(n.partForms ?? []).filter(xe => oe.has(xe.partId))])
                for (const xe of be.axes) {
                    const Ae = V.get(xe.parameterId) ?? new Set;
                    for (const De of xe.keys)
                        Ae.add(De);
                    V.set(xe.parameterId, Ae);
                }
            const ne = xr(e, p.id), me = Z?.sample(a);
            _.positions = Array.from(C, (be, xe) => be + (me?.[xe] ?? 0));
            const ae = new Set(V.keys());
            for (const be of p.grid.axes) {
                const xe = V.get(be.parameterId) ?? new Set;
                for (const Ae of be.keys)
                    xe.add(Ae);
                V.set(be.parameterId, xe);
            }
            if (Z && V.size > 4) {
                const be = jt({ ...e, authoring: n }, p.id, a, _.partId ?? void 0);
                for (const { parameterId: xe, keys: Ae } of p.grid.axes) {
                    if (V.size <= 4)
                        break;
                    if (ae.has(xe) || !Ta(p, xe) || (V.delete(xe), it(e, { kind: "mesh", id: p.id })?.positions))
                        continue;
                    const De = a[xe], Le = [...new Set([...Ae, Math.fround(De)])].sort((se, ge) => se - ge);
                    (_.blendShapes ??= []).push({ parameterId: xe, neutralValue: De, keys: Le, forms: Le.map(se => { const ge = xt(p.grid, p.forms, { ...a, [xe]: se }); return { vertexOffsets: Array.from(ge, (Oe, Ee) => Oe - C[Ee]), opacity: be.visible ? be.opacity * ne.opacity : 0, drawOrder: be.drawOrder, multiplyColor: [...be.multiply, 1], screenColor: [...be.screen, 0] }; }) }), A.add(xe);
                }
                if (V.size > 4)
                    throw new RangeError("Skinned mesh exceeds four coupled SDK axes: " + p.id);
            }
            const ve = [...V].map(([be, xe]) => ({ parameterId: be, keys: [...xe].sort((Ae, De) => Ae - De) })), we = ve.reduce((be, xe) => be * xe.keys.length, 1);
            if (we > 65536)
                throw new RangeError("Native mesh channel grid budget");
            const Fe = Array.from({ length: we }, (be, xe) => {
                const Ae = { ...a }, De = [];
                for (const Oe of ve) {
                    const Ee = xe % Oe.keys.length;
                    xe = Math.floor(xe / Oe.keys.length), De.push(Ee), Ae[Oe.parameterId] = Oe.keys[Ee];
                }
                const Le = it(e, { kind: "mesh", id: p.id })?.positions ?? xt(p.grid, p.forms, Ae);
                if (!Le)
                    throw new RangeError("Missing native mesh form");
                const se = Z?.sample(Ae), ge = jt({ ...e, authoring: n }, p.id, Ae, _.partId ?? void 0);
                return { coordinate: De, form: { vertexOffsets: Array.from(Le, (Oe, Ee) => Math.fround(Oe + (se?.[Ee] ?? 0) - _.positions[Ee])), opacity: ge.visible ? ge.opacity * ne.opacity : 0, drawOrder: ge.drawOrder, multiplyColor: [...ge.multiply, 1], screenColor: [...ge.screen, 0] } };
            });
            _.grid = { axes: ve, cells: Fe };
        }
        d.deformers.push(...M);
        const E = new Set(o.deformers.flatMap(P => (P.blendShapes ?? []).map(p => p.parameterId)));
        for (const P of d.parameters)
            (E.has(P.id) || A.has(P.id)) && (P.type = "BLEND_SHAPE");
        const D = e.authoring?.glues ?? [], I = new Set(D.map(P => P.id));
        for (const P of d.glues) {
            for (; I.has(P.id);)
                P.id = `__skin_glue_${S++}`;
            I.add(P.id);
        }
        d.glues.push(...D.map(P => ({ id: P.id, meshA: P.meshA, meshB: P.meshB, pairs: P.pairs.map(p => ({ indexA: p.a, indexB: p.b, weightA: p.weightA, weightB: p.weightB })), grid: { axes: [], cells: [{ coordinate: [], form: { intensity: P.intensity } }] } }))), Pa(e, d);
        const T = u("lowering.json");
        if (T.fidelity = { nativeGeometry: !0, mode: "native-kotlin-cascade", reasons: [] }, T.nativeCascade = { coordinateSpace: o.coordinateSpace, nodeIds: Object.fromEntries(k), bindings: o.bindings, geometry: "local-base-plus-delta", channels: "native-deformer-inherited" }, c.set("lowering.json", f(T)), c.set("source/document.a2dw", await $n({ projectId: "runtime-source", history: { past: [], present: e, future: [] } })), o.runtimeCanvas) {
            const P = o.runtimeCanvas;
            d.canvas = { ...P, width: P.width / P.pixelsPerUnit, height: P.height / P.pixelsPerUnit, originX: P.originX / P.pixelsPerUnit, originY: P.originY / P.pixelsPerUnit, pixelsPerUnit: 1 }, wi(d, P.pixelsPerUnit);
        }
        o.renderGroups && (d.renderGroups = o.renderGroups), c.set("model.json", f(d));
        const W = u("manifest.json");
        return W.files = await Promise.all([...c].filter(([P]) => P !== "manifest.json").map(async ([P, p]) => ({ path: P, bytes: p.length, sha256: await rt(p) }))), c.set("manifest.json", f(W)), It(vt(c), "A2DR");
    }
    function Ba(e) {
        const i = e.authoring;
        if (!i?.parts?.length)
            return null;
        const s = i.parts.map(r => ({ ...r }));
        let o = !1;
        const n = [...i.masks ?? []];
        for (const r of s) {
            if (r.groupMode !== void 0 || !r.offscreen || r.composite && (r.composite.color !== "Normal" || r.composite.alpha !== "Over"))
                continue;
            const a = new Set([r.id]);
            let l = !0;
            for (; l;) {
                l = !1;
                for (const E of s)
                    E.parentId !== null && a.has(E.parentId) && !a.has(E.id) && (a.add(E.id), l = !0);
            }
            const h = (i.appearances ?? []).filter(E => E.partId !== null && a.has(E.partId)), c = i.partForms?.find(E => E.partId === r.id), u = s.some(E => a.has(E.id) && E.composite && (E.composite.color !== "Normal" || E.composite.alpha !== "Over")) || h.some(E => E.blend !== "normal"), f = s.some(E => a.has(E.id) && E.composite?.maskedBy?.length), d = r.parentId !== null && s.some(E => E.id === r.parentId && E.offscreen), m = r.composite?.maskedBy, k = s.some(E => E.id !== r.id && a.has(E.id) && E.composite?.maskedBy?.length);
            if (i.parts.filter(E => E.offscreen && E.composite?.maskedBy?.length).length > 1 && h.length === 1 && !u && !k && m?.length && !n.some(E => E.meshId === h[0].meshId)) {
                n.push({ meshId: h[0].meshId, maskedBy: [...m], invert: r.composite?.invertMask ?? !1, culling: !1 }), c && (r.opacity = 1), r.offscreen = !1, delete r.composite, o = !0;
                continue;
            }
            const x = h.map(E => e.meshes.find(D => D.id === E.meshId)).map(E => {
                if (E.parentId !== null || i.nativeCascade?.bindings.some(P => P.meshId === E.id) || i.skins?.some(P => P.meshId === E.id) || i.bones.some(P => P.drawableIds.includes(E.id)) || i.warps?.some(P => P.meshIds.includes(E.id)) || i.glues?.some(P => P.meshA === E.id || P.meshB === E.id))
                    return null;
                let D = 1 / 0, I = -1 / 0, T = 1 / 0, W = -1 / 0;
                for (const P of E.forms)
                    for (let p = 0; p < P.length; p += 2)
                        D = Math.min(D, P[p]), I = Math.max(I, P[p]), T = Math.min(T, P[p + 1]), W = Math.max(W, P[p + 1]);
                return { left: D, right: I, bottom: T, top: W };
            }), N = x.length > 1 && x.every((E, D) => E !== null && x.slice(D + 1).every(I => I !== null && (E.right < I.left || I.right < E.left || E.top < I.bottom || I.top < E.bottom)));
            if (d && (h.length === 1 || N) && !u && !f) {
                c && (r.opacity = 1), r.offscreen = !1, o = !0;
                continue;
            }
            if (r.composite?.maskedBy?.length || r.composite?.maskedBy?.length)
                continue;
            const z = [];
            let M = !1;
            const A = E => {
                i.appearances?.some(D => D.partId === E) && (M = !0);
                for (const D of s.filter(I => I.parentId === E))
                    D.offscreen ? z.push(D.id) : A(D.id);
            };
            A(r.id), !M && z.length === 1 && (c && (r.opacity = 1), r.offscreen = !1, o = !0);
        }
        return o ? { ...e, authoring: { ...i, parts: s, masks: n } } : null;
    }
    function Na(e) {
        const i = e.authoring;
        if (!i?.bones.some(o => o.drawableIds.length))
            return null;
        const s = [...i.skins ?? []];
        for (const o of e.meshes) {
            if (s.some(r => r.meshId === o.id))
                continue;
            const n = i.bones.find(r => r.drawableIds.includes(o.id));
            n && s.push({ meshId: o.id, mode: "joint-angle", vertices: Array.from({ length: o.forms[0].length / 2 }, () => [{ boneId: n.id, weight: 1 }]) });
        }
        return { ...e, authoring: { ...i, skins: s, bones: i.bones.map(o => ({ ...o, drawableIds: [] })) } };
    }
    function za(e) {
        try {
            qe(e);
        }
        catch {
            return null;
        }
        const i = e.authoring;
        if (!i?.skins?.length || i.warps?.length !== 1)
            return null;
        const s = i.warps[0];
        if (s.parentId !== null || s.axes.length || s.forms.length !== 1 || i.swings?.length || s.meshIds.length !== e.meshes.length || new Set(s.meshIds).size !== e.meshes.length || e.meshes.some(I => !s.meshIds.includes(I.id)))
            return null;
        const [o, n, r, a] = s.bounds, l = s.forms[0], h = (l[2 * s.cols] - l[0]) / r, c = (l[2 * s.cols + 1] - l[1]) / r, u = Math.hypot(h, c);
        if (!Number.isFinite(u) || u <= 1e-8)
            return null;
        const f = l[0] - h * o + c * n, d = l[1] - c * o - h * n, m = (I, T) => [h * I - c * T + f, c * I + h * T + d], k = (I, T) => Number.isFinite(I) && Math.abs(I - T) <= 1e-10 * Math.max(1, Math.abs(I), Math.abs(T));
        for (let I = 0; I <= s.rows; I++)
            for (let T = 0; T <= s.cols; T++) {
                const W = m(o + r * T / s.cols, n + a * I / s.rows), P = 2 * (I * (s.cols + 1) + T);
                if (!k(l[P], W[0]) || !k(l[P + 1], W[1]))
                    return null;
            }
        const S = [], x = new Map, N = new Set([...e.rotations.map(I => I.id), ...e.meshes.map(I => I.id), ...i.bones.map(I => I.id)]);
        let z = 0;
        const M = () => {
            let I;
            do
                I = `__skinwarp_${z++}`;
            while (N.has(I));
            return N.add(I), I;
        }, A = Math.atan2(c, h) * 180 / Math.PI;
        for (const I of e.meshes) {
            if (I.parentId === null) {
                x.set(I.id, null);
                continue;
            }
            const T = M();
            S.push({ id: T, parentId: null, angleParameterId: null, degreesPerUnit: 0, transform: { angleDegrees: A, scale: u, flipX: !1, flipY: !1, ox: f, oy: d } });
            let W = T;
            const P = [];
            let p = e.rotations.find(C => C.id === I.parentId);
            for (; p;)
                P.push(p), p = e.rotations.find(C => C.id === p.parentId);
            for (const C of P.reverse()) {
                const V = M();
                S.push({ ...C, id: V, parentId: W }), W = V;
            }
            const _ = M();
            S.push({ id: _, parentId: W, angleParameterId: null, degreesPerUnit: 0, transform: { angleDegrees: -A, scale: 1 / u, flipX: !1, flipY: !1, ox: -(h * f + c * d) / (u * u), oy: (c * f - h * d) / (u * u) } }), x.set(I.id, _);
        }
        const E = { ...e, rotations: S, meshes: e.meshes.map(I => ({ ...I, parentId: x.get(I.id) ?? null, forms: I.forms.map(T => T.map((W, P) => { const p = P - P % 2; return m(T[p], T[p + 1])[P % 2]; })) })), authoring: { ...i, warps: [], bones: i.bones.map(I => ({ ...I, head: m(...I.head), tail: m(...I.tail) })) } }, D = Ln(E) ?? Kt(E) ?? tn(E);
        if (!D)
            return null;
        try {
            return qe(D), D;
        }
        catch {
            return null;
        }
    }
    function Va(e, i, s) {
        if (!e.bilinear || e.parentId !== null || !Number.isFinite(s) || s < 0 || !i.every(Number.isFinite) || !Number.isInteger(e.cols) || !Number.isInteger(e.rows) || e.cols < 1 || e.rows < 1 || e.forms.length === 0)
            return null;
        const [o, n, r, a] = e.bounds;
        if (!e.bounds.every(Number.isFinite) || !(r > 0 && a > 0))
            return null;
        const l = r / e.cols, h = a / e.rows, c = Math.floor((i[0] - o) / l), u = Math.floor((i[1] - n) / h);
        if (c < 0 || c >= e.cols || u < 0 || u >= e.rows)
            return null;
        const f = o + c * l, d = n + u * h;
        if (i[0] - s < f || i[0] + s > f + l || i[1] - s < d || i[1] + s > d + h)
            return null;
        const m = 2 * (u * (e.cols + 1) + c), k = m + 2 * (e.cols + 1);
        let S;
        const x = [];
        for (const N of e.forms) {
            if (N.length !== 2 * (e.cols + 1) * (e.rows + 1) || !N.every(Number.isFinite))
                return null;
            const z = (N[m + 2] - N[m]) / l, M = (N[m + 3] - N[m + 1]) / l;
            if ((N[k] - N[m]) / h !== -M || (N[k + 1] - N[m + 1]) / h !== z || N[k + 2] - N[k] !== N[m + 2] - N[m] || N[k + 3] - N[k + 1] !== N[m + 3] - N[m + 1])
                return null;
            const A = Math.hypot(z, M);
            if (!(A > 0 && Number.isFinite(A)))
                return null;
            const E = [z / A, M / A];
            if (S && (E[0] !== S[0] || E[1] !== S[1]))
                return null;
            S = E, x.push({ origin: [N[m] - z * f + M * d, N[m + 1] - M * f - z * d], scale: A, angleDegrees: Math.atan2(M, z) * 180 / Math.PI });
        }
        return { cell: [c, u], forms: x };
    }
    function Ga(e, i = e.authoring?.warps?.[0]) {
        if (!i || !e.authoring?.warps?.includes(i))
            return null;
        const s = e.meshes.filter(u => i.meshIds.includes(u.id));
        if (s.length === 0 || s.length !== new Set(i.meshIds).size || !ks(i.axes, i.forms.length, e) || e.authoring?.swings?.some(u => u.warpId === i.id) || e.authoring?.warps?.some(u => u.id !== i.id && u.meshIds.some(f => i.meshIds.includes(f))))
            return null;
        const o = [];
        for (const u of s) {
            const f = e.rotations.find(I => I.id === u.parentId);
            if (e.authoring?.skins?.some(I => I.meshId === u.id) || !f || f.parentId !== null || !Number.isFinite(f.degreesPerUnit) || f.angleParameterId !== null && !e.parameters.some(I => I.id === f.angleParameterId) || !ks(u.grid.axes.map(I => ({ parameterId: I.parameterId, keys: Array.from(I.keys) })), u.forms.length, e))
                return null;
            const d = e.parameters.find(I => I.id === f.angleParameterId);
            if (d && (![d.min, d.max].every(Number.isFinite) || ![d.min, d.max].every(I => Number.isFinite(Math.fround(f.transform.angleDegrees + f.degreesPerUnit * I)))))
                return null;
            let m = 0;
            for (const I of u.forms) {
                if (I.length !== u.forms[0].length || !I.every(Number.isFinite))
                    return null;
                for (let T = 0; T < I.length; T += 2)
                    m = Math.max(m, Math.hypot(I[T], I[T + 1]));
            }
            const k = [f.transform];
            let S = 0, x = 1 / 0, N = -1 / 0, z = 1 / 0, M = -1 / 0;
            for (const I of [f.transform, ...k])
                if (I.flipX || I.flipY || I.scale <= 0 || ![I.angleDegrees, I.scale, I.ox, I.oy].every(T => Number.isFinite(Math.fround(T))))
                    return null;
            for (const I of k)
                S = Math.max(S, I.scale), x = Math.min(x, I.ox), N = Math.max(N, I.ox), z = Math.min(z, I.oy), M = Math.max(M, I.oy);
            const A = [(x + N) / 2, (z + M) / 2], E = m * S + Math.hypot(N - x, M - z) / 2, D = 1e-5 * Math.max(1, E, Math.abs(A[0]), Math.abs(A[1]));
            o.push({ center: A, radius: E + D });
        }
        const n = o[0].center, r = Math.max(...o.map(u => u.radius + Math.hypot(u.center[0] - n[0], u.center[1] - n[1]))), a = Va(i, n, r);
        if (!a)
            return null;
        const l = { ...i, cols: 1, rows: 1, forms: a.forms.map(({ origin: [u, f], scale: d, angleDegrees: m }) => { const k = m * Math.PI / 180, S = d * Math.cos(k), x = d * Math.sin(k), [N, z, M, A] = i.bounds; return [[N, z], [N + M, z], [N, z + A], [N + M, z + A]].flatMap(([E, D]) => [S * E - x * D + u, x * E + S * D + f]); }) }, h = { ...e, authoring: { ...e.authoring, warps: e.authoring.warps.map(u => u.id === i.id ? l : u) } }, c = yn(h);
        return c?.some(u => u.warp.id === i.id) ? { replacementWarp: l, document: h, plan: c, certificate: a, inputBounds: { center: n, radius: r } } : null;
    }
    function ks(e, i, s) {
        const o = new Set;
        let n = 1;
        for (const r of e) {
            if (o.has(r.parameterId) || !s.parameters.some(a => a.id === r.parameterId) || r.keys.length === 0 || r.keys.some((a, l) => !Number.isFinite(a) || l > 0 && a <= r.keys[l - 1]))
                return !1;
            o.add(r.parameterId), n *= r.keys.length;
        }
        return i === n;
    }
    function Ha(e, i, s, o, n, r = e, a = 1, l = 1) {
        if (o.version !== 1 || e.length !== (i + 1) * (s + 1) * 2 || n.length !== o.segments || r.length % 2 || a <= 0 || l <= 0)
            throw new RangeError("Invalid native Swing geometry");
        if (n.every(K => K === 0))
            return [...r];
        const h = (K, ue) => [e[(K * (s + 1) + ue) * 2] * a, e[(K * (s + 1) + ue) * 2 + 1] * l], c = (K, ue) => [(K[0] + ue[0]) / 2, (K[1] + ue[1]) / 2], u = c(h(0, 0), h(0, s)), f = c(h(i, 0), h(i, s)), d = c(h(0, 0), h(i, 0)), m = c(h(0, s), h(i, s)), k = o.fulcrum === "TOP" || o.fulcrum === "BOTTOM", [S, x] = o.fulcrum === "TOP" ? [u, f] : o.fulcrum === "BOTTOM" ? [f, u] : o.fulcrum === "LEFT" ? [d, m] : [m, d], N = x[0] - S[0], z = x[1] - S[1], M = Math.max(1e-4, Math.hypot(N, z)), A = k ? m[0] - d[0] : f[0] - u[0], E = k ? m[1] - d[1] : f[1] - u[1], D = -z * A + N * E < 0 ? -1 : 1, I = o.placement.tilt * Math.PI / 180, T = N / M * Math.cos(I) - D * z / M * Math.sin(I), W = z / M * Math.cos(I) + D * N / M * Math.sin(I), P = o.kind === "LATERAL" ? m[0] - d[0] : f[0] - u[0], p = o.kind === "LATERAL" ? m[1] - d[1] : f[1] - u[1], _ = -W * P + T * p < 0 ? -1 : 1, C = -W * _, V = T * _, Z = Math.max(1e-4, k ? Math.hypot(m[0] - d[0], m[1] - d[1]) : Math.hypot(f[0] - u[0], f[1] - u[1])), Y = S[0] + N * o.placement.x - D * z / M * Z * o.placement.y, oe = S[1] + z * o.placement.x + D * N / M * Z * o.placement.y, re = o.segments, ne = 1 + 3 * o.softness, me = (K, ue) => Math.max(0, Math.min(1, (K - ue / re) * re)) ** ne, ae = K => n.reduce((ue, pe, de) => ue + pe * (o.flip ? -1 : 1) * me(K, de), 0) / re, ve = K => {
            let ue = 0;
            for (let pe = 0; pe < 128; pe++) {
                let de = 0;
                for (let t = 0; t < re; t++)
                    de += me((pe + .5) / 128, t) / re;
                ue += Math.sin(K * de);
            }
            return ue / 128;
        };
        let we = 0, Fe = 0, be = 0, xe = 0;
        if (o.magnitude > 0)
            for (let K = 0; K <= 3.2; K += .02) {
                const ue = ve(K);
                if (ue >= o.magnitude) {
                    Fe = K;
                    break;
                }
                ue > xe && (xe = ue, be = K), we = K;
            }
        if (Fe)
            for (let K = 0; K < 24; K++) {
                const ue = (we + Fe) / 2;
                ve(ue) < o.magnitude ? we = ue : Fe = ue;
            }
        const Ae = Fe ? (we + Fe) / 2 : be, De = [], Le = [];
        let se = 1;
        for (let K = 0; K < r.length; K += 2) {
            const ue = r[K] * a - Y, pe = r[K + 1] * l - oe;
            De.push(ue * T + pe * W), Le.push(ue * C + pe * V), se = Math.max(se, De.at(-1) / M);
        }
        const ge = se / 256, Oe = [0], Ee = [0], Me = [];
        for (let K = 0; K <= 256; K++)
            Me.push(Ae * ae(K * ge));
        for (let K = 1; K <= 256; K++) {
            const ue = Ae * ae((K - .5) * ge);
            Oe.push(Oe[K - 1] + ge * Math.cos(ue)), Ee.push(Ee[K - 1] + ge * Math.sin(ue));
        }
        const Pe = o.kind === "LATERAL" ? k : !k, U = T * P + W * p < 0 ? -1 : 1, $ = [...r];
        return De.forEach((K, ue) => {
            const pe = K / M;
            if (pe <= 0)
                return;
            let de, t;
            if (Pe) {
                const y = Math.min(256, pe / ge), b = Math.min(255, Math.floor(y)), O = y - b, B = (Me[b] + (Me[b + 1] - Me[b]) * O) * (1 - o.parallel), J = ae(pe), ce = Le[ue] * (1 + o.zoom * Math.abs(J));
                de = (Oe[b] + (Oe[b + 1] - Oe[b]) * O) * M - ce * Math.sin(B) - o.lift * M * J * J, t = (Ee[b] + (Ee[b + 1] - Ee[b]) * O) * M + ce * Math.cos(B);
            }
            else {
                const y = .00390625, b = Math.max(0, pe - y), O = U * o.magnitude * (ae(pe + y) - ae(b)) / (pe + y - b);
                de = K + U * o.magnitude * ae(pe) * M, t = Le[ue] / Math.sqrt(Math.max(.2, 1 + O)) * (1 + o.zoom * Math.abs(ae(pe)));
            }
            $[ue * 2] = (Y + T * de + C * t) / a, $[ue * 2 + 1] = (oe + W * de + V * t) / l;
        }), $;
    }
    function $a(e, i, s) {
        const o = e.authoring, n = o?.warps ?? [];
        for (const r of i) {
            const a = n.filter(h => h.meshIds.includes(r.id));
            let l = a.find(h => !a.some(c => c.parentId === h.id));
            for (; l;) {
                const h = xt(Qe(l.axes), l.forms.map(x => Float32Array.from(x)), s);
                if (!h)
                    throw new RangeError("Missing warp form");
                const c = Array.from(h), u = [...o?.swings?.filter(x => x.warpId === l.id) ?? []], f = x => x.swingNative && (x.swingNative.shape.fulcrum === "TOP" || x.swingNative.shape.fulcrum === "BOTTOM") == (x.swingNative.shape.kind === "LATERAL") ? 1 : 0;
                u.sort((x, N) => f(x) - f(N));
                for (const x of u) {
                    if (x.swingNative) {
                        const A = x.swingNative, E = A.parameterIds.map(I => { const T = e.parameters.find(P => P.id === I), W = s[I] ?? T.defaultValue; return W >= T.defaultValue ? (W - T.defaultValue) / (T.max - T.defaultValue || 1) : (W - T.defaultValue) / (T.defaultValue - T.min || 1); }), D = Ha(c, l.rows, l.cols, A.shape, E, Array.from(h), A.scale[0], A.scale[1]);
                        h.set(D);
                        continue;
                    }
                    const N = e.parameters.find(A => A.id === x.parameterId), z = s[N.id] ?? N.defaultValue, M = z >= N.defaultValue ? (z - N.defaultValue) / (N.max - N.defaultValue || 1) : (z - N.defaultValue) / (N.defaultValue - N.min || 1);
                    for (let A = 0; A < h.length; A += 2) {
                        const E = Math.floor(A / 2 / (l.cols + 1)) / l.rows;
                        h[A + (x.axis === "x" ? 0 : 1)] = h[A + (x.axis === "x" ? 0 : 1)] + M * x.amplitude * E;
                    }
                }
                const [d, m, k, S] = l.bounds;
                for (let x = 0; x < r.positions.length; x += 2) {
                    const N = (r.positions[x] - d) / k, z = (r.positions[x + 1] - m) / S;
                    xi(h, l.cols, l.rows, l.bilinear, N, z, r.positions, x) || Ai(h, l.cols, l.rows, N, z, r.positions, x);
                }
                l = n.find(x => x.id === l.parentId);
            }
        }
        for (const r of o?.glues ?? []) {
            const a = i.find(c => c.id === r.meshA), l = i.find(c => c.id === r.meshB);
            if (!a || !l)
                continue;
            const h = la(e, r.id, s);
            for (const c of r.pairs)
                for (let u = 0; u < 2; u++) {
                    const f = c.a * 2 + u, d = c.b * 2 + u, m = a.positions[f], k = l.positions[d];
                    a.positions[f] = m + (k - m) * c.weightA * h, l.positions[d] = k + (m - k) * c.weightB * h;
                }
        }
    }
    function Ss(e, i) {
        qe(e);
        const s = {};
        for (const l of e.parameters) {
            const h = i[l.id] ?? l.defaultValue;
            if (!Number.isFinite(h))
                throw new RangeError("Invalid parameter input");
            s[l.id] = Math.fround(Math.min(l.max, Math.max(l.min, h)));
        }
        const o = ds(e, s), n = new Map(e.rotations.map(l => [l.id, l])), r = [...e.meshes].sort((l, h) => jt(e, l.id, s).drawOrder - jt(e, h.id, s).drawOrder).flatMap(l => {
            const h = it(e, { kind: "mesh", id: l.id })?.positions, c = h ? Float32Array.from(h) : xt(l.grid, l.forms, s);
            if (!c)
                return [];
            const u = Qt(e, { kind: "mesh", id: l.id }, s).positions;
            if (u)
                for (let S = 0; S < c.length; S++)
                    c[S] = c[S] + u[S];
            const f = [];
            let d = l.parentId;
            for (; d !== null;) {
                const S = n.get(d);
                f.push(ms({ ...S.transform, angleDegrees: Math.fround(S.transform.angleDegrees + Math.fround((S.angleParameterId === null ? 0 : s[S.angleParameterId]) * S.degreesPerUnit)) })), d = S.parentId;
            }
            let m = en;
            for (const S of f)
                m = Hn([S.c12, S.c14, S.c15, S.c13, S.ox, S.oy], m);
            const k = [];
            for (let S = 0; S < c.length; S += 2) {
                const x = Hn(fs(e, l.id, S / 2, o, s), m);
                k.push(x);
                const N = cs(x, c[S], c[S + 1]);
                c[S] = N[0], c[S + 1] = N[1];
            }
            if (c.some(S => !Number.isFinite(S)))
                throw new RangeError("Deformation overflow");
            return [{ id: l.id, positions: c, indices: l.indices, chain: f, vertexTransforms: k }];
        }), a = Ca(e, s);
        for (const l of r) {
            const h = a.find(c => c.id === l.id);
            h && (l.positions = h.positions);
        }
        return $a(e, r, s), r;
    }
    async function Wa(e, i = {}) {
        if (qe(e), e.p1Effects || e.authoring?.parameterSprings?.length)
            throw new RangeError("A2DR runtime does not yet support dynamic physics");
        if (e.rigPhysics && i.geometry && i.geometry !== "legacy")
            throw new RangeError("Kotlin physics requires legacy runtime capability");
        const s = !!e.authoring?.swings?.some(u => u.swingNative);
        if (s && i.geometry && i.geometry !== "legacy")
            throw new RangeError("Native Swing requires executable legacy capability");
        let o = s || !!e.rigPhysics || !e.authoring?.nativeCascade && i.geometry === "legacy", n;
        try {
            if (o)
                throw new RangeError("Explicit legacy runtime");
            n = await sn(e, i);
        }
        catch (u) {
            if (e.authoring?.nativeCascade || i.geometry !== void 0 && !o)
                throw u;
            Hr(e), o = !0, n = await sn({ ...e, rotations: [], meshes: e.meshes.map(f => ({ ...f, parentId: null })), authoring: void 0 }, i);
        }
        const r = await ut(ht(n).zip), a = JSON.parse(new TextDecoder().decode(r.get("model.json")));
        o && (a.extensions = { ...a.extensions, [Pt]: Hr(e) }, a.requires = [Pt, ...e.rigPhysics ? ["web.kotlin-physics-v1"] : [], ...s ? ["web.kotlin-swing-v1"] : []]);
        const l = Math.max(1, (e.authoring?.canvas.height ?? 512) / 2);
        (a.parts.some(u => u.composite?.maskedBy?.length) || (e.authoring?.parts?.filter(u => u.offscreen && u.composite?.maskedBy?.length).length ?? 0) > 1 && a.drawables.some(u => u.maskedBy?.length)) && wi(a, l), r.set("model.json", new TextEncoder().encode(JSON.stringify(a)));
        const h = JSON.parse(new TextDecoder().decode(r.get("manifest.json")));
        h.files = await Promise.all([...r].filter(([u]) => u !== "manifest.json").map(async ([u, f]) => ({ path: u, bytes: f.length, sha256: await rt(f) }))), r.set("manifest.json", new TextEncoder().encode(JSON.stringify(h)));
        const c = It(vt(r), "A2DR");
        if (i.onReport) {
            const u = r.get("lowering.json"), f = u ? JSON.parse(new TextDecoder().decode(u)) : void 0;
            i.onReport({ mode: o ? "legacy" : f?.fidelity?.mode === "sampled" ? "sampled" : f?.fidelity?.nativeGeometry === !0 ? "native" : "unreported", reasons: !o && Array.isArray(f?.fidelity?.reasons) ? f.fidelity.reasons : [], requiredCapabilities: a.requires ?? [] });
        }
        return c;
    }
    async function sn(e, i = {}) {
        if (qe(e), e.authoring?.parts?.some(se => se.composite?.color === "Additive"))
            throw new RangeError("SDK rig schema cannot distinguish generic Additive from legacy ADD; save A2DW");
        if (!e.authoring?.nativeCascade && e.authoring?.objectBlendShapes?.length && e.authoring?.warps?.length) {
            if (i.geometry === "sampled")
                throw new RangeError("Legacy warp morphs require exact native geometry");
            return sn(await fa(e, se => sn(se, { ...i, preserveWarpLocals: !yn(se) })), i);
        }
        if ((e.authoring?.objectBlendShapes?.length || e.authoring?.objectChannelOverrides?.length) && !e.authoring.nativeCascade) {
            const se = await sn(ls(e), i), ge = await ut(ht(se).zip);
            ge.set("source/document.a2dw", await $n({ projectId: "runtime-source", history: { past: [], present: e, future: [] } }));
            const Oe = JSON.parse(new TextDecoder().decode(ge.get("manifest.json")));
            return Oe.files = await Promise.all([...ge].filter(([Ee]) => Ee !== "manifest.json").map(async ([Ee, Me]) => ({ path: Ee, bytes: Me.length, sha256: await rt(Me) }))), ge.set("manifest.json", new TextEncoder().encode(JSON.stringify(Oe))), It(vt(ge), "A2DR");
        }
        if (e.authoring?.nativeCascade)
            return ja(e, { ...i, geometry: i.geometry === "legacy" ? "native" : i.geometry }, sn);
        const s = e, o = i.geometry !== "sampled" ? Ba(e) : null;
        o && (e = o, qe(e));
        const n = i.geometry !== "sampled" ? Na(e) : null;
        n && (e = n, qe(e));
        const r = i.geometry !== "sampled" ? Jr(e) : null;
        r && (e = r, qe(e));
        const a = i.geometry !== "sampled" ? za(e) : null;
        a && (e = a, qe(e));
        const l = i.geometry !== "sampled" ? tn(e) : null;
        l && (e = l, qe(e));
        const h = i.geometry !== "sampled" ? Kr(e) : null;
        h && (e = h, qe(e));
        const c = i.geometry !== "sampled" ? Ln(e) : null;
        c && (e = c, qe(e));
        const u = i.geometry !== "sampled" ? Kt(e) : null;
        u && (e = u, qe(e));
        const f = i.geometry !== "sampled" ? as(e) : null;
        f?.document && (e = f.document);
        const d = i.geometry !== "sampled" ? Ga(e) : null;
        d && (e = d.document);
        const m = i.geometry !== "sampled" && !i.preserveWarpLocals ? yn(e) : null;
        if (!e.meshes.length)
            throw new RangeError("A2DR requires a drawable");
        if (e.p1Effects || e.authoring?.parameterSprings?.length)
            throw new RangeError("A2DR 1.1-rig lowering does not yet support dynamic physics");
        const k = new Map, S = se => {
            const ge = k.get(se);
            if (ge !== void 0)
                return ge;
            const Oe = e.authoring.bones.find(Me => Me.id === se), Ee = JSON.stringify([Oe.parentId === null ? null : S(Oe.parentId), Oe.parameterId, Oe.direction, Oe.head]);
            return k.set(se, Ee), Ee;
        }, x = se => {
            const ge = e.authoring?.skins?.find(Me => Me.meshId === se);
            if (!ge)
                return e.authoring?.bones.find(Me => Me.drawableIds.includes(se))?.id ?? null;
            if (ge.mode === "joint-angle")
                return;
            let Oe, Ee = !1;
            for (const Me of ge.vertices) {
                const Pe = Me.reduce((U, $) => U + $.weight, 0);
                if (!Number.isFinite(Pe))
                    return;
                if (Pe <= 1e-12) {
                    Ee = !0;
                    continue;
                }
                for (const U of Me)
                    if (!(U.weight <= 0) && (Oe ??= U.boneId, S(U.boneId) !== S(Oe)))
                        return;
            }
            return Oe ? Ee ? void 0 : Oe : null;
        }, N = i.geometry !== "sampled" && (!e.authoring?.warps?.length || !!m) && e.meshes.every(se => x(se.id) !== void 0) && (!e.rotations.length || !e.meshes.some(se => x(se.id))), z = "__runtime_bone_";
        if (N && e.rotations.some(se => se.id.startsWith(z)))
            throw new RangeError("Reserved runtime bone id");
        const M = !e.authoring?.swings?.some(se => se.swingNative) && !m && i.geometry !== "sampled" && e.rotations.every(se => se.angleParameterId === null) && !e.authoring?.skins?.length && !e.authoring?.bones.length && (e.authoring?.warps?.length ?? 0) > 0 && e.authoring.warps.every(se => se.parentId === null), A = i.geometry !== "sampled" && N && (!e.authoring?.warps?.length || !!m), E = { nativeGeometry: A || M, mode: h ? "native-styled-skin" : r ? "native-dynamic-similarity-skin-warp" : c ? "native-mixed-skin" : a ? "native-static-similarity-skin-warp" : l ? "native-joint-angle-skin" : u ? "native-linear-skin-glue" : m ? "native-similarity-warp-rotation" : M ? f?.document ? "native-composed-warp" : "native-warp" : A ? "native-rotation-skin-glue" : "sampled", reasons: [] };
        if (E.nativeGeometry || ((e.authoring?.warps?.length ?? 0) > 0 && e.rotations.length && E.reasons.push("warp/rotation coordinate composition not yet represented losslessly"), e.authoring?.warps?.some(se => se.parentId !== null) && E.reasons.push(f?.reason ?? "nested non-affine warp coordinate convention not yet matched"), e.meshes.some(se => x(se.id) === void 0) && E.reasons.push("multi-influence or per-vertex mixed skin has no verified native representation"), e.rotations.length && e.meshes.some(se => x(se.id)) && E.reasons.push("rigid skin plus independent rotation composition not yet matched"), E.reasons.length || E.reasons.push("explicit sampled geometry requested")), i.requireLossless && !E.nativeGeometry)
            throw new RangeError("Lossless A2DR unavailable: " + E.reasons.join("; "));
        const D = se => {
            let ge = 1, Oe = 1;
            for (; se !== null;) {
                const Ee = e.rotations.find(Me => Me.id === se);
                Ee.transform.flipX && (ge = -ge), Ee.transform.flipY && (Oe = -Oe), se = Ee.parentId;
            }
            return [ge, Oe];
        }, I = A || M ? { ...e, rotations: M ? e.rotations : [], authoring: e.authoring ? { ...e.authoring, glues: [], bones: N ? [] : e.authoring.bones, skins: N ? [] : e.authoring.skins, warps: M || m ? [] : e.authoring.warps, swings: M ? [] : e.authoring.swings } : void 0, meshes: e.meshes.map(se => { const [ge, Oe] = A ? D(se.parentId) : [1, 1], Ee = N ? e.authoring?.bones.find(Me => Me.id === x(se.id)) : void 0; return { ...se, parentId: M ? se.parentId : null, forms: se.forms.map(Me => Float32Array.from(Me, (Pe, U) => (Pe - (Ee?.head[U % 2] ?? 0)) * (U % 2 ? Oe : ge))) }; }) } : e, T = new Set;
        for (const se of e.meshes)
            for (const ge of se.grid.axes)
                T.add(ge.parameterId);
        for (const se of A || M ? [] : e.rotations)
            se.angleParameterId && T.add(se.angleParameterId);
        for (const se of N ? [] : e.authoring?.bones ?? [])
            T.add(se.parameterId);
        for (const se of M || m ? [] : e.authoring?.warps ?? [])
            for (const ge of se.axes)
                T.add(ge.parameterId);
        for (const se of M ? [] : e.authoring?.swings ?? [])
            T.add(se.parameterId), se.swingNative?.parameterIds.forEach(ge => T.add(ge));
        for (const se of [...e.authoring?.appearanceForms ?? [], ...e.authoring?.partForms ?? []])
            for (const ge of se.axes)
                T.add(ge.parameterId);
        const W = e.parameters.filter(se => T.has(se.id)).map(se => {
            const ge = new Set([se.min, se.defaultValue, se.max]);
            for (const Oe of e.meshes)
                for (const Ee of Oe.grid.axes)
                    if (Ee.parameterId === se.id)
                        for (const Me of Ee.keys)
                            ge.add(Me);
            for (const Oe of [...e.authoring?.warps ?? [], ...e.authoring?.appearanceForms ?? [], ...e.authoring?.partForms ?? []])
                for (const Ee of Oe.axes)
                    if (Ee.parameterId === se.id)
                        for (const Me of Ee.keys)
                            ge.add(Me);
            return { parameterId: se.id, keys: [...ge].sort((Oe, Ee) => Oe - Ee) };
        }), P = W.reduce((se, ge) => se * ge.keys.length, 1);
        if (W.length > 4 || P > 256 || P * e.meshes.reduce((se, ge) => se + ge.forms[0].length, 0) > 2e6)
            throw new RangeError("A2DR sampled runtime budget: at most 4 axes/256 forms/2M coordinates");
        const p = new Map, _ = [];
        for (const se of e.textures ?? []) {
            const ge = `textures/${_.length}.png`;
            p.set(ge, await pi(se.width, se.height, se.rgba)), _.push({ id: se.id, path: ge });
        }
        const C = "__a2dr_solid";
        if (e.textures?.some(se => se.id === C))
            throw new RangeError("Reserved runtime texture id");
        if (e.meshes.some(se => !se.textureId)) {
            const se = `textures/${_.length}.png`;
            p.set(se, await pi(1, 1, Uint8Array.of(51, 204, 153, 255))), _.push({ id: C, path: se });
        }
        const V = Object.fromEntries(e.parameters.map(se => [se.id, se.defaultValue])), Z = Ss(I, V), Y = Array.from({ length: P }, (se, ge) => { let Oe = ge; const Ee = W.map(Pe => { const U = Oe % Pe.keys.length; return Oe = Math.floor(Oe / Pe.keys.length), U; }), Me = { ...V }; return W.forEach((Pe, U) => { Me[Pe.parameterId] = Pe.keys[Ee[U]]; }), { coordinate: Ee, pose: Me, meshes: Ss(I, Me) }; }), oe = e.authoring?.parts ?? [], re = se => {
            for (; se !== null;) {
                const ge = oe.find(Oe => Oe.id === se);
                if (ge.offscreen)
                    return se;
                se = ge.parentId;
            }
            return null;
        }, ne = oe.filter(se => se.offscreen || se.groupMode !== void 0).map(se => {
            const ge = se.groupMode !== void 0 ? se.parentId : re(se.parentId);
            return { id: se.id, parentId: ge, groupMode: se.groupMode ?? "isolated", ...se.enabled !== void 0 ? { enabled: se.enabled } : {}, visible: se.visible, composite: { maskedBy: se.composite?.maskedBy ?? [], invertMask: se.composite?.invertMask ?? !1, colorComposition: se.composite ? { Normal: "NORMAL", AdditivePremultiplied: "ADD", MultiplyPremultiplied: "MULTIPLY", Additive: "ADD", AdditiveGlow: "ADD_GLOW", Darken: "DARKEN", Multiply: "MULTIPLY_53", ColorBurn: "COLOR_BURN", LinearBurn: "LINEAR_BURN", Lighten: "LIGHTEN", Screen: "SCREEN", ColorDodge: "COLOR_DODGE", Overlay: "OVERLAY", SoftLight: "SOFT_LIGHT", HardLight: "HARD_LIGHT", LinearLight: "LINEAR_LIGHT", Hue: "HUE", Color: "COLOR" }[se.composite.color] : "NORMAL", alphaComposition: se.composite ? { Over: "OVER", Atop: "ATOP", Out: "OUT", Conjoint: "CONJOINT", Disjoint: "DISJOINT" }[se.composite.alpha] : "OVER" }, grid: { axes: W, cells: Y.map(Oe => {
                        const Ee = Ua(e, se.id, Oe.pose, ge ?? void 0), Me = e.meshes.filter(Pe => {
                            let U = e.authoring?.appearances?.find($ => $.meshId === Pe.id)?.partId ?? null;
                            for (; U !== null;) {
                                if (U === se.id)
                                    return !0;
                                U = oe.find($ => $.id === U).parentId;
                            }
                            return !1;
                        }).map(Pe => jt(e, Pe.id, Oe.pose).drawOrder);
                        return { coordinate: Oe.coordinate, form: { drawOrder: se.drawOrder ?? (Me.length ? Math.min(...Me) : 0), opacity: Ee.visible ? Ee.opacity : 0, multiplyColor: [...Ee.multiply, 1], screenColor: [...Ee.screen, 0] } };
                    }) } };
        }), me = N ? e.meshes.flatMap(se => {
            const ge = x(se.id);
            if (!ge)
                return [];
            const Oe = [];
            let Ee = ge;
            for (; Ee !== null;) {
                const U = e.authoring.bones.find($ => $.id === Ee);
                Oe.unshift(U), Ee = U.parentId;
            }
            const [Me, Pe] = D(se.parentId);
            return Oe.map((U, $) => { const K = e.parameters.find(pe => pe.id === U.parameterId), ue = [...new Set([K.min, K.defaultValue, K.max, ...[U.minAngle / U.direction, U.maxAngle / U.direction].filter(pe => pe >= K.min && pe <= K.max)])].sort((pe, de) => pe - de); return { id: `${z}${se.id}_${U.id}`, type: "rotation", parentId: $ ? `${z}${se.id}_${Oe[$ - 1].id}` : se.parentId, partId: null, baseAngle: 0, visible: !0, enabled: !0, grid: { axes: [{ parameterId: K.id, keys: ue }], cells: ue.map((pe, de) => { const t = Math.max(U.minAngle, Math.min(U.maxAngle, pe * U.direction)), y = $ ? Oe[$ - 1].head : [0, 0]; return { coordinate: [de], form: { opacity: 1, angleDegrees: -t * Me * Pe, origin: [(U.head[0] - y[0]) * Me, -(U.head[1] - y[1]) * Pe], scale: 1, reflectX: !1, reflectY: !1 } }; }) } }; });
        }) : [], ae = A ? e.rotations.map(se => { const ge = e.parameters.find(Pe => Pe.id === se.angleParameterId), [Oe, Ee] = D(se.parentId), Me = ge ? [...new Set([ge.min, ge.defaultValue, ge.max])].sort((Pe, U) => Pe - U) : []; return { id: se.id, type: "rotation", parentId: se.parentId, partId: null, baseAngle: 0, visible: !0, enabled: !0, grid: { axes: ge ? [{ parameterId: ge.id, keys: Me }] : [], cells: (ge ? Me : [0]).map((Pe, U) => ({ coordinate: ge ? [U] : [], form: { opacity: 1, angleDegrees: -(se.transform.angleDegrees + Pe * (ge ? se.degreesPerUnit : 0)) * Oe * Ee, origin: [se.transform.ox * Oe, -se.transform.oy * Ee], scale: se.transform.scale, reflectX: !1, reflectY: !1 } })) } }; }) : [], ve = new Map, we = [];
        if (m && A) {
            const se = new Set([...e.rotations.map(Ee => Ee.id), ...e.meshes.map(Ee => Ee.id), ...e.authoring.warps.map(Ee => Ee.id)]);
            let ge = 0;
            const Oe = () => {
                let Ee;
                do
                    Ee = `__similarity_${ge++}`;
                while (se.has(Ee));
                return se.add(Ee), Ee;
            };
            for (const Ee of e.meshes) {
                const Me = m.filter(({ warp: pe }) => pe.meshIds.includes(Ee.id));
                let Pe = Me.find(({ warp: pe }) => !Me.some(de => de.warp.parentId === pe.id));
                const U = [];
                for (; Pe;)
                    U.push(Pe), Pe = m.find(pe => pe.warp.id === Pe.warp.parentId);
                let $ = null;
                for (const { warp: pe, forms: de } of U.reverse()) {
                    const t = Oe();
                    we.push({ id: t, parentId: $, type: "rotation", partId: null, baseAngle: 0, visible: !0, enabled: !0, grid: { axes: pe.axes.map(y => ({ ...y, keys: [...y.keys] })), cells: de.map((y, b) => {
                                const O = Array(pe.axes.length).fill(0);
                                for (let B = 0; B < pe.axes.length; B++)
                                    O[B] = b % pe.axes[B].keys.length, b = Math.floor(b / pe.axes[B].keys.length);
                                return { coordinate: O, form: { opacity: 1, angleDegrees: -y.angle, origin: [y.origin[0], -y.origin[1]], scale: y.scale, reflectX: !1, reflectY: !1 } };
                            }) } }), $ = t;
                }
                const K = [];
                let ue = ae.find(pe => pe.id === Ee.parentId);
                for (; ue;)
                    K.push(ue), ue = ae.find(pe => pe.id === ue.parentId);
                for (const pe of K.reverse()) {
                    const de = Oe();
                    we.push({ ...pe, id: de, parentId: $ }), $ = de;
                }
                ve.set(Ee.id, $);
            }
        }
        const Fe = e.meshes.map(se => { const ge = M ? e.authoring?.warps?.find(K => K.meshIds.includes(se.id) && !e.authoring?.warps?.some(ue => ue.meshIds.includes(se.id) && ue.parentId === K.id)) : void 0, Oe = (K, ue) => ge ? (K - ge.bounds[ue % 2]) / ge.bounds[2 + ue % 2] : ue % 2 ? -K : K, Ee = (K, ue) => ge ? K / ge.bounds[2 + ue % 2] : K * (ue % 2 ? -1 : 1), Me = Z.find(K => K.id === se.id).positions, Pe = re(e.authoring?.appearances?.find(K => K.meshId === se.id)?.partId ?? null), U = xr(e, se.id), $ = _r(e, se.id); return { id: se.id, parentId: m ? ve.get(se.id) ?? null : ge?.id ?? (A ? x(se.id) ? `${z}${se.id}_${x(se.id)}` : se.parentId : null), partId: oe.some(K => K.groupMode !== void 0) ? e.authoring?.appearances?.find(K => K.meshId === se.id)?.partId ?? Pe : Pe, textureId: se.textureId ?? C, visible: U.visible, positions: Array.from(Me, Oe), indices: Array.from(se.indices, (K, ue) => ge || !$.culling ? K : se.indices[Math.floor(ue / 3) * 3 + [0, 2, 1][ue % 3]]), uvs: se.uvs ? Array.from(se.uvs) : Array(Me.length).fill(.5), maskedBy: $?.maskedBy ?? [], invertMask: $?.invert ?? !1, culling: $?.culling ?? !1, grid: { axes: W, cells: Y.map(K => { const ue = K.meshes.find(de => de.id === se.id), pe = jt(e, se.id, K.pose, Pe ?? void 0); return { coordinate: K.coordinate, form: { vertexOffsets: Array.from(ue.positions, (de, t) => Math.fround(Ee(de - Me[t], t))), opacity: pe.visible ? pe.opacity * U.opacity : 0, drawOrder: pe.drawOrder, multiplyColor: [...pe.multiply, 1], screenColor: [...pe.screen, 0] } }; }) }, colorComposition: jt(e, se.id, V).blend === "additive" ? "ADD" : jt(e, se.id, V).blend === "multiplicative" ? "MULTIPLY" : "NORMAL", alphaComposition: "OVER" }; }), be = M ? (e.authoring?.warps ?? []).map(se => ({ id: se.id, type: "warp", parentId: se.parentId, partId: null, rows: se.rows, columns: se.cols, bilinear: se.bilinear, visible: !0, enabled: !0, grid: (() => {
                const ge = new Map(se.axes.map(Pe => [Pe.parameterId, new Set(Pe.keys)])), Oe = e.authoring?.swings?.filter(Pe => Pe.warpId === se.id) ?? [];
                for (const Pe of Oe) {
                    const U = e.parameters.find(K => K.id === Pe.parameterId);
                    let $ = ge.get(U.id);
                    $ || ($ = new Set, ge.set(U.id, $)), $.add(U.min), $.add(U.defaultValue), $.add(U.max);
                }
                const Ee = [...ge].map(([Pe, U]) => ({ parameterId: Pe, keys: [...U].sort(($, K) => $ - K) })), Me = Qe(Ee);
                if (Ee.length > 4 || Me.cellCount > 256)
                    throw new RangeError("Native warp/swing grid budget");
                return { axes: Ee, cells: Array.from({ length: Me.cellCount }, (Pe, U) => {
                        let $ = U;
                        const K = { ...V }, ue = Ee.map(de => { const t = $ % de.keys.length; return $ = Math.floor($ / de.keys.length), K[de.parameterId] = de.keys[t], t; }), pe = xt(Qe(se.axes), se.forms.map(de => Float32Array.from(de)), K);
                        if (!pe)
                            throw new RangeError("Warp sampling hole");
                        for (const de of Oe) {
                            const t = e.parameters.find(O => O.id === de.parameterId), y = K[t.id], b = y >= t.defaultValue ? (y - t.defaultValue) / (t.max - t.defaultValue || 1) : (y - t.defaultValue) / (t.defaultValue - t.min || 1);
                            for (let O = 0; O < pe.length; O += 2) {
                                const B = O + (de.axis === "x" ? 0 : 1), J = Math.floor(O / 2 / (se.cols + 1)) / se.rows;
                                pe[B] = pe[B] + b * de.amplitude * J;
                            }
                        }
                        return { coordinate: ue, form: { controlPoints: Array.from(pe, (de, t) => { const y = e.authoring?.warps?.find(b => b.id === se.parentId); return y ? (de - y.bounds[t % 2]) / y.bounds[2 + t % 2] : t % 2 ? -de : de; }), opacity: 1 } };
                    }) };
            })() })) : [], xe = { runtimeSchemaVersion: "1.1-rig", canvas: { width: 2, height: 2, originX: 0, originY: 0, pixelsPerUnit: 1 }, parameters: e.parameters.map(se => ({ id: se.id, minimum: se.min, maximum: se.max, default: se.defaultValue, repeat: se.repeat ?? !1, type: se.kind === "blend_shape" ? "BLEND_SHAPE" : "NORMAL" })), parts: ne, deformers: [...m ? we : ae, ...me, ...be], glues: A || M ? (e.authoring?.glues ?? []).map(se => ({ id: se.id, meshA: se.meshA, meshB: se.meshB, pairs: se.pairs.map(ge => ({ indexA: ge.a, indexB: ge.b, weightA: ge.weightA, weightB: ge.weightB })), grid: { axes: [], cells: [{ coordinate: [], form: { intensity: se.intensity } }] } })) : [], drawables: Fe, resources: { textures: _, physics: { settings: [] }, motions: [], expressions: [] } };
        for (const [se, ge] of (e.authoring?.motions ?? []).entries()) {
            const Oe = `motions/${se}.motion3.json`;
            p.set(Oe, new TextEncoder().encode(JSON.stringify(qo({ ...ge, curves: ge.curves.map(Ee => Ee.keys.length === 1 ? { ...Ee, keys: [Ee.keys[0], { ...Ee.keys[0], time: Ee.keys[0].time < ge.duration ? ge.duration : 0 }].sort((Me, Pe) => Me.time - Pe.time) } : Ee) })))), xe.resources.motions.push({ id: ge.id, path: Oe });
        }
        const Ae = e.authoring?.expressions ?? [];
        for (const [se, ge] of Ae.entries()) {
            const Oe = `expressions/authored-${se}.exp3.json`;
            p.set(Oe, new TextEncoder().encode(Wo(ge, e))), xe.resources.expressions.push({ id: ge.id, path: Oe });
        }
        for (const [se, ge] of (e.authoring?.modelPresets ?? []).entries()) {
            if (Ae.some(Ee => Ee.id === ge.id))
                continue;
            const Oe = `expressions/${se}.exp3.json`;
            p.set(Oe, new TextEncoder().encode(JSON.stringify({ Type: "a2deditor Expression", FadeInTime: 0, FadeOutTime: 0, Parameters: Object.entries(ge.parameters).map(([Ee, Me]) => ({ Id: Ee, Value: Me, Blend: "Overwrite" })) }))), xe.resources.expressions.push({ id: ge.id, path: Oe });
        }
        const De = se => [...ne.filter(ge => ge.parentId === se).map(ge => ({ type: "part", id: ge.id })), ...Fe.filter(ge => ge.partId === se).map(ge => ({ type: "drawable", id: ge.id }))];
        for (const se of ne)
            Object.assign(se, { children: De(se.id) });
        Object.assign(xe, { rootChildren: De(null) }), p.set("model.json", new TextEncoder().encode(JSON.stringify(xe))), p.set("source/document.a2dw", await $n({ projectId: "runtime", history: { past: [], present: s, future: [] } })), p.set("lowering.json", new TextEncoder().encode(JSON.stringify({ contract: "web-evaluated-rig-v1", exactAtKeys: !0, betweenKeys: A || M ? M ? "native-warp/swing/local-mesh-interpolation" : "native-rotation/glue/local-mesh-interpolation" : "linear-approximation", fidelity: E, nativeRotation: A, nativeWarp: M, axes: W, source: "source/document.a2dw", coordinateConversion: "editor-y-up to Core source-y-down" })));
        const Le = await Promise.all([...p].map(async ([se, ge]) => ({ path: se, bytes: ge.length, sha256: await rt(ge) })));
        return p.set("manifest.json", new TextEncoder().encode(JSON.stringify({ format: Zt, version: 1, kind: "runtime", editable: !1, runtimeSchemaVersion: "1.1-rig", entry: "model.json", requiredFeatures: ["mesh.solid-v1"], files: Le }))), It(vt(p), "A2DR");
    }
    async function Xa(e) {
        const i = ht(e);
        if (i.kind !== "A2DR")
            throw new RangeError("Expected A2DR");
        const s = await ut(i.zip);
        if (s.has("runtime.json")) {
            if (JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(s.get("runtime.json"))).contract !== "a2dr-document-v1" || !s.has("document.a2dw"))
                throw new RangeError("Invalid legacy runtime snapshot");
            return (await Ri(s.get("document.a2dw"))).history.present;
        }
        const o = JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(s.get("manifest.json") ?? new Uint8Array));
        if (o.format !== "A2DEditor" && !Fn(o.format) || o.kind !== "runtime" || o.runtimeSchemaVersion !== "1.1-rig" || o.entry !== "model.json" || !Array.isArray(o.files))
            throw new RangeError("Invalid runtime manifest");
        const n = new Set;
        for (const l of o.files) {
            if (!l || typeof l.path != "string" || n.has(l.path) || !Number.isSafeInteger(l.bytes) || typeof l.sha256 != "string")
                throw new RangeError("Invalid runtime inventory");
            n.add(l.path);
            const h = s.get(l.path);
            if (!h || h.length !== l.bytes || await rt(h) !== l.sha256)
                throw new RangeError("Runtime file integrity mismatch");
        }
        if (n.size !== s.size - 1 || !n.has("model.json"))
            throw new RangeError("Runtime inventory mismatch");
        const r = JSON.parse(new TextDecoder().decode(s.get("model.json")));
        if (Wr(r), r.extensions?.[Pt])
            return $r(r.extensions[Pt]);
        const a = s.get("source/document.a2dw");
        return !a || !o.files.some(l => l.path === "source/document.a2dw") ? Zr(s) : (await Ri(a)).history.present;
    }
    async function _s(e) {
        const i = h => {
            const c = e.get(h);
            if (!c)
                throw new RangeError(`Missing workspace entry: ${h}`);
            return JSON.parse(new TextDecoder("utf-8", { fatal: !0 }).decode(c));
        }, s = i("manifest.json");
        if (s.kind !== "workspace" || s.editable !== !0 || s.version !== 1 || s.workspaceSchemaVersion !== li || s.runtimeSchemaVersion !== "1.1-rig" || s.entry !== "model.json" || !/^[a-zA-Z0-9-]{1,64}$/.test(s.projectId) || !Array.isArray(s.files) || s.files.length !== e.size - 1)
            throw new RangeError("Unsupported workspace manifest");
        const o = new Set;
        for (const h of s.files) {
            const c = e.get(h.path);
            if (!c || h.path === "manifest.json" || o.has(h.path) || c.length !== h.bytes || await rt(c) !== h.sha256)
                throw new RangeError("Workspace integrity mismatch");
            o.add(h.path);
        }
        const n = `workspace/${s.projectId}/`, r = i("workspace.json"), a = i(n + "HEAD.json");
        if (r.schema !== li || r.projectId !== s.projectId || !Number.isInteger(r.past) || r.past < 0 || !Number.isInteger(r.future) || r.future < 0 || r.past + r.future > 100 || a.nodeId !== String(r.past) || !Array.isArray(a.order) || a.order.length !== r.past + r.future + 1)
            throw new RangeError("Workspace history mismatch");
        const l = [];
        for (let h = 0; h < a.order.length; h++) {
            const c = `${n}history/snapshots/${h}.json`, u = i(`${n}history/nodes/${h}.json`);
            if (a.order[h] !== String(h) || u.id !== String(h) || u.parentId !== (h ? String(h - 1) : null) || u.snapshot !== c)
                throw new RangeError("Workspace node mismatch");
            const f = new Map([...e].filter(([m]) => (!m.startsWith("workspace/") || /[.]png$/i.test(m)) && !["manifest.json", "workspace.json"].includes(m)));
            if (f.set("model.json", e.get(c)), !f.get("model.json"))
                throw new RangeError("Missing workspace snapshot");
            const d = [];
            for (const [m, k] of f)
                d.push({ path: m, bytes: k.length, sha256: await rt(k) });
            f.set("manifest.json", new TextEncoder().encode(JSON.stringify({ format: "a2deditor", kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: "1.1-rig", entry: "model.json", requiredFeatures: s.requiredFeatures, files: d }))), l.push(await Xa(It(vt(f), "A2DR")));
        }
        return { projectId: s.projectId, history: { past: l.slice(0, r.past), present: l[r.past], future: l.slice(r.past + 1) } };
    }
    function xs(e, i) {
        if (Object.is(e, i))
            return !0;
        if (!e || !i || typeof e != "object" || typeof i != "object" || e.constructor !== i.constructor)
            return !1;
        if (ArrayBuffer.isView(e) && ArrayBuffer.isView(i)) {
            if (e.byteLength !== i.byteLength)
                return !1;
            const o = new Uint8Array(e.buffer, e.byteOffset, e.byteLength), n = new Uint8Array(i.buffer, i.byteOffset, i.byteLength);
            return o.every((r, a) => r === n[a]);
        }
        const s = Object.keys(e);
        return s.length === Object.keys(i).length && s.every(o => Object.hasOwn(i, o) && xs(Reflect.get(e, o), Reflect.get(i, o)));
    }
    async function qa(e, i) {
        const s = await ut(i), o = await _s(s);
        if (o.projectId !== e.projectId || !xs(o.history, e.history))
            return;
        const n = JSON.parse(new TextDecoder().decode(s.get("manifest.json")));
        return n.format = Zt, s.set("manifest.json", new TextEncoder().encode(JSON.stringify(n))), It(vt(s), "A2DW");
    }
    const Za = new TextEncoder, Et = new TextDecoder("utf-8", { fatal: !0 });
    function Ya(e) { return { projectId: crypto.randomUUID(), history: { past: [], present: e, future: [] } }; }
    function As(e) { return { ...e, authoring: void 0, deformPaths: void 0, viewAssets: void 0, materialLibrary: void 0, parameters: e.parameters.map(i => ({ id: i.id, min: i.min, max: i.max, defaultValue: i.defaultValue })) }; }
    function at(e) { return Za.encode(JSON.stringify(e)); }
    async function $n(e, i) {
        const { projectId: s } = e, o = e.journal;
        o && Es(o);
        const n = o ? { past: o.nodes.slice(0, o.nodes.findIndex(d => d.id === o.head)).map(d => d.document), present: o.nodes.find(d => d.id === o.head).document, future: o.nodes.slice(o.nodes.findIndex(d => d.id === o.head) + 1).map(d => d.document) } : e.history;
        for (const d of [...n.past, n.present, ...n.future])
            qe(d);
        if (!/^[a-zA-Z0-9-]{1,64}$/.test(s) || n.past.length + n.future.length > 100)
            throw new RangeError("Workspace ID/history budget");
        if (e.rigSourceZip && !o) {
            const d = await qa(e, e.rigSourceZip);
            if (d)
                return d;
        }
        const r = await ut(ht(await Tr(As(n.present))).zip), a = JSON.parse(Et.decode(r.get("manifest.json")));
        r.delete("manifest.json");
        const l = [...n.past, n.present, ...n.future], h = `workspace/${s}/`, c = n.past.length;
        for (let d = 0; d < l.length; d++) {
            const m = l[d].parameters.filter(S => S.kind !== void 0 || S.repeat !== void 0).map(S => ({ id: S.id, ...S.kind !== void 0 ? { kind: S.kind } : {}, ...S.repeat !== void 0 ? { repeat: S.repeat } : {} }));
            m.length && r.set(`${h}history/parameter-metadata/${d}.json`, at(m));
            const k = l[d].parameters.filter(S => S.name !== void 0).map(S => ({ id: S.id, name: S.name }));
            k.length && r.set(`${h}history/parameter-names/${d}.json`, at(k)), l[d].materialLibrary && r.set(`${h}history/materials/${d}.json`, at(l[d].materialLibrary)), l[d].viewAssets && r.set(`${h}history/view-assets/${d}.json`, at(l[d].viewAssets)), l[d].deformPaths && r.set(`${h}history/paths/${d}.json`, at(l[d].deformPaths)), l[d].rigPhysics && r.set(`${h}history/rig-physics/${d}.json`, at(l[d].rigPhysics)), l[d].authoring && r.set(`${h}history/authoring/${d}.json`, at(l[d].authoring)), r.set(`${h}history/snapshots/${d}.a2dr`, await Tr(As(l[d]))), r.set(`${h}history/nodes/${d}.json`, at({ id: String(d), parentId: d ? String(d - 1) : null, snapshot: `${h}history/snapshots/${d}.a2dr` }));
        }
        r.set(`${h}HEAD.json`, at({ nodeId: String(c), order: l.map((d, m) => String(m)) })), r.set("workspace.json", at({ schema: "web-p1-workspace-4", projectId: s, past: c, future: n.future.length })), o && r.set(`${h}branches.json`, at({ version: 1, head: o.head, nodes: o.nodes.map(d => ({ id: d.id, parent: d.parent, children: d.children, label: d.label })) }));
        const u = {};
        for (const [d, m] of [...r]) {
            if (!d.startsWith(`${h}history/snapshots/`))
                continue;
            const k = await ut(ht(m).zip);
            for (const [S, x] of k) {
                const N = `resources/${await rt(x)}`;
                u[`${d}/${S}`] = N, r.set(N, x);
            }
            r.delete(d);
        }
        r.set(`${h}resources.json`, at({ schema: "workspace-resources-1", entries: u }));
        const f = [];
        for (const [d, m] of r)
            f.push({ path: d, bytes: m.length, sha256: await rt(m) });
        return r.set("manifest.json", at({ format: Zt, kind: "workspace", editable: !0, version: 1, workspaceSchemaVersion: "web-p1-workspace-1", projectId: s, runtimeSchemaVersion: a.runtimeSchemaVersion, entry: "model.json", requiredFeatures: a.requiredFeatures, files: f })), It(vt(r), "A2DW");
    }
    async function Ri(e) {
        if (Cr(e) === "A2DR")
            throw new RangeError(Bo);
        const i = await ut(ht(e).zip), s = A => {
            const E = i.get(A);
            if (!E)
                throw new RangeError(`Missing workspace file: ${A}`);
            const D = Et.decode(E);
            if (D.length > 8 * 1024 * 1024)
                throw new RangeError("Workspace JSON budget");
            let I = 0, T = !1, W = !1;
            for (const P of D)
                if (T)
                    W ? W = !1 : P === "\\" ? W = !0 : P === '"' && (T = !1);
                else if (P === '"')
                    T = !0;
                else if (P === "{" || P === "[") {
                    if (++I > 32)
                        throw new RangeError("Workspace depth");
                }
                else
                    (P === "}" || P === "]") && I--;
            return JSON.parse(D);
        }, o = (A, E) => {
            if (Object.keys(A).sort().join("|") !== E.sort().join("|"))
                throw new RangeError("Unsupported workspace fields; refuse lossy load");
        }, n = s("manifest.json");
        if (n.workspaceSchemaVersion === li) {
            const A = ht(e).zip.slice();
            return { ...await _s(i), rigSourceZip: A };
        }
        if (o(n, ["format", "kind", "editable", "version", "workspaceSchemaVersion", "projectId", "runtimeSchemaVersion", "entry", "requiredFeatures", "files"]), n.format !== "A2DEditor" && !Fn(n.format) || n.kind !== "workspace" || n.editable !== !0 || n.version !== 1 || n.workspaceSchemaVersion !== "web-p1-workspace-1" || !["1.0-minimal", "1.0-textured"].includes(n.runtimeSchemaVersion) || n.entry !== "model.json" || !/^[a-zA-Z0-9-]{1,64}$/.test(n.projectId) || !Array.isArray(n.requiredFeatures) || n.requiredFeatures.some(A => ![...Yt, Cn, "texture.rgba8-v1", "mask.rect-v1", "physics.pendulum-fixture-v1"].includes(A)))
            throw new RangeError("Unsupported or contradictory workspace manifest");
        if (!Array.isArray(n.files) || n.files.length + 1 !== i.size)
            throw new RangeError("Workspace inventory mismatch");
        const r = new Set;
        for (const A of n.files) {
            if (o(A, ["path", "bytes", "sha256"]), typeof A.path != "string" || A.path === "manifest.json" || r.has(A.path))
                throw new RangeError("Duplicate inventory");
            r.add(A.path);
            const E = i.get(A.path);
            if (!E || A.bytes !== E.length || A.sha256 !== await rt(E))
                throw new RangeError("Workspace integrity mismatch");
        }
        const a = new Set(n.runtimeSchemaVersion === "1.0-textured" ? Gr(i.get("model.json")) : []), l = `workspace/${n.projectId}/`, h = `${l}resources.json`;
        if (i.has(h)) {
            const A = s(h);
            if (o(A, ["schema", "entries"]), A.schema !== "workspace-resources-1" || !A.entries || typeof A.entries != "object" || Array.isArray(A.entries))
                throw new RangeError("Invalid resource index");
            const E = Object.entries(A.entries);
            if (E.length > 32768)
                throw new RangeError("Resource reference budget");
            const D = new Set;
            let I = 0;
            for (const [W, P] of E) {
                if (!W.startsWith(`${l}history/snapshots/`) || W.split("/").some(_ => !_ || _ === "." || _ === "..") || i.has(W) || typeof P != "string" || !/^resources\/[0-9a-f]{64}$/.test(P))
                    throw new RangeError("Invalid resource reference");
                const p = i.get(P);
                if (!p || P !== `resources/${await rt(p)}`)
                    throw new RangeError("Missing or corrupt resource");
                if (I += p.length, I > 512 * 1024 * 1024)
                    throw new RangeError("Expanded resource budget");
                D.add(P);
            }
            for (const W of i.keys())
                if (W.startsWith("resources/") && !D.has(W) && !a.has(W))
                    throw new RangeError("Unreferenced resource");
            const T = new Map;
            for (const [W, P] of E) {
                const p = W.match(/^(.*\/history\/snapshots\/[0-9]+\.a2dr)\/(.+)$/);
                if (!p)
                    throw new RangeError("Invalid snapshot resource");
                const _ = T.get(p[1]) ?? new Map;
                _.set(p[2], i.get(P)), T.set(p[1], _);
            }
            for (const [W, P] of T)
                i.set(W, It(vt(P), "A2DR"));
            for (const W of D)
                i.delete(W);
            i.delete(h);
        }
        const c = s("workspace.json"), u = `workspace/${n.projectId}/`, f = s(`${u}HEAD.json`);
        if (o(c, ["schema", "projectId", "past", "future"]), o(f, ["nodeId", "order"]), !["web-p1-workspace-1", "web-p1-workspace-2", "web-p1-workspace-3", "web-p1-workspace-4"].includes(c.schema) || c.projectId !== n.projectId || !Number.isInteger(c.past) || c.past < 0 || !Number.isInteger(c.future) || c.future < 0 || c.past + c.future > 100 || f.nodeId !== String(c.past) || !Array.isArray(f.order) || f.order.length !== c.past + c.future + 1)
            throw new RangeError("Workspace history mismatch");
        const d = new Set(["manifest.json", "model.json", "workspace.json", `${u}HEAD.json`, "thumbnail.png"]);
        for (const A of a)
            d.add(A);
        n.requiredFeatures.includes("physics.pendulum-fixture-v1") && d.add("physics.json");
        const m = async (A) => {
            const E = new Map([["model.json", A]]);
            if (n.runtimeSchemaVersion === "1.0-textured")
                for (const I of Gr(A)) {
                    const T = i.get(I);
                    if (!T)
                        throw new RangeError("Missing workspace texture");
                    E.set(I, T);
                }
            if (n.requiredFeatures.includes("physics.pendulum-fixture-v1")) {
                const I = i.get("physics.json");
                if (!I)
                    throw new RangeError("Missing physics");
                E.set("physics.json", I);
            }
            const D = [];
            for (const [I, T] of E)
                D.push({ path: I, bytes: T.length, sha256: await rt(T) });
            return E.set("manifest.json", at({ format: Zt, kind: "runtime", editable: !1, version: 1, runtimeSchemaVersion: n.runtimeSchemaVersion, entry: "model.json", requiredFeatures: n.requiredFeatures, files: D })), jr(It(vt(E), "A2DR"));
        }, k = [];
        for (let A = 0; A < f.order.length; A++) {
            if (f.order[A] !== String(A))
                throw new RangeError("Invalid history order");
            const E = `${u}history/nodes/${A}.json`, D = `${u}history/snapshots/${A}.${c.schema !== "web-p1-workspace-1" ? "a2dr" : "json"}`, I = s(E);
            if (o(I, ["id", "parentId", "snapshot"]), d.add(E), d.add(D), I.id !== String(A) || I.parentId !== (A ? String(A - 1) : null) || I.snapshot !== D)
                throw new RangeError("Invalid history node");
            const T = i.get(D);
            if (!T)
                throw new RangeError("Missing snapshot");
            const W = c.schema !== "web-p1-workspace-1" ? await jr(T) : await m(T), P = `${u}history/materials/${A}.json`;
            i.has(P) && (d.add(P), W.materialLibrary = JSON.parse(Et.decode(i.get(P))), qe(W));
            const p = `${u}history/view-assets/${A}.json`;
            i.has(p) && (d.add(p), W.viewAssets = JSON.parse(Et.decode(i.get(p))), qe(W));
            const _ = `${u}history/paths/${A}.json`;
            i.has(_) && (d.add(_), W.deformPaths = JSON.parse(Et.decode(i.get(_))), qe(W));
            const C = `${u}history/rig-physics/${A}.json`;
            i.has(C) && (d.add(C), W.rigPhysics = JSON.parse(Et.decode(i.get(C))), qe(W));
            const V = `${u}history/authoring/${A}.json`;
            if (i.has(V) && (d.add(V), W.authoring = JSON.parse(Et.decode(i.get(V))), qe(W)), c.schema === "web-p1-workspace-3" || c.schema === "web-p1-workspace-4") {
                const Z = `${u}history/parameter-names/${A}.json`, Y = `${u}history/parameter-metadata/${A}.json`;
                if (c.schema === "web-p1-workspace-4" && i.has(Y)) {
                    d.add(Y);
                    const oe = s(Y);
                    if (!Array.isArray(oe) || oe.length > 256)
                        throw new RangeError("Parameter metadata budget");
                    const re = new Set;
                    for (const ne of oe) {
                        if (!ne || typeof ne != "object" || Object.keys(ne).some(me => !["id", "kind", "repeat"].includes(me)) || typeof ne.id != "string" || re.has(ne.id) || !W.parameters.some(me => me.id === ne.id) || ne.kind === void 0 && ne.repeat === void 0 || ne.kind !== void 0 && !["normal", "blend_shape"].includes(ne.kind) || ne.repeat !== void 0 && typeof ne.repeat != "boolean")
                            throw new RangeError("Invalid parameter metadata");
                        re.add(ne.id), W.parameters = W.parameters.map(me => me.id === ne.id ? { ...me, ...ne } : me);
                    }
                }
                if (i.has(Z)) {
                    d.add(Z);
                    const oe = s(Z);
                    if (!Array.isArray(oe) || oe.length > 256)
                        throw new RangeError("Invalid parameter names");
                    const re = new Map;
                    for (const ne of oe) {
                        if (o(ne, ["id", "name"]), typeof ne.id != "string" || typeof ne.name != "string" || re.has(ne.id) || !W.parameters.some(me => me.id === ne.id))
                            throw new RangeError("Invalid parameter name reference");
                        re.set(ne.id, ne.name);
                    }
                    W.parameters = W.parameters.map(ne => re.has(ne.id) ? { ...ne, name: re.get(ne.id) } : ne);
                }
            }
            qe(W), k.push(W);
        }
        if (i.has(`${u}branches.json`) && d.add(`${u}branches.json`), [...i.keys()].some(A => !d.has(A)))
            throw new RangeError("Unsupported workspace data: refuse destructive save");
        const S = await m(i.get("model.json")), x = i.get(`${u}history/snapshots/${c.past}.${c.schema !== "web-p1-workspace-1" ? "a2dr" : "json"}`), N = c.schema !== "web-p1-workspace-1" ? (await ut(ht(x).zip)).get("model.json") : x;
        if (Et.decode(i.get("model.json")) !== Et.decode(N))
            throw new RangeError("Runtime/editor revision mismatch");
        S.parameters = S.parameters.map(A => { const E = k[c.past].parameters.find(D => D.id === A.id); return E ? { ...E } : A; }), k[c.past].viewAssets && (S.viewAssets = k[c.past].viewAssets), k[c.past].deformPaths && (S.deformPaths = k[c.past].deformPaths), k[c.past].rigPhysics && (S.rigPhysics = k[c.past].rigPhysics), k[c.past].authoring && (S.authoring = k[c.past].authoring), k[c.past].materialLibrary && (S.materialLibrary = k[c.past].materialLibrary), qe(S);
        let z;
        const M = i.get(`${u}branches.json`);
        if (M) {
            const A = JSON.parse(Et.decode(M));
            if (A.version !== 1 || !Array.isArray(A.nodes) || A.nodes.length !== k.length)
                throw new RangeError("Invalid branch schema");
            z = { head: A.head, nodes: A.nodes.map((E, D) => ({ ...E, document: k[D] })) }, Es(z);
        }
        return { journal: z, projectId: n.projectId, history: { past: k.slice(0, c.past), present: S, future: k.slice(c.past + 1) } };
    }
    function Es(e) {
        if (!e.nodes.length || e.nodes.length > 101)
            throw new RangeError("Branch budget");
        const i = new Map;
        for (const s of e.nodes) {
            if (!/^n[0-9]+$/.test(s.id) || i.has(s.id) || (s.parent === null ? i.size !== 0 : !i.has(s.parent)) || !Array.isArray(s.children) || s.label !== void 0 && (typeof s.label != "string" || s.label.length > 256))
                throw new RangeError("Invalid branch ancestry");
            i.set(s.id, s);
        }
        if (!i.has(e.head))
            throw new RangeError("Missing branch head");
        for (const s of e.nodes) {
            const o = e.nodes.filter(n => n.parent === s.id).map(n => n.id);
            if (o.length !== s.children.length || new Set(s.children).size !== o.length || s.children.some(n => !o.includes(n)))
                throw new RangeError("Invalid branch children");
        }
    }
    const Fi = self;
    Fi.onmessage = async (e) => {
        try {
            const i = e.data;
            let s;
            const o = i.op === "export" ? await Wa(i.doc, { onReport: n => { s = n; } }) : i.op === "save" ? await $n(i.workspace) : await Ka(i.bytes);
            Fi.postMessage({ ok: !0, value: o, report: s }, o instanceof Uint8Array ? [o.buffer] : []);
        }
        catch (i) {
            Fi.postMessage({ ok: !1, error: i instanceof Error ? i.message : String(i) });
        }
    };
    async function Ka(e) { return e[0] === 56 && e[1] === 66 && e[2] === 80 && e[3] === 83 ? Ya(Oo(e)) : Ri(e); }
})();
