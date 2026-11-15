const runtime = (function () {
    const globalThis = {};
    const exports = undefined;
    const define = undefined;
    (function () {
        if (typeof globalThis === 'object')
            return;
        Object.defineProperty(Object.prototype, '__magic__', { get: function () {
                return this;
            }, configurable: true });
        __magic__.globalThis = __magic__;
        delete Object.prototype.__magic__;
    }());
    if (typeof Math.imul === 'undefined') {
        Math.imul = function imul(a, b) {
            return (a & 4.29490176E9) * (b & 65535) + (a & 65535) * (b | 0) | 0;
        };
    }
    if (typeof ArrayBuffer.isView === 'undefined') {
        ArrayBuffer.isView = function (a) {
            return a != null && a.__proto__ != null && a.__proto__.__proto__ === Int8Array.prototype.__proto__;
        };
    }
    if (typeof Array.prototype.fill === 'undefined') {
        Object.defineProperty(Array.prototype, 'fill', { value: function (value) {
                if (this == null) {
                    throw new TypeError('this is null or not defined');
                }
                var O = Object(this);
                var len = O.length >>> 0;
                var start = arguments[1];
                var relativeStart = start >> 0;
                var k = relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len);
                var end = arguments[2];
                var relativeEnd = end === undefined ? len : end >> 0;
                var finalValue = relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len);
                while (k < finalValue) {
                    O[k] = value;
                    k++;
                }
                ;
                return O;
            } });
    }
    [Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (TypedArray) {
        if (typeof TypedArray.prototype.fill === 'undefined') {
            Object.defineProperty(TypedArray.prototype, 'fill', { value: Array.prototype.fill });
        }
    });
    if (typeof Math.clz32 === 'undefined') {
        Math.clz32 = function (log, LN2) {
            return function (x) {
                var asUint = x >>> 0;
                if (asUint === 0) {
                    return 32;
                }
                return 31 - (log(asUint) / LN2 | 0) | 0;
            };
        }(Math.log, Math.LN2);
    }
    if (typeof Math.hypot === 'undefined') {
        Math.hypot = function () {
            var y = 0;
            var length = arguments.length;
            for (var i = 0; i < length; i++) {
                if (arguments[i] === Infinity || arguments[i] === -Infinity) {
                    return Infinity;
                }
                y += arguments[i] * arguments[i];
            }
            return Math.sqrt(y);
        };
    }
    (function (factory) {
        if (typeof define === 'function' && define.amd)
            define(['exports'], factory);
        else if (typeof exports === 'object')
            factory(module.exports);
        else
            globalThis['kotlin-kotlin-stdlib'] = factory(typeof globalThis['kotlin-kotlin-stdlib'] === 'undefined' ? {} : globalThis['kotlin-kotlin-stdlib']);
    }(function (_) {
        'use strict';
        var imul = Math.imul;
        var isView = ArrayBuffer.isView;
        var clz32 = Math.clz32;
        initMetadataForInterface(CharSequence, 'CharSequence');
        initMetadataForInterface(Comparable, 'Comparable');
        initMetadataForClass(Number_0, 'Number');
        initMetadataForClass(Char, 'Char', VOID, VOID, [Comparable]);
        initMetadataForInterface(Collection, 'Collection');
        initMetadataForInterface(KtList, 'List', VOID, VOID, [Collection]);
        initMetadataForInterface(KtSet, 'Set', VOID, VOID, [Collection]);
        initMetadataForInterface(Entry, 'Entry');
        initMetadataForInterface(KtMap, 'Map');
        initMetadataForCompanion(Companion);
        initMetadataForClass(Enum, 'Enum', VOID, VOID, [Comparable]);
        initMetadataForCompanion(Companion_0);
        initMetadataForClass(Long, 'Long', VOID, Number_0, [Comparable]);
        initMetadataForInterface(FunctionAdapter, 'FunctionAdapter');
        initMetadataForInterface(Comparator, 'Comparator');
        initMetadataForObject(Unit, 'Unit');
        initMetadataForClass(AbstractCollection, 'AbstractCollection', VOID, VOID, [Collection]);
        initMetadataForClass(AbstractMutableCollection, 'AbstractMutableCollection', VOID, AbstractCollection, [Collection]);
        initMetadataForClass(IteratorImpl, 'IteratorImpl');
        initMetadataForClass(ListIteratorImpl, 'ListIteratorImpl', VOID, IteratorImpl);
        initMetadataForClass(AbstractMutableList, 'AbstractMutableList', VOID, AbstractMutableCollection, [KtList, Collection]);
        initMetadataForClass(SubList, 'SubList', VOID, AbstractMutableList);
        initMetadataForClass(AbstractMap, 'AbstractMap', VOID, VOID, [KtMap]);
        initMetadataForClass(AbstractMutableMap, 'AbstractMutableMap', VOID, AbstractMap, [KtMap]);
        initMetadataForClass(AbstractMutableSet, 'AbstractMutableSet', VOID, AbstractMutableCollection, [KtSet, Collection]);
        initMetadataForCompanion(Companion_1);
        initMetadataForClass(ArrayList, 'ArrayList', ArrayList_init_$Create$, AbstractMutableList, [KtList, Collection]);
        initMetadataForClass(HashMap, 'HashMap', HashMap_init_$Create$, AbstractMutableMap, [KtMap]);
        initMetadataForClass(HashMapKeys, 'HashMapKeys', VOID, AbstractMutableSet, [KtSet, Collection]);
        initMetadataForClass(HashMapEntrySetBase, 'HashMapEntrySetBase', VOID, AbstractMutableSet, [KtSet, Collection]);
        initMetadataForClass(HashMapEntrySet, 'HashMapEntrySet', VOID, HashMapEntrySetBase);
        initMetadataForClass(HashMapKeysDefault$iterator$1);
        initMetadataForClass(HashMapKeysDefault, 'HashMapKeysDefault', VOID, AbstractMutableSet);
        initMetadataForClass(HashSet, 'HashSet', HashSet_init_$Create$, AbstractMutableSet, [KtSet, Collection]);
        initMetadataForCompanion(Companion_2);
        initMetadataForClass(Itr, 'Itr');
        initMetadataForClass(KeysItr, 'KeysItr', VOID, Itr);
        initMetadataForClass(EntriesItr, 'EntriesItr', VOID, Itr);
        initMetadataForClass(EntryRef, 'EntryRef', VOID, VOID, [Entry]);
        function containsAllEntries(m) {
            var tmp$ret$0;
            $l$block_0: {
                var tmp;
                if (isInterface(m, Collection)) {
                    tmp = m.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = true;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = m.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    var entry = element;
                    var tmp_0;
                    if (!(entry == null) ? isInterface(entry, Entry) : false) {
                        tmp_0 = this.containsOtherEntry_yvdc55_k$(entry);
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (!tmp_0) {
                        tmp$ret$0 = false;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = true;
            }
            return tmp$ret$0;
        }
        initMetadataForInterface(InternalMap, 'InternalMap');
        initMetadataForClass(InternalHashMap, 'InternalHashMap', InternalHashMap_init_$Create$, VOID, [InternalMap]);
        initMetadataForClass(LinkedHashMap, 'LinkedHashMap', LinkedHashMap_init_$Create$, HashMap, [KtMap]);
        initMetadataForClass(LinkedHashSet, 'LinkedHashSet', LinkedHashSet_init_$Create$, HashSet, [KtSet, Collection]);
        initMetadataForClass(Exception, 'Exception', Exception_init_$Create$, Error);
        initMetadataForClass(RuntimeException, 'RuntimeException', RuntimeException_init_$Create$, Exception);
        initMetadataForClass(UnsupportedOperationException, 'UnsupportedOperationException', UnsupportedOperationException_init_$Create$, RuntimeException);
        initMetadataForClass(IllegalStateException, 'IllegalStateException', IllegalStateException_init_$Create$, RuntimeException);
        initMetadataForClass(IllegalArgumentException, 'IllegalArgumentException', IllegalArgumentException_init_$Create$, RuntimeException);
        initMetadataForClass(NoSuchElementException, 'NoSuchElementException', NoSuchElementException_init_$Create$, RuntimeException);
        initMetadataForClass(IndexOutOfBoundsException, 'IndexOutOfBoundsException', IndexOutOfBoundsException_init_$Create$, RuntimeException);
        initMetadataForClass(ArithmeticException, 'ArithmeticException', ArithmeticException_init_$Create$, RuntimeException);
        initMetadataForClass(ConcurrentModificationException, 'ConcurrentModificationException', ConcurrentModificationException_init_$Create$, RuntimeException);
        initMetadataForClass(NullPointerException, 'NullPointerException', NullPointerException_init_$Create$, RuntimeException);
        initMetadataForClass(ClassCastException, 'ClassCastException', ClassCastException_init_$Create$, RuntimeException);
        initMetadataForClass(KClassImpl, 'KClassImpl');
        initMetadataForClass(PrimitiveKClassImpl, 'PrimitiveKClassImpl', VOID, KClassImpl);
        initMetadataForObject(NothingKClassImpl, 'NothingKClassImpl', VOID, KClassImpl);
        initMetadataForInterface(KProperty1, 'KProperty1');
        initMetadataForClass(StringBuilder, 'StringBuilder', StringBuilder_init_$Create$_0, VOID, [CharSequence]);
        initMetadataForClass(AbstractList, 'AbstractList', VOID, AbstractCollection, [KtList]);
        initMetadataForClass(SubList_0, 'SubList', VOID, AbstractList);
        initMetadataForClass(IteratorImpl_0, 'IteratorImpl');
        initMetadataForClass(ListIteratorImpl_0, 'ListIteratorImpl', VOID, IteratorImpl_0);
        initMetadataForCompanion(Companion_3);
        initMetadataForClass(AbstractMap$keys$1$iterator$1);
        initMetadataForCompanion(Companion_4);
        initMetadataForClass(AbstractSet, 'AbstractSet', VOID, AbstractCollection, [KtSet]);
        initMetadataForClass(AbstractMap$keys$1, VOID, VOID, AbstractSet);
        initMetadataForCompanion(Companion_5);
        initMetadataForObject(EmptyList, 'EmptyList', VOID, VOID, [KtList]);
        initMetadataForObject(EmptyIterator, 'EmptyIterator');
        initMetadataForInterface(MapWithDefault, 'MapWithDefault', VOID, VOID, [KtMap]);
        initMetadataForObject(EmptyMap, 'EmptyMap', VOID, VOID, [KtMap]);
        initMetadataForClass(IntIterator, 'IntIterator');
        initMetadataForObject(EmptySet, 'EmptySet', VOID, VOID, [KtSet]);
        initMetadataForObject(NaturalOrderComparator, 'NaturalOrderComparator', VOID, VOID, [Comparator]);
        initMetadataForClass(EnumEntriesList, 'EnumEntriesList', VOID, AbstractList, [KtList]);
        initMetadataForCompanion(Companion_6);
        initMetadataForClass(IntProgression, 'IntProgression');
        initMetadataForClass(IntRange, 'IntRange', VOID, IntProgression);
        initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator', VOID, IntIterator);
        initMetadataForCompanion(Companion_7);
        initMetadataForClass(UnsafeLazyImpl, 'UnsafeLazyImpl');
        initMetadataForObject(UNINITIALIZED_VALUE, 'UNINITIALIZED_VALUE');
        initMetadataForClass(Pair, 'Pair');
        initMetadataForClass(Triple, 'Triple');
        function CharSequence() {
        }
        function Comparable() {
        }
        function Number_0() {
        }
        function min(_this__u8e3s4) {
            if (_this__u8e3s4.length === 0)
                throw NoSuchElementException_init_$Create$();
            var min = _this__u8e3s4[0];
            var inductionVariable = 1;
            var last = get_lastIndex(_this__u8e3s4);
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var e = _this__u8e3s4[i];
                    var a = min;
                    min = Math.min(a, e);
                } while (!(i === last));
            return min;
        }
        function max(_this__u8e3s4) {
            if (_this__u8e3s4.length === 0)
                throw NoSuchElementException_init_$Create$();
            var max = _this__u8e3s4[0];
            var inductionVariable = 1;
            var last = get_lastIndex(_this__u8e3s4);
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var e = _this__u8e3s4[i];
                    var a = max;
                    max = Math.max(a, e);
                } while (!(i === last));
            return max;
        }
        function last(_this__u8e3s4) {
            if (_this__u8e3s4.length === 0)
                throw NoSuchElementException_init_$Create$_0('Array is empty.');
            return _this__u8e3s4[get_lastIndex(_this__u8e3s4)];
        }
        function toSet(_this__u8e3s4) {
            switch (_this__u8e3s4.length) {
                case 0:
                    return emptySet();
                case 1:
                    return setOf(_this__u8e3s4[0]);
                default:
                    return toCollection(_this__u8e3s4, LinkedHashSet_init_$Create$_1(mapCapacity(_this__u8e3s4.length)));
            }
        }
        function get_lastIndex(_this__u8e3s4) {
            return _this__u8e3s4.length - 1 | 0;
        }
        function get_lastIndex_0(_this__u8e3s4) {
            return _this__u8e3s4.length - 1 | 0;
        }
        function toCollection(_this__u8e3s4, destination) {
            var inductionVariable = 0;
            var last = _this__u8e3s4.length;
            while (inductionVariable < last) {
                var item = _this__u8e3s4[inductionVariable];
                inductionVariable = inductionVariable + 1 | 0;
                destination.add_utx5q5_k$(item);
            }
            return destination;
        }
        function indexOf(_this__u8e3s4, element) {
            if (element == null) {
                var inductionVariable = 0;
                var last = _this__u8e3s4.length - 1 | 0;
                if (inductionVariable <= last)
                    do {
                        var index = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        if (_this__u8e3s4[index] == null) {
                            return index;
                        }
                    } while (inductionVariable <= last);
            }
            else {
                var inductionVariable_0 = 0;
                var last_0 = _this__u8e3s4.length - 1 | 0;
                if (inductionVariable_0 <= last_0)
                    do {
                        var index_0 = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        if (equals(element, _this__u8e3s4[index_0])) {
                            return index_0;
                        }
                    } while (inductionVariable_0 <= last_0);
            }
            return -1;
        }
        function joinToString(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            return joinTo(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
        }
        function joinTo(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            buffer.append_jgojdo_k$(prefix);
            var count = 0;
            var inductionVariable = 0;
            var last = _this__u8e3s4.length;
            $l$loop: while (inductionVariable < last) {
                var element = _this__u8e3s4[inductionVariable];
                inductionVariable = inductionVariable + 1 | 0;
                count = count + 1 | 0;
                if (count > 1) {
                    buffer.append_jgojdo_k$(separator);
                }
                if (limit < 0 || count <= limit) {
                    appendElement(buffer, element, transform);
                }
                else
                    break $l$loop;
            }
            if (limit >= 0 && count > limit) {
                buffer.append_jgojdo_k$(truncated);
            }
            buffer.append_jgojdo_k$(postfix);
            return buffer;
        }
        function getOrNull(_this__u8e3s4, index) {
            return (0 <= index ? index <= (_this__u8e3s4.length - 1 | 0) : false) ? _this__u8e3s4[index] : null;
        }
        function joinToString_0(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            return joinTo_0(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
        }
        function joinTo_0(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            buffer.append_jgojdo_k$(prefix);
            var count = 0;
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                count = count + 1 | 0;
                if (count > 1) {
                    buffer.append_jgojdo_k$(separator);
                }
                if (limit < 0 || count <= limit) {
                    appendElement(buffer, element, transform);
                }
                else
                    break $l$loop;
            }
            if (limit >= 0 && count > limit) {
                buffer.append_jgojdo_k$(truncated);
            }
            buffer.append_jgojdo_k$(postfix);
            return buffer;
        }
        function firstOrNull(_this__u8e3s4) {
            return _this__u8e3s4.isEmpty_y1axqb_k$() ? null : _this__u8e3s4.get_c1px32_k$(0);
        }
        function min_0(_this__u8e3s4) {
            var iterator = _this__u8e3s4.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var min = iterator.next_20eer_k$();
            while (iterator.hasNext_bitz1p_k$()) {
                var e = iterator.next_20eer_k$();
                var a = min;
                min = Math.min(a, e);
            }
            return min;
        }
        function max_0(_this__u8e3s4) {
            var iterator = _this__u8e3s4.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var max = iterator.next_20eer_k$();
            while (iterator.hasNext_bitz1p_k$()) {
                var e = iterator.next_20eer_k$();
                var a = max;
                max = Math.max(a, e);
            }
            return max;
        }
        function average(_this__u8e3s4) {
            var sum = 0.0;
            var count = 0;
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                sum = sum + element;
                count = count + 1 | 0;
                checkCountOverflow(count);
            }
            return count === 0 ? NaN : sum / count;
        }
        function plus(_this__u8e3s4, elements) {
            if (isInterface(elements, Collection)) {
                var result = ArrayList_init_$Create$_0(_this__u8e3s4.get_size_woubt6_k$() + elements.get_size_woubt6_k$() | 0);
                result.addAll_h3ej1q_k$(_this__u8e3s4);
                result.addAll_h3ej1q_k$(elements);
                return result;
            }
            else {
                var result_0 = ArrayList_init_$Create$_1(_this__u8e3s4);
                addAll(result_0, elements);
                return result_0;
            }
        }
        function take(_this__u8e3s4, n) {
            if (!(n >= 0)) {
                var message = 'Requested element count ' + n + ' is less than zero.';
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            if (n === 0)
                return emptyList();
            if (isInterface(_this__u8e3s4, Collection)) {
                if (n >= _this__u8e3s4.get_size_woubt6_k$())
                    return toList(_this__u8e3s4);
                if (n === 1)
                    return listOf(first_0(_this__u8e3s4));
            }
            var count = 0;
            var list = ArrayList_init_$Create$_0(n);
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                list.add_utx5q5_k$(item);
                count = count + 1 | 0;
                if (count === n)
                    break $l$loop;
            }
            return optimizeReadOnlyList(list);
        }
        function toIntArray(_this__u8e3s4) {
            var result = new Int32Array(_this__u8e3s4.get_size_woubt6_k$());
            var index = 0;
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                result[_unary__edvuaz] = element;
            }
            return result;
        }
        function sorted(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, Collection)) {
                if (_this__u8e3s4.get_size_woubt6_k$() <= 1)
                    return toList(_this__u8e3s4);
                var tmp = copyToArray(_this__u8e3s4);
                var this_0 = isArray(tmp) ? tmp : THROW_CCE();
                sort(this_0);
                return asList(this_0);
            }
            var this_1 = toMutableList_0(_this__u8e3s4);
            sort_0(this_1);
            return this_1;
        }
        function toFloatArray(_this__u8e3s4) {
            var result = new Float32Array(_this__u8e3s4.get_size_woubt6_k$());
            var index = 0;
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                result[_unary__edvuaz] = element;
            }
            return result;
        }
        function toList(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, Collection)) {
                var tmp;
                switch (_this__u8e3s4.get_size_woubt6_k$()) {
                    case 0:
                        tmp = emptyList();
                        break;
                    case 1:
                        var tmp_0;
                        if (isInterface(_this__u8e3s4, KtList)) {
                            tmp_0 = _this__u8e3s4.get_c1px32_k$(0);
                        }
                        else {
                            tmp_0 = _this__u8e3s4.iterator_jk1svi_k$().next_20eer_k$();
                        }
                        tmp = listOf(tmp_0);
                        break;
                    default:
                        tmp = toMutableList(_this__u8e3s4);
                        break;
                }
                return tmp;
            }
            return optimizeReadOnlyList(toMutableList_0(_this__u8e3s4));
        }
        function sortedWith(_this__u8e3s4, comparator) {
            if (isInterface(_this__u8e3s4, Collection)) {
                if (_this__u8e3s4.get_size_woubt6_k$() <= 1)
                    return toList(_this__u8e3s4);
                var tmp = copyToArray(_this__u8e3s4);
                var this_0 = isArray(tmp) ? tmp : THROW_CCE();
                sortWith(this_0, comparator);
                return asList(this_0);
            }
            var this_1 = toMutableList_0(_this__u8e3s4);
            sortWith_0(this_1, comparator);
            return this_1;
        }
        function distinct(_this__u8e3s4) {
            return toList(toMutableSet(_this__u8e3s4));
        }
        function getOrNull_0(_this__u8e3s4, index) {
            return (0 <= index ? index < _this__u8e3s4.get_size_woubt6_k$() : false) ? _this__u8e3s4.get_c1px32_k$(index) : null;
        }
        function last_0(_this__u8e3s4) {
            if (_this__u8e3s4.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$_0('List is empty.');
            return _this__u8e3s4.get_c1px32_k$(get_lastIndex_1(_this__u8e3s4));
        }
        function toSet_0(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, Collection)) {
                var tmp;
                switch (_this__u8e3s4.get_size_woubt6_k$()) {
                    case 0:
                        tmp = emptySet();
                        break;
                    case 1:
                        var tmp_0;
                        if (isInterface(_this__u8e3s4, KtList)) {
                            tmp_0 = _this__u8e3s4.get_c1px32_k$(0);
                        }
                        else {
                            tmp_0 = _this__u8e3s4.iterator_jk1svi_k$().next_20eer_k$();
                        }
                        tmp = setOf(tmp_0);
                        break;
                    default:
                        tmp = toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$_1(mapCapacity(_this__u8e3s4.get_size_woubt6_k$())));
                        break;
                }
                return tmp;
            }
            return optimizeReadOnlySet(toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$()));
        }
        function plus_0(_this__u8e3s4, element) {
            var result = ArrayList_init_$Create$_0(_this__u8e3s4.get_size_woubt6_k$() + 1 | 0);
            result.addAll_h3ej1q_k$(_this__u8e3s4);
            result.add_utx5q5_k$(element);
            return result;
        }
        function first(_this__u8e3s4) {
            if (_this__u8e3s4.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$_0('List is empty.');
            return _this__u8e3s4.get_c1px32_k$(0);
        }
        function max_1(_this__u8e3s4) {
            var iterator = _this__u8e3s4.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var max = iterator.next_20eer_k$();
            while (iterator.hasNext_bitz1p_k$()) {
                var e = iterator.next_20eer_k$();
                var a = max;
                max = Math.max(a, e);
            }
            return max;
        }
        function toMutableList(_this__u8e3s4) {
            return ArrayList_init_$Create$_1(_this__u8e3s4);
        }
        function first_0(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, KtList))
                return first(_this__u8e3s4);
            else {
                var iterator = _this__u8e3s4.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$_0('Collection is empty.');
                return iterator.next_20eer_k$();
            }
        }
        function toMutableList_0(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, Collection))
                return toMutableList(_this__u8e3s4);
            return toCollection_0(_this__u8e3s4, ArrayList_init_$Create$());
        }
        function toMutableSet(_this__u8e3s4) {
            var tmp;
            if (isInterface(_this__u8e3s4, Collection)) {
                tmp = LinkedHashSet_init_$Create$_0(_this__u8e3s4);
            }
            else {
                tmp = toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$());
            }
            return tmp;
        }
        function toCollection_0(_this__u8e3s4, destination) {
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                destination.add_utx5q5_k$(item);
            }
            return destination;
        }
        function until(_this__u8e3s4, to) {
            if (to <= -2147483648)
                return Companion_getInstance_6().EMPTY_1;
            return numberRangeToNumber(_this__u8e3s4, to - 1 | 0);
        }
        function coerceIn(_this__u8e3s4, minimumValue, maximumValue) {
            if (minimumValue > maximumValue)
                throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
            if (_this__u8e3s4 < minimumValue)
                return minimumValue;
            if (_this__u8e3s4 > maximumValue)
                return maximumValue;
            return _this__u8e3s4;
        }
        function coerceAtLeast(_this__u8e3s4, minimumValue) {
            return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
        }
        function coerceAtMost(_this__u8e3s4, maximumValue) {
            return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
        }
        function coerceAtMost_0(_this__u8e3s4, maximumValue) {
            return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
        }
        function coerceIn_0(_this__u8e3s4, minimumValue, maximumValue) {
            if (minimumValue > maximumValue)
                throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
            if (_this__u8e3s4 < minimumValue)
                return minimumValue;
            if (_this__u8e3s4 > maximumValue)
                return maximumValue;
            return _this__u8e3s4;
        }
        function coerceAtLeast_0(_this__u8e3s4, minimumValue) {
            return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
        }
        function coerceAtLeast_1(_this__u8e3s4, minimumValue) {
            return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
        }
        function coerceAtMost_1(_this__u8e3s4, maximumValue) {
            return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
        }
        function coerceIn_1(_this__u8e3s4, minimumValue, maximumValue) {
            if (minimumValue > maximumValue)
                throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
            if (_this__u8e3s4 < minimumValue)
                return minimumValue;
            if (_this__u8e3s4 > maximumValue)
                return maximumValue;
            return _this__u8e3s4;
        }
        function plus_1(_this__u8e3s4, elements) {
            var tmp0_safe_receiver = collectionSizeOrNull(elements);
            var tmp;
            if (tmp0_safe_receiver == null) {
                tmp = null;
            }
            else {
                tmp = _this__u8e3s4.get_size_woubt6_k$() + tmp0_safe_receiver | 0;
            }
            var tmp1_elvis_lhs = tmp;
            var result = LinkedHashSet_init_$Create$_1(mapCapacity(tmp1_elvis_lhs == null ? imul(_this__u8e3s4.get_size_woubt6_k$(), 2) : tmp1_elvis_lhs));
            result.addAll_h3ej1q_k$(_this__u8e3s4);
            addAll(result, elements);
            return result;
        }
        function plus_2(_this__u8e3s4, element) {
            var result = LinkedHashSet_init_$Create$_1(mapCapacity(_this__u8e3s4.get_size_woubt6_k$() + 1 | 0));
            result.addAll_h3ej1q_k$(_this__u8e3s4);
            result.add_utx5q5_k$(element);
            return result;
        }
        function first_1(_this__u8e3s4) {
            if (charSequenceLength(_this__u8e3s4) === 0)
                throw NoSuchElementException_init_$Create$_0('Char sequence is empty.');
            return charSequenceGet(_this__u8e3s4, 0);
        }
        function _Char___init__impl__6a9atx(value) {
            return value;
        }
        function _get_value__a43j40($this) {
            return $this;
        }
        function toString($this) {
            return String.fromCharCode(_get_value__a43j40($this));
        }
        function Char() {
        }
        function KtList() {
        }
        function Collection() {
        }
        function KtSet() {
        }
        function Entry() {
        }
        function KtMap() {
        }
        function Companion() {
        }
        var Companion_instance;
        function Companion_getInstance() {
            return Companion_instance;
        }
        function Enum(name, ordinal) {
            this.name_1 = name;
            this.ordinal_1 = ordinal;
        }
        protoOf(Enum).compareTo_30rs7w_k$ = function (other) {
            return compareTo(this.ordinal_1, other.ordinal_1);
        };
        protoOf(Enum).compareTo_hpufkf_k$ = function (other) {
            return this.compareTo_30rs7w_k$(other instanceof Enum ? other : THROW_CCE());
        };
        protoOf(Enum).equals = function (other) {
            return this === other;
        };
        protoOf(Enum).hashCode = function () {
            return identityHashCode(this);
        };
        protoOf(Enum).toString = function () {
            return this.name_1;
        };
        function toString_0(_this__u8e3s4) {
            var tmp1_elvis_lhs = _this__u8e3s4 == null ? null : toString_1(_this__u8e3s4);
            return tmp1_elvis_lhs == null ? 'null' : tmp1_elvis_lhs;
        }
        function Companion_0() {
            Companion_instance_0 = this;
            this.MIN_VALUE_1 = new Long(0, -2147483648);
            this.MAX_VALUE_1 = new Long(-1, 2147483647);
            this.SIZE_BYTES_1 = 8;
            this.SIZE_BITS_1 = 64;
        }
        var Companion_instance_0;
        function Companion_getInstance_0() {
            if (Companion_instance_0 == null)
                new Companion_0();
            return Companion_instance_0;
        }
        function Long(low, high) {
            Companion_getInstance_0();
            Number_0.call(this);
            this.low_1 = low;
            this.high_1 = high;
        }
        protoOf(Long).compareTo_222nlo_k$ = function (other) {
            return compare(this, other);
        };
        protoOf(Long).compareTo_hpufkf_k$ = function (other) {
            return this.compareTo_222nlo_k$(other instanceof Long ? other : THROW_CCE());
        };
        protoOf(Long).toString = function () {
            return toStringImpl(this, 10);
        };
        protoOf(Long).equals = function (other) {
            var tmp;
            if (other instanceof Long) {
                tmp = equalsLong(this, other);
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(Long).hashCode = function () {
            return hashCode(this);
        };
        protoOf(Long).valueOf = function () {
            return toNumber(this);
        };
        function abs(_this__u8e3s4) {
            var tmp;
            if (_this__u8e3s4 < 0) {
                tmp = -_this__u8e3s4;
            }
            else {
                tmp = _this__u8e3s4;
            }
            return tmp;
        }
        function FunctionAdapter() {
        }
        function booleanArray(size) {
            var tmp0 = 'BooleanArray';
            var array = fillArrayVal(Array(size), false);
            array.$type$ = tmp0;
            return array;
        }
        function fillArrayVal(array, initValue) {
            var inductionVariable = 0;
            var last = array.length - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    array[i] = initValue;
                } while (!(i === last));
            return array;
        }
        function get_buf() {
            _init_properties_bitUtils_kt__nfcg4k();
            return buf;
        }
        var buf;
        function get_bufFloat64() {
            _init_properties_bitUtils_kt__nfcg4k();
            return bufFloat64;
        }
        var bufFloat64;
        var bufFloat32;
        function get_bufInt32() {
            _init_properties_bitUtils_kt__nfcg4k();
            return bufInt32;
        }
        var bufInt32;
        function get_lowIndex() {
            _init_properties_bitUtils_kt__nfcg4k();
            return lowIndex;
        }
        var lowIndex;
        function get_highIndex() {
            _init_properties_bitUtils_kt__nfcg4k();
            return highIndex;
        }
        var highIndex;
        function getNumberHashCode(obj) {
            _init_properties_bitUtils_kt__nfcg4k();
            if ((obj | 0) === obj) {
                return numberToInt(obj);
            }
            get_bufFloat64()[0] = obj;
            return imul(get_bufInt32()[get_highIndex()], 31) + get_bufInt32()[get_lowIndex()] | 0;
        }
        var properties_initialized_bitUtils_kt_i2bo3e;
        function _init_properties_bitUtils_kt__nfcg4k() {
            if (!properties_initialized_bitUtils_kt_i2bo3e) {
                properties_initialized_bitUtils_kt_i2bo3e = true;
                buf = new ArrayBuffer(8);
                bufFloat64 = new Float64Array(get_buf());
                bufFloat32 = new Float32Array(get_buf());
                bufInt32 = new Int32Array(get_buf());
                get_bufFloat64()[0] = -1.0;
                lowIndex = !(get_bufInt32()[0] === 0) ? 1 : 0;
                highIndex = 1 - get_lowIndex() | 0;
            }
        }
        function get_ZERO() {
            _init_properties_boxedLong_kt__v24qrw();
            return ZERO;
        }
        var ZERO;
        function get_ONE() {
            _init_properties_boxedLong_kt__v24qrw();
            return ONE;
        }
        var ONE;
        function get_NEG_ONE() {
            _init_properties_boxedLong_kt__v24qrw();
            return NEG_ONE;
        }
        var NEG_ONE;
        function get_MAX_VALUE() {
            _init_properties_boxedLong_kt__v24qrw();
            return MAX_VALUE;
        }
        var MAX_VALUE;
        function get_MIN_VALUE() {
            _init_properties_boxedLong_kt__v24qrw();
            return MIN_VALUE;
        }
        var MIN_VALUE;
        function get_TWO_PWR_24_() {
            _init_properties_boxedLong_kt__v24qrw();
            return TWO_PWR_24_;
        }
        var TWO_PWR_24_;
        var longArrayClass;
        function compare(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            if (equalsLong(_this__u8e3s4, other)) {
                return 0;
            }
            var thisNeg = isNegative(_this__u8e3s4);
            var otherNeg = isNegative(other);
            return thisNeg && !otherNeg ? -1 : !thisNeg && otherNeg ? 1 : isNegative(subtract(_this__u8e3s4, other)) ? -1 : 1;
        }
        function convertToInt(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return _this__u8e3s4.low_1;
        }
        function toNumber(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return _this__u8e3s4.high_1 * 4.294967296E9 + getLowBitsUnsigned(_this__u8e3s4);
        }
        function toStringImpl(_this__u8e3s4, radix) {
            _init_properties_boxedLong_kt__v24qrw();
            if (isZero(_this__u8e3s4)) {
                return '0';
            }
            if (isNegative(_this__u8e3s4)) {
                if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
                    var radixLong = fromInt(radix);
                    var div = divide(_this__u8e3s4, radixLong);
                    var rem = convertToInt(subtract(multiply(div, radixLong), _this__u8e3s4));
                    var tmp = toStringImpl(div, radix);
                    return tmp + rem.toString(radix);
                }
                else {
                    return '-' + toStringImpl(negate(_this__u8e3s4), radix);
                }
            }
            var digitsPerTime = radix === 2 ? 31 : radix <= 10 ? 9 : radix <= 21 ? 7 : radix <= 35 ? 6 : 5;
            var radixToPower = fromNumber(Math.pow(radix, digitsPerTime));
            var rem_0 = _this__u8e3s4;
            var result = '';
            while (true) {
                var remDiv = divide(rem_0, radixToPower);
                var intval = convertToInt(subtract(rem_0, multiply(remDiv, radixToPower)));
                var digits = intval.toString(radix);
                rem_0 = remDiv;
                if (isZero(rem_0)) {
                    return digits + result;
                }
                else {
                    while (digits.length < digitsPerTime) {
                        digits = '0' + digits;
                    }
                    result = digits + result;
                }
            }
        }
        function equalsLong(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return _this__u8e3s4.high_1 === other.high_1 && _this__u8e3s4.low_1 === other.low_1;
        }
        function hashCode(l) {
            _init_properties_boxedLong_kt__v24qrw();
            return l.low_1 ^ l.high_1;
        }
        function fromInt(value) {
            _init_properties_boxedLong_kt__v24qrw();
            return new Long(value, value < 0 ? -1 : 0);
        }
        function isNegative(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return _this__u8e3s4.high_1 < 0;
        }
        function subtract(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return add(_this__u8e3s4, negate(other));
        }
        function getLowBitsUnsigned(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return _this__u8e3s4.low_1 >= 0 ? _this__u8e3s4.low_1 : 4.294967296E9 + _this__u8e3s4.low_1;
        }
        function isZero(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return _this__u8e3s4.high_1 === 0 && _this__u8e3s4.low_1 === 0;
        }
        function multiply(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            if (isZero(_this__u8e3s4)) {
                return get_ZERO();
            }
            else if (isZero(other)) {
                return get_ZERO();
            }
            if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
                return isOdd(other) ? get_MIN_VALUE() : get_ZERO();
            }
            else if (equalsLong(other, get_MIN_VALUE())) {
                return isOdd(_this__u8e3s4) ? get_MIN_VALUE() : get_ZERO();
            }
            if (isNegative(_this__u8e3s4)) {
                var tmp;
                if (isNegative(other)) {
                    tmp = multiply(negate(_this__u8e3s4), negate(other));
                }
                else {
                    tmp = negate(multiply(negate(_this__u8e3s4), other));
                }
                return tmp;
            }
            else if (isNegative(other)) {
                return negate(multiply(_this__u8e3s4, negate(other)));
            }
            if (lessThan(_this__u8e3s4, get_TWO_PWR_24_()) && lessThan(other, get_TWO_PWR_24_())) {
                return fromNumber(toNumber(_this__u8e3s4) * toNumber(other));
            }
            var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
            var a32 = _this__u8e3s4.high_1 & 65535;
            var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
            var a00 = _this__u8e3s4.low_1 & 65535;
            var b48 = other.high_1 >>> 16 | 0;
            var b32 = other.high_1 & 65535;
            var b16 = other.low_1 >>> 16 | 0;
            var b00 = other.low_1 & 65535;
            var c48 = 0;
            var c32 = 0;
            var c16 = 0;
            var c00 = 0;
            c00 = c00 + imul(a00, b00) | 0;
            c16 = c16 + (c00 >>> 16 | 0) | 0;
            c00 = c00 & 65535;
            c16 = c16 + imul(a16, b00) | 0;
            c32 = c32 + (c16 >>> 16 | 0) | 0;
            c16 = c16 & 65535;
            c16 = c16 + imul(a00, b16) | 0;
            c32 = c32 + (c16 >>> 16 | 0) | 0;
            c16 = c16 & 65535;
            c32 = c32 + imul(a32, b00) | 0;
            c48 = c48 + (c32 >>> 16 | 0) | 0;
            c32 = c32 & 65535;
            c32 = c32 + imul(a16, b16) | 0;
            c48 = c48 + (c32 >>> 16 | 0) | 0;
            c32 = c32 & 65535;
            c32 = c32 + imul(a00, b32) | 0;
            c48 = c48 + (c32 >>> 16 | 0) | 0;
            c32 = c32 & 65535;
            c48 = c48 + (((imul(a48, b00) + imul(a32, b16) | 0) + imul(a16, b32) | 0) + imul(a00, b48) | 0) | 0;
            c48 = c48 & 65535;
            return new Long(c16 << 16 | c00, c48 << 16 | c32);
        }
        function negate(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return add(invert(_this__u8e3s4), new Long(1, 0));
        }
        function fromNumber(value) {
            _init_properties_boxedLong_kt__v24qrw();
            if (isNaN_0(value)) {
                return get_ZERO();
            }
            else if (value <= -9.223372036854776E18) {
                return get_MIN_VALUE();
            }
            else if (value + 1 >= 9.223372036854776E18) {
                return get_MAX_VALUE();
            }
            else if (value < 0) {
                return negate(fromNumber(-value));
            }
            else {
                var twoPwr32 = 4.294967296E9;
                var tmp = value % twoPwr32 | 0;
                var tmp$ret$1 = value / twoPwr32 | 0;
                return new Long(tmp, tmp$ret$1);
            }
        }
        function add(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
            var a32 = _this__u8e3s4.high_1 & 65535;
            var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
            var a00 = _this__u8e3s4.low_1 & 65535;
            var b48 = other.high_1 >>> 16 | 0;
            var b32 = other.high_1 & 65535;
            var b16 = other.low_1 >>> 16 | 0;
            var b00 = other.low_1 & 65535;
            var c48 = 0;
            var c32 = 0;
            var c16 = 0;
            var c00 = 0;
            c00 = c00 + (a00 + b00 | 0) | 0;
            c16 = c16 + (c00 >>> 16 | 0) | 0;
            c00 = c00 & 65535;
            c16 = c16 + (a16 + b16 | 0) | 0;
            c32 = c32 + (c16 >>> 16 | 0) | 0;
            c16 = c16 & 65535;
            c32 = c32 + (a32 + b32 | 0) | 0;
            c48 = c48 + (c32 >>> 16 | 0) | 0;
            c32 = c32 & 65535;
            c48 = c48 + (a48 + b48 | 0) | 0;
            c48 = c48 & 65535;
            return new Long(c16 << 16 | c00, c48 << 16 | c32);
        }
        function isOdd(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return (_this__u8e3s4.low_1 & 1) === 1;
        }
        function lessThan(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return compare(_this__u8e3s4, other) < 0;
        }
        function invert(_this__u8e3s4) {
            _init_properties_boxedLong_kt__v24qrw();
            return new Long(~_this__u8e3s4.low_1, ~_this__u8e3s4.high_1);
        }
        function divide(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            if (isZero(other)) {
                throw Exception_init_$Create$_0('division by zero');
            }
            else if (isZero(_this__u8e3s4)) {
                return get_ZERO();
            }
            if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
                if (equalsLong(other, get_ONE()) || equalsLong(other, get_NEG_ONE())) {
                    return get_MIN_VALUE();
                }
                else if (equalsLong(other, get_MIN_VALUE())) {
                    return get_ONE();
                }
                else {
                    var halfThis = shiftRight(_this__u8e3s4, 1);
                    var approx = shiftLeft(divide(halfThis, other), 1);
                    if (equalsLong(approx, get_ZERO())) {
                        return isNegative(other) ? get_ONE() : get_NEG_ONE();
                    }
                    else {
                        var rem = subtract(_this__u8e3s4, multiply(other, approx));
                        return add(approx, divide(rem, other));
                    }
                }
            }
            else if (equalsLong(other, get_MIN_VALUE())) {
                return get_ZERO();
            }
            if (isNegative(_this__u8e3s4)) {
                var tmp;
                if (isNegative(other)) {
                    tmp = divide(negate(_this__u8e3s4), negate(other));
                }
                else {
                    tmp = negate(divide(negate(_this__u8e3s4), other));
                }
                return tmp;
            }
            else if (isNegative(other)) {
                return negate(divide(_this__u8e3s4, negate(other)));
            }
            var res = get_ZERO();
            var rem_0 = _this__u8e3s4;
            while (greaterThanOrEqual(rem_0, other)) {
                var approxDouble = toNumber(rem_0) / toNumber(other);
                var approx2 = Math.max(1.0, Math.floor(approxDouble));
                var log2 = Math.ceil(Math.log(approx2) / Math.LN2);
                var delta = log2 <= 48 ? 1.0 : Math.pow(2.0, log2 - 48);
                var approxRes = fromNumber(approx2);
                var approxRem = multiply(approxRes, other);
                while (isNegative(approxRem) || greaterThan(approxRem, rem_0)) {
                    approx2 = approx2 - delta;
                    approxRes = fromNumber(approx2);
                    approxRem = multiply(approxRes, other);
                }
                if (isZero(approxRes)) {
                    approxRes = get_ONE();
                }
                res = add(res, approxRes);
                rem_0 = subtract(rem_0, approxRem);
            }
            return res;
        }
        function shiftRight(_this__u8e3s4, numBits) {
            _init_properties_boxedLong_kt__v24qrw();
            var numBits_0 = numBits & 63;
            if (numBits_0 === 0) {
                return _this__u8e3s4;
            }
            else {
                if (numBits_0 < 32) {
                    return new Long(_this__u8e3s4.low_1 >>> numBits_0 | 0 | _this__u8e3s4.high_1 << (32 - numBits_0 | 0), _this__u8e3s4.high_1 >> numBits_0);
                }
                else {
                    return new Long(_this__u8e3s4.high_1 >> (numBits_0 - 32 | 0), _this__u8e3s4.high_1 >= 0 ? 0 : -1);
                }
            }
        }
        function shiftLeft(_this__u8e3s4, numBits) {
            _init_properties_boxedLong_kt__v24qrw();
            var numBits_0 = numBits & 63;
            if (numBits_0 === 0) {
                return _this__u8e3s4;
            }
            else {
                if (numBits_0 < 32) {
                    return new Long(_this__u8e3s4.low_1 << numBits_0, _this__u8e3s4.high_1 << numBits_0 | (_this__u8e3s4.low_1 >>> (32 - numBits_0 | 0) | 0));
                }
                else {
                    return new Long(0, _this__u8e3s4.low_1 << (numBits_0 - 32 | 0));
                }
            }
        }
        function greaterThan(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return compare(_this__u8e3s4, other) > 0;
        }
        function greaterThanOrEqual(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return compare(_this__u8e3s4, other) >= 0;
        }
        function modulo(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return subtract(_this__u8e3s4, multiply(divide(_this__u8e3s4, other), other));
        }
        function numberToLong(a) {
            _init_properties_boxedLong_kt__v24qrw();
            var tmp;
            if (a instanceof Long) {
                tmp = a;
            }
            else {
                tmp = fromNumber(a);
            }
            return tmp;
        }
        function isLongArray(a) {
            _init_properties_boxedLong_kt__v24qrw();
            return isJsArray(a) && a.$type$ === 'LongArray';
        }
        function longArrayClass$lambda(it) {
            _init_properties_boxedLong_kt__v24qrw();
            return !(it == null) ? isLongArray(it) : false;
        }
        var properties_initialized_boxedLong_kt_lfwt2;
        function _init_properties_boxedLong_kt__v24qrw() {
            if (!properties_initialized_boxedLong_kt_lfwt2) {
                properties_initialized_boxedLong_kt_lfwt2 = true;
                ZERO = fromInt(0);
                ONE = fromInt(1);
                NEG_ONE = fromInt(-1);
                MAX_VALUE = new Long(-1, 2147483647);
                MIN_VALUE = new Long(0, -2147483648);
                TWO_PWR_24_ = fromInt(16777216);
                var tmp = Array;
                longArrayClass = new PrimitiveKClassImpl(tmp, 'LongArray', longArrayClass$lambda);
            }
        }
        function charSequenceGet(a, index) {
            var tmp;
            if (isString(a)) {
                tmp = charCodeAt(a, index);
            }
            else {
                tmp = a.get_kdzpvg_k$(index);
            }
            return tmp;
        }
        function isString(a) {
            return typeof a === 'string';
        }
        function charCodeAt(_this__u8e3s4, index) {
            return _this__u8e3s4.charCodeAt(index);
        }
        function charSequenceLength(a) {
            var tmp;
            if (isString(a)) {
                tmp = a.length;
            }
            else {
                tmp = a.get_length_g42xv3_k$();
            }
            return tmp;
        }
        function arrayToString(array) {
            return joinToString(array, ', ', '[', ']', VOID, VOID, arrayToString$lambda);
        }
        function contentEqualsInternal(_this__u8e3s4, other) {
            var a = _this__u8e3s4;
            var b = other;
            if (a === b)
                return true;
            if (a == null || b == null || !isArrayish(b) || a.length != b.length)
                return false;
            var inductionVariable = 0;
            var last = a.length;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (!equals(a[i], b[i])) {
                        return false;
                    }
                } while (inductionVariable < last);
            return true;
        }
        function contentHashCodeInternal(_this__u8e3s4) {
            var a = _this__u8e3s4;
            if (a == null)
                return 0;
            var result = 1;
            var inductionVariable = 0;
            var last = a.length;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    result = imul(result, 31) + hashCode_0(a[i]) | 0;
                } while (inductionVariable < last);
            return result;
        }
        function arrayToString$lambda(it) {
            return toString_1(it);
        }
        function compareTo(a, b) {
            var tmp;
            switch (typeof a) {
                case 'number':
                    var tmp_0;
                    if (typeof b === 'number') {
                        tmp_0 = doubleCompareTo(a, b);
                    }
                    else {
                        if (b instanceof Long) {
                            tmp_0 = doubleCompareTo(a, toNumber(b));
                        }
                        else {
                            tmp_0 = primitiveCompareTo(a, b);
                        }
                    }
                    tmp = tmp_0;
                    break;
                case 'string':
                case 'boolean':
                case 'bigint':
                    tmp = primitiveCompareTo(a, b);
                    break;
                default:
                    tmp = compareToDoNotIntrinsicify(a, b);
                    break;
            }
            return tmp;
        }
        function doubleCompareTo(a, b) {
            var tmp;
            if (a < b) {
                tmp = -1;
            }
            else if (a > b) {
                tmp = 1;
            }
            else if (a === b) {
                var tmp_0;
                if (a !== 0) {
                    tmp_0 = 0;
                }
                else {
                    var ia = 1 / a;
                    var tmp_1;
                    if (ia === 1 / b) {
                        tmp_1 = 0;
                    }
                    else {
                        if (ia < 0) {
                            tmp_1 = -1;
                        }
                        else {
                            tmp_1 = 1;
                        }
                    }
                    tmp_0 = tmp_1;
                }
                tmp = tmp_0;
            }
            else if (a !== a) {
                tmp = b !== b ? 0 : 1;
            }
            else {
                tmp = -1;
            }
            return tmp;
        }
        function primitiveCompareTo(a, b) {
            return a < b ? -1 : a > b ? 1 : 0;
        }
        function compareToDoNotIntrinsicify(a, b) {
            return a.compareTo_hpufkf_k$(b);
        }
        function identityHashCode(obj) {
            return getObjectHashCode(obj);
        }
        function getObjectHashCode(obj) {
            if (!('kotlinHashCodeValue$' in obj)) {
                var hash = calculateRandomHash();
                var descriptor = new Object();
                descriptor.value = hash;
                descriptor.enumerable = false;
                Object.defineProperty(obj, 'kotlinHashCodeValue$', descriptor);
            }
            return obj['kotlinHashCodeValue$'];
        }
        function calculateRandomHash() {
            return Math.random() * 4.294967296E9 | 0;
        }
        function objectCreate(proto) {
            proto = proto === VOID ? null : proto;
            return Object.create(proto);
        }
        function defineProp(obj, name, getter, setter, enumerable) {
            return Object.defineProperty(obj, name, { configurable: true, get: getter, set: setter, enumerable: enumerable });
        }
        function toString_1(o) {
            var tmp;
            if (o == null) {
                tmp = 'null';
            }
            else if (isArrayish(o)) {
                tmp = '[...]';
            }
            else if (!(typeof o.toString === 'function')) {
                tmp = anyToString(o);
            }
            else {
                tmp = o.toString();
            }
            return tmp;
        }
        function anyToString(o) {
            return Object.prototype.toString.call(o);
        }
        function equals(obj1, obj2) {
            if (obj1 == null) {
                return obj2 == null;
            }
            if (obj2 == null) {
                return false;
            }
            if (typeof obj1 === 'object' && typeof obj1.equals === 'function') {
                return obj1.equals(obj2);
            }
            if (obj1 !== obj1) {
                return obj2 !== obj2;
            }
            if (typeof obj1 === 'number' && typeof obj2 === 'number') {
                var tmp;
                if (obj1 === obj2) {
                    var tmp_0;
                    if (obj1 !== 0) {
                        tmp_0 = true;
                    }
                    else {
                        var tmp_1 = 1 / obj1;
                        tmp_0 = tmp_1 === 1 / obj2;
                    }
                    tmp = tmp_0;
                }
                else {
                    tmp = false;
                }
                return tmp;
            }
            if (isCallableReference(obj1) && isCallableReference(obj2)) {
                if (obj1 === obj2)
                    return true;
                if (obj1.$id != obj2.$id)
                    return false;
                if (obj1.$flags != obj2.$flags)
                    return false;
                if (obj1.$arity != obj2.$arity)
                    return false;
                if (obj1.$bound == null && obj2.$bound == null)
                    return true;
                if (obj1.$bound === obj2.$bound)
                    return true;
                if (!isJsArray(obj1.$bound) || !isJsArray(obj2.$bound))
                    return false;
                var bound1 = obj1.$bound;
                var bound2 = obj2.$bound;
                return contentEqualsInternal(bound1, bound2);
            }
            return obj1 === obj2;
        }
        function hashCode_0(obj) {
            if (obj == null)
                return 0;
            var typeOf = typeof obj;
            var tmp;
            switch (typeOf) {
                case 'object':
                    tmp = 'function' === typeof obj.hashCode ? obj.hashCode() : getObjectHashCode(obj);
                    break;
                case 'function':
                    tmp = isCallableReference(obj) ? getCallableReferenceHashCode(obj) : getObjectHashCode(obj);
                    break;
                case 'number':
                    tmp = getNumberHashCode(obj);
                    break;
                case 'boolean':
                    tmp = getBooleanHashCode(obj);
                    break;
                case 'string':
                    tmp = getStringHashCode(String(obj));
                    break;
                case 'bigint':
                    tmp = getBigIntHashCode(obj);
                    break;
                case 'symbol':
                    tmp = getSymbolHashCode(obj);
                    break;
                default:
                    tmp = function () {
                        throw new Error('Unexpected typeof `' + typeOf + '`');
                    }();
                    break;
            }
            return tmp;
        }
        function getCallableReferenceHashCode(obj) {
            var hash = obj.$flags;
            hash = imul(31, hash) + hashCode_0(obj.$id) | 0;
            var tmp = imul(31, hash);
            var tmp0_elvis_lhs = obj.$arity;
            hash = tmp + (tmp0_elvis_lhs == null ? -1 : tmp0_elvis_lhs) | 0;
            var bound = obj.$bound;
            if (bound != null && isJsArray(bound)) {
                var boundArray = bound;
                hash = imul(31, hash) + contentHashCodeInternal(boundArray) | 0;
            }
            return hash;
        }
        function getBooleanHashCode(value) {
            return value ? 1231 : 1237;
        }
        function getStringHashCode(str) {
            var hash = 0;
            var length = str.length;
            var inductionVariable = 0;
            var last = length - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var code = str.charCodeAt(i);
                    hash = imul(hash, 31) + code | 0;
                } while (!(i === last));
            return hash;
        }
        function getBigIntHashCode(value) {
            var shiftNumber = BigInt(32);
            var mask = BigInt(4.294967295E9);
            var bigNumber = abs(value);
            var hashCode = 0;
            var tmp;
            if (value < 0) {
                tmp = -1;
            }
            else {
                tmp = 1;
            }
            var signum = tmp;
            $l$loop: while (true) {
                if (!!(bigNumber == 0)) {
                    break $l$loop;
                }
                var self_0 = bigNumber & mask;
                var chunk = Number(self_0);
                hashCode = imul(31, hashCode) + chunk | 0;
                bigNumber = bigNumber >> shiftNumber;
            }
            return imul(hashCode, signum);
        }
        function getSymbolHashCode(value) {
            var hashCodeMap = symbolIsSharable(value) ? getSymbolMap() : getSymbolWeakMap();
            var cachedHashCode = hashCodeMap.get(value);
            if (cachedHashCode !== VOID)
                return cachedHashCode;
            var hash = calculateRandomHash();
            hashCodeMap.set(value, hash);
            return hash;
        }
        function symbolIsSharable(symbol) {
            return Symbol.keyFor(symbol) != VOID;
        }
        function getSymbolMap() {
            if (symbolMap === VOID) {
                symbolMap = new Map();
            }
            return symbolMap;
        }
        function getSymbolWeakMap() {
            if (symbolWeakMap === VOID) {
                symbolWeakMap = new WeakMap();
            }
            return symbolWeakMap;
        }
        var symbolMap;
        var symbolWeakMap;
        function unboxIntrinsic(x) {
            var message = 'Should be lowered';
            throw IllegalStateException_init_$Create$_0(toString_1(message));
        }
        function captureStack(instance, constructorFunction) {
            if (Error.captureStackTrace != null) {
                Error.captureStackTrace(instance, constructorFunction);
            }
            else {
                instance.stack = (new Error()).stack;
            }
        }
        function protoOf(constructor) {
            return constructor.prototype;
        }
        function defineMessage(message, cause) {
            var tmp;
            if (isUndefined(message)) {
                var tmp_0;
                if (isUndefined(cause)) {
                    tmp_0 = message;
                }
                else {
                    var tmp1_elvis_lhs = cause == null ? null : cause.toString();
                    tmp_0 = tmp1_elvis_lhs == null ? VOID : tmp1_elvis_lhs;
                }
                tmp = tmp_0;
            }
            else {
                tmp = message == null ? VOID : message;
            }
            return tmp;
        }
        function isUndefined(value) {
            return value === VOID;
        }
        function extendThrowable(this_, message, cause) {
            defineFieldOnInstance(this_, 'message', defineMessage(message, cause));
            defineFieldOnInstance(this_, 'cause', cause);
            defineFieldOnInstance(this_, 'name', Object.getPrototypeOf(this_).constructor.name);
        }
        function defineFieldOnInstance(this_, name, value) {
            Object.defineProperty(this_, name, { configurable: true, writable: true, value: value });
        }
        function THROW_NPE() {
            throw NullPointerException_init_$Create$();
        }
        function THROW_CCE() {
            throw ClassCastException_init_$Create$();
        }
        function THROW_IAE(msg) {
            throw IllegalArgumentException_init_$Create$_0(msg);
        }
        function ensureNotNull(v) {
            var tmp;
            if (v == null) {
                THROW_NPE();
            }
            else {
                tmp = v;
            }
            return tmp;
        }
        function jsGenerateInterfaceSymbol() {
            return generateInterfaceSymbolById();
        }
        function createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity) {
            var undef = VOID;
            return { kind: kind, simpleName: name, associatedObjectKey: associatedObjectKey, associatedObjects: associatedObjects, suspendArity: suspendArity, $kClass$: undef, defaultConstructor: defaultConstructor };
        }
        function initMetadataForClass(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
            var kind = 'class';
            initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
        }
        function initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
            if (!(parent == null)) {
                ctor.prototype = Object.create(parent.prototype);
                ctor.prototype.constructor = ctor;
            }
            var metadata = createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity);
            ctor.$metadata$ = metadata;
            var prototype = ctor.prototype;
            if (!(interfaces == null)) {
                var inductionVariable = 0;
                var last = interfaces.length;
                while (inductionVariable < last) {
                    var i = interfaces[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    Object.assign(prototype, i.prototype);
                    prototype[i.Symbol] = true;
                }
            }
            if (kind === 'interface') {
                ctor.Symbol = generateInterfaceSymbolById();
            }
        }
        function generateInterfaceSymbolById() {
            return '#__interface_' + generateInterfaceId();
        }
        function generateInterfaceId() {
            if (globalInterfaceId === VOID) {
                globalInterfaceId = 0;
            }
            globalInterfaceId = globalInterfaceId + 1 | 0;
            return globalInterfaceId;
        }
        var globalInterfaceId;
        function initMetadataForObject(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
            var kind = 'object';
            initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
        }
        function initMetadataForInterface(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
            var kind = 'interface';
            initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
        }
        function initMetadataForLambda(ctor, parent, interfaces, suspendArity) {
            initMetadataForClass(ctor, 'Lambda', VOID, parent, interfaces, suspendArity, VOID, VOID);
        }
        function initMetadataForCoroutine(ctor, parent, interfaces, suspendArity) {
            initMetadataForClass(ctor, 'Coroutine', VOID, parent, interfaces, suspendArity, VOID, VOID);
        }
        function initMetadataForFunctionReference(ctor, parent, interfaces, suspendArity) {
            initMetadataForClass(ctor, 'FunctionReference', VOID, parent, interfaces, suspendArity, VOID, VOID);
        }
        function initMetadataForCompanion(ctor, parent, interfaces, suspendArity) {
            initMetadataForObject(ctor, 'Companion', VOID, parent, interfaces, suspendArity, VOID, VOID);
        }
        function primitiveArrayConcat(args) {
            var size_local = 0;
            var inductionVariable = 0;
            var last = args.length - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp = size_local;
                    size_local = tmp + args[i].length | 0;
                } while (!(i === last));
            var a = args[0];
            var result = new a.constructor(size_local);
            if (a.$type$ != null) {
                result.$type$ = a.$type$;
            }
            size_local = 0;
            var inductionVariable_0 = 0;
            var last_0 = args.length - 1 | 0;
            if (inductionVariable_0 <= last_0)
                do {
                    var i_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var arr = args[i_0];
                    var inductionVariable_1 = 0;
                    var last_1 = arr.length - 1 | 0;
                    if (inductionVariable_1 <= last_1)
                        do {
                            var j = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var _unary__edvuaz = size_local;
                            size_local = _unary__edvuaz + 1 | 0;
                            result[_unary__edvuaz] = arr[j];
                        } while (!(j === last_1));
                } while (!(i_0 === last_0));
            return result;
        }
        function numberToInt(a) {
            var tmp;
            if (a instanceof Long) {
                tmp = convertToInt(a);
            }
            else {
                tmp = doubleToInt(a);
            }
            return tmp;
        }
        function doubleToInt(a) {
            var tmp;
            if (a > 2147483647) {
                tmp = 2147483647;
            }
            else if (a < -2147483648) {
                tmp = -2147483648;
            }
            else {
                tmp = a | 0;
            }
            return tmp;
        }
        function numberRangeToNumber(start, endInclusive) {
            return new IntRange(start, endInclusive);
        }
        function get_propertyRefClassMetadataCache() {
            _init_properties_reflectRuntime_kt__5r4uu3();
            return propertyRefClassMetadataCache;
        }
        var propertyRefClassMetadataCache;
        function metadataObject() {
            _init_properties_reflectRuntime_kt__5r4uu3();
            return createMetadata('class', VOID, VOID, VOID, VOID, VOID);
        }
        function getPropertyCallableRef(name, paramCount, superType, getter, setter, linkageError) {
            _init_properties_reflectRuntime_kt__5r4uu3();
            getter.get = getter;
            getter.set = setter;
            getter.callableName = name;
            return getPropertyRefClass(getter, getKPropMetadata(paramCount, setter), superType);
        }
        function getPropertyRefClass(obj, metadata, superType) {
            _init_properties_reflectRuntime_kt__5r4uu3();
            obj.$metadata$ = metadata;
            obj.constructor = obj;
            var symbol = superType.Symbol;
            if (symbol != null) {
                obj[symbol] = true;
            }
            Object.assign(obj, superType.prototype);
            return obj;
        }
        function getKPropMetadata(paramCount, setter) {
            _init_properties_reflectRuntime_kt__5r4uu3();
            return get_propertyRefClassMetadataCache()[paramCount][setter == null ? 0 : 1];
        }
        function constructCallableReference(callable, arity, flags, signatureId, name, bounds) {
            _init_properties_reflectRuntime_kt__5r4uu3();
            callable.callableName = name;
            callable.$flags = flags;
            callable.$arity = arity;
            callable.$id = signatureId;
            callable.$bound = bounds;
            return callable;
        }
        var properties_initialized_reflectRuntime_kt_inkhwd;
        function _init_properties_reflectRuntime_kt__5r4uu3() {
            if (!properties_initialized_reflectRuntime_kt_inkhwd) {
                properties_initialized_reflectRuntime_kt_inkhwd = true;
                var tmp = [metadataObject(), metadataObject()];
                var tmp_0 = [metadataObject(), metadataObject()];
                propertyRefClassMetadataCache = [tmp, tmp_0, [metadataObject(), metadataObject()]];
            }
        }
        function isArrayish(o) {
            return isJsArray(o) || isView(o);
        }
        function isJsArray(obj) {
            return Array.isArray(obj);
        }
        function isCallableReference(value) {
            return typeof value === 'function' && value.$flags != null && value.$arity != null;
        }
        function isInterface(obj, iface) {
            return obj[iface.Symbol] === true;
        }
        function isArray(obj) {
            var tmp;
            if (isJsArray(obj)) {
                tmp = !obj.$type$;
            }
            else {
                tmp = false;
            }
            return tmp;
        }
        function isNumber(a) {
            var tmp;
            if (typeof a === 'number') {
                tmp = true;
            }
            else {
                tmp = a instanceof Long;
            }
            return tmp;
        }
        function isComparable(value) {
            var type = typeof value;
            return type === 'string' || type === 'boolean' || isNumber(value) || isInterface(value, Comparable);
        }
        function isCharSequence(value) {
            return typeof value === 'string' || isInterface(value, CharSequence);
        }
        function get_VOID() {
            _init_properties_void_kt__3zg9as();
            return VOID;
        }
        var VOID;
        var properties_initialized_void_kt_e4ret2;
        function _init_properties_void_kt__3zg9as() {
            if (!properties_initialized_void_kt_e4ret2) {
                properties_initialized_void_kt_e4ret2 = true;
                VOID = void 0;
            }
        }
        function asList(_this__u8e3s4) {
            return new ArrayList(_this__u8e3s4);
        }
        function sort(_this__u8e3s4) {
            if (_this__u8e3s4.length > 1) {
                sortArray(_this__u8e3s4);
            }
        }
        function sortWith(_this__u8e3s4, comparator) {
            if (_this__u8e3s4.length > 1) {
                sortArrayWith(_this__u8e3s4, comparator);
            }
        }
        function copyOf(_this__u8e3s4, newSize) {
            if (!(newSize >= 0)) {
                var message = 'Invalid new array size: ' + newSize + '.';
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            var size = _this__u8e3s4.length;
            var tmp;
            if (newSize < 16 || size < 16) {
                tmp = fillFrom(_this__u8e3s4, new Int32Array(newSize));
            }
            else if (newSize > size) {
                var this_0 = new Int32Array(newSize);
                this_0.set(_this__u8e3s4);
                tmp = this_0;
            }
            else {
                tmp = _this__u8e3s4.slice(0, newSize);
            }
            return tmp;
        }
        function copyOf_0(_this__u8e3s4, newSize) {
            if (!(newSize >= 0)) {
                var message = 'Invalid new array size: ' + newSize + '.';
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            return arrayCopyResize(_this__u8e3s4, newSize, null);
        }
        function Comparator() {
        }
        function isNaN_0(_this__u8e3s4) {
            return !(_this__u8e3s4 === _this__u8e3s4);
        }
        function takeHighestOneBit(_this__u8e3s4) {
            var tmp;
            if (_this__u8e3s4 === 0) {
                tmp = 0;
            }
            else {
                tmp = 1 << (31 - clz32(_this__u8e3s4) | 0);
            }
            return tmp;
        }
        function Unit() {
        }
        protoOf(Unit).toString = function () {
            return 'kotlin.Unit';
        };
        var Unit_instance;
        function Unit_getInstance() {
            return Unit_instance;
        }
        function collectionToArray(collection) {
            return collectionToArrayCommonImpl(collection);
        }
        function listOf(element) {
            var tmp$ret$0 = [element];
            return new ArrayList(tmp$ret$0);
        }
        function checkCountOverflow(count) {
            if (count < 0) {
                throwCountOverflow();
            }
            return count;
        }
        function checkIndexOverflow(index) {
            if (index < 0) {
                throwIndexOverflow();
            }
            return index;
        }
        function copyToArray(collection) {
            var tmp;
            if (collection.toArray !== undefined) {
                tmp = collection.toArray();
            }
            else {
                tmp = collectionToArray(collection);
            }
            return tmp;
        }
        function sort_0(_this__u8e3s4) {
            collectionsSort(_this__u8e3s4, naturalOrder());
        }
        function sortWith_0(_this__u8e3s4, comparator) {
            collectionsSort(_this__u8e3s4, comparator);
        }
        function mapCapacity(expectedSize) {
            return expectedSize;
        }
        function setOf(element) {
            return hashSetOf([element]);
        }
        function collectionsSort(list, comparator) {
            if (list.get_size_woubt6_k$() <= 1)
                return Unit_instance;
            var array = copyToArray(list);
            sortArrayWith(array, comparator);
            var inductionVariable = 0;
            var last = array.length;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    list.set_82063s_k$(i, array[i]);
                } while (inductionVariable < last);
        }
        function arrayCopy(source, destination, destinationOffset, startIndex, endIndex) {
            Companion_instance_3.checkRangeIndexes_mmy49x_k$(startIndex, endIndex, source.length);
            var rangeSize = endIndex - startIndex | 0;
            Companion_instance_3.checkRangeIndexes_mmy49x_k$(destinationOffset, destinationOffset + rangeSize | 0, destination.length);
            if (isView(destination) && isView(source)) {
                var subrange = source.subarray(startIndex, endIndex);
                destination.set(subrange, destinationOffset);
            }
            else {
                if (!(source === destination) || destinationOffset <= startIndex) {
                    var inductionVariable = 0;
                    if (inductionVariable < rangeSize)
                        do {
                            var index = inductionVariable;
                            inductionVariable = inductionVariable + 1 | 0;
                            destination[destinationOffset + index | 0] = source[startIndex + index | 0];
                        } while (inductionVariable < rangeSize);
                }
                else {
                    var inductionVariable_0 = rangeSize - 1 | 0;
                    if (0 <= inductionVariable_0)
                        do {
                            var index_0 = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + -1 | 0;
                            destination[destinationOffset + index_0 | 0] = source[startIndex + index_0 | 0];
                        } while (0 <= inductionVariable_0);
                }
            }
        }
        function AbstractMutableCollection() {
            AbstractCollection.call(this);
        }
        protoOf(AbstractMutableCollection).remove_cedx0m_k$ = function (element) {
            this.checkIsMutable_jn1ih0_k$();
            var iterator = this.iterator_jk1svi_k$();
            while (iterator.hasNext_bitz1p_k$()) {
                if (equals(iterator.next_20eer_k$(), element)) {
                    iterator.remove_ldkf9o_k$();
                    return true;
                }
            }
            return false;
        };
        protoOf(AbstractMutableCollection).addAll_h3ej1q_k$ = function (elements) {
            this.checkIsMutable_jn1ih0_k$();
            var modified = false;
            var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (this.add_utx5q5_k$(element))
                    modified = true;
            }
            return modified;
        };
        protoOf(AbstractMutableCollection).toJSON = function () {
            return this.toArray();
        };
        protoOf(AbstractMutableCollection).checkIsMutable_jn1ih0_k$ = function () {
        };
        function IteratorImpl($outer) {
            this.$this_1 = $outer;
            this.index_1 = 0;
            this.last_1 = -1;
        }
        protoOf(IteratorImpl).hasNext_bitz1p_k$ = function () {
            return this.index_1 < this.$this_1.get_size_woubt6_k$();
        };
        protoOf(IteratorImpl).next_20eer_k$ = function () {
            if (!this.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            tmp.last_1 = _unary__edvuaz;
            return this.$this_1.get_c1px32_k$(this.last_1);
        };
        protoOf(IteratorImpl).remove_ldkf9o_k$ = function () {
            if (!!(this.last_1 === -1)) {
                var message = 'Call next() or previous() before removing element from the iterator.';
                throw IllegalStateException_init_$Create$_0(toString_1(message));
            }
            this.$this_1.removeAt_6niowx_k$(this.last_1);
            this.index_1 = this.last_1;
            this.last_1 = -1;
        };
        function ListIteratorImpl($outer, index) {
            this.$this_2 = $outer;
            IteratorImpl.call(this, $outer);
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this.$this_2.get_size_woubt6_k$());
            this.index_1 = index;
        }
        protoOf(ListIteratorImpl).hasPrevious_qh0629_k$ = function () {
            return this.index_1 > 0;
        };
        protoOf(ListIteratorImpl).previous_l2dfd5_k$ = function () {
            if (!this.hasPrevious_qh0629_k$())
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            this.index_1 = this.index_1 - 1 | 0;
            tmp.last_1 = this.index_1;
            return this.$this_2.get_c1px32_k$(this.last_1);
        };
        function SubList(list, fromIndex, toIndex) {
            AbstractMutableList.call(this);
            this.list_1 = list;
            this.fromIndex_1 = fromIndex;
            this._size_1 = 0;
            Companion_instance_3.checkRangeIndexes_mmy49x_k$(this.fromIndex_1, toIndex, this.list_1.get_size_woubt6_k$());
            this._size_1 = toIndex - this.fromIndex_1 | 0;
        }
        protoOf(SubList).add_dl6gt3_k$ = function (index, element) {
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this._size_1);
            this.list_1.add_dl6gt3_k$(this.fromIndex_1 + index | 0, element);
            this._size_1 = this._size_1 + 1 | 0;
        };
        protoOf(SubList).get_c1px32_k$ = function (index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this._size_1);
            return this.list_1.get_c1px32_k$(this.fromIndex_1 + index | 0);
        };
        protoOf(SubList).removeAt_6niowx_k$ = function (index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this._size_1);
            var result = this.list_1.removeAt_6niowx_k$(this.fromIndex_1 + index | 0);
            this._size_1 = this._size_1 - 1 | 0;
            return result;
        };
        protoOf(SubList).set_82063s_k$ = function (index, element) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this._size_1);
            return this.list_1.set_82063s_k$(this.fromIndex_1 + index | 0, element);
        };
        protoOf(SubList).get_size_woubt6_k$ = function () {
            return this._size_1;
        };
        protoOf(SubList).checkIsMutable_jn1ih0_k$ = function () {
            return this.list_1.checkIsMutable_jn1ih0_k$();
        };
        function AbstractMutableList() {
            AbstractMutableCollection.call(this);
            this.modCount_1 = 0;
        }
        protoOf(AbstractMutableList).add_utx5q5_k$ = function (element) {
            this.checkIsMutable_jn1ih0_k$();
            this.add_dl6gt3_k$(this.get_size_woubt6_k$(), element);
            return true;
        };
        protoOf(AbstractMutableList).iterator_jk1svi_k$ = function () {
            return new IteratorImpl(this);
        };
        protoOf(AbstractMutableList).contains_aljjnj_k$ = function (element) {
            return this.indexOf_si1fv9_k$(element) >= 0;
        };
        protoOf(AbstractMutableList).indexOf_si1fv9_k$ = function (element) {
            var tmp$ret$0;
            $l$block: {
                var index = 0;
                var _iterator__ex2g4s = this.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s.next_20eer_k$();
                    if (equals(item, element)) {
                        tmp$ret$0 = index;
                        break $l$block;
                    }
                    index = index + 1 | 0;
                }
                tmp$ret$0 = -1;
            }
            return tmp$ret$0;
        };
        protoOf(AbstractMutableList).listIterator_70e65o_k$ = function (index) {
            return new ListIteratorImpl(this, index);
        };
        protoOf(AbstractMutableList).subList_xle3r2_k$ = function (fromIndex, toIndex) {
            return new SubList(this, fromIndex, toIndex);
        };
        protoOf(AbstractMutableList).equals = function (other) {
            if (other === this)
                return true;
            if (!(!(other == null) ? isInterface(other, KtList) : false))
                return false;
            return Companion_instance_3.orderedEquals_jt170c_k$(this, other);
        };
        protoOf(AbstractMutableList).hashCode = function () {
            return Companion_instance_3.orderedHashCode_srkix_k$(this);
        };
        function AbstractMutableMap() {
            AbstractMap.call(this);
            this.keysView_1 = null;
            this.valuesView_1 = null;
        }
        protoOf(AbstractMutableMap).createKeysView_aa1bmb_k$ = function () {
            return new HashMapKeysDefault(this);
        };
        protoOf(AbstractMutableMap).get_keys_wop4xp_k$ = function () {
            var tmp0_elvis_lhs = this.keysView_1;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                var this_0 = this.createKeysView_aa1bmb_k$();
                this.keysView_1 = this_0;
                tmp = this_0;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            return tmp;
        };
        protoOf(AbstractMutableMap).remove_gppy8k_k$ = function (key) {
            this.checkIsMutable_jn1ih0_k$();
            var iter = this.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (iter.hasNext_bitz1p_k$()) {
                var entry = iter.next_20eer_k$();
                var k = entry.get_key_18j28a_k$();
                if (equals(key, k)) {
                    var value = entry.get_value_j01efc_k$();
                    iter.remove_ldkf9o_k$();
                    return value;
                }
            }
            return null;
        };
        protoOf(AbstractMutableMap).checkIsMutable_jn1ih0_k$ = function () {
        };
        function AbstractMutableSet() {
            AbstractMutableCollection.call(this);
        }
        protoOf(AbstractMutableSet).equals = function (other) {
            if (other === this)
                return true;
            if (!(!(other == null) ? isInterface(other, KtSet) : false))
                return false;
            return Companion_instance_5.setEquals_mjzluv_k$(this, other);
        };
        protoOf(AbstractMutableSet).hashCode = function () {
            return Companion_instance_5.unorderedHashCode_8c2ypq_k$(this);
        };
        function arrayOfUninitializedElements(capacity) {
            if (!(capacity >= 0)) {
                var message = 'capacity must be non-negative.';
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            return Array(capacity);
        }
        function resetRange(_this__u8e3s4, fromIndex, toIndex) {
            _this__u8e3s4.fill(null, fromIndex, toIndex);
        }
        function copyOfUninitializedElements(_this__u8e3s4, newSize) {
            return copyOf_0(_this__u8e3s4, newSize);
        }
        function resetAt(_this__u8e3s4, index) {
            _this__u8e3s4[index] = null;
        }
        function Companion_1() {
            Companion_instance_1 = this;
            var tmp = this;
            var this_0 = ArrayList_init_$Create$_0(0);
            this_0.isReadOnly_1 = true;
            tmp.Empty_1 = this_0;
        }
        var Companion_instance_1;
        function Companion_getInstance_1() {
            if (Companion_instance_1 == null)
                new Companion_1();
            return Companion_instance_1;
        }
        function ArrayList_init_$Init$($this) {
            var tmp$ret$0 = [];
            ArrayList.call($this, tmp$ret$0);
            return $this;
        }
        function ArrayList_init_$Create$() {
            return ArrayList_init_$Init$(objectCreate(protoOf(ArrayList)));
        }
        function ArrayList_init_$Init$_0(initialCapacity, $this) {
            var tmp$ret$0 = [];
            ArrayList.call($this, tmp$ret$0);
            if (!(initialCapacity >= 0)) {
                var message = 'Negative initial capacity: ' + initialCapacity;
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            return $this;
        }
        function ArrayList_init_$Create$_0(initialCapacity) {
            return ArrayList_init_$Init$_0(initialCapacity, objectCreate(protoOf(ArrayList)));
        }
        function ArrayList_init_$Init$_1(elements, $this) {
            var tmp$ret$0 = copyToArray(elements);
            ArrayList.call($this, tmp$ret$0);
            return $this;
        }
        function ArrayList_init_$Create$_1(elements) {
            return ArrayList_init_$Init$_1(elements, objectCreate(protoOf(ArrayList)));
        }
        function increaseLength($this, amount) {
            var previous = $this.get_size_woubt6_k$();
            $this.array_1.length = $this.get_size_woubt6_k$() + amount | 0;
            return previous;
        }
        function rangeCheck($this, index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, $this.get_size_woubt6_k$());
            return index;
        }
        function insertionRangeCheck($this, index) {
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, $this.get_size_woubt6_k$());
            return index;
        }
        function ArrayList(array) {
            Companion_getInstance_1();
            AbstractMutableList.call(this);
            this.array_1 = array;
            this.isReadOnly_1 = false;
        }
        protoOf(ArrayList).get_size_woubt6_k$ = function () {
            return this.array_1.length;
        };
        protoOf(ArrayList).get_c1px32_k$ = function (index) {
            return this.array_1[rangeCheck(this, index)];
        };
        protoOf(ArrayList).set_82063s_k$ = function (index, element) {
            this.checkIsMutable_jn1ih0_k$();
            rangeCheck(this, index);
            var this_0 = this.array_1[index];
            this.array_1[index] = element;
            return this_0;
        };
        protoOf(ArrayList).add_utx5q5_k$ = function (element) {
            this.checkIsMutable_jn1ih0_k$();
            this.array_1.push(element);
            this.modCount_1 = this.modCount_1 + 1 | 0;
            return true;
        };
        protoOf(ArrayList).add_dl6gt3_k$ = function (index, element) {
            this.checkIsMutable_jn1ih0_k$();
            this.array_1.splice(insertionRangeCheck(this, index), 0, element);
            this.modCount_1 = this.modCount_1 + 1 | 0;
        };
        protoOf(ArrayList).addAll_h3ej1q_k$ = function (elements) {
            this.checkIsMutable_jn1ih0_k$();
            if (elements.isEmpty_y1axqb_k$())
                return false;
            var offset = increaseLength(this, elements.get_size_woubt6_k$());
            var index = 0;
            var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var index_0 = checkIndexOverflow(_unary__edvuaz);
                this.array_1[offset + index_0 | 0] = item;
            }
            this.modCount_1 = this.modCount_1 + 1 | 0;
            return true;
        };
        protoOf(ArrayList).removeAt_6niowx_k$ = function (index) {
            this.checkIsMutable_jn1ih0_k$();
            rangeCheck(this, index);
            this.modCount_1 = this.modCount_1 + 1 | 0;
            var tmp;
            if (index === get_lastIndex_1(this)) {
                tmp = this.array_1.pop();
            }
            else {
                tmp = this.array_1.splice(index, 1)[0];
            }
            return tmp;
        };
        protoOf(ArrayList).remove_cedx0m_k$ = function (element) {
            this.checkIsMutable_jn1ih0_k$();
            var inductionVariable = 0;
            var last = this.array_1.length - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (equals(this.array_1[index], element)) {
                        this.array_1.splice(index, 1);
                        this.modCount_1 = this.modCount_1 + 1 | 0;
                        return true;
                    }
                } while (inductionVariable <= last);
            return false;
        };
        protoOf(ArrayList).indexOf_si1fv9_k$ = function (element) {
            return indexOf(this.array_1, element);
        };
        protoOf(ArrayList).toString = function () {
            return arrayToString(this.array_1);
        };
        protoOf(ArrayList).toArray_jjyjqa_k$ = function () {
            return [].slice.call(this.array_1);
        };
        protoOf(ArrayList).toArray = function () {
            return this.toArray_jjyjqa_k$();
        };
        protoOf(ArrayList).checkIsMutable_jn1ih0_k$ = function () {
            if (this.isReadOnly_1)
                throw UnsupportedOperationException_init_$Create$();
        };
        var _stableSortingIsSupported;
        function sortArrayWith(array, comparator) {
            if (getStableSortingIsSupported()) {
                var comparison = sortArrayWith$lambda(comparator);
                array.sort(comparison);
            }
            else {
                mergeSort(array, 0, get_lastIndex_0(array), comparator);
            }
        }
        function sortArray(array) {
            if (getStableSortingIsSupported()) {
                var comparison = sortArray$lambda;
                array.sort(comparison);
            }
            else {
                mergeSort(array, 0, get_lastIndex_0(array), naturalOrder());
            }
        }
        function getStableSortingIsSupported() {
            var tmp0_safe_receiver = _stableSortingIsSupported;
            if (tmp0_safe_receiver == null)
                null;
            else {
                return tmp0_safe_receiver;
            }
            _stableSortingIsSupported = false;
            var array = [];
            var inductionVariable = 0;
            if (inductionVariable < 600)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    array.push(index);
                } while (inductionVariable < 600);
            var comparison = getStableSortingIsSupported$lambda;
            array.sort(comparison);
            var inductionVariable_0 = 1;
            var last = array.length;
            if (inductionVariable_0 < last)
                do {
                    var index_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var a = array[index_0 - 1 | 0];
                    var b = array[index_0];
                    if ((a & 3) === (b & 3) && a >= b)
                        return false;
                } while (inductionVariable_0 < last);
            _stableSortingIsSupported = true;
            return true;
        }
        function mergeSort(array, start, endInclusive, comparator) {
            var size = array.length;
            var buffer = Array(size);
            var result = mergeSort_0(array, buffer, start, endInclusive, comparator);
            if (!(result === array)) {
                var inductionVariable = start;
                if (inductionVariable <= endInclusive)
                    do {
                        var i = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        array[i] = result[i];
                    } while (!(i === endInclusive));
            }
        }
        function mergeSort_0(array, buffer, start, end, comparator) {
            if (start === end) {
                return array;
            }
            var median = (start + end | 0) / 2 | 0;
            var left = mergeSort_0(array, buffer, start, median, comparator);
            var right = mergeSort_0(array, buffer, median + 1 | 0, end, comparator);
            var target = left === buffer ? array : buffer;
            var leftIndex = start;
            var rightIndex = median + 1 | 0;
            var inductionVariable = start;
            if (inductionVariable <= end)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (leftIndex <= median && rightIndex <= end) {
                        var leftValue = left[leftIndex];
                        var rightValue = right[rightIndex];
                        if (comparator.compare(leftValue, rightValue) <= 0) {
                            target[i] = leftValue;
                            leftIndex = leftIndex + 1 | 0;
                        }
                        else {
                            target[i] = rightValue;
                            rightIndex = rightIndex + 1 | 0;
                        }
                    }
                    else if (leftIndex <= median) {
                        target[i] = left[leftIndex];
                        leftIndex = leftIndex + 1 | 0;
                    }
                    else {
                        target[i] = right[rightIndex];
                        rightIndex = rightIndex + 1 | 0;
                    }
                } while (!(i === end));
            return target;
        }
        function sortArrayWith$lambda($comparator) {
            return function (a, b) {
                return $comparator.compare(a, b);
            };
        }
        function sortArray$lambda(a, b) {
            return compareTo(a, b);
        }
        function getStableSortingIsSupported$lambda(a, b) {
            return (a & 3) - (b & 3) | 0;
        }
        function HashMap_init_$Init$(internalMap, $this) {
            AbstractMutableMap.call($this);
            HashMap.call($this);
            $this.internalMap_1 = internalMap;
            return $this;
        }
        function HashMap_init_$Init$_0($this) {
            HashMap_init_$Init$(InternalHashMap_init_$Create$(), $this);
            return $this;
        }
        function HashMap_init_$Create$() {
            return HashMap_init_$Init$_0(objectCreate(protoOf(HashMap)));
        }
        function HashMap_init_$Init$_1(initialCapacity, loadFactor, $this) {
            HashMap_init_$Init$(InternalHashMap_init_$Create$_1(initialCapacity, loadFactor), $this);
            return $this;
        }
        function HashMap_init_$Init$_2(initialCapacity, $this) {
            HashMap_init_$Init$_1(initialCapacity, 1.0, $this);
            return $this;
        }
        protoOf(HashMap).containsKey_aw81wo_k$ = function (key) {
            return this.internalMap_1.contains_vbgn2f_k$(key);
        };
        protoOf(HashMap).createKeysView_aa1bmb_k$ = function () {
            return new HashMapKeys(this.internalMap_1);
        };
        protoOf(HashMap).get_entries_p20ztl_k$ = function () {
            var tmp0_elvis_lhs = this.entriesView_1;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                var this_0 = new HashMapEntrySet(this.internalMap_1);
                this.entriesView_1 = this_0;
                tmp = this_0;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            return tmp;
        };
        protoOf(HashMap).get_wei43m_k$ = function (key) {
            return this.internalMap_1.get_wei43m_k$(key);
        };
        protoOf(HashMap).put_4fpzoq_k$ = function (key, value) {
            return this.internalMap_1.put_4fpzoq_k$(key, value);
        };
        protoOf(HashMap).remove_gppy8k_k$ = function (key) {
            return this.internalMap_1.remove_gppy8k_k$(key);
        };
        protoOf(HashMap).get_size_woubt6_k$ = function () {
            return this.internalMap_1.get_size_woubt6_k$();
        };
        function HashMap() {
            this.entriesView_1 = null;
        }
        function HashMapKeys(backing) {
            AbstractMutableSet.call(this);
            this.backing_1 = backing;
        }
        protoOf(HashMapKeys).get_size_woubt6_k$ = function () {
            return this.backing_1.get_size_woubt6_k$();
        };
        protoOf(HashMapKeys).isEmpty_y1axqb_k$ = function () {
            return this.backing_1.get_size_woubt6_k$() === 0;
        };
        protoOf(HashMapKeys).contains_aljjnj_k$ = function (element) {
            return this.backing_1.contains_vbgn2f_k$(element);
        };
        protoOf(HashMapKeys).add_utx5q5_k$ = function (element) {
            throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(HashMapKeys).addAll_h3ej1q_k$ = function (elements) {
            throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(HashMapKeys).remove_cedx0m_k$ = function (element) {
            return this.backing_1.removeKey_ijmwbh_k$(element);
        };
        protoOf(HashMapKeys).iterator_jk1svi_k$ = function () {
            return this.backing_1.keysIterator_mjslfm_k$();
        };
        protoOf(HashMapKeys).checkIsMutable_jn1ih0_k$ = function () {
            return this.backing_1.checkIsMutable_h5js84_k$();
        };
        function HashMapEntrySet(backing) {
            HashMapEntrySetBase.call(this, backing);
        }
        protoOf(HashMapEntrySet).iterator_jk1svi_k$ = function () {
            return this.backing_1.entriesIterator_or017i_k$();
        };
        function HashMapEntrySetBase(backing) {
            AbstractMutableSet.call(this);
            this.backing_1 = backing;
        }
        protoOf(HashMapEntrySetBase).get_size_woubt6_k$ = function () {
            return this.backing_1.get_size_woubt6_k$();
        };
        protoOf(HashMapEntrySetBase).isEmpty_y1axqb_k$ = function () {
            return this.backing_1.get_size_woubt6_k$() === 0;
        };
        protoOf(HashMapEntrySetBase).contains_pftbw2_k$ = function (element) {
            return this.backing_1.containsEntry_jg6xfi_k$(element);
        };
        protoOf(HashMapEntrySetBase).contains_aljjnj_k$ = function (element) {
            if (!(!(element == null) ? isInterface(element, Entry) : false))
                return false;
            return this.contains_pftbw2_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
        };
        protoOf(HashMapEntrySetBase).add_k8z7xs_k$ = function (element) {
            throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(HashMapEntrySetBase).add_utx5q5_k$ = function (element) {
            return this.add_k8z7xs_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
        };
        protoOf(HashMapEntrySetBase).addAll_h3ej1q_k$ = function (elements) {
            throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(HashMapEntrySetBase).remove_z40ynn_k$ = function (element) {
            return this.backing_1.removeEntry_dxtz15_k$(element);
        };
        protoOf(HashMapEntrySetBase).remove_cedx0m_k$ = function (element) {
            if (!(!(element == null) ? isInterface(element, Entry) : false))
                return false;
            return this.remove_z40ynn_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
        };
        protoOf(HashMapEntrySetBase).containsAll_bwkf3g_k$ = function (elements) {
            return this.backing_1.containsAllEntries_m9iqdx_k$(elements);
        };
        protoOf(HashMapEntrySetBase).checkIsMutable_jn1ih0_k$ = function () {
            return this.backing_1.checkIsMutable_h5js84_k$();
        };
        function HashMapKeysDefault$iterator$1($entryIterator) {
            this.$entryIterator_1 = $entryIterator;
        }
        protoOf(HashMapKeysDefault$iterator$1).hasNext_bitz1p_k$ = function () {
            return this.$entryIterator_1.hasNext_bitz1p_k$();
        };
        protoOf(HashMapKeysDefault$iterator$1).next_20eer_k$ = function () {
            return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$();
        };
        protoOf(HashMapKeysDefault$iterator$1).remove_ldkf9o_k$ = function () {
            return this.$entryIterator_1.remove_ldkf9o_k$();
        };
        function HashMapKeysDefault(backingMap) {
            AbstractMutableSet.call(this);
            this.backingMap_1 = backingMap;
        }
        protoOf(HashMapKeysDefault).add_b330zt_k$ = function (element) {
            throw UnsupportedOperationException_init_$Create$_0('Add is not supported on keys');
        };
        protoOf(HashMapKeysDefault).add_utx5q5_k$ = function (element) {
            return this.add_b330zt_k$(element);
        };
        protoOf(HashMapKeysDefault).contains_vbgn2f_k$ = function (element) {
            return this.backingMap_1.containsKey_aw81wo_k$(element);
        };
        protoOf(HashMapKeysDefault).contains_aljjnj_k$ = function (element) {
            if (!true)
                return false;
            return this.contains_vbgn2f_k$(element);
        };
        protoOf(HashMapKeysDefault).iterator_jk1svi_k$ = function () {
            var entryIterator = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            return new HashMapKeysDefault$iterator$1(entryIterator);
        };
        protoOf(HashMapKeysDefault).remove_gppy8k_k$ = function (element) {
            this.checkIsMutable_jn1ih0_k$();
            if (this.backingMap_1.containsKey_aw81wo_k$(element)) {
                this.backingMap_1.remove_gppy8k_k$(element);
                return true;
            }
            return false;
        };
        protoOf(HashMapKeysDefault).remove_cedx0m_k$ = function (element) {
            if (!true)
                return false;
            return this.remove_gppy8k_k$(element);
        };
        protoOf(HashMapKeysDefault).get_size_woubt6_k$ = function () {
            return this.backingMap_1.get_size_woubt6_k$();
        };
        protoOf(HashMapKeysDefault).checkIsMutable_jn1ih0_k$ = function () {
            return this.backingMap_1.checkIsMutable_jn1ih0_k$();
        };
        function HashSet_init_$Init$(map, $this) {
            AbstractMutableSet.call($this);
            HashSet.call($this);
            $this.internalMap_1 = map;
            return $this;
        }
        function HashSet_init_$Init$_0($this) {
            HashSet_init_$Init$(InternalHashMap_init_$Create$(), $this);
            return $this;
        }
        function HashSet_init_$Create$() {
            return HashSet_init_$Init$_0(objectCreate(protoOf(HashSet)));
        }
        function HashSet_init_$Init$_1(elements, $this) {
            HashSet_init_$Init$(InternalHashMap_init_$Create$_0(elements.get_size_woubt6_k$()), $this);
            var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                $this.internalMap_1.put_4fpzoq_k$(element, true);
            }
            return $this;
        }
        function HashSet_init_$Create$_0(elements) {
            return HashSet_init_$Init$_1(elements, objectCreate(protoOf(HashSet)));
        }
        function HashSet_init_$Init$_2(initialCapacity, loadFactor, $this) {
            HashSet_init_$Init$(InternalHashMap_init_$Create$_1(initialCapacity, loadFactor), $this);
            return $this;
        }
        function HashSet_init_$Init$_3(initialCapacity, $this) {
            HashSet_init_$Init$_2(initialCapacity, 1.0, $this);
            return $this;
        }
        function HashSet_init_$Create$_1(initialCapacity) {
            return HashSet_init_$Init$_3(initialCapacity, objectCreate(protoOf(HashSet)));
        }
        protoOf(HashSet).add_utx5q5_k$ = function (element) {
            return this.internalMap_1.put_4fpzoq_k$(element, true) == null;
        };
        protoOf(HashSet).contains_aljjnj_k$ = function (element) {
            return this.internalMap_1.contains_vbgn2f_k$(element);
        };
        protoOf(HashSet).isEmpty_y1axqb_k$ = function () {
            return this.internalMap_1.get_size_woubt6_k$() === 0;
        };
        protoOf(HashSet).iterator_jk1svi_k$ = function () {
            return this.internalMap_1.keysIterator_mjslfm_k$();
        };
        protoOf(HashSet).remove_cedx0m_k$ = function (element) {
            return !(this.internalMap_1.remove_gppy8k_k$(element) == null);
        };
        protoOf(HashSet).get_size_woubt6_k$ = function () {
            return this.internalMap_1.get_size_woubt6_k$();
        };
        function HashSet() {
        }
        function computeHashSize($this, capacity) {
            return takeHighestOneBit(imul(coerceAtLeast_0(capacity, 1), 3));
        }
        function computeShift($this, hashSize) {
            return clz32(hashSize) + 1 | 0;
        }
        function checkForComodification($this) {
            if (!($this.map_1.modCount_1 === $this.expectedModCount_1))
                throw ConcurrentModificationException_init_$Create$_0('The backing map has been modified after this entry was obtained.');
        }
        function InternalHashMap_init_$Init$($this) {
            InternalHashMap_init_$Init$_0(8, $this);
            return $this;
        }
        function InternalHashMap_init_$Create$() {
            return InternalHashMap_init_$Init$(objectCreate(protoOf(InternalHashMap)));
        }
        function InternalHashMap_init_$Init$_0(initialCapacity, $this) {
            InternalHashMap.call($this, arrayOfUninitializedElements(initialCapacity), null, new Int32Array(initialCapacity), new Int32Array(computeHashSize(Companion_instance_2, initialCapacity)), 2, 0);
            return $this;
        }
        function InternalHashMap_init_$Create$_0(initialCapacity) {
            return InternalHashMap_init_$Init$_0(initialCapacity, objectCreate(protoOf(InternalHashMap)));
        }
        function InternalHashMap_init_$Init$_1(initialCapacity, loadFactor, $this) {
            InternalHashMap_init_$Init$_0(initialCapacity, $this);
            if (!(loadFactor > 0)) {
                var message = 'Non-positive load factor: ' + loadFactor;
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            return $this;
        }
        function InternalHashMap_init_$Create$_1(initialCapacity, loadFactor) {
            return InternalHashMap_init_$Init$_1(initialCapacity, loadFactor, objectCreate(protoOf(InternalHashMap)));
        }
        function _get_capacity__a9k9f3($this) {
            return $this.keysArray_1.length;
        }
        function _get_hashSize__tftcho($this) {
            return $this.hashArray_1.length;
        }
        function registerModification($this) {
            $this.modCount_1 = $this.modCount_1 + 1 | 0;
        }
        function ensureExtraCapacity($this, n) {
            if (shouldCompact($this, n)) {
                compact($this, true);
            }
            else {
                ensureCapacity($this, $this.length_1 + n | 0);
            }
        }
        function shouldCompact($this, extraCapacity) {
            var spareCapacity = _get_capacity__a9k9f3($this) - $this.length_1 | 0;
            var gaps = $this.length_1 - $this.get_size_woubt6_k$() | 0;
            return spareCapacity < extraCapacity && (gaps + spareCapacity | 0) >= extraCapacity && gaps >= (_get_capacity__a9k9f3($this) / 4 | 0);
        }
        function ensureCapacity($this, minCapacity) {
            if (minCapacity < 0)
                throw RuntimeException_init_$Create$_0('too many elements');
            if (minCapacity > _get_capacity__a9k9f3($this)) {
                var newSize = Companion_instance_3.newCapacity_k5ozfy_k$(_get_capacity__a9k9f3($this), minCapacity);
                $this.keysArray_1 = copyOfUninitializedElements($this.keysArray_1, newSize);
                var tmp = $this;
                var tmp0_safe_receiver = $this.valuesArray_1;
                tmp.valuesArray_1 = tmp0_safe_receiver == null ? null : copyOfUninitializedElements(tmp0_safe_receiver, newSize);
                $this.presenceArray_1 = copyOf($this.presenceArray_1, newSize);
                var newHashSize = computeHashSize(Companion_instance_2, newSize);
                if (newHashSize > _get_hashSize__tftcho($this)) {
                    rehash($this, newHashSize);
                }
            }
        }
        function allocateValuesArray($this) {
            var curValuesArray = $this.valuesArray_1;
            if (!(curValuesArray == null))
                return curValuesArray;
            var newValuesArray = arrayOfUninitializedElements(_get_capacity__a9k9f3($this));
            $this.valuesArray_1 = newValuesArray;
            return newValuesArray;
        }
        function hash($this, key) {
            return key == null ? 0 : imul(hashCode_0(key), -1640531527) >>> $this.hashShift_1 | 0;
        }
        function compact($this, updateHashArray) {
            var i = 0;
            var j = 0;
            var valuesArray = $this.valuesArray_1;
            while (i < $this.length_1) {
                var hash = $this.presenceArray_1[i];
                if (hash >= 0) {
                    $this.keysArray_1[j] = $this.keysArray_1[i];
                    if (!(valuesArray == null)) {
                        valuesArray[j] = valuesArray[i];
                    }
                    if (updateHashArray) {
                        $this.presenceArray_1[j] = hash;
                        $this.hashArray_1[hash] = j + 1 | 0;
                    }
                    j = j + 1 | 0;
                }
                i = i + 1 | 0;
            }
            resetRange($this.keysArray_1, j, $this.length_1);
            if (valuesArray == null)
                null;
            else {
                resetRange(valuesArray, j, $this.length_1);
            }
            $this.length_1 = j;
        }
        function rehash($this, newHashSize) {
            registerModification($this);
            if ($this.length_1 > $this._size_1) {
                compact($this, false);
            }
            $this.hashArray_1 = new Int32Array(newHashSize);
            $this.hashShift_1 = computeShift(Companion_instance_2, newHashSize);
            var i = 0;
            while (i < $this.length_1) {
                var _unary__edvuaz = i;
                i = _unary__edvuaz + 1 | 0;
                if (!putRehash($this, _unary__edvuaz)) {
                    throw IllegalStateException_init_$Create$_0('This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?');
                }
            }
        }
        function putRehash($this, i) {
            var hash_0 = hash($this, $this.keysArray_1[i]);
            var probesLeft = $this.maxProbeDistance_1;
            while (true) {
                var index = $this.hashArray_1[hash_0];
                if (index === 0) {
                    $this.hashArray_1[hash_0] = i + 1 | 0;
                    $this.presenceArray_1[i] = hash_0;
                    return true;
                }
                probesLeft = probesLeft - 1 | 0;
                if (probesLeft < 0)
                    return false;
                var _unary__edvuaz = hash_0;
                hash_0 = _unary__edvuaz - 1 | 0;
                if (_unary__edvuaz === 0)
                    hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
            }
        }
        function findKey($this, key) {
            var hash_0 = hash($this, key);
            var probesLeft = $this.maxProbeDistance_1;
            while (true) {
                var index = $this.hashArray_1[hash_0];
                if (index === 0)
                    return -1;
                if (equals($this.keysArray_1[index - 1 | 0], key))
                    return index - 1 | 0;
                probesLeft = probesLeft - 1 | 0;
                if (probesLeft < 0)
                    return -1;
                var _unary__edvuaz = hash_0;
                hash_0 = _unary__edvuaz - 1 | 0;
                if (_unary__edvuaz === 0)
                    hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
            }
        }
        function addKey($this, key) {
            $this.checkIsMutable_h5js84_k$();
            retry: while (true) {
                var hash_0 = hash($this, key);
                var tentativeMaxProbeDistance = coerceAtMost_0(imul($this.maxProbeDistance_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
                var probeDistance = 0;
                while (true) {
                    var index = $this.hashArray_1[hash_0];
                    if (index === 0) {
                        if ($this.length_1 >= _get_capacity__a9k9f3($this)) {
                            ensureExtraCapacity($this, 1);
                            continue retry;
                        }
                        var _unary__edvuaz = $this.length_1;
                        $this.length_1 = _unary__edvuaz + 1 | 0;
                        var putIndex = _unary__edvuaz;
                        $this.keysArray_1[putIndex] = key;
                        $this.presenceArray_1[putIndex] = hash_0;
                        $this.hashArray_1[hash_0] = putIndex + 1 | 0;
                        $this._size_1 = $this._size_1 + 1 | 0;
                        registerModification($this);
                        if (probeDistance > $this.maxProbeDistance_1)
                            $this.maxProbeDistance_1 = probeDistance;
                        return putIndex;
                    }
                    if (equals($this.keysArray_1[index - 1 | 0], key)) {
                        return -index | 0;
                    }
                    probeDistance = probeDistance + 1 | 0;
                    if (probeDistance > tentativeMaxProbeDistance) {
                        rehash($this, imul(_get_hashSize__tftcho($this), 2));
                        continue retry;
                    }
                    var _unary__edvuaz_0 = hash_0;
                    hash_0 = _unary__edvuaz_0 - 1 | 0;
                    if (_unary__edvuaz_0 === 0)
                        hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
                }
            }
        }
        function removeEntryAt($this, index) {
            resetAt($this.keysArray_1, index);
            var tmp0_safe_receiver = $this.valuesArray_1;
            if (tmp0_safe_receiver == null)
                null;
            else {
                resetAt(tmp0_safe_receiver, index);
            }
            removeHashAt($this, $this.presenceArray_1[index]);
            $this.presenceArray_1[index] = -1;
            $this._size_1 = $this._size_1 - 1 | 0;
            registerModification($this);
        }
        function removeHashAt($this, removedHash) {
            var hash_0 = removedHash;
            var hole = removedHash;
            var probeDistance = 0;
            while (true) {
                var _unary__edvuaz = hash_0;
                hash_0 = _unary__edvuaz - 1 | 0;
                if (_unary__edvuaz === 0)
                    hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
                var index = $this.hashArray_1[hash_0];
                probeDistance = probeDistance + 1 | 0;
                if (probeDistance > $this.maxProbeDistance_1) {
                    $this.hashArray_1[hole] = 0;
                    return Unit_instance;
                }
                if (index === 0) {
                    $this.hashArray_1[hole] = 0;
                    return Unit_instance;
                }
                var otherHash = hash($this, $this.keysArray_1[index - 1 | 0]);
                if (((otherHash - hash_0 | 0) & (_get_hashSize__tftcho($this) - 1 | 0)) >= probeDistance) {
                    $this.hashArray_1[hole] = index;
                    $this.presenceArray_1[index - 1 | 0] = hole;
                    hole = hash_0;
                    probeDistance = 0;
                }
            }
        }
        function contentEquals($this, other) {
            return $this._size_1 === other.get_size_woubt6_k$() && $this.containsAllEntries_m9iqdx_k$(other.get_entries_p20ztl_k$());
        }
        function Companion_2() {
            this.MAGIC_1 = -1640531527;
            this.INITIAL_CAPACITY_1 = 8;
            this.INITIAL_MAX_PROBE_DISTANCE_1 = 2;
            this.TOMBSTONE_1 = -1;
        }
        var Companion_instance_2;
        function Companion_getInstance_2() {
            return Companion_instance_2;
        }
        function Itr(map) {
            this.map_1 = map;
            this.index_1 = 0;
            this.lastIndex_1 = -1;
            this.expectedModCount_1 = this.map_1.modCount_1;
            this.initNext_evzkid_k$();
        }
        protoOf(Itr).initNext_evzkid_k$ = function () {
            while (this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0) {
                this.index_1 = this.index_1 + 1 | 0;
            }
        };
        protoOf(Itr).hasNext_bitz1p_k$ = function () {
            return this.index_1 < this.map_1.length_1;
        };
        protoOf(Itr).remove_ldkf9o_k$ = function () {
            this.checkForComodification_o4dljl_k$();
            if (!!(this.lastIndex_1 === -1)) {
                var message = 'Call next() before removing element from the iterator.';
                throw IllegalStateException_init_$Create$_0(toString_1(message));
            }
            this.map_1.checkIsMutable_h5js84_k$();
            removeEntryAt(this.map_1, this.lastIndex_1);
            this.lastIndex_1 = -1;
            this.expectedModCount_1 = this.map_1.modCount_1;
        };
        protoOf(Itr).checkForComodification_o4dljl_k$ = function () {
            if (!(this.map_1.modCount_1 === this.expectedModCount_1))
                throw ConcurrentModificationException_init_$Create$();
        };
        function KeysItr(map) {
            Itr.call(this, map);
        }
        protoOf(KeysItr).next_20eer_k$ = function () {
            this.checkForComodification_o4dljl_k$();
            if (this.index_1 >= this.map_1.length_1)
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            tmp.lastIndex_1 = _unary__edvuaz;
            var result = this.map_1.keysArray_1[this.lastIndex_1];
            this.initNext_evzkid_k$();
            return result;
        };
        function EntriesItr(map) {
            Itr.call(this, map);
        }
        protoOf(EntriesItr).next_20eer_k$ = function () {
            this.checkForComodification_o4dljl_k$();
            if (this.index_1 >= this.map_1.length_1)
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            tmp.lastIndex_1 = _unary__edvuaz;
            var result = new EntryRef(this.map_1, this.lastIndex_1);
            this.initNext_evzkid_k$();
            return result;
        };
        protoOf(EntriesItr).nextHashCode_b13whm_k$ = function () {
            if (this.index_1 >= this.map_1.length_1)
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            tmp.lastIndex_1 = _unary__edvuaz;
            var tmp0_safe_receiver = this.map_1.keysArray_1[this.lastIndex_1];
            var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
            var tmp_0 = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
            var tmp0_safe_receiver_0 = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
            var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
            var result = tmp_0 ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
            this.initNext_evzkid_k$();
            return result;
        };
        protoOf(EntriesItr).nextAppendString_konuli_k$ = function (sb) {
            if (this.index_1 >= this.map_1.length_1)
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            tmp.lastIndex_1 = _unary__edvuaz;
            var key = this.map_1.keysArray_1[this.lastIndex_1];
            if (equals(key, this.map_1))
                sb.append_22ad7x_k$('(this Map)');
            else
                sb.append_t8pm91_k$(key);
            sb.append_58al37_k$(_Char___init__impl__6a9atx(61));
            var value = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
            if (equals(value, this.map_1))
                sb.append_22ad7x_k$('(this Map)');
            else
                sb.append_t8pm91_k$(value);
            this.initNext_evzkid_k$();
        };
        function EntryRef(map, index) {
            this.map_1 = map;
            this.index_1 = index;
            this.expectedModCount_1 = this.map_1.modCount_1;
        }
        protoOf(EntryRef).get_key_18j28a_k$ = function () {
            checkForComodification(this);
            return this.map_1.keysArray_1[this.index_1];
        };
        protoOf(EntryRef).get_value_j01efc_k$ = function () {
            checkForComodification(this);
            return ensureNotNull(this.map_1.valuesArray_1)[this.index_1];
        };
        protoOf(EntryRef).equals = function (other) {
            var tmp;
            var tmp_0;
            if (!(other == null) ? isInterface(other, Entry) : false) {
                tmp_0 = equals(other.get_key_18j28a_k$(), this.get_key_18j28a_k$());
            }
            else {
                tmp_0 = false;
            }
            if (tmp_0) {
                tmp = equals(other.get_value_j01efc_k$(), this.get_value_j01efc_k$());
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(EntryRef).hashCode = function () {
            var tmp0_safe_receiver = this.get_key_18j28a_k$();
            var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode_0(tmp0_safe_receiver);
            var tmp = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
            var tmp0_safe_receiver_0 = this.get_value_j01efc_k$();
            var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode_0(tmp0_safe_receiver_0);
            return tmp ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
        };
        protoOf(EntryRef).toString = function () {
            return toString_0(this.get_key_18j28a_k$()) + '=' + toString_0(this.get_value_j01efc_k$());
        };
        function InternalHashMap(keysArray, valuesArray, presenceArray, hashArray, maxProbeDistance, length) {
            this.keysArray_1 = keysArray;
            this.valuesArray_1 = valuesArray;
            this.presenceArray_1 = presenceArray;
            this.hashArray_1 = hashArray;
            this.maxProbeDistance_1 = maxProbeDistance;
            this.length_1 = length;
            this.hashShift_1 = computeShift(Companion_instance_2, _get_hashSize__tftcho(this));
            this.modCount_1 = 0;
            this._size_1 = 0;
            this.isReadOnly_1 = false;
        }
        protoOf(InternalHashMap).get_size_woubt6_k$ = function () {
            return this._size_1;
        };
        protoOf(InternalHashMap).get_wei43m_k$ = function (key) {
            var index = findKey(this, key);
            if (index < 0)
                return null;
            return ensureNotNull(this.valuesArray_1)[index];
        };
        protoOf(InternalHashMap).contains_vbgn2f_k$ = function (key) {
            return findKey(this, key) >= 0;
        };
        protoOf(InternalHashMap).put_4fpzoq_k$ = function (key, value) {
            var index = addKey(this, key);
            var valuesArray = allocateValuesArray(this);
            if (index < 0) {
                var oldValue = valuesArray[(-index | 0) - 1 | 0];
                valuesArray[(-index | 0) - 1 | 0] = value;
                return oldValue;
            }
            else {
                valuesArray[index] = value;
                return null;
            }
        };
        protoOf(InternalHashMap).remove_gppy8k_k$ = function (key) {
            this.checkIsMutable_h5js84_k$();
            var index = findKey(this, key);
            if (index < 0)
                return null;
            var oldValue = ensureNotNull(this.valuesArray_1)[index];
            removeEntryAt(this, index);
            return oldValue;
        };
        protoOf(InternalHashMap).equals = function (other) {
            var tmp;
            if (other === this) {
                tmp = true;
            }
            else {
                var tmp_0;
                if (!(other == null) ? isInterface(other, KtMap) : false) {
                    tmp_0 = contentEquals(this, other);
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            return tmp;
        };
        protoOf(InternalHashMap).hashCode = function () {
            var result = 0;
            var it = this.entriesIterator_or017i_k$();
            while (it.hasNext_bitz1p_k$()) {
                result = result + it.nextHashCode_b13whm_k$() | 0;
            }
            return result;
        };
        protoOf(InternalHashMap).toString = function () {
            var sb = StringBuilder_init_$Create$(2 + imul(this._size_1, 3) | 0);
            sb.append_22ad7x_k$('{');
            var i = 0;
            var it = this.entriesIterator_or017i_k$();
            while (it.hasNext_bitz1p_k$()) {
                if (i > 0) {
                    sb.append_22ad7x_k$(', ');
                }
                it.nextAppendString_konuli_k$(sb);
                i = i + 1 | 0;
            }
            sb.append_22ad7x_k$('}');
            return sb.toString();
        };
        protoOf(InternalHashMap).checkIsMutable_h5js84_k$ = function () {
            if (this.isReadOnly_1)
                throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(InternalHashMap).removeKey_ijmwbh_k$ = function (key) {
            this.checkIsMutable_h5js84_k$();
            var index = findKey(this, key);
            if (index < 0)
                return false;
            removeEntryAt(this, index);
            return true;
        };
        protoOf(InternalHashMap).containsEntry_jg6xfi_k$ = function (entry) {
            var index = findKey(this, entry.get_key_18j28a_k$());
            if (index < 0)
                return false;
            return equals(ensureNotNull(this.valuesArray_1)[index], entry.get_value_j01efc_k$());
        };
        protoOf(InternalHashMap).containsOtherEntry_yvdc55_k$ = function (entry) {
            return this.containsEntry_jg6xfi_k$(isInterface(entry, Entry) ? entry : THROW_CCE());
        };
        protoOf(InternalHashMap).removeEntry_dxtz15_k$ = function (entry) {
            this.checkIsMutable_h5js84_k$();
            var index = findKey(this, entry.get_key_18j28a_k$());
            if (index < 0)
                return false;
            if (!equals(ensureNotNull(this.valuesArray_1)[index], entry.get_value_j01efc_k$()))
                return false;
            removeEntryAt(this, index);
            return true;
        };
        protoOf(InternalHashMap).keysIterator_mjslfm_k$ = function () {
            return new KeysItr(this);
        };
        protoOf(InternalHashMap).entriesIterator_or017i_k$ = function () {
            return new EntriesItr(this);
        };
        function InternalMap() {
        }
        function LinkedHashMap_init_$Init$($this) {
            HashMap_init_$Init$_0($this);
            LinkedHashMap.call($this);
            return $this;
        }
        function LinkedHashMap_init_$Create$() {
            return LinkedHashMap_init_$Init$(objectCreate(protoOf(LinkedHashMap)));
        }
        function LinkedHashMap_init_$Init$_0(initialCapacity, $this) {
            HashMap_init_$Init$_2(initialCapacity, $this);
            LinkedHashMap.call($this);
            return $this;
        }
        function LinkedHashMap_init_$Create$_0(initialCapacity) {
            return LinkedHashMap_init_$Init$_0(initialCapacity, objectCreate(protoOf(LinkedHashMap)));
        }
        protoOf(LinkedHashMap).checkIsMutable_jn1ih0_k$ = function () {
            return this.internalMap_1.checkIsMutable_h5js84_k$();
        };
        function LinkedHashMap() {
        }
        function LinkedHashSet_init_$Init$($this) {
            HashSet_init_$Init$_0($this);
            LinkedHashSet.call($this);
            return $this;
        }
        function LinkedHashSet_init_$Create$() {
            return LinkedHashSet_init_$Init$(objectCreate(protoOf(LinkedHashSet)));
        }
        function LinkedHashSet_init_$Init$_0(elements, $this) {
            HashSet_init_$Init$_1(elements, $this);
            LinkedHashSet.call($this);
            return $this;
        }
        function LinkedHashSet_init_$Create$_0(elements) {
            return LinkedHashSet_init_$Init$_0(elements, objectCreate(protoOf(LinkedHashSet)));
        }
        function LinkedHashSet_init_$Init$_1(initialCapacity, loadFactor, $this) {
            HashSet_init_$Init$_2(initialCapacity, loadFactor, $this);
            LinkedHashSet.call($this);
            return $this;
        }
        function LinkedHashSet_init_$Init$_2(initialCapacity, $this) {
            LinkedHashSet_init_$Init$_1(initialCapacity, 1.0, $this);
            return $this;
        }
        function LinkedHashSet_init_$Create$_1(initialCapacity) {
            return LinkedHashSet_init_$Init$_2(initialCapacity, objectCreate(protoOf(LinkedHashSet)));
        }
        protoOf(LinkedHashSet).checkIsMutable_jn1ih0_k$ = function () {
            return this.internalMap_1.checkIsMutable_h5js84_k$();
        };
        function LinkedHashSet() {
        }
        function UnsupportedOperationException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            UnsupportedOperationException.call($this);
            return $this;
        }
        function UnsupportedOperationException_init_$Create$() {
            var tmp = UnsupportedOperationException_init_$Init$(objectCreate(protoOf(UnsupportedOperationException)));
            captureStack(tmp, UnsupportedOperationException_init_$Create$);
            return tmp;
        }
        function UnsupportedOperationException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            UnsupportedOperationException.call($this);
            return $this;
        }
        function UnsupportedOperationException_init_$Create$_0(message) {
            var tmp = UnsupportedOperationException_init_$Init$_0(message, objectCreate(protoOf(UnsupportedOperationException)));
            captureStack(tmp, UnsupportedOperationException_init_$Create$_0);
            return tmp;
        }
        function UnsupportedOperationException() {
            captureStack(this, UnsupportedOperationException);
        }
        function IllegalStateException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            IllegalStateException.call($this);
            return $this;
        }
        function IllegalStateException_init_$Create$() {
            var tmp = IllegalStateException_init_$Init$(objectCreate(protoOf(IllegalStateException)));
            captureStack(tmp, IllegalStateException_init_$Create$);
            return tmp;
        }
        function IllegalStateException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            IllegalStateException.call($this);
            return $this;
        }
        function IllegalStateException_init_$Create$_0(message) {
            var tmp = IllegalStateException_init_$Init$_0(message, objectCreate(protoOf(IllegalStateException)));
            captureStack(tmp, IllegalStateException_init_$Create$_0);
            return tmp;
        }
        function IllegalStateException() {
            captureStack(this, IllegalStateException);
        }
        function IllegalArgumentException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            IllegalArgumentException.call($this);
            return $this;
        }
        function IllegalArgumentException_init_$Create$() {
            var tmp = IllegalArgumentException_init_$Init$(objectCreate(protoOf(IllegalArgumentException)));
            captureStack(tmp, IllegalArgumentException_init_$Create$);
            return tmp;
        }
        function IllegalArgumentException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            IllegalArgumentException.call($this);
            return $this;
        }
        function IllegalArgumentException_init_$Create$_0(message) {
            var tmp = IllegalArgumentException_init_$Init$_0(message, objectCreate(protoOf(IllegalArgumentException)));
            captureStack(tmp, IllegalArgumentException_init_$Create$_0);
            return tmp;
        }
        function IllegalArgumentException() {
            captureStack(this, IllegalArgumentException);
        }
        function RuntimeException_init_$Init$($this) {
            Exception_init_$Init$($this);
            RuntimeException.call($this);
            return $this;
        }
        function RuntimeException_init_$Create$() {
            var tmp = RuntimeException_init_$Init$(objectCreate(protoOf(RuntimeException)));
            captureStack(tmp, RuntimeException_init_$Create$);
            return tmp;
        }
        function RuntimeException_init_$Init$_0(message, $this) {
            Exception_init_$Init$_0(message, $this);
            RuntimeException.call($this);
            return $this;
        }
        function RuntimeException_init_$Create$_0(message) {
            var tmp = RuntimeException_init_$Init$_0(message, objectCreate(protoOf(RuntimeException)));
            captureStack(tmp, RuntimeException_init_$Create$_0);
            return tmp;
        }
        function RuntimeException() {
            captureStack(this, RuntimeException);
        }
        function Exception_init_$Init$($this) {
            extendThrowable($this);
            Exception.call($this);
            return $this;
        }
        function Exception_init_$Create$() {
            var tmp = Exception_init_$Init$(objectCreate(protoOf(Exception)));
            captureStack(tmp, Exception_init_$Create$);
            return tmp;
        }
        function Exception_init_$Init$_0(message, $this) {
            extendThrowable($this, message);
            Exception.call($this);
            return $this;
        }
        function Exception_init_$Create$_0(message) {
            var tmp = Exception_init_$Init$_0(message, objectCreate(protoOf(Exception)));
            captureStack(tmp, Exception_init_$Create$_0);
            return tmp;
        }
        function Exception() {
            captureStack(this, Exception);
        }
        function NoSuchElementException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            NoSuchElementException.call($this);
            return $this;
        }
        function NoSuchElementException_init_$Create$() {
            var tmp = NoSuchElementException_init_$Init$(objectCreate(protoOf(NoSuchElementException)));
            captureStack(tmp, NoSuchElementException_init_$Create$);
            return tmp;
        }
        function NoSuchElementException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            NoSuchElementException.call($this);
            return $this;
        }
        function NoSuchElementException_init_$Create$_0(message) {
            var tmp = NoSuchElementException_init_$Init$_0(message, objectCreate(protoOf(NoSuchElementException)));
            captureStack(tmp, NoSuchElementException_init_$Create$_0);
            return tmp;
        }
        function NoSuchElementException() {
            captureStack(this, NoSuchElementException);
        }
        function IndexOutOfBoundsException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            IndexOutOfBoundsException.call($this);
            return $this;
        }
        function IndexOutOfBoundsException_init_$Create$() {
            var tmp = IndexOutOfBoundsException_init_$Init$(objectCreate(protoOf(IndexOutOfBoundsException)));
            captureStack(tmp, IndexOutOfBoundsException_init_$Create$);
            return tmp;
        }
        function IndexOutOfBoundsException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            IndexOutOfBoundsException.call($this);
            return $this;
        }
        function IndexOutOfBoundsException_init_$Create$_0(message) {
            var tmp = IndexOutOfBoundsException_init_$Init$_0(message, objectCreate(protoOf(IndexOutOfBoundsException)));
            captureStack(tmp, IndexOutOfBoundsException_init_$Create$_0);
            return tmp;
        }
        function IndexOutOfBoundsException() {
            captureStack(this, IndexOutOfBoundsException);
        }
        function ArithmeticException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            ArithmeticException.call($this);
            return $this;
        }
        function ArithmeticException_init_$Create$() {
            var tmp = ArithmeticException_init_$Init$(objectCreate(protoOf(ArithmeticException)));
            captureStack(tmp, ArithmeticException_init_$Create$);
            return tmp;
        }
        function ArithmeticException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            ArithmeticException.call($this);
            return $this;
        }
        function ArithmeticException_init_$Create$_0(message) {
            var tmp = ArithmeticException_init_$Init$_0(message, objectCreate(protoOf(ArithmeticException)));
            captureStack(tmp, ArithmeticException_init_$Create$_0);
            return tmp;
        }
        function ArithmeticException() {
            captureStack(this, ArithmeticException);
        }
        function ConcurrentModificationException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            ConcurrentModificationException.call($this);
            return $this;
        }
        function ConcurrentModificationException_init_$Create$() {
            var tmp = ConcurrentModificationException_init_$Init$(objectCreate(protoOf(ConcurrentModificationException)));
            captureStack(tmp, ConcurrentModificationException_init_$Create$);
            return tmp;
        }
        function ConcurrentModificationException_init_$Init$_0(message, $this) {
            RuntimeException_init_$Init$_0(message, $this);
            ConcurrentModificationException.call($this);
            return $this;
        }
        function ConcurrentModificationException_init_$Create$_0(message) {
            var tmp = ConcurrentModificationException_init_$Init$_0(message, objectCreate(protoOf(ConcurrentModificationException)));
            captureStack(tmp, ConcurrentModificationException_init_$Create$_0);
            return tmp;
        }
        function ConcurrentModificationException() {
            captureStack(this, ConcurrentModificationException);
        }
        function NullPointerException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            NullPointerException.call($this);
            return $this;
        }
        function NullPointerException_init_$Create$() {
            var tmp = NullPointerException_init_$Init$(objectCreate(protoOf(NullPointerException)));
            captureStack(tmp, NullPointerException_init_$Create$);
            return tmp;
        }
        function NullPointerException() {
            captureStack(this, NullPointerException);
        }
        function ClassCastException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            ClassCastException.call($this);
            return $this;
        }
        function ClassCastException_init_$Create$() {
            var tmp = ClassCastException_init_$Init$(objectCreate(protoOf(ClassCastException)));
            captureStack(tmp, ClassCastException_init_$Create$);
            return tmp;
        }
        function ClassCastException() {
            captureStack(this, ClassCastException);
        }
        function lazy(initializer) {
            return new UnsafeLazyImpl(initializer);
        }
        function fillFrom(src, dst) {
            var srcLen = src.length;
            var dstLen = dst.length;
            var index = 0;
            var arr = dst;
            while (index < srcLen && index < dstLen) {
                var tmp = index;
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                arr[tmp] = src[_unary__edvuaz];
            }
            return dst;
        }
        function arrayCopyResize(source, newSize, defaultValue) {
            var result = source.slice(0, newSize);
            if (source.$type$ !== undefined) {
                result.$type$ = source.$type$;
            }
            var index = source.length;
            if (newSize > index) {
                result.length = newSize;
                while (index < newSize) {
                    var _unary__edvuaz = index;
                    index = _unary__edvuaz + 1 | 0;
                    result[_unary__edvuaz] = defaultValue;
                }
            }
            return result;
        }
        function round(x) {
            if (!(x % 0.5 === 0.0)) {
                return Math.round(x);
            }
            var floor = Math.floor(x);
            var tmp;
            if (floor % 2 === 0.0) {
                tmp = floor;
            }
            else {
                tmp = Math.ceil(x);
            }
            return tmp;
        }
        function PrimitiveKClassImpl(jClass, givenSimpleName, isInstanceFunction) {
            KClassImpl.call(this);
            this.jClass_1 = jClass;
            this.givenSimpleName_1 = givenSimpleName;
            this.isInstanceFunction_1 = isInstanceFunction;
        }
        protoOf(PrimitiveKClassImpl).get_jClass_i6cf5d_k$ = function () {
            return this.jClass_1;
        };
        protoOf(PrimitiveKClassImpl).equals = function (other) {
            if (!(other instanceof PrimitiveKClassImpl))
                return false;
            return protoOf(KClassImpl).equals.call(this, other) && this.givenSimpleName_1 === other.givenSimpleName_1;
        };
        protoOf(PrimitiveKClassImpl).get_simpleName_r6f8py_k$ = function () {
            return this.givenSimpleName_1;
        };
        function KClassImpl() {
        }
        protoOf(KClassImpl).equals = function (other) {
            var tmp;
            if (other instanceof NothingKClassImpl) {
                tmp = false;
            }
            else {
                if (other instanceof KClassImpl) {
                    tmp = equals(this.get_jClass_i6cf5d_k$(), other.get_jClass_i6cf5d_k$());
                }
                else {
                    tmp = false;
                }
            }
            return tmp;
        };
        protoOf(KClassImpl).hashCode = function () {
            var tmp0_safe_receiver = this.get_simpleName_r6f8py_k$();
            var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : getStringHashCode(tmp0_safe_receiver);
            return tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
        };
        protoOf(KClassImpl).toString = function () {
            return 'class ' + this.get_simpleName_r6f8py_k$();
        };
        function NothingKClassImpl() {
        }
        function KProperty1() {
        }
        function StringBuilder_init_$Init$(capacity, $this) {
            StringBuilder_init_$Init$_0($this);
            return $this;
        }
        function StringBuilder_init_$Create$(capacity) {
            return StringBuilder_init_$Init$(capacity, objectCreate(protoOf(StringBuilder)));
        }
        function StringBuilder_init_$Init$_0($this) {
            StringBuilder.call($this, '');
            return $this;
        }
        function StringBuilder_init_$Create$_0() {
            return StringBuilder_init_$Init$_0(objectCreate(protoOf(StringBuilder)));
        }
        function StringBuilder(content) {
            this.string_1 = content;
        }
        protoOf(StringBuilder).get_length_g42xv3_k$ = function () {
            return this.string_1.length;
        };
        protoOf(StringBuilder).get_kdzpvg_k$ = function (index) {
            var this_0 = this.string_1;
            var tmp;
            if (0 <= index ? index <= (charSequenceLength(this_0) - 1 | 0) : false) {
                tmp = charSequenceGet(this_0, index);
            }
            else {
                throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', length: ' + this.get_length_g42xv3_k$() + '}');
            }
            return tmp;
        };
        protoOf(StringBuilder).append_58al37_k$ = function (value) {
            this.string_1 = this.string_1 + toString(value);
            return this;
        };
        protoOf(StringBuilder).append_jgojdo_k$ = function (value) {
            this.string_1 = this.string_1 + toString_0(value);
            return this;
        };
        protoOf(StringBuilder).append_t8pm91_k$ = function (value) {
            this.string_1 = this.string_1 + toString_0(value);
            return this;
        };
        protoOf(StringBuilder).append_22ad7x_k$ = function (value) {
            var tmp = this;
            var tmp_0 = this.string_1;
            tmp.string_1 = tmp_0 + (value == null ? 'null' : value);
            return this;
        };
        protoOf(StringBuilder).toString = function () {
            return this.string_1;
        };
        function AbstractCollection$toString$lambda(this$0) {
            return function (it) {
                return it === this$0 ? '(this Collection)' : toString_0(it);
            };
        }
        function AbstractCollection() {
        }
        protoOf(AbstractCollection).contains_aljjnj_k$ = function (element) {
            var tmp$ret$0;
            $l$block_0: {
                var tmp;
                if (isInterface(this, Collection)) {
                    tmp = this.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = false;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = this.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element_0 = _iterator__ex2g4s.next_20eer_k$();
                    if (equals(element_0, element)) {
                        tmp$ret$0 = true;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = false;
            }
            return tmp$ret$0;
        };
        protoOf(AbstractCollection).containsAll_bwkf3g_k$ = function (elements) {
            var tmp$ret$0;
            $l$block_0: {
                var tmp;
                if (isInterface(elements, Collection)) {
                    tmp = elements.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = true;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    if (!this.contains_aljjnj_k$(element)) {
                        tmp$ret$0 = false;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = true;
            }
            return tmp$ret$0;
        };
        protoOf(AbstractCollection).isEmpty_y1axqb_k$ = function () {
            return this.get_size_woubt6_k$() === 0;
        };
        protoOf(AbstractCollection).toString = function () {
            return joinToString_0(this, ', ', '[', ']', VOID, VOID, AbstractCollection$toString$lambda(this));
        };
        protoOf(AbstractCollection).toArray = function () {
            return collectionToArray(this);
        };
        function SubList_0(list, fromIndex, toIndex) {
            AbstractList.call(this);
            this.list_1 = list;
            this.fromIndex_1 = fromIndex;
            this._size_1 = 0;
            Companion_instance_3.checkRangeIndexes_mmy49x_k$(this.fromIndex_1, toIndex, this.list_1.get_size_woubt6_k$());
            this._size_1 = toIndex - this.fromIndex_1 | 0;
        }
        protoOf(SubList_0).get_c1px32_k$ = function (index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this._size_1);
            return this.list_1.get_c1px32_k$(this.fromIndex_1 + index | 0);
        };
        protoOf(SubList_0).get_size_woubt6_k$ = function () {
            return this._size_1;
        };
        protoOf(SubList_0).subList_xle3r2_k$ = function (fromIndex, toIndex) {
            Companion_instance_3.checkRangeIndexes_mmy49x_k$(fromIndex, toIndex, this._size_1);
            return new SubList_0(this.list_1, this.fromIndex_1 + fromIndex | 0, this.fromIndex_1 + toIndex | 0);
        };
        function IteratorImpl_0($outer) {
            this.$this_1 = $outer;
            this.index_1 = 0;
        }
        protoOf(IteratorImpl_0).hasNext_bitz1p_k$ = function () {
            return this.index_1 < this.$this_1.get_size_woubt6_k$();
        };
        protoOf(IteratorImpl_0).next_20eer_k$ = function () {
            if (!this.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            return this.$this_1.get_c1px32_k$(_unary__edvuaz);
        };
        function ListIteratorImpl_0($outer, index) {
            this.$this_2 = $outer;
            IteratorImpl_0.call(this, $outer);
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this.$this_2.get_size_woubt6_k$());
            this.index_1 = index;
        }
        protoOf(ListIteratorImpl_0).hasPrevious_qh0629_k$ = function () {
            return this.index_1 > 0;
        };
        protoOf(ListIteratorImpl_0).previous_l2dfd5_k$ = function () {
            if (!this.hasPrevious_qh0629_k$())
                throw NoSuchElementException_init_$Create$();
            this.index_1 = this.index_1 - 1 | 0;
            return this.$this_2.get_c1px32_k$(this.index_1);
        };
        function Companion_3() {
            this.maxArraySize_1 = 2147483639;
        }
        protoOf(Companion_3).checkElementIndex_s0yg86_k$ = function (index, size) {
            if (index < 0 || index >= size) {
                throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
            }
        };
        protoOf(Companion_3).checkPositionIndex_w4k0on_k$ = function (index, size) {
            if (index < 0 || index > size) {
                throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
            }
        };
        protoOf(Companion_3).checkRangeIndexes_mmy49x_k$ = function (fromIndex, toIndex, size) {
            if (fromIndex < 0 || toIndex > size) {
                throw IndexOutOfBoundsException_init_$Create$_0('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex + ', size: ' + size);
            }
            if (fromIndex > toIndex) {
                throw IllegalArgumentException_init_$Create$_0('fromIndex: ' + fromIndex + ' > toIndex: ' + toIndex);
            }
        };
        protoOf(Companion_3).newCapacity_k5ozfy_k$ = function (oldCapacity, minCapacity) {
            var newCapacity = oldCapacity + (oldCapacity >> 1) | 0;
            if ((newCapacity - minCapacity | 0) < 0)
                newCapacity = minCapacity;
            if ((newCapacity - 2147483639 | 0) > 0)
                newCapacity = minCapacity > 2147483639 ? 2147483647 : 2147483639;
            return newCapacity;
        };
        protoOf(Companion_3).orderedHashCode_srkix_k$ = function (c) {
            var hashCode = 1;
            var _iterator__ex2g4s = c.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var e = _iterator__ex2g4s.next_20eer_k$();
                var tmp = imul(31, hashCode);
                var tmp1_elvis_lhs = e == null ? null : hashCode_0(e);
                hashCode = tmp + (tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs) | 0;
            }
            return hashCode;
        };
        protoOf(Companion_3).orderedEquals_jt170c_k$ = function (c, other) {
            if (!(c.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
                return false;
            var otherIterator = other.iterator_jk1svi_k$();
            var _iterator__ex2g4s = c.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var elem = _iterator__ex2g4s.next_20eer_k$();
                var elemOther = otherIterator.next_20eer_k$();
                if (!equals(elem, elemOther)) {
                    return false;
                }
            }
            return true;
        };
        var Companion_instance_3;
        function Companion_getInstance_3() {
            return Companion_instance_3;
        }
        function AbstractList() {
            AbstractCollection.call(this);
        }
        protoOf(AbstractList).iterator_jk1svi_k$ = function () {
            return new IteratorImpl_0(this);
        };
        protoOf(AbstractList).listIterator_70e65o_k$ = function (index) {
            return new ListIteratorImpl_0(this, index);
        };
        protoOf(AbstractList).subList_xle3r2_k$ = function (fromIndex, toIndex) {
            return new SubList_0(this, fromIndex, toIndex);
        };
        protoOf(AbstractList).equals = function (other) {
            if (other === this)
                return true;
            if (!(!(other == null) ? isInterface(other, KtList) : false))
                return false;
            return Companion_instance_3.orderedEquals_jt170c_k$(this, other);
        };
        protoOf(AbstractList).hashCode = function () {
            return Companion_instance_3.orderedHashCode_srkix_k$(this);
        };
        function AbstractMap$keys$1$iterator$1($entryIterator) {
            this.$entryIterator_1 = $entryIterator;
        }
        protoOf(AbstractMap$keys$1$iterator$1).hasNext_bitz1p_k$ = function () {
            return this.$entryIterator_1.hasNext_bitz1p_k$();
        };
        protoOf(AbstractMap$keys$1$iterator$1).next_20eer_k$ = function () {
            return this.$entryIterator_1.next_20eer_k$().get_key_18j28a_k$();
        };
        function toString_2($this, entry) {
            return toString_3($this, entry.get_key_18j28a_k$()) + '=' + toString_3($this, entry.get_value_j01efc_k$());
        }
        function toString_3($this, o) {
            return o === $this ? '(this Map)' : toString_0(o);
        }
        function implFindEntry($this, key) {
            var tmp0 = $this.get_entries_p20ztl_k$();
            var tmp$ret$0;
            $l$block: {
                var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    if (equals(element.get_key_18j28a_k$(), key)) {
                        tmp$ret$0 = element;
                        break $l$block;
                    }
                }
                tmp$ret$0 = null;
            }
            return tmp$ret$0;
        }
        function Companion_4() {
        }
        var Companion_instance_4;
        function Companion_getInstance_4() {
            return Companion_instance_4;
        }
        function AbstractMap$keys$1(this$0) {
            this.this$0__1 = this$0;
            AbstractSet.call(this);
        }
        protoOf(AbstractMap$keys$1).contains_vbgn2f_k$ = function (element) {
            return this.this$0__1.containsKey_aw81wo_k$(element);
        };
        protoOf(AbstractMap$keys$1).contains_aljjnj_k$ = function (element) {
            if (!true)
                return false;
            return this.contains_vbgn2f_k$(element);
        };
        protoOf(AbstractMap$keys$1).iterator_jk1svi_k$ = function () {
            var entryIterator = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            return new AbstractMap$keys$1$iterator$1(entryIterator);
        };
        protoOf(AbstractMap$keys$1).get_size_woubt6_k$ = function () {
            return this.this$0__1.get_size_woubt6_k$();
        };
        function AbstractMap$toString$lambda(this$0) {
            return function (it) {
                return toString_2(this$0, it);
            };
        }
        function AbstractMap() {
            this._keys_1 = null;
            this._values_1 = null;
        }
        protoOf(AbstractMap).containsKey_aw81wo_k$ = function (key) {
            return !(implFindEntry(this, key) == null);
        };
        protoOf(AbstractMap).containsEntry_50dpfo_k$ = function (entry) {
            if (!(!(entry == null) ? isInterface(entry, Entry) : false))
                return false;
            var key = entry.get_key_18j28a_k$();
            var value = entry.get_value_j01efc_k$();
            var ourValue = (isInterface(this, KtMap) ? this : THROW_CCE()).get_wei43m_k$(key);
            if (!equals(value, ourValue)) {
                return false;
            }
            var tmp;
            if (ourValue == null) {
                tmp = !(isInterface(this, KtMap) ? this : THROW_CCE()).containsKey_aw81wo_k$(key);
            }
            else {
                tmp = false;
            }
            if (tmp) {
                return false;
            }
            return true;
        };
        protoOf(AbstractMap).equals = function (other) {
            if (other === this)
                return true;
            if (!(!(other == null) ? isInterface(other, KtMap) : false))
                return false;
            if (!(this.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
                return false;
            var tmp0 = other.get_entries_p20ztl_k$();
            var tmp$ret$0;
            $l$block_0: {
                var tmp;
                if (isInterface(tmp0, Collection)) {
                    tmp = tmp0.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = true;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    if (!this.containsEntry_50dpfo_k$(element)) {
                        tmp$ret$0 = false;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = true;
            }
            return tmp$ret$0;
        };
        protoOf(AbstractMap).get_wei43m_k$ = function (key) {
            var tmp0_safe_receiver = implFindEntry(this, key);
            return tmp0_safe_receiver == null ? null : tmp0_safe_receiver.get_value_j01efc_k$();
        };
        protoOf(AbstractMap).hashCode = function () {
            return hashCode_0(this.get_entries_p20ztl_k$());
        };
        protoOf(AbstractMap).isEmpty_y1axqb_k$ = function () {
            return this.get_size_woubt6_k$() === 0;
        };
        protoOf(AbstractMap).get_size_woubt6_k$ = function () {
            return this.get_entries_p20ztl_k$().get_size_woubt6_k$();
        };
        protoOf(AbstractMap).get_keys_wop4xp_k$ = function () {
            if (this._keys_1 == null) {
                var tmp = this;
                tmp._keys_1 = new AbstractMap$keys$1(this);
            }
            return ensureNotNull(this._keys_1);
        };
        protoOf(AbstractMap).toString = function () {
            var tmp = this.get_entries_p20ztl_k$();
            return joinToString_0(tmp, ', ', '{', '}', VOID, VOID, AbstractMap$toString$lambda(this));
        };
        function Companion_5() {
        }
        protoOf(Companion_5).unorderedHashCode_8c2ypq_k$ = function (c) {
            var hashCode = 0;
            var _iterator__ex2g4s = c.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var tmp = hashCode;
                var tmp1_elvis_lhs = element == null ? null : hashCode_0(element);
                hashCode = tmp + (tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs) | 0;
            }
            return hashCode;
        };
        protoOf(Companion_5).setEquals_mjzluv_k$ = function (c, other) {
            if (!(c.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
                return false;
            return c.containsAll_bwkf3g_k$(other);
        };
        var Companion_instance_5;
        function Companion_getInstance_5() {
            return Companion_instance_5;
        }
        function AbstractSet() {
            AbstractCollection.call(this);
        }
        protoOf(AbstractSet).equals = function (other) {
            if (other === this)
                return true;
            if (!(!(other == null) ? isInterface(other, KtSet) : false))
                return false;
            return Companion_instance_5.setEquals_mjzluv_k$(this, other);
        };
        protoOf(AbstractSet).hashCode = function () {
            return Companion_instance_5.unorderedHashCode_8c2ypq_k$(this);
        };
        function collectionToArrayCommonImpl(collection) {
            if (collection.isEmpty_y1axqb_k$()) {
                return [];
            }
            var size = collection.get_size_woubt6_k$();
            var destination = Array(size);
            var iterator = collection.iterator_jk1svi_k$();
            var index = 0;
            while (iterator.hasNext_bitz1p_k$()) {
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                destination[_unary__edvuaz] = iterator.next_20eer_k$();
            }
            return destination;
        }
        function emptyList() {
            return EmptyList_getInstance();
        }
        function get_indices(_this__u8e3s4) {
            return numberRangeToNumber(0, _this__u8e3s4.get_size_woubt6_k$() - 1 | 0);
        }
        function listOf_0(elements) {
            return elements.length > 0 ? asList(elements) : emptyList();
        }
        function mutableListOf(elements) {
            var tmp;
            if (elements.length === 0) {
                tmp = ArrayList_init_$Create$();
            }
            else {
                tmp = new ArrayList(elements);
            }
            return tmp;
        }
        function get_lastIndex_1(_this__u8e3s4) {
            return _this__u8e3s4.get_size_woubt6_k$() - 1 | 0;
        }
        function optimizeReadOnlyList(_this__u8e3s4) {
            switch (_this__u8e3s4.get_size_woubt6_k$()) {
                case 0:
                    return emptyList();
                case 1:
                    return listOf(_this__u8e3s4.get_c1px32_k$(0));
                default:
                    return _this__u8e3s4;
            }
        }
        function EmptyList() {
            EmptyList_instance = this;
            this.serialVersionUID_1 = new Long(-1478467534, -1720727600);
        }
        protoOf(EmptyList).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, KtList) : false) {
                tmp = other.isEmpty_y1axqb_k$();
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(EmptyList).hashCode = function () {
            return 1;
        };
        protoOf(EmptyList).toString = function () {
            return '[]';
        };
        protoOf(EmptyList).get_size_woubt6_k$ = function () {
            return 0;
        };
        protoOf(EmptyList).isEmpty_y1axqb_k$ = function () {
            return true;
        };
        protoOf(EmptyList).get_c1px32_k$ = function (index) {
            throw IndexOutOfBoundsException_init_$Create$_0("Empty list doesn't contain element at index " + index + '.');
        };
        protoOf(EmptyList).iterator_jk1svi_k$ = function () {
            return EmptyIterator_instance;
        };
        protoOf(EmptyList).listIterator_70e65o_k$ = function (index) {
            if (!(index === 0))
                throw IndexOutOfBoundsException_init_$Create$_0('Index: ' + index);
            return EmptyIterator_instance;
        };
        protoOf(EmptyList).subList_xle3r2_k$ = function (fromIndex, toIndex) {
            if (fromIndex === 0 && toIndex === 0)
                return this;
            throw IndexOutOfBoundsException_init_$Create$_0('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex);
        };
        var EmptyList_instance;
        function EmptyList_getInstance() {
            if (EmptyList_instance == null)
                new EmptyList();
            return EmptyList_instance;
        }
        function EmptyIterator() {
        }
        protoOf(EmptyIterator).hasNext_bitz1p_k$ = function () {
            return false;
        };
        protoOf(EmptyIterator).hasPrevious_qh0629_k$ = function () {
            return false;
        };
        protoOf(EmptyIterator).next_20eer_k$ = function () {
            throw NoSuchElementException_init_$Create$();
        };
        protoOf(EmptyIterator).previous_l2dfd5_k$ = function () {
            throw NoSuchElementException_init_$Create$();
        };
        var EmptyIterator_instance;
        function EmptyIterator_getInstance() {
            return EmptyIterator_instance;
        }
        function throwCountOverflow() {
            throw ArithmeticException_init_$Create$_0('Count overflow has happened.');
        }
        function throwIndexOverflow() {
            throw ArithmeticException_init_$Create$_0('Index overflow has happened.');
        }
        function collectionSizeOrDefault(_this__u8e3s4, default_0) {
            var tmp;
            if (isInterface(_this__u8e3s4, Collection)) {
                tmp = _this__u8e3s4.get_size_woubt6_k$();
            }
            else {
                tmp = default_0;
            }
            return tmp;
        }
        function collectionSizeOrNull(_this__u8e3s4) {
            var tmp;
            if (isInterface(_this__u8e3s4, Collection)) {
                tmp = _this__u8e3s4.get_size_woubt6_k$();
            }
            else {
                tmp = null;
            }
            return tmp;
        }
        function getOrImplicitDefault(_this__u8e3s4, key) {
            if (isInterface(_this__u8e3s4, MapWithDefault))
                return _this__u8e3s4.getOrImplicitDefault_figf1n_k$(key);
            var tmp$ret$0;
            $l$block_0: {
                var value = _this__u8e3s4.get_wei43m_k$(key);
                if (value == null && !_this__u8e3s4.containsKey_aw81wo_k$(key)) {
                    throw NoSuchElementException_init_$Create$_0('Key ' + toString_0(key) + ' is missing in the map.');
                }
                else {
                    tmp$ret$0 = value;
                    break $l$block_0;
                }
            }
            return tmp$ret$0;
        }
        function MapWithDefault() {
        }
        function getValue(_this__u8e3s4, key) {
            return getOrImplicitDefault(_this__u8e3s4, key);
        }
        function mapOf(pairs) {
            return pairs.length > 0 ? toMap(pairs, LinkedHashMap_init_$Create$_0(mapCapacity(pairs.length))) : emptyMap();
        }
        function toMap(_this__u8e3s4, destination) {
            putAll(destination, _this__u8e3s4);
            return destination;
        }
        function emptyMap() {
            var tmp = EmptyMap_getInstance();
            return isInterface(tmp, KtMap) ? tmp : THROW_CCE();
        }
        function putAll(_this__u8e3s4, pairs) {
            var inductionVariable = 0;
            var last = pairs.length;
            while (inductionVariable < last) {
                var _destruct__k2r9zo = pairs[inductionVariable];
                inductionVariable = inductionVariable + 1 | 0;
                var key = _destruct__k2r9zo.component1_7eebsc_k$();
                var value = _destruct__k2r9zo.component2_7eebsb_k$();
                _this__u8e3s4.put_4fpzoq_k$(key, value);
            }
        }
        function EmptyMap() {
            EmptyMap_instance = this;
            this.serialVersionUID_1 = new Long(-888910638, 1920087921);
        }
        protoOf(EmptyMap).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, KtMap) : false) {
                tmp = other.isEmpty_y1axqb_k$();
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(EmptyMap).hashCode = function () {
            return 0;
        };
        protoOf(EmptyMap).toString = function () {
            return '{}';
        };
        protoOf(EmptyMap).get_size_woubt6_k$ = function () {
            return 0;
        };
        protoOf(EmptyMap).isEmpty_y1axqb_k$ = function () {
            return true;
        };
        protoOf(EmptyMap).containsKey_v2r3nj_k$ = function (key) {
            return false;
        };
        protoOf(EmptyMap).containsKey_aw81wo_k$ = function (key) {
            if (!true)
                return false;
            return this.containsKey_v2r3nj_k$(key);
        };
        protoOf(EmptyMap).get_eccq09_k$ = function (key) {
            return null;
        };
        protoOf(EmptyMap).get_wei43m_k$ = function (key) {
            if (!true)
                return null;
            return this.get_eccq09_k$(key);
        };
        protoOf(EmptyMap).get_entries_p20ztl_k$ = function () {
            return EmptySet_getInstance();
        };
        protoOf(EmptyMap).get_keys_wop4xp_k$ = function () {
            return EmptySet_getInstance();
        };
        var EmptyMap_instance;
        function EmptyMap_getInstance() {
            if (EmptyMap_instance == null)
                new EmptyMap();
            return EmptyMap_instance;
        }
        function addAll(_this__u8e3s4, elements) {
            if (isInterface(elements, Collection))
                return _this__u8e3s4.addAll_h3ej1q_k$(elements);
            else {
                var result = false;
                var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s.next_20eer_k$();
                    if (_this__u8e3s4.add_utx5q5_k$(item))
                        result = true;
                }
                return result;
            }
        }
        function IntIterator() {
        }
        protoOf(IntIterator).next_20eer_k$ = function () {
            return this.nextInt_ujorgc_k$();
        };
        function setOf_0(elements) {
            return toSet(elements);
        }
        function emptySet() {
            return EmptySet_getInstance();
        }
        function optimizeReadOnlySet(_this__u8e3s4) {
            switch (_this__u8e3s4.get_size_woubt6_k$()) {
                case 0:
                    return emptySet();
                case 1:
                    return setOf(_this__u8e3s4.iterator_jk1svi_k$().next_20eer_k$());
                default:
                    return _this__u8e3s4;
            }
        }
        function EmptySet() {
            EmptySet_instance = this;
            this.serialVersionUID_1 = new Long(1993859828, 793161749);
        }
        protoOf(EmptySet).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, KtSet) : false) {
                tmp = other.isEmpty_y1axqb_k$();
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(EmptySet).hashCode = function () {
            return 0;
        };
        protoOf(EmptySet).toString = function () {
            return '[]';
        };
        protoOf(EmptySet).get_size_woubt6_k$ = function () {
            return 0;
        };
        protoOf(EmptySet).isEmpty_y1axqb_k$ = function () {
            return true;
        };
        protoOf(EmptySet).contains_a7ux40_k$ = function (element) {
            return false;
        };
        protoOf(EmptySet).contains_aljjnj_k$ = function (element) {
            if (!false)
                return false;
            var tmp;
            if (false) {
                tmp = element;
            }
            else {
                tmp = THROW_CCE();
            }
            return this.contains_a7ux40_k$(tmp);
        };
        protoOf(EmptySet).containsAll_4yme17_k$ = function (elements) {
            return elements.isEmpty_y1axqb_k$();
        };
        protoOf(EmptySet).containsAll_bwkf3g_k$ = function (elements) {
            return this.containsAll_4yme17_k$(elements);
        };
        protoOf(EmptySet).iterator_jk1svi_k$ = function () {
            return EmptyIterator_instance;
        };
        var EmptySet_instance;
        function EmptySet_getInstance() {
            if (EmptySet_instance == null)
                new EmptySet();
            return EmptySet_instance;
        }
        function hashSetOf(elements) {
            return toCollection(elements, HashSet_init_$Create$_1(mapCapacity(elements.length)));
        }
        function compareValues(a, b) {
            if (a == null)
                return b == null ? 0 : -1;
            if (b == null)
                return 1;
            return compareTo((!(a == null) ? isComparable(a) : false) ? a : THROW_CCE(), b);
        }
        function naturalOrder() {
            var tmp = NaturalOrderComparator_instance;
            return isInterface(tmp, Comparator) ? tmp : THROW_CCE();
        }
        function NaturalOrderComparator() {
        }
        protoOf(NaturalOrderComparator).compare_ftmrut_k$ = function (a, b) {
            return compareTo(a, b);
        };
        protoOf(NaturalOrderComparator).compare = function (a, b) {
            var tmp = (!(a == null) ? isComparable(a) : false) ? a : THROW_CCE();
            return this.compare_ftmrut_k$(tmp, (!(b == null) ? isComparable(b) : false) ? b : THROW_CCE());
        };
        var NaturalOrderComparator_instance;
        function NaturalOrderComparator_getInstance() {
            return NaturalOrderComparator_instance;
        }
        function EnumEntriesList(entries) {
            AbstractList.call(this);
            this.entries_1 = entries;
        }
        protoOf(EnumEntriesList).get_size_woubt6_k$ = function () {
            return this.entries_1.length;
        };
        protoOf(EnumEntriesList).get_c1px32_k$ = function (index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this.entries_1.length);
            return this.entries_1[index];
        };
        protoOf(EnumEntriesList).contains_qvgeh3_k$ = function (element) {
            if (element === null)
                return false;
            var target = getOrNull(this.entries_1, element.ordinal_1);
            return target === element;
        };
        protoOf(EnumEntriesList).contains_aljjnj_k$ = function (element) {
            if (!(element instanceof Enum))
                return false;
            return this.contains_qvgeh3_k$(element instanceof Enum ? element : THROW_CCE());
        };
        function enumEntries(entries) {
            return new EnumEntriesList(entries);
        }
        function getProgressionLastElement(start, end, step) {
            var tmp;
            if (step > 0) {
                tmp = start >= end ? end : end - differenceModulo(end, start, step) | 0;
            }
            else if (step < 0) {
                tmp = start <= end ? end : end + differenceModulo(start, end, -step | 0) | 0;
            }
            else {
                throw IllegalArgumentException_init_$Create$_0('Step is zero.');
            }
            return tmp;
        }
        function differenceModulo(a, b, c) {
            return mod(mod(a, c) - mod(b, c) | 0, c);
        }
        function mod(a, b) {
            var mod = a % b | 0;
            return mod >= 0 ? mod : mod + b | 0;
        }
        function Companion_6() {
            Companion_instance_6 = this;
            this.EMPTY_1 = new IntRange(1, 0);
        }
        var Companion_instance_6;
        function Companion_getInstance_6() {
            if (Companion_instance_6 == null)
                new Companion_6();
            return Companion_instance_6;
        }
        function IntRange(start, endInclusive) {
            Companion_getInstance_6();
            IntProgression.call(this, start, endInclusive, 1);
        }
        protoOf(IntRange).isEmpty_y1axqb_k$ = function () {
            return this.first_1 > this.last_1;
        };
        protoOf(IntRange).equals = function (other) {
            var tmp;
            if (other instanceof IntRange) {
                tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this.first_1 === other.first_1 && this.last_1 === other.last_1);
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(IntRange).hashCode = function () {
            return this.isEmpty_y1axqb_k$() ? -1 : imul(31, this.first_1) + this.last_1 | 0;
        };
        protoOf(IntRange).toString = function () {
            return '' + this.first_1 + '..' + this.last_1;
        };
        function IntProgressionIterator(first, last, step) {
            IntIterator.call(this);
            this.step_1 = step;
            this.finalElement_1 = last;
            this.hasNext_1 = this.step_1 > 0 ? first <= last : first >= last;
            this.next_1 = this.hasNext_1 ? first : this.finalElement_1;
        }
        protoOf(IntProgressionIterator).hasNext_bitz1p_k$ = function () {
            return this.hasNext_1;
        };
        protoOf(IntProgressionIterator).nextInt_ujorgc_k$ = function () {
            var value = this.next_1;
            if (value === this.finalElement_1) {
                if (!this.hasNext_1)
                    throw NoSuchElementException_init_$Create$();
                this.hasNext_1 = false;
            }
            else {
                this.next_1 = this.next_1 + this.step_1 | 0;
            }
            return value;
        };
        function Companion_7() {
        }
        var Companion_instance_7;
        function Companion_getInstance_7() {
            return Companion_instance_7;
        }
        function IntProgression(start, endInclusive, step) {
            if (step === 0)
                throw IllegalArgumentException_init_$Create$_0('Step must be non-zero.');
            if (step === -2147483648)
                throw IllegalArgumentException_init_$Create$_0('Step must be greater than Int.MIN_VALUE to avoid overflow on negation.');
            this.first_1 = start;
            this.last_1 = getProgressionLastElement(start, endInclusive, step);
            this.step_1 = step;
        }
        protoOf(IntProgression).iterator_jk1svi_k$ = function () {
            return new IntProgressionIterator(this.first_1, this.last_1, this.step_1);
        };
        protoOf(IntProgression).isEmpty_y1axqb_k$ = function () {
            return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1;
        };
        protoOf(IntProgression).equals = function (other) {
            var tmp;
            if (other instanceof IntProgression) {
                tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this.first_1 === other.first_1 && this.last_1 === other.last_1 && this.step_1 === other.step_1);
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(IntProgression).hashCode = function () {
            return this.isEmpty_y1axqb_k$() ? -1 : imul(31, imul(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0;
        };
        protoOf(IntProgression).toString = function () {
            return this.step_1 > 0 ? '' + this.first_1 + '..' + this.last_1 + ' step ' + this.step_1 : '' + this.first_1 + ' downTo ' + this.last_1 + ' step ' + (-this.step_1 | 0);
        };
        function appendElement(_this__u8e3s4, element, transform) {
            if (!(transform == null))
                _this__u8e3s4.append_jgojdo_k$(transform(element));
            else {
                if (element == null ? true : isCharSequence(element))
                    _this__u8e3s4.append_jgojdo_k$(element);
                else {
                    if (element instanceof Char)
                        _this__u8e3s4.append_58al37_k$(element.value_1);
                    else {
                        _this__u8e3s4.append_jgojdo_k$(toString_1(element));
                    }
                }
            }
        }
        function UnsafeLazyImpl(initializer) {
            this.initializer_1 = initializer;
            this._value_1 = UNINITIALIZED_VALUE_instance;
        }
        protoOf(UnsafeLazyImpl).get_value_j01efc_k$ = function () {
            if (this._value_1 === UNINITIALIZED_VALUE_instance) {
                this._value_1 = ensureNotNull(this.initializer_1)();
                this.initializer_1 = null;
            }
            return this._value_1;
        };
        protoOf(UnsafeLazyImpl).isInitialized_2wsk3a_k$ = function () {
            return !(this._value_1 === UNINITIALIZED_VALUE_instance);
        };
        protoOf(UnsafeLazyImpl).toString = function () {
            return this.isInitialized_2wsk3a_k$() ? toString_0(this.get_value_j01efc_k$()) : 'Lazy value not initialized yet.';
        };
        function UNINITIALIZED_VALUE() {
        }
        var UNINITIALIZED_VALUE_instance;
        function UNINITIALIZED_VALUE_getInstance() {
            return UNINITIALIZED_VALUE_instance;
        }
        function Pair(first, second) {
            this.first_1 = first;
            this.second_1 = second;
        }
        protoOf(Pair).toString = function () {
            return '(' + toString_0(this.first_1) + ', ' + toString_0(this.second_1) + ')';
        };
        protoOf(Pair).component1_7eebsc_k$ = function () {
            return this.first_1;
        };
        protoOf(Pair).component2_7eebsb_k$ = function () {
            return this.second_1;
        };
        protoOf(Pair).hashCode = function () {
            var result = this.first_1 == null ? 0 : hashCode_0(this.first_1);
            result = imul(result, 31) + (this.second_1 == null ? 0 : hashCode_0(this.second_1)) | 0;
            return result;
        };
        protoOf(Pair).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Pair))
                return false;
            if (!equals(this.first_1, other.first_1))
                return false;
            if (!equals(this.second_1, other.second_1))
                return false;
            return true;
        };
        function to(_this__u8e3s4, that) {
            return new Pair(_this__u8e3s4, that);
        }
        function Triple(first, second, third) {
            this.first_1 = first;
            this.second_1 = second;
            this.third_1 = third;
        }
        protoOf(Triple).toString = function () {
            return '(' + toString_0(this.first_1) + ', ' + toString_0(this.second_1) + ', ' + toString_0(this.third_1) + ')';
        };
        protoOf(Triple).component1_7eebsc_k$ = function () {
            return this.first_1;
        };
        protoOf(Triple).component2_7eebsb_k$ = function () {
            return this.second_1;
        };
        protoOf(Triple).component3_7eebsa_k$ = function () {
            return this.third_1;
        };
        protoOf(Triple).hashCode = function () {
            var result = this.first_1 == null ? 0 : hashCode_0(this.first_1);
            result = imul(result, 31) + (this.second_1 == null ? 0 : hashCode_0(this.second_1)) | 0;
            result = imul(result, 31) + (this.third_1 == null ? 0 : hashCode_0(this.third_1)) | 0;
            return result;
        };
        protoOf(Triple).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Triple))
                return false;
            if (!equals(this.first_1, other.first_1))
                return false;
            if (!equals(this.second_1, other.second_1))
                return false;
            if (!equals(this.third_1, other.third_1))
                return false;
            return true;
        };
        protoOf(InternalHashMap).containsAllEntries_m9iqdx_k$ = containsAllEntries;
        Companion_instance = new Companion();
        Unit_instance = new Unit();
        _stableSortingIsSupported = null;
        Companion_instance_2 = new Companion_2();
        Companion_instance_3 = new Companion_3();
        Companion_instance_4 = new Companion_4();
        Companion_instance_5 = new Companion_5();
        EmptyIterator_instance = new EmptyIterator();
        NaturalOrderComparator_instance = new NaturalOrderComparator();
        Companion_instance_7 = new Companion_7();
        UNINITIALIZED_VALUE_instance = new UNINITIALIZED_VALUE();
        _.$_$ = _.$_$ || {};
        _.$_$.a = primitiveArrayConcat;
        _.$_$.b = VOID;
        _.$_$.c = toString;
        _.$_$.d = Unit_instance;
        _.$_$.e = ArrayList_init_$Create$_0;
        _.$_$.f = ArrayList_init_$Create$;
        _.$_$.g = HashMap_init_$Create$;
        _.$_$.h = HashSet_init_$Create$;
        _.$_$.i = HashSet_init_$Create$_0;
        _.$_$.j = LinkedHashMap_init_$Create$_0;
        _.$_$.k = LinkedHashMap_init_$Create$;
        _.$_$.l = IllegalArgumentException_init_$Create$_0;
        _.$_$.m = NoSuchElementException_init_$Create$;
        _.$_$.n = UnsupportedOperationException_init_$Create$_0;
        _.$_$.o = Collection;
        _.$_$.p = addAll;
        _.$_$.q = arrayCopy;
        _.$_$.r = average;
        _.$_$.s = checkIndexOverflow;
        _.$_$.t = collectionSizeOrDefault;
        _.$_$.u = copyToArray;
        _.$_$.v = distinct;
        _.$_$.w = emptyList;
        _.$_$.x = firstOrNull;
        _.$_$.y = first;
        _.$_$.z = getOrNull_0;
        _.$_$.a1 = getValue;
        _.$_$.b1 = get_indices;
        _.$_$.c1 = joinToString_0;
        _.$_$.d1 = get_lastIndex_1;
        _.$_$.e1 = last_0;
        _.$_$.f1 = last;
        _.$_$.g1 = listOf;
        _.$_$.h1 = listOf_0;
        _.$_$.i1 = mapCapacity;
        _.$_$.j1 = mapOf;
        _.$_$.k1 = max_0;
        _.$_$.l1 = max;
        _.$_$.m1 = max_1;
        _.$_$.n1 = min;
        _.$_$.o1 = min_0;
        _.$_$.p1 = mutableListOf;
        _.$_$.q1 = plus_1;
        _.$_$.r1 = plus_2;
        _.$_$.s1 = plus;
        _.$_$.t1 = plus_0;
        _.$_$.u1 = setOf_0;
        _.$_$.v1 = sortedWith;
        _.$_$.w1 = sorted;
        _.$_$.x1 = take;
        _.$_$.y1 = toFloatArray;
        _.$_$.z1 = toIntArray;
        _.$_$.a2 = toList;
        _.$_$.b2 = toMutableList;
        _.$_$.c2 = toSet_0;
        _.$_$.d2 = compareValues;
        _.$_$.e2 = enumEntries;
        _.$_$.f2 = getProgressionLastElement;
        _.$_$.g2 = add;
        _.$_$.h2 = convertToInt;
        _.$_$.i2 = divide;
        _.$_$.j2 = fromInt;
        _.$_$.k2 = modulo;
        _.$_$.l2 = multiply;
        _.$_$.m2 = numberToLong;
        _.$_$.n2 = toNumber;
        _.$_$.o2 = FunctionAdapter;
        _.$_$.p2 = booleanArray;
        _.$_$.q2 = compareTo;
        _.$_$.r2 = constructCallableReference;
        _.$_$.s2 = equals;
        _.$_$.t2 = getBooleanHashCode;
        _.$_$.u2 = getNumberHashCode;
        _.$_$.v2 = getPropertyCallableRef;
        _.$_$.w2 = getStringHashCode;
        _.$_$.x2 = hashCode_0;
        _.$_$.y2 = initMetadataForClass;
        _.$_$.z2 = initMetadataForCompanion;
        _.$_$.a3 = initMetadataForObject;
        _.$_$.b3 = isInterface;
        _.$_$.c3 = numberRangeToNumber;
        _.$_$.d3 = numberToInt;
        _.$_$.e3 = protoOf;
        _.$_$.f3 = toString_1;
        _.$_$.g3 = round;
        _.$_$.h3 = coerceAtLeast_1;
        _.$_$.i3 = coerceAtLeast_0;
        _.$_$.j3 = coerceAtLeast;
        _.$_$.k3 = coerceAtMost_1;
        _.$_$.l3 = coerceAtMost;
        _.$_$.m3 = coerceAtMost_0;
        _.$_$.n3 = coerceIn_1;
        _.$_$.o3 = coerceIn;
        _.$_$.p3 = coerceIn_0;
        _.$_$.q3 = until;
        _.$_$.r3 = KProperty1;
        _.$_$.s3 = first_1;
        _.$_$.t3 = Comparator;
        _.$_$.u3 = Enum;
        _.$_$.v3 = THROW_CCE;
        _.$_$.w3 = THROW_IAE;
        _.$_$.x3 = Triple;
        _.$_$.y3 = ensureNotNull;
        _.$_$.z3 = isNaN_0;
        _.$_$.a4 = lazy;
        _.$_$.b4 = to;
        return _;
    }));
    (function (factory) {
        if (typeof define === 'function' && define.amd)
            define(['exports'], factory);
        else if (typeof exports === 'object')
            factory(module.exports);
        else
            globalThis.kotlin_org_jetbrains_kotlin_kotlin_dom_api_compat = factory(typeof kotlin_org_jetbrains_kotlin_kotlin_dom_api_compat === 'undefined' ? {} : kotlin_org_jetbrains_kotlin_kotlin_dom_api_compat);
    }(function (_) {
        'use strict';
        return _;
    }));
    (function (factory) {
        if (typeof define === 'function' && define.amd)
            define(['exports', './kotlin-kotlin-stdlib.js'], factory);
        else if (typeof exports === 'object')
            factory(module.exports, require('./kotlin-kotlin-stdlib.js'));
        else {
            if (typeof globalThis['kotlin-kotlin-stdlib'] === 'undefined') {
                throw new Error("Error loading module 'skeleton-medial'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'skeleton-medial'.");
            }
            globalThis['skeleton-medial'] = factory(typeof globalThis['skeleton-medial'] === 'undefined' ? {} : globalThis['skeleton-medial'], globalThis['kotlin-kotlin-stdlib']);
        }
    }(function (_, kotlin_kotlin) {
        'use strict';
        var imul = Math.imul;
        var hypot = Math.hypot;
        var protoOf = kotlin_kotlin.$_$.e3;
        var getNumberHashCode = kotlin_kotlin.$_$.u2;
        var equals = kotlin_kotlin.$_$.s2;
        var initMetadataForClass = kotlin_kotlin.$_$.y2;
        var UnsupportedOperationException_init_$Create$ = kotlin_kotlin.$_$.n;
        var setOf = kotlin_kotlin.$_$.u1;
        var ArrayList_init_$Create$ = kotlin_kotlin.$_$.f;
        var Unit_instance = kotlin_kotlin.$_$.d;
        var toString = kotlin_kotlin.$_$.f3;
        var IllegalArgumentException_init_$Create$ = kotlin_kotlin.$_$.l;
        var collectionSizeOrDefault = kotlin_kotlin.$_$.t;
        var ArrayList_init_$Create$_0 = kotlin_kotlin.$_$.e;
        var firstOrNull = kotlin_kotlin.$_$.x;
        var initMetadataForObject = kotlin_kotlin.$_$.a3;
        var THROW_IAE = kotlin_kotlin.$_$.w3;
        var Enum = kotlin_kotlin.$_$.u3;
        var VOID = kotlin_kotlin.$_$.b;
        var enumEntries = kotlin_kotlin.$_$.e2;
        var emptyList = kotlin_kotlin.$_$.w;
        var getStringHashCode = kotlin_kotlin.$_$.w2;
        var hashCode = kotlin_kotlin.$_$.x2;
        var getBooleanHashCode = kotlin_kotlin.$_$.t2;
        var initMetadataForCompanion = kotlin_kotlin.$_$.z2;
        var THROW_CCE = kotlin_kotlin.$_$.v3;
        var until = kotlin_kotlin.$_$.q3;
        var copyToArray = kotlin_kotlin.$_$.u;
        var min = kotlin_kotlin.$_$.o1;
        var max = kotlin_kotlin.$_$.k1;
        var average = kotlin_kotlin.$_$.r;
        var to = kotlin_kotlin.$_$.b4;
        var listOf = kotlin_kotlin.$_$.g1;
        var plus = kotlin_kotlin.$_$.s1;
        var checkIndexOverflow = kotlin_kotlin.$_$.s;
        var numberRangeToNumber = kotlin_kotlin.$_$.c3;
        var joinToString = kotlin_kotlin.$_$.c1;
        var LinkedHashMap_init_$Create$ = kotlin_kotlin.$_$.k;
        var Collection = kotlin_kotlin.$_$.o;
        var isInterface = kotlin_kotlin.$_$.b3;
        var HashSet_init_$Create$ = kotlin_kotlin.$_$.h;
        var coerceIn = kotlin_kotlin.$_$.o3;
        var coerceAtLeast = kotlin_kotlin.$_$.j3;
        var arrayCopy = kotlin_kotlin.$_$.q;
        var FunctionAdapter = kotlin_kotlin.$_$.o2;
        var Comparator = kotlin_kotlin.$_$.t3;
        var compareValues = kotlin_kotlin.$_$.d2;
        var sortedWith = kotlin_kotlin.$_$.v1;
        var take = kotlin_kotlin.$_$.x1;
        var getProgressionLastElement = kotlin_kotlin.$_$.f2;
        var fromInt = kotlin_kotlin.$_$.j2;
        var multiply = kotlin_kotlin.$_$.l2;
        var add = kotlin_kotlin.$_$.g2;
        var toIntArray = kotlin_kotlin.$_$.z1;
        var divide = kotlin_kotlin.$_$.i2;
        var convertToInt = kotlin_kotlin.$_$.h2;
        var modulo = kotlin_kotlin.$_$.k2;
        var HashMap_init_$Create$ = kotlin_kotlin.$_$.g;
        var sorted = kotlin_kotlin.$_$.w1;
        var numberToInt = kotlin_kotlin.$_$.d3;
        var primitiveArrayConcat = kotlin_kotlin.$_$.a;
        var toFloatArray = kotlin_kotlin.$_$.y1;
        var toList = kotlin_kotlin.$_$.a2;
        var HashSet_init_$Create$_0 = kotlin_kotlin.$_$.i;
        var min_0 = kotlin_kotlin.$_$.n1;
        var max_0 = kotlin_kotlin.$_$.l1;
        var NoSuchElementException_init_$Create$ = kotlin_kotlin.$_$.m;
        var compareTo = kotlin_kotlin.$_$.q2;
        var coerceAtMost = kotlin_kotlin.$_$.l3;
        var booleanArray = kotlin_kotlin.$_$.p2;
        var distinct = kotlin_kotlin.$_$.v;
        var coerceIn_0 = kotlin_kotlin.$_$.p3;
        var getOrNull = kotlin_kotlin.$_$.z;
        var coerceAtLeast_0 = kotlin_kotlin.$_$.i3;
        var last = kotlin_kotlin.$_$.e1;
        var get_indices = kotlin_kotlin.$_$.b1;
        var isNaN_0 = kotlin_kotlin.$_$.z3;
        var ensureNotNull = kotlin_kotlin.$_$.y3;
        var coerceAtMost_0 = kotlin_kotlin.$_$.m3;
        var round = kotlin_kotlin.$_$.g3;
        var numberToLong = kotlin_kotlin.$_$.m2;
        var constructCallableReference = kotlin_kotlin.$_$.r2;
        var addAll = kotlin_kotlin.$_$.p;
        var coerceIn_1 = kotlin_kotlin.$_$.n3;
        var plus_0 = kotlin_kotlin.$_$.t1;
        var max_1 = kotlin_kotlin.$_$.m1;
        var coerceAtLeast_1 = kotlin_kotlin.$_$.h3;
        var toNumber = kotlin_kotlin.$_$.n2;
        var lazy = kotlin_kotlin.$_$.a4;
        var KProperty1 = kotlin_kotlin.$_$.r3;
        var getPropertyCallableRef = kotlin_kotlin.$_$.v2;
        var listOf_0 = kotlin_kotlin.$_$.h1;
        var mutableListOf = kotlin_kotlin.$_$.p1;
        var first = kotlin_kotlin.$_$.s3;
        var toString_0 = kotlin_kotlin.$_$.c;
        var mapOf = kotlin_kotlin.$_$.j1;
        var last_0 = kotlin_kotlin.$_$.f1;
        var first_0 = kotlin_kotlin.$_$.y;
        var plus_1 = kotlin_kotlin.$_$.q1;
        var mapCapacity = kotlin_kotlin.$_$.i1;
        var LinkedHashMap_init_$Create$_0 = kotlin_kotlin.$_$.j;
        var Triple = kotlin_kotlin.$_$.x3;
        var toSet = kotlin_kotlin.$_$.c2;
        var getValue = kotlin_kotlin.$_$.a1;
        var coerceAtMost_1 = kotlin_kotlin.$_$.k3;
        var plus_2 = kotlin_kotlin.$_$.r1;
        var toMutableList = kotlin_kotlin.$_$.b2;
        var get_lastIndex = kotlin_kotlin.$_$.d1;
        initMetadataForClass(RigAnchors, 'RigAnchors');
        initMetadataForObject(CharacterAnalyzer, 'CharacterAnalyzer');
        initMetadataForClass(Side, 'Side', VOID, Enum);
        initMetadataForClass(LayerType, 'LayerType', VOID, Enum);
        initMetadataForClass(SemanticTag, 'SemanticTag', VOID, Enum);
        initMetadataForClass(Bounds, 'Bounds');
        initMetadataForClass(LayerGroup, 'LayerGroup', VOID, Enum);
        initMetadataForClass(Semantic, 'Semantic');
        initMetadataForClass(ClassifiedLayer, 'ClassifiedLayer');
        initMetadataForClass(Anchors, 'Anchors');
        initMetadataForClass(PipelineAnalysis, 'PipelineAnalysis');
        initMetadataForClass(BoneRole, 'BoneRole', VOID, Enum);
        initMetadataForClass(SkeletonBone, 'SkeletonBone');
        initMetadataForCompanion(Companion);
        initMetadataForClass(SkeletonSpec, 'SkeletonSpec');
        initMetadataForObject(SkeletonNames, 'SkeletonNames');
        initMetadataForClass(Id, 'Id');
        initMetadataForClass(Source, 'Source');
        initMetadataForClass(FaceAnalysis, 'FaceAnalysis');
        initMetadataForClass(FaceFeature, 'FaceFeature', VOID, Enum);
        initMetadataForClass(FaceRegion, 'FaceRegion');
        initMetadataForClass(RigTuning, 'RigTuning', RigTuning);
        initMetadataForCompanion(Companion_0);
        initMetadataForClass(NinePoseFaceRig, 'NinePoseFaceRig');
        initMetadataForClass(Geodesic, 'Geodesic');
        initMetadataForClass(Ends, 'Ends');
        initMetadataForClass(Cap, 'Cap');
        initMetadataForCompanion(Companion_1);
        initMetadataForClass(sam$kotlin_Comparator$0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(sam$kotlin_Comparator$0_0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(LimbGraph, 'LimbGraph');
        initMetadataForClass(LimbFork, 'LimbFork');
        initMetadataForClass(LimbTree, 'LimbTree');
        initMetadataForClass(Peak, 'Peak');
        initMetadataForClass(MergeTree, 'MergeTree');
        initMetadataForClass(sam$kotlin_Comparator$0_1, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(sam$kotlin_Comparator$0_2, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(sam$kotlin_Comparator$0_3, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForObject(LimbTrace, 'LimbTrace');
        initMetadataForObject(CompatMath, 'CompatMath');
        initMetadataForCompanion(Companion_2);
        initMetadataForCompanion(Companion_3);
        initMetadataForClass(Part, 'Part');
        initMetadataForClass(BodyFrame, 'BodyFrame');
        initMetadataForClass(SideParts, 'SideParts');
        initMetadataForClass(Anchor, 'Anchor');
        initMetadataForObject(Anatomy, 'Anatomy');
        initMetadataForClass(Medial, 'Medial');
        initMetadataForClass(sam$kotlin_Comparator$0_4, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(sam$kotlin_Comparator$0_5, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForObject(SkeletonAutoBuilder, 'SkeletonAutoBuilder');
        initMetadataForCompanion(Companion_4);
        initMetadataForClass(HeadCoordinateSpace, 'HeadCoordinateSpace');
        initMetadataForClass(Candidate, 'Candidate');
        initMetadataForClass(sam$kotlin_Comparator$0_6, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(sam$kotlin_Comparator$0_7, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForObject(HeadOrientationEstimator, 'HeadOrientationEstimator');
        initMetadataForClass(PriorityQueue, 'PriorityQueue');
        function RigAnchors(character, face, body, faceCenterX, faceCenterY, chinX, chinY, shoulderY, hipY) {
            this.character_1 = character;
            this.face_1 = face;
            this.body_1 = body;
            this.faceCenterX_1 = faceCenterX;
            this.faceCenterY_1 = faceCenterY;
            this.chinX_1 = chinX;
            this.chinY_1 = chinY;
            this.shoulderY_1 = shoulderY;
            this.hipY_1 = hipY;
        }
        protoOf(RigAnchors).toString = function () {
            return 'RigAnchors(character=' + this.character_1.toString() + ', face=' + this.face_1.toString() + ', body=' + this.body_1.toString() + ', faceCenterX=' + this.faceCenterX_1 + ', faceCenterY=' + this.faceCenterY_1 + ', chinX=' + this.chinX_1 + ', chinY=' + this.chinY_1 + ', shoulderY=' + this.shoulderY_1 + ', hipY=' + this.hipY_1 + ')';
        };
        protoOf(RigAnchors).hashCode = function () {
            var result = this.character_1.hashCode();
            result = imul(result, 31) + this.face_1.hashCode() | 0;
            result = imul(result, 31) + this.body_1.hashCode() | 0;
            result = imul(result, 31) + getNumberHashCode(this.faceCenterX_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.faceCenterY_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.chinX_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.chinY_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.shoulderY_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.hipY_1) | 0;
            return result;
        };
        protoOf(RigAnchors).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof RigAnchors))
                return false;
            if (!this.character_1.equals(other.character_1))
                return false;
            if (!this.face_1.equals(other.face_1))
                return false;
            if (!this.body_1.equals(other.body_1))
                return false;
            if (!equals(this.faceCenterX_1, other.faceCenterX_1))
                return false;
            if (!equals(this.faceCenterY_1, other.faceCenterY_1))
                return false;
            if (!equals(this.chinX_1, other.chinX_1))
                return false;
            if (!equals(this.chinY_1, other.chinY_1))
                return false;
            if (!equals(this.shoulderY_1, other.shoulderY_1))
                return false;
            if (!equals(this.hipY_1, other.hipY_1))
                return false;
            return true;
        };
        function union($this, bounds) {
            var iterator = bounds.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw UnsupportedOperationException_init_$Create$("Empty collection can't be reduced.");
            var accumulator = iterator.next_20eer_k$();
            while (iterator.hasNext_bitz1p_k$()) {
                var tmp0 = accumulator;
                var p1 = iterator.next_20eer_k$();
                accumulator = tmp0.union_6jv4mb_k$(p1);
            }
            return accumulator;
        }
        function CharacterAnalyzer() {
            CharacterAnalyzer_instance = this;
            this.EYE_TAGS_1 = setOf([SemanticTag_EYEWHITE_getInstance(), SemanticTag_IRIDES_getInstance(), SemanticTag_EYELASH_getInstance(), SemanticTag_EYE_CLOSE_getInstance()]);
            this.MOUTH_TAGS_1 = setOf([SemanticTag_MOUTH_getInstance(), SemanticTag_MOUTH_OPEN_getInstance(), SemanticTag_MOUTH_CLOSE_getInstance(), SemanticTag_TOOTH_T_getInstance(), SemanticTag_TOOTH_B_getInstance(), SemanticTag_TONGUE_getInstance()]);
        }
        protoOf(CharacterAnalyzer).anchorsFor_cicdal_k$ = function (layers) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.opaquePixels_1 > 0) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var nonEmpty = destination;
            if (!!nonEmpty.isEmpty_y1axqb_k$()) {
                var message = 'Failed requirement.';
                throw IllegalArgumentException_init_$Create$(toString(message));
            }
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(nonEmpty, 10));
            var _iterator__ex2g4s_0 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$9 = item.bounds_1;
                destination_0.add_utx5q5_k$(tmp$ret$9);
            }
            var character = union(this, destination_0);
            var destination_1 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_1 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                if (element_0.semantic_1.tag_1.equals(SemanticTag_FACE_getInstance())) {
                    destination_1.add_utx5q5_k$(element_0);
                }
            }
            var explicitFace = destination_1;
            var destination_2 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_2 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
                if (element_1.semantic_1.tag_1.get_group_is3eja_k$().equals(LayerGroup_HEAD_getInstance())) {
                    destination_2.add_utx5q5_k$(element_1);
                }
            }
            var headLayers = destination_2;
            var tmp;
            if (!explicitFace.isEmpty_y1axqb_k$()) {
                var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(explicitFace, 10));
                var _iterator__ex2g4s_3 = explicitFace.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_3.next_20eer_k$();
                    var tmp$ret$19 = item_0.bounds_1;
                    destination_3.add_utx5q5_k$(tmp$ret$19);
                }
                tmp = union(this, destination_3);
            }
            else {
                if (!headLayers.isEmpty_y1axqb_k$()) {
                    var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(headLayers, 10));
                    var _iterator__ex2g4s_4 = headLayers.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                        var item_1 = _iterator__ex2g4s_4.next_20eer_k$();
                        var tmp$ret$23 = item_1.bounds_1;
                        destination_4.add_utx5q5_k$(tmp$ret$23);
                    }
                    var guessed = union(this, destination_4);
                    var tmp0 = guessed.bottom_1;
                    var b = character.top_1 + character.get_height_e7t92o_k$() * 0.52;
                    var tmp$ret$26 = Math.min(tmp0, b);
                    tmp = new Bounds(guessed.left_1, guessed.top_1, guessed.right_1, tmp$ret$26);
                }
                else {
                    tmp = new Bounds(character.left_1, character.top_1, character.right_1, character.top_1 + character.get_height_e7t92o_k$() * 0.42);
                }
            }
            var face = tmp;
            var destination_5 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_5 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var element_2 = _iterator__ex2g4s_5.next_20eer_k$();
                if (element_2.semantic_1.tag_1.get_group_is3eja_k$().equals(LayerGroup_BODY_getInstance())) {
                    destination_5.add_utx5q5_k$(element_2);
                }
            }
            var bodyLayers = destination_5;
            var tmp_0;
            if (!bodyLayers.isEmpty_y1axqb_k$()) {
                var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(bodyLayers, 10));
                var _iterator__ex2g4s_6 = bodyLayers.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                    var item_2 = _iterator__ex2g4s_6.next_20eer_k$();
                    var tmp$ret$33 = item_2.bounds_1;
                    destination_6.add_utx5q5_k$(tmp$ret$33);
                }
                tmp_0 = union(this, destination_6);
            }
            else {
                var tmp0_0 = face.bottom_1;
                var b_0 = character.top_1 + character.get_height_e7t92o_k$() * 0.35;
                var tmp$ret$34 = Math.max(tmp0_0, b_0);
                tmp_0 = new Bounds(character.left_1, tmp$ret$34, character.right_1, character.bottom_1);
            }
            var body = tmp_0;
            var destination_7 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_7 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                var element_3 = _iterator__ex2g4s_7.next_20eer_k$();
                if (element_3.semantic_1.tag_1.equals(SemanticTag_TOPWEAR_getInstance())) {
                    destination_7.add_utx5q5_k$(element_3);
                }
            }
            var destination_8 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_7, 10));
            var _iterator__ex2g4s_8 = destination_7.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                var item_3 = _iterator__ex2g4s_8.next_20eer_k$();
                var tmp$ret$40 = item_3.bounds_1;
                destination_8.add_utx5q5_k$(tmp$ret$40);
            }
            var tmp_1;
            if (!destination_8.isEmpty_y1axqb_k$()) {
                tmp_1 = destination_8;
            }
            else {
                tmp_1 = null;
            }
            var tmp0_safe_receiver = tmp_1;
            var tmp_2;
            if (tmp0_safe_receiver == null) {
                tmp_2 = null;
            }
            else {
                tmp_2 = union(this, tmp0_safe_receiver);
            }
            var topwear = tmp_2;
            var destination_9 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_9 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                var element_4 = _iterator__ex2g4s_9.next_20eer_k$();
                if (element_4.semantic_1.tag_1.equals(SemanticTag_BOTTOMWEAR_getInstance())) {
                    destination_9.add_utx5q5_k$(element_4);
                }
            }
            var destination_10 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_9, 10));
            var _iterator__ex2g4s_10 = destination_9.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_10.hasNext_bitz1p_k$()) {
                var item_4 = _iterator__ex2g4s_10.next_20eer_k$();
                var tmp$ret$51 = item_4.bounds_1;
                destination_10.add_utx5q5_k$(tmp$ret$51);
            }
            var tmp_3;
            if (!destination_10.isEmpty_y1axqb_k$()) {
                tmp_3 = destination_10;
            }
            else {
                tmp_3 = null;
            }
            var tmp1_safe_receiver = tmp_3;
            var tmp_4;
            if (tmp1_safe_receiver == null) {
                tmp_4 = null;
            }
            else {
                tmp_4 = union(this, tmp1_safe_receiver);
            }
            var bottomwear = tmp_4;
            var tmp_5 = character.expanded_pkw3rz_k$(0.015);
            var tmp_6 = face.expanded_pkw3rz_k$(0.04);
            var tmp_7 = body.expanded_pkw3rz_k$(0.025);
            var tmp2_safe_receiver = firstOrNull(explicitFace);
            var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : tmp2_safe_receiver.centroidX_1;
            var tmp_8 = tmp3_elvis_lhs == null ? face.get_centerX_c9mbwa_k$() : tmp3_elvis_lhs;
            var tmp4_safe_receiver = firstOrNull(explicitFace);
            var tmp5_elvis_lhs = tmp4_safe_receiver == null ? null : tmp4_safe_receiver.centroidY_1;
            var tmp_9 = tmp5_elvis_lhs == null ? face.get_centerY_c9mbwb_k$() : tmp5_elvis_lhs;
            var tmp6_safe_receiver = firstOrNull(explicitFace);
            var tmp7_elvis_lhs = tmp6_safe_receiver == null ? null : tmp6_safe_receiver.centroidX_1;
            var tmp_10 = tmp7_elvis_lhs == null ? face.get_centerX_c9mbwa_k$() : tmp7_elvis_lhs;
            var tmp$ret$57;
            $l$block: {
                var iterator = explicitFace.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$57 = null;
                    break $l$block;
                }
                var maxValue = iterator.next_20eer_k$().bounds_1.bottom_1;
                while (iterator.hasNext_bitz1p_k$()) {
                    var v = iterator.next_20eer_k$().bounds_1.bottom_1;
                    var a = maxValue;
                    maxValue = Math.max(a, v);
                }
                tmp$ret$57 = maxValue;
            }
            var tmp8_elvis_lhs = tmp$ret$57;
            var tmp_11 = tmp8_elvis_lhs == null ? face.bottom_1 : tmp8_elvis_lhs;
            var tmp_12;
            if (topwear == null) {
                tmp_12 = null;
            }
            else {
                tmp_12 = topwear.top_1 + topwear.get_height_e7t92o_k$() * 0.12;
            }
            var tmp10_elvis_lhs = tmp_12;
            var tmp_13;
            if (tmp10_elvis_lhs == null) {
                var tmp0_1 = face.bottom_1;
                var b_1 = body.top_1;
                tmp_13 = Math.max(tmp0_1, b_1);
            }
            else {
                tmp_13 = tmp10_elvis_lhs;
            }
            var tmp_14 = tmp_13;
            var tmp_15;
            if (bottomwear == null) {
                tmp_15 = null;
            }
            else {
                tmp_15 = bottomwear.top_1 + bottomwear.get_height_e7t92o_k$() * 0.2;
            }
            var tmp12_elvis_lhs = tmp_15;
            return new RigAnchors(tmp_5, tmp_6, tmp_7, tmp_8, tmp_9, tmp_10, tmp_11, tmp_14, tmp12_elvis_lhs == null ? body.top_1 + body.get_height_e7t92o_k$() * 0.62 : tmp12_elvis_lhs);
        };
        var CharacterAnalyzer_instance;
        function CharacterAnalyzer_getInstance() {
            if (CharacterAnalyzer_instance == null)
                new CharacterAnalyzer();
            return CharacterAnalyzer_instance;
        }
        var Side_LEFT_instance;
        var Side_RIGHT_instance;
        var Side_NONE_instance;
        function valueOf(value) {
            switch (value) {
                case 'LEFT':
                    return Side_LEFT_getInstance();
                case 'RIGHT':
                    return Side_RIGHT_getInstance();
                case 'NONE':
                    return Side_NONE_getInstance();
                default:
                    Side_initEntries();
                    THROW_IAE('No enum constant io.github.a2deditor.core.Side.' + value);
                    break;
            }
        }
        var Side_entriesInitialized;
        function Side_initEntries() {
            if (Side_entriesInitialized)
                return Unit_instance;
            Side_entriesInitialized = true;
            Side_LEFT_instance = new Side('LEFT', 0);
            Side_RIGHT_instance = new Side('RIGHT', 1);
            Side_NONE_instance = new Side('NONE', 2);
        }
        function Side(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        var LayerType_PRESET_instance;
        var LayerType_TOGGLE_instance;
        var LayerType_SWITCH_instance;
        function valueOf_0(value) {
            switch (value) {
                case 'PRESET':
                    return LayerType_PRESET_getInstance();
                case 'TOGGLE':
                    return LayerType_TOGGLE_getInstance();
                case 'SWITCH':
                    return LayerType_SWITCH_getInstance();
                default:
                    LayerType_initEntries();
                    THROW_IAE('No enum constant io.github.a2deditor.core.LayerType.' + value);
                    break;
            }
        }
        var LayerType_entriesInitialized;
        function LayerType_initEntries() {
            if (LayerType_entriesInitialized)
                return Unit_instance;
            LayerType_entriesInitialized = true;
            LayerType_PRESET_instance = new LayerType('PRESET', 0);
            LayerType_TOGGLE_instance = new LayerType('TOGGLE', 1);
            LayerType_SWITCH_instance = new LayerType('SWITCH', 2);
        }
        function LayerType(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        var SemanticTag_TOPWEAR_instance;
        var SemanticTag_BOTTOMWEAR_instance;
        var SemanticTag_NECKWEAR_instance;
        var SemanticTag_NECK_instance;
        var SemanticTag_HANDWEAR_instance;
        var SemanticTag_LEGWEAR_instance;
        var SemanticTag_FOOTWEAR_instance;
        var SemanticTag_TAIL_instance;
        var SemanticTag_WINGS_instance;
        var SemanticTag_EARWEAR_instance;
        var SemanticTag_UNKNOWN_instance;
        var SemanticTag_FACE_instance;
        var SemanticTag_EYEWHITE_instance;
        var SemanticTag_IRIDES_instance;
        var SemanticTag_EYELASH_instance;
        var SemanticTag_EYEBROW_instance;
        var SemanticTag_EYE_CLOSE_instance;
        var SemanticTag_EARS_instance;
        var SemanticTag_NOSE_instance;
        var SemanticTag_MOUTH_instance;
        var SemanticTag_MOUTH_OPEN_instance;
        var SemanticTag_MOUTH_CLOSE_instance;
        var SemanticTag_TOOTH_T_instance;
        var SemanticTag_TOOTH_B_instance;
        var SemanticTag_TONGUE_instance;
        var SemanticTag_HAIR_instance;
        function values() {
            return [SemanticTag_TOPWEAR_getInstance(), SemanticTag_BOTTOMWEAR_getInstance(), SemanticTag_NECKWEAR_getInstance(), SemanticTag_NECK_getInstance(), SemanticTag_HANDWEAR_getInstance(), SemanticTag_LEGWEAR_getInstance(), SemanticTag_FOOTWEAR_getInstance(), SemanticTag_TAIL_getInstance(), SemanticTag_WINGS_getInstance(), SemanticTag_EARWEAR_getInstance(), SemanticTag_UNKNOWN_getInstance(), SemanticTag_FACE_getInstance(), SemanticTag_EYEWHITE_getInstance(), SemanticTag_IRIDES_getInstance(), SemanticTag_EYELASH_getInstance(), SemanticTag_EYEBROW_getInstance(), SemanticTag_EYE_CLOSE_getInstance(), SemanticTag_EARS_getInstance(), SemanticTag_NOSE_getInstance(), SemanticTag_MOUTH_getInstance(), SemanticTag_MOUTH_OPEN_getInstance(), SemanticTag_MOUTH_CLOSE_getInstance(), SemanticTag_TOOTH_T_getInstance(), SemanticTag_TOOTH_B_getInstance(), SemanticTag_TONGUE_getInstance(), SemanticTag_HAIR_getInstance()];
        }
        function get_entries() {
            if ($ENTRIES == null)
                $ENTRIES = enumEntries(values());
            return $ENTRIES;
        }
        var SemanticTag_entriesInitialized;
        function SemanticTag_initEntries() {
            if (SemanticTag_entriesInitialized)
                return Unit_instance;
            SemanticTag_entriesInitialized = true;
            SemanticTag_TOPWEAR_instance = new SemanticTag('TOPWEAR', 0);
            SemanticTag_BOTTOMWEAR_instance = new SemanticTag('BOTTOMWEAR', 1);
            SemanticTag_NECKWEAR_instance = new SemanticTag('NECKWEAR', 2);
            SemanticTag_NECK_instance = new SemanticTag('NECK', 3);
            SemanticTag_HANDWEAR_instance = new SemanticTag('HANDWEAR', 4);
            SemanticTag_LEGWEAR_instance = new SemanticTag('LEGWEAR', 5);
            SemanticTag_FOOTWEAR_instance = new SemanticTag('FOOTWEAR', 6);
            SemanticTag_TAIL_instance = new SemanticTag('TAIL', 7);
            SemanticTag_WINGS_instance = new SemanticTag('WINGS', 8);
            SemanticTag_EARWEAR_instance = new SemanticTag('EARWEAR', 9);
            SemanticTag_UNKNOWN_instance = new SemanticTag('UNKNOWN', 10);
            SemanticTag_FACE_instance = new SemanticTag('FACE', 11);
            SemanticTag_EYEWHITE_instance = new SemanticTag('EYEWHITE', 12);
            SemanticTag_IRIDES_instance = new SemanticTag('IRIDES', 13);
            SemanticTag_EYELASH_instance = new SemanticTag('EYELASH', 14);
            SemanticTag_EYEBROW_instance = new SemanticTag('EYEBROW', 15);
            SemanticTag_EYE_CLOSE_instance = new SemanticTag('EYE_CLOSE', 16);
            SemanticTag_EARS_instance = new SemanticTag('EARS', 17);
            SemanticTag_NOSE_instance = new SemanticTag('NOSE', 18);
            SemanticTag_MOUTH_instance = new SemanticTag('MOUTH', 19);
            SemanticTag_MOUTH_OPEN_instance = new SemanticTag('MOUTH_OPEN', 20);
            SemanticTag_MOUTH_CLOSE_instance = new SemanticTag('MOUTH_CLOSE', 21);
            SemanticTag_TOOTH_T_instance = new SemanticTag('TOOTH_T', 22);
            SemanticTag_TOOTH_B_instance = new SemanticTag('TOOTH_B', 23);
            SemanticTag_TONGUE_instance = new SemanticTag('TONGUE', 24);
            SemanticTag_HAIR_instance = new SemanticTag('HAIR', 25);
        }
        var $ENTRIES;
        function SemanticTag(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        protoOf(SemanticTag).get_group_is3eja_k$ = function () {
            return setOf([SemanticTag_FACE_getInstance(), SemanticTag_EYEWHITE_getInstance(), SemanticTag_IRIDES_getInstance(), SemanticTag_EYELASH_getInstance(), SemanticTag_EYEBROW_getInstance(), SemanticTag_EYE_CLOSE_getInstance(), SemanticTag_EARS_getInstance(), SemanticTag_NOSE_getInstance(), SemanticTag_MOUTH_getInstance(), SemanticTag_MOUTH_OPEN_getInstance(), SemanticTag_MOUTH_CLOSE_getInstance(), SemanticTag_TOOTH_T_getInstance(), SemanticTag_TOOTH_B_getInstance(), SemanticTag_TONGUE_getInstance(), SemanticTag_HAIR_getInstance()]).contains_aljjnj_k$(this) ? LayerGroup_HEAD_getInstance() : LayerGroup_BODY_getInstance();
        };
        function Bounds(left, top, right, bottom) {
            this.left_1 = left;
            this.top_1 = top;
            this.right_1 = right;
            this.bottom_1 = bottom;
        }
        protoOf(Bounds).get_width_j0q4yl_k$ = function () {
            return this.right_1 - this.left_1;
        };
        protoOf(Bounds).get_height_e7t92o_k$ = function () {
            return this.bottom_1 - this.top_1;
        };
        protoOf(Bounds).get_centerX_c9mbwa_k$ = function () {
            return (this.left_1 + this.right_1) / 2;
        };
        protoOf(Bounds).get_centerY_c9mbwb_k$ = function () {
            return (this.top_1 + this.bottom_1) / 2;
        };
        protoOf(Bounds).expanded_pkw3rz_k$ = function (f) {
            var dx = this.get_width_j0q4yl_k$() * f;
            var dy = this.get_height_e7t92o_k$() * f;
            return new Bounds(this.left_1 - dx, this.top_1 - dy, this.right_1 + dx, this.bottom_1 + dy);
        };
        protoOf(Bounds).union_6jv4mb_k$ = function (b) {
            var tmp0 = this.left_1;
            var b_0 = b.left_1;
            var tmp = Math.min(tmp0, b_0);
            var tmp0_0 = this.top_1;
            var b_1 = b.top_1;
            var tmp_0 = Math.min(tmp0_0, b_1);
            var tmp0_1 = this.right_1;
            var b_2 = b.right_1;
            var tmp_1 = Math.max(tmp0_1, b_2);
            var tmp0_2 = this.bottom_1;
            var b_3 = b.bottom_1;
            var tmp$ret$3 = Math.max(tmp0_2, b_3);
            return new Bounds(tmp, tmp_0, tmp_1, tmp$ret$3);
        };
        protoOf(Bounds).toString = function () {
            return 'Bounds(left=' + this.left_1 + ', top=' + this.top_1 + ', right=' + this.right_1 + ', bottom=' + this.bottom_1 + ')';
        };
        protoOf(Bounds).hashCode = function () {
            var result = getNumberHashCode(this.left_1);
            result = imul(result, 31) + getNumberHashCode(this.top_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.right_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.bottom_1) | 0;
            return result;
        };
        protoOf(Bounds).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Bounds))
                return false;
            if (!equals(this.left_1, other.left_1))
                return false;
            if (!equals(this.top_1, other.top_1))
                return false;
            if (!equals(this.right_1, other.right_1))
                return false;
            if (!equals(this.bottom_1, other.bottom_1))
                return false;
            return true;
        };
        var LayerGroup_HEAD_instance;
        var LayerGroup_BODY_instance;
        var LayerGroup_entriesInitialized;
        function LayerGroup_initEntries() {
            if (LayerGroup_entriesInitialized)
                return Unit_instance;
            LayerGroup_entriesInitialized = true;
            LayerGroup_HEAD_instance = new LayerGroup('HEAD', 0);
            LayerGroup_BODY_instance = new LayerGroup('BODY', 1);
        }
        function LayerGroup(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        function Semantic(type, tag, side) {
            this.type_1 = type;
            this.tag_1 = tag;
            this.side_1 = side;
        }
        protoOf(Semantic).toString = function () {
            return 'Semantic(type=' + this.type_1.toString() + ', tag=' + this.tag_1.toString() + ', side=' + this.side_1.toString() + ')';
        };
        protoOf(Semantic).hashCode = function () {
            var result = this.type_1.hashCode();
            result = imul(result, 31) + this.tag_1.hashCode() | 0;
            result = imul(result, 31) + this.side_1.hashCode() | 0;
            return result;
        };
        protoOf(Semantic).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Semantic))
                return false;
            if (!this.type_1.equals(other.type_1))
                return false;
            if (!this.tag_1.equals(other.tag_1))
                return false;
            if (!this.side_1.equals(other.side_1))
                return false;
            return true;
        };
        function ClassifiedLayer(semantic, bounds, opaquePixels, centroidX, centroidY, source) {
            bounds = bounds === VOID ? new Bounds(0.0, 0.0, 0.0, 0.0) : bounds;
            opaquePixels = opaquePixels === VOID ? 1 : opaquePixels;
            centroidX = centroidX === VOID ? 0.0 : centroidX;
            centroidY = centroidY === VOID ? 0.0 : centroidY;
            source = source === VOID ? new Source(new Id('')) : source;
            this.semantic_1 = semantic;
            this.bounds_1 = bounds;
            this.opaquePixels_1 = opaquePixels;
            this.centroidX_1 = centroidX;
            this.centroidY_1 = centroidY;
            this.source_1 = source;
        }
        protoOf(ClassifiedLayer).copy_3xqd7k_k$ = function (semantic, bounds, opaquePixels, centroidX, centroidY, source) {
            return new ClassifiedLayer(semantic, bounds, opaquePixels, centroidX, centroidY, source);
        };
        protoOf(ClassifiedLayer).copy$default_tsu143_k$ = function (semantic, bounds, opaquePixels, centroidX, centroidY, source, $super) {
            semantic = semantic === VOID ? this.semantic_1 : semantic;
            bounds = bounds === VOID ? this.bounds_1 : bounds;
            opaquePixels = opaquePixels === VOID ? this.opaquePixels_1 : opaquePixels;
            centroidX = centroidX === VOID ? this.centroidX_1 : centroidX;
            centroidY = centroidY === VOID ? this.centroidY_1 : centroidY;
            source = source === VOID ? this.source_1 : source;
            return $super === VOID ? this.copy_3xqd7k_k$(semantic, bounds, opaquePixels, centroidX, centroidY, source) : $super.copy_3xqd7k_k$.call(this, semantic, bounds, opaquePixels, centroidX, centroidY, source);
        };
        protoOf(ClassifiedLayer).toString = function () {
            return 'ClassifiedLayer(semantic=' + this.semantic_1.toString() + ', bounds=' + this.bounds_1.toString() + ', opaquePixels=' + this.opaquePixels_1 + ', centroidX=' + this.centroidX_1 + ', centroidY=' + this.centroidY_1 + ', source=' + this.source_1.toString() + ')';
        };
        protoOf(ClassifiedLayer).hashCode = function () {
            var result = this.semantic_1.hashCode();
            result = imul(result, 31) + this.bounds_1.hashCode() | 0;
            result = imul(result, 31) + this.opaquePixels_1 | 0;
            result = imul(result, 31) + getNumberHashCode(this.centroidX_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.centroidY_1) | 0;
            result = imul(result, 31) + this.source_1.hashCode() | 0;
            return result;
        };
        protoOf(ClassifiedLayer).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof ClassifiedLayer))
                return false;
            if (!this.semantic_1.equals(other.semantic_1))
                return false;
            if (!this.bounds_1.equals(other.bounds_1))
                return false;
            if (!(this.opaquePixels_1 === other.opaquePixels_1))
                return false;
            if (!equals(this.centroidX_1, other.centroidX_1))
                return false;
            if (!equals(this.centroidY_1, other.centroidY_1))
                return false;
            if (!this.source_1.equals(other.source_1))
                return false;
            return true;
        };
        function Anchors(body, shoulderY, hipY) {
            this.body_1 = body;
            this.shoulderY_1 = shoulderY;
            this.hipY_1 = hipY;
        }
        protoOf(Anchors).toString = function () {
            return 'Anchors(body=' + this.body_1.toString() + ', shoulderY=' + this.shoulderY_1 + ', hipY=' + this.hipY_1 + ')';
        };
        protoOf(Anchors).hashCode = function () {
            var result = this.body_1.hashCode();
            result = imul(result, 31) + getNumberHashCode(this.shoulderY_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.hipY_1) | 0;
            return result;
        };
        protoOf(Anchors).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Anchors))
                return false;
            if (!this.body_1.equals(other.body_1))
                return false;
            if (!equals(this.shoulderY_1, other.shoulderY_1))
                return false;
            if (!equals(this.hipY_1, other.hipY_1))
                return false;
            return true;
        };
        function PipelineAnalysis(anchors) {
            this.anchors_1 = anchors;
        }
        protoOf(PipelineAnalysis).toString = function () {
            return 'PipelineAnalysis(anchors=' + this.anchors_1.toString() + ')';
        };
        protoOf(PipelineAnalysis).hashCode = function () {
            return this.anchors_1.hashCode();
        };
        protoOf(PipelineAnalysis).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof PipelineAnalysis))
                return false;
            if (!this.anchors_1.equals(other.anchors_1))
                return false;
            return true;
        };
        var BoneRole_UPPER_BODY_instance;
        var BoneRole_LOWER_BODY_instance;
        var BoneRole_HEAD_instance;
        var BoneRole_UPPER_ARM_instance;
        var BoneRole_FOREARM_instance;
        var BoneRole_HAND_instance;
        var BoneRole_THIGH_instance;
        var BoneRole_SHIN_instance;
        var BoneRole_FOOT_instance;
        var BoneRole_TAIL_instance;
        var BoneRole_WING_instance;
        var BoneRole_entriesInitialized;
        function BoneRole_initEntries() {
            if (BoneRole_entriesInitialized)
                return Unit_instance;
            BoneRole_entriesInitialized = true;
            BoneRole_UPPER_BODY_instance = new BoneRole('UPPER_BODY', 0, false, -30.0, 30.0);
            BoneRole_LOWER_BODY_instance = new BoneRole('LOWER_BODY', 1, false, -30.0, 30.0);
            BoneRole_HEAD_instance = new BoneRole('HEAD', 2, false, -45.0, 45.0);
            BoneRole_UPPER_ARM_instance = new BoneRole('UPPER_ARM', 3, true, -180.0, 180.0);
            BoneRole_FOREARM_instance = new BoneRole('FOREARM', 4, true, -180.0, 180.0);
            BoneRole_HAND_instance = new BoneRole('HAND', 5, true, -90.0, 90.0);
            BoneRole_THIGH_instance = new BoneRole('THIGH', 6, true, -150.0, 150.0);
            BoneRole_SHIN_instance = new BoneRole('SHIN', 7, true, -180.0, 180.0);
            BoneRole_FOOT_instance = new BoneRole('FOOT', 8, true, -90.0, 90.0);
            BoneRole_TAIL_instance = new BoneRole('TAIL', 9, true, -90.0, 90.0);
            BoneRole_WING_instance = new BoneRole('WING', 10, true, -90.0, 90.0);
        }
        function BoneRole(name, ordinal, limb, minAngle, maxAngle) {
            Enum.call(this, name, ordinal);
            this.limb_1 = limb;
            this.minAngle_1 = minAngle;
            this.maxAngle_1 = maxAngle;
        }
        function SkeletonBone(id, name, parentId, role, side, headX, headY, tailX, tailY, drawableIds, chainIndex, direction, parameterOverride, flex) {
            drawableIds = drawableIds === VOID ? emptyList() : drawableIds;
            chainIndex = chainIndex === VOID ? 0 : chainIndex;
            direction = direction === VOID ? 1.0 : direction;
            parameterOverride = parameterOverride === VOID ? null : parameterOverride;
            flex = flex === VOID ? false : flex;
            this.id_1 = id;
            this.name_1 = name;
            this.parentId_1 = parentId;
            this.role_1 = role;
            this.side_1 = side;
            this.headX_1 = headX;
            this.headY_1 = headY;
            this.tailX_1 = tailX;
            this.tailY_1 = tailY;
            this.drawableIds_1 = drawableIds;
            this.chainIndex_1 = chainIndex;
            this.direction_1 = direction;
            this.parameterOverride_1 = parameterOverride;
            this.flex_1 = flex;
        }
        protoOf(SkeletonBone).toString = function () {
            return 'SkeletonBone(id=' + this.id_1 + ', name=' + this.name_1 + ', parentId=' + this.parentId_1 + ', role=' + this.role_1.toString() + ', side=' + this.side_1.toString() + ', headX=' + this.headX_1 + ', headY=' + this.headY_1 + ', tailX=' + this.tailX_1 + ', tailY=' + this.tailY_1 + ', drawableIds=' + toString(this.drawableIds_1) + ', chainIndex=' + this.chainIndex_1 + ', direction=' + this.direction_1 + ', parameterOverride=' + this.parameterOverride_1 + ', flex=' + this.flex_1 + ')';
        };
        protoOf(SkeletonBone).hashCode = function () {
            var result = getStringHashCode(this.id_1);
            result = imul(result, 31) + getStringHashCode(this.name_1) | 0;
            result = imul(result, 31) + (this.parentId_1 == null ? 0 : getStringHashCode(this.parentId_1)) | 0;
            result = imul(result, 31) + this.role_1.hashCode() | 0;
            result = imul(result, 31) + this.side_1.hashCode() | 0;
            result = imul(result, 31) + getNumberHashCode(this.headX_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.headY_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.tailX_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.tailY_1) | 0;
            result = imul(result, 31) + hashCode(this.drawableIds_1) | 0;
            result = imul(result, 31) + this.chainIndex_1 | 0;
            result = imul(result, 31) + getNumberHashCode(this.direction_1) | 0;
            result = imul(result, 31) + (this.parameterOverride_1 == null ? 0 : getStringHashCode(this.parameterOverride_1)) | 0;
            result = imul(result, 31) + getBooleanHashCode(this.flex_1) | 0;
            return result;
        };
        protoOf(SkeletonBone).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof SkeletonBone))
                return false;
            if (!(this.id_1 === other.id_1))
                return false;
            if (!(this.name_1 === other.name_1))
                return false;
            if (!(this.parentId_1 == other.parentId_1))
                return false;
            if (!this.role_1.equals(other.role_1))
                return false;
            if (!this.side_1.equals(other.side_1))
                return false;
            if (!equals(this.headX_1, other.headX_1))
                return false;
            if (!equals(this.headY_1, other.headY_1))
                return false;
            if (!equals(this.tailX_1, other.tailX_1))
                return false;
            if (!equals(this.tailY_1, other.tailY_1))
                return false;
            if (!equals(this.drawableIds_1, other.drawableIds_1))
                return false;
            if (!(this.chainIndex_1 === other.chainIndex_1))
                return false;
            if (!equals(this.direction_1, other.direction_1))
                return false;
            if (!(this.parameterOverride_1 == other.parameterOverride_1))
                return false;
            if (!(this.flex_1 === other.flex_1))
                return false;
            return true;
        };
        function Companion() {
            this.UPPER_BODY_ID_1 = 'body_upper';
            this.LOWER_BODY_ID_1 = 'body_lower';
            this.HEAD_ID_1 = 'head';
        }
        var Companion_instance;
        function Companion_getInstance() {
            return Companion_instance;
        }
        function SkeletonSpec(bones, enabled) {
            enabled = enabled === VOID ? true : enabled;
            this.bones_1 = bones;
            this.enabled_1 = enabled;
        }
        protoOf(SkeletonSpec).toString = function () {
            return 'SkeletonSpec(bones=' + toString(this.bones_1) + ', enabled=' + this.enabled_1 + ')';
        };
        protoOf(SkeletonSpec).hashCode = function () {
            var result = hashCode(this.bones_1);
            result = imul(result, 31) + getBooleanHashCode(this.enabled_1) | 0;
            return result;
        };
        protoOf(SkeletonSpec).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof SkeletonSpec))
                return false;
            if (!equals(this.bones_1, other.bones_1))
                return false;
            if (!(this.enabled_1 === other.enabled_1))
                return false;
            return true;
        };
        function SkeletonNames() {
        }
        protoOf(SkeletonNames).bone_2og26n_k$ = function (role, side, index) {
            return role.name_1 + '_' + side.name_1 + '_' + index;
        };
        protoOf(SkeletonNames).bone$default_6c8o1i_k$ = function (role, side, index, $super) {
            index = index === VOID ? 0 : index;
            return $super === VOID ? this.bone_2og26n_k$(role, side, index) : $super.bone_2og26n_k$.call(this, role, side, index);
        };
        var SkeletonNames_instance;
        function SkeletonNames_getInstance() {
            return SkeletonNames_instance;
        }
        function Id(raw) {
            this.raw_1 = raw;
        }
        protoOf(Id).toString = function () {
            return 'Id(raw=' + this.raw_1 + ')';
        };
        protoOf(Id).hashCode = function () {
            return getStringHashCode(this.raw_1);
        };
        protoOf(Id).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Id))
                return false;
            if (!(this.raw_1 === other.raw_1))
                return false;
            return true;
        };
        function Source(id) {
            this.id_1 = id;
        }
        protoOf(Source).toString = function () {
            return 'Source(id=' + this.id_1.toString() + ')';
        };
        protoOf(Source).hashCode = function () {
            return this.id_1.hashCode();
        };
        protoOf(Source).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Source))
                return false;
            if (!this.id_1.equals(other.id_1))
                return false;
            return true;
        };
        function FaceAnalysis(layers, anchors) {
            this.layers_1 = layers;
            this.anchors_1 = anchors;
        }
        protoOf(FaceAnalysis).toString = function () {
            return 'FaceAnalysis(layers=' + toString(this.layers_1) + ', anchors=' + this.anchors_1.toString() + ')';
        };
        protoOf(FaceAnalysis).hashCode = function () {
            var result = hashCode(this.layers_1);
            result = imul(result, 31) + this.anchors_1.hashCode() | 0;
            return result;
        };
        protoOf(FaceAnalysis).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof FaceAnalysis))
                return false;
            if (!equals(this.layers_1, other.layers_1))
                return false;
            if (!this.anchors_1.equals(other.anchors_1))
                return false;
            return true;
        };
        function Side_LEFT_getInstance() {
            Side_initEntries();
            return Side_LEFT_instance;
        }
        function Side_RIGHT_getInstance() {
            Side_initEntries();
            return Side_RIGHT_instance;
        }
        function Side_NONE_getInstance() {
            Side_initEntries();
            return Side_NONE_instance;
        }
        function LayerType_PRESET_getInstance() {
            LayerType_initEntries();
            return LayerType_PRESET_instance;
        }
        function LayerType_TOGGLE_getInstance() {
            LayerType_initEntries();
            return LayerType_TOGGLE_instance;
        }
        function LayerType_SWITCH_getInstance() {
            LayerType_initEntries();
            return LayerType_SWITCH_instance;
        }
        function SemanticTag_TOPWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_TOPWEAR_instance;
        }
        function SemanticTag_BOTTOMWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_BOTTOMWEAR_instance;
        }
        function SemanticTag_NECKWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_NECKWEAR_instance;
        }
        function SemanticTag_NECK_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_NECK_instance;
        }
        function SemanticTag_HANDWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_HANDWEAR_instance;
        }
        function SemanticTag_LEGWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_LEGWEAR_instance;
        }
        function SemanticTag_FOOTWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_FOOTWEAR_instance;
        }
        function SemanticTag_TAIL_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_TAIL_instance;
        }
        function SemanticTag_WINGS_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_WINGS_instance;
        }
        function SemanticTag_EARWEAR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_EARWEAR_instance;
        }
        function SemanticTag_UNKNOWN_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_UNKNOWN_instance;
        }
        function SemanticTag_FACE_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_FACE_instance;
        }
        function SemanticTag_EYEWHITE_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_EYEWHITE_instance;
        }
        function SemanticTag_IRIDES_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_IRIDES_instance;
        }
        function SemanticTag_EYELASH_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_EYELASH_instance;
        }
        function SemanticTag_EYEBROW_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_EYEBROW_instance;
        }
        function SemanticTag_EYE_CLOSE_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_EYE_CLOSE_instance;
        }
        function SemanticTag_EARS_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_EARS_instance;
        }
        function SemanticTag_NOSE_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_NOSE_instance;
        }
        function SemanticTag_MOUTH_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_MOUTH_instance;
        }
        function SemanticTag_MOUTH_OPEN_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_MOUTH_OPEN_instance;
        }
        function SemanticTag_MOUTH_CLOSE_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_MOUTH_CLOSE_instance;
        }
        function SemanticTag_TOOTH_T_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_TOOTH_T_instance;
        }
        function SemanticTag_TOOTH_B_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_TOOTH_B_instance;
        }
        function SemanticTag_TONGUE_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_TONGUE_instance;
        }
        function SemanticTag_HAIR_getInstance() {
            SemanticTag_initEntries();
            return SemanticTag_HAIR_instance;
        }
        function LayerGroup_HEAD_getInstance() {
            LayerGroup_initEntries();
            return LayerGroup_HEAD_instance;
        }
        function LayerGroup_BODY_getInstance() {
            LayerGroup_initEntries();
            return LayerGroup_BODY_instance;
        }
        function BoneRole_UPPER_BODY_getInstance() {
            BoneRole_initEntries();
            return BoneRole_UPPER_BODY_instance;
        }
        function BoneRole_LOWER_BODY_getInstance() {
            BoneRole_initEntries();
            return BoneRole_LOWER_BODY_instance;
        }
        function BoneRole_HEAD_getInstance() {
            BoneRole_initEntries();
            return BoneRole_HEAD_instance;
        }
        function BoneRole_UPPER_ARM_getInstance() {
            BoneRole_initEntries();
            return BoneRole_UPPER_ARM_instance;
        }
        function BoneRole_FOREARM_getInstance() {
            BoneRole_initEntries();
            return BoneRole_FOREARM_instance;
        }
        function BoneRole_HAND_getInstance() {
            BoneRole_initEntries();
            return BoneRole_HAND_instance;
        }
        function BoneRole_THIGH_getInstance() {
            BoneRole_initEntries();
            return BoneRole_THIGH_instance;
        }
        function BoneRole_SHIN_getInstance() {
            BoneRole_initEntries();
            return BoneRole_SHIN_instance;
        }
        function BoneRole_FOOT_getInstance() {
            BoneRole_initEntries();
            return BoneRole_FOOT_instance;
        }
        function BoneRole_TAIL_getInstance() {
            BoneRole_initEntries();
            return BoneRole_TAIL_instance;
        }
        function BoneRole_WING_getInstance() {
            BoneRole_initEntries();
            return BoneRole_WING_instance;
        }
        function skeletonRuntime(raw) {
            var input = JSON.parse(raw);
            var a = input.anchors;
            var analysis = new PipelineAnalysis(new Anchors(new Bounds(skeletonRuntime$f(a[0]), skeletonRuntime$f(a[1]), skeletonRuntime$f(a[2]), skeletonRuntime$f(a[3])), skeletonRuntime$f(a[4]), skeletonRuntime$f(a[5])));
            var tmp = input.parts.length;
            var this_0 = until(0, (!(tmp == null) ? typeof tmp === 'number' : false) ? tmp : THROW_CCE());
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable = this_0.first_1;
            var last = this_0.last_1;
            if (inductionVariable <= last)
                do {
                    var item = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var i = item;
                    var p = input.parts[i];
                    var tmp_0 = p.id;
                    var tmp_1 = (!(tmp_0 == null) ? typeof tmp_0 === 'string' : false) ? tmp_0 : THROW_CCE();
                    var tmp_2 = p.type;
                    var tmp_3 = valueOf_0((!(tmp_2 == null) ? typeof tmp_2 === 'string' : false) ? tmp_2 : THROW_CCE());
                    var tmp0 = get_entries();
                    var tmp$ret$4;
                    $l$block: {
                        var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                            var element = _iterator__ex2g4s.next_20eer_k$();
                            var tmp_4 = p.role;
                            if (element.name_1 === ((!(tmp_4 == null) ? typeof tmp_4 === 'string' : false) ? tmp_4 : THROW_CCE())) {
                                tmp$ret$4 = element;
                                break $l$block;
                            }
                        }
                        tmp$ret$4 = null;
                    }
                    var tmp0_elvis_lhs = tmp$ret$4;
                    var tmp_5 = tmp0_elvis_lhs == null ? SemanticTag_UNKNOWN_getInstance() : tmp0_elvis_lhs;
                    var tmp_6 = p.side;
                    var tmp_7 = new ClassifiedLayer(new Semantic(tmp_3, tmp_5, valueOf((!(tmp_6 == null) ? typeof tmp_6 === 'string' : false) ? tmp_6 : THROW_CCE())));
                    var tmp_8 = 0;
                    var tmp_9 = p.positions.length;
                    var tmp_10 = (!(tmp_9 == null) ? typeof tmp_9 === 'number' : false) ? tmp_9 : THROW_CCE();
                    var tmp_11 = new Float32Array(tmp_10);
                    while (tmp_8 < tmp_10) {
                        var tmp_12 = tmp_8;
                        tmp_11[tmp_12] = skeletonRuntime$f(p.positions[tmp_12]);
                        tmp_8 = tmp_8 + 1 | 0;
                    }
                    var tmp_13 = 0;
                    var tmp_14 = p.indices.length;
                    var tmp_15 = (!(tmp_14 == null) ? typeof tmp_14 === 'number' : false) ? tmp_14 : THROW_CCE();
                    var tmp_16 = new Int32Array(tmp_15);
                    while (tmp_13 < tmp_15) {
                        var tmp_17 = tmp_13;
                        var tmp_18 = p.indices[tmp_17];
                        tmp_16[tmp_17] = (!(tmp_18 == null) ? typeof tmp_18 === 'number' : false) ? tmp_18 : THROW_CCE();
                        tmp_13 = tmp_13 + 1 | 0;
                    }
                    var tmp$ret$2 = new Part(tmp_1, tmp_7, tmp_11, tmp_16);
                    destination.add_utx5q5_k$(tmp$ret$2);
                } while (!(item === last));
            var parts = destination;
            var tmp_19 = SkeletonAutoBuilder_getInstance();
            var tmp_20 = 0;
            var tmp_21 = new Float32Array(4);
            while (tmp_20 < 4) {
                var tmp_22 = tmp_20;
                tmp_21[tmp_22] = skeletonRuntime$f(input.head[tmp_22]);
                tmp_20 = tmp_20 + 1 | 0;
            }
            var result = tmp_19.buildPortable_x7scse_k$(analysis, parts, tmp_21);
            var out = [];
            var _iterator__ex2g4s_0 = result.bones_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var b = _iterator__ex2g4s_0.next_20eer_k$();
                var v = {};
                v.id = b.id_1;
                v.parentId = b.parentId_1;
                v.role = b.role_1.name_1;
                v.side = b.side_1.name_1;
                v.head = [b.headX_1, b.headY_1];
                v.tail = [b.tailX_1, b.tailY_1];
                var this_1 = b.drawableIds_1;
                v.drawableIds = copyToArray(this_1);
                v.min = b.role_1.minAngle_1;
                v.max = b.role_1.maxAngle_1;
                v.direction = b.direction_1;
                out.push(v);
            }
            return JSON.stringify(out);
        }
        function skeletonRuntime$f(v) {
            return (!(v == null) ? typeof v === 'number' : false) ? v : THROW_CCE();
        }
        function calibrationRuntime(raw) {
            var input = JSON.parse(raw);
            var tmp = input.length;
            var this_0 = until(0, (!(tmp == null) ? typeof tmp === 'number' : false) ? tmp : THROW_CCE());
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable = this_0.first_1;
            var last = this_0.last_1;
            if (inductionVariable <= last)
                do {
                    var item = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var i = item;
                    var p = input[i];
                    var tmp_0 = 0;
                    var tmp_1 = p.positions.length;
                    var tmp_2 = (!(tmp_1 == null) ? typeof tmp_1 === 'number' : false) ? tmp_1 : THROW_CCE();
                    var tmp_3 = new Float32Array(tmp_2);
                    while (tmp_0 < tmp_2) {
                        var tmp_4 = tmp_0;
                        var tmp_5 = p.positions[tmp_4];
                        tmp_3[tmp_4] = (!(tmp_5 == null) ? typeof tmp_5 === 'number' : false) ? tmp_5 : THROW_CCE();
                        tmp_0 = tmp_0 + 1 | 0;
                    }
                    var xy = tmp_3;
                    var destination_0 = ArrayList_init_$Create$();
                    var index = 0;
                    var inductionVariable_0 = 0;
                    var last_0 = xy.length;
                    while (inductionVariable_0 < last_0) {
                        var item_0 = xy[inductionVariable_0];
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var _unary__edvuaz = index;
                        index = _unary__edvuaz + 1 | 0;
                        if ((_unary__edvuaz % 2 | 0) === 0) {
                            destination_0.add_utx5q5_k$(item_0);
                        }
                    }
                    var xs = destination_0;
                    var destination_1 = ArrayList_init_$Create$();
                    var index_0 = 0;
                    var inductionVariable_1 = 0;
                    var last_1 = xy.length;
                    while (inductionVariable_1 < last_1) {
                        var item_1 = xy[inductionVariable_1];
                        inductionVariable_1 = inductionVariable_1 + 1 | 0;
                        var _unary__edvuaz_0 = index_0;
                        index_0 = _unary__edvuaz_0 + 1 | 0;
                        if ((_unary__edvuaz_0 % 2 | 0) === 1) {
                            destination_1.add_utx5q5_k$(item_1);
                        }
                    }
                    var ys = destination_1;
                    var b = new Bounds(min(xs), min(ys), max(xs), max(ys));
                    var tmp_6 = p.type;
                    var tmp_7 = valueOf_0((!(tmp_6 == null) ? typeof tmp_6 === 'string' : false) ? tmp_6 : THROW_CCE());
                    var tmp0 = get_entries();
                    var tmp$ret$15;
                    $l$block: {
                        var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                            var element = _iterator__ex2g4s.next_20eer_k$();
                            var tmp_8 = p.role;
                            if (element.name_1 === ((!(tmp_8 == null) ? typeof tmp_8 === 'string' : false) ? tmp_8 : THROW_CCE())) {
                                tmp$ret$15 = element;
                                break $l$block;
                            }
                        }
                        tmp$ret$15 = null;
                    }
                    var tmp0_elvis_lhs = tmp$ret$15;
                    var tmp_9 = tmp0_elvis_lhs == null ? SemanticTag_UNKNOWN_getInstance() : tmp0_elvis_lhs;
                    var tmp_10 = p.side;
                    var tmp_11 = new Semantic(tmp_7, tmp_9, valueOf((!(tmp_10 == null) ? typeof tmp_10 === 'string' : false) ? tmp_10 : THROW_CCE()));
                    var tmp_12 = p.bounds != null ? new Bounds(calibrationRuntime$f(p.bounds[0]), calibrationRuntime$f(p.bounds[1]), calibrationRuntime$f(p.bounds[2]), calibrationRuntime$f(p.bounds[3])) : b;
                    var tmp_13;
                    if (p.opaquePixels != null) {
                        var tmp_14 = p.opaquePixels;
                        tmp_13 = (!(tmp_14 == null) ? typeof tmp_14 === 'number' : false) ? tmp_14 : THROW_CCE();
                    }
                    else {
                        tmp_13 = xy.length / 2 | 0;
                    }
                    var tmp$ret$2 = new ClassifiedLayer(tmp_11, tmp_12, tmp_13, p.centroid != null ? calibrationRuntime$f(p.centroid[0]) : average(xs), p.centroid != null ? calibrationRuntime$f(p.centroid[1]) : average(ys), new Source(new Id(i.toString())));
                    destination.add_utx5q5_k$(tmp$ret$2);
                } while (!(item === last));
            var layers = destination;
            var anchors = CharacterAnalyzer_getInstance().anchorsFor_cicdal_k$(layers);
            var face = Companion_instance_0.from$default_ael8x0_k$(new FaceAnalysis(layers, anchors));
            var angle = face.get_initialAngleZ_ccyhum_k$();
            var crown = face.coordinateSpace_1.toCanvas_c3umbx_k$(face.centerX_1, face.face_1.top_1);
            var pivot = face.coordinateSpace_1.toCanvas_c3umbx_k$(face.centerX_1, face.mouthLineY_1);
            var out = {};
            out.anchors = [anchors.body_1.left_1, anchors.body_1.top_1, anchors.body_1.right_1, anchors.body_1.bottom_1, anchors.shoulderY_1, anchors.hipY_1];
            out.head = [pivot.first_1, pivot.second_1, crown.first_1, crown.second_1];
            out.roll = angle;
            return JSON.stringify(out);
        }
        function calibrationRuntime$f(v) {
            return (!(v == null) ? typeof v === 'number' : false) ? v : THROW_CCE();
        }
        function medialRuntime(raw) {
            var input = JSON.parse(raw);
            var tmp = input.parts.length;
            var this_0 = until(0, (!(tmp == null) ? typeof tmp === 'number' : false) ? tmp : THROW_CCE());
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable = this_0.first_1;
            var last = this_0.last_1;
            if (inductionVariable <= last)
                do {
                    var item = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var i = item;
                    var p = input.parts[i];
                    var tmp_0 = 0;
                    var tmp_1 = p.positions.length;
                    var tmp_2 = (!(tmp_1 == null) ? typeof tmp_1 === 'number' : false) ? tmp_1 : THROW_CCE();
                    var tmp_3 = new Float32Array(tmp_2);
                    while (tmp_0 < tmp_2) {
                        var tmp_4 = tmp_0;
                        var tmp_5 = p.positions[tmp_4];
                        tmp_3[tmp_4] = (!(tmp_5 == null) ? typeof tmp_5 === 'number' : false) ? tmp_5 : THROW_CCE();
                        tmp_0 = tmp_0 + 1 | 0;
                    }
                    var tmp_6 = 0;
                    var tmp_7 = p.indices.length;
                    var tmp_8 = (!(tmp_7 == null) ? typeof tmp_7 === 'number' : false) ? tmp_7 : THROW_CCE();
                    var tmp_9 = new Int32Array(tmp_8);
                    while (tmp_6 < tmp_8) {
                        var tmp_10 = tmp_6;
                        var tmp_11 = p.indices[tmp_10];
                        tmp_9[tmp_10] = (!(tmp_11 == null) ? typeof tmp_11 === 'number' : false) ? tmp_11 : THROW_CCE();
                        tmp_6 = tmp_6 + 1 | 0;
                    }
                    var tmp$ret$2 = to(tmp_3, tmp_9);
                    destination.add_utx5q5_k$(tmp$ret$2);
                } while (!(item === last));
            var parts = destination;
            var g = new LimbGraph(parts);
            var tmp_12 = input.root[0];
            var tmp_13 = (!(tmp_12 == null) ? typeof tmp_12 === 'number' : false) ? tmp_12 : THROW_CCE();
            var tmp_14 = input.root[1];
            var tmp0_elvis_lhs = g.ends_wdjxmg_k$(tmp_13, (!(tmp_14 == null) ? typeof tmp_14 === 'number' : false) ? tmp_14 : THROW_CCE());
            var tmp_15;
            if (tmp0_elvis_lhs == null) {
                return '[]';
            }
            else {
                tmp_15 = tmp0_elvis_lhs;
            }
            var ends = tmp_15;
            var cap = g.capCentre_q2fzuu_k$(ends);
            var tmp2_elvis_lhs = cap == null ? null : cap.x_1;
            var tmp_16;
            if (tmp2_elvis_lhs == null) {
                var tmp_17 = input.root[0];
                tmp_16 = (!(tmp_17 == null) ? typeof tmp_17 === 'number' : false) ? tmp_17 : THROW_CCE();
            }
            else {
                tmp_16 = tmp2_elvis_lhs;
            }
            var x = tmp_16;
            var tmp4_elvis_lhs = cap == null ? null : cap.y_1;
            var tmp_18;
            if (tmp4_elvis_lhs == null) {
                var tmp_19 = input.root[1];
                tmp_18 = (!(tmp_19 == null) ? typeof tmp_19 === 'number' : false) ? tmp_19 : THROW_CCE();
            }
            else {
                tmp_18 = tmp4_elvis_lhs;
            }
            var y = tmp_18;
            var tmp5_elvis_lhs = LimbTrace_instance.trace$default_bfsf8x_k$(g, x, y, ends.rootSlice_1, true);
            var tmp_20;
            if (tmp5_elvis_lhs == null) {
                return '[]';
            }
            else {
                tmp_20 = tmp5_elvis_lhs;
            }
            var tree = tmp_20;
            var tmp_21 = listOf(tree.trunk_1);
            var this_1 = tree.forks_1;
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var _iterator__ex2g4s = this_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$7 = item_0.line_1;
                destination_0.add_utx5q5_k$(tmp$ret$7);
            }
            var lines = plus(tmp_21, destination_0);
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(lines, 10));
            var index = 0;
            var _iterator__ex2g4s_0 = lines.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_0.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var index_0 = checkIndexOverflow(_unary__edvuaz);
                var this_2 = numberRangeToNumber(0, 32);
                var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
                var inductionVariable_0 = this_2.first_1;
                var last_0 = this_2.last_1;
                if (inductionVariable_0 <= last_0)
                    do {
                        var item_2 = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var i_0 = item_2;
                        var tmp$ret$13 = item_1.at_tuoerx_k$(i_0 / 32.0);
                        destination_2.add_utx5q5_k$(tmp$ret$13);
                    } while (!(item_2 === last_0));
                var points = destination_2;
                var tmp_22 = '{"points":[' + joinToString(points, ',', VOID, VOID, VOID, VOID, medialRuntime$lambda) + '],"reach":[';
                var tmp_23 = numberRangeToNumber(0, 32);
                var tmp_24 = tmp_22 + joinToString(tmp_23, ',', VOID, VOID, VOID, VOID, medialRuntime$lambda_0(item_1)) + '],"width":[';
                var tmp_25 = numberRangeToNumber(0, 32);
                var tmp$ret$10 = tmp_24 + joinToString(tmp_25, ',', VOID, VOID, VOID, VOID, medialRuntime$lambda_1(item_1)) + '],"fork":' + (index_0 === 0 ? 0.0 : tree.forks_1.get_c1px32_k$(index_0 - 1 | 0).reachAt_1) + '}';
                destination_1.add_utx5q5_k$(tmp$ret$10);
            }
            return joinToString(destination_1, ',', '[', ']');
        }
        function medialRuntime$lambda(it) {
            return '[' + it.first_1 + ',' + it.second_1 + ']';
        }
        function medialRuntime$lambda_0($line) {
            return function (it) {
                return (it / 32.0 * $line.get_length_g42xv3_k$()).toString();
            };
        }
        function medialRuntime$lambda_1($line) {
            return function (it) {
                return $line.medianWidth_6rd9zw_k$().toString();
            };
        }
        var FaceFeature_EYE_instance;
        var FaceFeature_IRIS_instance;
        var FaceFeature_BROW_instance;
        var FaceFeature_NOSE_instance;
        var FaceFeature_MOUTH_instance;
        var FaceFeature_EAR_instance;
        var FaceFeature_entriesInitialized;
        function FaceFeature_initEntries() {
            if (FaceFeature_entriesInitialized)
                return Unit_instance;
            FaceFeature_entriesInitialized = true;
            FaceFeature_EYE_instance = new FaceFeature('EYE', 0);
            FaceFeature_IRIS_instance = new FaceFeature('IRIS', 1);
            FaceFeature_BROW_instance = new FaceFeature('BROW', 2);
            FaceFeature_NOSE_instance = new FaceFeature('NOSE', 3);
            FaceFeature_MOUTH_instance = new FaceFeature('MOUTH', 4);
            FaceFeature_EAR_instance = new FaceFeature('EAR', 5);
        }
        function FaceFeature(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        function FaceRegion(feature, side, bounds) {
            this.feature_1 = feature;
            this.side_1 = side;
            this.bounds_1 = bounds;
        }
        protoOf(FaceRegion).toString = function () {
            return 'FaceRegion(feature=' + this.feature_1.toString() + ', side=' + this.side_1.toString() + ', bounds=' + this.bounds_1.toString() + ')';
        };
        protoOf(FaceRegion).hashCode = function () {
            var result = this.feature_1.hashCode();
            result = imul(result, 31) + this.side_1.hashCode() | 0;
            result = imul(result, 31) + this.bounds_1.hashCode() | 0;
            return result;
        };
        protoOf(FaceRegion).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof FaceRegion))
                return false;
            if (!this.feature_1.equals(other.feature_1))
                return false;
            if (!this.side_1.equals(other.side_1))
                return false;
            if (!this.bounds_1.equals(other.bounds_1))
                return false;
            return true;
        };
        function RigTuning() {
        }
        function from$unionOrNull(layers) {
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(layers, 10));
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = item.bounds_1;
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var tmp;
            if (!destination.isEmpty_y1axqb_k$()) {
                tmp = destination;
            }
            else {
                tmp = null;
            }
            var tmp0_safe_receiver = tmp;
            var tmp_0;
            if (tmp0_safe_receiver == null) {
                tmp_0 = null;
            }
            else {
                var iterator = tmp0_safe_receiver.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw UnsupportedOperationException_init_$Create$("Empty collection can't be reduced.");
                var accumulator = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$()) {
                    var tmp0 = accumulator;
                    var p1 = iterator.next_20eer_k$();
                    accumulator = tmp0.union_6jv4mb_k$(p1);
                }
                tmp_0 = accumulator;
            }
            return tmp_0;
        }
        function from$groupedRegions(feature, layers, padding) {
            var destination = LinkedHashMap_init_$Create$();
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var key = element.semantic_1.side_1;
                var value = destination.get_wei43m_k$(key);
                var tmp;
                if (value == null) {
                    var answer = ArrayList_init_$Create$();
                    destination.put_4fpzoq_k$(key, answer);
                    tmp = answer;
                }
                else {
                    tmp = value;
                }
                var list = tmp;
                list.add_utx5q5_k$(element);
            }
            var destination_0 = ArrayList_init_$Create$_0(destination.get_size_woubt6_k$());
            var _iterator__ex2g4s_0 = destination.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var side = item.get_key_18j28a_k$();
                var grouped = item.get_value_j01efc_k$();
                var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(grouped, 10));
                var _iterator__ex2g4s_1 = grouped.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_1.next_20eer_k$();
                    var tmp$ret$13 = item_0.bounds_1;
                    destination_1.add_utx5q5_k$(tmp$ret$13);
                }
                var iterator = destination_1.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw UnsupportedOperationException_init_$Create$("Empty collection can't be reduced.");
                var accumulator = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$()) {
                    var tmp0 = accumulator;
                    var p1 = iterator.next_20eer_k$();
                    accumulator = tmp0.union_6jv4mb_k$(p1);
                }
                var tmp$ret$14 = accumulator;
                var tmp$ret$8 = new FaceRegion(feature, side, tmp$ret$14.expanded_pkw3rz_k$(padding));
                destination_0.add_utx5q5_k$(tmp$ret$8);
            }
            return destination_0;
        }
        function Companion_0() {
        }
        protoOf(Companion_0).from_mmfb0q_k$ = function (analysis, tuning) {
            var initialAngleZ = HeadOrientationEstimator_getInstance().estimate_aoievn_k$(analysis.layers_1, analysis.anchors_1.face_1);
            var coordinateSpace = new HeadCoordinateSpace(initialAngleZ, analysis.anchors_1.faceCenterX_1, analysis.anchors_1.faceCenterY_1);
            var tmp0 = analysis.layers_1;
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.opaquePixels_1 > 0) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination, 10));
            var _iterator__ex2g4s_0 = destination.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var center = coordinateSpace.toAligned_go3g47_k$(item.centroidX_1, item.centroidY_1);
                var tmp$ret$5 = item.copy$default_tsu143_k$(VOID, coordinateSpace.boundsToAligned_gbixha_k$(item.bounds_1), VOID, center.first_1, center.second_1);
                destination_0.add_utx5q5_k$(tmp$ret$5);
            }
            var nonEmpty = destination_0;
            var face = coordinateSpace.boundsToAligned_gbixha_k$(analysis.anchors_1.face_1);
            var destination_1 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_1 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                if (element_0.semantic_1.tag_1.equals(SemanticTag_IRIDES_getInstance())) {
                    destination_1.add_utx5q5_k$(element_0);
                }
            }
            var irisLayers = destination_1;
            var destination_2 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_2 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
                if (setOf([SemanticTag_EYEWHITE_getInstance(), SemanticTag_EYELASH_getInstance(), SemanticTag_EYE_CLOSE_getInstance()]).contains_aljjnj_k$(element_1.semantic_1.tag_1)) {
                    destination_2.add_utx5q5_k$(element_1);
                }
            }
            var eyeBaseLayers = destination_2;
            var tmp;
            if (!eyeBaseLayers.isEmpty_y1axqb_k$()) {
                tmp = eyeBaseLayers;
            }
            else {
                tmp = irisLayers;
            }
            var eyeSeed = tmp;
            var destination_3 = LinkedHashMap_init_$Create$();
            var _iterator__ex2g4s_3 = eyeSeed.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var element_2 = _iterator__ex2g4s_3.next_20eer_k$();
                var key = element_2.semantic_1.side_1;
                var value = destination_3.get_wei43m_k$(key);
                var tmp_0;
                if (value == null) {
                    var answer = ArrayList_init_$Create$();
                    destination_3.put_4fpzoq_k$(key, answer);
                    tmp_0 = answer;
                }
                else {
                    tmp_0 = value;
                }
                var list = tmp_0;
                list.add_utx5q5_k$(element_2);
            }
            var destination_4 = ArrayList_init_$Create$_0(destination_3.get_size_woubt6_k$());
            var _iterator__ex2g4s_4 = destination_3.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_4.next_20eer_k$();
                var side = item_0.get_key_18j28a_k$();
                var grouped = item_0.get_value_j01efc_k$();
                var destination_5 = ArrayList_init_$Create$();
                var _iterator__ex2g4s_5 = irisLayers.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                    var element_3 = _iterator__ex2g4s_5.next_20eer_k$();
                    var tmp_1;
                    if (element_3.semantic_1.side_1.equals(side)) {
                        tmp_1 = true;
                    }
                    else {
                        var tmp_2;
                        if (side.equals(Side_NONE_getInstance())) {
                            var tmp$ret$27;
                            $l$block_0: {
                                var tmp_3;
                                if (isInterface(eyeSeed, Collection)) {
                                    tmp_3 = eyeSeed.isEmpty_y1axqb_k$();
                                }
                                else {
                                    tmp_3 = false;
                                }
                                if (tmp_3) {
                                    tmp$ret$27 = true;
                                    break $l$block_0;
                                }
                                var _iterator__ex2g4s_6 = eyeSeed.iterator_jk1svi_k$();
                                while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                                    var element_4 = _iterator__ex2g4s_6.next_20eer_k$();
                                    if (!element_4.semantic_1.side_1.equals(Side_NONE_getInstance())) {
                                        tmp$ret$27 = false;
                                        break $l$block_0;
                                    }
                                }
                                tmp$ret$27 = true;
                            }
                            tmp_2 = tmp$ret$27;
                        }
                        else {
                            tmp_2 = false;
                        }
                        tmp_1 = tmp_2;
                    }
                    if (tmp_1) {
                        destination_5.add_utx5q5_k$(element_3);
                    }
                }
                var sameSideIris = destination_5;
                var this_0 = plus(grouped, sameSideIris);
                var set = HashSet_init_$Create$();
                var list_0 = ArrayList_init_$Create$();
                var _iterator__ex2g4s_7 = this_0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                    var e = _iterator__ex2g4s_7.next_20eer_k$();
                    var key_0 = e.source_1.id_1.raw_1;
                    if (set.add_utx5q5_k$(key_0)) {
                        list_0.add_utx5q5_k$(e);
                    }
                }
                var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(list_0, 10));
                var _iterator__ex2g4s_8 = list_0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                    var item_1 = _iterator__ex2g4s_8.next_20eer_k$();
                    var tmp$ret$33 = item_1.bounds_1;
                    destination_6.add_utx5q5_k$(tmp$ret$33);
                }
                var iterator = destination_6.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw UnsupportedOperationException_init_$Create$("Empty collection can't be reduced.");
                var accumulator = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$()) {
                    var tmp0_0 = accumulator;
                    var p1 = iterator.next_20eer_k$();
                    accumulator = tmp0_0.union_6jv4mb_k$(p1);
                }
                var bounds = accumulator;
                var tmp$ret$21 = new FaceRegion(FaceFeature_EYE_getInstance(), side, bounds.expanded_pkw3rz_k$(0.18));
                destination_4.add_utx5q5_k$(tmp$ret$21);
            }
            var eyeRegions = destination_4;
            var irisRegions = from$groupedRegions(FaceFeature_IRIS_getInstance(), irisLayers, 0.28);
            var tmp_4 = FaceFeature_BROW_getInstance();
            var destination_7 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_9 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                var element_5 = _iterator__ex2g4s_9.next_20eer_k$();
                if (element_5.semantic_1.tag_1.equals(SemanticTag_EYEBROW_getInstance())) {
                    destination_7.add_utx5q5_k$(element_5);
                }
            }
            var browRegions = from$groupedRegions(tmp_4, destination_7, 0.22);
            var tmp_5 = FaceFeature_NOSE_getInstance();
            var destination_8 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_10 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_10.hasNext_bitz1p_k$()) {
                var element_6 = _iterator__ex2g4s_10.next_20eer_k$();
                if (element_6.semantic_1.tag_1.equals(SemanticTag_NOSE_getInstance())) {
                    destination_8.add_utx5q5_k$(element_6);
                }
            }
            var noseRegions = from$groupedRegions(tmp_5, destination_8, 0.3);
            var tmp_6 = FaceFeature_MOUTH_getInstance();
            var destination_9 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_11 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_11.hasNext_bitz1p_k$()) {
                var element_7 = _iterator__ex2g4s_11.next_20eer_k$();
                if (CharacterAnalyzer_getInstance().MOUTH_TAGS_1.contains_aljjnj_k$(element_7.semantic_1.tag_1)) {
                    destination_9.add_utx5q5_k$(element_7);
                }
            }
            var mouthRegions = from$groupedRegions(tmp_6, destination_9, 0.22);
            var tmp_7 = FaceFeature_EAR_getInstance();
            var destination_10 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_12 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_12.hasNext_bitz1p_k$()) {
                var element_8 = _iterator__ex2g4s_12.next_20eer_k$();
                if (element_8.semantic_1.tag_1.equals(SemanticTag_EARS_getInstance()) || element_8.semantic_1.tag_1.equals(SemanticTag_EARWEAR_getInstance())) {
                    destination_10.add_utx5q5_k$(element_8);
                }
            }
            var earRegions = from$groupedRegions(tmp_7, destination_10, 0.12);
            var regions = plus(plus(plus(plus(plus(eyeRegions, irisRegions), browRegions), noseRegions), mouthRegions), earRegions);
            var destination_11 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_13 = eyeRegions.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_13.hasNext_bitz1p_k$()) {
                var element_9 = _iterator__ex2g4s_13.next_20eer_k$();
                if (!element_9.side_1.equals(Side_NONE_getInstance())) {
                    destination_11.add_utx5q5_k$(element_9);
                }
            }
            var pairedEyes = destination_11;
            var eyeBounds = from$unionOrNull(plus(eyeSeed, irisLayers));
            var tmp_8;
            if (pairedEyes.get_size_woubt6_k$() >= 2) {
                var destination_12 = ArrayList_init_$Create$_0(collectionSizeOrDefault(pairedEyes, 10));
                var _iterator__ex2g4s_14 = pairedEyes.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_14.hasNext_bitz1p_k$()) {
                    var item_2 = _iterator__ex2g4s_14.next_20eer_k$();
                    var tmp$ret$53 = item_2.bounds_1.get_centerX_c9mbwa_k$();
                    destination_12.add_utx5q5_k$(tmp$ret$53);
                }
                tmp_8 = average(destination_12);
            }
            else if (!(eyeBounds == null)) {
                tmp_8 = eyeBounds.get_centerX_c9mbwa_k$();
            }
            else {
                tmp_8 = coordinateSpace.toAligned_go3g47_k$(analysis.anchors_1.faceCenterX_1, analysis.anchors_1.faceCenterY_1).first_1;
            }
            var eyeCenterX = tmp_8;
            var tmp1_elvis_lhs = eyeBounds == null ? null : eyeBounds.get_centerY_c9mbwb_k$();
            var eyeLineY = tmp1_elvis_lhs == null ? face.top_1 + face.get_height_e7t92o_k$() * 0.38 : tmp1_elvis_lhs;
            var destination_13 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_15 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_15.hasNext_bitz1p_k$()) {
                var element_10 = _iterator__ex2g4s_15.next_20eer_k$();
                if (element_10.semantic_1.tag_1.equals(SemanticTag_NOSE_getInstance())) {
                    destination_13.add_utx5q5_k$(element_10);
                }
            }
            var noseBounds = from$unionOrNull(destination_13);
            var destination_14 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_16 = nonEmpty.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_16.hasNext_bitz1p_k$()) {
                var element_11 = _iterator__ex2g4s_16.next_20eer_k$();
                if (CharacterAnalyzer_getInstance().MOUTH_TAGS_1.contains_aljjnj_k$(element_11.semantic_1.tag_1)) {
                    destination_14.add_utx5q5_k$(element_11);
                }
            }
            var mouthBounds = from$unionOrNull(destination_14);
            var tmp3_elvis_lhs = mouthBounds == null ? null : mouthBounds.get_centerY_c9mbwb_k$();
            var mouthLineY = tmp3_elvis_lhs == null ? face.top_1 + face.get_height_e7t92o_k$() * 0.7 : tmp3_elvis_lhs;
            var tmp5_elvis_lhs = noseBounds == null ? null : noseBounds.get_centerY_c9mbwb_k$();
            var noseLineY = tmp5_elvis_lhs == null ? eyeLineY + (mouthLineY - eyeLineY) * 0.52 : tmp5_elvis_lhs;
            var centerX = coerceIn(!(noseBounds == null) ? eyeCenterX * 0.72 + noseBounds.get_centerX_c9mbwa_k$() * 0.28 : !(mouthBounds == null) ? eyeCenterX * 0.82 + mouthBounds.get_centerX_c9mbwa_k$() * 0.18 : eyeCenterX, face.left_1 + face.get_width_j0q4yl_k$() * 0.3, face.right_1 - face.get_width_j0q4yl_k$() * 0.3);
            var centerY = coerceIn(eyeLineY + (mouthLineY - eyeLineY) * 0.38, face.top_1 + face.get_height_e7t92o_k$() * 0.3, face.top_1 + face.get_height_e7t92o_k$() * 0.58);
            var tmp0_1 = centerX - face.left_1;
            var b = face.right_1 - centerX;
            var tmp$ret$60 = Math.max(tmp0_1, b);
            var radiusX = coerceAtLeast(tmp$ret$60, 1.0);
            var tmp0_2 = centerY - face.top_1;
            var b_0 = face.bottom_1 - centerY;
            var tmp$ret$61 = Math.max(tmp0_2, b_0);
            var radiusY = coerceAtLeast(tmp$ret$61, 1.0);
            var chinX = !(mouthBounds == null) ? centerX * 0.68 + mouthBounds.get_centerX_c9mbwa_k$() * 0.32 : centerX;
            return new NinePoseFaceRig(face, centerX, centerY, radiusX, radiusY, eyeLineY, noseLineY, mouthLineY, chinX, face.bottom_1, regions, coordinateSpace, tuning);
        };
        protoOf(Companion_0).from$default_ael8x0_k$ = function (analysis, tuning, $super) {
            tuning = tuning === VOID ? new RigTuning() : tuning;
            return $super === VOID ? this.from_mmfb0q_k$(analysis, tuning) : $super.from_mmfb0q_k$.call(this, analysis, tuning);
        };
        var Companion_instance_0;
        function Companion_getInstance_0() {
            return Companion_instance_0;
        }
        function NinePoseFaceRig(face, centerX, centerY, radiusX, radiusY, eyeLineY, noseLineY, mouthLineY, chinX, chinY, regions, coordinateSpace, tuning) {
            coordinateSpace = coordinateSpace === VOID ? Companion_getInstance_4().Identity_1 : coordinateSpace;
            tuning = tuning === VOID ? new RigTuning() : tuning;
            this.face_1 = face;
            this.centerX_1 = centerX;
            this.centerY_1 = centerY;
            this.radiusX_1 = radiusX;
            this.radiusY_1 = radiusY;
            this.eyeLineY_1 = eyeLineY;
            this.noseLineY_1 = noseLineY;
            this.mouthLineY_1 = mouthLineY;
            this.chinX_1 = chinX;
            this.chinY_1 = chinY;
            this.regions_1 = regions;
            this.coordinateSpace_1 = coordinateSpace;
            this.tuning_1 = tuning;
        }
        protoOf(NinePoseFaceRig).get_initialAngleZ_ccyhum_k$ = function () {
            return this.coordinateSpace_1.angleDegrees_1;
        };
        function FaceFeature_EYE_getInstance() {
            FaceFeature_initEntries();
            return FaceFeature_EYE_instance;
        }
        function FaceFeature_IRIS_getInstance() {
            FaceFeature_initEntries();
            return FaceFeature_IRIS_instance;
        }
        function FaceFeature_BROW_getInstance() {
            FaceFeature_initEntries();
            return FaceFeature_BROW_instance;
        }
        function FaceFeature_NOSE_getInstance() {
            FaceFeature_initEntries();
            return FaceFeature_NOSE_instance;
        }
        function FaceFeature_MOUTH_getInstance() {
            FaceFeature_initEntries();
            return FaceFeature_MOUTH_instance;
        }
        function FaceFeature_EAR_getInstance() {
            FaceFeature_initEntries();
            return FaceFeature_EAR_instance;
        }
        function Geodesic(dist, pred) {
            this.dist_1 = dist;
            this.pred_1 = pred;
        }
        protoOf(Geodesic).reached_qm9yre_k$ = function (v) {
            return this.dist_1[v] < 1.7976931348623157E308;
        };
        function Ends(root, far, rootSlice, length, fromFar) {
            this.root_1 = root;
            this.far_1 = far;
            this.rootSlice_1 = rootSlice;
            this.length_1 = length;
            this.fromFar_1 = fromFar;
        }
        function Cap(x, y, ux, uy) {
            this.x_1 = x;
            this.y_1 = y;
            this.ux_1 = ux;
            this.uy_1 = uy;
        }
        function Companion_1() {
            this.MAX_SAMPLES_1 = 30000.0;
        }
        protoOf(Companion_1).concat_d6iea_k$ = function (arrays) {
            var sum = 0;
            var _iterator__ex2g4s = arrays.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var tmp = sum;
                sum = tmp + element.length | 0;
            }
            var tmp$ret$0 = sum;
            var out = new Float32Array(tmp$ret$0);
            var offset = 0;
            var _iterator__ex2g4s_0 = arrays.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var a = _iterator__ex2g4s_0.next_20eer_k$();
                var destinationOffset = offset;
                var endIndex = a.length;
                var tmp_0 = a;
                arrayCopy(tmp_0, out, destinationOffset, 0, endIndex);
                offset = offset + a.length | 0;
            }
            return out;
        };
        var Companion_instance_1;
        function Companion_getInstance_1() {
            return Companion_instance_1;
        }
        function sam$kotlin_Comparator$0(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function sam$kotlin_Comparator$0_0(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_0).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_0).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_0).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_0).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_0).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function _init_$ownDistance(own, a, b) {
            var tmp0 = own[imul(a, 2)] - own[imul(b, 2)];
            var y = own[imul(a, 2) + 1 | 0] - own[imul(b, 2) + 1 | 0];
            return hypot(tmp0, y);
        }
        function _init_$link(edges, a, b) {
            if (!(a === b)) {
                edges[a].add_utx5q5_k$(b);
                edges[b].add_utx5q5_k$(a);
            }
        }
        function LimbGraph$lambda($b, $a, $own) {
            return function (a, b) {
                var tmp = _init_$ownDistance($own, $b + $a | 0, $b + a | 0);
                var tmp$ret$2 = _init_$ownDistance($own, $b + $a | 0, $b + b | 0);
                return compareValues(tmp, tmp$ret$2);
            };
        }
        function _init_$join(all, a, b) {
            all[a].add_utx5q5_k$(b);
            all[b].add_utx5q5_k$(a);
        }
        function _init_$d(this$0, a, b) {
            var tmp0 = this$0.points_1[imul(a, 2)] - this$0.points_1[imul(b, 2)];
            var y = this$0.points_1[imul(a, 2) + 1 | 0] - this$0.points_1[imul(b, 2) + 1 | 0];
            return hypot(tmp0, y);
        }
        function LimbGraph$lambda_0($p, this$0) {
            return function (a, b) {
                var tmp = _init_$d(this$0, $p, a);
                var tmp$ret$2 = _init_$d(this$0, $p, b);
                return compareValues(tmp, tmp$ret$2);
            };
        }
        function LimbGraph$geodesic$lambda(a, b) {
            var tmp = a.first_1;
            var tmp$ret$2 = b.first_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function LimbGraph(parts) {
            var tmp = Companion_instance_1;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(parts, 10));
            var _iterator__ex2g4s = parts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = item.first_1;
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var own = tmp.concat_d6iea_k$(destination);
            this.base_1 = own.length / 2 | 0;
            var tmp$ret$3;
            $l$block: {
                var estimatedSize = collectionSizeOrDefault(parts, 9);
                if (estimatedSize === 0) {
                    tmp$ret$3 = listOf(0);
                    break $l$block;
                }
                var this_0 = ArrayList_init_$Create$_0(estimatedSize + 1 | 0);
                this_0.add_utx5q5_k$(0);
                var result = this_0;
                var accumulator = 0;
                var _iterator__ex2g4s_0 = parts.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s_0.next_20eer_k$();
                    accumulator = accumulator + (element.first_1.length / 2 | 0) | 0;
                    result.add_utx5q5_k$(accumulator);
                }
                tmp$ret$3 = result;
            }
            var offsets = tmp$ret$3;
            var tmp_0 = 0;
            var tmp_1 = this.base_1;
            var tmp_2 = Array(tmp_1);
            while (tmp_0 < tmp_1) {
                tmp_2[tmp_0] = HashSet_init_$Create$();
                tmp_0 = tmp_0 + 1 | 0;
            }
            var edges = tmp_2;
            var triangleEdges = HashSet_init_$Create$();
            var triangles = ArrayList_init_$Create$();
            var index = 0;
            var _iterator__ex2g4s_1 = parts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_1.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var p = checkIndexOverflow(_unary__edvuaz);
                var vertices = item_0.component1_7eebsc_k$();
                var indices = item_0.component2_7eebsb_k$();
                var b = offsets.get_c1px32_k$(p);
                var n = vertices.length / 2 | 0;
                var tmp_3;
                if (indices.length >= 3) {
                    var tmp$ret$11;
                    $l$block_0: {
                        var inductionVariable = 0;
                        var last = indices.length;
                        while (inductionVariable < last) {
                            var element_0 = indices[inductionVariable];
                            inductionVariable = inductionVariable + 1 | 0;
                            if (!(0 <= element_0 ? element_0 < n : false)) {
                                tmp$ret$11 = false;
                                break $l$block_0;
                            }
                        }
                        tmp$ret$11 = true;
                    }
                    tmp_3 = tmp$ret$11;
                }
                else {
                    tmp_3 = false;
                }
                if (tmp_3) {
                    var nestedLast = indices.length - 1 | 0;
                    var inductionVariable_0 = 0;
                    var last_0 = getProgressionLastElement(0, nestedLast, 3);
                    if (inductionVariable_0 <= last_0)
                        do {
                            var i = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 3 | 0;
                            var element_1 = new Int32Array([b + indices[i] | 0, b + indices[i + 1 | 0] | 0, b + indices[i + 2 | 0] | 0]);
                            triangles.add_utx5q5_k$(element_1);
                            var inductionVariable_1 = 0;
                            if (inductionVariable_1 <= 2)
                                do {
                                    var k = inductionVariable_1;
                                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                    var u = b + indices[i + k | 0] | 0;
                                    var v = b + indices[i + ((k + 1 | 0) % 3 | 0) | 0] | 0;
                                    _init_$link(edges, u, v);
                                    if (!(u === v)) {
                                        var tmp$ret$15 = Math.min(u, v);
                                        var tmp0 = fromInt(tmp$ret$15);
                                        var other = this.base_1;
                                        var tmp0_0 = multiply(tmp0, fromInt(other));
                                        var other_0 = Math.max(u, v);
                                        var element_2 = add(tmp0_0, fromInt(other_0));
                                        triangleEdges.add_utx5q5_k$(element_2);
                                    }
                                } while (inductionVariable_1 <= 2);
                        } while (!(i === last_0));
                }
                else {
                    var inductionVariable_2 = 0;
                    if (inductionVariable_2 < n)
                        do {
                            var a = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var tmp0_1 = until(0, n);
                            var destination_0 = ArrayList_init_$Create$();
                            var inductionVariable_3 = tmp0_1.first_1;
                            var last_1 = tmp0_1.last_1;
                            if (inductionVariable_3 <= last_1)
                                do {
                                    var element_3 = inductionVariable_3;
                                    inductionVariable_3 = inductionVariable_3 + 1 | 0;
                                    if (!(element_3 === a)) {
                                        destination_0.add_utx5q5_k$(element_3);
                                    }
                                } while (!(element_3 === last_1));
                            var tmp_4 = LimbGraph$lambda(b, a, own);
                            var tmp$ret$24 = new sam$kotlin_Comparator$0(tmp_4);
                            var tmp$ret$23 = sortedWith(destination_0, tmp$ret$24);
                            var _iterator__ex2g4s_2 = take(tmp$ret$23, 6).iterator_jk1svi_k$();
                            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                                var element_4 = _iterator__ex2g4s_2.next_20eer_k$();
                                _init_$link(edges, b + a | 0, b + element_4 | 0);
                            }
                        } while (inductionVariable_2 < n);
                }
            }
            var inductionVariable_4 = 0;
            var last_2 = parts.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_4 <= last_2)
                do {
                    var p_0 = inductionVariable_4;
                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                    var inductionVariable_5 = p_0 + 1 | 0;
                    var last_3 = parts.get_size_woubt6_k$();
                    if (inductionVariable_5 < last_3)
                        do {
                            var q = inductionVariable_5;
                            inductionVariable_5 = inductionVariable_5 + 1 | 0;
                            var best = to(-1, -1);
                            var bestDistance = 1.7976931348623157E308;
                            var inductionVariable_6 = offsets.get_c1px32_k$(p_0);
                            var last_4 = offsets.get_c1px32_k$(p_0 + 1 | 0);
                            if (inductionVariable_6 < last_4)
                                do {
                                    var a_0 = inductionVariable_6;
                                    inductionVariable_6 = inductionVariable_6 + 1 | 0;
                                    var inductionVariable_7 = offsets.get_c1px32_k$(q);
                                    var last_5 = offsets.get_c1px32_k$(q + 1 | 0);
                                    if (inductionVariable_7 < last_5)
                                        do {
                                            var b_0 = inductionVariable_7;
                                            inductionVariable_7 = inductionVariable_7 + 1 | 0;
                                            var d = _init_$ownDistance(own, a_0, b_0);
                                            if (d < bestDistance) {
                                                bestDistance = d;
                                                best = to(a_0, b_0);
                                            }
                                        } while (inductionVariable_7 < last_5);
                                } while (inductionVariable_6 < last_4);
                            if (best.first_1 >= 0) {
                                _init_$link(edges, best.first_1, best.second_1);
                            }
                        } while (inductionVariable_5 < last_3);
                } while (inductionVariable_4 <= last_2);
            var tmp_5 = this;
            var tmp_6 = 0;
            var tmp_7 = this.base_1;
            var tmp_8 = Array(tmp_7);
            while (tmp_6 < tmp_7) {
                var tmp_9 = tmp_6;
                tmp_8[tmp_9] = toIntArray(edges[tmp_9]);
                tmp_6 = tmp_6 + 1 | 0;
            }
            tmp_5.baseAdjacency_1 = tmp_8;
            var minX = 3.4028235E38;
            var maxX = -3.4028235E38;
            var minY = 3.4028235E38;
            var maxY = -3.4028235E38;
            var inductionVariable_8 = 0;
            var last_6 = this.base_1;
            if (inductionVariable_8 < last_6)
                do {
                    var i_0 = inductionVariable_8;
                    inductionVariable_8 = inductionVariable_8 + 1 | 0;
                    var tmp0_2 = minX;
                    var b_1 = own[imul(i_0, 2)];
                    minX = Math.min(tmp0_2, b_1);
                    var tmp0_3 = maxX;
                    var b_2 = own[imul(i_0, 2)];
                    maxX = Math.max(tmp0_3, b_2);
                    var tmp0_4 = minY;
                    var b_3 = own[imul(i_0, 2) + 1 | 0];
                    minY = Math.min(tmp0_4, b_3);
                    var tmp0_5 = maxY;
                    var b_4 = own[imul(i_0, 2) + 1 | 0];
                    maxY = Math.max(tmp0_5, b_4);
                } while (inductionVariable_8 < last_6);
            var edgeLength = 0.0;
            var _iterator__ex2g4s_3 = triangleEdges.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var key = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp_10 = edgeLength;
                var other_1 = this.base_1;
                var tmp$ret$33 = divide(key, fromInt(other_1));
                var tmp_11 = convertToInt(tmp$ret$33);
                var other_2 = this.base_1;
                var tmp$ret$34 = modulo(key, fromInt(other_2));
                edgeLength = tmp_10 + _init_$ownDistance(own, tmp_11, convertToInt(tmp$ret$34));
            }
            var tmp0_6 = maxX - minX;
            var y = maxY - minY;
            var tmp$ret$35 = hypot(tmp0_6, y);
            var tmp0_7 = coerceIn(tmp$ret$35 * 0.012, 2.0, 12.0);
            var b_5 = edgeLength / 30000.0;
            var step = Math.max(tmp0_7, b_5);
            var extra = ArrayList_init_$Create$();
            var chain = ArrayList_init_$Create$();
            var onEdge = HashMap_init_$Create$();
            var _iterator__ex2g4s_4 = sorted(triangleEdges).iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var key_0 = _iterator__ex2g4s_4.next_20eer_k$();
                var other_3 = this.base_1;
                var tmp$ret$37 = divide(key_0, fromInt(other_3));
                var u_0 = convertToInt(tmp$ret$37);
                var other_4 = this.base_1;
                var tmp$ret$38 = modulo(key_0, fromInt(other_4));
                var v_0 = convertToInt(tmp$ret$38);
                var length = _init_$ownDistance(own, u_0, v_0);
                var k_0 = numberToInt(CompatMath_instance.ceil_yh8tr5_k$(length / step)) - 1 | 0;
                if (k_0 < 1)
                    continue $l$loop;
                var tmp_12 = 0;
                var tmp_13 = new Int32Array(k_0);
                while (tmp_12 < k_0) {
                    var tmp_14 = tmp_12;
                    tmp_13[tmp_14] = (this.base_1 + (extra.get_size_woubt6_k$() / 2 | 0) | 0) + tmp_14 | 0;
                    tmp_12 = tmp_12 + 1 | 0;
                }
                var ids = tmp_13;
                var inductionVariable_9 = 1;
                if (inductionVariable_9 <= k_0)
                    do {
                        var j = inductionVariable_9;
                        inductionVariable_9 = inductionVariable_9 + 1 | 0;
                        var t = j / (k_0 + 1 | 0);
                        var element_5 = own[imul(u_0, 2)] + (own[imul(v_0, 2)] - own[imul(u_0, 2)]) * t;
                        extra.add_utx5q5_k$(element_5);
                        var element_6 = own[imul(u_0, 2) + 1 | 0] + (own[imul(v_0, 2) + 1 | 0] - own[imul(u_0, 2) + 1 | 0]) * t;
                        extra.add_utx5q5_k$(element_6);
                    } while (!(j === k_0));
                var element_7 = primitiveArrayConcat([new Int32Array([u_0, v_0]), ids]);
                chain.add_utx5q5_k$(element_7);
                onEdge.put_4fpzoq_k$(key_0, ids);
            }
            var tmp_15 = this;
            var this_1 = new Float32Array(own.length + extra.get_size_woubt6_k$() | 0);
            var endIndex = own.length;
            var tmp_16 = own;
            arrayCopy(tmp_16, this_1, 0, 0, endIndex);
            var tmp0_8 = toFloatArray(extra);
            var destinationOffset = own.length;
            var endIndex_0 = tmp0_8.length;
            var tmp_17 = tmp0_8;
            arrayCopy(tmp_17, this_1, destinationOffset, 0, endIndex_0);
            tmp_15.points_1 = this_1;
            this.count_1 = this.points_1.length / 2 | 0;
            var tmp_18 = 0;
            var tmp_19 = this.count_1;
            var tmp_20 = Array(tmp_19);
            while (tmp_18 < tmp_19) {
                var tmp_21 = tmp_18;
                tmp_20[tmp_21] = tmp_21 < this.base_1 ? HashSet_init_$Create$_0(toList(edges[tmp_21])) : HashSet_init_$Create$();
                tmp_18 = tmp_18 + 1 | 0;
            }
            var all = tmp_20;
            var _iterator__ex2g4s_5 = chain.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var c = _iterator__ex2g4s_5.next_20eer_k$();
                var tmp0_9 = all[c[0]];
                var element_8 = c[1];
                tmp0_9.remove_cedx0m_k$(element_8);
                var tmp0_10 = all[c[1]];
                var element_9 = c[0];
                tmp0_10.remove_cedx0m_k$(element_9);
                var previous = c[0];
                var inductionVariable_10 = 2;
                var last_7 = c.length;
                if (inductionVariable_10 < last_7)
                    do {
                        var j_0 = inductionVariable_10;
                        inductionVariable_10 = inductionVariable_10 + 1 | 0;
                        _init_$join(all, previous, c[j_0]);
                        previous = c[j_0];
                    } while (inductionVariable_10 < last_7);
                _init_$join(all, previous, c[1]);
            }
            var _iterator__ex2g4s_6 = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                var t_0 = _iterator__ex2g4s_6.next_20eer_k$();
                var this_2 = numberRangeToNumber(0, 2);
                var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
                var inductionVariable_11 = this_2.first_1;
                var last_8 = this_2.last_1;
                if (inductionVariable_11 <= last_8)
                    do {
                        var item_1 = inductionVariable_11;
                        inductionVariable_11 = inductionVariable_11 + 1 | 0;
                        var k_1 = item_1;
                        var u_1 = t_0[k_1];
                        var v_1 = t_0[(k_1 + 1 | 0) % 3 | 0];
                        var tmp0_11 = new Int32Array([u_1, v_1]);
                        var tmp$ret$65 = Math.min(u_1, v_1);
                        var tmp0_12 = fromInt(tmp$ret$65);
                        var other_5 = this.base_1;
                        var tmp0_13 = multiply(tmp0_12, fromInt(other_5));
                        var other_6 = Math.max(u_1, v_1);
                        var tmp$ret$68 = add(tmp0_13, fromInt(other_6));
                        var tmp0_elvis_lhs = onEdge.get_wei43m_k$(tmp$ret$68);
                        var elements = tmp0_elvis_lhs == null ? new Int32Array(0) : tmp0_elvis_lhs;
                        var tmp$ret$63 = primitiveArrayConcat([tmp0_11, elements]);
                        destination_1.add_utx5q5_k$(tmp$ret$63);
                    } while (!(item_1 === last_8));
                var sides = destination_1;
                var inductionVariable_12 = 0;
                if (inductionVariable_12 <= 2)
                    do {
                        var e = inductionVariable_12;
                        inductionVariable_12 = inductionVariable_12 + 1 | 0;
                        var inductionVariable_13 = 0;
                        if (inductionVariable_13 <= 2)
                            do {
                                var f = inductionVariable_13;
                                inductionVariable_13 = inductionVariable_13 + 1 | 0;
                                if (!(e === f)) {
                                    var indexedObject = sides.get_c1px32_k$(e);
                                    var inductionVariable_14 = 0;
                                    var last_9 = indexedObject.length;
                                    while (inductionVariable_14 < last_9) {
                                        var p_1 = indexedObject[inductionVariable_14];
                                        inductionVariable_14 = inductionVariable_14 + 1 | 0;
                                        var tmp0_14 = sides.get_c1px32_k$(f);
                                        var destination_2 = ArrayList_init_$Create$();
                                        var inductionVariable_15 = 0;
                                        var last_10 = tmp0_14.length;
                                        while (inductionVariable_15 < last_10) {
                                            var element_10 = tmp0_14[inductionVariable_15];
                                            inductionVariable_15 = inductionVariable_15 + 1 | 0;
                                            if (!(element_10 === p_1)) {
                                                destination_2.add_utx5q5_k$(element_10);
                                            }
                                        }
                                        var tmp_22 = LimbGraph$lambda_0(p_1, this);
                                        var tmp$ret$74 = new sam$kotlin_Comparator$0(tmp_22);
                                        var tmp$ret$73 = sortedWith(destination_2, tmp$ret$74);
                                        var _iterator__ex2g4s_7 = take(tmp$ret$73, 3).iterator_jk1svi_k$();
                                        while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                                            var element_11 = _iterator__ex2g4s_7.next_20eer_k$();
                                            _init_$join(all, p_1, element_11);
                                        }
                                    }
                                }
                            } while (inductionVariable_13 <= 2);
                    } while (inductionVariable_12 <= 2);
            }
            var tmp_23 = this;
            var tmp_24 = 0;
            var tmp_25 = this.count_1;
            var tmp_26 = Array(tmp_25);
            while (tmp_24 < tmp_25) {
                var tmp_27 = tmp_24;
                tmp_26[tmp_27] = toIntArray(all[tmp_27]);
                tmp_24 = tmp_24 + 1 | 0;
            }
            tmp_23.adjacency_1 = tmp_26;
        }
        protoOf(LimbGraph).x_mxdsrk_k$ = function (i) {
            return this.points_1[imul(i, 2)];
        };
        protoOf(LimbGraph).y_n9hp6n_k$ = function (i) {
            return this.points_1[imul(i, 2) + 1 | 0];
        };
        protoOf(LimbGraph).neighbours_w27rku_k$ = function (i) {
            return this.adjacency_1[i];
        };
        protoOf(LimbGraph).baseNeighbours_6oj5ch_k$ = function (i) {
            return this.baseAdjacency_1[i];
        };
        protoOf(LimbGraph).nearest_7b9zha_k$ = function (x, y) {
            var tmp = 0;
            var tmp_0 = this.count_1;
            var tmp_1 = new Float64Array(tmp_0);
            while (tmp < tmp_0) {
                var tmp_2 = tmp;
                var tmp0 = this.points_1[imul(tmp_2, 2)] - x;
                var y_0 = this.points_1[imul(tmp_2, 2) + 1 | 0] - y;
                tmp_1[tmp_2] = hypot(tmp0, y_0);
                tmp = tmp + 1 | 0;
            }
            var straight = tmp_1;
            var nearest = min_0(straight);
            var limit = nearest + (max_0(straight) - nearest) * 0.03 + 1.0E-6;
            var tmp0_0 = until(0, this.count_1);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0_0.first_1;
            var last = tmp0_0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (straight[element] <= limit) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            return destination;
        };
        protoOf(LimbGraph).distance_39ing5_k$ = function (a, b) {
            var tmp0 = this.points_1[imul(a, 2)] - this.points_1[imul(b, 2)];
            var y = this.points_1[imul(a, 2) + 1 | 0] - this.points_1[imul(b, 2) + 1 | 0];
            return hypot(tmp0, y);
        };
        protoOf(LimbGraph).geodesic_cexaun_k$ = function (seeds) {
            var tmp = 0;
            var tmp_0 = this.count_1;
            var tmp_1 = new Float64Array(tmp_0);
            while (tmp < tmp_0) {
                tmp_1[tmp] = 1.7976931348623157E308;
                tmp = tmp + 1 | 0;
            }
            var dist = tmp_1;
            var tmp_2 = 0;
            var tmp_3 = this.count_1;
            var tmp_4 = new Int32Array(tmp_3);
            while (tmp_2 < tmp_3) {
                tmp_4[tmp_2] = -1;
                tmp_2 = tmp_2 + 1 | 0;
            }
            var pred = tmp_4;
            var tmp_5 = LimbGraph$geodesic$lambda;
            var tmp$ret$2 = new sam$kotlin_Comparator$0_0(tmp_5);
            var queue = new PriorityQueue(tmp$ret$2);
            var _iterator__ex2g4s = seeds.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var _destruct__k2r9zo = _iterator__ex2g4s.next_20eer_k$();
                var v = _destruct__k2r9zo.component1_7eebsc_k$();
                var d = _destruct__k2r9zo.component2_7eebsb_k$();
                if (d < dist[v]) {
                    dist[v] = d;
                    queue.plusAssign_xac6iy_k$(to(d, v));
                }
            }
            $l$loop: while (queue.isNotEmpty_cjxbwk_k$()) {
                var _destruct__k2r9zo_0 = queue.poll_21vi7_k$();
                var cost = _destruct__k2r9zo_0.component1_7eebsc_k$();
                var at = _destruct__k2r9zo_0.component2_7eebsb_k$();
                if (cost > dist[at])
                    continue $l$loop;
                var indexedObject = this.adjacency_1[at];
                var inductionVariable = 0;
                var last = indexedObject.length;
                while (inductionVariable < last) {
                    var next = indexedObject[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    var through = cost + this.distance_39ing5_k$(at, next);
                    if (through < dist[next]) {
                        dist[next] = through;
                        pred[next] = at;
                        queue.plusAssign_xac6iy_k$(to(through, next));
                    }
                }
            }
            return new Geodesic(dist, pred);
        };
        protoOf(LimbGraph).ends_wdjxmg_k$ = function (hintX, hintY) {
            if (this.count_1 < 3)
                return null;
            var tmp0 = until(0, this.count_1);
            var tmp$ret$0;
            $l$block: {
                var iterator = tmp0.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$();
                var minElem = iterator.next_20eer_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$0 = minElem;
                    break $l$block;
                }
                var it = minElem;
                var tmp0_0 = this.x_mxdsrk_k$(it) - hintX;
                var y = this.y_n9hp6n_k$(it) - hintY;
                var minValue = hypot(tmp0_0, y);
                do {
                    var e = iterator.next_20eer_k$();
                    var tmp0_1 = this.x_mxdsrk_k$(e) - hintX;
                    var y_0 = this.y_n9hp6n_k$(e) - hintY;
                    var v = hypot(tmp0_1, y_0);
                    if (compareTo(minValue, v) > 0) {
                        minElem = e;
                        minValue = v;
                    }
                } while (iterator.hasNext_bitz1p_k$());
                tmp$ret$0 = minElem;
            }
            var nearest = tmp$ret$0;
            var first = this.geodesic_cexaun_k$(listOf(to(nearest, 0.0)));
            var tmp0_2 = until(0, this.count_1);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0_2.first_1;
            var last = tmp0_2.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var p0 = element;
                    if (first.reached_qm9yre_k$(p0)) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var tmp$ret$8;
            $l$block_1: {
                var iterator_0 = destination.iterator_jk1svi_k$();
                if (!iterator_0.hasNext_bitz1p_k$()) {
                    tmp$ret$8 = null;
                    break $l$block_1;
                }
                var maxElem = iterator_0.next_20eer_k$();
                if (!iterator_0.hasNext_bitz1p_k$()) {
                    tmp$ret$8 = maxElem;
                    break $l$block_1;
                }
                var it_0 = maxElem;
                var maxValue = first.dist_1[it_0];
                do {
                    var e_0 = iterator_0.next_20eer_k$();
                    var v_0 = first.dist_1[e_0];
                    if (compareTo(maxValue, v_0) < 0) {
                        maxElem = e_0;
                        maxValue = v_0;
                    }
                } while (iterator_0.hasNext_bitz1p_k$());
                tmp$ret$8 = maxElem;
            }
            var tmp0_elvis_lhs = tmp$ret$8;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var a = tmp;
            var second = this.geodesic_cexaun_k$(listOf(to(a, 0.0)));
            var tmp0_3 = until(0, this.count_1);
            var destination_0 = ArrayList_init_$Create$();
            var inductionVariable_0 = tmp0_3.first_1;
            var last_0 = tmp0_3.last_1;
            if (inductionVariable_0 <= last_0)
                do {
                    var element_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var p0_0 = element_0;
                    if (second.reached_qm9yre_k$(p0_0)) {
                        destination_0.add_utx5q5_k$(element_0);
                    }
                } while (!(element_0 === last_0));
            var tmp$ret$14;
            $l$block_3: {
                var iterator_1 = destination_0.iterator_jk1svi_k$();
                if (!iterator_1.hasNext_bitz1p_k$()) {
                    tmp$ret$14 = null;
                    break $l$block_3;
                }
                var maxElem_0 = iterator_1.next_20eer_k$();
                if (!iterator_1.hasNext_bitz1p_k$()) {
                    tmp$ret$14 = maxElem_0;
                    break $l$block_3;
                }
                var it_1 = maxElem_0;
                var maxValue_0 = second.dist_1[it_1];
                do {
                    var e_1 = iterator_1.next_20eer_k$();
                    var v_1 = second.dist_1[e_1];
                    if (compareTo(maxValue_0, v_1) < 0) {
                        maxElem_0 = e_1;
                        maxValue_0 = v_1;
                    }
                } while (iterator_1.hasNext_bitz1p_k$());
                tmp$ret$14 = maxElem_0;
            }
            var tmp1_elvis_lhs = tmp$ret$14;
            var tmp_0;
            if (tmp1_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_0 = tmp1_elvis_lhs;
            }
            var b = tmp_0;
            if (second.dist_1[b] <= 0.001)
                return null;
            var tmp0_4 = this.x_mxdsrk_k$(a) - hintX;
            var y_1 = this.y_n9hp6n_k$(a) - hintY;
            var tmp_1 = hypot(tmp0_4, y_1);
            var tmp0_5 = this.x_mxdsrk_k$(b) - hintX;
            var y_2 = this.y_n9hp6n_k$(b) - hintY;
            var aNearer = tmp_1 < hypot(tmp0_5, y_2);
            var rootEnd = aNearer ? a : b;
            var farEnd = aNearer ? b : a;
            var fromFar = this.geodesic_cexaun_k$(listOf(to(farEnd, 0.0)));
            var length = fromFar.dist_1[rootEnd];
            var tmp0_6 = until(0, this.count_1);
            var destination_1 = ArrayList_init_$Create$();
            var inductionVariable_1 = tmp0_6.first_1;
            var last_1 = tmp0_6.last_1;
            if (inductionVariable_1 <= last_1)
                do {
                    var element_1 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var it_2 = element_1;
                    if (fromFar.reached_qm9yre_k$(it_2) && fromFar.dist_1[it_2] >= length * 0.94) {
                        destination_1.add_utx5q5_k$(element_1);
                    }
                } while (!(element_1 === last_1));
            var slice = destination_1;
            return new Ends(rootEnd, farEnd, slice, length, fromFar);
        };
        protoOf(LimbGraph).axisSlice_mvljyn_k$ = function (hintX, hintY) {
            var mx = { _v: 0.0 };
            var my = { _v: 0.0 };
            var inductionVariable = 0;
            var last = this.count_1;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    mx._v = mx._v + this.x_mxdsrk_k$(i);
                    my._v = my._v + this.y_n9hp6n_k$(i);
                } while (inductionVariable < last);
            mx._v = mx._v / this.count_1;
            my._v = my._v / this.count_1;
            var sxx = 0.0;
            var sxy = 0.0;
            var syy = 0.0;
            var inductionVariable_0 = 0;
            var last_0 = this.count_1;
            if (inductionVariable_0 < last_0)
                do {
                    var i_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var dx = this.x_mxdsrk_k$(i_0) - mx._v;
                    var dy = this.y_n9hp6n_k$(i_0) - my._v;
                    sxx = sxx + dx * dx;
                    sxy = sxy + dx * dy;
                    syy = syy + dy * dy;
                } while (inductionVariable_0 < last_0);
            var angle = 0.5 * CompatMath_instance.atan2_wd7tua_k$(2 * sxy, sxx - syy);
            var ux = CompatMath_instance.cos_dqrsrj_k$(angle);
            var uy = CompatMath_instance.sin_yoq2em_k$(angle);
            var tmp = 0;
            var tmp_0 = this.count_1;
            var tmp_1 = new Float64Array(tmp_0);
            while (tmp < tmp_0) {
                var tmp_2 = tmp;
                tmp_1[tmp_2] = (this.x_mxdsrk_k$(tmp_2) - mx._v) * ux + (this.y_n9hp6n_k$(tmp_2) - my._v) * uy;
                tmp = tmp + 1 | 0;
            }
            var along = tmp_1;
            var low = min_0(along);
            var high = max_0(along);
            var hint = (hintX - mx._v) * ux + (hintY - my._v) * uy;
            var tmp_3;
            var x = hint - low;
            var tmp_4 = Math.abs(x);
            var x_0 = hint - high;
            if (tmp_4 <= Math.abs(x_0)) {
                tmp_3 = low;
            }
            else {
                tmp_3 = high;
            }
            var end = tmp_3;
            var depth = (high - low) * 0.08;
            var tmp0 = until(0, this.count_1);
            var destination = ArrayList_init_$Create$();
            var inductionVariable_1 = tmp0.first_1;
            var last_1 = tmp0.last_1;
            if (inductionVariable_1 <= last_1)
                do {
                    var element = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var x_1 = along[element] - end;
                    if (Math.abs(x_1) <= depth) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last_1));
            return destination;
        };
        protoOf(LimbGraph).capCentre_q2fzuu_k$ = function (ends) {
            if (ends.rootSlice_1.get_size_woubt6_k$() < 2)
                return null;
            var cx = 0.0;
            var cy = 0.0;
            var _iterator__ex2g4s = ends.rootSlice_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var i = _iterator__ex2g4s.next_20eer_k$();
                cx = cx + this.x_mxdsrk_k$(i);
                cy = cy + this.y_n9hp6n_k$(i);
            }
            cx = cx / ends.rootSlice_1.get_size_woubt6_k$();
            cy = cy / ends.rootSlice_1.get_size_woubt6_k$();
            var fromFar = ends.fromFar_1;
            var tmp0 = until(0, this.count_1);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var it = element;
                    var tmp;
                    if (fromFar.reached_qm9yre_k$(it)) {
                        var containsLower = ends.length_1 * 0.78;
                        var containsUpper = ends.length_1 * 0.9;
                        var containsArg = fromFar.dist_1[it];
                        tmp = containsLower <= containsArg ? containsArg <= containsUpper : false;
                    }
                    else {
                        tmp = false;
                    }
                    if (tmp) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var inner = destination;
            if (inner.isEmpty_y1axqb_k$())
                return new Cap(cx, cy, 0.0, 0.0);
            var ix = 0.0;
            var iy = 0.0;
            var _iterator__ex2g4s_0 = inner.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var i_0 = _iterator__ex2g4s_0.next_20eer_k$();
                ix = ix + this.x_mxdsrk_k$(i_0);
                iy = iy + this.y_n9hp6n_k$(i_0);
            }
            ix = ix / inner.get_size_woubt6_k$();
            iy = iy / inner.get_size_woubt6_k$();
            var ux = ix - cx;
            var uy = iy - cy;
            var tmp$ret$3 = hypot(ux, uy);
            var unit = coerceAtLeast(tmp$ret$3, 0.001);
            var nx = -uy / unit;
            var ny = ux / unit;
            var low = 3.4028235E38;
            var high = -3.4028235E38;
            var outermost = 3.4028235E38;
            var _iterator__ex2g4s_1 = ends.rootSlice_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var i_1 = _iterator__ex2g4s_1.next_20eer_k$();
                var dx = this.x_mxdsrk_k$(i_1) - cx;
                var dy = this.y_n9hp6n_k$(i_1) - cy;
                var t = dx * nx + dy * ny;
                var a = low;
                low = Math.min(a, t);
                var a_0 = high;
                high = Math.max(a_0, t);
                var tmp0_0 = outermost;
                var b = (dx * ux + dy * uy) / unit;
                outermost = Math.min(tmp0_0, b);
            }
            var width = high - low;
            var middle = (low + high) / 2;
            var along = coerceAtMost(outermost + width * 0.5, ends.length_1 * 0.25);
            return new Cap(cx + nx * middle + ux / unit * along, cy + ny * middle + uy / unit * along, ux / unit, uy / unit);
        };
        function LimbFork(reachAt, line) {
            this.reachAt_1 = reachAt;
            this.line_1 = line;
        }
        function LimbTree(trunk, forks, trunkVertices) {
            this.trunk_1 = trunk;
            this.forks_1 = forks;
            this.trunkVertices_1 = trunkVertices;
        }
        function widthAround($this, graph, dist, reached, at, band) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = reached.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var containsLower = at - band;
                var containsUpper = at + band;
                var containsArg = dist[element];
                if (containsLower <= containsArg ? containsArg <= containsUpper : false) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var ring = destination;
            var widest = 0.0;
            var inductionVariable = 0;
            var last = ring.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var a = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = a + 1 | 0;
                    var last_0 = ring.get_size_woubt6_k$();
                    if (inductionVariable_0 < last_0)
                        do {
                            var b = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var tmp0 = widest;
                            var b_0 = graph.distance_39ing5_k$(ring.get_c1px32_k$(a), ring.get_c1px32_k$(b));
                            widest = Math.max(tmp0, b_0);
                        } while (inductionVariable_0 < last_0);
                } while (inductionVariable <= last);
            return widest;
        }
        function Peak(tip, saddle, persistence) {
            this.tip_1 = tip;
            this.saddle_1 = saddle;
            this.persistence_1 = persistence;
        }
        function MergeTree(peaks, heavyTip) {
            this.peaks_1 = peaks;
            this.heavyTip_1 = heavyTip;
        }
        function mergeTree($this, graph, dist, reached) {
            var tmp = LimbTrace$mergeTree$lambda(dist);
            var this_0 = new sam$kotlin_Comparator$0_2(tmp);
            var tmp_0 = LimbTrace$mergeTree$lambda_0(this_0);
            var tmp$ret$1 = new sam$kotlin_Comparator$0_2(tmp_0);
            var order = sortedWith(reached, tmp$ret$1);
            var tmp_1 = 0;
            var tmp_2 = graph.count_1;
            var tmp_3 = new Int32Array(tmp_2);
            while (tmp_1 < tmp_2) {
                var tmp_4 = tmp_1;
                tmp_3[tmp_4] = tmp_4;
                tmp_1 = tmp_1 + 1 | 0;
            }
            var parent = tmp_3;
            var tmp_5 = 0;
            var tmp_6 = graph.count_1;
            var tmp_7 = new Int32Array(tmp_6);
            while (tmp_5 < tmp_6) {
                var tmp_8 = tmp_5;
                tmp_7[tmp_8] = tmp_8;
                tmp_5 = tmp_5 + 1 | 0;
            }
            var top = tmp_7;
            var tmp_9 = 0;
            var tmp_10 = graph.count_1;
            var tmp_11 = new Int32Array(tmp_10);
            while (tmp_9 < tmp_10) {
                var tmp_12 = tmp_9;
                tmp_11[tmp_12] = tmp_12;
                tmp_9 = tmp_9 + 1 | 0;
            }
            var heavy = tmp_11;
            var tmp_13 = 0;
            var tmp_14 = graph.count_1;
            var tmp_15 = new Int32Array(tmp_14);
            while (tmp_13 < tmp_14) {
                tmp_15[tmp_13] = 1;
                tmp_13 = tmp_13 + 1 | 0;
            }
            var size = tmp_15;
            var added = booleanArray(graph.count_1);
            var found = ArrayList_init_$Create$();
            var _iterator__ex2g4s = order.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var v = _iterator__ex2g4s.next_20eer_k$();
                added[v] = true;
                var indexedObject = graph.baseNeighbours_6oj5ch_k$(v);
                var inductionVariable = 0;
                var last = indexedObject.length;
                $l$loop_0: while (inductionVariable < last) {
                    var u = indexedObject[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    if (!added[u])
                        continue $l$loop_0;
                    var a = mergeTree$find(parent, u);
                    var b = mergeTree$find(parent, v);
                    if (a === b)
                        continue $l$loop_0;
                    var aHeavier = size[a] > size[b] || (size[a] === size[b] && dist[top[a]] >= dist[top[b]]);
                    var _destruct__k2r9zo = aHeavier ? to(a, b) : to(b, a);
                    var win = _destruct__k2r9zo.component1_7eebsc_k$();
                    var lose = _destruct__k2r9zo.component2_7eebsb_k$();
                    var element = new Peak(top[lose], v, dist[top[lose]] - dist[v]);
                    found.add_utx5q5_k$(element);
                    parent[lose] = win;
                    if (dist[top[lose]] > dist[top[win]]) {
                        top[win] = top[lose];
                    }
                    size[win] = size[win] + size[lose] | 0;
                }
            }
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(order, 10));
            var _iterator__ex2g4s_0 = order.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$10 = mergeTree$find(parent, item);
                destination.add_utx5q5_k$(tmp$ret$10);
            }
            var tmp0 = distinct(destination);
            var tmp$ret$11;
            $l$block: {
                var iterator = tmp0.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$();
                var maxElem = iterator.next_20eer_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$11 = maxElem;
                    break $l$block;
                }
                var maxValue = size[maxElem];
                do {
                    var e = iterator.next_20eer_k$();
                    var v_0 = size[e];
                    if (compareTo(maxValue, v_0) < 0) {
                        maxElem = e;
                        maxValue = v_0;
                    }
                } while (iterator.hasNext_bitz1p_k$());
                tmp$ret$11 = maxElem;
            }
            var whole = tmp$ret$11;
            return new MergeTree(found, heavy[whole]);
        }
        function centreline($this, graph, dist, members, from, to_0, bins, start, centeredTip, reachFloor) {
            if (members.get_size_woubt6_k$() < 3 || to_0 - from <= 1.0E-6)
                return null;
            var tmp = 0;
            var tmp_0 = Array(bins);
            while (tmp < bins) {
                tmp_0[tmp] = ArrayList_init_$Create$();
                tmp = tmp + 1 | 0;
            }
            var bucket = tmp_0;
            var _iterator__ex2g4s = members.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var v = _iterator__ex2g4s.next_20eer_k$();
                bucket[coerceIn_0(numberToInt((dist[v] - from) / (to_0 - from) * bins), 0, bins - 1 | 0)].add_utx5q5_k$(v);
            }
            var means = ArrayList_init_$Create$();
            var used = ArrayList_init_$Create$();
            var inductionVariable = 0;
            var last_0 = bucket.length - 1 | 0;
            if (inductionVariable <= last_0)
                do {
                    var b = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (!bucket[b].isEmpty_y1axqb_k$()) {
                        var sx = 0.0;
                        var sy = 0.0;
                        var sd = 0.0;
                        var _iterator__ex2g4s_0 = bucket[b].iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                            var v_0 = _iterator__ex2g4s_0.next_20eer_k$();
                            sx = sx + graph.x_mxdsrk_k$(v_0);
                            sy = sy + graph.y_n9hp6n_k$(v_0);
                            sd = sd + dist[v_0];
                        }
                        var n = bucket[b].get_size_woubt6_k$();
                        var element = new Float64Array([sx / n, sy / n, sd / n]);
                        means.add_utx5q5_k$(element);
                        var element_0 = bucket[b];
                        used.add_utx5q5_k$(element_0);
                    }
                } while (inductionVariable <= last_0);
            if (means.isEmpty_y1axqb_k$())
                return null;
            var xs = ArrayList_init_$Create$();
            var ys = ArrayList_init_$Create$();
            var ds = ArrayList_init_$Create$();
            var ws = ArrayList_init_$Create$();
            var element_1 = start.first_1;
            xs.add_utx5q5_k$(element_1);
            var element_2 = start.second_1;
            ys.add_utx5q5_k$(element_2);
            ds.add_utx5q5_k$(reachFloor);
            ws.add_utx5q5_k$(NaN);
            var inductionVariable_0 = 0;
            var last_1 = means.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_0 <= last_1)
                do {
                    var i = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var tmp0_elvis_lhs = getOrNull(means, i - 2 | 0);
                    var tmp1_elvis_lhs = tmp0_elvis_lhs == null ? getOrNull(means, i - 1 | 0) : tmp0_elvis_lhs;
                    var tmp_1;
                    if (tmp1_elvis_lhs == null) {
                        tmp_1 = new Float64Array([start.first_1, start.second_1, 0.0]);
                    }
                    else {
                        tmp_1 = tmp1_elvis_lhs;
                    }
                    var prev = tmp_1;
                    var tmp2_elvis_lhs = getOrNull(means, i + 2 | 0);
                    var tmp3_elvis_lhs = tmp2_elvis_lhs == null ? getOrNull(means, i + 1 | 0) : tmp2_elvis_lhs;
                    var next = tmp3_elvis_lhs == null ? means.get_c1px32_k$(i) : tmp3_elvis_lhs;
                    var ux = next[0] - prev[0];
                    var uy = next[1] - prev[1];
                    var tmp0 = ux;
                    var y = uy;
                    var ul = hypot(tmp0, y);
                    var cx = means.get_c1px32_k$(i)[0];
                    var cy = means.get_c1px32_k$(i)[1];
                    var width = NaN;
                    if (ul > 1.0E-6 && used.get_c1px32_k$(i).get_size_woubt6_k$() >= 4) {
                        ux = ux / ul;
                        uy = uy / ul;
                        var inx = means.get_c1px32_k$(i)[0] - prev[0];
                        var iny = means.get_c1px32_k$(i)[1] - prev[1];
                        var outx = next[0] - means.get_c1px32_k$(i)[0];
                        var outy = next[1] - means.get_c1px32_k$(i)[1];
                        var inl = hypot(inx, iny);
                        var outl = hypot(outx, outy);
                        var straight = inl < 1.0E-6 || outl < 1.0E-6 || (inx * outx + iny * outy) / (inl * outl) > 0.8;
                        var this_0 = used.get_c1px32_k$(i);
                        var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                        var _iterator__ex2g4s_1 = this_0.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                            var item = _iterator__ex2g4s_1.next_20eer_k$();
                            var tmp$ret$17 = (graph.x_mxdsrk_k$(item) - means.get_c1px32_k$(i)[0]) * -uy + (graph.y_n9hp6n_k$(item) - means.get_c1px32_k$(i)[1]) * ux;
                            destination.add_utx5q5_k$(tmp$ret$17);
                        }
                        var across = sorted(destination);
                        var low = across.get_c1px32_k$(numberToInt(across.get_size_woubt6_k$() * 0.03));
                        var high = across.get_c1px32_k$(numberToInt((across.get_size_woubt6_k$() - 1 | 0) * 0.97));
                        if (straight) {
                            var mid = (low + high) / 2;
                            cx = cx + -uy * mid;
                            cy = cy + ux * mid;
                            width = high - low;
                        }
                    }
                    var element_3 = cx;
                    xs.add_utx5q5_k$(element_3);
                    var element_4 = cy;
                    ys.add_utx5q5_k$(element_4);
                    var element_5 = means.get_c1px32_k$(i)[2];
                    ds.add_utx5q5_k$(element_5);
                    var element_6 = width;
                    ws.add_utx5q5_k$(element_6);
                } while (inductionVariable_0 <= last_1);
            var tipCount = coerceAtLeast_0(numberToInt(members.get_size_woubt6_k$() * 0.03), 1);
            var tmp_2 = LimbTrace$centreline$lambda(dist);
            var tmp$ret$23 = new sam$kotlin_Comparator$0_3(tmp_2);
            var tmp$ret$22 = sortedWith(members, tmp$ret$23);
            var farthest = take(tmp$ret$22, tipCount);
            var tx = 0.0;
            var ty = 0.0;
            var _iterator__ex2g4s_2 = farthest.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var v_1 = _iterator__ex2g4s_2.next_20eer_k$();
                tx = tx + graph.x_mxdsrk_k$(v_1);
                ty = ty + graph.y_n9hp6n_k$(v_1);
            }
            tx = tx / farthest.get_size_woubt6_k$();
            ty = ty / farthest.get_size_woubt6_k$();
            if (centeredTip && xs.get_size_woubt6_k$() >= 3) {
                var ax = xs.get_c1px32_k$(xs.get_size_woubt6_k$() - 2 | 0);
                var ay = ys.get_c1px32_k$(ys.get_size_woubt6_k$() - 2 | 0);
                var bx = last(xs);
                var by = last(ys);
                var tmp0_0 = bx - ax;
                var y_0 = by - ay;
                var tmp$ret$24 = hypot(tmp0_0, y_0);
                var length = coerceAtLeast(tmp$ret$24, 0.001);
                var dx = (bx - ax) / length;
                var dy = (by - ay) / length;
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(farthest, 10));
                var _iterator__ex2g4s_3 = farthest.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_3.next_20eer_k$();
                    var tmp$ret$27 = (graph.x_mxdsrk_k$(item_0) - bx) * dx + (graph.y_n9hp6n_k$(item_0) - by) * dy;
                    destination_0.add_utx5q5_k$(tmp$ret$27);
                }
                var reach = average(destination_0);
                if (reach > 0.5) {
                    tx = bx + dx * reach;
                    ty = by + dy * reach;
                }
                else {
                    tx = bx;
                    ty = by;
                }
            }
            var element_7 = tx;
            xs.add_utx5q5_k$(element_7);
            var element_8 = ty;
            ys.add_utx5q5_k$(element_8);
            ds.add_utx5q5_k$(to_0);
            ws.add_utx5q5_k$(NaN);
            var points = ArrayList_init_$Create$();
            var reach_0 = ArrayList_init_$Create$();
            var widths = ArrayList_init_$Create$();
            var inductionVariable_1 = 0;
            var last_2 = xs.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_1 <= last_2)
                $l$loop: do {
                    var i_0 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var tmp_3;
                    if (!points.isEmpty_y1axqb_k$()) {
                        var tmp0_1 = xs.get_c1px32_k$(i_0) - last(points).first_1;
                        var y_1 = ys.get_c1px32_k$(i_0) - last(points).second_1;
                        tmp_3 = hypot(tmp0_1, y_1) <= 0.5;
                    }
                    else {
                        tmp_3 = false;
                    }
                    if (tmp_3) {
                        if (i_0 === (xs.get_size_woubt6_k$() - 1 | 0)) {
                            points.set_82063s_k$(points.get_size_woubt6_k$() - 1 | 0, to(xs.get_c1px32_k$(i_0), ys.get_c1px32_k$(i_0)));
                            reach_0.set_82063s_k$(reach_0.get_size_woubt6_k$() - 1 | 0, ds.get_c1px32_k$(i_0));
                        }
                        continue $l$loop;
                    }
                    var element_9 = to(xs.get_c1px32_k$(i_0), ys.get_c1px32_k$(i_0));
                    points.add_utx5q5_k$(element_9);
                    var element_10 = ds.get_c1px32_k$(i_0);
                    reach_0.add_utx5q5_k$(element_10);
                    var element_11 = ws.get_c1px32_k$(i_0);
                    widths.add_utx5q5_k$(element_11);
                } while (inductionVariable_1 <= last_2);
            if (points.get_size_woubt6_k$() < 2)
                return null;
            return new Medial(points, reach_0, smoothWidths($this, widths));
        }
        function smoothWidths($this, raw) {
            var tmp0 = get_indices(raw);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var it = element;
                    if (!isNaN_0(raw.get_c1px32_k$(it))) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var known = destination;
            if (known.isEmpty_y1axqb_k$()) {
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(raw, 10));
                var _iterator__ex2g4s = raw.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s.next_20eer_k$();
                    destination_0.add_utx5q5_k$(0.0);
                }
                return destination_0;
            }
            var this_0 = get_indices(raw);
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable_0 = this_0.first_1;
            var last_0 = this_0.last_1;
            if (inductionVariable_0 <= last_0)
                do {
                    var item_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var i = item_0;
                    var tmp;
                    if (!isNaN_0(raw.get_c1px32_k$(i))) {
                        tmp = raw.get_c1px32_k$(i);
                    }
                    else {
                        var tmp$ret$9;
                        $l$block: {
                            var iterator = known.listIterator_70e65o_k$(known.get_size_woubt6_k$());
                            while (iterator.hasPrevious_qh0629_k$()) {
                                var element_0 = iterator.previous_l2dfd5_k$();
                                if (element_0 < i) {
                                    tmp$ret$9 = element_0;
                                    break $l$block;
                                }
                            }
                            tmp$ret$9 = null;
                        }
                        var before = tmp$ret$9;
                        var tmp$ret$11;
                        $l$block_0: {
                            var _iterator__ex2g4s_0 = known.iterator_jk1svi_k$();
                            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                                var element_1 = _iterator__ex2g4s_0.next_20eer_k$();
                                if (element_1 > i) {
                                    tmp$ret$11 = element_1;
                                    break $l$block_0;
                                }
                            }
                            tmp$ret$11 = null;
                        }
                        var after = tmp$ret$11;
                        tmp = !(before == null) && !(after == null) ? raw.get_c1px32_k$(before) + (raw.get_c1px32_k$(after) - raw.get_c1px32_k$(before)) * (i - before | 0) / (after - before | 0) : !(before == null) ? raw.get_c1px32_k$(before) : raw.get_c1px32_k$(ensureNotNull(after));
                    }
                    var tmp$ret$8 = tmp;
                    destination_1.add_utx5q5_k$(tmp$ret$8);
                } while (!(item_0 === last_0));
            var filled = destination_1;
            var this_1 = get_indices(filled);
            var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var inductionVariable_1 = this_1.first_1;
            var last_1 = this_1.last_1;
            if (inductionVariable_1 <= last_1)
                do {
                    var item_1 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var i_0 = item_1;
                    var tmp$ret$15 = (filled.get_c1px32_k$(coerceAtLeast_0(i_0 - 1 | 0, 0)) + 2 * filled.get_c1px32_k$(i_0) + filled.get_c1px32_k$(coerceAtMost_0(i_0 + 1 | 0, filled.get_size_woubt6_k$() - 1 | 0))) / 4;
                    destination_2.add_utx5q5_k$(tmp$ret$15);
                } while (!(item_1 === last_1));
            return destination_2;
        }
        function sam$kotlin_Comparator$0_1(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_1).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_1).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_1).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_1).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_1).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function sam$kotlin_Comparator$0_2(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_2).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_2).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_2).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_2).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_2).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function sam$kotlin_Comparator$0_3(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_3).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_3).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_3).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_3).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_3).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function LimbTrace$trace$lambda(a, b) {
            var tmp = b.persistence_1;
            var tmp$ret$2 = a.persistence_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function trace$mark(label, dist, geo, tip, id, past) {
            var v = tip;
            while (v >= 0 && label[v] < 0 && dist[v] >= past) {
                label[v] = id;
                v = geo.pred_1[v];
            }
        }
        function LimbTrace$trace$lambda_0(a, b) {
            var tmp = a.first_1;
            var tmp$ret$2 = b.first_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function LimbTrace$mergeTree$lambda($dist) {
            return function (a, b) {
                var tmp = $dist[b];
                var tmp$ret$2 = $dist[a];
                return compareValues(tmp, tmp$ret$2);
            };
        }
        function LimbTrace$mergeTree$lambda_0($this) {
            return function (a, b) {
                var previousCompare = $this.compare(a, b);
                var tmp;
                if (!(previousCompare === 0)) {
                    tmp = previousCompare;
                }
                else {
                    var tmp_0 = a;
                    tmp = compareValues(tmp_0, b);
                }
                return tmp;
            };
        }
        function mergeTree$find(parent, v) {
            var r = v;
            while (!(parent[r] === r)) {
                parent[r] = parent[parent[r]];
                r = parent[r];
            }
            return r;
        }
        function LimbTrace$centreline$lambda($dist) {
            return function (a, b) {
                var tmp = $dist[b];
                var tmp$ret$2 = $dist[a];
                return compareValues(tmp, tmp$ret$2);
            };
        }
        function LimbTrace() {
            this.MIN_LOBE_1 = 0.1;
            this.LOBE_ASPECT_1 = 0.6;
            this.MAX_FORKS_1 = 3;
        }
        protoOf(LimbTrace).trace_y3dk9u_k$ = function (graph, rootX, rootY, rootSlice, forks, minLobe, centeredTip, bins) {
            var count = graph.count_1;
            if (count < 3)
                return null;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(rootSlice, 10));
            var _iterator__ex2g4s = rootSlice.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp0 = graph.x_mxdsrk_k$(item) - rootX;
                var y = graph.y_n9hp6n_k$(item) - rootY;
                var tmp$ret$3 = hypot(tmp0, y);
                var tmp$ret$2 = to(item, tmp$ret$3);
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var geo = graph.geodesic_cexaun_k$(destination);
            var dist = geo.dist_1;
            var tmp0_0 = until(0, count);
            var destination_0 = ArrayList_init_$Create$();
            var inductionVariable = tmp0_0.first_1;
            var last = tmp0_0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var p0 = element;
                    if (geo.reached_qm9yre_k$(p0)) {
                        destination_0.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var reached = destination_0;
            if (reached.get_size_woubt6_k$() < 3)
                return null;
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(reached, 10));
            var _iterator__ex2g4s_0 = reached.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$9 = dist[item_0];
                destination_1.add_utx5q5_k$(tmp$ret$9);
            }
            var sorted_0 = sorted(destination_1);
            var far = sorted_0.get_c1px32_k$(coerceAtMost_0(numberToInt(sorted_0.get_size_woubt6_k$() * 0.97), sorted_0.get_size_woubt6_k$() - 1 | 0));
            if (far <= 1.0E-6)
                return null;
            var destination_2 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_1 = reached.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                if (element_0 < graph.base_1) {
                    destination_2.add_utx5q5_k$(element_0);
                }
            }
            var ownReached = destination_2;
            if (ownReached.get_size_woubt6_k$() < 3)
                return null;
            var tree = mergeTree(this, graph, dist, ownReached);
            var trunkTip = tree.heavyTip_1;
            var tmp;
            if (!forks) {
                tmp = emptyList();
            }
            else {
                var tmp0_1 = tree.peaks_1;
                var destination_3 = ArrayList_init_$Create$();
                var _iterator__ex2g4s_2 = tmp0_1.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                    var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
                    if (element_1.persistence_1 >= minLobe * far && element_1.persistence_1 >= 12.0 && element_1.persistence_1 >= 0.6 * widthAround(LimbTrace_instance, graph, dist, reached, dist[element_1.saddle_1], far * 0.03)) {
                        destination_3.add_utx5q5_k$(element_1);
                    }
                }
                var tmp_0 = LimbTrace$trace$lambda;
                var tmp$ret$17 = new sam$kotlin_Comparator$0_1(tmp_0);
                var tmp$ret$16 = sortedWith(destination_3, tmp$ret$17);
                tmp = take(tmp$ret$16, 3);
            }
            var lobes = tmp;
            var tmp_1 = 0;
            var tmp_2 = new Int32Array(count);
            while (tmp_1 < count) {
                tmp_2[tmp_1] = -1;
                tmp_1 = tmp_1 + 1 | 0;
            }
            var label = tmp_2;
            trace$mark(label, dist, geo, trunkTip, 0, -1.0);
            var index = 0;
            var _iterator__ex2g4s_3 = lobes.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_3.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var i = checkIndexOverflow(_unary__edvuaz);
                trace$mark(label, dist, geo, item_1.tip_1, i + 1 | 0, dist[item_1.saddle_1]);
            }
            var tmp_3 = LimbTrace$trace$lambda_0;
            var tmp$ret$21 = new sam$kotlin_Comparator$0_1(tmp_3);
            var queue = new PriorityQueue(tmp$ret$21);
            var tmp_4 = 0;
            var tmp_5 = new Float64Array(count);
            while (tmp_4 < count) {
                var tmp_6 = tmp_4;
                tmp_5[tmp_6] = label[tmp_6] >= 0 ? 0.0 : 1.7976931348623157E308;
                tmp_4 = tmp_4 + 1 | 0;
            }
            var owned = tmp_5;
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < count)
                do {
                    var v = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    if (label[v] >= 0) {
                        queue.plusAssign_xac6iy_k$(to(0.0, v));
                    }
                } while (inductionVariable_0 < count);
            $l$loop: while (queue.isNotEmpty_cjxbwk_k$()) {
                var _destruct__k2r9zo = queue.poll_21vi7_k$();
                var cost = _destruct__k2r9zo.component1_7eebsc_k$();
                var at = _destruct__k2r9zo.component2_7eebsb_k$();
                if (cost > owned[at])
                    continue $l$loop;
                var indexedObject = graph.neighbours_w27rku_k$(at);
                var inductionVariable_1 = 0;
                var last_0 = indexedObject.length;
                $l$loop_1: while (inductionVariable_1 < last_0) {
                    var next = indexedObject[inductionVariable_1];
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    if (!geo.reached_qm9yre_k$(next))
                        continue $l$loop_1;
                    var id = label[at];
                    if (id > 0 && dist[next] < dist[lobes.get_c1px32_k$(id - 1 | 0).saddle_1])
                        continue $l$loop_1;
                    var through = cost + graph.distance_39ing5_k$(at, next);
                    if (through < owned[next] && (label[next] < 0 || label[next] === id)) {
                        owned[next] = through;
                        label[next] = id;
                        queue.plusAssign_xac6iy_k$(to(through, next));
                    }
                }
            }
            var destination_4 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_4 = reached.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var element_2 = _iterator__ex2g4s_4.next_20eer_k$();
                if (label[element_2] === 0 && dist[element_2] <= dist[trunkTip] + 1.0E-6) {
                    destination_4.add_utx5q5_k$(element_2);
                }
            }
            var trunkMembers = destination_4;
            if (trunkMembers.get_size_woubt6_k$() < 3)
                return null;
            var destination_5 = ArrayList_init_$Create$_0(collectionSizeOrDefault(trunkMembers, 10));
            var _iterator__ex2g4s_5 = trunkMembers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s_5.next_20eer_k$();
                var tmp$ret$28 = dist[item_2];
                destination_5.add_utx5q5_k$(tmp$ret$28);
            }
            var it = sorted(destination_5);
            var trunkFar = it.get_c1px32_k$(coerceAtMost_0(numberToInt(it.get_size_woubt6_k$() * 0.97), it.get_size_woubt6_k$() - 1 | 0));
            if (trunkFar <= 1.0E-6)
                return null;
            var tmp0_elvis_lhs = centreline(this, graph, dist, trunkMembers, 0.0, trunkFar, bins, to(rootX, rootY), centeredTip, 0.0);
            var tmp_7;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_7 = tmp0_elvis_lhs;
            }
            var trunk = tmp_7;
            var destination_6 = ArrayList_init_$Create$();
            var index_0 = 0;
            var _iterator__ex2g4s_6 = lobes.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                var item_3 = _iterator__ex2g4s_6.next_20eer_k$();
                var _unary__edvuaz_0 = index_0;
                index_0 = _unary__edvuaz_0 + 1 | 0;
                var tmp0_2 = checkIndexOverflow(_unary__edvuaz_0);
                var tmp$ret$35;
                $l$block_1: {
                    var from = dist[item_3.saddle_1];
                    var destination_7 = ArrayList_init_$Create$();
                    var _iterator__ex2g4s_7 = reached.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                        var element_3 = _iterator__ex2g4s_7.next_20eer_k$();
                        if (label[element_3] === (tmp0_2 + 1 | 0)) {
                            destination_7.add_utx5q5_k$(element_3);
                        }
                    }
                    var members = destination_7;
                    if (members.get_size_woubt6_k$() < 3) {
                        tmp$ret$35 = null;
                        break $l$block_1;
                    }
                    var destination_8 = ArrayList_init_$Create$_0(collectionSizeOrDefault(members, 10));
                    var _iterator__ex2g4s_8 = members.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                        var item_4 = _iterator__ex2g4s_8.next_20eer_k$();
                        var tmp$ret$41 = dist[item_4];
                        destination_8.add_utx5q5_k$(tmp$ret$41);
                    }
                    var it_0 = sorted(destination_8);
                    var lobeFar = it_0.get_c1px32_k$(coerceAtMost_0(numberToInt(it_0.get_size_woubt6_k$() * 0.97), it_0.get_size_woubt6_k$() - 1 | 0));
                    if (lobeFar - from < minLobe * far * 0.5) {
                        tmp$ret$35 = null;
                        break $l$block_1;
                    }
                    var start = trunk.pointAtReach_49m0ui_k$(from);
                    var tmp_8 = LimbTrace_instance;
                    var destination_9 = ArrayList_init_$Create$();
                    var _iterator__ex2g4s_9 = members.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                        var element_4 = _iterator__ex2g4s_9.next_20eer_k$();
                        if (dist[element_4] <= lobeFar) {
                            destination_9.add_utx5q5_k$(element_4);
                        }
                    }
                    var tmp0_elvis_lhs_0 = centreline(tmp_8, graph, dist, destination_9, from, lobeFar, coerceIn_0(numberToInt(bins * (lobeFar - from) / far), 4, bins), start, centeredTip, from);
                    var tmp_9;
                    if (tmp0_elvis_lhs_0 == null) {
                        tmp$ret$35 = null;
                        break $l$block_1;
                    }
                    else {
                        tmp_9 = tmp0_elvis_lhs_0;
                    }
                    var line = tmp_9;
                    tmp$ret$35 = new LimbFork(from, line);
                }
                var tmp0_safe_receiver = tmp$ret$35;
                if (tmp0_safe_receiver == null)
                    null;
                else {
                    destination_6.add_utx5q5_k$(tmp0_safe_receiver);
                }
            }
            var forked = destination_6;
            var tmp_10 = 0;
            var tmp_11 = imul(trunkMembers.get_size_woubt6_k$(), 2);
            var tmp_12 = new Float32Array(tmp_11);
            while (tmp_10 < tmp_11) {
                var tmp_13 = tmp_10;
                tmp_12[tmp_13] = (tmp_13 % 2 | 0) === 0 ? graph.x_mxdsrk_k$(trunkMembers.get_c1px32_k$(tmp_13 / 2 | 0)) : graph.y_n9hp6n_k$(trunkMembers.get_c1px32_k$(tmp_13 / 2 | 0));
                tmp_10 = tmp_10 + 1 | 0;
            }
            var trunkPoints = tmp_12;
            return new LimbTree(trunk, forked, trunkPoints);
        };
        protoOf(LimbTrace).trace$default_bfsf8x_k$ = function (graph, rootX, rootY, rootSlice, forks, minLobe, centeredTip, bins, $super) {
            minLobe = minLobe === VOID ? 0.1 : minLobe;
            centeredTip = centeredTip === VOID ? false : centeredTip;
            bins = bins === VOID ? 16 : bins;
            return $super === VOID ? this.trace_y3dk9u_k$(graph, rootX, rootY, rootSlice, forks, minLobe, centeredTip, bins) : $super.trace_y3dk9u_k$.call(this, graph, rootX, rootY, rootSlice, forks, minLobe, centeredTip, bins);
        };
        var LimbTrace_instance;
        function LimbTrace_getInstance() {
            return LimbTrace_instance;
        }
        function CompatMath() {
        }
        protoOf(CompatMath).ceil_yh8tr5_k$ = function (x) {
            return Math.ceil(x);
        };
        protoOf(CompatMath).round_v5y6d4_k$ = function (x) {
            return numberToLong(round(x));
        };
        protoOf(CompatMath).atan2_wd7tua_k$ = function (y, x) {
            return Math.atan2(y, x);
        };
        protoOf(CompatMath).cos_dqrsrj_k$ = function (x) {
            return Math.cos(x);
        };
        protoOf(CompatMath).sin_yoq2em_k$ = function (x) {
            return Math.sin(x);
        };
        protoOf(CompatMath).toDegrees_negxly_k$ = function (x) {
            return x * 180 / 3.141592653589793;
        };
        var CompatMath_instance;
        function CompatMath_getInstance() {
            return CompatMath_instance;
        }
        function SkeletonAutoBuilder$Part$bounds$delegate$lambda(this$0) {
            return function () {
                var left = 3.4028235E38;
                var top = 3.4028235E38;
                var right = -3.4028235E38;
                var bottom = -3.4028235E38;
                var inductionVariable = 0;
                var last = this$0.points_1.length / 2 | 0;
                var tmp;
                if (inductionVariable < last) {
                    do {
                        var i = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var tmp0 = left;
                        var b = this$0.points_1[imul(i, 2)];
                        left = Math.min(tmp0, b);
                        var tmp0_0 = right;
                        var b_0 = this$0.points_1[imul(i, 2)];
                        right = Math.max(tmp0_0, b_0);
                        var tmp0_1 = top;
                        var b_1 = this$0.points_1[imul(i, 2) + 1 | 0];
                        top = Math.min(tmp0_1, b_1);
                        var tmp0_2 = bottom;
                        var b_2 = this$0.points_1[imul(i, 2) + 1 | 0];
                        bottom = Math.max(tmp0_2, b_2);
                    } while (inductionVariable < last);
                    tmp = Unit_instance;
                }
                return new Bounds(left, top, right, bottom);
            };
        }
        function SkeletonAutoBuilder$Part$_get_bounds_$ref_oav9lb() {
            return constructCallableReference(function (p0) {
                return p0.get_bounds_bj99ku_k$();
            }, 1, 0, 0);
        }
        function Companion_2() {
        }
        protoOf(Companion_2).of_5mbjg1_k$ = function (analysis, parts) {
            var anchors = analysis.anchors_1;
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = parts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.layer_1.semantic_1.tag_1.equals(SemanticTag_TOPWEAR_getInstance()) && element.get_placesJoints_t1xhb2_k$()) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var torsoParts = destination;
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(torsoParts, 10));
            var _iterator__ex2g4s_0 = torsoParts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$5 = item.get_bounds_bj99ku_k$();
                destination_0.add_utx5q5_k$(tmp$ret$5);
            }
            var tmp$ret$6;
            $l$block: {
                var iterator = destination_0.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$6 = null;
                    break $l$block;
                }
                var accumulator = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$()) {
                    var tmp0 = accumulator;
                    var p1 = iterator.next_20eer_k$();
                    accumulator = tmp0.union_6jv4mb_k$(p1);
                }
                tmp$ret$6 = accumulator;
            }
            var torsoMesh = tmp$ret$6;
            var torso = torsoMesh == null ? anchors.body_1 : torsoMesh;
            var tmp;
            if (torsoMesh == null) {
                tmp = null;
            }
            else {
                tmp = torsoMesh.top_1 + torsoMesh.get_height_e7t92o_k$() * 0.12;
            }
            var tmp2_elvis_lhs = tmp;
            var shoulderY = tmp2_elvis_lhs == null ? anchors.shoulderY_1 : tmp2_elvis_lhs;
            var destination_1 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_1 = parts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                if (element_0.layer_1.semantic_1.tag_1.equals(SemanticTag_BOTTOMWEAR_getInstance()) && element_0.get_placesJoints_t1xhb2_k$()) {
                    destination_1.add_utx5q5_k$(element_0);
                }
            }
            var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_1, 10));
            var _iterator__ex2g4s_2 = destination_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_2.next_20eer_k$();
                var tmp$ret$15 = item_0.get_bounds_bj99ku_k$();
                destination_2.add_utx5q5_k$(tmp$ret$15);
            }
            var tmp$ret$16;
            $l$block_0: {
                var iterator_0 = destination_2.iterator_jk1svi_k$();
                if (!iterator_0.hasNext_bitz1p_k$()) {
                    tmp$ret$16 = null;
                    break $l$block_0;
                }
                var accumulator_0 = iterator_0.next_20eer_k$();
                while (iterator_0.hasNext_bitz1p_k$()) {
                    var tmp0_0 = accumulator_0;
                    var p1_0 = iterator_0.next_20eer_k$();
                    accumulator_0 = tmp0_0.union_6jv4mb_k$(p1_0);
                }
                tmp$ret$16 = accumulator_0;
            }
            var lower = tmp$ret$16;
            var destination_3 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_3 = parts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_3.next_20eer_k$();
                if (element_1.layer_1.semantic_1.tag_1.equals(SemanticTag_LEGWEAR_getInstance()) && element_1.get_placesJoints_t1xhb2_k$()) {
                    destination_3.add_utx5q5_k$(element_1);
                }
            }
            var tmp$ret$21;
            $l$block_1: {
                var iterator_1 = destination_3.iterator_jk1svi_k$();
                if (!iterator_1.hasNext_bitz1p_k$()) {
                    tmp$ret$21 = null;
                    break $l$block_1;
                }
                var minValue = iterator_1.next_20eer_k$().get_bounds_bj99ku_k$().top_1;
                while (iterator_1.hasNext_bitz1p_k$()) {
                    var v = iterator_1.next_20eer_k$().get_bounds_bj99ku_k$().top_1;
                    var a = minValue;
                    minValue = Math.min(a, v);
                }
                tmp$ret$21 = minValue;
            }
            var legTop = tmp$ret$21;
            var tmp_0;
            if (lower == null) {
                tmp_0 = null;
            }
            else {
                tmp_0 = lower.top_1 + lower.get_height_e7t92o_k$() * 0.2;
            }
            var tmp4_elvis_lhs = tmp_0;
            var tmp5_elvis_lhs = tmp4_elvis_lhs == null ? legTop : tmp4_elvis_lhs;
            var hipY = coerceAtLeast(tmp5_elvis_lhs == null ? anchors.hipY_1 : tmp5_elvis_lhs, shoulderY + 1.0);
            var destination_4 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_4 = torsoParts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var element_2 = _iterator__ex2g4s_4.next_20eer_k$();
                var tmp0_1 = until(0, element_2.points_1.length / 2 | 0);
                var destination_5 = ArrayList_init_$Create$();
                var inductionVariable = tmp0_1.first_1;
                var last = tmp0_1.last_1;
                if (inductionVariable <= last)
                    do {
                        var element_3 = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = element_3;
                        var containsUpper = shoulderY + (hipY - shoulderY) * 0.2;
                        var containsArg = element_2.points_1[imul(it, 2) + 1 | 0];
                        if (shoulderY <= containsArg ? containsArg <= containsUpper : false) {
                            destination_5.add_utx5q5_k$(element_3);
                        }
                    } while (!(element_3 === last));
                var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_5, 10));
                var _iterator__ex2g4s_5 = destination_5.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                    var item_1 = _iterator__ex2g4s_5.next_20eer_k$();
                    var tmp$ret$35 = element_2.points_1[imul(item_1, 2)];
                    destination_6.add_utx5q5_k$(tmp$ret$35);
                }
                var list = destination_6;
                addAll(destination_4, list);
            }
            var band = destination_4;
            var halfWidth = band.get_size_woubt6_k$() >= 4 ? (max(band) - min(band)) * 0.5 : torso.get_width_j0q4yl_k$() * 0.5;
            return new BodyFrame(torso.get_centerX_c9mbwa_k$(), shoulderY, hipY, halfWidth * 0.8, torso);
        };
        var Companion_instance_2;
        function Companion_getInstance_2() {
            return Companion_instance_2;
        }
        function Companion_3() {
            this.MIN_ASPECT_1 = 3.5;
        }
        protoOf(Companion_3).of_vzyp8o_k$ = function (parts, hintX, hintY, tolerance) {
            var graph = new LimbGraph(parts);
            var tmp0_elvis_lhs = graph.ends_wdjxmg_k$(hintX, hintY);
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var ends = tmp;
            var tmp1_safe_receiver = LimbTrace_instance.trace$default_bfsf8x_k$(graph, hintX, hintY, graph.axisSlice_mvljyn_k$(hintX, hintY), false);
            var line = tmp1_safe_receiver == null ? null : tmp1_safe_receiver.trunk_1;
            var tmp3_elvis_lhs = line == null ? null : line.medianWidth_6rd9zw_k$();
            var width = tmp3_elvis_lhs == null ? 0.0 : tmp3_elvis_lhs;
            var tmp_0;
            if (line == null || width < 1.0) {
                tmp_0 = 0.0;
            }
            else {
                var a = line.at_tuoerx_k$(0.0);
                var b = line.at_tuoerx_k$(1.0);
                var tmp0 = b.first_1 - a.first_1;
                var y = b.second_1 - a.second_1;
                tmp_0 = hypot(tmp0, y) / width;
            }
            var aspect = tmp_0;
            return new Anchor(graph, ends, graph.capCentre_q2fzuu_k$(ends), hintX, hintY, tolerance, aspect);
        };
        var Companion_instance_3;
        function Companion_getInstance_3() {
            return Companion_instance_3;
        }
        function chordDeviation($this, a, b) {
            var p = $this.at_tuoerx_k$(a);
            var q = $this.at_tuoerx_k$(b);
            var dx = q.first_1 - p.first_1;
            var dy = q.second_1 - p.second_1;
            var length2 = dx * dx + dy * dy;
            var iterator = numberRangeToNumber(0, 32).iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var k = iterator.next_20eer_k$();
            var r = $this.at_tuoerx_k$(a + (b - a) * k / 32.0);
            var px = r.first_1 - p.first_1;
            var py = r.second_1 - p.second_1;
            var t = length2 < 1.0E-9 ? 0.0 : coerceIn_1((px * dx + py * dy) / length2, 0.0, 1.0);
            var tmp0 = px - dx * t;
            var y = py - dy * t;
            var maxValue = hypot(tmp0, y);
            while (iterator.hasNext_bitz1p_k$()) {
                var k_0 = iterator.next_20eer_k$();
                var r_0 = $this.at_tuoerx_k$(a + (b - a) * k_0 / 32.0);
                var px_0 = r_0.first_1 - p.first_1;
                var py_0 = r_0.second_1 - p.second_1;
                var t_0 = length2 < 1.0E-9 ? 0.0 : coerceIn_1((px_0 * dx + py_0 * dy) / length2, 0.0, 1.0);
                var tmp0_0 = px_0 - dx * t_0;
                var y_0 = py_0 - dy * t_0;
                var v = hypot(tmp0_0, y_0);
                var a_0 = maxValue;
                maxValue = Math.max(a_0, v);
            }
            return maxValue;
        }
        function joints$deviation(this$0, from, to) {
            var ax = this$0.points_1.get_c1px32_k$(from).first_1;
            var ay = this$0.points_1.get_c1px32_k$(from).second_1;
            var dx = this$0.points_1.get_c1px32_k$(to).first_1 - ax;
            var dy = this$0.points_1.get_c1px32_k$(to).second_1 - ay;
            var length2 = dx * dx + dy * dy;
            var worst = 0.0;
            var inductionVariable = from + 1 | 0;
            if (inductionVariable < to)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var px = this$0.points_1.get_c1px32_k$(i).first_1 - ax;
                    var py = this$0.points_1.get_c1px32_k$(i).second_1 - ay;
                    var t = length2 < 1.0E-9 ? 0.0 : coerceIn_1((px * dx + py * dy) / length2, 0.0, 1.0);
                    var tmp0 = worst;
                    var tmp0_0 = px - dx * t;
                    var y = py - dy * t;
                    var b = hypot(tmp0_0, y);
                    worst = Math.max(tmp0, b);
                } while (inductionVariable < to);
            return worst;
        }
        function joints$visit($count, this$0, total, $shortest, $tolerance, bestCost, best, candidates, chosen) {
            if (chosen.get_size_woubt6_k$() === ($count - 1 | 0)) {
                var ends = plus_0(plus(listOf(0), chosen), this$0.points_1.get_size_woubt6_k$() - 1 | 0);
                var tmp$ret$0;
                $l$block: {
                    var iterator = ends.iterator_jk1svi_k$();
                    if (!iterator.hasNext_bitz1p_k$()) {
                        tmp$ret$0 = emptyList();
                        break $l$block;
                    }
                    var result = ArrayList_init_$Create$();
                    var current = iterator.next_20eer_k$();
                    while (iterator.hasNext_bitz1p_k$()) {
                        var next = iterator.next_20eer_k$();
                        var a = current;
                        var tmp$ret$2 = (this$0.cumulative_1[next] - this$0.cumulative_1[a]) / total;
                        result.add_utx5q5_k$(tmp$ret$2);
                        current = next;
                    }
                    tmp$ret$0 = result;
                }
                var lengths = tmp$ret$0;
                var tmp$ret$3;
                $l$block_1: {
                    var tmp;
                    if (isInterface(lengths, Collection)) {
                        tmp = lengths.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp = false;
                    }
                    if (tmp) {
                        tmp$ret$3 = false;
                        break $l$block_1;
                    }
                    var _iterator__ex2g4s = lengths.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (element < $shortest) {
                            tmp$ret$3 = true;
                            break $l$block_1;
                        }
                    }
                    tmp$ret$3 = false;
                }
                if (tmp$ret$3)
                    return Unit_instance;
                var tmp$ret$5;
                $l$block_2: {
                    var iterator_0 = ends.iterator_jk1svi_k$();
                    if (!iterator_0.hasNext_bitz1p_k$()) {
                        tmp$ret$5 = emptyList();
                        break $l$block_2;
                    }
                    var result_0 = ArrayList_init_$Create$();
                    var current_0 = iterator_0.next_20eer_k$();
                    while (iterator_0.hasNext_bitz1p_k$()) {
                        var next_0 = iterator_0.next_20eer_k$();
                        var a_0 = current_0;
                        var tmp$ret$7 = joints$deviation(this$0, a_0, next_0);
                        result_0.add_utx5q5_k$(tmp$ret$7);
                        current_0 = next_0;
                    }
                    tmp$ret$5 = result_0;
                }
                var off = coerceAtLeast_1(max_1(tmp$ret$5) - $tolerance, 0.0);
                var this_0 = CompatMath_instance.round_v5y6d4_k$(off * 2);
                var tmp_0 = toNumber(this_0) / 2.0;
                var sum = 0;
                var _iterator__ex2g4s_0 = lengths.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                    var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                    var tmp_1 = sum;
                    sum = tmp_1 + (element_0 - 1.0 / $count) * (element_0 - 1.0 / $count);
                }
                var tmp$ret$9 = sum;
                var cost = to(tmp_0, tmp$ret$9);
                if (cost.first_1 < bestCost._v.first_1 || (cost.first_1 === bestCost._v.first_1 && cost.second_1 < bestCost._v.second_1)) {
                    bestCost._v = cost;
                    best._v = chosen;
                }
                return Unit_instance;
            }
            var _iterator__ex2g4s_1 = candidates.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var c = _iterator__ex2g4s_1.next_20eer_k$();
                if (chosen.isEmpty_y1axqb_k$() || c > last(chosen)) {
                    joints$visit($count, this$0, total, $shortest, $tolerance, bestCost, best, candidates, plus_0(chosen, c));
                }
            }
        }
        function Part(drawableId, layer, points, indices) {
            this.drawableId_1 = drawableId;
            this.layer_1 = layer;
            this.points_1 = points;
            this.indices_1 = indices;
            var tmp = this;
            tmp.bounds$delegate_1 = lazy(SkeletonAutoBuilder$Part$bounds$delegate$lambda(this));
        }
        protoOf(Part).get_placesJoints_t1xhb2_k$ = function () {
            return this.layer_1.semantic_1.type_1.equals(LayerType_PRESET_getInstance());
        };
        protoOf(Part).get_bounds_bj99ku_k$ = function () {
            var tmp0 = this.bounds$delegate_1;
            var tmp = KProperty1;
            getPropertyCallableRef('bounds', 1, tmp, SkeletonAutoBuilder$Part$_get_bounds_$ref_oav9lb(), null);
            return tmp0.get_value_j01efc_k$();
        };
        function BodyFrame(centerX, shoulderY, hipY, shoulderHalf, torso) {
            this.centerX_1 = centerX;
            this.shoulderY_1 = shoulderY;
            this.hipY_1 = hipY;
            this.shoulderHalf_1 = shoulderHalf;
            this.torso_1 = torso;
        }
        protoOf(BodyFrame).get_torsoHeight_kczey7_k$ = function () {
            return this.hipY_1 - this.shoulderY_1;
        };
        protoOf(BodyFrame).sideOf_7zvccx_k$ = function (part) {
            var this_0 = part.layer_1.semantic_1.side_1;
            var tmp;
            if (!this_0.equals(Side_NONE_getInstance())) {
                tmp = this_0;
            }
            else {
                tmp = null;
            }
            var tmp0_elvis_lhs = tmp;
            return tmp0_elvis_lhs == null ? meanX(SkeletonAutoBuilder_getInstance(), part.points_1) >= this.centerX_1 ? Side_LEFT_getInstance() : Side_RIGHT_getInstance() : tmp0_elvis_lhs;
        };
        protoOf(BodyFrame).straddles_5ts32t_k$ = function (part) {
            if (!part.layer_1.semantic_1.side_1.equals(Side_NONE_getInstance()))
                return false;
            var margin = this.torso_1.get_width_j0q4yl_k$() * 0.05;
            var left = 0;
            var right = 0;
            var inductionVariable = 0;
            var last = part.points_1.length / 2 | 0;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var x = part.points_1[imul(i, 2)];
                    if (x < this.centerX_1 - margin) {
                        right = right + 1 | 0;
                    }
                    else if (x > this.centerX_1 + margin) {
                        left = left + 1 | 0;
                    }
                } while (inductionVariable < last);
            var tmp0 = left;
            var b = right;
            return Math.min(tmp0, b) >= (part.points_1.length / 2 | 0) * 0.2;
        };
        protoOf(BodyFrame).half_d4azvd_k$ = function (part, side) {
            var tmp0 = until(0, part.points_1.length / 2 | 0);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var it = element;
                    if (part.points_1[imul(it, 2)] >= this.centerX_1 === side.equals(Side_LEFT_getInstance())) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s = destination.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s.next_20eer_k$();
                var list = listOf_0([part.points_1[imul(element_0, 2)], part.points_1[imul(element_0, 2) + 1 | 0]]);
                addAll(destination_0, list);
            }
            return toFloatArray(destination_0);
        };
        function SideParts(bind, fit) {
            this.bind_1 = bind;
            this.fit_1 = fit;
        }
        function Anchor(graph, ends, cap, hintX, hintY, tolerance, aspect) {
            this.graph_1 = graph;
            this.ends_1 = ends;
            this.cap_1 = cap;
            this.hintX_1 = hintX;
            this.hintY_1 = hintY;
            this.tolerance_1 = tolerance;
            this.aspect_1 = aspect;
        }
        protoOf(Anchor).get_elongated_9g9k5m_k$ = function () {
            return this.aspect_1 >= 3.5;
        };
        protoOf(Anchor).capRoot_94dz9w_k$ = function () {
            var tmp0_safe_receiver = this.cap_1;
            var tmp;
            if (tmp0_safe_receiver == null) {
                tmp = null;
            }
            else {
                var tmp_0;
                var tmp_1;
                if (this.get_elongated_9g9k5m_k$()) {
                    var tmp0 = tmp0_safe_receiver.x_1 - this.hintX_1;
                    var y = tmp0_safe_receiver.y_1 - this.hintY_1;
                    tmp_1 = hypot(tmp0, y) <= this.tolerance_1;
                }
                else {
                    tmp_1 = false;
                }
                if (tmp_1) {
                    tmp_0 = tmp0_safe_receiver;
                }
                else {
                    tmp_0 = null;
                }
                tmp = tmp_0;
            }
            var tmp1_safe_receiver = tmp;
            var tmp_2;
            if (tmp1_safe_receiver == null) {
                tmp_2 = null;
            }
            else {
                tmp_2 = to(tmp1_safe_receiver.x_1, tmp1_safe_receiver.y_1);
            }
            return tmp_2;
        };
        protoOf(Anchor).trace_qyv55r_k$ = function (root, fromCap, forks, minLobe, centeredTip) {
            var seeds = fromCap ? this.ends_1.rootSlice_1 : !this.get_elongated_9g9k5m_k$() ? this.graph_1.axisSlice_mvljyn_k$(this.hintX_1, this.hintY_1) : this.graph_1.nearest_7b9zha_k$(this.hintX_1, this.hintY_1);
            var tmp0_elvis_lhs = LimbTrace_instance.trace$default_bfsf8x_k$(this.graph_1, root.first_1, root.second_1, seeds, forks, minLobe, centeredTip);
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var first = tmp;
            if (fromCap || this.get_elongated_9g9k5m_k$())
                return first;
            var iterator = until(0, this.graph_1.count_1).iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var it = iterator.next_20eer_k$();
            var tmp0 = this.graph_1.x_mxdsrk_k$(it) - root.first_1;
            var y = this.graph_1.y_n9hp6n_k$(it) - root.second_1;
            var minValue = hypot(tmp0, y);
            while (iterator.hasNext_bitz1p_k$()) {
                var it_0 = iterator.next_20eer_k$();
                var tmp0_0 = this.graph_1.x_mxdsrk_k$(it_0) - root.first_1;
                var y_0 = this.graph_1.y_n9hp6n_k$(it_0) - root.second_1;
                var v = hypot(tmp0_0, y_0);
                var a = minValue;
                minValue = Math.min(a, v);
            }
            var nearest = minValue;
            if (nearest > first.trunk_1.medianWidth_6rd9zw_k$() * 0.5)
                return first;
            var tmp1_elvis_lhs = first.trunk_1.snap_yb045u_k$(root.first_1, root.second_1, this.tolerance_1 * 0.5);
            var tmp_0;
            if (tmp1_elvis_lhs == null) {
                return first;
            }
            else {
                tmp_0 = tmp1_elvis_lhs;
            }
            var moved = tmp_0;
            var tmp2_elvis_lhs = LimbTrace_instance.trace$default_bfsf8x_k$(this.graph_1, moved.first_1, moved.second_1, seeds, forks, minLobe, centeredTip);
            return tmp2_elvis_lhs == null ? first : tmp2_elvis_lhs;
        };
        protoOf(Anchor).trace$default_ol0apa_k$ = function (root, fromCap, forks, minLobe, centeredTip, $super) {
            minLobe = minLobe === VOID ? 0.1 : minLobe;
            centeredTip = centeredTip === VOID ? false : centeredTip;
            return $super === VOID ? this.trace_qyv55r_k$(root, fromCap, forks, minLobe, centeredTip) : $super.trace_qyv55r_k$.call(this, root, fromCap, forks, minLobe, centeredTip);
        };
        function forkCuts($this, tree) {
            var this_0 = tree.forks_1;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = to(tree.trunk_1.fractionAtReach_lxikdk_k$(item.reachAt_1), item);
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = destination.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s_0.next_20eer_k$();
                if (element.first_1 < 1.0 - 0.08) {
                    destination_0.add_utx5q5_k$(element);
                }
            }
            var tmp = SkeletonAutoBuilder$forkCuts$lambda;
            var tmp$ret$7 = new sam$kotlin_Comparator$0_5(tmp);
            return sortedWith(destination_0, tmp$ret$7);
        }
        function tailBones($this, tree, root, torsoHeight, meshes) {
            var trunk = tree.trunk_1;
            var count = trunk.get_length_g42xv3_k$() > torsoHeight * 1.2 ? 4 : 3;
            var cuts = forkCuts($this, tree);
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = cuts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.first_1 < 0.08) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var rooted = destination;
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = cuts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                if (element_0.first_1 >= 0.08) {
                    destination_0.add_utx5q5_k$(element_0);
                }
            }
            var branched = destination_0;
            var tmp = listOf(0.0);
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(branched, 10));
            var _iterator__ex2g4s_1 = branched.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_1.next_20eer_k$();
                var tmp$ret$8 = item.first_1;
                destination_1.add_utx5q5_k$(tmp$ret$8);
            }
            var marks = plus_0(plus(tmp, destination_1), 1.0);
            var trunkEnds = mutableListOf([0.0]);
            var forkEnd = ArrayList_init_$Create$();
            var inductionVariable = 0;
            var last = marks.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var from = marks.get_c1px32_k$(i);
                    var to_0 = marks.get_c1px32_k$(i + 1 | 0);
                    var n = coerceAtLeast_0(convertToInt(CompatMath_instance.round_v5y6d4_k$(count * (to_0 - from))), 1);
                    if (n > 1) {
                        var this_0 = trunk.slice_dldh3m_k$(from, to_0).joints$default_z6tk5z_k$(n);
                        var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                        var _iterator__ex2g4s_2 = this_0.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                            var item_0 = _iterator__ex2g4s_2.next_20eer_k$();
                            var tmp$ret$11 = from + (to_0 - from) * item_0;
                            destination_2.add_utx5q5_k$(tmp$ret$11);
                        }
                        addAll(trunkEnds, destination_2);
                    }
                    trunkEnds.add_utx5q5_k$(to_0);
                    if (i < branched.get_size_woubt6_k$()) {
                        var element_1 = trunkEnds.get_size_woubt6_k$() - 2 | 0;
                        forkEnd.add_utx5q5_k$(element_1);
                    }
                } while (inductionVariable < last);
            var out = ArrayList_init_$Create$();
            var parent = 'body_lower';
            var inductionVariable_0 = 1;
            var last_0 = trunkEnds.get_size_woubt6_k$();
            if (inductionVariable_0 < last_0)
                do {
                    var i_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var head = i_0 === 1 ? root : trunk.at_tuoerx_k$(trunkEnds.get_c1px32_k$(i_0 - 1 | 0));
                    var tail = trunk.at_tuoerx_k$(trunkEnds.get_c1px32_k$(i_0));
                    var element_2 = new SkeletonBone('tail_' + i_0, SkeletonNames_instance.bone_2og26n_k$(BoneRole_TAIL_getInstance(), Side_NONE_getInstance(), i_0), parent, BoneRole_TAIL_getInstance(), Side_NONE_getInstance(), head.first_1, head.second_1, tail.first_1, tail.second_1, i_0 === 1 ? meshes : emptyList(), i_0, 1.0, VOID, true);
                    out.add_utx5q5_k$(element_2);
                    parent = 'tail_' + i_0;
                } while (inductionVariable_0 < last_0);
            var lobes = 0;
            var _iterator__ex2g4s_3 = rooted.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var fork = _iterator__ex2g4s_3.next_20eer_k$().component2_7eebsb_k$();
                lobes = lobes + 1 | 0;
                tailBones$lobe(trunk, out, lobes, fork, null, fork.line_1.at_tuoerx_k$(0.0));
            }
            var index = 0;
            var _iterator__ex2g4s_4 = branched.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_4.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var i_1 = checkIndexOverflow(_unary__edvuaz);
                var fork_0 = item_1.component2_7eebsb_k$();
                var parentBone = out.get_c1px32_k$(forkEnd.get_c1px32_k$(i_1));
                lobes = lobes + 1 | 0;
                tailBones$lobe(trunk, out, lobes, fork_0, parentBone, to(parentBone.tailX_1, parentBone.tailY_1));
            }
            return out;
        }
        function wingBones($this, tree, root, side, bind, direction) {
            var trunk = tree.trunk_1;
            var this_0 = first(side.name_1);
            var s = toString_0(this_0).toLowerCase();
            var tmp0 = forkCuts($this, tree);
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.first_1 >= 0.08) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var cuts = destination;
            var tmp = listOf(0.0);
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(cuts, 10));
            var _iterator__ex2g4s_0 = cuts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$8 = item.first_1;
                destination_0.add_utx5q5_k$(tmp$ret$8);
            }
            var marks = plus_0(plus(tmp, destination_0), 1.0);
            var out = ArrayList_init_$Create$();
            var parent = 'body_upper';
            var inductionVariable = 0;
            var last = marks.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var head = i === 0 ? root : trunk.at_tuoerx_k$(marks.get_c1px32_k$(i));
                    var tail = trunk.at_tuoerx_k$(marks.get_c1px32_k$(i + 1 | 0));
                    var id = i === 0 ? 'wing_' + s : 'wing_' + s + '_' + i;
                    var tmp_0 = SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_WING_getInstance(), side) + (i === 0 ? '' : ' ' + (i + 1 | 0));
                    var tmp_1 = parent;
                    var tmp_2 = BoneRole_WING_getInstance();
                    var tmp_3 = i === 0 ? bind : emptyList();
                    var tmp_4;
                    if (i === 0) {
                        tmp_4 = null;
                    }
                    else {
                        tmp_4 = 'ParamWing' + s.toUpperCase() + (i + 1 | 0);
                    }
                    var element_0 = new SkeletonBone(id, tmp_0, tmp_1, tmp_2, side, head.first_1, head.second_1, tail.first_1, tail.second_1, tmp_3, VOID, direction, tmp_4);
                    out.add_utx5q5_k$(element_0);
                    parent = id;
                } while (inductionVariable < last);
            var index = 0;
            var _iterator__ex2g4s_1 = cuts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_1.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var k = checkIndexOverflow(_unary__edvuaz);
                var fork = item_0.component2_7eebsb_k$();
                var up = out.get_c1px32_k$(k);
                var tip = fork.line_1.at_tuoerx_k$(1.0);
                var tmp_5 = 'wing_' + s + '_f' + (k + 1 | 0);
                var tmp_6 = SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_WING_getInstance(), side) + (' F' + (k + 1 | 0));
                var tmp_7 = BoneRole_WING_getInstance();
                var tmp_8 = emptyList();
                var tmp$ret$15 = s.toUpperCase();
                var element_1 = new SkeletonBone(tmp_5, tmp_6, up.id_1, tmp_7, side, up.tailX_1, up.tailY_1, tip.first_1, tip.second_1, tmp_8, VOID, direction, 'ParamWing' + tmp$ret$15 + 'F' + (k + 1 | 0));
                out.add_utx5q5_k$(element_1);
            }
            return out;
        }
        function Anatomy() {
        }
        protoOf(Anatomy).shoulder_1xh6b_k$ = function (point, centerX, shoulderY, torso, half, sign) {
            var out = coerceIn((point.first_1 - centerX) * sign, half * 0.55, half * 1.45);
            return to(centerX + out * sign, coerceIn(point.second_1, shoulderY - torso * 0.1, shoulderY + torso * 0.3));
        };
        protoOf(Anatomy).hip_y6ase_k$ = function (point, centerX, hipY, torso, sign, shoulderHalf) {
            var out = coerceIn((point.first_1 - centerX) * sign, shoulderHalf * 0.15, shoulderHalf * 0.95);
            return to(centerX + out * sign, coerceIn(point.second_1, hipY - torso * 0.05, hipY + torso * 0.35));
        };
        protoOf(Anatomy).symmetric_494rw7_k$ = function (joints, drawn, centerX) {
            var tmp0_elvis_lhs = joints.get_wei43m_k$(Side_LEFT_getInstance());
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return joints;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var left = tmp;
            var tmp1_elvis_lhs = joints.get_wei43m_k$(Side_RIGHT_getInstance());
            var tmp_0;
            if (tmp1_elvis_lhs == null) {
                return joints;
            }
            else {
                tmp_0 = tmp1_elvis_lhs;
            }
            var right = tmp_0;
            var a = left.first_1 - centerX;
            var b = centerX - right.first_1;
            if (a <= 1.0 || b <= 1.0)
                return joints;
            var tmp_1;
            var tmp_2 = Math.max(a, b);
            if (tmp_2 / Math.min(a, b) <= 1.5) {
                var x = left.second_1 - right.second_1;
                tmp_1 = Math.abs(x) <= 0.2 * (a + b);
            }
            else {
                tmp_1 = false;
            }
            if (tmp_1)
                return joints;
            var tmp_3;
            if (drawn.contains_aljjnj_k$(Side_LEFT_getInstance()) && !drawn.contains_aljjnj_k$(Side_RIGHT_getInstance())) {
                tmp_3 = true;
            }
            else if (drawn.contains_aljjnj_k$(Side_RIGHT_getInstance()) && !drawn.contains_aljjnj_k$(Side_LEFT_getInstance())) {
                tmp_3 = false;
            }
            else {
                var x_0 = a - (a + b) / 2;
                var tmp_4 = Math.abs(x_0);
                var x_1 = b - (a + b) / 2;
                tmp_3 = tmp_4 <= Math.abs(x_1);
            }
            var trustLeft = tmp_3;
            var x_2 = trustLeft ? a : b;
            var y = trustLeft ? left.second_1 : right.second_1;
            return mapOf([to(Side_LEFT_getInstance(), to(centerX + x_2, y)), to(Side_RIGHT_getInstance(), to(centerX - x_2, y))]);
        };
        protoOf(Anatomy).hinge_64h7ve_k$ = function (root, joint, end, low, high) {
            var tmp0 = joint.first_1 - root.first_1;
            var y = joint.second_1 - root.second_1;
            var upper = hypot(tmp0, y);
            var tmp0_0 = end.first_1 - joint.first_1;
            var y_0 = end.second_1 - joint.second_1;
            var lower = hypot(tmp0_0, y_0);
            if (upper + lower < 1.0)
                return false;
            var containsArg = upper / (upper + lower);
            if (!(low <= containsArg ? containsArg <= high : false))
                return false;
            var cos = ((joint.first_1 - root.first_1) * (end.first_1 - joint.first_1) + (joint.second_1 - root.second_1) * (end.second_1 - joint.second_1)) / coerceAtLeast(upper * lower, 0.001);
            return cos > -0.87;
        };
        var Anatomy_instance;
        function Anatomy_getInstance() {
            return Anatomy_instance;
        }
        function Medial(points, reach, widths) {
            reach = reach === VOID ? null : reach;
            widths = widths === VOID ? null : widths;
            this.points_1 = points;
            this.reach_1 = reach;
            this.widths_1 = widths;
            var tmp = this;
            var this_0 = new Float64Array(this.points_1.get_size_woubt6_k$());
            var inductionVariable = 1;
            var last = this.points_1.get_size_woubt6_k$();
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp_0 = this_0[i - 1 | 0];
                    var tmp0 = this.points_1.get_c1px32_k$(i).first_1 - this.points_1.get_c1px32_k$(i - 1 | 0).first_1;
                    var y = this.points_1.get_c1px32_k$(i).second_1 - this.points_1.get_c1px32_k$(i - 1 | 0).second_1;
                    this_0[i] = tmp_0 + hypot(tmp0, y);
                } while (inductionVariable < last);
            tmp.cumulative_1 = this_0;
        }
        protoOf(Medial).get_length_g42xv3_k$ = function () {
            return last_0(this.cumulative_1);
        };
        protoOf(Medial).pointAtReach_49m0ui_k$ = function (distance) {
            return this.at_tuoerx_k$(this.fractionAtReach_lxikdk_k$(distance));
        };
        protoOf(Medial).fractionAtReach_lxikdk_k$ = function (distance) {
            var tmp0_elvis_lhs = this.reach_1;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return coerceIn_1(distance / coerceAtLeast_1(last_0(this.cumulative_1), 1.0E-6), 0.0, 1.0);
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var r = tmp;
            if (last_0(this.cumulative_1) <= 0.0)
                return 0.0;
            var tmp0 = until(1, r.get_size_woubt6_k$());
            var tmp$ret$0;
            $l$block: {
                var inductionVariable = tmp0.first_1;
                var last = tmp0.last_1;
                if (inductionVariable <= last)
                    do {
                        var element = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = element;
                        if (r.get_c1px32_k$(it) >= distance) {
                            tmp$ret$0 = element;
                            break $l$block;
                        }
                    } while (!(element === last));
                tmp$ret$0 = null;
            }
            var tmp1_elvis_lhs = tmp$ret$0;
            var tmp_0;
            if (tmp1_elvis_lhs == null) {
                return 1.0;
            }
            else {
                tmp_0 = tmp1_elvis_lhs;
            }
            var i = tmp_0;
            var span = r.get_c1px32_k$(i) - r.get_c1px32_k$(i - 1 | 0);
            var t = span <= 1.0E-9 ? 0.0 : coerceIn_1((distance - r.get_c1px32_k$(i - 1 | 0)) / span, 0.0, 1.0);
            return (this.cumulative_1[i - 1 | 0] + (this.cumulative_1[i] - this.cumulative_1[i - 1 | 0]) * t) / last_0(this.cumulative_1);
        };
        protoOf(Medial).slice_dldh3m_k$ = function (from, to) {
            var a = coerceIn_1(from, 0.0, 1.0);
            var b = coerceIn_1(to, a, 1.0);
            var total = last_0(this.cumulative_1);
            var tmp0 = get_indices(this.points_1);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var it = element;
                    if (this.cumulative_1[it] > a * total + 1.0E-6 && this.cumulative_1[it] < b * total - 1.0E-6) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var inner = destination;
            var tmp = listOf(this.at_tuoerx_k$(a));
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(inner, 10));
            var _iterator__ex2g4s = inner.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$5 = this.points_1.get_c1px32_k$(item);
                destination_0.add_utx5q5_k$(tmp$ret$5);
            }
            var picked = plus_0(plus(tmp, destination_0), this.at_tuoerx_k$(b));
            var tmp0_safe_receiver = this.widths_1;
            var tmp_0;
            if (tmp0_safe_receiver == null) {
                tmp_0 = null;
            }
            else {
                var tmp_1 = listOf(this.widthAt_2eujyl_k$(a));
                var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(inner, 10));
                var _iterator__ex2g4s_0 = inner.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                    var tmp$ret$10 = tmp0_safe_receiver.get_c1px32_k$(item_0);
                    destination_1.add_utx5q5_k$(tmp$ret$10);
                }
                tmp_0 = plus_0(plus(tmp_1, destination_1), this.widthAt_2eujyl_k$(b));
            }
            var w = tmp_0;
            return new Medial(picked, null, w);
        };
        protoOf(Medial).medianWidth_6rd9zw_k$ = function () {
            var tmp0_elvis_lhs = this.widths_1;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return 0.0;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var w = tmp;
            if (w.get_size_woubt6_k$() < 3)
                return 0.0;
            var it = sorted(w.subList_xle3r2_k$(w.get_size_woubt6_k$() / 5 | 0, coerceAtLeast_0(imul(w.get_size_woubt6_k$(), 4) / 5 | 0, (w.get_size_woubt6_k$() / 5 | 0) + 1 | 0)));
            return it.get_c1px32_k$(it.get_size_woubt6_k$() / 2 | 0);
        };
        protoOf(Medial).snap_yb045u_k$ = function (x, y, limit) {
            var slices = this.points_1.get_size_woubt6_k$() - 2 | 0;
            if (slices < 3)
                return null;
            var tmp0 = numberRangeToNumber(1, slices);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var it = element;
                    if (it > slices * 0.1 && it <= slices * 0.5 + 1) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var tmp;
            if (destination.isEmpty_y1axqb_k$()) {
                tmp = listOf_0([1, 2]);
            }
            else {
                tmp = destination;
            }
            var inner = tmp;
            var sum = 0;
            var _iterator__ex2g4s = inner.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s.next_20eer_k$();
                var tmp_0 = sum;
                sum = tmp_0 + this.points_1.get_c1px32_k$(element_0).first_1;
            }
            var mx = sum / inner.get_size_woubt6_k$();
            var sum_0 = 0;
            var _iterator__ex2g4s_0 = inner.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp_1 = sum_0;
                sum_0 = tmp_1 + this.points_1.get_c1px32_k$(element_1).second_1;
            }
            var my = sum_0 / inner.get_size_woubt6_k$();
            var sxx = 0.0;
            var sxy = 0.0;
            var syy = 0.0;
            var _iterator__ex2g4s_1 = inner.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var i = _iterator__ex2g4s_1.next_20eer_k$();
                var dx = this.points_1.get_c1px32_k$(i).first_1 - mx;
                var dy = this.points_1.get_c1px32_k$(i).second_1 - my;
                sxx = sxx + dx * dx;
                sxy = sxy + dx * dy;
                syy = syy + dy * dy;
            }
            var angle = 0.5 * CompatMath_instance.atan2_wd7tua_k$(2 * sxy, sxx - syy);
            var ux = CompatMath_instance.cos_dqrsrj_k$(angle);
            var uy = CompatMath_instance.sin_yoq2em_k$(angle);
            var along = (x - mx) * ux + (y - my) * uy;
            var fx = mx + ux * along;
            var fy = my + uy * along;
            var a = this.medianWidth_6rd9zw_k$() * 0.45;
            var reach = Math.min(a, limit);
            var tmp_2;
            var tmp0_0 = x - fx;
            var y_0 = y - fy;
            if (hypot(tmp0_0, y_0) > reach) {
                tmp_2 = null;
            }
            else {
                tmp_2 = to(fx, fy);
            }
            return tmp_2;
        };
        protoOf(Medial).widthAt_2eujyl_k$ = function (fraction) {
            var tmp0_elvis_lhs = this.widths_1;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return 0.0;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var w = tmp;
            if (this.points_1.get_size_woubt6_k$() === 1 || last_0(this.cumulative_1) <= 0.0)
                return first_0(w);
            var target = coerceIn_1(fraction, 0.0, 1.0) * last_0(this.cumulative_1);
            var tmp0 = until(1, this.points_1.get_size_woubt6_k$());
            var tmp$ret$0;
            $l$block: {
                var inductionVariable = tmp0.first_1;
                var last = tmp0.last_1;
                if (inductionVariable <= last)
                    do {
                        var element = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = element;
                        if (this.cumulative_1[it] >= target) {
                            tmp$ret$0 = element;
                            break $l$block;
                        }
                    } while (!(element === last));
                tmp$ret$0 = null;
            }
            var tmp1_elvis_lhs = tmp$ret$0;
            var i = tmp1_elvis_lhs == null ? this.points_1.get_size_woubt6_k$() - 1 | 0 : tmp1_elvis_lhs;
            var span = this.cumulative_1[i] - this.cumulative_1[i - 1 | 0];
            var t = span <= 0.0 ? 0.0 : (target - this.cumulative_1[i - 1 | 0]) / span;
            return w.get_c1px32_k$(i - 1 | 0) + (w.get_c1px32_k$(i) - w.get_c1px32_k$(i - 1 | 0)) * t;
        };
        protoOf(Medial).at_tuoerx_k$ = function (fraction) {
            if (this.points_1.get_size_woubt6_k$() === 1 || last_0(this.cumulative_1) <= 0.0)
                return first_0(this.points_1);
            var target = coerceIn_1(fraction, 0.0, 1.0) * last_0(this.cumulative_1);
            var tmp0 = until(1, this.points_1.get_size_woubt6_k$());
            var tmp$ret$0;
            $l$block: {
                var inductionVariable = tmp0.first_1;
                var last = tmp0.last_1;
                if (inductionVariable <= last)
                    do {
                        var element = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = element;
                        if (this.cumulative_1[it] >= target) {
                            tmp$ret$0 = element;
                            break $l$block;
                        }
                    } while (!(element === last));
                tmp$ret$0 = null;
            }
            var tmp0_elvis_lhs = tmp$ret$0;
            var i = tmp0_elvis_lhs == null ? this.points_1.get_size_woubt6_k$() - 1 | 0 : tmp0_elvis_lhs;
            var span = this.cumulative_1[i] - this.cumulative_1[i - 1 | 0];
            var t = span <= 0.0 ? 0.0 : (target - this.cumulative_1[i - 1 | 0]) / span;
            return to(this.points_1.get_c1px32_k$(i - 1 | 0).first_1 + (this.points_1.get_c1px32_k$(i).first_1 - this.points_1.get_c1px32_k$(i - 1 | 0).first_1) * t, this.points_1.get_c1px32_k$(i - 1 | 0).second_1 + (this.points_1.get_c1px32_k$(i).second_1 - this.points_1.get_c1px32_k$(i - 1 | 0).second_1) * t);
        };
        protoOf(Medial).joints_qefawh_k$ = function (count, tolerance, shortest) {
            var total = last_0(this.cumulative_1);
            var this_0 = until(1, count);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable = this_0.first_1;
            var last = this_0.last_1;
            if (inductionVariable <= last)
                do {
                    var item = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp$ret$2 = item / count;
                    destination.add_utx5q5_k$(tmp$ret$2);
                } while (!(item === last));
            var even = destination;
            if (count < 2 || total <= 0.0 || this.points_1.get_size_woubt6_k$() < 3)
                return even;
            var tmp0 = until(1, this.points_1.get_size_woubt6_k$() - 1 | 0);
            var destination_0 = ArrayList_init_$Create$();
            var inductionVariable_0 = tmp0.first_1;
            var last_1 = tmp0.last_1;
            if (inductionVariable_0 <= last_1)
                do {
                    var element = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var it = element;
                    var containsUpper = 1 - shortest;
                    var containsArg = this.cumulative_1[it] / total;
                    if (shortest <= containsArg ? containsArg <= containsUpper : false) {
                        destination_0.add_utx5q5_k$(element);
                    }
                } while (!(element === last_1));
            var candidates = destination_0;
            var best = { _v: null };
            var bestCost = { _v: to(1.7976931348623157E308, 1.7976931348623157E308) };
            joints$visit(count, this, total, shortest, tolerance, bestCost, best, candidates, emptyList());
            var tmp0_elvis_lhs = best._v;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return even;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var joints = tmp;
            var tmp0_0 = plus_0(plus(listOf(0.0), even), 1.0);
            var tmp$ret$6;
            $l$block: {
                var iterator = tmp0_0.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$6 = emptyList();
                    break $l$block;
                }
                var result = ArrayList_init_$Create$();
                var current = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$()) {
                    var next = iterator.next_20eer_k$();
                    var a = current;
                    var tmp$ret$8 = chordDeviation(this, a, next);
                    result.add_utx5q5_k$(tmp$ret$8);
                    current = next;
                }
                tmp$ret$6 = result;
            }
            if (max_1(tmp$ret$6) <= tolerance)
                return even;
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(joints, 10));
            var _iterator__ex2g4s = joints.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$11 = this.cumulative_1[item_0] / total;
                destination_1.add_utx5q5_k$(tmp$ret$11);
            }
            return destination_1;
        };
        protoOf(Medial).joints$default_z6tk5z_k$ = function (count, tolerance, shortest, $super) {
            tolerance = tolerance === VOID ? 2.0 : tolerance;
            shortest = shortest === VOID ? 0.08 : shortest;
            return $super === VOID ? this.joints_qefawh_k$(count, tolerance, shortest) : $super.joints_qefawh_k$.call(this, count, tolerance, shortest);
        };
        protoOf(Medial).nearest_7b9zha_k$ = function (x, y) {
            var this_0 = numberRangeToNumber(0, 200);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable = this_0.first_1;
            var last = this_0.last_1;
            if (inductionVariable <= last)
                do {
                    var item = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp$ret$2 = item / 200.0;
                    destination.add_utx5q5_k$(tmp$ret$2);
                } while (!(item === last));
            var tmp$ret$3;
            $l$block: {
                var iterator = destination.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$();
                var minElem = iterator.next_20eer_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$3 = minElem;
                    break $l$block;
                }
                var f = minElem;
                var p = this.at_tuoerx_k$(f);
                var tmp0 = p.first_1 - x;
                var y_0 = p.second_1 - y;
                var minValue = hypot(tmp0, y_0);
                do {
                    var e = iterator.next_20eer_k$();
                    var p_0 = this.at_tuoerx_k$(e);
                    var tmp0_0 = p_0.first_1 - x;
                    var y_1 = p_0.second_1 - y;
                    var v = hypot(tmp0_0, y_1);
                    if (compareTo(minValue, v) > 0) {
                        minElem = e;
                        minValue = v;
                    }
                } while (iterator.hasNext_bitz1p_k$());
                tmp$ret$3 = minElem;
            }
            return tmp$ret$3;
        };
        protoOf(Medial).jointNear_p64sdw_k$ = function (low, high, fallback) {
            if (high <= low || last_0(this.cumulative_1) <= 0.0)
                return coerceIn_1(fallback, 0.0, 1.0);
            var reach = 0.12;
            var best = fallback;
            var bestScore = 0.0;
            var inductionVariable = 0;
            if (inductionVariable <= 60)
                $l$loop_0: do {
                    var step = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var f = low + (high - low) * step / 60.0;
                    var a = this.at_tuoerx_k$(f - reach);
                    var b = this.at_tuoerx_k$(f);
                    var c = this.at_tuoerx_k$(f + reach);
                    var ux = b.first_1 - a.first_1;
                    var uy = b.second_1 - a.second_1;
                    var vx = c.first_1 - b.first_1;
                    var vy = c.second_1 - b.second_1;
                    var lu = hypot(ux, uy);
                    var lv = hypot(vx, vy);
                    if (lu < 1.0E-6 || lv < 1.0E-6)
                        continue $l$loop_0;
                    var tmp = CompatMath_instance;
                    var x = coerceIn_1((ux * vx + uy * vy) / (lu * lv), -1.0, 1.0);
                    var tmp$ret$2 = Math.acos(x);
                    var bend = tmp.toDegrees_negxly_k$(tmp$ret$2);
                    if (bend < 20.0)
                        continue $l$loop_0;
                    var offset = (f - fallback) / 0.15;
                    var x_0 = -offset * offset;
                    var score = bend * Math.exp(x_0);
                    if (score > bestScore) {
                        bestScore = score;
                        best = f;
                    }
                } while (inductionVariable <= 60);
            return coerceIn_1(best, 0.0, 1.0);
        };
        function mean($this, points, indices) {
            var x = 0.0;
            var y = 0.0;
            var _iterator__ex2g4s = indices.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var i = _iterator__ex2g4s.next_20eer_k$();
                x = x + points[imul(i, 2)];
                y = y + points[imul(i, 2) + 1 | 0];
            }
            var n = coerceAtLeast_0(indices.get_size_woubt6_k$(), 1);
            return to(x / n, y / n);
        }
        function meanX($this, points) {
            var x = 0.0;
            var inductionVariable = 0;
            var last = points.length / 2 | 0;
            if (inductionVariable < last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    x = x + points[imul(i, 2)];
                } while (inductionVariable < last);
            return x / coerceAtLeast_0(points.length / 2 | 0, 1);
        }
        function concat($this, arrays) {
            var sum = 0;
            var _iterator__ex2g4s = arrays.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var tmp = sum;
                sum = tmp + element.length | 0;
            }
            var tmp$ret$0 = sum;
            var out = new Float32Array(tmp$ret$0);
            var offset = 0;
            var _iterator__ex2g4s_0 = arrays.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var a = _iterator__ex2g4s_0.next_20eer_k$();
                var destinationOffset = offset;
                var endIndex = a.length;
                var tmp_0 = a;
                arrayCopy(tmp_0, out, destinationOffset, 0, endIndex);
                offset = offset + a.length | 0;
            }
            return out;
        }
        function sam$kotlin_Comparator$0_4(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_4).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_4).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_4).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_4).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_4).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function sam$kotlin_Comparator$0_5(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_5).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_5).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_5).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_5).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_5).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function buildPortable$tagged($all, tag) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = $all.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.layer_1.semantic_1.tag_1.equals(tag)) {
                    destination.add_utx5q5_k$(element);
                }
            }
            return destination;
        }
        function buildPortable$anchor(bones, id, parent, role, hx, hy, tx, ty, meshes) {
            var element = new SkeletonBone(id, SkeletonNames_instance.bone$default_6c8o1i_k$(role, Side_NONE_getInstance()), parent, role, Side_NONE_getInstance(), hx, hy, tx, ty, meshes);
            bones.add_utx5q5_k$(element);
        }
        function buildPortable$direction(centerX, x) {
            return x < centerX ? 1.0 : -1.0;
        }
        function buildPortable$bySide(body, $all, tag) {
            var bind = HashMap_init_$Create$();
            var fit = HashMap_init_$Create$();
            var parts = buildPortable$tagged($all, tag);
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = parts.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.get_placesJoints_t1xhb2_k$()) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var tmp;
            if (destination.isEmpty_y1axqb_k$()) {
                tmp = parts;
            }
            else {
                tmp = destination;
            }
            var placing = tmp;
            var _iterator__ex2g4s_0 = parts.iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var part = _iterator__ex2g4s_0.next_20eer_k$();
                if (body.straddles_5ts32t_k$(part))
                    continue $l$loop;
                var key = body.sideOf_7zvccx_k$(part);
                var value = bind.get_wei43m_k$(key);
                var tmp_0;
                if (value == null) {
                    var answer = ArrayList_init_$Create$();
                    bind.put_4fpzoq_k$(key, answer);
                    tmp_0 = answer;
                }
                else {
                    tmp_0 = value;
                }
                var tmp0 = tmp_0;
                var element_0 = part.drawableId_1;
                tmp0.add_utx5q5_k$(element_0);
            }
            var _iterator__ex2g4s_1 = placing.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var part_0 = _iterator__ex2g4s_1.next_20eer_k$();
                if (body.straddles_5ts32t_k$(part_0)) {
                    var _iterator__ex2g4s_2 = listOf_0([Side_LEFT_getInstance(), Side_RIGHT_getInstance()]).iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                        var side = _iterator__ex2g4s_2.next_20eer_k$();
                        var this_0 = body.half_d4azvd_k$(part_0, side);
                        var tmp_1;
                        if (this_0.length >= 6) {
                            tmp_1 = this_0;
                        }
                        else {
                            tmp_1 = null;
                        }
                        var tmp0_safe_receiver = tmp_1;
                        if (tmp0_safe_receiver == null)
                            null;
                        else {
                            var value_0 = fit.get_wei43m_k$(side);
                            var tmp_2;
                            if (value_0 == null) {
                                var answer_0 = ArrayList_init_$Create$();
                                fit.put_4fpzoq_k$(side, answer_0);
                                tmp_2 = answer_0;
                            }
                            else {
                                tmp_2 = value_0;
                            }
                            var tmp0_0 = tmp_2;
                            var element_1 = to(tmp0_safe_receiver, new Int32Array(0));
                            tmp0_0.add_utx5q5_k$(element_1);
                        }
                    }
                }
                else {
                    var key_0 = body.sideOf_7zvccx_k$(part_0);
                    var value_1 = fit.get_wei43m_k$(key_0);
                    var tmp_3;
                    if (value_1 == null) {
                        var answer_1 = ArrayList_init_$Create$();
                        fit.put_4fpzoq_k$(key_0, answer_1);
                        tmp_3 = answer_1;
                    }
                    else {
                        tmp_3 = value_1;
                    }
                    var tmp0_1 = tmp_3;
                    var element_2 = to(part_0.points_1, part_0.indices_1);
                    tmp0_1.add_utx5q5_k$(element_2);
                }
            }
            var this_1 = sorted(plus_1(bind.get_keys_wop4xp_k$(), fit.get_keys_wop4xp_k$()));
            var result = LinkedHashMap_init_$Create$_0(coerceAtLeast_0(mapCapacity(collectionSizeOrDefault(this_1, 10)), 16));
            var _iterator__ex2g4s_3 = this_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var element_3 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp0_elvis_lhs = bind.get_wei43m_k$(element_3);
                var tmp_4 = tmp0_elvis_lhs == null ? emptyList() : tmp0_elvis_lhs;
                var tmp0_elvis_lhs_0 = fit.get_wei43m_k$(element_3);
                var tmp$ret$25 = tmp0_elvis_lhs_0 == null ? emptyList() : tmp0_elvis_lhs_0;
                var tmp$ret$23 = new SideParts(tmp_4, tmp$ret$25);
                result.put_4fpzoq_k$(element_3, tmp$ret$23);
            }
            return result;
        }
        function SkeletonAutoBuilder$buildPortable$lambda($footPoints, $from) {
            return function (a, b) {
                var tmp0 = $footPoints[imul(b, 2)] - $from.first_1;
                var y = $footPoints[imul(b, 2) + 1 | 0] - $from.second_1;
                var tmp = hypot(tmp0, y);
                var tmp0_0 = $footPoints[imul(a, 2)] - $from.first_1;
                var y_0 = $footPoints[imul(a, 2) + 1 | 0] - $from.second_1;
                var tmp$ret$3 = hypot(tmp0_0, y_0);
                return compareValues(tmp, tmp$ret$3);
            };
        }
        function SkeletonAutoBuilder$forkCuts$lambda(a, b) {
            var tmp = a.first_1;
            var tmp$ret$2 = b.first_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function tailBones$lobe(trunk, out, k, fork, parentBone, from) {
            var n = fork.line_1.get_length_g42xv3_k$() > trunk.get_length_g42xv3_k$() * 0.35 ? 2 : 1;
            var ends = plus_0(plus(listOf(0.0), n > 1 ? fork.line_1.joints$default_z6tk5z_k$(n) : emptyList()), 1.0);
            var tmp1_elvis_lhs = parentBone == null ? null : parentBone.id_1;
            var up = tmp1_elvis_lhs == null ? 'body_lower' : tmp1_elvis_lhs;
            var tmp3_elvis_lhs = parentBone == null ? null : parentBone.chainIndex_1;
            var base = tmp3_elvis_lhs == null ? 0 : tmp3_elvis_lhs;
            var inductionVariable = 1;
            if (inductionVariable <= n)
                do {
                    var j = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var head = j === 1 ? from : fork.line_1.at_tuoerx_k$(ends.get_c1px32_k$(j - 1 | 0));
                    var tail = fork.line_1.at_tuoerx_k$(ends.get_c1px32_k$(j));
                    var index = base + j | 0;
                    var id = 'tail_f' + k + '_' + j;
                    var element = new SkeletonBone(id, SkeletonNames_instance.bone_2og26n_k$(BoneRole_TAIL_getInstance(), Side_NONE_getInstance(), index) + (' F' + k), up, BoneRole_TAIL_getInstance(), Side_NONE_getInstance(), head.first_1, head.second_1, tail.first_1, tail.second_1, emptyList(), index, 1.0, 'ParamTail' + index + 'F' + k, true);
                    out.add_utx5q5_k$(element);
                    up = id;
                } while (!(j === n));
        }
        function SkeletonAutoBuilder() {
            SkeletonAutoBuilder_instance = this;
            this.UPPER_BODY_1 = 'body_upper';
            this.LOWER_BODY_1 = 'body_lower';
            this.HEAD_1 = 'head';
            this.limbTags_1 = setOf([SemanticTag_HANDWEAR_getInstance(), SemanticTag_LEGWEAR_getInstance(), SemanticTag_FOOTWEAR_getInstance(), SemanticTag_TAIL_getInstance(), SemanticTag_WINGS_getInstance()]);
            this.UPPER_ARM_1 = 1.0;
            this.FOREARM_1 = 0.85;
            this.HAND_1 = 0.55;
            this.FOLD_RATIO_1 = 1.25;
            this.MIN_BEND_DEGREES_1 = 20.0;
            this.FORK_MARGIN_1 = 0.08;
        }
        protoOf(SkeletonAutoBuilder).buildPortable_x7scse_k$ = function (analysis, all, head) {
            var body = Companion_instance_2.of_5mbjg1_k$(analysis, all);
            var centerX = body.centerX_1;
            var shoulderY = body.shoulderY_1;
            var hipY = body.hipY_1;
            var torsoHeight = body.get_torsoHeight_kczey7_k$();
            var bones = ArrayList_init_$Create$();
            var tmp = BoneRole_UPPER_BODY_getInstance();
            var this_0 = plus(plus(buildPortable$tagged(all, SemanticTag_TOPWEAR_getInstance()), buildPortable$tagged(all, SemanticTag_NECKWEAR_getInstance())), buildPortable$tagged(all, SemanticTag_NECK_getInstance()));
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$3 = item.drawableId_1;
                destination.add_utx5q5_k$(tmp$ret$3);
            }
            buildPortable$anchor(bones, 'body_upper', null, tmp, centerX, hipY, centerX, shoulderY, destination);
            var tmp_0 = BoneRole_LOWER_BODY_getInstance();
            var tmp_1 = hipY + torsoHeight * 0.35;
            var this_1 = buildPortable$tagged(all, SemanticTag_BOTTOMWEAR_getInstance());
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var _iterator__ex2g4s_0 = this_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$6 = item_0.drawableId_1;
                destination_0.add_utx5q5_k$(tmp$ret$6);
            }
            buildPortable$anchor(bones, 'body_lower', null, tmp_0, centerX, hipY, centerX, tmp_1, destination_0);
            var pivotX = head[0];
            var pivotY = head[1];
            var crownX = head[2];
            var crownY = head[3];
            buildPortable$anchor(bones, 'head', 'body_upper', BoneRole_HEAD_getInstance(), pivotX, pivotY, crownX, crownY, emptyList());
            var this_2 = buildPortable$bySide(body, all, SemanticTag_HANDWEAR_getInstance());
            var result = LinkedHashMap_init_$Create$();
            var _iterator__ex2g4s_1 = this_2.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var entry = _iterator__ex2g4s_1.next_20eer_k$();
                if (!entry.get_value_j01efc_k$().fit_1.isEmpty_y1axqb_k$()) {
                    result.put_4fpzoq_k$(entry.get_key_18j28a_k$(), entry.get_value_j01efc_k$());
                }
            }
            var destination_1 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_2 = result.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s_2.next_20eer_k$();
                var side = element.get_key_18j28a_k$();
                var arm = element.get_value_j01efc_k$();
                var sign = side.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0;
                var hintX = centerX + sign * body.shoulderHalf_1;
                var hintY = shoulderY + torsoHeight * 0.08;
                var tmp0_safe_receiver = Companion_instance_3.of_vzyp8o_k$(arm.fit_1, hintX, hintY, torsoHeight * 0.3);
                var tmp_2;
                if (tmp0_safe_receiver == null) {
                    tmp_2 = null;
                }
                else {
                    tmp_2 = new Triple(side, arm, tmp0_safe_receiver);
                }
                var tmp0_safe_receiver_0 = tmp_2;
                if (tmp0_safe_receiver_0 == null)
                    null;
                else {
                    destination_1.add_utx5q5_k$(tmp0_safe_receiver_0);
                }
            }
            var arms = destination_1;
            var tmp_3 = Anatomy_instance;
            var capacity = coerceAtLeast_0(mapCapacity(collectionSizeOrDefault(arms, 10)), 16);
            var destination_2 = LinkedHashMap_init_$Create$_0(capacity);
            var _iterator__ex2g4s_3 = arms.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_3.next_20eer_k$();
                var side_0 = element_0.component1_7eebsc_k$();
                var found = element_0.component3_7eebsa_k$();
                var tmp_4 = Anatomy_instance;
                var tmp0_elvis_lhs = found.capRoot_94dz9w_k$();
                var pair = to(side_0, tmp_4.shoulder_1xh6b_k$(tmp0_elvis_lhs == null ? to(found.hintX_1, found.hintY_1) : tmp0_elvis_lhs, centerX, shoulderY, torsoHeight, body.shoulderHalf_1, side_0.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0));
                destination_2.put_4fpzoq_k$(pair.first_1, pair.second_1);
            }
            var tmp_5 = destination_2;
            var destination_3 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_4 = arms.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_4.next_20eer_k$();
                if (!(element_1.third_1.capRoot_94dz9w_k$() == null)) {
                    destination_3.add_utx5q5_k$(element_1);
                }
            }
            var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_3, 10));
            var _iterator__ex2g4s_5 = destination_3.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_5.next_20eer_k$();
                var tmp$ret$32 = item_1.first_1;
                destination_4.add_utx5q5_k$(tmp$ret$32);
            }
            var shoulders = tmp_3.symmetric_494rw7_k$(tmp_5, toSet(destination_4), centerX);
            var _iterator__ex2g4s_6 = arms.iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                var _destruct__k2r9zo = _iterator__ex2g4s_6.next_20eer_k$();
                var side_1 = _destruct__k2r9zo.component1_7eebsc_k$();
                var arm_0 = _destruct__k2r9zo.component2_7eebsb_k$();
                var found_0 = _destruct__k2r9zo.component3_7eebsa_k$();
                var capRoot = found_0.capRoot_94dz9w_k$();
                var root = getValue(shoulders, side_1);
                var tmp0_elvis_lhs_0 = found_0.trace$default_ol0apa_k$(root, !(capRoot == null) && equals(capRoot, root), false, VOID, true);
                var tmp_6;
                if (tmp0_elvis_lhs_0 == null) {
                    continue $l$loop;
                }
                else {
                    tmp_6 = tmp0_elvis_lhs_0;
                }
                var tree = tmp_6;
                var line = tree.trunk_1;
                var _destruct__k2r9zo_0 = line.at_tuoerx_k$(0.0);
                var sx = _destruct__k2r9zo_0.component1_7eebsc_k$();
                var sy = _destruct__k2r9zo_0.component2_7eebsb_k$();
                var total = 1.0 + 0.85 + 0.55;
                var tip = line.at_tuoerx_k$(1.0);
                var armPoints = tree.trunkVertices_1;
                var proportional = line.at_tuoerx_k$(1.0 / total);
                var tmp1_elvis_lhs = this.foldCorner_5wlv3h_k$(armPoints, sx, sy, tip.first_1, tip.second_1);
                var drawn = tmp1_elvis_lhs == null ? line.at_tuoerx_k$(line.jointNear_p64sdw_k$(0.28, 0.62, 1.0 / total)) : tmp1_elvis_lhs;
                var e = Anatomy_instance.hinge_64h7ve_k$(to(sx, sy), drawn, tip, 0.3, 0.6) ? drawn : proportional;
                var wristShare = 0.85 / (0.85 + 0.55);
                var w = to(e.first_1 + (tip.first_1 - e.first_1) * wristShare, e.second_1 + (tip.second_1 - e.second_1) * wristShare);
                var this_3 = first(side_1.name_1);
                var s = toString_0(this_3).toLowerCase();
                var dir = buildPortable$direction(centerX, sx);
                var element_2 = new SkeletonBone('arm_upper_' + s, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_UPPER_ARM_getInstance(), side_1), 'body_upper', BoneRole_UPPER_ARM_getInstance(), side_1, sx, sy, e.first_1, e.second_1, arm_0.bind_1, VOID, dir);
                bones.add_utx5q5_k$(element_2);
                var element_3 = new SkeletonBone('arm_fore_' + s, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_FOREARM_getInstance(), side_1), 'arm_upper_' + s, BoneRole_FOREARM_getInstance(), side_1, e.first_1, e.second_1, w.first_1, w.second_1, VOID, VOID, dir);
                bones.add_utx5q5_k$(element_3);
                var element_4 = new SkeletonBone('hand_' + s, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_HAND_getInstance(), side_1), 'arm_fore_' + s, BoneRole_HAND_getInstance(), side_1, w.first_1, w.second_1, tip.first_1, tip.second_1, VOID, VOID, dir);
                bones.add_utx5q5_k$(element_4);
            }
            var legs = buildPortable$bySide(body, all, SemanticTag_LEGWEAR_getInstance());
            var feet = buildPortable$bySide(body, all, SemanticTag_FOOTWEAR_getInstance());
            var result_0 = LinkedHashMap_init_$Create$();
            var _iterator__ex2g4s_7 = legs.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                var entry_0 = _iterator__ex2g4s_7.next_20eer_k$();
                if (!entry_0.get_value_j01efc_k$().fit_1.isEmpty_y1axqb_k$()) {
                    result_0.put_4fpzoq_k$(entry_0.get_key_18j28a_k$(), entry_0.get_value_j01efc_k$());
                }
            }
            var destination_5 = LinkedHashMap_init_$Create$_0(mapCapacity(result_0.get_size_woubt6_k$()));
            var _iterator__ex2g4s_8 = result_0.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                var element_5 = _iterator__ex2g4s_8.next_20eer_k$();
                var tmp_7 = element_5.get_key_18j28a_k$();
                var sd = element_5.get_key_18j28a_k$();
                var p = element_5.get_value_j01efc_k$();
                var tmp_8 = SkeletonAutoBuilder_getInstance();
                var this_4 = p.fit_1;
                var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_4, 10));
                var _iterator__ex2g4s_9 = this_4.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                    var item_2 = _iterator__ex2g4s_9.next_20eer_k$();
                    var tmp$ret$52 = item_2.first_1;
                    destination_6.add_utx5q5_k$(tmp$ret$52);
                }
                var pts = concat(tmp_8, destination_6);
                var this_5 = until(0, pts.length / 2 | 0);
                var destination_7 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_5, 10));
                var inductionVariable = this_5.first_1;
                var last = this_5.last_1;
                if (inductionVariable <= last)
                    do {
                        var item_3 = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = item_3;
                        var tmp$ret$55 = pts[imul(it, 2) + 1 | 0];
                        destination_7.add_utx5q5_k$(tmp$ret$55);
                    } while (!(item_3 === last));
                var ys = destination_7;
                var top = min(ys);
                var h = max(ys) - top;
                var tmp_9 = SkeletonAutoBuilder_getInstance();
                var tmp0 = until(0, pts.length / 2 | 0);
                var destination_8 = ArrayList_init_$Create$();
                var inductionVariable_0 = tmp0.first_1;
                var last_0 = tmp0.last_1;
                if (inductionVariable_0 <= last_0)
                    do {
                        var element_6 = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var it_0 = element_6;
                        if (pts[imul(it_0, 2) + 1 | 0] <= top + h * 0.15) {
                            destination_8.add_utx5q5_k$(element_6);
                        }
                    } while (!(element_6 === last_0));
                var tx = mean(tmp_9, pts, destination_8).first_1;
                var hx = tx + (centerX - tx) * 0.1;
                var tmp$ret$47 = (hx - centerX) * (sd.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0);
                destination_5.put_4fpzoq_k$(tmp_7, tmp$ret$47);
            }
            var legTopOffset = destination_5;
            var _iterator__ex2g4s_10 = listOf_0([Side_LEFT_getInstance(), Side_RIGHT_getInstance()]).iterator_jk1svi_k$();
            $l$loop_2: while (_iterator__ex2g4s_10.hasNext_bitz1p_k$()) {
                var side_2 = _iterator__ex2g4s_10.next_20eer_k$();
                var tmp2_safe_receiver = legs.get_wei43m_k$(side_2);
                var tmp_10;
                if (tmp2_safe_receiver == null) {
                    tmp_10 = null;
                }
                else {
                    var tmp_11;
                    if (!tmp2_safe_receiver.fit_1.isEmpty_y1axqb_k$()) {
                        tmp_11 = tmp2_safe_receiver;
                    }
                    else {
                        tmp_11 = null;
                    }
                    tmp_10 = tmp_11;
                }
                var leg = tmp_10;
                var tmp3_safe_receiver = feet.get_wei43m_k$(side_2);
                var tmp_12;
                if (tmp3_safe_receiver == null) {
                    tmp_12 = null;
                }
                else {
                    var tmp_13;
                    if (!tmp3_safe_receiver.fit_1.isEmpty_y1axqb_k$()) {
                        tmp_13 = tmp3_safe_receiver;
                    }
                    else {
                        tmp_13 = null;
                    }
                    tmp_12 = tmp_13;
                }
                var foot = tmp_12;
                if (leg == null && foot == null)
                    continue $l$loop_2;
                var this_6 = first(side_2.name_1);
                var s_0 = toString_0(this_6).toLowerCase();
                var parent = 'body_lower';
                var ankle = null;
                var tmp_14;
                if (foot == null) {
                    tmp_14 = null;
                }
                else {
                    var tmp_15 = SkeletonAutoBuilder_getInstance();
                    var this_7 = foot.fit_1;
                    var destination_9 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_7, 10));
                    var _iterator__ex2g4s_11 = this_7.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_11.hasNext_bitz1p_k$()) {
                        var item_4 = _iterator__ex2g4s_11.next_20eer_k$();
                        var tmp$ret$72 = item_4.first_1;
                        destination_9.add_utx5q5_k$(tmp$ret$72);
                    }
                    tmp_14 = concat(tmp_15, destination_9);
                }
                var footPoints = tmp_14;
                var tmp_16;
                if (footPoints == null) {
                    tmp_16 = null;
                }
                else {
                    var this_8 = until(0, footPoints.length / 2 | 0);
                    var destination_10 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_8, 10));
                    var inductionVariable_1 = this_8.first_1;
                    var last_1 = this_8.last_1;
                    if (inductionVariable_1 <= last_1)
                        do {
                            var item_5 = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var it_1 = item_5;
                            var tmp$ret$77 = footPoints[imul(it_1, 2) + 1 | 0];
                            destination_10.add_utx5q5_k$(tmp$ret$77);
                        } while (!(item_5 === last_1));
                    var ys_0 = destination_10;
                    var top_0 = min(ys_0);
                    var height = max(ys_0) - top_0;
                    var tmp_17 = SkeletonAutoBuilder_getInstance();
                    var tmp0_0 = until(0, footPoints.length / 2 | 0);
                    var destination_11 = ArrayList_init_$Create$();
                    var inductionVariable_2 = tmp0_0.first_1;
                    var last_2 = tmp0_0.last_1;
                    if (inductionVariable_2 <= last_2)
                        do {
                            var element_7 = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var it_2 = element_7;
                            if (footPoints[imul(it_2, 2) + 1 | 0] <= top_0 + height * 0.3) {
                                destination_11.add_utx5q5_k$(element_7);
                            }
                        } while (!(element_7 === last_2));
                    tmp_16 = mean(tmp_17, footPoints, destination_11);
                }
                var shoeMouth = tmp_16;
                if (!(leg == null)) {
                    var this_9 = leg.fit_1;
                    var destination_12 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_9, 10));
                    var _iterator__ex2g4s_12 = this_9.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_12.hasNext_bitz1p_k$()) {
                        var item_6 = _iterator__ex2g4s_12.next_20eer_k$();
                        var tmp$ret$83 = item_6.first_1;
                        destination_12.add_utx5q5_k$(tmp$ret$83);
                    }
                    var legPoints = concat(this, destination_12);
                    var this_10 = until(0, legPoints.length / 2 | 0);
                    var destination_13 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_10, 10));
                    var inductionVariable_3 = this_10.first_1;
                    var last_3 = this_10.last_1;
                    if (inductionVariable_3 <= last_3)
                        do {
                            var item_7 = inductionVariable_3;
                            inductionVariable_3 = inductionVariable_3 + 1 | 0;
                            var it_3 = item_7;
                            var tmp$ret$86 = legPoints[imul(it_3, 2) + 1 | 0];
                            destination_13.add_utx5q5_k$(tmp$ret$86);
                        } while (!(item_7 === last_3));
                    var ys_1 = destination_13;
                    var legTop = min(ys_1);
                    var legHeight = max(ys_1) - legTop;
                    var tmp0_1 = until(0, legPoints.length / 2 | 0);
                    var destination_14 = ArrayList_init_$Create$();
                    var inductionVariable_4 = tmp0_1.first_1;
                    var last_4 = tmp0_1.last_1;
                    if (inductionVariable_4 <= last_4)
                        do {
                            var element_8 = inductionVariable_4;
                            inductionVariable_4 = inductionVariable_4 + 1 | 0;
                            var it_4 = element_8;
                            if (legPoints[imul(it_4, 2) + 1 | 0] <= legTop + legHeight * 0.15) {
                                destination_14.add_utx5q5_k$(element_8);
                            }
                        } while (!(element_8 === last_4));
                    var topX = mean(this, legPoints, destination_14).first_1;
                    var hintY_0 = hipY + torsoHeight * 0.12;
                    var hintX_0 = topX + (centerX - topX) * 0.1;
                    var own = (hintX_0 - centerX) * (side_2.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0);
                    var destination_15 = LinkedHashMap_init_$Create$();
                    var _iterator__ex2g4s_13 = legs.get_entries_p20ztl_k$().iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_13.hasNext_bitz1p_k$()) {
                        var element_9 = _iterator__ex2g4s_13.next_20eer_k$();
                        var p_0 = element_9.get_value_j01efc_k$();
                        if (!p_0.fit_1.isEmpty_y1axqb_k$()) {
                            destination_15.put_4fpzoq_k$(element_9.get_key_18j28a_k$(), element_9.get_value_j01efc_k$());
                        }
                    }
                    var tmp0_2 = destination_15.get_keys_wop4xp_k$();
                    var destination_16 = ArrayList_init_$Create$();
                    var _iterator__ex2g4s_14 = tmp0_2.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_14.hasNext_bitz1p_k$()) {
                        var element_10 = _iterator__ex2g4s_14.next_20eer_k$();
                        var tmp0_safe_receiver_1 = legTopOffset.get_wei43m_k$(element_10);
                        if (tmp0_safe_receiver_1 == null)
                            null;
                        else {
                            destination_16.add_utx5q5_k$(tmp0_safe_receiver_1);
                        }
                    }
                    var tmp_18;
                    if (destination_16.get_size_woubt6_k$() === 2) {
                        tmp_18 = destination_16;
                    }
                    else {
                        tmp_18 = null;
                    }
                    var tmp0_safe_receiver_2 = tmp_18;
                    var tmp1_safe_receiver = tmp0_safe_receiver_2 == null ? null : average(tmp0_safe_receiver_2);
                    var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : tmp1_safe_receiver;
                    var hipOut = tmp2_elvis_lhs == null ? own : tmp2_elvis_lhs;
                    var tmp6_elvis_lhs = Companion_instance_3.of_vzyp8o_k$(leg.fit_1, hintX_0, hintY_0, torsoHeight * 0.5);
                    var tmp_19;
                    if (tmp6_elvis_lhs == null) {
                        continue $l$loop_2;
                    }
                    else {
                        tmp_19 = tmp6_elvis_lhs;
                    }
                    var found_1 = tmp_19;
                    var tmp7_safe_receiver = found_1.cap_1;
                    var tmp_20;
                    if (tmp7_safe_receiver == null) {
                        tmp_20 = null;
                    }
                    else {
                        var tmp_21;
                        if (found_1.get_elongated_9g9k5m_k$()) {
                            tmp_21 = tmp7_safe_receiver;
                        }
                        else {
                            tmp_21 = null;
                        }
                        tmp_20 = tmp_21;
                    }
                    var cap = tmp_20;
                    var sign_0 = side_2.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0;
                    var hip = !(cap == null) && cap.y_1 <= hintY_0 + legHeight * 0.08 ? to(cap.x_1, cap.y_1) : to(centerX + sign_0 * hipOut, hintY_0);
                    var hipRoot = Anatomy_instance.hip_y6ase_k$(hip, centerX, hipY, torsoHeight, side_2.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0, body.shoulderHalf_1);
                    var tmp8_elvis_lhs = found_1.trace$default_ol0apa_k$(hipRoot, !(cap == null) && hipRoot.first_1 === cap.x_1 && hipRoot.second_1 === cap.y_1, false, VOID, true);
                    var tmp_22;
                    if (tmp8_elvis_lhs == null) {
                        continue $l$loop_2;
                    }
                    else {
                        tmp_22 = tmp8_elvis_lhs;
                    }
                    var tree_0 = tmp_22;
                    var line_0 = tree_0.trunk_1;
                    var _destruct__k2r9zo_1 = line_0.at_tuoerx_k$(0.0);
                    var hx_0 = _destruct__k2r9zo_1.component1_7eebsc_k$();
                    var hy = _destruct__k2r9zo_1.component2_7eebsb_k$();
                    var tmp_23;
                    if (shoeMouth == null) {
                        tmp_23 = null;
                    }
                    else {
                        tmp_23 = line_0.nearest_7b9zha_k$(shoeMouth.first_1, shoeMouth.second_1);
                    }
                    var tmp10_elvis_lhs = tmp_23;
                    var ankleAt = tmp10_elvis_lhs == null ? 0.92 : tmp10_elvis_lhs;
                    var a = line_0.at_tuoerx_k$(ankleAt);
                    var this_11 = numberRangeToNumber(0, 100);
                    var destination_17 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_11, 10));
                    var inductionVariable_5 = this_11.first_1;
                    var last_5 = this_11.last_1;
                    if (inductionVariable_5 <= last_5)
                        do {
                            var item_8 = inductionVariable_5;
                            inductionVariable_5 = inductionVariable_5 + 1 | 0;
                            var tmp$ret$113 = ankleAt * item_8 / 100.0;
                            destination_17.add_utx5q5_k$(tmp$ret$113);
                        } while (!(item_8 === last_5));
                    var tmp$ret$114;
                    $l$block: {
                        var iterator = destination_17.iterator_jk1svi_k$();
                        if (!iterator.hasNext_bitz1p_k$())
                            throw NoSuchElementException_init_$Create$();
                        var minElem = iterator.next_20eer_k$();
                        if (!iterator.hasNext_bitz1p_k$()) {
                            tmp$ret$114 = minElem;
                            break $l$block;
                        }
                        var f = minElem;
                        var p_1 = line_0.at_tuoerx_k$(f);
                        var tmp0_3 = p_1.first_1 - hx_0;
                        var y = p_1.second_1 - hy;
                        var tmp_24 = hypot(tmp0_3, y);
                        var tmp0_4 = a.first_1 - p_1.first_1;
                        var y_0 = a.second_1 - p_1.second_1;
                        var x = tmp_24 - hypot(tmp0_4, y_0);
                        var minValue = Math.abs(x);
                        do {
                            var e_0 = iterator.next_20eer_k$();
                            var p_2 = line_0.at_tuoerx_k$(e_0);
                            var tmp0_5 = p_2.first_1 - hx_0;
                            var y_1 = p_2.second_1 - hy;
                            var tmp_25 = hypot(tmp0_5, y_1);
                            var tmp0_6 = a.first_1 - p_2.first_1;
                            var y_2 = a.second_1 - p_2.second_1;
                            var x_0 = tmp_25 - hypot(tmp0_6, y_2);
                            var v = Math.abs(x_0);
                            if (compareTo(minValue, v) > 0) {
                                minElem = e_0;
                                minValue = v;
                            }
                        } while (iterator.hasNext_bitz1p_k$());
                        tmp$ret$114 = minElem;
                    }
                    var even = tmp$ret$114;
                    var tmp11_elvis_lhs = this.foldCorner_5wlv3h_k$(tree_0.trunkVertices_1, hx_0, hy, a.first_1, a.second_1);
                    var drawnKnee = tmp11_elvis_lhs == null ? line_0.at_tuoerx_k$(line_0.jointNear_p64sdw_k$(coerceAtLeast_1(even - 0.15, 0.05), coerceAtMost_1(even + 0.15, ankleAt - 0.05), even)) : tmp11_elvis_lhs;
                    var k = Anatomy_instance.hinge_64h7ve_k$(to(hx_0, hy), drawnKnee, a, 0.35, 0.65) ? drawnKnee : line_0.at_tuoerx_k$(even);
                    var dir_0 = buildPortable$direction(centerX, hx_0);
                    var element_11 = new SkeletonBone('leg_upper_' + s_0, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_THIGH_getInstance(), side_2), 'body_lower', BoneRole_THIGH_getInstance(), side_2, hx_0, hy, k.first_1, k.second_1, leg.bind_1, VOID, dir_0);
                    bones.add_utx5q5_k$(element_11);
                    var element_12 = new SkeletonBone('leg_lower_' + s_0, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_SHIN_getInstance(), side_2), 'leg_upper_' + s_0, BoneRole_SHIN_getInstance(), side_2, k.first_1, k.second_1, a.first_1, a.second_1, VOID, VOID, dir_0);
                    bones.add_utx5q5_k$(element_12);
                    parent = 'leg_lower_' + s_0;
                    ankle = a;
                    if (foot == null && ankleAt < 0.99) {
                        var toe = line_0.at_tuoerx_k$(1.0);
                        var element_13 = new SkeletonBone('foot_' + s_0, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_FOOT_getInstance(), side_2), parent, BoneRole_FOOT_getInstance(), side_2, a.first_1, a.second_1, toe.first_1, toe.second_1, VOID, VOID, dir_0);
                        bones.add_utx5q5_k$(element_13);
                    }
                }
                if (!(foot == null) && !(footPoints == null) && !(shoeMouth == null)) {
                    var tmp12_elvis_lhs = ankle;
                    var from = tmp12_elvis_lhs == null ? shoeMouth : tmp12_elvis_lhs;
                    var count = footPoints.length / 2 | 0;
                    var this_12 = until(0, count);
                    var tmp_26 = SkeletonAutoBuilder$buildPortable$lambda(footPoints, from);
                    var tmp$ret$127 = new sam$kotlin_Comparator$0_4(tmp_26);
                    var far = sortedWith(this_12, tmp$ret$127);
                    var toe_0 = mean(this, footPoints, take(far, coerceAtLeast_0(numberToInt(count * 0.05), 1)));
                    var element_14 = new SkeletonBone('foot_' + s_0, SkeletonNames_instance.bone$default_6c8o1i_k$(BoneRole_FOOT_getInstance(), side_2), parent, BoneRole_FOOT_getInstance(), side_2, from.first_1, from.second_1, toe_0.first_1, toe_0.second_1, foot.bind_1, VOID, buildPortable$direction(centerX, from.first_1));
                    bones.add_utx5q5_k$(element_14);
                }
            }
            var tails = buildPortable$tagged(all, SemanticTag_TAIL_getInstance());
            if (!tails.isEmpty_y1axqb_k$()) {
                var destination_18 = ArrayList_init_$Create$();
                var _iterator__ex2g4s_15 = tails.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_15.hasNext_bitz1p_k$()) {
                    var element_15 = _iterator__ex2g4s_15.next_20eer_k$();
                    if (element_15.get_placesJoints_t1xhb2_k$()) {
                        destination_18.add_utx5q5_k$(element_15);
                    }
                }
                var tmp_27;
                if (destination_18.isEmpty_y1axqb_k$()) {
                    tmp_27 = tails;
                }
                else {
                    tmp_27 = destination_18;
                }
                var this_13 = tmp_27;
                var destination_19 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_13, 10));
                var _iterator__ex2g4s_16 = this_13.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_16.hasNext_bitz1p_k$()) {
                    var item_9 = _iterator__ex2g4s_16.next_20eer_k$();
                    var tmp$ret$137 = to(item_9.points_1, item_9.indices_1);
                    destination_19.add_utx5q5_k$(tmp$ret$137);
                }
                var fit = destination_19;
                var found_2 = Companion_instance_3.of_vzyp8o_k$(fit, centerX, hipY, torsoHeight * 0.3);
                var capRoot_0 = found_2 == null ? null : found_2.capRoot_94dz9w_k$();
                var tmp_28;
                if (found_2 == null) {
                    tmp_28 = null;
                }
                else {
                    tmp_28 = found_2.trace$default_ol0apa_k$(capRoot_0 == null ? to(centerX, hipY) : capRoot_0, !(capRoot_0 == null), true, VOID, true);
                }
                var tmp16_safe_receiver = tmp_28;
                if (tmp16_safe_receiver == null)
                    null;
                else {
                    var tmp_29 = SkeletonAutoBuilder_getInstance();
                    var tmp_30 = tmp16_safe_receiver.trunk_1.at_tuoerx_k$(0.0);
                    var destination_20 = ArrayList_init_$Create$_0(collectionSizeOrDefault(tails, 10));
                    var _iterator__ex2g4s_17 = tails.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_17.hasNext_bitz1p_k$()) {
                        var item_10 = _iterator__ex2g4s_17.next_20eer_k$();
                        var tmp$ret$142 = item_10.drawableId_1;
                        destination_20.add_utx5q5_k$(tmp$ret$142);
                    }
                    var elements = tailBones(tmp_29, tmp16_safe_receiver, tmp_30, torsoHeight, destination_20);
                    addAll(bones, elements);
                }
            }
            var _iterator__ex2g4s_18 = buildPortable$bySide(body, all, SemanticTag_WINGS_getInstance()).get_entries_p20ztl_k$().iterator_jk1svi_k$();
            $l$loop_5: while (_iterator__ex2g4s_18.hasNext_bitz1p_k$()) {
                var _destruct__k2r9zo_2 = _iterator__ex2g4s_18.next_20eer_k$();
                var side_3 = _destruct__k2r9zo_2.get_key_18j28a_k$();
                var wing = _destruct__k2r9zo_2.get_value_j01efc_k$();
                if (wing.fit_1.isEmpty_y1axqb_k$())
                    continue $l$loop_5;
                var hintX_1 = centerX + (side_3.equals(Side_LEFT_getInstance()) ? 1.0 : -1.0) * body.shoulderHalf_1 * 0.3;
                var hintY_1 = shoulderY + torsoHeight * 0.25;
                var tmp17_elvis_lhs = Companion_instance_3.of_vzyp8o_k$(wing.fit_1, hintX_1, hintY_1, torsoHeight * 0.3);
                var tmp_31;
                if (tmp17_elvis_lhs == null) {
                    continue $l$loop_5;
                }
                else {
                    tmp_31 = tmp17_elvis_lhs;
                }
                var found_3 = tmp_31;
                var capRoot_1 = found_3.capRoot_94dz9w_k$();
                var tmp19_elvis_lhs = found_3.trace$default_ol0apa_k$(capRoot_1 == null ? to(hintX_1, hintY_1) : capRoot_1, !(capRoot_1 == null), true, 0.2);
                var tmp_32;
                if (tmp19_elvis_lhs == null) {
                    continue $l$loop_5;
                }
                else {
                    tmp_32 = tmp19_elvis_lhs;
                }
                var tree_1 = tmp_32;
                var root_0 = tree_1.trunk_1.at_tuoerx_k$(0.0);
                var elements_0 = wingBones(this, tree_1, root_0, side_3, wing.bind_1, buildPortable$direction(centerX, root_0.first_1));
                addAll(bones, elements_0);
            }
            return new SkeletonSpec(bones, true);
        };
        protoOf(SkeletonAutoBuilder).foldCorner_5wlv3h_k$ = function (points, rx, ry, ex, ey) {
            var count = points.length / 2 | 0;
            if (count < 3)
                return null;
            var tmp0 = ex - rx;
            var y = ey - ry;
            var straight = hypot(tmp0, y);
            if (straight < 1.0)
                return null;
            var best = -1;
            var bestPath = 0.0;
            var clearance = straight * 0.25;
            var inductionVariable = 0;
            if (inductionVariable < count)
                $l$loop: do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var x = points[imul(i, 2)];
                    var y_0 = points[imul(i, 2) + 1 | 0];
                    var tmp0_0 = x - rx;
                    var y_1 = y_0 - ry;
                    var fromRoot = hypot(tmp0_0, y_1);
                    var tmp0_1 = ex - x;
                    var y_2 = ey - y_0;
                    var toEnd = hypot(tmp0_1, y_2);
                    if (fromRoot < clearance || toEnd < clearance)
                        continue $l$loop;
                    var path = fromRoot + toEnd;
                    if (path > bestPath) {
                        bestPath = path;
                        best = i;
                    }
                } while (inductionVariable < count);
            if (best < 0 || bestPath < straight * 1.25)
                return null;
            var cx = points[imul(best, 2)];
            var cy = points[imul(best, 2) + 1 | 0];
            var radius = bestPath * 0.12;
            var tmp0_2 = until(0, count);
            var destination = ArrayList_init_$Create$();
            var inductionVariable_0 = tmp0_2.first_1;
            var last = tmp0_2.last_1;
            if (inductionVariable_0 <= last)
                do {
                    var element = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var it = element;
                    var tmp0_3 = points[imul(it, 2)] - cx;
                    var y_3 = points[imul(it, 2) + 1 | 0] - cy;
                    if (hypot(tmp0_3, y_3) <= radius) {
                        destination.add_utx5q5_k$(element);
                    }
                } while (!(element === last));
            var near = destination;
            return mean(this, points, near);
        };
        var SkeletonAutoBuilder_instance;
        function SkeletonAutoBuilder_getInstance() {
            if (SkeletonAutoBuilder_instance == null)
                new SkeletonAutoBuilder();
            return SkeletonAutoBuilder_instance;
        }
        function transformedBounds($this, bounds, transform) {
            var points = listOf_0([transform(bounds.left_1, bounds.top_1), transform(bounds.right_1, bounds.top_1), transform(bounds.right_1, bounds.bottom_1), transform(bounds.left_1, bounds.bottom_1)]);
            var iterator = points.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue = iterator.next_20eer_k$().first_1;
            while (iterator.hasNext_bitz1p_k$()) {
                var v = iterator.next_20eer_k$().first_1;
                var a = minValue;
                minValue = Math.min(a, v);
            }
            var tmp = minValue;
            var iterator_0 = points.iterator_jk1svi_k$();
            if (!iterator_0.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue_0 = iterator_0.next_20eer_k$().second_1;
            while (iterator_0.hasNext_bitz1p_k$()) {
                var v_0 = iterator_0.next_20eer_k$().second_1;
                var a_0 = minValue_0;
                minValue_0 = Math.min(a_0, v_0);
            }
            var tmp_0 = minValue_0;
            var iterator_1 = points.iterator_jk1svi_k$();
            if (!iterator_1.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue = iterator_1.next_20eer_k$().first_1;
            while (iterator_1.hasNext_bitz1p_k$()) {
                var v_1 = iterator_1.next_20eer_k$().first_1;
                var a_1 = maxValue;
                maxValue = Math.max(a_1, v_1);
            }
            var tmp_1 = maxValue;
            var iterator_2 = points.iterator_jk1svi_k$();
            if (!iterator_2.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue_0 = iterator_2.next_20eer_k$().second_1;
            while (iterator_2.hasNext_bitz1p_k$()) {
                var v_2 = iterator_2.next_20eer_k$().second_1;
                var a_2 = maxValue_0;
                maxValue_0 = Math.max(a_2, v_2);
            }
            var tmp$ret$12 = maxValue_0;
            return new Bounds(tmp, tmp_0, tmp_1, tmp$ret$12);
        }
        function Companion_4() {
            Companion_instance_4 = this;
            this.Identity_1 = new HeadCoordinateSpace(0.0, 0.0, 0.0);
        }
        var Companion_instance_4;
        function Companion_getInstance_4() {
            if (Companion_instance_4 == null)
                new Companion_4();
            return Companion_instance_4;
        }
        function HeadCoordinateSpace$toAligned$ref(p0) {
            return constructCallableReference(function (p0_0, p1) {
                return p0.toAligned_go3g47_k$(p0_0, p1);
            }, 2, 0, 1, 'toAligned', [p0]);
        }
        function HeadCoordinateSpace(angleDegrees, pivotX, pivotY) {
            Companion_getInstance_4();
            this.angleDegrees_1 = angleDegrees;
            this.pivotX_1 = pivotX;
            this.pivotY_1 = pivotY;
            this.radians_1 = this.angleDegrees_1 * 3.141592653589793 / 180.0;
            var tmp = this;
            var x = this.radians_1;
            tmp.cosine_1 = Math.cos(x);
            var tmp_0 = this;
            var x_0 = this.radians_1;
            tmp_0.sine_1 = Math.sin(x_0);
        }
        protoOf(HeadCoordinateSpace).toAligned_go3g47_k$ = function (canvasX, canvasY) {
            var dx = canvasX - this.pivotX_1;
            var dy = canvasY - this.pivotY_1;
            return to(this.pivotX_1 + this.cosine_1 * dx + this.sine_1 * dy, this.pivotY_1 - this.sine_1 * dx + this.cosine_1 * dy);
        };
        protoOf(HeadCoordinateSpace).toCanvas_c3umbx_k$ = function (alignedX, alignedY) {
            var dx = alignedX - this.pivotX_1;
            var dy = alignedY - this.pivotY_1;
            return to(this.pivotX_1 + this.cosine_1 * dx - this.sine_1 * dy, this.pivotY_1 + this.sine_1 * dx + this.cosine_1 * dy);
        };
        protoOf(HeadCoordinateSpace).boundsToAligned_gbixha_k$ = function (bounds) {
            return transformedBounds(this, bounds, HeadCoordinateSpace$toAligned$ref(this));
        };
        protoOf(HeadCoordinateSpace).toString = function () {
            return 'HeadCoordinateSpace(angleDegrees=' + this.angleDegrees_1 + ', pivotX=' + this.pivotX_1 + ', pivotY=' + this.pivotY_1 + ')';
        };
        protoOf(HeadCoordinateSpace).hashCode = function () {
            var result = getNumberHashCode(this.angleDegrees_1);
            result = imul(result, 31) + getNumberHashCode(this.pivotX_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.pivotY_1) | 0;
            return result;
        };
        protoOf(HeadCoordinateSpace).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof HeadCoordinateSpace))
                return false;
            if (!equals(this.angleDegrees_1, other.angleDegrees_1))
                return false;
            if (!equals(this.pivotX_1, other.pivotX_1))
                return false;
            if (!equals(this.pivotY_1, other.pivotY_1))
                return false;
            return true;
        };
        function Candidate(degrees, weight) {
            this.degrees_1 = degrees;
            this.weight_1 = weight;
        }
        protoOf(Candidate).toString = function () {
            return 'Candidate(degrees=' + this.degrees_1 + ', weight=' + this.weight_1 + ')';
        };
        protoOf(Candidate).hashCode = function () {
            var result = getNumberHashCode(this.degrees_1);
            result = imul(result, 31) + getNumberHashCode(this.weight_1) | 0;
            return result;
        };
        protoOf(Candidate).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Candidate))
                return false;
            if (!equals(this.degrees_1, other.degrees_1))
                return false;
            if (!equals(this.weight_1, other.weight_1))
                return false;
            return true;
        };
        function pairedCenters($this, layers) {
            if (layers.get_size_woubt6_k$() < 2)
                return null;
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (!element.semantic_1.side_1.equals(Side_NONE_getInstance())) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var destination_0 = LinkedHashMap_init_$Create$();
            var _iterator__ex2g4s_0 = destination.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var key = element_0.semantic_1.side_1;
                var value = destination_0.get_wei43m_k$(key);
                var tmp;
                if (value == null) {
                    var answer = ArrayList_init_$Create$();
                    destination_0.put_4fpzoq_k$(key, answer);
                    tmp = answer;
                }
                else {
                    tmp = value;
                }
                var list = tmp;
                list.add_utx5q5_k$(element_0);
            }
            var sided = destination_0;
            var tmp_0;
            if (sided.get_keys_wop4xp_k$().containsAll_bwkf3g_k$(setOf([Side_LEFT_getInstance(), Side_RIGHT_getInstance()]))) {
                tmp_0 = listOf_0([weightedCenter($this, getValue(sided, Side_LEFT_getInstance())), weightedCenter($this, getValue(sided, Side_RIGHT_getInstance()))]);
            }
            else if (sided.isEmpty_y1axqb_k$()) {
                var tmp_1 = HeadOrientationEstimator$pairedCenters$lambda;
                var tmp$ret$9 = new sam$kotlin_Comparator$0_6(tmp_1);
                var sorted = sortedWith(layers, tmp$ret$9);
                tmp_0 = listOf_0([to(first_0(sorted).centroidX_1, first_0(sorted).centroidY_1), to(last(sorted).centroidX_1, last(sorted).centroidY_1)]);
            }
            else {
                return null;
            }
            var centers = tmp_0;
            var tmp_2 = HeadOrientationEstimator$pairedCenters$lambda_0;
            var tmp$ret$11 = new sam$kotlin_Comparator$0_6(tmp_2);
            var it = sortedWith(centers, tmp$ret$11);
            return to(it.get_c1px32_k$(0), it.get_c1px32_k$(1));
        }
        function weightedCenter($this, layers) {
            var sum = 0;
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var tmp = sum;
                sum = tmp + element.opaquePixels_1;
            }
            var tmp$ret$0 = sum;
            var total = coerceAtLeast(tmp$ret$0, 1.0);
            var sum_0 = 0;
            var _iterator__ex2g4s_0 = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp_0 = sum_0;
                sum_0 = tmp_0 + element_0.centroidX_1 * element_0.opaquePixels_1;
            }
            var tmp_1 = sum_0 / total;
            var sum_1 = 0;
            var _iterator__ex2g4s_1 = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
                var tmp_2 = sum_1;
                sum_1 = tmp_2 + element_1.centroidY_1 * element_1.opaquePixels_1;
            }
            var tmp$ret$4 = sum_1;
            return to(tmp_1, tmp$ret$4 / total);
        }
        function verticalFallback($this, layers, face) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (HeadOrientationEstimator_getInstance().UPPER_FEATURES_1.contains_aljjnj_k$(element.semantic_1.tag_1)) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var tmp;
            if (!destination.isEmpty_y1axqb_k$()) {
                tmp = destination;
            }
            else {
                tmp = null;
            }
            var tmp0_safe_receiver = tmp;
            var tmp_0;
            if (tmp0_safe_receiver == null) {
                tmp_0 = null;
            }
            else {
                tmp_0 = weightedCenter($this, tmp0_safe_receiver);
            }
            var upper = tmp_0;
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                if (HeadOrientationEstimator_getInstance().LOWER_FEATURES_1.contains_aljjnj_k$(element_0.semantic_1.tag_1)) {
                    destination_0.add_utx5q5_k$(element_0);
                }
            }
            var tmp_1;
            if (!destination_0.isEmpty_y1axqb_k$()) {
                tmp_1 = destination_0;
            }
            else {
                tmp_1 = null;
            }
            var tmp1_safe_receiver = tmp_1;
            var tmp_2;
            if (tmp1_safe_receiver == null) {
                tmp_2 = null;
            }
            else {
                tmp_2 = weightedCenter($this, tmp1_safe_receiver);
            }
            var lower = tmp_2;
            if (upper == null || lower == null)
                return null;
            var dx = lower.first_1 - upper.first_1;
            var dy = lower.second_1 - upper.second_1;
            if (dy < face.get_height_e7t92o_k$() * 0.08)
                return null;
            var tmp_3 = CompatMath_instance;
            var y = -dx;
            var tmp$ret$16 = Math.atan2(y, dy);
            var this_0 = tmp_3.toDegrees_negxly_k$(tmp$ret$16);
            var tmp_4;
            if (Math.abs(this_0) <= 45.0) {
                tmp_4 = this_0;
            }
            else {
                tmp_4 = null;
            }
            return tmp_4;
        }
        function weightedMedian($this, candidates) {
            var tmp = HeadOrientationEstimator$weightedMedian$lambda;
            var tmp$ret$1 = new sam$kotlin_Comparator$0_7(tmp);
            var sorted = sortedWith(candidates, tmp$ret$1);
            var sum = 0;
            var _iterator__ex2g4s = sorted.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var tmp_0 = sum;
                sum = tmp_0 + element.weight_1;
            }
            var halfway = sum * 0.5;
            var accumulated = 0.0;
            var _iterator__ex2g4s_0 = sorted.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var candidate = _iterator__ex2g4s_0.next_20eer_k$();
                accumulated = accumulated + candidate.weight_1;
                if (accumulated >= halfway)
                    return candidate.degrees_1;
            }
            return last(sorted).degrees_1;
        }
        function sam$kotlin_Comparator$0_6(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_6).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_6).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_6).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_6).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_6).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function sam$kotlin_Comparator$0_7(function_0) {
            this.function_1 = function_0;
        }
        protoOf(sam$kotlin_Comparator$0_7).compare_bczr_k$ = function (a, b) {
            return this.function_1(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_7).compare = function (a, b) {
            return this.compare_bczr_k$(a, b);
        };
        protoOf(sam$kotlin_Comparator$0_7).getFunctionDelegate_jtodtf_k$ = function () {
            return this.function_1;
        };
        protoOf(sam$kotlin_Comparator$0_7).equals = function (other) {
            var tmp;
            if (!(other == null) ? isInterface(other, Comparator) : false) {
                var tmp_0;
                if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
                    tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
                }
                else {
                    tmp_0 = false;
                }
                tmp = tmp_0;
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(sam$kotlin_Comparator$0_7).hashCode = function () {
            return hashCode(this.getFunctionDelegate_jtodtf_k$());
        };
        function HeadOrientationEstimator$pairedCenters$lambda(a, b) {
            var tmp = a.centroidX_1;
            var tmp$ret$2 = b.centroidX_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function HeadOrientationEstimator$pairedCenters$lambda_0(a, b) {
            var tmp = a.first_1;
            var tmp$ret$2 = b.first_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function HeadOrientationEstimator$weightedMedian$lambda(a, b) {
            var tmp = a.degrees_1;
            var tmp$ret$2 = b.degrees_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function HeadOrientationEstimator() {
            HeadOrientationEstimator_instance = this;
            this.horizontalFeatures_1 = listOf_0([to(SemanticTag_EYEWHITE_getInstance(), 6.0), to(SemanticTag_IRIDES_getInstance(), 5.0), to(SemanticTag_EYELASH_getInstance(), 4.0), to(SemanticTag_EYEBROW_getInstance(), 3.0), to(SemanticTag_EYE_CLOSE_getInstance(), 2.0), to(SemanticTag_EARS_getInstance(), 1.0)]);
            this.UPPER_FEATURES_1 = setOf([SemanticTag_EYEWHITE_getInstance(), SemanticTag_IRIDES_getInstance(), SemanticTag_EYELASH_getInstance(), SemanticTag_EYE_CLOSE_getInstance(), SemanticTag_EYEBROW_getInstance()]);
            this.LOWER_FEATURES_1 = plus_2(CharacterAnalyzer_getInstance().MOUTH_TAGS_1, SemanticTag_NOSE_getInstance());
            this.MAX_ROLL_DEGREES_1 = 45.0;
            this.MAX_BASELINE_DISAGREEMENT_1 = 12.0;
            this.ROLL_DEAD_ZONE_1 = 0.25;
        }
        protoOf(HeadOrientationEstimator).estimate_aoievn_k$ = function (layers, face) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = layers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.opaquePixels_1 > 0) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var visible = destination;
            var tmp0 = this.horizontalFeatures_1;
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = tmp0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$7;
                $l$block_1: {
                    var tag = element_0.component1_7eebsc_k$();
                    var baseWeight = element_0.component2_7eebsb_k$();
                    var destination_1 = ArrayList_init_$Create$();
                    var _iterator__ex2g4s_1 = visible.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                        var element_1 = _iterator__ex2g4s_1.next_20eer_k$();
                        if (element_1.semantic_1.tag_1.equals(tag)) {
                            destination_1.add_utx5q5_k$(element_1);
                        }
                    }
                    var tagged = destination_1;
                    var tmp0_elvis_lhs = pairedCenters(HeadOrientationEstimator_getInstance(), tagged);
                    var tmp;
                    if (tmp0_elvis_lhs == null) {
                        tmp$ret$7 = null;
                        break $l$block_1;
                    }
                    else {
                        tmp = tmp0_elvis_lhs;
                    }
                    var pair = tmp;
                    var left = pair.first_1;
                    var right = pair.second_1;
                    var dx = right.first_1 - left.first_1;
                    var dy = right.second_1 - left.second_1;
                    if (dx < face.get_width_j0q4yl_k$() * 0.08) {
                        tmp$ret$7 = null;
                        break $l$block_1;
                    }
                    var tmp_0 = CompatMath_instance;
                    var tmp$ret$11 = Math.atan2(dy, dx);
                    var degrees = tmp_0.toDegrees_negxly_k$(tmp$ret$11);
                    if (Math.abs(degrees) > 45.0) {
                        tmp$ret$7 = null;
                        break $l$block_1;
                    }
                    tmp$ret$7 = new Candidate(degrees, baseWeight * coerceIn(dx / coerceAtLeast(face.get_width_j0q4yl_k$(), 1.0), 0.2, 1.0));
                }
                var tmp0_safe_receiver = tmp$ret$7;
                if (tmp0_safe_receiver == null)
                    null;
                else {
                    destination_0.add_utx5q5_k$(tmp0_safe_receiver);
                }
            }
            var candidates = toMutableList(destination_0);
            if (candidates.isEmpty_y1axqb_k$()) {
                var tmp0_safe_receiver_0 = verticalFallback(this, visible, face);
                if (tmp0_safe_receiver_0 == null)
                    null;
                else {
                    var element_2 = new Candidate(tmp0_safe_receiver_0, 1.0);
                    candidates.add_utx5q5_k$(element_2);
                }
            }
            if (candidates.isEmpty_y1axqb_k$())
                return 0.0;
            var median = weightedMedian(this, candidates);
            var destination_2 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_2 = candidates.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var element_3 = _iterator__ex2g4s_2.next_20eer_k$();
                var x = element_3.degrees_1 - median;
                if (Math.abs(x) <= 12.0) {
                    destination_2.add_utx5q5_k$(element_3);
                }
            }
            var inliers = destination_2;
            var sum = 0;
            var _iterator__ex2g4s_3 = inliers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var element_4 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp_1 = sum;
                sum = tmp_1 + element_4.weight_1;
            }
            var tmp$ret$22 = sum;
            var weight = coerceAtLeast(tmp$ret$22, 1.0E-4);
            var sum_0 = 0;
            var _iterator__ex2g4s_4 = inliers.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var element_5 = _iterator__ex2g4s_4.next_20eer_k$();
                var tmp_2 = sum_0;
                sum_0 = tmp_2 + element_5.degrees_1 * element_5.weight_1;
            }
            var estimated = sum_0 / weight;
            var tmp_3;
            if (Math.abs(estimated) < 0.25) {
                tmp_3 = 0.0;
            }
            else {
                tmp_3 = coerceIn(estimated, -45.0, 45.0);
            }
            return tmp_3;
        };
        var HeadOrientationEstimator_instance;
        function HeadOrientationEstimator_getInstance() {
            if (HeadOrientationEstimator_instance == null)
                new HeadOrientationEstimator();
            return HeadOrientationEstimator_instance;
        }
        function PriorityQueue(comparator) {
            this.comparator_1 = comparator;
            var tmp = this;
            tmp.items_1 = ArrayList_init_$Create$();
        }
        protoOf(PriorityQueue).isNotEmpty_cjxbwk_k$ = function () {
            return !this.items_1.isEmpty_y1axqb_k$();
        };
        protoOf(PriorityQueue).add_wl2rvy_k$ = function (value) {
            this.items_1.add_utx5q5_k$(value);
            var index = get_lastIndex(this.items_1);
            $l$loop: while (index > 0) {
                var parent = (index - 1 | 0) / 2 | 0;
                if (this.comparator_1.compare(this.items_1.get_c1px32_k$(parent), value) <= 0)
                    break $l$loop;
                this.items_1.set_82063s_k$(index, this.items_1.get_c1px32_k$(parent));
                index = parent;
            }
            this.items_1.set_82063s_k$(index, value);
            return true;
        };
        protoOf(PriorityQueue).plusAssign_xac6iy_k$ = function (value) {
            this.add_wl2rvy_k$(value);
        };
        protoOf(PriorityQueue).poll_21vi7_k$ = function () {
            return this.remove_fgfybg_k$();
        };
        protoOf(PriorityQueue).remove_fgfybg_k$ = function () {
            if (this.items_1.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$();
            var first = this.items_1.get_c1px32_k$(0);
            var last = this.items_1.removeAt_6niowx_k$(get_lastIndex(this.items_1));
            if (this.items_1.isEmpty_y1axqb_k$())
                return first;
            var index = 0;
            $l$loop: while ((imul(index, 2) + 1 | 0) < this.items_1.get_size_woubt6_k$()) {
                var child = imul(index, 2) + 1 | 0;
                if ((child + 1 | 0) < this.items_1.get_size_woubt6_k$() && this.comparator_1.compare(this.items_1.get_c1px32_k$(child + 1 | 0), this.items_1.get_c1px32_k$(child)) < 0) {
                    child = child + 1 | 0;
                }
                if (this.comparator_1.compare(last, this.items_1.get_c1px32_k$(child)) <= 0)
                    break $l$loop;
                this.items_1.set_82063s_k$(index, this.items_1.get_c1px32_k$(child));
                index = child;
            }
            this.items_1.set_82063s_k$(index, last);
            return first;
        };
        Companion_instance = new Companion();
        SkeletonNames_instance = new SkeletonNames();
        Companion_instance_0 = new Companion_0();
        Companion_instance_1 = new Companion_1();
        LimbTrace_instance = new LimbTrace();
        CompatMath_instance = new CompatMath();
        Companion_instance_2 = new Companion_2();
        Companion_instance_3 = new Companion_3();
        Anatomy_instance = new Anatomy();
        function $jsExportAll$(_) {
            var io = _.io || (_.io = {});
            var github = io.github || (io.github = {});
            var a2deditor = github.a2deditor || (github.a2deditor = {});
            var core = a2deditor.core || (a2deditor.core = {});
            core.skeletonRuntime = skeletonRuntime;
            var io_0 = _.io || (_.io = {});
            var github_0 = io_0.github || (io_0.github = {});
            var a2deditor_0 = github_0.a2deditor || (github_0.a2deditor = {});
            var core_0 = a2deditor_0.core || (a2deditor_0.core = {});
            core_0.calibrationRuntime = calibrationRuntime;
            var io_1 = _.io || (_.io = {});
            var github_1 = io_1.github || (io_1.github = {});
            var a2deditor_1 = github_1.a2deditor || (github_1.a2deditor = {});
            var core_1 = a2deditor_1.core || (a2deditor_1.core = {});
            core_1.medialRuntime = medialRuntime;
        }
        $jsExportAll$(_);
        return _;
    }));
    return globalThis['skeleton-medial'];
}).call({});
export const calibrationRuntime = runtime.io.github.a2deditor.core.calibrationRuntime;
export const medialRuntime = runtime.io.github.a2deditor.core.medialRuntime;
export const skeletonRuntime = runtime.io.github.a2deditor.core.skeletonRuntime;
