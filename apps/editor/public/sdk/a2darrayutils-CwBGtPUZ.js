function o(e, l, n = null, f = null) {
    if (e.length < l)
        if (f)
            for (let t = e.length; t < l; t++)
                typeof n == "function" ? e[t] = JSON.parse(JSON.stringify(new n())) : e[t] = n;
        else
            for (let t = e.length; t < l; t++)
                e[t] = n;
    else
        e.length = l;
}
export { o as u };
