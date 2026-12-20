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
        initMetadataForClass(asSequence$$inlined$Sequence$1);
        initMetadataForClass(Char, 'Char', VOID, VOID, [Comparable]);
        initMetadataForInterface(Collection, 'Collection');
        initMetadataForInterface(KtList, 'List', VOID, VOID, [Collection]);
        initMetadataForInterface(Entry, 'Entry');
        initMetadataForInterface(KtMap, 'Map');
        initMetadataForInterface(KtSet, 'Set', VOID, VOID, [Collection]);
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
        initMetadataForClass(AbstractMap, 'AbstractMap', VOID, VOID, [KtMap]);
        initMetadataForClass(AbstractMutableMap, 'AbstractMutableMap', VOID, AbstractMap, [KtMap]);
        initMetadataForClass(AbstractMutableSet, 'AbstractMutableSet', VOID, AbstractMutableCollection, [KtSet, Collection]);
        initMetadataForCompanion(Companion_1);
        initMetadataForInterface(RandomAccess, 'RandomAccess');
        initMetadataForClass(ArrayList, 'ArrayList', ArrayList_init_$Create$, AbstractMutableList, [KtList, Collection, RandomAccess]);
        initMetadataForClass(HashMap, 'HashMap', HashMap_init_$Create$, AbstractMutableMap, [KtMap]);
        initMetadataForClass(HashMapKeys, 'HashMapKeys', VOID, AbstractMutableSet, [KtSet, Collection]);
        initMetadataForClass(HashMapValues, 'HashMapValues', VOID, AbstractMutableCollection, [Collection]);
        initMetadataForClass(HashMapEntrySetBase, 'HashMapEntrySetBase', VOID, AbstractMutableSet, [KtSet, Collection]);
        initMetadataForClass(HashMapEntrySet, 'HashMapEntrySet', VOID, HashMapEntrySetBase);
        initMetadataForClass(HashMapKeysDefault$iterator$1);
        initMetadataForClass(HashMapKeysDefault, 'HashMapKeysDefault', VOID, AbstractMutableSet);
        initMetadataForClass(HashMapValuesDefault$iterator$1);
        initMetadataForClass(HashMapValuesDefault, 'HashMapValuesDefault', VOID, AbstractMutableCollection);
        initMetadataForClass(HashSet, 'HashSet', HashSet_init_$Create$, AbstractMutableSet, [KtSet, Collection]);
        initMetadataForCompanion(Companion_2);
        initMetadataForClass(Itr, 'Itr');
        initMetadataForClass(KeysItr, 'KeysItr', VOID, Itr);
        initMetadataForClass(ValuesItr, 'ValuesItr', VOID, Itr);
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
        initMetadataForClass(NoWhenBranchMatchedException, 'NoWhenBranchMatchedException', NoWhenBranchMatchedException_init_$Create$, RuntimeException);
        initMetadataForClass(NullPointerException, 'NullPointerException', NullPointerException_init_$Create$, RuntimeException);
        initMetadataForClass(ClassCastException, 'ClassCastException', ClassCastException_init_$Create$, RuntimeException);
        initMetadataForClass(KClassImpl, 'KClassImpl');
        initMetadataForClass(PrimitiveKClassImpl, 'PrimitiveKClassImpl', VOID, KClassImpl);
        initMetadataForObject(NothingKClassImpl, 'NothingKClassImpl', VOID, KClassImpl);
        initMetadataForClass(StringBuilder, 'StringBuilder', StringBuilder_init_$Create$_0, VOID, [CharSequence]);
        initMetadataForClass(AbstractIterator, 'AbstractIterator');
        initMetadataForClass(IteratorImpl_0, 'IteratorImpl');
        initMetadataForClass(ListIteratorImpl_0, 'ListIteratorImpl', VOID, IteratorImpl_0);
        initMetadataForCompanion(Companion_3);
        initMetadataForClass(AbstractList, 'AbstractList', VOID, AbstractCollection, [KtList]);
        initMetadataForClass(AbstractMap$keys$1$iterator$1);
        initMetadataForClass(AbstractMap$values$1$iterator$1);
        initMetadataForCompanion(Companion_4);
        initMetadataForClass(AbstractSet, 'AbstractSet', VOID, AbstractCollection, [KtSet]);
        initMetadataForClass(AbstractMap$keys$1, VOID, VOID, AbstractSet);
        initMetadataForClass(AbstractMap$values$1, VOID, VOID, AbstractCollection);
        initMetadataForCompanion(Companion_5);
        initMetadataForCompanion(Companion_6);
        initMetadataForClass(ArrayDeque, 'ArrayDeque', ArrayDeque_init_$Create$, AbstractMutableList);
        initMetadataForObject(EmptyList, 'EmptyList', VOID, VOID, [KtList, RandomAccess]);
        initMetadataForObject(EmptyIterator, 'EmptyIterator');
        initMetadataForClass(IndexedValue, 'IndexedValue');
        initMetadataForClass(IndexingIterable, 'IndexingIterable');
        initMetadataForClass(IndexingIterator, 'IndexingIterator');
        initMetadataForInterface(MapWithDefault, 'MapWithDefault', VOID, VOID, [KtMap]);
        initMetadataForClass(IntIterator, 'IntIterator');
        initMetadataForClass(ReversedListReadOnly$listIterator$1);
        initMetadataForClass(ReversedListReadOnly, 'ReversedListReadOnly', VOID, AbstractList);
        initMetadataForClass(FilteringSequence$iterator$1);
        initMetadataForClass(FilteringSequence, 'FilteringSequence');
        initMetadataForClass(FlatteningSequence$iterator$1);
        initMetadataForClass(FlatteningSequence, 'FlatteningSequence');
        initMetadataForClass(DistinctSequence, 'DistinctSequence');
        initMetadataForClass(DistinctIterator, 'DistinctIterator', VOID, AbstractIterator);
        initMetadataForObject(EmptySet, 'EmptySet', VOID, VOID, [KtSet]);
        initMetadataForObject(NaturalOrderComparator, 'NaturalOrderComparator', VOID, VOID, [Comparator]);
        initMetadataForClass(EnumEntriesList, 'EnumEntriesList', VOID, AbstractList, [KtList, RandomAccess]);
        initMetadataForCompanion(Companion_7);
        initMetadataForClass(IntProgression, 'IntProgression');
        function isEmpty() {
            return compareTo(this.get_start_iypx6h_k$(), this.get_endInclusive_r07xpi_k$()) > 0;
        }
        initMetadataForInterface(ClosedRange, 'ClosedRange');
        initMetadataForClass(IntRange, 'IntRange', VOID, IntProgression, [ClosedRange]);
        initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator', VOID, IntIterator);
        initMetadataForCompanion(Companion_8);
        function isEmpty_0() {
            return !this.lessThanOrEquals_r7k2jg_k$(this.get_start_iypx6h_k$(), this.get_endInclusive_r07xpi_k$());
        }
        initMetadataForInterface(ClosedFloatingPointRange, 'ClosedFloatingPointRange', VOID, VOID, [ClosedRange]);
        initMetadataForClass(ClosedFloatRange, 'ClosedFloatRange', VOID, VOID, [ClosedFloatingPointRange]);
        initMetadataForClass(Pair, 'Pair');
        initMetadataForClass(Triple, 'Triple');
        function CharSequence() {
        }
        function Comparable() {
        }
        function Number_0() {
        }
        function toMutableSet(_this__u8e3s4) {
            return toCollection(_this__u8e3s4, LinkedHashSet_init_$Create$_1(mapCapacity(_this__u8e3s4.length)));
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
        function joinToString_0(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            return joinTo_0(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
        }
        function joinToString_1(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            return joinTo_1(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
        }
        function get_indices(_this__u8e3s4) {
            return new IntRange(0, get_lastIndex_0(_this__u8e3s4));
        }
        function toList(_this__u8e3s4) {
            switch (_this__u8e3s4.length) {
                case 0:
                    return emptyList();
                case 1:
                    return listOf(_this__u8e3s4[0]);
                default:
                    return toMutableList(_this__u8e3s4);
            }
        }
        function last(_this__u8e3s4) {
            if (_this__u8e3s4.length === 0)
                throw NoSuchElementException_init_$Create$_0('Array is empty.');
            return _this__u8e3s4[get_lastIndex_1(_this__u8e3s4)];
        }
        function get_indices_0(_this__u8e3s4) {
            return new IntRange(0, get_lastIndex_1(_this__u8e3s4));
        }
        function first(_this__u8e3s4) {
            if (_this__u8e3s4.length === 0)
                throw NoSuchElementException_init_$Create$_0('Array is empty.');
            return _this__u8e3s4[0];
        }
        function sorted(_this__u8e3s4) {
            var this_0 = toTypedArray(_this__u8e3s4);
            sort(this_0);
            return asList(this_0);
        }
        function reversedArray(_this__u8e3s4) {
            if (_this__u8e3s4.length === 0)
                return _this__u8e3s4;
            var result = new Int32Array(_this__u8e3s4.length);
            var lastIndex = get_lastIndex_0(_this__u8e3s4);
            var inductionVariable = 0;
            if (inductionVariable <= lastIndex)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    result[lastIndex - i | 0] = _this__u8e3s4[i];
                } while (!(i === lastIndex));
            return result;
        }
        function average(_this__u8e3s4) {
            var sum = 0.0;
            var count = 0;
            var inductionVariable = 0;
            var last = _this__u8e3s4.length;
            while (inductionVariable < last) {
                var element = _this__u8e3s4[inductionVariable];
                inductionVariable = inductionVariable + 1 | 0;
                sum = sum + element;
                count = count + 1 | 0;
            }
            return count === 0 ? NaN : sum / count;
        }
        function toMutableList(_this__u8e3s4) {
            var list = ArrayList_init_$Create$_0(_this__u8e3s4.length);
            var inductionVariable = 0;
            var last = _this__u8e3s4.length;
            while (inductionVariable < last) {
                var item = _this__u8e3s4[inductionVariable];
                inductionVariable = inductionVariable + 1 | 0;
                list.add_utx5q5_k$(item);
            }
            return list;
        }
        function getOrNull(_this__u8e3s4, index) {
            return (0 <= index ? index <= (_this__u8e3s4.length - 1 | 0) : false) ? _this__u8e3s4[index] : null;
        }
        function get_lastIndex(_this__u8e3s4) {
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
                    if (!(transform == null))
                        buffer.append_jgojdo_k$(transform(element));
                    else
                        buffer.append_jgojdo_k$(element.toString());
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
        function joinTo_0(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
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
                    if (!(transform == null))
                        buffer.append_jgojdo_k$(transform(element));
                    else
                        buffer.append_jgojdo_k$(element.toString());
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
        function joinTo_1(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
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
        function get_lastIndex_0(_this__u8e3s4) {
            return _this__u8e3s4.length - 1 | 0;
        }
        function get_lastIndex_1(_this__u8e3s4) {
            return _this__u8e3s4.length - 1 | 0;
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
        function joinToString_2(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
            separator = separator === VOID ? ', ' : separator;
            prefix = prefix === VOID ? '' : prefix;
            postfix = postfix === VOID ? '' : postfix;
            limit = limit === VOID ? -1 : limit;
            truncated = truncated === VOID ? '...' : truncated;
            transform = transform === VOID ? null : transform;
            return joinTo_2(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
        }
        function joinTo_2(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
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
        function toList_0(_this__u8e3s4) {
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
                        tmp = toMutableList_0(_this__u8e3s4);
                        break;
                }
                return tmp;
            }
            return optimizeReadOnlyList(toMutableList_1(_this__u8e3s4));
        }
        function plus(_this__u8e3s4, element) {
            var result = ArrayList_init_$Create$_0(_this__u8e3s4.get_size_woubt6_k$() + 1 | 0);
            result.addAll_h3ej1q_k$(_this__u8e3s4);
            result.add_utx5q5_k$(element);
            return result;
        }
        function toBooleanArray(_this__u8e3s4) {
            var result = booleanArray(_this__u8e3s4.get_size_woubt6_k$());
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
        function sorted_0(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, Collection)) {
                if (_this__u8e3s4.get_size_woubt6_k$() <= 1)
                    return toList_0(_this__u8e3s4);
                var tmp = copyToArray(_this__u8e3s4);
                var this_0 = isArray(tmp) ? tmp : THROW_CCE();
                sort(this_0);
                return asList(this_0);
            }
            var this_1 = toMutableList_1(_this__u8e3s4);
            sort_0(this_1);
            return this_1;
        }
        function single(_this__u8e3s4) {
            var tmp;
            switch (_this__u8e3s4.get_size_woubt6_k$()) {
                case 0:
                    throw NoSuchElementException_init_$Create$_0('List is empty.');
                case 1:
                    tmp = _this__u8e3s4.get_c1px32_k$(0);
                    break;
                default:
                    throw IllegalArgumentException_init_$Create$_0('List has more than one element.');
            }
            return tmp;
        }
        function withIndex(_this__u8e3s4) {
            return new IndexingIterable(withIndex$lambda(_this__u8e3s4));
        }
        function last_0(_this__u8e3s4) {
            if (_this__u8e3s4.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$_0('List is empty.');
            return _this__u8e3s4.get_c1px32_k$(get_lastIndex_2(_this__u8e3s4));
        }
        function plus_0(_this__u8e3s4, elements) {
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
        function distinct(_this__u8e3s4) {
            return toList_0(toMutableSet_0(_this__u8e3s4));
        }
        function zip(_this__u8e3s4, other) {
            var first = _this__u8e3s4.iterator_jk1svi_k$();
            var second = other.iterator_jk1svi_k$();
            var tmp0 = collectionSizeOrDefault(_this__u8e3s4, 10);
            var b = collectionSizeOrDefault(other, 10);
            var tmp$ret$1 = Math.min(tmp0, b);
            var list = ArrayList_init_$Create$_0(tmp$ret$1);
            while (first.hasNext_bitz1p_k$() && second.hasNext_bitz1p_k$()) {
                var tmp0_0 = first.next_20eer_k$();
                var t2 = second.next_20eer_k$();
                var tmp$ret$2 = to(tmp0_0, t2);
                list.add_utx5q5_k$(tmp$ret$2);
            }
            return list;
        }
        function first_0(_this__u8e3s4) {
            if (_this__u8e3s4.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$_0('List is empty.');
            return _this__u8e3s4.get_c1px32_k$(0);
        }
        function average_0(_this__u8e3s4) {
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
        function zipWithNext(_this__u8e3s4) {
            var tmp$ret$0;
            $l$block: {
                var iterator = _this__u8e3s4.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$0 = emptyList();
                    break $l$block;
                }
                var result = ArrayList_init_$Create$();
                var current = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$()) {
                    var next = iterator.next_20eer_k$();
                    var a = current;
                    var tmp$ret$2 = to(a, next);
                    result.add_utx5q5_k$(tmp$ret$2);
                    current = next;
                }
                tmp$ret$0 = result;
            }
            return tmp$ret$0;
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
        function toSet(_this__u8e3s4) {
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
        function toMutableList_0(_this__u8e3s4) {
            return ArrayList_init_$Create$_1(_this__u8e3s4);
        }
        function drop(_this__u8e3s4, n) {
            if (!(n >= 0)) {
                var message = 'Requested element count ' + n + ' is less than zero.';
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            if (n === 0)
                return toList_0(_this__u8e3s4);
            var list;
            if (isInterface(_this__u8e3s4, Collection)) {
                var resultSize = _this__u8e3s4.get_size_woubt6_k$() - n | 0;
                if (resultSize <= 0)
                    return emptyList();
                if (resultSize === 1)
                    return listOf(last_1(_this__u8e3s4));
                list = ArrayList_init_$Create$_0(resultSize);
                if (isInterface(_this__u8e3s4, KtList)) {
                    if (isInterface(_this__u8e3s4, RandomAccess)) {
                        var inductionVariable = n;
                        var last = _this__u8e3s4.get_size_woubt6_k$();
                        if (inductionVariable < last)
                            do {
                                var index = inductionVariable;
                                inductionVariable = inductionVariable + 1 | 0;
                                list.add_utx5q5_k$(_this__u8e3s4.get_c1px32_k$(index));
                            } while (inductionVariable < last);
                    }
                    else {
                        var _iterator__ex2g4s = _this__u8e3s4.listIterator_70e65o_k$(n);
                        while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                            var item = _iterator__ex2g4s.next_20eer_k$();
                            list.add_utx5q5_k$(item);
                        }
                    }
                    return list;
                }
            }
            else {
                list = ArrayList_init_$Create$();
            }
            var count = 0;
            var _iterator__ex2g4s_0 = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                if (count >= n)
                    list.add_utx5q5_k$(item_0);
                else {
                    count = count + 1 | 0;
                }
            }
            return optimizeReadOnlyList(list);
        }
        function asSequence(_this__u8e3s4) {
            return new asSequence$$inlined$Sequence$1(_this__u8e3s4);
        }
        function toMutableList_1(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, Collection))
                return toMutableList_0(_this__u8e3s4);
            return toCollection_0(_this__u8e3s4, ArrayList_init_$Create$());
        }
        function sortedWith(_this__u8e3s4, comparator) {
            if (isInterface(_this__u8e3s4, Collection)) {
                if (_this__u8e3s4.get_size_woubt6_k$() <= 1)
                    return toList_0(_this__u8e3s4);
                var tmp = copyToArray(_this__u8e3s4);
                var this_0 = isArray(tmp) ? tmp : THROW_CCE();
                sortWith(this_0, comparator);
                return asList(this_0);
            }
            var this_1 = toMutableList_1(_this__u8e3s4);
            sortWith_0(this_1, comparator);
            return this_1;
        }
        function last_1(_this__u8e3s4) {
            if (isInterface(_this__u8e3s4, KtList))
                return last_0(_this__u8e3s4);
            else {
                var iterator = _this__u8e3s4.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$_0('Collection is empty.');
                var last = iterator.next_20eer_k$();
                while (iterator.hasNext_bitz1p_k$())
                    last = iterator.next_20eer_k$();
                return last;
            }
        }
        function reversed(_this__u8e3s4) {
            var tmp;
            if (isInterface(_this__u8e3s4, Collection)) {
                tmp = _this__u8e3s4.get_size_woubt6_k$() <= 1;
            }
            else {
                tmp = false;
            }
            if (tmp)
                return toList_0(_this__u8e3s4);
            var list = toMutableList_1(_this__u8e3s4);
            reverse(list);
            return list;
        }
        function toCollection_0(_this__u8e3s4, destination) {
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                destination.add_utx5q5_k$(item);
            }
            return destination;
        }
        function toMutableSet_0(_this__u8e3s4) {
            var tmp;
            if (isInterface(_this__u8e3s4, Collection)) {
                tmp = LinkedHashSet_init_$Create$_0(_this__u8e3s4);
            }
            else {
                tmp = toCollection_0(_this__u8e3s4, LinkedHashSet_init_$Create$());
            }
            return tmp;
        }
        function withIndex$lambda($this_withIndex) {
            return function () {
                return $this_withIndex.iterator_jk1svi_k$();
            };
        }
        function asSequence$$inlined$Sequence$1($this_asSequence) {
            this.$this_asSequence_1 = $this_asSequence;
        }
        protoOf(asSequence$$inlined$Sequence$1).iterator_jk1svi_k$ = function () {
            return this.$this_asSequence_1.iterator_jk1svi_k$();
        };
        function until(_this__u8e3s4, to) {
            if (to <= -2147483648)
                return Companion_getInstance_7().EMPTY_1;
            return numberRangeToNumber(_this__u8e3s4, to - 1 | 0);
        }
        function step(_this__u8e3s4, step) {
            checkStepIsPositive(step > 0, step);
            return Companion_instance_8.fromClosedRange_y6bqsv_k$(_this__u8e3s4.first_1, _this__u8e3s4.last_1, _this__u8e3s4.step_1 > 0 ? step : -step | 0);
        }
        function coerceAtLeast(_this__u8e3s4, minimumValue) {
            return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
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
        function coerceIn_0(_this__u8e3s4, range) {
            if (range.isEmpty_y1axqb_k$())
                throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: ' + toString_1(range) + '.');
            return range.lessThanOrEquals_r7k2jg_k$(_this__u8e3s4, range.get_start_iypx6h_k$()) && !range.lessThanOrEquals_r7k2jg_k$(range.get_start_iypx6h_k$(), _this__u8e3s4) ? range.get_start_iypx6h_k$() : range.lessThanOrEquals_r7k2jg_k$(range.get_endInclusive_r07xpi_k$(), _this__u8e3s4) && !range.lessThanOrEquals_r7k2jg_k$(_this__u8e3s4, range.get_endInclusive_r07xpi_k$()) ? range.get_endInclusive_r07xpi_k$() : _this__u8e3s4;
        }
        function coerceIn_1(_this__u8e3s4, range) {
            if (isInterface(range, ClosedFloatingPointRange)) {
                return coerceIn_0(_this__u8e3s4, range);
            }
            if (range.isEmpty_y1axqb_k$())
                throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: ' + toString_1(range) + '.');
            return _this__u8e3s4 < range.get_start_iypx6h_k$() ? range.get_start_iypx6h_k$() : _this__u8e3s4 > range.get_endInclusive_r07xpi_k$() ? range.get_endInclusive_r07xpi_k$() : _this__u8e3s4;
        }
        function coerceAtLeast_0(_this__u8e3s4, minimumValue) {
            return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
        }
        function coerceIn_2(_this__u8e3s4, minimumValue, maximumValue) {
            if (minimumValue > maximumValue)
                throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
            if (_this__u8e3s4 < minimumValue)
                return minimumValue;
            if (_this__u8e3s4 > maximumValue)
                return maximumValue;
            return _this__u8e3s4;
        }
        function reversed_0(_this__u8e3s4) {
            return Companion_instance_8.fromClosedRange_y6bqsv_k$(_this__u8e3s4.last_1, _this__u8e3s4.first_1, -_this__u8e3s4.step_1 | 0);
        }
        function coerceAtMost(_this__u8e3s4, maximumValue) {
            return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
        }
        function coerceAtLeast_1(_this__u8e3s4, minimumValue) {
            return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
        }
        function coerceAtMost_0(_this__u8e3s4, maximumValue) {
            return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
        }
        function distinct_0(_this__u8e3s4) {
            return distinctBy(_this__u8e3s4, distinct$lambda);
        }
        function filter(_this__u8e3s4, predicate) {
            return new FilteringSequence(_this__u8e3s4, true, predicate);
        }
        function flatMap(_this__u8e3s4, transform) {
            return new FlatteningSequence(_this__u8e3s4, transform, Sequence$iterator$ref());
        }
        function distinctBy(_this__u8e3s4, selector) {
            return new DistinctSequence(_this__u8e3s4, selector);
        }
        function distinct$lambda(it) {
            return it;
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
        function Entry() {
        }
        function KtMap() {
        }
        function KtSet() {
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
        function longArray(size) {
            var tmp0 = 'LongArray';
            var array = fillArrayVal(Array(size), new Long(0, 0));
            array.$type$ = tmp0;
            return array;
        }
        function booleanArrayOf(arr) {
            var tmp0 = 'BooleanArray';
            var array = arr.slice();
            array.$type$ = tmp0;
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
        function bitwiseAnd(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return new Long(_this__u8e3s4.low_1 & other.low_1, _this__u8e3s4.high_1 & other.high_1);
        }
        function bitwiseOr(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return new Long(_this__u8e3s4.low_1 | other.low_1, _this__u8e3s4.high_1 | other.high_1);
        }
        function bitwiseXor(_this__u8e3s4, other) {
            _init_properties_boxedLong_kt__v24qrw();
            return new Long(_this__u8e3s4.low_1 ^ other.low_1, _this__u8e3s4.high_1 ^ other.high_1);
        }
        function shiftRightUnsigned(_this__u8e3s4, numBits) {
            _init_properties_boxedLong_kt__v24qrw();
            var numBits_0 = numBits & 63;
            if (numBits_0 === 0) {
                return _this__u8e3s4;
            }
            else {
                if (numBits_0 < 32) {
                    return new Long(_this__u8e3s4.low_1 >>> numBits_0 | 0 | _this__u8e3s4.high_1 << (32 - numBits_0 | 0), _this__u8e3s4.high_1 >>> numBits_0 | 0);
                }
                else {
                    var tmp;
                    if (numBits_0 === 32) {
                        tmp = new Long(_this__u8e3s4.high_1, 0);
                    }
                    else {
                        tmp = new Long(_this__u8e3s4.high_1 >>> (numBits_0 - 32 | 0) | 0, 0);
                    }
                    return tmp;
                }
            }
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
        function arrayToString(array) {
            return joinToString_1(array, ', ', '[', ']', VOID, VOID, arrayToString$lambda);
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
        function objectCreate(proto) {
            proto = proto === VOID ? null : proto;
            return Object.create(proto);
        }
        function defineProp(obj, name, getter, setter, enumerable) {
            return Object.defineProperty(obj, name, { configurable: true, get: getter, set: setter, enumerable: enumerable });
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
        function anyToString(o) {
            return Object.prototype.toString.call(o);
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
        function noWhenBranchMatchedException() {
            throw NoWhenBranchMatchedException_init_$Create$();
        }
        function THROW_NPE() {
            throw NullPointerException_init_$Create$();
        }
        function THROW_CCE() {
            throw ClassCastException_init_$Create$();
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
        function toByte(a) {
            return a << 24 >> 24;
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
        var propertyRefClassMetadataCache;
        function metadataObject() {
            _init_properties_reflectRuntime_kt__5r4uu3();
            return createMetadata('class', VOID, VOID, VOID, VOID, VOID);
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
        function isCallableReference(value) {
            return typeof value === 'function' && value.$flags != null && value.$arity != null;
        }
        function isJsArray(obj) {
            return Array.isArray(obj);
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
        function toTypedArray(_this__u8e3s4) {
            return [].slice.call(_this__u8e3s4);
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
        function fill(_this__u8e3s4, element, fromIndex, toIndex) {
            fromIndex = fromIndex === VOID ? 0 : fromIndex;
            toIndex = toIndex === VOID ? _this__u8e3s4.length : toIndex;
            Companion_instance_3.checkRangeIndexes_mmy49x_k$(fromIndex, toIndex, _this__u8e3s4.length);
            _this__u8e3s4.fill(element, fromIndex, toIndex);
        }
        function copyOf_0(_this__u8e3s4, newSize) {
            if (!(newSize >= 0)) {
                var message = 'Invalid new array size: ' + newSize + '.';
                throw IllegalArgumentException_init_$Create$_0(toString_1(message));
            }
            return arrayCopyResize(_this__u8e3s4, newSize, null);
        }
        function reverse(_this__u8e3s4) {
            var midPoint = (_this__u8e3s4.get_size_woubt6_k$() / 2 | 0) - 1 | 0;
            if (midPoint < 0)
                return Unit_instance;
            var reverseIndex = get_lastIndex_2(_this__u8e3s4);
            var inductionVariable = 0;
            if (inductionVariable <= midPoint)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp = _this__u8e3s4.get_c1px32_k$(index);
                    _this__u8e3s4.set_82063s_k$(index, _this__u8e3s4.get_c1px32_k$(reverseIndex));
                    _this__u8e3s4.set_82063s_k$(reverseIndex, tmp);
                    reverseIndex = reverseIndex - 1 | 0;
                } while (!(index === midPoint));
        }
        function Comparator() {
        }
        function eachCount(_this__u8e3s4) {
            var destination = LinkedHashMap_init_$Create$();
            var _iterator__ex2g4s = _this__u8e3s4.sourceIterator_2zqxcn_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var e = _iterator__ex2g4s.next_20eer_k$();
                var key = _this__u8e3s4.keyOf_d1fr09_k$(e);
                var accumulator = destination.get_wei43m_k$(key);
                var value = (accumulator == null && !destination.containsKey_aw81wo_k$(key) ? 0 : accumulator) + 1 | 0;
                destination.put_4fpzoq_k$(key, value);
            }
            return destination;
        }
        function isNaN_0(_this__u8e3s4) {
            return !(_this__u8e3s4 === _this__u8e3s4);
        }
        function isFinite(_this__u8e3s4) {
            return !isInfinite(_this__u8e3s4) && !isNaN_1(_this__u8e3s4);
        }
        function isFinite_0(_this__u8e3s4) {
            return !isInfinite_0(_this__u8e3s4) && !isNaN_0(_this__u8e3s4);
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
        function isInfinite(_this__u8e3s4) {
            return _this__u8e3s4 === Infinity || _this__u8e3s4 === -Infinity;
        }
        function isNaN_1(_this__u8e3s4) {
            return !(_this__u8e3s4 === _this__u8e3s4);
        }
        function isInfinite_0(_this__u8e3s4) {
            return _this__u8e3s4 === Infinity || _this__u8e3s4 === -Infinity;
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
        function terminateCollectionToArray(collectionSize, array) {
            return array;
        }
        function arrayOfNulls(reference, size) {
            return Array(size);
        }
        function sort_0(_this__u8e3s4) {
            collectionsSort(_this__u8e3s4, naturalOrder());
        }
        function listOf(element) {
            var tmp$ret$0 = [element];
            return new ArrayList(tmp$ret$0);
        }
        function setOf(element) {
            return hashSetOf([element]);
        }
        function sortWith_0(_this__u8e3s4, comparator) {
            collectionsSort(_this__u8e3s4, comparator);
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
        function mapCapacity(expectedSize) {
            return expectedSize;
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
        function AbstractMutableList() {
            AbstractMutableCollection.call(this);
            this.modCount_1 = 0;
        }
        protoOf(AbstractMutableList).add_utx5q5_k$ = function (element) {
            this.checkIsMutable_jn1ih0_k$();
            this.add_dl6gt3_k$(this.get_size_woubt6_k$(), element);
            return true;
        };
        protoOf(AbstractMutableList).addAll_h0epyi_k$ = function (index, elements) {
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this.get_size_woubt6_k$());
            this.checkIsMutable_jn1ih0_k$();
            var _index = index;
            var changed = false;
            var _iterator__ex2g4s = elements.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var e = _iterator__ex2g4s.next_20eer_k$();
                var _unary__edvuaz = _index;
                _index = _unary__edvuaz + 1 | 0;
                this.add_dl6gt3_k$(_unary__edvuaz, e);
                changed = true;
            }
            return changed;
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
        protoOf(AbstractMutableMap).createValuesView_4isqvv_k$ = function () {
            return new HashMapValuesDefault(this);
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
        protoOf(AbstractMutableMap).get_values_ksazhn_k$ = function () {
            var tmp0_elvis_lhs = this.valuesView_1;
            var tmp;
            if (tmp0_elvis_lhs == null) {
                var this_0 = this.createValuesView_4isqvv_k$();
                this.valuesView_1 = this_0;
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
        protoOf(ArrayList).addAll_h0epyi_k$ = function (index, elements) {
            this.checkIsMutable_jn1ih0_k$();
            insertionRangeCheck(this, index);
            if (index === this.get_size_woubt6_k$())
                return this.addAll_h3ej1q_k$(elements);
            if (elements.isEmpty_y1axqb_k$())
                return false;
            var tail = this.array_1.splice(index);
            this.addAll_h3ej1q_k$(elements);
            var offset = increaseLength(this, tail.length);
            var times = tail.length;
            var inductionVariable = 0;
            if (inductionVariable < times)
                do {
                    var index_0 = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    this.array_1[offset + index_0 | 0] = tail[index_0];
                } while (inductionVariable < times);
            this.modCount_1 = this.modCount_1 + 1 | 0;
            return true;
        };
        protoOf(ArrayList).removeAt_6niowx_k$ = function (index) {
            this.checkIsMutable_jn1ih0_k$();
            rangeCheck(this, index);
            this.modCount_1 = this.modCount_1 + 1 | 0;
            var tmp;
            if (index === get_lastIndex_2(this)) {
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
                mergeSort(array, 0, get_lastIndex(array), comparator);
            }
        }
        function sortArray(array) {
            if (getStableSortingIsSupported()) {
                var comparison = sortArray$lambda;
                array.sort(comparison);
            }
            else {
                mergeSort(array, 0, get_lastIndex(array), naturalOrder());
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
        protoOf(HashMap).containsValue_yf2ykl_k$ = function (value) {
            return this.internalMap_1.containsValue_yf2ykl_k$(value);
        };
        protoOf(HashMap).createKeysView_aa1bmb_k$ = function () {
            return new HashMapKeys(this.internalMap_1);
        };
        protoOf(HashMap).createValuesView_4isqvv_k$ = function () {
            return new HashMapValues(this.internalMap_1);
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
        function HashMapValues(backing) {
            AbstractMutableCollection.call(this);
            this.backing_1 = backing;
        }
        protoOf(HashMapValues).get_size_woubt6_k$ = function () {
            return this.backing_1.get_size_woubt6_k$();
        };
        protoOf(HashMapValues).isEmpty_y1axqb_k$ = function () {
            return this.backing_1.get_size_woubt6_k$() === 0;
        };
        protoOf(HashMapValues).contains_m22g8e_k$ = function (element) {
            return this.backing_1.containsValue_yf2ykl_k$(element);
        };
        protoOf(HashMapValues).contains_aljjnj_k$ = function (element) {
            if (!true)
                return false;
            return this.contains_m22g8e_k$(element);
        };
        protoOf(HashMapValues).add_sqnzo4_k$ = function (element) {
            throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(HashMapValues).add_utx5q5_k$ = function (element) {
            return this.add_sqnzo4_k$(element);
        };
        protoOf(HashMapValues).addAll_h3ejgd_k$ = function (elements) {
            throw UnsupportedOperationException_init_$Create$();
        };
        protoOf(HashMapValues).addAll_h3ej1q_k$ = function (elements) {
            return this.addAll_h3ejgd_k$(elements);
        };
        protoOf(HashMapValues).iterator_jk1svi_k$ = function () {
            return this.backing_1.valuesIterator_3ptos0_k$();
        };
        protoOf(HashMapValues).remove_xv0fr_k$ = function (element) {
            return this.backing_1.removeValue_ccp5hc_k$(element);
        };
        protoOf(HashMapValues).remove_cedx0m_k$ = function (element) {
            if (!true)
                return false;
            return this.remove_xv0fr_k$(element);
        };
        protoOf(HashMapValues).checkIsMutable_jn1ih0_k$ = function () {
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
        function HashMapValuesDefault$iterator$1($entryIterator) {
            this.$entryIterator_1 = $entryIterator;
        }
        protoOf(HashMapValuesDefault$iterator$1).hasNext_bitz1p_k$ = function () {
            return this.$entryIterator_1.hasNext_bitz1p_k$();
        };
        protoOf(HashMapValuesDefault$iterator$1).next_20eer_k$ = function () {
            return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$();
        };
        protoOf(HashMapValuesDefault$iterator$1).remove_ldkf9o_k$ = function () {
            return this.$entryIterator_1.remove_ldkf9o_k$();
        };
        function HashMapValuesDefault(backingMap) {
            AbstractMutableCollection.call(this);
            this.backingMap_1 = backingMap;
        }
        protoOf(HashMapValuesDefault).add_sqnzo4_k$ = function (element) {
            throw UnsupportedOperationException_init_$Create$_0('Add is not supported on values');
        };
        protoOf(HashMapValuesDefault).add_utx5q5_k$ = function (element) {
            return this.add_sqnzo4_k$(element);
        };
        protoOf(HashMapValuesDefault).contains_m22g8e_k$ = function (element) {
            return this.backingMap_1.containsValue_yf2ykl_k$(element);
        };
        protoOf(HashMapValuesDefault).contains_aljjnj_k$ = function (element) {
            if (!true)
                return false;
            return this.contains_m22g8e_k$(element);
        };
        protoOf(HashMapValuesDefault).iterator_jk1svi_k$ = function () {
            var entryIterator = this.backingMap_1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            return new HashMapValuesDefault$iterator$1(entryIterator);
        };
        protoOf(HashMapValuesDefault).get_size_woubt6_k$ = function () {
            return this.backingMap_1.get_size_woubt6_k$();
        };
        protoOf(HashMapValuesDefault).checkIsMutable_jn1ih0_k$ = function () {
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
        function HashSet_init_$Init$_2(initialCapacity, loadFactor, $this) {
            HashSet_init_$Init$(InternalHashMap_init_$Create$_1(initialCapacity, loadFactor), $this);
            return $this;
        }
        function HashSet_init_$Init$_3(initialCapacity, $this) {
            HashSet_init_$Init$_2(initialCapacity, 1.0, $this);
            return $this;
        }
        function HashSet_init_$Create$_0(initialCapacity) {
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
            return takeHighestOneBit(imul(coerceAtLeast(capacity, 1), 3));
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
        function findValue($this, value) {
            var i = $this.length_1;
            $l$loop: while (true) {
                i = i - 1 | 0;
                if (!(i >= 0)) {
                    break $l$loop;
                }
                if ($this.presenceArray_1[i] >= 0 && equals(ensureNotNull($this.valuesArray_1)[i], value))
                    return i;
            }
            return -1;
        }
        function addKey($this, key) {
            $this.checkIsMutable_h5js84_k$();
            retry: while (true) {
                var hash_0 = hash($this, key);
                var tentativeMaxProbeDistance = coerceAtMost(imul($this.maxProbeDistance_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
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
        function ValuesItr(map) {
            Itr.call(this, map);
        }
        protoOf(ValuesItr).next_20eer_k$ = function () {
            this.checkForComodification_o4dljl_k$();
            if (this.index_1 >= this.map_1.length_1)
                throw NoSuchElementException_init_$Create$();
            var tmp = this;
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            tmp.lastIndex_1 = _unary__edvuaz;
            var result = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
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
        protoOf(InternalHashMap).containsValue_yf2ykl_k$ = function (value) {
            return findValue(this, value) >= 0;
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
        protoOf(InternalHashMap).removeValue_ccp5hc_k$ = function (value) {
            this.checkIsMutable_h5js84_k$();
            var index = findValue(this, value);
            if (index < 0)
                return false;
            removeEntryAt(this, index);
            return true;
        };
        protoOf(InternalHashMap).keysIterator_mjslfm_k$ = function () {
            return new KeysItr(this);
        };
        protoOf(InternalHashMap).valuesIterator_3ptos0_k$ = function () {
            return new ValuesItr(this);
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
        function RandomAccess() {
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
        function NoWhenBranchMatchedException_init_$Init$($this) {
            RuntimeException_init_$Init$($this);
            NoWhenBranchMatchedException.call($this);
            return $this;
        }
        function NoWhenBranchMatchedException_init_$Create$() {
            var tmp = NoWhenBranchMatchedException_init_$Init$(objectCreate(protoOf(NoWhenBranchMatchedException)));
            captureStack(tmp, NoWhenBranchMatchedException_init_$Create$);
            return tmp;
        }
        function NoWhenBranchMatchedException() {
            captureStack(this, NoWhenBranchMatchedException);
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
            return joinToString_2(this, ', ', '[', ']', VOID, VOID, AbstractCollection$toString$lambda(this));
        };
        protoOf(AbstractCollection).toArray = function () {
            return collectionToArray(this);
        };
        function tryToComputeNext($this) {
            $this.state_1 = 3;
            $this.computeNext_o8do8q_k$();
            return $this.state_1 === 1;
        }
        function AbstractIterator() {
            this.state_1 = 0;
            this.nextValue_1 = null;
        }
        protoOf(AbstractIterator).hasNext_bitz1p_k$ = function () {
            var tmp;
            switch (this.state_1) {
                case 2:
                    tmp = false;
                    break;
                case 1:
                    tmp = true;
                    break;
                case 0:
                    tmp = tryToComputeNext(this);
                    break;
                default:
                    throw IllegalArgumentException_init_$Create$_0('hasNext called when the iterator is in the FAILED state.');
            }
            return tmp;
        };
        protoOf(AbstractIterator).next_20eer_k$ = function () {
            if (this.state_1 === 1) {
                this.state_1 = 0;
                return this.nextValue_1;
            }
            if (this.state_1 === 2 || !tryToComputeNext(this)) {
                throw NoSuchElementException_init_$Create$();
            }
            this.state_1 = 0;
            return this.nextValue_1;
        };
        protoOf(AbstractIterator).setNext_vbbbu2_k$ = function (value) {
            this.nextValue_1 = value;
            this.state_1 = 1;
        };
        protoOf(AbstractIterator).done_wskjm6_k$ = function () {
            this.state_1 = 2;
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
        protoOf(AbstractList).indexOf_si1fv9_k$ = function (element) {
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
        protoOf(AbstractList).listIterator_70e65o_k$ = function (index) {
            return new ListIteratorImpl_0(this, index);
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
        function AbstractMap$values$1$iterator$1($entryIterator) {
            this.$entryIterator_1 = $entryIterator;
        }
        protoOf(AbstractMap$values$1$iterator$1).hasNext_bitz1p_k$ = function () {
            return this.$entryIterator_1.hasNext_bitz1p_k$();
        };
        protoOf(AbstractMap$values$1$iterator$1).next_20eer_k$ = function () {
            return this.$entryIterator_1.next_20eer_k$().get_value_j01efc_k$();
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
        function AbstractMap$values$1(this$0) {
            this.this$0__1 = this$0;
            AbstractCollection.call(this);
        }
        protoOf(AbstractMap$values$1).contains_m22g8e_k$ = function (element) {
            return this.this$0__1.containsValue_yf2ykl_k$(element);
        };
        protoOf(AbstractMap$values$1).contains_aljjnj_k$ = function (element) {
            if (!true)
                return false;
            return this.contains_m22g8e_k$(element);
        };
        protoOf(AbstractMap$values$1).iterator_jk1svi_k$ = function () {
            var entryIterator = this.this$0__1.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            return new AbstractMap$values$1$iterator$1(entryIterator);
        };
        protoOf(AbstractMap$values$1).get_size_woubt6_k$ = function () {
            return this.this$0__1.get_size_woubt6_k$();
        };
        function AbstractMap() {
            this._keys_1 = null;
            this._values_1 = null;
        }
        protoOf(AbstractMap).containsKey_aw81wo_k$ = function (key) {
            return !(implFindEntry(this, key) == null);
        };
        protoOf(AbstractMap).containsValue_yf2ykl_k$ = function (value) {
            var tmp0 = this.get_entries_p20ztl_k$();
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
                    tmp$ret$0 = false;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    if (equals(element.get_value_j01efc_k$(), value)) {
                        tmp$ret$0 = true;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = false;
            }
            return tmp$ret$0;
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
            return joinToString_2(tmp, ', ', '{', '}', VOID, VOID, AbstractMap$toString$lambda(this));
        };
        protoOf(AbstractMap).get_values_ksazhn_k$ = function () {
            if (this._values_1 == null) {
                var tmp = this;
                tmp._values_1 = new AbstractMap$values$1(this);
            }
            return ensureNotNull(this._values_1);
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
        function ArrayDeque_init_$Init$($this) {
            AbstractMutableList.call($this);
            ArrayDeque.call($this);
            $this.elementData_1 = Companion_getInstance_6().emptyElementData_1;
            return $this;
        }
        function ArrayDeque_init_$Create$() {
            return ArrayDeque_init_$Init$(objectCreate(protoOf(ArrayDeque)));
        }
        function ensureCapacity_0($this, minCapacity) {
            if (minCapacity < 0)
                throw IllegalStateException_init_$Create$_0('Deque is too big.');
            if (minCapacity <= $this.elementData_1.length)
                return Unit_instance;
            if ($this.elementData_1 === Companion_getInstance_6().emptyElementData_1) {
                var tmp = $this;
                var size = coerceAtLeast(minCapacity, 10);
                tmp.elementData_1 = Array(size);
                return Unit_instance;
            }
            var newCapacity = Companion_instance_3.newCapacity_k5ozfy_k$($this.elementData_1.length, minCapacity);
            copyElements($this, newCapacity);
        }
        function copyElements($this, newCapacity) {
            var newElements = Array(newCapacity);
            var tmp0 = $this.elementData_1;
            var tmp6 = $this.head_1;
            var endIndex = $this.elementData_1.length;
            arrayCopy(tmp0, newElements, 0, tmp6, endIndex);
            var tmp0_0 = $this.elementData_1;
            var tmp4 = $this.elementData_1.length - $this.head_1 | 0;
            var endIndex_0 = $this.head_1;
            arrayCopy(tmp0_0, newElements, tmp4, 0, endIndex_0);
            $this.head_1 = 0;
            $this.elementData_1 = newElements;
        }
        function positiveMod($this, index) {
            return index >= $this.elementData_1.length ? index - $this.elementData_1.length | 0 : index;
        }
        function negativeMod($this, index) {
            return index < 0 ? index + $this.elementData_1.length | 0 : index;
        }
        function incremented($this, index) {
            return index === get_lastIndex($this.elementData_1) ? 0 : index + 1 | 0;
        }
        function decremented($this, index) {
            return index === 0 ? get_lastIndex($this.elementData_1) : index - 1 | 0;
        }
        function copyCollectionElements($this, internalIndex, elements) {
            var iterator = elements.iterator_jk1svi_k$();
            var inductionVariable = internalIndex;
            var last = $this.elementData_1.length;
            if (inductionVariable < last)
                $l$loop: do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (!iterator.hasNext_bitz1p_k$())
                        break $l$loop;
                    $this.elementData_1[index] = iterator.next_20eer_k$();
                } while (inductionVariable < last);
            var inductionVariable_0 = 0;
            var last_0 = $this.head_1;
            if (inductionVariable_0 < last_0)
                $l$loop_0: do {
                    var index_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    if (!iterator.hasNext_bitz1p_k$())
                        break $l$loop_0;
                    $this.elementData_1[index_0] = iterator.next_20eer_k$();
                } while (inductionVariable_0 < last_0);
            $this.size_1 = $this.size_1 + elements.get_size_woubt6_k$() | 0;
        }
        function nullifyNonEmpty($this, internalFromIndex, internalToIndex) {
            if (internalFromIndex < internalToIndex) {
                fill($this.elementData_1, null, internalFromIndex, internalToIndex);
            }
            else {
                fill($this.elementData_1, null, internalFromIndex, $this.elementData_1.length);
                fill($this.elementData_1, null, 0, internalToIndex);
            }
        }
        function registerModification_0($this) {
            $this.modCount_1 = $this.modCount_1 + 1 | 0;
        }
        function Companion_6() {
            Companion_instance_6 = this;
            var tmp = this;
            tmp.emptyElementData_1 = [];
            this.defaultMinCapacity_1 = 10;
        }
        var Companion_instance_6;
        function Companion_getInstance_6() {
            if (Companion_instance_6 == null)
                new Companion_6();
            return Companion_instance_6;
        }
        protoOf(ArrayDeque).get_size_woubt6_k$ = function () {
            return this.size_1;
        };
        protoOf(ArrayDeque).isEmpty_y1axqb_k$ = function () {
            return this.size_1 === 0;
        };
        protoOf(ArrayDeque).addFirst_7io6zl_k$ = function (element) {
            registerModification_0(this);
            ensureCapacity_0(this, this.size_1 + 1 | 0);
            this.head_1 = decremented(this, this.head_1);
            this.elementData_1[this.head_1] = element;
            this.size_1 = this.size_1 + 1 | 0;
        };
        protoOf(ArrayDeque).addLast_gaaijb_k$ = function (element) {
            registerModification_0(this);
            ensureCapacity_0(this, this.size_1 + 1 | 0);
            var tmp = this.elementData_1;
            var index = this.size_1;
            tmp[positiveMod(this, this.head_1 + index | 0)] = element;
            this.size_1 = this.size_1 + 1 | 0;
        };
        protoOf(ArrayDeque).removeFirst_58pi0k_k$ = function () {
            if (this.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$_0('ArrayDeque is empty.');
            registerModification_0(this);
            var internalIndex = this.head_1;
            var element = this.elementData_1[internalIndex];
            this.elementData_1[this.head_1] = null;
            this.head_1 = incremented(this, this.head_1);
            this.size_1 = this.size_1 - 1 | 0;
            return element;
        };
        protoOf(ArrayDeque).removeLast_i5wx8a_k$ = function () {
            if (this.isEmpty_y1axqb_k$())
                throw NoSuchElementException_init_$Create$_0('ArrayDeque is empty.');
            registerModification_0(this);
            var index = get_lastIndex_2(this);
            var internalLastIndex = positiveMod(this, this.head_1 + index | 0);
            var element = this.elementData_1[internalLastIndex];
            this.elementData_1[internalLastIndex] = null;
            this.size_1 = this.size_1 - 1 | 0;
            return element;
        };
        protoOf(ArrayDeque).add_utx5q5_k$ = function (element) {
            this.addLast_gaaijb_k$(element);
            return true;
        };
        protoOf(ArrayDeque).add_dl6gt3_k$ = function (index, element) {
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this.size_1);
            if (index === this.size_1) {
                this.addLast_gaaijb_k$(element);
                return Unit_instance;
            }
            else if (index === 0) {
                this.addFirst_7io6zl_k$(element);
                return Unit_instance;
            }
            registerModification_0(this);
            ensureCapacity_0(this, this.size_1 + 1 | 0);
            var internalIndex = positiveMod(this, this.head_1 + index | 0);
            if (index < (this.size_1 + 1 | 0) >> 1) {
                var decrementedInternalIndex = decremented(this, internalIndex);
                var decrementedHead = decremented(this, this.head_1);
                if (decrementedInternalIndex >= this.head_1) {
                    this.elementData_1[decrementedHead] = this.elementData_1[this.head_1];
                    var tmp0 = this.elementData_1;
                    var tmp2 = this.elementData_1;
                    var tmp4 = this.head_1;
                    var tmp6 = this.head_1 + 1 | 0;
                    var endIndex = decrementedInternalIndex + 1 | 0;
                    arrayCopy(tmp0, tmp2, tmp4, tmp6, endIndex);
                }
                else {
                    var tmp0_0 = this.elementData_1;
                    var tmp2_0 = this.elementData_1;
                    var tmp4_0 = this.head_1 - 1 | 0;
                    var tmp6_0 = this.head_1;
                    var endIndex_0 = this.elementData_1.length;
                    arrayCopy(tmp0_0, tmp2_0, tmp4_0, tmp6_0, endIndex_0);
                    this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                    var tmp0_1 = this.elementData_1;
                    var tmp2_1 = this.elementData_1;
                    var endIndex_1 = decrementedInternalIndex + 1 | 0;
                    arrayCopy(tmp0_1, tmp2_1, 0, 1, endIndex_1);
                }
                this.elementData_1[decrementedInternalIndex] = element;
                this.head_1 = decrementedHead;
            }
            else {
                var index_0 = this.size_1;
                var tail = positiveMod(this, this.head_1 + index_0 | 0);
                if (internalIndex < tail) {
                    var tmp0_2 = this.elementData_1;
                    var tmp2_2 = this.elementData_1;
                    var destinationOffset = internalIndex + 1 | 0;
                    arrayCopy(tmp0_2, tmp2_2, destinationOffset, internalIndex, tail);
                }
                else {
                    var tmp0_3 = this.elementData_1;
                    var destination = this.elementData_1;
                    arrayCopy(tmp0_3, destination, 1, 0, tail);
                    this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                    var tmp0_4 = this.elementData_1;
                    var tmp2_3 = this.elementData_1;
                    var tmp4_1 = internalIndex + 1 | 0;
                    var endIndex_2 = this.elementData_1.length - 1 | 0;
                    arrayCopy(tmp0_4, tmp2_3, tmp4_1, internalIndex, endIndex_2);
                }
                this.elementData_1[internalIndex] = element;
            }
            this.size_1 = this.size_1 + 1 | 0;
        };
        protoOf(ArrayDeque).addAll_h3ej1q_k$ = function (elements) {
            if (elements.isEmpty_y1axqb_k$())
                return false;
            registerModification_0(this);
            ensureCapacity_0(this, this.size_1 + elements.get_size_woubt6_k$() | 0);
            var index = this.size_1;
            var tmp$ret$0 = positiveMod(this, this.head_1 + index | 0);
            copyCollectionElements(this, tmp$ret$0, elements);
            return true;
        };
        protoOf(ArrayDeque).addAll_h0epyi_k$ = function (index, elements) {
            Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this.size_1);
            if (elements.isEmpty_y1axqb_k$()) {
                return false;
            }
            else if (index === this.size_1) {
                return this.addAll_h3ej1q_k$(elements);
            }
            registerModification_0(this);
            ensureCapacity_0(this, this.size_1 + elements.get_size_woubt6_k$() | 0);
            var index_0 = this.size_1;
            var tail = positiveMod(this, this.head_1 + index_0 | 0);
            var internalIndex = positiveMod(this, this.head_1 + index | 0);
            var elementsSize = elements.get_size_woubt6_k$();
            if (index < (this.size_1 + 1 | 0) >> 1) {
                var shiftedHead = this.head_1 - elementsSize | 0;
                if (internalIndex >= this.head_1) {
                    if (shiftedHead >= 0) {
                        var tmp0 = this.elementData_1;
                        var tmp2 = this.elementData_1;
                        var tmp4 = shiftedHead;
                        var startIndex = this.head_1;
                        arrayCopy(tmp0, tmp2, tmp4, startIndex, internalIndex);
                    }
                    else {
                        shiftedHead = shiftedHead + this.elementData_1.length | 0;
                        var elementsToShift = internalIndex - this.head_1 | 0;
                        var shiftToBack = this.elementData_1.length - shiftedHead | 0;
                        if (shiftToBack >= elementsToShift) {
                            var tmp0_0 = this.elementData_1;
                            var tmp2_0 = this.elementData_1;
                            var tmp4_0 = shiftedHead;
                            var startIndex_0 = this.head_1;
                            arrayCopy(tmp0_0, tmp2_0, tmp4_0, startIndex_0, internalIndex);
                        }
                        else {
                            var tmp0_1 = this.elementData_1;
                            var tmp2_1 = this.elementData_1;
                            var tmp4_1 = shiftedHead;
                            var tmp6 = this.head_1;
                            var endIndex = this.head_1 + shiftToBack | 0;
                            arrayCopy(tmp0_1, tmp2_1, tmp4_1, tmp6, endIndex);
                            var tmp0_2 = this.elementData_1;
                            var tmp2_2 = this.elementData_1;
                            var startIndex_1 = this.head_1 + shiftToBack | 0;
                            arrayCopy(tmp0_2, tmp2_2, 0, startIndex_1, internalIndex);
                        }
                    }
                }
                else {
                    var tmp0_3 = this.elementData_1;
                    var tmp2_3 = this.elementData_1;
                    var tmp4_2 = shiftedHead;
                    var tmp6_0 = this.head_1;
                    var endIndex_0 = this.elementData_1.length;
                    arrayCopy(tmp0_3, tmp2_3, tmp4_2, tmp6_0, endIndex_0);
                    if (elementsSize >= internalIndex) {
                        var tmp0_4 = this.elementData_1;
                        var tmp2_4 = this.elementData_1;
                        var destinationOffset = this.elementData_1.length - elementsSize | 0;
                        arrayCopy(tmp0_4, tmp2_4, destinationOffset, 0, internalIndex);
                    }
                    else {
                        var tmp0_5 = this.elementData_1;
                        var tmp2_5 = this.elementData_1;
                        var destinationOffset_0 = this.elementData_1.length - elementsSize | 0;
                        arrayCopy(tmp0_5, tmp2_5, destinationOffset_0, 0, elementsSize);
                        var tmp0_6 = this.elementData_1;
                        var destination = this.elementData_1;
                        arrayCopy(tmp0_6, destination, 0, elementsSize, internalIndex);
                    }
                }
                this.head_1 = shiftedHead;
                copyCollectionElements(this, negativeMod(this, internalIndex - elementsSize | 0), elements);
            }
            else {
                var shiftedInternalIndex = internalIndex + elementsSize | 0;
                if (internalIndex < tail) {
                    if ((tail + elementsSize | 0) <= this.elementData_1.length) {
                        var tmp0_7 = this.elementData_1;
                        var destination_0 = this.elementData_1;
                        arrayCopy(tmp0_7, destination_0, shiftedInternalIndex, internalIndex, tail);
                    }
                    else {
                        if (shiftedInternalIndex >= this.elementData_1.length) {
                            var tmp0_8 = this.elementData_1;
                            var tmp2_6 = this.elementData_1;
                            var destinationOffset_1 = shiftedInternalIndex - this.elementData_1.length | 0;
                            arrayCopy(tmp0_8, tmp2_6, destinationOffset_1, internalIndex, tail);
                        }
                        else {
                            var shiftToFront = (tail + elementsSize | 0) - this.elementData_1.length | 0;
                            var tmp0_9 = this.elementData_1;
                            var tmp2_7 = this.elementData_1;
                            var startIndex_2 = tail - shiftToFront | 0;
                            arrayCopy(tmp0_9, tmp2_7, 0, startIndex_2, tail);
                            var tmp0_10 = this.elementData_1;
                            var tmp2_8 = this.elementData_1;
                            var endIndex_1 = tail - shiftToFront | 0;
                            arrayCopy(tmp0_10, tmp2_8, shiftedInternalIndex, internalIndex, endIndex_1);
                        }
                    }
                }
                else {
                    var tmp0_11 = this.elementData_1;
                    var destination_1 = this.elementData_1;
                    arrayCopy(tmp0_11, destination_1, elementsSize, 0, tail);
                    if (shiftedInternalIndex >= this.elementData_1.length) {
                        var tmp0_12 = this.elementData_1;
                        var tmp2_9 = this.elementData_1;
                        var tmp4_3 = shiftedInternalIndex - this.elementData_1.length | 0;
                        var endIndex_2 = this.elementData_1.length;
                        arrayCopy(tmp0_12, tmp2_9, tmp4_3, internalIndex, endIndex_2);
                    }
                    else {
                        var tmp0_13 = this.elementData_1;
                        var tmp2_10 = this.elementData_1;
                        var tmp6_1 = this.elementData_1.length - elementsSize | 0;
                        var endIndex_3 = this.elementData_1.length;
                        arrayCopy(tmp0_13, tmp2_10, 0, tmp6_1, endIndex_3);
                        var tmp0_14 = this.elementData_1;
                        var tmp2_11 = this.elementData_1;
                        var endIndex_4 = this.elementData_1.length - elementsSize | 0;
                        arrayCopy(tmp0_14, tmp2_11, shiftedInternalIndex, internalIndex, endIndex_4);
                    }
                }
                copyCollectionElements(this, internalIndex, elements);
            }
            return true;
        };
        protoOf(ArrayDeque).get_c1px32_k$ = function (index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this.size_1);
            var internalIndex = positiveMod(this, this.head_1 + index | 0);
            return this.elementData_1[internalIndex];
        };
        protoOf(ArrayDeque).set_82063s_k$ = function (index, element) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this.size_1);
            var internalIndex = positiveMod(this, this.head_1 + index | 0);
            var oldElement = this.elementData_1[internalIndex];
            this.elementData_1[internalIndex] = element;
            return oldElement;
        };
        protoOf(ArrayDeque).contains_aljjnj_k$ = function (element) {
            return !(this.indexOf_si1fv9_k$(element) === -1);
        };
        protoOf(ArrayDeque).indexOf_si1fv9_k$ = function (element) {
            var index = this.size_1;
            var tail = positiveMod(this, this.head_1 + index | 0);
            if (this.head_1 < tail) {
                var inductionVariable = this.head_1;
                if (inductionVariable < tail)
                    do {
                        var index_0 = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        if (equals(element, this.elementData_1[index_0]))
                            return index_0 - this.head_1 | 0;
                    } while (inductionVariable < tail);
            }
            else {
                var tmp;
                if (!this.isEmpty_y1axqb_k$()) {
                    tmp = this.head_1 >= tail;
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    var inductionVariable_0 = this.head_1;
                    var last = this.elementData_1.length;
                    if (inductionVariable_0 < last)
                        do {
                            var index_1 = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            if (equals(element, this.elementData_1[index_1]))
                                return index_1 - this.head_1 | 0;
                        } while (inductionVariable_0 < last);
                    var inductionVariable_1 = 0;
                    if (inductionVariable_1 < tail)
                        do {
                            var index_2 = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            if (equals(element, this.elementData_1[index_2]))
                                return (index_2 + this.elementData_1.length | 0) - this.head_1 | 0;
                        } while (inductionVariable_1 < tail);
                }
            }
            return -1;
        };
        protoOf(ArrayDeque).remove_cedx0m_k$ = function (element) {
            var index = this.indexOf_si1fv9_k$(element);
            if (index === -1)
                return false;
            this.removeAt_6niowx_k$(index);
            return true;
        };
        protoOf(ArrayDeque).removeAt_6niowx_k$ = function (index) {
            Companion_instance_3.checkElementIndex_s0yg86_k$(index, this.size_1);
            if (index === get_lastIndex_2(this)) {
                return this.removeLast_i5wx8a_k$();
            }
            else if (index === 0) {
                return this.removeFirst_58pi0k_k$();
            }
            registerModification_0(this);
            var internalIndex = positiveMod(this, this.head_1 + index | 0);
            var element = this.elementData_1[internalIndex];
            if (index < this.size_1 >> 1) {
                if (internalIndex >= this.head_1) {
                    var tmp0 = this.elementData_1;
                    var tmp2 = this.elementData_1;
                    var tmp4 = this.head_1 + 1 | 0;
                    var startIndex = this.head_1;
                    arrayCopy(tmp0, tmp2, tmp4, startIndex, internalIndex);
                }
                else {
                    var tmp0_0 = this.elementData_1;
                    var destination = this.elementData_1;
                    arrayCopy(tmp0_0, destination, 1, 0, internalIndex);
                    this.elementData_1[0] = this.elementData_1[this.elementData_1.length - 1 | 0];
                    var tmp0_1 = this.elementData_1;
                    var tmp2_0 = this.elementData_1;
                    var tmp4_0 = this.head_1 + 1 | 0;
                    var tmp6 = this.head_1;
                    var endIndex = this.elementData_1.length - 1 | 0;
                    arrayCopy(tmp0_1, tmp2_0, tmp4_0, tmp6, endIndex);
                }
                this.elementData_1[this.head_1] = null;
                this.head_1 = incremented(this, this.head_1);
            }
            else {
                var index_0 = get_lastIndex_2(this);
                var internalLastIndex = positiveMod(this, this.head_1 + index_0 | 0);
                if (internalIndex <= internalLastIndex) {
                    var tmp0_2 = this.elementData_1;
                    var tmp2_1 = this.elementData_1;
                    var tmp6_0 = internalIndex + 1 | 0;
                    var endIndex_0 = internalLastIndex + 1 | 0;
                    arrayCopy(tmp0_2, tmp2_1, internalIndex, tmp6_0, endIndex_0);
                }
                else {
                    var tmp0_3 = this.elementData_1;
                    var tmp2_2 = this.elementData_1;
                    var tmp6_1 = internalIndex + 1 | 0;
                    var endIndex_1 = this.elementData_1.length;
                    arrayCopy(tmp0_3, tmp2_2, internalIndex, tmp6_1, endIndex_1);
                    this.elementData_1[this.elementData_1.length - 1 | 0] = this.elementData_1[0];
                    var tmp0_4 = this.elementData_1;
                    var tmp2_3 = this.elementData_1;
                    var endIndex_2 = internalLastIndex + 1 | 0;
                    arrayCopy(tmp0_4, tmp2_3, 0, 1, endIndex_2);
                }
                this.elementData_1[internalLastIndex] = null;
            }
            this.size_1 = this.size_1 - 1 | 0;
            return element;
        };
        protoOf(ArrayDeque).clear_j9egeb_k$ = function () {
            if (!this.isEmpty_y1axqb_k$()) {
                registerModification_0(this);
                var index = this.size_1;
                var tail = positiveMod(this, this.head_1 + index | 0);
                nullifyNonEmpty(this, this.head_1, tail);
            }
            this.head_1 = 0;
            this.size_1 = 0;
        };
        protoOf(ArrayDeque).toArray_6cwqme_k$ = function (array) {
            var tmp = array.length >= this.size_1 ? array : arrayOfNulls(array, this.size_1);
            var dest = isArray(tmp) ? tmp : THROW_CCE();
            var index = this.size_1;
            var tail = positiveMod(this, this.head_1 + index | 0);
            if (this.head_1 < tail) {
                var tmp0 = this.elementData_1;
                var startIndex = this.head_1;
                arrayCopy(tmp0, dest, 0, startIndex, tail);
            }
            else {
                if (!this.isEmpty_y1axqb_k$()) {
                    var tmp0_0 = this.elementData_1;
                    var tmp6 = this.head_1;
                    var endIndex = this.elementData_1.length;
                    arrayCopy(tmp0_0, dest, 0, tmp6, endIndex);
                    var tmp0_1 = this.elementData_1;
                    var destinationOffset = this.elementData_1.length - this.head_1 | 0;
                    arrayCopy(tmp0_1, dest, destinationOffset, 0, tail);
                }
            }
            var tmp_0 = terminateCollectionToArray(this.size_1, dest);
            return isArray(tmp_0) ? tmp_0 : THROW_CCE();
        };
        protoOf(ArrayDeque).toArray_jjyjqa_k$ = function () {
            var size = this.size_1;
            var tmp$ret$0 = Array(size);
            return this.toArray_6cwqme_k$(tmp$ret$0);
        };
        protoOf(ArrayDeque).toArray = function () {
            return this.toArray_jjyjqa_k$();
        };
        function ArrayDeque() {
            Companion_getInstance_6();
            this.head_1 = 0;
            this.size_1 = 0;
        }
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
        function listOf_0(elements) {
            return elements.length > 0 ? asList(elements) : emptyList();
        }
        function emptyList() {
            return EmptyList_getInstance();
        }
        function get_lastIndex_2(_this__u8e3s4) {
            return _this__u8e3s4.get_size_woubt6_k$() - 1 | 0;
        }
        function get_indices_1(_this__u8e3s4) {
            return numberRangeToNumber(0, _this__u8e3s4.get_size_woubt6_k$() - 1 | 0);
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
        protoOf(EmptyList).contains_a7ux40_k$ = function (element) {
            return false;
        };
        protoOf(EmptyList).contains_aljjnj_k$ = function (element) {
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
        protoOf(EmptyList).get_c1px32_k$ = function (index) {
            throw IndexOutOfBoundsException_init_$Create$_0("Empty list doesn't contain element at index " + index + '.');
        };
        protoOf(EmptyList).indexOf_31ms1i_k$ = function (element) {
            return -1;
        };
        protoOf(EmptyList).indexOf_si1fv9_k$ = function (element) {
            if (!false)
                return -1;
            var tmp;
            if (false) {
                tmp = element;
            }
            else {
                tmp = THROW_CCE();
            }
            return this.indexOf_31ms1i_k$(tmp);
        };
        protoOf(EmptyList).iterator_jk1svi_k$ = function () {
            return EmptyIterator_instance;
        };
        protoOf(EmptyList).listIterator_70e65o_k$ = function (index) {
            if (!(index === 0))
                throw IndexOutOfBoundsException_init_$Create$_0('Index: ' + index);
            return EmptyIterator_instance;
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
        function throwCountOverflow() {
            throw ArithmeticException_init_$Create$_0('Count overflow has happened.');
        }
        function throwIndexOverflow() {
            throw ArithmeticException_init_$Create$_0('Index overflow has happened.');
        }
        function IndexedValue(index, value) {
            this.index_1 = index;
            this.value_1 = value;
        }
        protoOf(IndexedValue).component1_7eebsc_k$ = function () {
            return this.index_1;
        };
        protoOf(IndexedValue).component2_7eebsb_k$ = function () {
            return this.value_1;
        };
        protoOf(IndexedValue).toString = function () {
            return 'IndexedValue(index=' + this.index_1 + ', value=' + toString_0(this.value_1) + ')';
        };
        protoOf(IndexedValue).hashCode = function () {
            var result = this.index_1;
            result = imul(result, 31) + (this.value_1 == null ? 0 : hashCode_0(this.value_1)) | 0;
            return result;
        };
        protoOf(IndexedValue).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof IndexedValue))
                return false;
            if (!(this.index_1 === other.index_1))
                return false;
            if (!equals(this.value_1, other.value_1))
                return false;
            return true;
        };
        function flatten(_this__u8e3s4) {
            var result = ArrayList_init_$Create$();
            var _iterator__ex2g4s = _this__u8e3s4.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                addAll(result, element);
            }
            return result;
        }
        function IndexingIterable(iteratorFactory) {
            this.iteratorFactory_1 = iteratorFactory;
        }
        protoOf(IndexingIterable).iterator_jk1svi_k$ = function () {
            return new IndexingIterator(this.iteratorFactory_1());
        };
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
        function IndexingIterator(iterator) {
            this.iterator_1 = iterator;
            this.index_1 = 0;
        }
        protoOf(IndexingIterator).hasNext_bitz1p_k$ = function () {
            return this.iterator_1.hasNext_bitz1p_k$();
        };
        protoOf(IndexingIterator).next_20eer_k$ = function () {
            var _unary__edvuaz = this.index_1;
            this.index_1 = _unary__edvuaz + 1 | 0;
            return new IndexedValue(checkIndexOverflow(_unary__edvuaz), this.iterator_1.next_20eer_k$());
        };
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
        function asReversed(_this__u8e3s4) {
            return new ReversedListReadOnly(_this__u8e3s4);
        }
        function ReversedListReadOnly$listIterator$1(this$0, $index) {
            this.this$0__1 = this$0;
            this.delegateIterator_1 = this$0.delegate_1.listIterator_70e65o_k$(reversePositionIndex(this$0, $index));
        }
        protoOf(ReversedListReadOnly$listIterator$1).hasNext_bitz1p_k$ = function () {
            return this.delegateIterator_1.hasPrevious_qh0629_k$();
        };
        protoOf(ReversedListReadOnly$listIterator$1).hasPrevious_qh0629_k$ = function () {
            return this.delegateIterator_1.hasNext_bitz1p_k$();
        };
        protoOf(ReversedListReadOnly$listIterator$1).next_20eer_k$ = function () {
            return this.delegateIterator_1.previous_l2dfd5_k$();
        };
        protoOf(ReversedListReadOnly$listIterator$1).previous_l2dfd5_k$ = function () {
            return this.delegateIterator_1.next_20eer_k$();
        };
        function ReversedListReadOnly(delegate) {
            AbstractList.call(this);
            this.delegate_1 = delegate;
        }
        protoOf(ReversedListReadOnly).get_size_woubt6_k$ = function () {
            return this.delegate_1.get_size_woubt6_k$();
        };
        protoOf(ReversedListReadOnly).get_c1px32_k$ = function (index) {
            return this.delegate_1.get_c1px32_k$(reverseElementIndex(this, index));
        };
        protoOf(ReversedListReadOnly).iterator_jk1svi_k$ = function () {
            return this.listIterator_70e65o_k$(0);
        };
        protoOf(ReversedListReadOnly).listIterator_70e65o_k$ = function (index) {
            return new ReversedListReadOnly$listIterator$1(this, index);
        };
        function reverseElementIndex(_this__u8e3s4, index) {
            var tmp;
            if (0 <= index ? index <= get_lastIndex_2(_this__u8e3s4) : false) {
                tmp = get_lastIndex_2(_this__u8e3s4) - index | 0;
            }
            else {
                throw IndexOutOfBoundsException_init_$Create$_0('Element index ' + index + ' must be in range [' + numberRangeToNumber(0, get_lastIndex_2(_this__u8e3s4)).toString() + '].');
            }
            return tmp;
        }
        function reversePositionIndex(_this__u8e3s4, index) {
            var tmp;
            if (0 <= index ? index <= _this__u8e3s4.get_size_woubt6_k$() : false) {
                tmp = _this__u8e3s4.get_size_woubt6_k$() - index | 0;
            }
            else {
                throw IndexOutOfBoundsException_init_$Create$_0('Position index ' + index + ' must be in range [' + numberRangeToNumber(0, _this__u8e3s4.get_size_woubt6_k$()).toString() + '].');
            }
            return tmp;
        }
        function Sequence$iterator$ref() {
            return constructCallableReference(function (p0) {
                return p0.iterator_jk1svi_k$();
            }, 1, 0, 0, 'iterator');
        }
        function calcNext($this) {
            while ($this.iterator_1.hasNext_bitz1p_k$()) {
                var item = $this.iterator_1.next_20eer_k$();
                if ($this.this$0__1.predicate_1(item) === $this.this$0__1.sendWhen_1) {
                    $this.nextItem_1 = item;
                    $this.nextState_1 = 1;
                    return Unit_instance;
                }
            }
            $this.nextState_1 = 0;
        }
        function FilteringSequence$iterator$1(this$0) {
            this.this$0__1 = this$0;
            this.iterator_1 = this$0.sequence_1.iterator_jk1svi_k$();
            this.nextState_1 = -1;
            this.nextItem_1 = null;
        }
        protoOf(FilteringSequence$iterator$1).next_20eer_k$ = function () {
            if (this.nextState_1 === -1) {
                calcNext(this);
            }
            if (this.nextState_1 === 0)
                throw NoSuchElementException_init_$Create$();
            var result = this.nextItem_1;
            this.nextItem_1 = null;
            this.nextState_1 = -1;
            return result;
        };
        protoOf(FilteringSequence$iterator$1).hasNext_bitz1p_k$ = function () {
            if (this.nextState_1 === -1) {
                calcNext(this);
            }
            return this.nextState_1 === 1;
        };
        function FilteringSequence(sequence, sendWhen, predicate) {
            sendWhen = sendWhen === VOID ? true : sendWhen;
            this.sequence_1 = sequence;
            this.sendWhen_1 = sendWhen;
            this.predicate_1 = predicate;
        }
        protoOf(FilteringSequence).iterator_jk1svi_k$ = function () {
            return new FilteringSequence$iterator$1(this);
        };
        function ensureItemIterator($this) {
            var itemIterator = $this.itemIterator_1;
            if (!(itemIterator == null) && itemIterator.hasNext_bitz1p_k$()) {
                $this.state_1 = 1;
                return true;
            }
            while ($this.iterator_1.hasNext_bitz1p_k$()) {
                var element = $this.iterator_1.next_20eer_k$();
                var nextItemIterator = $this.this$0__1.iterator_1($this.this$0__1.transformer_1(element));
                if (nextItemIterator.hasNext_bitz1p_k$()) {
                    $this.itemIterator_1 = nextItemIterator;
                    $this.state_1 = 1;
                    return true;
                }
            }
            $this.state_1 = 2;
            $this.itemIterator_1 = null;
            return false;
        }
        function FlatteningSequence$iterator$1(this$0) {
            this.this$0__1 = this$0;
            this.iterator_1 = this$0.sequence_1.iterator_jk1svi_k$();
            this.itemIterator_1 = null;
            this.state_1 = 0;
        }
        protoOf(FlatteningSequence$iterator$1).next_20eer_k$ = function () {
            if (this.state_1 === 2)
                throw NoSuchElementException_init_$Create$();
            if (this.state_1 === 0 && !ensureItemIterator(this)) {
                throw NoSuchElementException_init_$Create$();
            }
            this.state_1 = 0;
            return ensureNotNull(this.itemIterator_1).next_20eer_k$();
        };
        protoOf(FlatteningSequence$iterator$1).hasNext_bitz1p_k$ = function () {
            if (this.state_1 === 1)
                return true;
            if (this.state_1 === 2)
                return false;
            return ensureItemIterator(this);
        };
        function FlatteningSequence(sequence, transformer, iterator) {
            this.sequence_1 = sequence;
            this.transformer_1 = transformer;
            this.iterator_1 = iterator;
        }
        protoOf(FlatteningSequence).iterator_jk1svi_k$ = function () {
            return new FlatteningSequence$iterator$1(this);
        };
        function DistinctSequence(source, keySelector) {
            this.source_1 = source;
            this.keySelector_1 = keySelector;
        }
        protoOf(DistinctSequence).iterator_jk1svi_k$ = function () {
            return new DistinctIterator(this.source_1.iterator_jk1svi_k$(), this.keySelector_1);
        };
        function DistinctIterator(source, keySelector) {
            AbstractIterator.call(this);
            this.source_1 = source;
            this.keySelector_1 = keySelector;
            this.observed_1 = HashSet_init_$Create$();
        }
        protoOf(DistinctIterator).computeNext_o8do8q_k$ = function () {
            while (this.source_1.hasNext_bitz1p_k$()) {
                var next = this.source_1.next_20eer_k$();
                var key = this.keySelector_1(next);
                if (this.observed_1.add_utx5q5_k$(key)) {
                    this.setNext_vbbbu2_k$(next);
                    return Unit_instance;
                }
            }
            this.done_wskjm6_k$();
        };
        function emptySet() {
            return EmptySet_getInstance();
        }
        function hashSetOf(elements) {
            return toCollection(elements, HashSet_init_$Create$_0(mapCapacity(elements.length)));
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
        protoOf(EnumEntriesList).indexOf_cbd19f_k$ = function (element) {
            if (element === null)
                return -1;
            var ordinal = element.ordinal_1;
            var target = getOrNull(this.entries_1, ordinal);
            return target === element ? ordinal : -1;
        };
        protoOf(EnumEntriesList).indexOf_si1fv9_k$ = function (element) {
            if (!(element instanceof Enum))
                return -1;
            return this.indexOf_cbd19f_k$(element instanceof Enum ? element : THROW_CCE());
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
        function Companion_7() {
            Companion_instance_7 = this;
            this.EMPTY_1 = new IntRange(1, 0);
        }
        var Companion_instance_7;
        function Companion_getInstance_7() {
            if (Companion_instance_7 == null)
                new Companion_7();
            return Companion_instance_7;
        }
        function IntRange(start, endInclusive) {
            Companion_getInstance_7();
            IntProgression.call(this, start, endInclusive, 1);
        }
        protoOf(IntRange).get_start_iypx6h_k$ = function () {
            return this.first_1;
        };
        protoOf(IntRange).get_endInclusive_r07xpi_k$ = function () {
            return this.last_1;
        };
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
        function Companion_8() {
        }
        protoOf(Companion_8).fromClosedRange_y6bqsv_k$ = function (rangeStart, rangeEnd, step) {
            return new IntProgression(rangeStart, rangeEnd, step);
        };
        var Companion_instance_8;
        function Companion_getInstance_8() {
            return Companion_instance_8;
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
        function ClosedRange() {
        }
        function ClosedFloatingPointRange() {
        }
        function rangeTo(_this__u8e3s4, that) {
            return new ClosedFloatRange(_this__u8e3s4, that);
        }
        function checkStepIsPositive(isPositive, step) {
            if (!isPositive)
                throw IllegalArgumentException_init_$Create$_0('Step must be positive, was: ' + toString_1(step) + '.');
        }
        function ClosedFloatRange(start, endInclusive) {
            this._start_1 = start;
            this._endInclusive_1 = endInclusive;
        }
        protoOf(ClosedFloatRange).get_start_iypx6h_k$ = function () {
            return this._start_1;
        };
        protoOf(ClosedFloatRange).get_endInclusive_r07xpi_k$ = function () {
            return this._endInclusive_1;
        };
        protoOf(ClosedFloatRange).lessThanOrEquals_wu9zzw_k$ = function (a, b) {
            return a <= b;
        };
        protoOf(ClosedFloatRange).lessThanOrEquals_r7k2jg_k$ = function (a, b) {
            var tmp = typeof a === 'number' ? a : THROW_CCE();
            return this.lessThanOrEquals_wu9zzw_k$(tmp, typeof b === 'number' ? b : THROW_CCE());
        };
        protoOf(ClosedFloatRange).isEmpty_y1axqb_k$ = function () {
            return !(this._start_1 <= this._endInclusive_1);
        };
        protoOf(ClosedFloatRange).equals = function (other) {
            var tmp;
            if (other instanceof ClosedFloatRange) {
                tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this._start_1 === other._start_1 && this._endInclusive_1 === other._endInclusive_1);
            }
            else {
                tmp = false;
            }
            return tmp;
        };
        protoOf(ClosedFloatRange).hashCode = function () {
            return this.isEmpty_y1axqb_k$() ? -1 : imul(31, getNumberHashCode(this._start_1)) + getNumberHashCode(this._endInclusive_1) | 0;
        };
        protoOf(ClosedFloatRange).toString = function () {
            return '' + this._start_1 + '..' + this._endInclusive_1;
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
        Companion_instance_8 = new Companion_8();
        _.$_$ = _.$_$ || {};
        _.$_$.a = VOID;
        _.$_$.b = Unit_instance;
        _.$_$.c = ArrayDeque_init_$Create$;
        _.$_$.d = ArrayList_init_$Create$_0;
        _.$_$.e = ArrayList_init_$Create$;
        _.$_$.f = HashMap_init_$Create$;
        _.$_$.g = HashSet_init_$Create$;
        _.$_$.h = LinkedHashMap_init_$Create$_0;
        _.$_$.i = LinkedHashMap_init_$Create$;
        _.$_$.j = LinkedHashSet_init_$Create$;
        _.$_$.k = IllegalArgumentException_init_$Create$_0;
        _.$_$.l = NoSuchElementException_init_$Create$;
        _.$_$.m = Collection;
        _.$_$.n = KtMap;
        _.$_$.o = addAll;
        _.$_$.p = arrayCopy;
        _.$_$.q = asReversed;
        _.$_$.r = asSequence;
        _.$_$.s = average;
        _.$_$.t = average_0;
        _.$_$.u = checkCountOverflow;
        _.$_$.v = checkIndexOverflow;
        _.$_$.w = collectionSizeOrDefault;
        _.$_$.x = copyOf;
        _.$_$.y = distinct;
        _.$_$.z = drop;
        _.$_$.a1 = eachCount;
        _.$_$.b1 = emptyList;
        _.$_$.c1 = first_0;
        _.$_$.d1 = first;
        _.$_$.e1 = flatten;
        _.$_$.f1 = getValue;
        _.$_$.g1 = get_indices;
        _.$_$.h1 = get_indices_0;
        _.$_$.i1 = get_indices_1;
        _.$_$.j1 = joinToString_0;
        _.$_$.k1 = joinToString;
        _.$_$.l1 = joinToString_2;
        _.$_$.m1 = get_lastIndex_2;
        _.$_$.n1 = last_0;
        _.$_$.o1 = last;
        _.$_$.p1 = listOf;
        _.$_$.q1 = listOf_0;
        _.$_$.r1 = mapCapacity;
        _.$_$.s1 = plus_0;
        _.$_$.t1 = plus;
        _.$_$.u1 = reversedArray;
        _.$_$.v1 = reversed;
        _.$_$.w1 = single;
        _.$_$.x1 = sortedWith;
        _.$_$.y1 = sorted;
        _.$_$.z1 = sorted_0;
        _.$_$.a2 = toBooleanArray;
        _.$_$.b2 = toIntArray;
        _.$_$.c2 = toList;
        _.$_$.d2 = toList_0;
        _.$_$.e2 = toMutableList_0;
        _.$_$.f2 = toMutableList_1;
        _.$_$.g2 = toMutableSet;
        _.$_$.h2 = toSet;
        _.$_$.i2 = withIndex;
        _.$_$.j2 = zipWithNext;
        _.$_$.k2 = zip;
        _.$_$.l2 = compareValues;
        _.$_$.m2 = enumEntries;
        _.$_$.n2 = add;
        _.$_$.o2 = bitwiseAnd;
        _.$_$.p2 = bitwiseOr;
        _.$_$.q2 = bitwiseXor;
        _.$_$.r2 = compare;
        _.$_$.s2 = convertToInt;
        _.$_$.t2 = equalsLong;
        _.$_$.u2 = fromInt;
        _.$_$.v2 = multiply;
        _.$_$.w2 = shiftLeft;
        _.$_$.x2 = shiftRightUnsigned;
        _.$_$.y2 = shiftRight;
        _.$_$.z2 = subtract;
        _.$_$.a3 = toNumber;
        _.$_$.b3 = FunctionAdapter;
        _.$_$.c3 = booleanArrayOf;
        _.$_$.d3 = booleanArray;
        _.$_$.e3 = compareTo;
        _.$_$.f3 = equals;
        _.$_$.g3 = getNumberHashCode;
        _.$_$.h3 = hashCode_0;
        _.$_$.i3 = initMetadataForClass;
        _.$_$.j3 = initMetadataForCompanion;
        _.$_$.k3 = initMetadataForObject;
        _.$_$.l3 = isInterface;
        _.$_$.m3 = longArray;
        _.$_$.n3 = numberRangeToNumber;
        _.$_$.o3 = numberToInt;
        _.$_$.p3 = protoOf;
        _.$_$.q3 = toByte;
        _.$_$.r3 = toString_1;
        _.$_$.s3 = round;
        _.$_$.t3 = coerceAtLeast_0;
        _.$_$.u3 = coerceAtLeast;
        _.$_$.v3 = coerceAtLeast_1;
        _.$_$.w3 = coerceAtMost_0;
        _.$_$.x3 = coerceAtMost;
        _.$_$.y3 = coerceIn_2;
        _.$_$.z3 = coerceIn;
        _.$_$.a4 = coerceIn_1;
        _.$_$.b4 = coerceIn_0;
        _.$_$.c4 = rangeTo;
        _.$_$.d4 = reversed_0;
        _.$_$.e4 = step;
        _.$_$.f4 = until;
        _.$_$.g4 = distinct_0;
        _.$_$.h4 = filter;
        _.$_$.i4 = flatMap;
        _.$_$.j4 = Comparator;
        _.$_$.k4 = Enum;
        _.$_$.l4 = Long;
        _.$_$.m4 = THROW_CCE;
        _.$_$.n4 = Triple;
        _.$_$.o4 = isFinite_0;
        _.$_$.p4 = isFinite;
        _.$_$.q4 = noWhenBranchMatchedException;
        _.$_$.r4 = to;
        return _;
    }));
    (function (factory) {
        if (typeof define === 'function' && define.amd)
            define(['exports', './kotlin-kotlin-stdlib.js'], factory);
        else if (typeof exports === 'object')
            factory(module.exports, unavailableCommonJs('./kotlin-kotlin-stdlib.js'));
        else {
            if (typeof globalThis['kotlin-kotlin-stdlib'] === 'undefined') {
                throw new Error("Error loading module 'umamo-reference'. Its dependency 'kotlin-kotlin-stdlib' was not found. Please, check whether 'kotlin-kotlin-stdlib' is loaded prior to 'umamo-reference'.");
            }
            globalThis['umamo-reference'] = factory(typeof globalThis['umamo-reference'] === 'undefined' ? {} : globalThis['umamo-reference'], globalThis['kotlin-kotlin-stdlib']);
        }
    }(function (_, kotlin_kotlin) {
        'use strict';
        var imul = Math.imul;
        var hypot = Math.hypot;
        var protoOf = kotlin_kotlin.$_$.p3;
        var initMetadataForObject = kotlin_kotlin.$_$.k3;
        var toMutableSet = kotlin_kotlin.$_$.g2;
        var Unit_instance = kotlin_kotlin.$_$.b;
        var sorted = kotlin_kotlin.$_$.z1;
        var initMetadataForClass = kotlin_kotlin.$_$.i3;
        var toByte = kotlin_kotlin.$_$.q3;
        var toString = kotlin_kotlin.$_$.r3;
        var IllegalArgumentException_init_$Create$ = kotlin_kotlin.$_$.k;
        var joinToString = kotlin_kotlin.$_$.k1;
        var joinToString_0 = kotlin_kotlin.$_$.j1;
        var VOID = kotlin_kotlin.$_$.a;
        var joinToString_1 = kotlin_kotlin.$_$.l1;
        var Long = kotlin_kotlin.$_$.l4;
        var multiply = kotlin_kotlin.$_$.v2;
        var shiftRightUnsigned = kotlin_kotlin.$_$.x2;
        var convertToInt = kotlin_kotlin.$_$.s2;
        var equalsLong = kotlin_kotlin.$_$.t2;
        var longArray = kotlin_kotlin.$_$.m3;
        var emptyList = kotlin_kotlin.$_$.b1;
        var hashCode = kotlin_kotlin.$_$.h3;
        var equals = kotlin_kotlin.$_$.f3;
        var coerceIn = kotlin_kotlin.$_$.z3;
        var zip = kotlin_kotlin.$_$.k2;
        var collectionSizeOrDefault = kotlin_kotlin.$_$.w;
        var mapCapacity = kotlin_kotlin.$_$.r1;
        var coerceAtLeast = kotlin_kotlin.$_$.u3;
        var LinkedHashMap_init_$Create$ = kotlin_kotlin.$_$.h;
        var to = kotlin_kotlin.$_$.r4;
        var ArrayList_init_$Create$ = kotlin_kotlin.$_$.e;
        var ArrayList_init_$Create$_0 = kotlin_kotlin.$_$.d;
        var get_indices = kotlin_kotlin.$_$.i1;
        var compareTo = kotlin_kotlin.$_$.e3;
        var checkIndexOverflow = kotlin_kotlin.$_$.v;
        var coerceIn_0 = kotlin_kotlin.$_$.a4;
        var noWhenBranchMatchedException = kotlin_kotlin.$_$.q4;
        var listOf = kotlin_kotlin.$_$.p1;
        var plus = kotlin_kotlin.$_$.s1;
        var withIndex = kotlin_kotlin.$_$.i2;
        var Collection = kotlin_kotlin.$_$.m;
        var isInterface = kotlin_kotlin.$_$.l3;
        var addAll = kotlin_kotlin.$_$.o;
        var single = kotlin_kotlin.$_$.w1;
        var listOf_0 = kotlin_kotlin.$_$.q1;
        var first = kotlin_kotlin.$_$.c1;
        var average = kotlin_kotlin.$_$.t;
        var NoSuchElementException_init_$Create$ = kotlin_kotlin.$_$.l;
        var coerceAtLeast_0 = kotlin_kotlin.$_$.t3;
        var distinct = kotlin_kotlin.$_$.y;
        var zipWithNext = kotlin_kotlin.$_$.j2;
        var get_lastIndex = kotlin_kotlin.$_$.m1;
        var until = kotlin_kotlin.$_$.f4;
        var step = kotlin_kotlin.$_$.e4;
        var numberToInt = kotlin_kotlin.$_$.o3;
        var last = kotlin_kotlin.$_$.n1;
        var reversed = kotlin_kotlin.$_$.d4;
        var toIntArray = kotlin_kotlin.$_$.b2;
        var get_indices_0 = kotlin_kotlin.$_$.g1;
        var toSet = kotlin_kotlin.$_$.h2;
        var coerceIn_1 = kotlin_kotlin.$_$.y3;
        var toMutableList = kotlin_kotlin.$_$.e2;
        var eachCount = kotlin_kotlin.$_$.a1;
        var toList = kotlin_kotlin.$_$.c2;
        var toBooleanArray = kotlin_kotlin.$_$.a2;
        var HashSet_init_$Create$ = kotlin_kotlin.$_$.g;
        var THROW_CCE = kotlin_kotlin.$_$.m4;
        var KtMap = kotlin_kotlin.$_$.n;
        var HashMap_init_$Create$ = kotlin_kotlin.$_$.f;
        var LinkedHashSet_init_$Create$ = kotlin_kotlin.$_$.j;
        var flatten = kotlin_kotlin.$_$.e1;
        var drop = kotlin_kotlin.$_$.z;
        var sortedWith = kotlin_kotlin.$_$.x1;
        var booleanArray = kotlin_kotlin.$_$.d3;
        var last_0 = kotlin_kotlin.$_$.o1;
        var LinkedHashMap_init_$Create$_0 = kotlin_kotlin.$_$.i;
        var asSequence = kotlin_kotlin.$_$.r;
        var flatMap = kotlin_kotlin.$_$.i4;
        var filter = kotlin_kotlin.$_$.h4;
        var distinct_0 = kotlin_kotlin.$_$.g4;
        var asReversed = kotlin_kotlin.$_$.q;
        var toMutableList_0 = kotlin_kotlin.$_$.f2;
        var fromInt = kotlin_kotlin.$_$.u2;
        var shiftLeft = kotlin_kotlin.$_$.w2;
        var bitwiseAnd = kotlin_kotlin.$_$.o2;
        var bitwiseOr = kotlin_kotlin.$_$.p2;
        var getNumberHashCode = kotlin_kotlin.$_$.g3;
        var isFinite = kotlin_kotlin.$_$.p4;
        var coerceIn_2 = kotlin_kotlin.$_$.b4;
        var toNumber = kotlin_kotlin.$_$.a3;
        var FunctionAdapter = kotlin_kotlin.$_$.b3;
        var Comparator = kotlin_kotlin.$_$.j4;
        var compareValues = kotlin_kotlin.$_$.l2;
        var bitwiseXor = kotlin_kotlin.$_$.q2;
        var compare = kotlin_kotlin.$_$.r2;
        var coerceAtMost = kotlin_kotlin.$_$.x3;
        var rangeTo = kotlin_kotlin.$_$.c4;
        var coerceAtMost_0 = kotlin_kotlin.$_$.w3;
        var enumEntries = kotlin_kotlin.$_$.m2;
        var Enum = kotlin_kotlin.$_$.k4;
        var initMetadataForCompanion = kotlin_kotlin.$_$.j3;
        var numberRangeToNumber = kotlin_kotlin.$_$.n3;
        var arrayCopy = kotlin_kotlin.$_$.p;
        var reversed_0 = kotlin_kotlin.$_$.v1;
        var plus_0 = kotlin_kotlin.$_$.t1;
        var booleanArrayOf = kotlin_kotlin.$_$.c3;
        var first_0 = kotlin_kotlin.$_$.d1;
        var sorted_0 = kotlin_kotlin.$_$.y1;
        var get_indices_1 = kotlin_kotlin.$_$.h1;
        var isFinite_0 = kotlin_kotlin.$_$.o4;
        var shiftRight = kotlin_kotlin.$_$.y2;
        var ArrayDeque_init_$Create$ = kotlin_kotlin.$_$.c;
        var round = kotlin_kotlin.$_$.s3;
        var toList_0 = kotlin_kotlin.$_$.d2;
        var checkCountOverflow = kotlin_kotlin.$_$.u;
        var getValue = kotlin_kotlin.$_$.f1;
        var average_0 = kotlin_kotlin.$_$.s;
        var Triple = kotlin_kotlin.$_$.n4;
        var reversedArray = kotlin_kotlin.$_$.u1;
        var coerceAtLeast_1 = kotlin_kotlin.$_$.v3;
        var copyOf = kotlin_kotlin.$_$.x;
        var subtract = kotlin_kotlin.$_$.z2;
        var add = kotlin_kotlin.$_$.n2;
        initMetadataForObject(Math_0, 'Math');
        initMetadataForClass(ReferenceSortedSet, 'ReferenceSortedSet');
        initMetadataForClass(Candidates, 'Candidates');
        initMetadataForClass(Poisson, 'Poisson');
        initMetadataForClass(Structured, 'Structured');
        initMetadataForClass(Result, 'Result');
        initMetadataForClass(Cubic, 'Cubic');
        initMetadataForClass(Domain, 'Domain');
        initMetadataForClass(SolidAlphaMask, 'SolidAlphaMask');
        initMetadataForClass(BandedMesh, 'BandedMesh');
        initMetadataForClass(EdgeIndex, 'EdgeIndex');
        initMetadataForClass(FillCandidate, 'FillCandidate');
        initMetadataForClass(sam$kotlin_Comparator$0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(sam$kotlin_Comparator$0_0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
        initMetadataForClass(AdaptiveMeshGenerator$buildEdgeBands$$inlined$groupingBy$1);
        initMetadataForClass(AdaptiveMeshGenerator$structuredFill$$inlined$groupingBy$1);
        initMetadataForClass(AdaptiveMeshGenerator$triangulateDomain$$inlined$groupingBy$1);
        initMetadataForObject(AdaptiveMeshGenerator, 'AdaptiveMeshGenerator');
        initMetadataForClass(Result_0, 'Result');
        initMetadataForObject(AlphaEdgePreprocessor, 'AlphaEdgePreprocessor');
        initMetadataForClass(ReducedAlpha, 'ReducedAlpha');
        initMetadataForObject(MeshResolution, 'MeshResolution');
        initMetadataForObject(MeshWrap, 'MeshWrap');
        initMetadataForClass(MeshFillAlgorithm, 'MeshFillAlgorithm', VOID, Enum);
        initMetadataForClass(MeshEdgeMode, 'MeshEdgeMode', VOID, Enum);
        initMetadataForCompanion(Companion);
        initMetadataForClass(PoissonFillParameters, 'PoissonFillParameters', PoissonFillParameters);
        initMetadataForCompanion(Companion_0);
        initMetadataForClass(LatticeFillParameters, 'LatticeFillParameters', LatticeFillParameters);
        initMetadataForCompanion(Companion_1);
        initMetadataForClass(PavingFillParameters, 'PavingFillParameters', PavingFillParameters);
        initMetadataForObject(MeshFillRanges, 'MeshFillRanges');
        initMetadataForCompanion(Companion_2);
        initMetadataForClass(MeshFillParameters, 'MeshFillParameters', MeshFillParameters);
        initMetadataForObject(EdgeBandBuilder, 'EdgeBandBuilder');
        initMetadataForClass(Point, 'Point');
        initMetadataForClass(Triangle, 'Triangle');
        initMetadataForClass(Edge, 'Edge');
        initMetadataForClass(LocalMesh, 'LocalMesh');
        initMetadataForCompanion(Companion_3);
        initMetadataForClass(SegmentGrid, 'SegmentGrid');
        initMetadataForClass(SegmentIndex, 'SegmentIndex');
        initMetadataForClass(Kind, 'Kind', VOID, Enum);
        initMetadataForClass(Region, 'Region');
        initMetadataForClass(Layout, 'Layout');
        initMetadataForClass(Options, 'Options');
        initMetadataForClass(SizingField, 'SizingField');
        initMetadataForClass(LatticeTriangle, 'LatticeTriangle');
        initMetadataForClass(RightTriangle, 'RightTriangle');
        initMetadataForClass(LatticeEdge, 'LatticeEdge');
        initMetadataForClass(EquilateralTriangle, 'EquilateralTriangle');
        initMetadataForClass(RowStep, 'RowStep');
        initMetadataForObject(StructuredMeshFill, 'StructuredMeshFill');
        initMetadataForClass(AlphaAnalysis, 'AlphaAnalysis');
        initMetadataForClass(AlphaContour, 'AlphaContour');
        initMetadataForClass(AlphaMask, 'AlphaMask');
        initMetadataForCompanion(Companion_4);
        initMetadataForClass(ContourPointBuffer, 'ContourPointBuffer', ContourPointBuffer);
        initMetadataForCompanion(Companion_5);
        initMetadataForClass(IntStack, 'IntStack', IntStack);
        initMetadataForClass(LayerBounds, 'LayerBounds');
        function Math_0() {
            this.PI_1 = 3.141592653589793;
        }
        protoOf(Math_0).toRadians_sjqwz3_k$ = function (degrees) {
            return degrees * (3.141592653589793 / 180.0);
        };
        var Math_instance;
        function Math_getInstance() {
            return Math_instance;
        }
        function ReferenceSortedSet(values) {
            this.entries_1 = toMutableSet(values);
        }
        protoOf(ReferenceSortedSet).plusAssign_b6hx6c_k$ = function (value) {
            this.entries_1.add_utx5q5_k$(value);
        };
        protoOf(ReferenceSortedSet).toList_edfyo7_k$ = function () {
            return sorted(this.entries_1);
        };
        function sortedSetOf(values) {
            return new ReferenceSortedSet(values.slice());
        }
        function main() {
        }
        function mainWrapper() {
            main();
        }
        function adaptiveMeshOracle(width, height, rgba, spacing, edgeMode, fill) {
            var tmp = AdaptiveMeshGenerator_instance;
            var tmp_0 = 0;
            var tmp_1 = rgba.length;
            var tmp_2 = new Int8Array(tmp_1);
            while (tmp_0 < tmp_1) {
                var tmp_3 = tmp_0;
                tmp_2[tmp_3] = toByte(rgba[tmp_3]);
                tmp_0 = tmp_0 + 1 | 0;
            }
            var tmp0 = tmp.generate$default_jgojso_k$(width, height, tmp_2, 1, spacing, spacing, 0.0, get_entries_0().get_c1px32_k$(edgeMode), spacing / 3.0, get_entries().get_c1px32_k$(fill));
            var tmp$ret$2;
            $l$block: {
                if (tmp0 == null) {
                    var message = 'Required value was null.';
                    throw IllegalArgumentException_init_$Create$(toString(message));
                }
                else {
                    tmp$ret$2 = tmp0;
                    break $l$block;
                }
            }
            var result = tmp$ret$2;
            var tmp_4 = joinToString(result.positions_1, ',');
            var tmp_5 = joinToString_0(result.indices_1, ',');
            return '{"positions":[' + tmp_4 + '],"indices":[' + tmp_5 + '],"boundaryLoops":[' + joinToString_1(result.boundaryLoops_1, ',', VOID, VOID, VOID, VOID, adaptiveMeshOracle$lambda) + ']}';
        }
        function adaptiveMeshOracle$lambda(it) {
            return '[' + joinToString_0(it, ',') + ']';
        }
        function Candidates(points, spacing, unit) {
            this.points_1 = points;
            this.spacing_1 = spacing;
            this.unit_1 = unit;
        }
        function Poisson(parameters, spacing, unit) {
            this.parameters_1 = parameters;
            this.spacing_1 = spacing;
            this.unit_1 = unit;
        }
        function Structured(kind, options, spacing, unit) {
            this.kind_1 = kind;
            this.options_1 = options;
            this.spacing_1 = spacing;
            this.unit_1 = unit;
        }
        function capacityFor($this, count) {
            var capacity = 16;
            while (capacity < imul(count, 2))
                capacity = capacity << 1;
            return capacity;
        }
        function slot($this, key, table, tableIds) {
            var h = multiply(key, new Long(2135587861, -1640531527));
            var i = convertToInt(shiftRightUnsigned(h, 32)) & (table.length - 1 | 0);
            while (tableIds[i] >= 0 && !equalsLong(table[i], key))
                i = (i + 1 | 0) & (table.length - 1 | 0);
            return i;
        }
        function grow($this) {
            var oldKeys = $this.keys_1;
            var oldIds = $this.ids_1;
            $this.keys_1 = longArray(imul(oldKeys.length, 2));
            var tmp = $this;
            var tmp_0 = 0;
            var tmp_1 = $this.keys_1.length;
            var tmp_2 = new Int32Array(tmp_1);
            while (tmp_0 < tmp_1) {
                tmp_2[tmp_0] = -1;
                tmp_0 = tmp_0 + 1 | 0;
            }
            tmp.ids_1 = tmp_2;
            var inductionVariable = 0;
            var last = oldKeys.length - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (oldIds[i] >= 0) {
                        var j = slot($this, oldKeys[i], $this.keys_1, $this.ids_1);
                        $this.keys_1[j] = oldKeys[i];
                        $this.ids_1[j] = oldIds[i];
                    }
                } while (inductionVariable <= last);
        }
        function Result(positions, indices, boundaryLoops, middleLoops, innerLoops, spinePaths) {
            middleLoops = middleLoops === VOID ? emptyList() : middleLoops;
            innerLoops = innerLoops === VOID ? emptyList() : innerLoops;
            spinePaths = spinePaths === VOID ? emptyList() : spinePaths;
            this.positions_1 = positions;
            this.indices_1 = indices;
            this.boundaryLoops_1 = boundaryLoops;
            this.middleLoops_1 = middleLoops;
            this.innerLoops_1 = innerLoops;
            this.spinePaths_1 = spinePaths;
        }
        protoOf(Result).copy_pjdeho_k$ = function (positions, indices, boundaryLoops, middleLoops, innerLoops, spinePaths) {
            return new Result(positions, indices, boundaryLoops, middleLoops, innerLoops, spinePaths);
        };
        protoOf(Result).copy$default_321fji_k$ = function (positions, indices, boundaryLoops, middleLoops, innerLoops, spinePaths, $super) {
            positions = positions === VOID ? this.positions_1 : positions;
            indices = indices === VOID ? this.indices_1 : indices;
            boundaryLoops = boundaryLoops === VOID ? this.boundaryLoops_1 : boundaryLoops;
            middleLoops = middleLoops === VOID ? this.middleLoops_1 : middleLoops;
            innerLoops = innerLoops === VOID ? this.innerLoops_1 : innerLoops;
            spinePaths = spinePaths === VOID ? this.spinePaths_1 : spinePaths;
            return $super === VOID ? this.copy_pjdeho_k$(positions, indices, boundaryLoops, middleLoops, innerLoops, spinePaths) : $super.copy_pjdeho_k$.call(this, positions, indices, boundaryLoops, middleLoops, innerLoops, spinePaths);
        };
        protoOf(Result).toString = function () {
            return 'Result(positions=' + toString(this.positions_1) + ', indices=' + toString(this.indices_1) + ', boundaryLoops=' + toString(this.boundaryLoops_1) + ', middleLoops=' + toString(this.middleLoops_1) + ', innerLoops=' + toString(this.innerLoops_1) + ', spinePaths=' + toString(this.spinePaths_1) + ')';
        };
        protoOf(Result).hashCode = function () {
            var result = hashCode(this.positions_1);
            result = imul(result, 31) + hashCode(this.indices_1) | 0;
            result = imul(result, 31) + hashCode(this.boundaryLoops_1) | 0;
            result = imul(result, 31) + hashCode(this.middleLoops_1) | 0;
            result = imul(result, 31) + hashCode(this.innerLoops_1) | 0;
            result = imul(result, 31) + hashCode(this.spinePaths_1) | 0;
            return result;
        };
        protoOf(Result).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Result))
                return false;
            if (!equals(this.positions_1, other.positions_1))
                return false;
            if (!equals(this.indices_1, other.indices_1))
                return false;
            if (!equals(this.boundaryLoops_1, other.boundaryLoops_1))
                return false;
            if (!equals(this.middleLoops_1, other.middleLoops_1))
                return false;
            if (!equals(this.innerLoops_1, other.innerLoops_1))
                return false;
            if (!equals(this.spinePaths_1, other.spinePaths_1))
                return false;
            return true;
        };
        function Cubic(p0, c1, c2, p1) {
            this.p0__1 = p0;
            this.c1__1 = c1;
            this.c2__1 = c2;
            this.p1__1 = p1;
        }
        protoOf(Cubic).toString = function () {
            return 'Cubic(p0=' + this.p0__1.toString() + ', c1=' + this.c1__1.toString() + ', c2=' + this.c2__1.toString() + ', p1=' + this.p1__1.toString() + ')';
        };
        protoOf(Cubic).hashCode = function () {
            var result = this.p0__1.hashCode();
            result = imul(result, 31) + this.c1__1.hashCode() | 0;
            result = imul(result, 31) + this.c2__1.hashCode() | 0;
            result = imul(result, 31) + this.p1__1.hashCode() | 0;
            return result;
        };
        protoOf(Cubic).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Cubic))
                return false;
            if (!this.p0__1.equals(other.p0__1))
                return false;
            if (!this.c1__1.equals(other.c1__1))
                return false;
            if (!this.c2__1.equals(other.c2__1))
                return false;
            if (!this.p1__1.equals(other.p1__1))
                return false;
            return true;
        };
        function Domain(raw, guides, interleaved) {
            this.raw_1 = raw;
            this.guides_1 = guides;
            this.interleaved_1 = interleaved;
        }
        protoOf(Domain).toString = function () {
            return 'Domain(raw=' + toString(this.raw_1) + ', guides=' + toString(this.guides_1) + ', interleaved=' + toString(this.interleaved_1) + ')';
        };
        protoOf(Domain).hashCode = function () {
            var result = hashCode(this.raw_1);
            result = imul(result, 31) + hashCode(this.guides_1) | 0;
            result = imul(result, 31) + hashCode(this.interleaved_1) | 0;
            return result;
        };
        protoOf(Domain).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Domain))
                return false;
            if (!equals(this.raw_1, other.raw_1))
                return false;
            if (!equals(this.guides_1, other.guides_1))
                return false;
            if (!equals(this.interleaved_1, other.interleaved_1))
                return false;
            return true;
        };
        function SolidAlphaMask(width, height, rgba) {
            this.width_1 = width;
            this.height_1 = height;
            this.rgba_1 = rgba;
        }
        protoOf(SolidAlphaMask).isSolid_2dxgyn_k$ = function (x, y) {
            return (0 <= x ? x < this.width_1 : false) && (0 <= y ? y < this.height_1 : false) && !((this.rgba_1[imul(imul(y, this.width_1) + x | 0, 4) + 3 | 0] & 255) === 0);
        };
        function working($this, width, height, rgba, alphaThreshold, spacing, interiorSpacing, outerMargin, edgeMode, edgeWidth, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unit, wrapRadius) {
            wrapRadius = wrapRadius === VOID ? 0.0 : wrapRadius;
            var threshold = coerceIn(alphaThreshold, 1, 255);
            var hardened = AlphaEdgePreprocessor_instance.process_qf7m5l_k$(width, height, rgba, threshold);
            var tmp1_elvis_lhs = hardened == null ? null : hardened.rgba_1;
            var geometryRgba = tmp1_elvis_lhs == null ? new Int8Array(rgba.length) : tmp1_elvis_lhs;
            var inductionVariable = 0;
            var last = imul(width, height);
            if (inductionVariable < last)
                do {
                    var pixel = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var offset = imul(pixel, 4) + 3 | 0;
                    var sourceAlpha = rgba[offset] & 255;
                    if (sourceAlpha < threshold) {
                        geometryRgba[offset] = 0;
                    }
                    else {
                        var tmp3_elvis_lhs = hardened == null ? null : hardened.hardThreshold_1;
                        if (sourceAlpha >= (tmp3_elvis_lhs == null ? threshold : tmp3_elvis_lhs)) {
                            geometryRgba[offset] = -1;
                        }
                    }
                } while (inductionVariable < last);
            if (wrapRadius > 0.0) {
                MeshWrap_getInstance().close_kdh6em_k$(width, height, geometryRgba, wrapRadius);
            }
            var tmp4_elvis_lhs = analyzeAlpha(width, height, geometryRgba, 1, 0.35);
            var tmp;
            if (tmp4_elvis_lhs == null) {
                return null;
            }
            else {
                tmp = tmp4_elvis_lhs;
            }
            var alpha = tmp;
            var tmp5_safe_receiver = analyzeAlpha(width, height, geometryRgba, 1, 1.0);
            var tmp6_elvis_lhs = tmp5_safe_receiver == null ? null : tmp5_safe_receiver.contours_1;
            var tmp_0;
            if (tmp6_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_0 = tmp6_elvis_lhs;
            }
            var fitContours = tmp_0;
            var this_0 = zip(alpha.contours_1, fitContours);
            var capacity = coerceAtLeast(mapCapacity(collectionSizeOrDefault(this_0, 10)), 16);
            var destination = LinkedHashMap_init_$Create$(capacity);
            var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var exact = element.component1_7eebsc_k$();
                var fit = element.component2_7eebsb_k$();
                var pair = to(exact.points_1, fit.points_1);
                destination.put_4fpzoq_k$(pair.first_1, pair.second_1);
            }
            var fitSources = destination;
            var tmp0 = alpha.contours_1;
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = tmp0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                if (!element_0.isHole_1 && element_0.points_1.length >= 6) {
                    destination_0.add_utx5q5_k$(element_0);
                }
            }
            var outerCandidates = destination_0;
            if (outerCandidates.isEmpty_y1axqb_k$())
                return null;
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(outerCandidates, 10));
            var _iterator__ex2g4s_1 = outerCandidates.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_1.next_20eer_k$();
                var tmp$ret$9 = contourArea(AdaptiveMeshGenerator_instance, item.points_1);
                destination_1.add_utx5q5_k$(tmp$ret$9);
            }
            var areas = destination_1;
            var tmp0_0 = get_indices(areas);
            var tmp$ret$10;
            $l$block_0: {
                var iterator = tmp0_0.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$10 = null;
                    break $l$block_0;
                }
                var maxElem = iterator.next_20eer_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$10 = maxElem;
                    break $l$block_0;
                }
                var it = maxElem;
                var maxValue = areas.get_c1px32_k$(it);
                do {
                    var e = iterator.next_20eer_k$();
                    var v = areas.get_c1px32_k$(e);
                    if (compareTo(maxValue, v) < 0) {
                        maxElem = e;
                        maxValue = v;
                    }
                } while (iterator.hasNext_bitz1p_k$());
                tmp$ret$10 = maxElem;
            }
            var tmp7_elvis_lhs = tmp$ret$10;
            var tmp_1;
            if (tmp7_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_1 = tmp7_elvis_lhs;
            }
            var largestIndex = tmp_1;
            var tmp0_1 = 6.0 * unit * unit;
            var tmp0_2 = 24.0 * unit * unit;
            var b = areas.get_c1px32_k$(largestIndex) * 2.0E-4;
            var b_0 = Math.min(tmp0_2, b);
            var minimumSecondaryArea = Math.max(tmp0_1, b_0);
            var destination_2 = ArrayList_init_$Create$();
            var index = 0;
            var _iterator__ex2g4s_2 = outerCandidates.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_2.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var index_0 = checkIndexOverflow(_unary__edvuaz);
                if (index_0 === largestIndex || areas.get_c1px32_k$(index_0) >= minimumSecondaryArea) {
                    destination_2.add_utx5q5_k$(item_0);
                }
            }
            var outerContours = destination_2;
            if (outerContours.isEmpty_y1axqb_k$())
                return null;
            var solidMask = new SolidAlphaMask(width, height, geometryRgba);
            var x = width * height / (1200.0 * 0.8660254037844386);
            var budgetSpacing = Math.sqrt(x);
            var a = 6.0 * unit;
            var edgeSpacing = Math.max(a, spacing);
            var a_0 = 6.0 * unit;
            var a_1 = Math.max(a_0, interiorSpacing);
            var gridSpacing = Math.max(a_1, budgetSpacing);
            var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(outerContours, 10));
            var _iterator__ex2g4s_3 = outerContours.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp$ret$26 = item_1.points_1;
                destination_3.add_utx5q5_k$(tmp$ret$26);
            }
            var sources = destination_3;
            var tmp_2 = 0;
            var tmp_3 = sources.get_size_woubt6_k$();
            var tmp_4 = Array(tmp_3);
            while (tmp_2 < tmp_3) {
                tmp_4[tmp_2] = ArrayList_init_$Create$();
                tmp_2 = tmp_2 + 1 | 0;
            }
            var holesByOuter = tmp_4;
            var tmp0_3 = alpha.contours_1;
            var destination_4 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_4 = tmp0_3.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_4.next_20eer_k$();
                if (element_1.isHole_1 && element_1.points_1.length >= 6 && (unit <= 1.0 || contourArea(AdaptiveMeshGenerator_instance, element_1.points_1) >= 2.0 * unit * unit)) {
                    destination_4.add_utx5q5_k$(element_1);
                }
            }
            var _iterator__ex2g4s_5 = destination_4.iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var hole = _iterator__ex2g4s_5.next_20eer_k$();
                var probe = new Point(hole.points_1[0], hole.points_1[1]);
                var tmp0_4 = get_indices(sources);
                var destination_5 = ArrayList_init_$Create$();
                var inductionVariable_0 = tmp0_4.first_1;
                var last_0 = tmp0_4.last_1;
                if (inductionVariable_0 <= last_0)
                    do {
                        var element_2 = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var it_0 = element_2;
                        if (pointInPolygon(probe, sourcePoints(AdaptiveMeshGenerator_instance, sources.get_c1px32_k$(it_0)))) {
                            destination_5.add_utx5q5_k$(element_2);
                        }
                    } while (!(element_2 === last_0));
                var tmp$ret$36;
                $l$block_2: {
                    var iterator_0 = destination_5.iterator_jk1svi_k$();
                    if (!iterator_0.hasNext_bitz1p_k$()) {
                        tmp$ret$36 = null;
                        break $l$block_2;
                    }
                    var minElem = iterator_0.next_20eer_k$();
                    if (!iterator_0.hasNext_bitz1p_k$()) {
                        tmp$ret$36 = minElem;
                        break $l$block_2;
                    }
                    var it_1 = minElem;
                    var minValue = contourArea(AdaptiveMeshGenerator_instance, sources.get_c1px32_k$(it_1));
                    do {
                        var e_0 = iterator_0.next_20eer_k$();
                        var v_0 = contourArea(AdaptiveMeshGenerator_instance, sources.get_c1px32_k$(e_0));
                        if (compareTo(minValue, v_0) > 0) {
                            minElem = e_0;
                            minValue = v_0;
                        }
                    } while (iterator_0.hasNext_bitz1p_k$());
                    tmp$ret$36 = minElem;
                }
                var tmp8_elvis_lhs = tmp$ret$36;
                var tmp_5;
                if (tmp8_elvis_lhs == null) {
                    continue $l$loop;
                }
                else {
                    tmp_5 = tmp8_elvis_lhs;
                }
                var owner = tmp_5;
                var tmp0_5 = holesByOuter[owner];
                var element_3 = hole.points_1;
                tmp0_5.add_utx5q5_k$(element_3);
            }
            var tmp_6;
            switch (fillAlgorithm.ordinal_1) {
                case 0:
                    tmp_6 = new Poisson(fillParameters.poisson_1, gridSpacing, unit);
                    break;
                case 2:
                    tmp_6 = new Candidates(sampleInterior($this, solidMask, gridSpacing), gridSpacing, unit);
                    break;
                case 1:
                    tmp_6 = new Structured(Kind_QUADTREE_getInstance(), working$lattice(fillParameters.quadtree_1), gridSpacing, unit);
                    break;
                case 3:
                    tmp_6 = new Structured(Kind_TRIANGLE_FRACTAL_getInstance(), working$lattice(fillParameters.fractal_1), gridSpacing, unit);
                    break;
                case 4:
                    var p = fillParameters.paving_1;
                    tmp_6 = new Structured(Kind_CONTOUR_PAVING_getInstance(), new Options(fillRatio(AdaptiveMeshGenerator_instance, p.edgeRatio_1), fillGradation(AdaptiveMeshGenerator_instance, p.gradation_1), VOID, coerceIn_0(p.maxRows_1, MeshFillRanges_getInstance().maxRows_1)), gridSpacing, unit);
                    break;
                default:
                    noWhenBranchMatchedException();
                    break;
            }
            var fill = tmp_6;
            var globalPoints = ArrayList_init_$Create$();
            var globalTriangles = ArrayList_init_$Create$();
            var globalBoundaryLoops = ArrayList_init_$Create$();
            var globalMiddleLoops = ArrayList_init_$Create$();
            var globalInnerLoops = ArrayList_init_$Create$();
            var globalSpines = ArrayList_init_$Create$();
            var completed = ArrayList_init_$Create$();
            var this_1 = get_indices(sources);
            var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var inductionVariable_1 = this_1.first_1;
            var last_1 = this_1.last_1;
            if (inductionVariable_1 <= last_1)
                do {
                    var item_2 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var island = item_2;
                    var contours = plus(listOf(sources.get_c1px32_k$(island)), holesByOuter[island]);
                    var destination_7 = ArrayList_init_$Create$_0(collectionSizeOrDefault(contours, 10));
                    var index_1 = 0;
                    var _iterator__ex2g4s_6 = contours.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                        var item_3 = _iterator__ex2g4s_6.next_20eer_k$();
                        var _unary__edvuaz_0 = index_1;
                        index_1 = _unary__edvuaz_0 + 1 | 0;
                        var index_2 = checkIndexOverflow(_unary__edvuaz_0);
                        var tmp$ret$54 = orient(sourcePoints(AdaptiveMeshGenerator_instance, item_3), index_2 === 0);
                        destination_7.add_utx5q5_k$(tmp$ret$54);
                    }
                    var raw = destination_7;
                    var destination_8 = ArrayList_init_$Create$_0(collectionSizeOrDefault(contours, 10));
                    var index_3 = 0;
                    var _iterator__ex2g4s_7 = contours.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                        var item_4 = _iterator__ex2g4s_7.next_20eer_k$();
                        var _unary__edvuaz_1 = index_3;
                        index_3 = _unary__edvuaz_1 + 1 | 0;
                        var index_4 = checkIndexOverflow(_unary__edvuaz_1);
                        var tmp_7 = EdgeBandBuilder_instance;
                        var tmp_8 = AdaptiveMeshGenerator_instance;
                        var tmp0_elvis_lhs = fitSources.get_wei43m_k$(item_4);
                        var tmp$ret$57 = tmp_7.orientInterleaved_y4fxqo_k$(buildBezierBoundary(tmp_8, tmp0_elvis_lhs == null ? item_4 : tmp0_elvis_lhs, edgeSpacing, unit), index_4 === 0);
                        destination_8.add_utx5q5_k$(tmp$ret$57);
                    }
                    var interleaved = destination_8;
                    var this_2 = interleaved;
                    var destination_9 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
                    var _iterator__ex2g4s_8 = this_2.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                        var item_5 = _iterator__ex2g4s_8.next_20eer_k$();
                        var tmp$ret$60 = EdgeBandBuilder_instance.stations_q0n09y_k$(item_5);
                        destination_9.add_utx5q5_k$(tmp$ret$60);
                    }
                    var guides = destination_9;
                    if (!validDomain(guides)) {
                        guides = raw;
                        var destination_10 = ArrayList_init_$Create$_0(collectionSizeOrDefault(raw, 10));
                        var _iterator__ex2g4s_9 = raw.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                            var item_6 = _iterator__ex2g4s_9.next_20eer_k$();
                            var tmp$ret$63 = EdgeBandBuilder_instance.interleave_sjs30i_k$(item_6);
                            destination_10.add_utx5q5_k$(tmp$ret$63);
                        }
                        interleaved = destination_10;
                    }
                    var tmp$ret$51 = new Domain(raw, guides, interleaved);
                    destination_6.add_utx5q5_k$(tmp$ret$51);
                } while (!(item_2 === last_1));
            var domains = destination_6;
            var destination_11 = ArrayList_init_$Create$_0(collectionSizeOrDefault(domains, 10));
            var index_5 = 0;
            var _iterator__ex2g4s_10 = domains.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_10.hasNext_bitz1p_k$()) {
                var item_7 = _iterator__ex2g4s_10.next_20eer_k$();
                var _unary__edvuaz_2 = index_5;
                index_5 = _unary__edvuaz_2 + 1 | 0;
                var index_6 = checkIndexOverflow(_unary__edvuaz_2);
                var tmp0_6 = withIndex(domains);
                var tmp$ret$67;
                $l$block_8: {
                    var tmp_9;
                    if (isInterface(tmp0_6, Collection)) {
                        tmp_9 = tmp0_6.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_9 = false;
                    }
                    if (tmp_9) {
                        tmp$ret$67 = false;
                        break $l$block_8;
                    }
                    var _iterator__ex2g4s_11 = tmp0_6.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_11.hasNext_bitz1p_k$()) {
                        var element_4 = _iterator__ex2g4s_11.next_20eer_k$();
                        var otherIndex = element_4.component1_7eebsc_k$();
                        var other = element_4.component2_7eebsb_k$();
                        var tmp_10;
                        if (!(otherIndex === index_6)) {
                            var tmp0_7 = item_7.guides_1;
                            var tmp$ret$69;
                            $l$block_7: {
                                var tmp_11;
                                if (isInterface(tmp0_7, Collection)) {
                                    tmp_11 = tmp0_7.isEmpty_y1axqb_k$();
                                }
                                else {
                                    tmp_11 = false;
                                }
                                if (tmp_11) {
                                    tmp$ret$69 = false;
                                    break $l$block_7;
                                }
                                var _iterator__ex2g4s_12 = tmp0_7.iterator_jk1svi_k$();
                                while (_iterator__ex2g4s_12.hasNext_bitz1p_k$()) {
                                    var element_5 = _iterator__ex2g4s_12.next_20eer_k$();
                                    var tmp0_8 = plus(other.raw_1, other.guides_1);
                                    var tmp$ret$71;
                                    $l$block_6: {
                                        var tmp_12;
                                        if (isInterface(tmp0_8, Collection)) {
                                            tmp_12 = tmp0_8.isEmpty_y1axqb_k$();
                                        }
                                        else {
                                            tmp_12 = false;
                                        }
                                        if (tmp_12) {
                                            tmp$ret$71 = false;
                                            break $l$block_6;
                                        }
                                        var _iterator__ex2g4s_13 = tmp0_8.iterator_jk1svi_k$();
                                        while (_iterator__ex2g4s_13.hasNext_bitz1p_k$()) {
                                            var element_6 = _iterator__ex2g4s_13.next_20eer_k$();
                                            if (loopsTouch(element_5, element_6)) {
                                                tmp$ret$71 = true;
                                                break $l$block_6;
                                            }
                                        }
                                        tmp$ret$71 = false;
                                    }
                                    if (tmp$ret$71) {
                                        tmp$ret$69 = true;
                                        break $l$block_7;
                                    }
                                }
                                tmp$ret$69 = false;
                            }
                            tmp_10 = tmp$ret$69;
                        }
                        else {
                            tmp_10 = false;
                        }
                        if (tmp_10) {
                            tmp$ret$67 = true;
                            break $l$block_8;
                        }
                    }
                    tmp$ret$67 = false;
                }
                var collision = tmp$ret$67;
                var tmp_13;
                if (collision) {
                    var this_3 = item_7.raw_1;
                    var destination_12 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_3, 10));
                    var _iterator__ex2g4s_14 = this_3.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_14.hasNext_bitz1p_k$()) {
                        var item_8 = _iterator__ex2g4s_14.next_20eer_k$();
                        var tmp$ret$75 = EdgeBandBuilder_instance.interleave_sjs30i_k$(item_8);
                        destination_12.add_utx5q5_k$(tmp$ret$75);
                    }
                    tmp_13 = new Domain(item_7.raw_1, item_7.raw_1, destination_12);
                }
                else {
                    tmp_13 = item_7;
                }
                var tmp$ret$66 = tmp_13;
                destination_11.add_utx5q5_k$(tmp$ret$66);
            }
            var safeDomains = destination_11;
            var iterator_1 = safeDomains.iterator_jk1svi_k$();
            var index_7 = 0;
            while (iterator_1.hasNext_bitz1p_k$()) {
                var island_0 = index_7;
                index_7 = index_7 + 1 | 0;
                var domain = iterator_1.next_20eer_k$();
                var raw_0 = domain.raw_1;
                var guides_0 = domain.guides_1;
                var destination_13 = ArrayList_init_$Create$();
                var index_8 = 0;
                var _iterator__ex2g4s_15 = safeDomains.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_15.hasNext_bitz1p_k$()) {
                    var item_9 = _iterator__ex2g4s_15.next_20eer_k$();
                    var _unary__edvuaz_3 = index_8;
                    index_8 = _unary__edvuaz_3 + 1 | 0;
                    if (!(checkIndexOverflow(_unary__edvuaz_3) === island_0)) {
                        destination_13.add_utx5q5_k$(item_9);
                    }
                }
                var neighborDomains = destination_13;
                var destination_14 = ArrayList_init_$Create$();
                var _iterator__ex2g4s_16 = neighborDomains.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_16.hasNext_bitz1p_k$()) {
                    var element_7 = _iterator__ex2g4s_16.next_20eer_k$();
                    var list = plus(element_7.raw_1, element_7.guides_1);
                    addAll(destination_14, list);
                }
                var neighbors = destination_14;
                var built = null;
                if (raw_0.get_size_woubt6_k$() === 1) {
                    var indexedObject = new Float64Array([1.0, 0.5, 0.25, 0.0]);
                    var inductionVariable_2 = 0;
                    var last_2 = indexedObject.length;
                    $l$loop_1: while (inductionVariable_2 < last_2) {
                        var scale = indexedObject[inductionVariable_2];
                        inductionVariable_2 = inductionVariable_2 + 1 | 0;
                        var samplingScale = scale < 0.5 ? 0.25 : 1.0;
                        var ribbon = buildRibbon($this, single(raw_0), neighbors, edgeSpacing, scale, samplingScale, suppressBoundaryDiagonals, unit);
                        if (!(ribbon == null) && working$isolated(neighborDomains, completed, ribbon)) {
                            built = ribbon;
                            break $l$loop_1;
                        }
                        if (suppressBoundaryDiagonals) {
                            var ordinary = buildRibbon($this, single(raw_0), neighbors, edgeSpacing, scale, samplingScale, false, unit);
                            if (!(ordinary == null) && working$isolated(neighborDomains, completed, ordinary)) {
                                built = ordinary;
                                break $l$loop_1;
                            }
                        }
                    }
                }
                if (built == null && !edgeMode.equals(MeshEdgeMode_SINGLE_getInstance())) {
                    var indexedObject_0 = new Float64Array([1.0, 0.6, 0.35]);
                    var inductionVariable_3 = 0;
                    var last_3 = indexedObject_0.length;
                    $l$loop_2: while (inductionVariable_3 < last_3) {
                        var scale_0 = indexedObject_0[inductionVariable_3];
                        inductionVariable_3 = inductionVariable_3 + 1 | 0;
                        var band = buildEdgeBands($this, domain, fill, edgeWidth * scale_0, edgeMode, neighbors);
                        if (!(band == null) && working$isolated(neighborDomains, completed, band)) {
                            built = band;
                            break $l$loop_2;
                        }
                    }
                }
                var indexedObject_1 = new Float64Array([1.0, 0.5, 0.25, 0.125, 0.0625]);
                var inductionVariable_4 = 0;
                var last_4 = indexedObject_1.length;
                $l$loop_3: while (inductionVariable_4 < last_4) {
                    var scale_1 = indexedObject_1[inductionVariable_4];
                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                    if (!(built == null))
                        break $l$loop_3;
                    var band_0 = buildSingle($this, guides_0, fill, scale_1, neighbors, outerMargin, suppressBoundaryDiagonals);
                    if (!(band_0 == null) && working$isolated(neighborDomains, completed, band_0))
                        built = band_0;
                    else if (suppressBoundaryDiagonals) {
                        var ordinary_0 = buildSingle($this, guides_0, fill, scale_1, neighbors, outerMargin, false);
                        if (!(ordinary_0 == null) && working$isolated(neighborDomains, completed, ordinary_0))
                            built = ordinary_0;
                    }
                }
                if (built == null) {
                    var _iterator__ex2g4s_17 = listOf_0([guides_0, raw_0]).iterator_jk1svi_k$();
                    $l$loop_6: while (_iterator__ex2g4s_17.hasNext_bitz1p_k$()) {
                        var recoveryLoops = _iterator__ex2g4s_17.next_20eer_k$();
                        var cursor = { _v: 0 };
                        var destination_15 = ArrayList_init_$Create$_0(collectionSizeOrDefault(recoveryLoops, 10));
                        var _iterator__ex2g4s_18 = recoveryLoops.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_18.hasNext_bitz1p_k$()) {
                            var item_10 = _iterator__ex2g4s_18.next_20eer_k$();
                            var tmp_14 = 0;
                            var tmp_15 = item_10.get_size_woubt6_k$();
                            var tmp_16 = new Int32Array(tmp_15);
                            while (tmp_14 < tmp_15) {
                                var tmp_17 = tmp_14;
                                tmp_16[tmp_17] = cursor._v + tmp_17 | 0;
                                tmp_14 = tmp_14 + 1 | 0;
                            }
                            cursor._v = cursor._v + item_10.get_size_woubt6_k$() | 0;
                            destination_15.add_utx5q5_k$(tmp_16);
                        }
                        var loops = destination_15;
                        var _iterator__ex2g4s_19 = (suppressBoundaryDiagonals ? listOf_0([true, false]) : listOf(false)).iterator_jk1svi_k$();
                        $l$loop_5: while (_iterator__ex2g4s_19.hasNext_bitz1p_k$()) {
                            var suppress = _iterator__ex2g4s_19.next_20eer_k$();
                            var tmp10_elvis_lhs = fillDomain($this, recoveryLoops, fill, suppress);
                            var tmp_18;
                            if (tmp10_elvis_lhs == null) {
                                continue $l$loop_5;
                            }
                            else {
                                tmp_18 = tmp10_elvis_lhs;
                            }
                            var local = tmp_18;
                            var recovery = new BandedMesh(local, loops, emptyList(), emptyList());
                            if (working$isolated(neighborDomains, completed, recovery, true)) {
                                built = recovery;
                                break $l$loop_5;
                            }
                        }
                        if (!(built == null))
                            break $l$loop_6;
                    }
                }
                if (built == null)
                    return null;
                var element_8 = built;
                completed.add_utx5q5_k$(element_8);
                var offset_0 = globalPoints.get_size_woubt6_k$();
                var elements = built.mesh_1.points_1;
                addAll(globalPoints, elements);
                var this_4 = built.mesh_1.triangles_1;
                var destination_16 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_4, 10));
                var _iterator__ex2g4s_20 = this_4.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_20.hasNext_bitz1p_k$()) {
                    var item_11 = _iterator__ex2g4s_20.next_20eer_k$();
                    var tmp$ret$97 = new Triangle(item_11.a_1 + offset_0 | 0, item_11.b_1 + offset_0 | 0, item_11.c_1 + offset_0 | 0);
                    destination_16.add_utx5q5_k$(tmp$ret$97);
                }
                addAll(globalTriangles, destination_16);
                var elements_0 = working$shifted(offset_0, built.boundaries_1);
                addAll(globalBoundaryLoops, elements_0);
                var elements_1 = working$shifted(offset_0, built.middle_1);
                addAll(globalMiddleLoops, elements_1);
                var elements_2 = working$shifted(offset_0, built.inner_1);
                addAll(globalInnerLoops, elements_2);
                var elements_3 = working$shifted(offset_0, built.spines_1);
                addAll(globalSpines, elements_3);
            }
            if (globalTriangles.isEmpty_y1axqb_k$() || globalPoints.get_size_woubt6_k$() >= 65535)
                return null;
            var positions = new Float32Array(imul(globalPoints.get_size_woubt6_k$(), 2));
            var inductionVariable_5 = 0;
            var last_5 = globalPoints.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_5 <= last_5)
                do {
                    var index_9 = inductionVariable_5;
                    inductionVariable_5 = inductionVariable_5 + 1 | 0;
                    positions[imul(index_9, 2)] = globalPoints.get_c1px32_k$(index_9).x_1;
                    positions[imul(index_9, 2) + 1 | 0] = globalPoints.get_c1px32_k$(index_9).y_1;
                } while (inductionVariable_5 <= last_5);
            var indices = new Int32Array(imul(globalTriangles.get_size_woubt6_k$(), 3));
            var inductionVariable_6 = 0;
            var last_6 = globalTriangles.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_6 <= last_6)
                do {
                    var index_10 = inductionVariable_6;
                    inductionVariable_6 = inductionVariable_6 + 1 | 0;
                    var triangle = globalTriangles.get_c1px32_k$(index_10);
                    indices[imul(index_10, 3)] = triangle.a_1;
                    if (cross(globalPoints.get_c1px32_k$(triangle.a_1), globalPoints.get_c1px32_k$(triangle.b_1), globalPoints.get_c1px32_k$(triangle.c_1)) < 0.0) {
                        indices[imul(index_10, 3) + 1 | 0] = triangle.b_1;
                        indices[imul(index_10, 3) + 2 | 0] = triangle.c_1;
                    }
                    else {
                        indices[imul(index_10, 3) + 1 | 0] = triangle.c_1;
                        indices[imul(index_10, 3) + 2 | 0] = triangle.b_1;
                    }
                } while (inductionVariable_6 <= last_6);
            return new Result(positions, indices, globalBoundaryLoops, globalMiddleLoops, globalInnerLoops, globalSpines);
        }
        function scaledBy($this, $receiver, scale) {
            var factor = scale;
            var tmp = 0;
            var tmp_0 = $receiver.positions_1.length;
            var tmp_1 = new Float32Array(tmp_0);
            while (tmp < tmp_0) {
                var tmp_2 = tmp;
                tmp_1[tmp_2] = $receiver.positions_1[tmp_2] * factor;
                tmp = tmp + 1 | 0;
            }
            return $receiver.copy$default_321fji_k$(tmp_1);
        }
        function BandedMesh(mesh, boundaries, middle, inner, spines) {
            spines = spines === VOID ? emptyList() : spines;
            this.mesh_1 = mesh;
            this.boundaries_1 = boundaries;
            this.middle_1 = middle;
            this.inner_1 = inner;
            this.spines_1 = spines;
        }
        protoOf(BandedMesh).toString = function () {
            return 'BandedMesh(mesh=' + this.mesh_1.toString() + ', boundaries=' + toString(this.boundaries_1) + ', middle=' + toString(this.middle_1) + ', inner=' + toString(this.inner_1) + ', spines=' + toString(this.spines_1) + ')';
        };
        protoOf(BandedMesh).hashCode = function () {
            var result = this.mesh_1.hashCode();
            result = imul(result, 31) + hashCode(this.boundaries_1) | 0;
            result = imul(result, 31) + hashCode(this.middle_1) | 0;
            result = imul(result, 31) + hashCode(this.inner_1) | 0;
            result = imul(result, 31) + hashCode(this.spines_1) | 0;
            return result;
        };
        protoOf(BandedMesh).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof BandedMesh))
                return false;
            if (!this.mesh_1.equals(other.mesh_1))
                return false;
            if (!equals(this.boundaries_1, other.boundaries_1))
                return false;
            if (!equals(this.middle_1, other.middle_1))
                return false;
            if (!equals(this.inner_1, other.inner_1))
                return false;
            if (!equals(this.spines_1, other.spines_1))
                return false;
            return true;
        };
        function domainsOverlap($this, a, b, allowBoundaryContact) {
            allowBoundaryContact = allowBoundaryContact === VOID ? false : allowBoundaryContact;
            var tmp$ret$0;
            $l$block_6: {
                var tmp;
                if (isInterface(a, Collection)) {
                    tmp = a.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = false;
                    break $l$block_6;
                }
                var _iterator__ex2g4s = a.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    var tmp$ret$2;
                    $l$block_5: {
                        var tmp_0;
                        if (isInterface(b, Collection)) {
                            tmp_0 = b.isEmpty_y1axqb_k$();
                        }
                        else {
                            tmp_0 = false;
                        }
                        if (tmp_0) {
                            tmp$ret$2 = false;
                            break $l$block_5;
                        }
                        var _iterator__ex2g4s_0 = b.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                            var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                            var tmp_1;
                            if (!allowBoundaryContact) {
                                tmp_1 = loopsTouch(element, element_0);
                            }
                            else {
                                var tmp0 = get_indices(element);
                                var tmp$ret$4;
                                $l$block_4: {
                                    var tmp_2;
                                    if (isInterface(tmp0, Collection)) {
                                        tmp_2 = tmp0.isEmpty_y1axqb_k$();
                                    }
                                    else {
                                        tmp_2 = false;
                                    }
                                    if (tmp_2) {
                                        tmp$ret$4 = false;
                                        break $l$block_4;
                                    }
                                    var inductionVariable = tmp0.first_1;
                                    var last = tmp0.last_1;
                                    if (inductionVariable <= last)
                                        do {
                                            var element_1 = inductionVariable;
                                            inductionVariable = inductionVariable + 1 | 0;
                                            var i = element_1;
                                            var tmp0_0 = get_indices(element_0);
                                            var tmp$ret$6;
                                            $l$block_3: {
                                                var tmp_3;
                                                if (isInterface(tmp0_0, Collection)) {
                                                    tmp_3 = tmp0_0.isEmpty_y1axqb_k$();
                                                }
                                                else {
                                                    tmp_3 = false;
                                                }
                                                if (tmp_3) {
                                                    tmp$ret$6 = false;
                                                    break $l$block_3;
                                                }
                                                var inductionVariable_0 = tmp0_0.first_1;
                                                var last_0 = tmp0_0.last_1;
                                                if (inductionVariable_0 <= last_0)
                                                    do {
                                                        var element_2 = inductionVariable_0;
                                                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                                        var j = element_2;
                                                        if (segmentsProperlyIntersect(element.get_c1px32_k$(i), element.get_c1px32_k$((i + 1 | 0) % element.get_size_woubt6_k$() | 0), element_0.get_c1px32_k$(j), element_0.get_c1px32_k$((j + 1 | 0) % element_0.get_size_woubt6_k$() | 0))) {
                                                            tmp$ret$6 = true;
                                                            break $l$block_3;
                                                        }
                                                    } while (!(element_2 === last_0));
                                                tmp$ret$6 = false;
                                            }
                                            if (tmp$ret$6) {
                                                tmp$ret$4 = true;
                                                break $l$block_4;
                                            }
                                        } while (!(element_1 === last));
                                    tmp$ret$4 = false;
                                }
                                tmp_1 = tmp$ret$4;
                            }
                            if (tmp_1) {
                                tmp$ret$2 = true;
                                break $l$block_5;
                            }
                        }
                        tmp$ret$2 = false;
                    }
                    if (tmp$ret$2) {
                        tmp$ret$0 = true;
                        break $l$block_6;
                    }
                }
                tmp$ret$0 = false;
            }
            if (tmp$ret$0)
                return true;
            var tmp_4;
            var tmp0_1 = first(a);
            var tmp$ret$8;
            $l$block_8: {
                var tmp_5;
                if (isInterface(tmp0_1, Collection)) {
                    tmp_5 = tmp0_1.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_5 = false;
                }
                if (tmp_5) {
                    tmp$ret$8 = false;
                    break $l$block_8;
                }
                var _iterator__ex2g4s_1 = tmp0_1.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                    var element_3 = _iterator__ex2g4s_1.next_20eer_k$();
                    if (domainsOverlap$inside(element_3, b)) {
                        tmp$ret$8 = true;
                        break $l$block_8;
                    }
                }
                tmp$ret$8 = false;
            }
            if (tmp$ret$8) {
                tmp_4 = true;
            }
            else {
                var tmp0_2 = first(b);
                var tmp$ret$10;
                $l$block_10: {
                    var tmp_6;
                    if (isInterface(tmp0_2, Collection)) {
                        tmp_6 = tmp0_2.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_6 = false;
                    }
                    if (tmp_6) {
                        tmp$ret$10 = false;
                        break $l$block_10;
                    }
                    var _iterator__ex2g4s_2 = tmp0_2.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                        var element_4 = _iterator__ex2g4s_2.next_20eer_k$();
                        if (domainsOverlap$inside(element_4, a)) {
                            tmp$ret$10 = true;
                            break $l$block_10;
                        }
                    }
                    tmp$ret$10 = false;
                }
                tmp_4 = tmp$ret$10;
            }
            return tmp_4;
        }
        function buildRibbon($this, boundary, neighbors, spacing, expansionScale, samplingScale, suppressBoundaryDiagonals, unit) {
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(boundary, 10));
            var _iterator__ex2g4s = boundary.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = item.x_1;
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var meanX = average(destination);
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(boundary, 10));
            var _iterator__ex2g4s_0 = boundary.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$5 = item_0.y_1;
                destination_0.add_utx5q5_k$(tmp$ret$5);
            }
            var meanY = average(destination_0);
            var sum = 0;
            var _iterator__ex2g4s_1 = boundary.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s_1.next_20eer_k$();
                var tmp = sum;
                sum = tmp + (element.x_1 - meanX) * (element.x_1 - meanX);
            }
            var xx = sum;
            var sum_0 = 0;
            var _iterator__ex2g4s_2 = boundary.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_2.next_20eer_k$();
                var tmp_0 = sum_0;
                sum_0 = tmp_0 + (element_0.y_1 - meanY) * (element_0.y_1 - meanY);
            }
            var yy = sum_0;
            var sum_1 = 0;
            var _iterator__ex2g4s_3 = boundary.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp_1 = sum_1;
                sum_1 = tmp_1 + (element_1.x_1 - meanX) * (element_1.y_1 - meanY);
            }
            var xy = sum_1;
            var tmp0 = 2 * xy;
            var x = xx - yy;
            var principalAngle = Math.atan2(tmp0, x) * 0.5;
            var tmp_2;
            var x_0 = Math.sin(principalAngle);
            if (Math.abs(x_0) < 0.08) {
                tmp_2 = 0.0;
            }
            else {
                var x_1 = Math.cos(principalAngle);
                if (Math.abs(x_1) < 0.08) {
                    tmp_2 = 3.141592653589793 * 0.5;
                }
                else {
                    tmp_2 = principalAngle;
                }
            }
            var angle = tmp_2;
            var axisX = Math.cos(angle);
            var axisY = Math.sin(angle);
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(boundary, 10));
            var _iterator__ex2g4s_4 = boundary.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_4.next_20eer_k$();
                var tmp$ret$21 = new Point(item_1.x_1 * axisX + item_1.y_1 * axisY, -item_1.x_1 * axisY + item_1.y_1 * axisX);
                destination_1.add_utx5q5_k$(tmp$ret$21);
            }
            var projected = destination_1;
            var iterator = projected.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue = iterator.next_20eer_k$().x_1;
            while (iterator.hasNext_bitz1p_k$()) {
                var v = iterator.next_20eer_k$().x_1;
                var a = minValue;
                minValue = Math.min(a, v);
            }
            var start = minValue;
            var iterator_0 = projected.iterator_jk1svi_k$();
            if (!iterator_0.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue = iterator_0.next_20eer_k$().x_1;
            while (iterator_0.hasNext_bitz1p_k$()) {
                var v_0 = iterator_0.next_20eer_k$().x_1;
                var a_0 = maxValue;
                maxValue = Math.max(a_0, v_0);
            }
            var end = maxValue;
            var length = end - start;
            var x_2 = signedAreaTwice(boundary);
            var thickness = Math.abs(x_2) / (2 * coerceAtLeast_0(length, 1.0E-8));
            if (thickness <= 0 || length < thickness * 7 || thickness > spacing * 0.45)
                return null;
            var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(projected, 10));
            var _iterator__ex2g4s_5 = projected.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s_5.next_20eer_k$();
                var tmp$ret$33 = item_2.x_1;
                destination_2.add_utx5q5_k$(tmp$ret$33);
            }
            var events = sorted(distinct(destination_2));
            var tmp0_0 = zipWithNext(events);
            var tmp$ret$34;
            $l$block_2: {
                var tmp_3;
                if (isInterface(tmp0_0, Collection)) {
                    tmp_3 = tmp0_0.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_3 = false;
                }
                if (tmp_3) {
                    tmp$ret$34 = false;
                    break $l$block_2;
                }
                var _iterator__ex2g4s_6 = tmp0_0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                    var element_2 = _iterator__ex2g4s_6.next_20eer_k$();
                    var a_1 = element_2.component1_7eebsc_k$();
                    var b = element_2.component2_7eebsb_k$();
                    var tmp_4;
                    if (b - a_1 <= 1.0E-6) {
                        tmp_4 = false;
                    }
                    else {
                        var hits = buildRibbon$section(projected, (a_1 + b) * 0.5);
                        var tmp_5;
                        if (hits.get_size_woubt6_k$() < 2 || !((hits.get_size_woubt6_k$() % 2 | 0) === 0)) {
                            tmp_5 = true;
                        }
                        else {
                            var tmp0_1 = step(until(1, get_lastIndex(hits)), 2);
                            var tmp$ret$36;
                            $l$block_1: {
                                var tmp_6;
                                if (isInterface(tmp0_1, Collection)) {
                                    tmp_6 = tmp0_1.isEmpty_y1axqb_k$();
                                }
                                else {
                                    tmp_6 = false;
                                }
                                if (tmp_6) {
                                    tmp$ret$36 = false;
                                    break $l$block_1;
                                }
                                var inductionVariable = tmp0_1.first_1;
                                var last_0 = tmp0_1.last_1;
                                var step_0 = tmp0_1.step_1;
                                if (step_0 > 0 && inductionVariable <= last_0 || (step_0 < 0 && last_0 <= inductionVariable))
                                    do {
                                        var element_3 = inductionVariable;
                                        inductionVariable = inductionVariable + step_0 | 0;
                                        var it = element_3;
                                        if (hits.get_c1px32_k$(it + 1 | 0) - hits.get_c1px32_k$(it) > 0.75 * unit) {
                                            tmp$ret$36 = true;
                                            break $l$block_1;
                                        }
                                    } while (!(element_3 === last_0));
                                tmp$ret$36 = false;
                            }
                            tmp_5 = tmp$ret$36;
                        }
                        tmp_4 = tmp_5;
                    }
                    if (tmp_4) {
                        tmp$ret$34 = true;
                        break $l$block_2;
                    }
                }
                tmp$ret$34 = false;
            }
            if (tmp$ret$34)
                return null;
            var iterator_1 = boundary.iterator_jk1svi_k$();
            if (!iterator_1.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var p = iterator_1.next_20eer_k$();
            var tmp$ret$40;
            $l$block_3: {
                var iterator_2 = neighbors.iterator_jk1svi_k$();
                if (!iterator_2.hasNext_bitz1p_k$()) {
                    tmp$ret$40 = null;
                    break $l$block_3;
                }
                var it_0 = iterator_2.next_20eer_k$();
                var x_3 = distanceSquaredToLoop(p, it_0);
                var minValue_0 = Math.sqrt(x_3);
                while (iterator_2.hasNext_bitz1p_k$()) {
                    var it_1 = iterator_2.next_20eer_k$();
                    var x_4 = distanceSquaredToLoop(p, it_1);
                    var v_1 = Math.sqrt(x_4);
                    var a_2 = minValue_0;
                    minValue_0 = Math.min(a_2, v_1);
                }
                tmp$ret$40 = minValue_0;
            }
            var tmp0_elvis_lhs = tmp$ret$40;
            var minValue_1 = tmp0_elvis_lhs == null ? Infinity : tmp0_elvis_lhs;
            while (iterator_1.hasNext_bitz1p_k$()) {
                var p_0 = iterator_1.next_20eer_k$();
                var tmp$ret$47;
                $l$block_4: {
                    var iterator_3 = neighbors.iterator_jk1svi_k$();
                    if (!iterator_3.hasNext_bitz1p_k$()) {
                        tmp$ret$47 = null;
                        break $l$block_4;
                    }
                    var it_2 = iterator_3.next_20eer_k$();
                    var x_5 = distanceSquaredToLoop(p_0, it_2);
                    var minValue_2 = Math.sqrt(x_5);
                    while (iterator_3.hasNext_bitz1p_k$()) {
                        var it_3 = iterator_3.next_20eer_k$();
                        var x_6 = distanceSquaredToLoop(p_0, it_3);
                        var v_2 = Math.sqrt(x_6);
                        var a_3 = minValue_2;
                        minValue_2 = Math.min(a_3, v_2);
                    }
                    tmp$ret$47 = minValue_2;
                }
                var tmp0_elvis_lhs_0 = tmp$ret$47;
                var v_3 = tmp0_elvis_lhs_0 == null ? Infinity : tmp0_elvis_lhs_0;
                var a_4 = minValue_1;
                minValue_1 = Math.min(a_4, v_3);
            }
            var clearance = minValue_1;
            var tmp0_2 = 6.0 * unit;
            var b_0 = spacing * 0.16;
            var tmp0_3 = Math.min(tmp0_2, b_0);
            var b_1 = clearance * 0.24;
            var margin = Math.min(tmp0_3, b_1) * expansionScale;
            var tmp0_4 = spacing * 0.5;
            var tmp0_5 = 3.0 * unit;
            var b_2 = (thickness + margin * 2) * 1.25;
            var b_3 = Math.max(tmp0_5, b_2);
            var step_1 = Math.min(tmp0_4, b_3) * samplingScale;
            var x_7 = length / step_1;
            var tmp$ret$58 = Math.ceil(x_7);
            var intervals = coerceIn(numberToInt(tmp$ret$58), 2, 480);
            var size = intervals + 1 | 0;
            var list = ArrayList_init_$Create$_0(size);
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < size)
                do {
                    var index = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var tmp$ret$63 = start + length * index / intervals;
                    list.add_utx5q5_k$(tmp$ret$63);
                } while (inductionVariable_0 < size);
            var stations = list;
            var lows = new Float64Array(stations.get_size_woubt6_k$());
            var highs = new Float64Array(stations.get_size_woubt6_k$());
            var inductionVariable_1 = 0;
            var last_1 = stations.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_1 <= last_1)
                do {
                    var i = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var hits_0 = buildRibbon$section(projected, stations.get_c1px32_k$(i));
                    if (hits_0.isEmpty_y1axqb_k$())
                        return null;
                    lows[i] = first(hits_0);
                    highs[i] = last(hits_0);
                } while (inductionVariable_1 <= last_1);
            var inductionVariable_2 = 0;
            if (inductionVariable_2 < intervals)
                do {
                    var i_0 = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    var lowerError = 0.0;
                    var upperError = 0.0;
                    var _iterator__ex2g4s_7 = projected.iterator_jk1svi_k$();
                    $l$loop: while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                        var p_1 = _iterator__ex2g4s_7.next_20eer_k$();
                        if (p_1.x_1 < stations.get_c1px32_k$(i_0) || p_1.x_1 > stations.get_c1px32_k$(i_0 + 1 | 0))
                            continue $l$loop;
                        var t = (p_1.x_1 - stations.get_c1px32_k$(i_0)) / (stations.get_c1px32_k$(i_0 + 1 | 0) - stations.get_c1px32_k$(i_0));
                        var tmp0_6 = lowerError;
                        var b_4 = lows[i_0] * (1 - t) + lows[i_0 + 1 | 0] * t - p_1.y_1;
                        lowerError = Math.max(tmp0_6, b_4);
                        var tmp0_7 = upperError;
                        var b_5 = p_1.y_1 - highs[i_0] * (1 - t) - highs[i_0 + 1 | 0] * t;
                        upperError = Math.max(tmp0_7, b_5);
                    }
                    lows[i_0] = lows[i_0] - lowerError;
                    var _index_0__fvwizt = i_0 + 1 | 0;
                    lows[_index_0__fvwizt] = lows[_index_0__fvwizt] - lowerError;
                    highs[i_0] = highs[i_0] + upperError;
                    var _index_0__fvwizt_0 = i_0 + 1 | 0;
                    highs[_index_0__fvwizt_0] = highs[_index_0__fvwizt_0] + upperError;
                } while (inductionVariable_2 < intervals);
            var points = ArrayList_init_$Create$();
            var inductionVariable_3 = 0;
            var last_2 = stations.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_3 <= last_2)
                do {
                    var i_1 = inductionVariable_3;
                    inductionVariable_3 = inductionVariable_3 + 1 | 0;
                    var center = (lows[i_1] + highs[i_1]) * 0.5;
                    var tmp0_8 = (highs[i_1] - lows[i_1]) * 0.5 + margin;
                    var b_6 = 0.25 * unit;
                    var halfWidth = Math.max(tmp0_8, b_6);
                    var _iterator__ex2g4s_8 = listOf_0([-1, 1]).iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                        var side = _iterator__ex2g4s_8.next_20eer_k$();
                        var y = center + halfWidth * side;
                        var element_4 = snap(new Point(stations.get_c1px32_k$(i_1) * axisX - y * axisY, stations.get_c1px32_k$(i_1) * axisY + y * axisX));
                        points.add_utx5q5_k$(element_4);
                    }
                } while (inductionVariable_3 <= last_2);
            var triangles = ArrayList_init_$Create$();
            var inductionVariable_4 = 0;
            if (inductionVariable_4 < intervals)
                do {
                    var i_2 = inductionVariable_4;
                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                    var a_5 = imul(i_2, 2);
                    var b_7 = a_5 + 2 | 0;
                    var c = b_7 + 1 | 0;
                    var d = a_5 + 1 | 0;
                    if ((i_2 % 2 | 0) === 0) {
                        var element_5 = new Triangle(a_5, b_7, c);
                        triangles.add_utx5q5_k$(element_5);
                        var element_6 = new Triangle(a_5, c, d);
                        triangles.add_utx5q5_k$(element_6);
                    }
                    else {
                        var element_7 = new Triangle(a_5, b_7, d);
                        triangles.add_utx5q5_k$(element_7);
                        var element_8 = new Triangle(b_7, c, d);
                        triangles.add_utx5q5_k$(element_8);
                    }
                } while (inductionVariable_4 < intervals);
            var tmp$ret$74;
            $l$block_6: {
                var tmp_7;
                if (isInterface(triangles, Collection)) {
                    tmp_7 = triangles.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_7 = false;
                }
                if (tmp_7) {
                    tmp$ret$74 = false;
                    break $l$block_6;
                }
                var _iterator__ex2g4s_9 = triangles.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                    var element_9 = _iterator__ex2g4s_9.next_20eer_k$();
                    if (cross(points.get_c1px32_k$(element_9.a_1), points.get_c1px32_k$(element_9.b_1), points.get_c1px32_k$(element_9.c_1)) <= 1.0E-5) {
                        tmp$ret$74 = true;
                        break $l$block_6;
                    }
                }
                tmp$ret$74 = false;
            }
            if (tmp$ret$74)
                return null;
            var this_0 = get_indices(stations);
            var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable_5 = this_0.first_1;
            var last_3 = this_0.last_1;
            if (inductionVariable_5 <= last_3)
                do {
                    var item_3 = inductionVariable_5;
                    inductionVariable_5 = inductionVariable_5 + 1 | 0;
                    var it_4 = item_3;
                    var tmp$ret$78 = imul(it_4, 2);
                    destination_3.add_utx5q5_k$(tmp$ret$78);
                } while (!(item_3 === last_3));
            var tmp_8 = destination_3;
            var this_1 = reversed(get_indices(stations));
            var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var inductionVariable_6 = this_1.first_1;
            var last_4 = this_1.last_1;
            var step_2 = this_1.step_1;
            if (step_2 > 0 && inductionVariable_6 <= last_4 || (step_2 < 0 && last_4 <= inductionVariable_6))
                do {
                    var item_4 = inductionVariable_6;
                    inductionVariable_6 = inductionVariable_6 + step_2 | 0;
                    var it_5 = item_4;
                    var tmp$ret$81 = imul(it_5, 2) + 1 | 0;
                    destination_4.add_utx5q5_k$(tmp$ret$81);
                } while (!(item_4 === last_4));
            var border = toIntArray(plus(tmp_8, destination_4));
            var destination_5 = ArrayList_init_$Create$_0(border.length);
            var inductionVariable_7 = 0;
            var last_5 = border.length;
            while (inductionVariable_7 < last_5) {
                var item_5 = border[inductionVariable_7];
                inductionVariable_7 = inductionVariable_7 + 1 | 0;
                var tmp$ret$84 = points.get_c1px32_k$(item_5);
                destination_5.add_utx5q5_k$(tmp$ret$84);
            }
            if (!validDomain(listOf(destination_5)))
                return null;
            if (suppressBoundaryDiagonals) {
                var this_2 = get_indices_0(border);
                var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
                var inductionVariable_8 = this_2.first_1;
                var last_6 = this_2.last_1;
                if (inductionVariable_8 <= last_6)
                    do {
                        var item_6 = inductionVariable_8;
                        inductionVariable_8 = inductionVariable_8 + 1 | 0;
                        var it_6 = item_6;
                        var tmp$ret$87 = edgeOf(border[it_6], border[(it_6 + 1 | 0) % border.length | 0]);
                        destination_6.add_utx5q5_k$(tmp$ret$87);
                    } while (!(item_6 === last_6));
                var contourEdges = toSet(destination_6);
                var contourCount = points.get_size_woubt6_k$();
                if (!splitBoundaryDiagonals($this, points, triangles, contourEdges, AdaptiveMeshGenerator$buildRibbon$lambda(contourCount)))
                    return null;
            }
            return new BandedMesh(new LocalMesh(points, triangles), listOf(border), emptyList(), emptyList());
        }
        function sourcePoints($this, source) {
            var size = source.length / 2 | 0;
            var list = ArrayList_init_$Create$_0(size);
            var inductionVariable = 0;
            if (inductionVariable < size)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp$ret$4 = new Point(source[imul(index, 2)], source[imul(index, 2) + 1 | 0]);
                    list.add_utx5q5_k$(tmp$ret$4);
                } while (inductionVariable < size);
            return list;
        }
        function offsetLoop($this, loop, amount, barriers) {
            var this_0 = get_indices(loop);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var inductionVariable = this_0.first_1;
            var last = this_0.last_1;
            if (inductionVariable <= last)
                do {
                    var item = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var i = item;
                    var p = loop.get_c1px32_k$(((i + loop.get_size_woubt6_k$() | 0) - 1 | 0) % loop.get_size_woubt6_k$() | 0);
                    var q = loop.get_c1px32_k$(i);
                    var r = loop.get_c1px32_k$((i + 1 | 0) % loop.get_size_woubt6_k$() | 0);
                    var incoming = coerceAtLeast_0(distance(p, q), 1.0E-8);
                    var outgoing = coerceAtLeast_0(distance(q, r), 1.0E-8);
                    var nx = -(q.y_1 - p.y_1) / incoming - (r.y_1 - q.y_1) / outgoing;
                    var ny = (q.x_1 - p.x_1) / incoming + (r.x_1 - q.x_1) / outgoing;
                    var tmp$ret$3 = hypot(nx, ny);
                    var length = coerceAtLeast_0(tmp$ret$3, 1.0E-8);
                    var destination_0 = ArrayList_init_$Create$();
                    var _iterator__ex2g4s = barriers.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (!(element === loop)) {
                            destination_0.add_utx5q5_k$(element);
                        }
                    }
                    var tmp$ret$7;
                    $l$block: {
                        var iterator = destination_0.iterator_jk1svi_k$();
                        if (!iterator.hasNext_bitz1p_k$()) {
                            tmp$ret$7 = null;
                            break $l$block;
                        }
                        var it = iterator.next_20eer_k$();
                        var x = distanceSquaredToLoop(q, it);
                        var minValue = Math.sqrt(x);
                        while (iterator.hasNext_bitz1p_k$()) {
                            var it_0 = iterator.next_20eer_k$();
                            var x_0 = distanceSquaredToLoop(q, it_0);
                            var v = Math.sqrt(x_0);
                            var a = minValue;
                            minValue = Math.min(a, v);
                        }
                        tmp$ret$7 = minValue;
                    }
                    var tmp0_elvis_lhs = tmp$ret$7;
                    var clearance = tmp0_elvis_lhs == null ? Infinity : tmp0_elvis_lhs;
                    var a_0 = Math.min(incoming, outgoing);
                    var limit = Math.min(a_0, clearance) * 0.3;
                    var localAmount = coerceIn_1(amount, -limit, limit);
                    var tmp$ret$2 = snap(new Point(q.x_1 + nx / length * localAmount, q.y_1 + ny / length * localAmount));
                    destination.add_utx5q5_k$(tmp$ret$2);
                } while (!(item === last));
            return destination;
        }
        function buildSingle($this, guides, fill, scale, neighbors, outerMargin, suppressBoundaryDiagonals) {
            var outerDist = outerMargin * scale;
            var tmp;
            if (outerDist > 1.0E-4) {
                var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(guides, 10));
                var _iterator__ex2g4s = guides.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s.next_20eer_k$();
                    var tmp$ret$2 = offsetLoop(AdaptiveMeshGenerator_instance, item, -outerDist, plus(guides, neighbors));
                    destination.add_utx5q5_k$(tmp$ret$2);
                }
                tmp = destination;
            }
            else {
                tmp = guides;
            }
            var outer = tmp;
            if (!validDomain(outer))
                return null;
            var tmp0_elvis_lhs = fillDomain($this, outer, fill, suppressBoundaryDiagonals);
            var tmp_0;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_0 = tmp0_elvis_lhs;
            }
            var core = tmp_0;
            var cursor = { _v: 0 };
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(outer, 10));
            var _iterator__ex2g4s_0 = outer.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp_1 = 0;
                var tmp_2 = item_0.get_size_woubt6_k$();
                var tmp_3 = new Int32Array(tmp_2);
                while (tmp_1 < tmp_2) {
                    var tmp_4 = tmp_1;
                    tmp_3[tmp_4] = cursor._v + tmp_4 | 0;
                    tmp_1 = tmp_1 + 1 | 0;
                }
                cursor._v = cursor._v + item_0.get_size_woubt6_k$() | 0;
                destination_0.add_utx5q5_k$(tmp_3);
            }
            var outerIds = destination_0;
            return new BandedMesh(core, outerIds, emptyList(), emptyList());
        }
        function buildEdgeBands($this, domain, fill, edgeWidth, edgeMode, neighbors) {
            var tmp0_elvis_lhs = EdgeBandBuilder_instance.build_hz8kn9_k$(domain.interleaved_1, edgeMode, edgeWidth, neighbors);
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var rows = tmp;
            var staggered = EdgeBandBuilder_instance.rowStaggered_et5rm9_k$(edgeMode);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(rows, 10));
            var _iterator__ex2g4s = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = last(item);
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var tmp1_elvis_lhs = fillDomain($this, destination, fill, false);
            var tmp_0;
            if (tmp1_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_0 = tmp1_elvis_lhs;
            }
            var core = tmp_0;
            var points = toMutableList(core.points_1);
            var triangles = toMutableList(core.triangles_1);
            var cursor = { _v: 0 };
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(rows, 10));
            var _iterator__ex2g4s_0 = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp_1 = 0;
                var tmp_2 = last(item_0).get_size_woubt6_k$();
                var tmp_3 = new Int32Array(tmp_2);
                while (tmp_1 < tmp_2) {
                    var tmp_4 = tmp_1;
                    tmp_3[tmp_4] = cursor._v + tmp_4 | 0;
                    tmp_1 = tmp_1 + 1 | 0;
                }
                cursor._v = cursor._v + tmp_3.length | 0;
                destination_0.add_utx5q5_k$(tmp_3);
            }
            var innerIds = destination_0;
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(rows, 10));
            var index = 0;
            var _iterator__ex2g4s_1 = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_1.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                var loop = checkIndexOverflow(_unary__edvuaz);
                var this_0 = get_indices(item_1);
                var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                var inductionVariable = this_0.first_1;
                var last_0 = this_0.last_1;
                if (inductionVariable <= last_0)
                    do {
                        var item_2 = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var r = item_2;
                        var tmp_5;
                        if (r === get_lastIndex(item_1)) {
                            tmp_5 = innerIds.get_c1px32_k$(loop);
                        }
                        else {
                            var tmp_6 = 0;
                            var tmp_7 = item_1.get_c1px32_k$(r).get_size_woubt6_k$();
                            var tmp_8 = new Int32Array(tmp_7);
                            while (tmp_6 < tmp_7) {
                                var tmp_9 = tmp_6;
                                points.add_utx5q5_k$(item_1.get_c1px32_k$(r).get_c1px32_k$(tmp_9));
                                tmp_8[tmp_9] = get_lastIndex(points);
                                tmp_6 = tmp_6 + 1 | 0;
                            }
                            tmp_5 = tmp_8;
                        }
                        var tmp$ret$14 = tmp_5;
                        destination_2.add_utx5q5_k$(tmp$ret$14);
                    } while (!(item_2 === last_0));
                destination_1.add_utx5q5_k$(destination_2);
            }
            var rowIds = destination_1;
            var _iterator__ex2g4s_2 = rowIds.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var ids = _iterator__ex2g4s_2.next_20eer_k$();
                var elements = EdgeBandBuilder_instance.stripTriangles_rmzodi_k$(ids, staggered);
                addAll(triangles, elements);
            }
            var tmp$ret$17;
            $l$block_0: {
                var tmp_10;
                if (isInterface(triangles, Collection)) {
                    tmp_10 = triangles.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_10 = false;
                }
                if (tmp_10) {
                    tmp$ret$17 = false;
                    break $l$block_0;
                }
                var _iterator__ex2g4s_3 = triangles.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s_3.next_20eer_k$();
                    var x = cross(points.get_c1px32_k$(element.a_1), points.get_c1px32_k$(element.b_1), points.get_c1px32_k$(element.c_1));
                    if (Math.abs(x) <= 1.0E-8) {
                        tmp$ret$17 = true;
                        break $l$block_0;
                    }
                }
                tmp$ret$17 = false;
            }
            if (tmp$ret$17)
                return null;
            var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(rowIds, 10));
            var _iterator__ex2g4s_4 = rowIds.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var item_3 = _iterator__ex2g4s_4.next_20eer_k$();
                var tmp$ret$22 = first(item_3);
                destination_3.add_utx5q5_k$(tmp$ret$22);
            }
            var outerIds = destination_3;
            var destination_4 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_5 = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_5.next_20eer_k$();
                var list = triangleEdges(element_0);
                addAll(destination_4, list);
            }
            var tmp$ret$26 = new AdaptiveMeshGenerator$buildEdgeBands$$inlined$groupingBy$1(destination_4);
            var uses = eachCount(tmp$ret$26);
            var destination_5 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_6 = outerIds.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_6.next_20eer_k$();
                var this_1 = get_indices_0(element_1);
                var destination_6 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
                var inductionVariable_0 = this_1.first_1;
                var last_1 = this_1.last_1;
                if (inductionVariable_0 <= last_1)
                    do {
                        var item_4 = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var it = item_4;
                        var tmp$ret$32 = edgeOf(element_1[it], element_1[(it + 1 | 0) % element_1.length | 0]);
                        destination_6.add_utx5q5_k$(tmp$ret$32);
                    } while (!(item_4 === last_1));
                var list_0 = destination_6;
                addAll(destination_5, list_0);
            }
            var boundaryEdges = toSet(destination_5);
            var tmp$ret$33;
            $l$block_2: {
                if (uses.isEmpty_y1axqb_k$()) {
                    tmp$ret$33 = false;
                    break $l$block_2;
                }
                var _iterator__ex2g4s_7 = uses.get_entries_p20ztl_k$().iterator_jk1svi_k$();
                while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                    var element_2 = _iterator__ex2g4s_7.next_20eer_k$();
                    var edge = element_2.get_key_18j28a_k$();
                    var count = element_2.get_value_j01efc_k$();
                    if (!(count === (boundaryEdges.contains_aljjnj_k$(edge) ? 1 : 2))) {
                        tmp$ret$33 = true;
                        break $l$block_2;
                    }
                }
                tmp$ret$33 = false;
            }
            if (tmp$ret$33)
                return null;
            var tmp_11;
            if (edgeMode.equals(MeshEdgeMode_TRIPLE_getInstance())) {
                var destination_7 = ArrayList_init_$Create$_0(collectionSizeOrDefault(rowIds, 10));
                var _iterator__ex2g4s_8 = rowIds.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                    var item_5 = _iterator__ex2g4s_8.next_20eer_k$();
                    var tmp$ret$40 = item_5.get_c1px32_k$(1);
                    destination_7.add_utx5q5_k$(tmp$ret$40);
                }
                tmp_11 = destination_7;
            }
            else {
                tmp_11 = emptyList();
            }
            var middleIds = tmp_11;
            return new BandedMesh(new LocalMesh(points, triangles), outerIds, middleIds, innerIds);
        }
        function fillDomain($this, loops, fill, suppressBoundaryDiagonals) {
            var tmp;
            if (fill instanceof Candidates) {
                tmp = triangulateDomain($this, loops, fill.points_1, fill.spacing_1, suppressBoundaryDiagonals, VOID, fill.unit_1);
            }
            else {
                if (fill instanceof Poisson) {
                    tmp = !validDomain(loops) ? null : triangulateDomain($this, loops, sampleGradedPoisson($this, loops, fill.parameters_1, fill.spacing_1, fill.unit_1), fill.spacing_1, suppressBoundaryDiagonals, VOID, fill.unit_1);
                }
                else {
                    if (fill instanceof Structured) {
                        tmp = structuredFill($this, loops, fill, suppressBoundaryDiagonals);
                    }
                    else {
                        noWhenBranchMatchedException();
                    }
                }
            }
            return tmp;
        }
        function structuredFill($this, loops, fill, suppressBoundaryDiagonals) {
            if (!validDomain(loops))
                return null;
            var layout = StructuredMeshFill_instance.layout_wrt6m0_k$(fill.kind_1, loops, fill.spacing_1, fill.options_1);
            var x = fill.options_1.edgeRatio_1;
            var tmp$ret$0 = Math.ceil(x);
            var b = numberToInt(tmp$ret$0) + 2 | 0;
            var maxFan = Math.max(4, b);
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var this_0 = get_indices(element);
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                var inductionVariable = this_0.first_1;
                var last = this_0.last_1;
                if (inductionVariable <= last)
                    do {
                        var item = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = item;
                        var tmp$ret$7 = distance(element.get_c1px32_k$(it), element.get_c1px32_k$((it + 1 | 0) % element.get_size_woubt6_k$() | 0));
                        destination_0.add_utx5q5_k$(tmp$ret$7);
                    } while (!(item === last));
                var list = destination_0;
                addAll(destination, list);
            }
            var it_0 = sorted(destination);
            var contourSpacing = it_0.get_c1px32_k$(it_0.get_size_woubt6_k$() / 2 | 0);
            if (layout == null)
                return structuredFill$fallback(loops, layout, fill, suppressBoundaryDiagonals);
            var sum = 0;
            var _iterator__ex2g4s_0 = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp = sum;
                sum = tmp + element_0.get_size_woubt6_k$() | 0;
            }
            var boundaryCount = sum;
            var points = toMutableList(layout.points_1);
            var triangles = toMutableList(layout.triangles_1);
            var _iterator__ex2g4s_1 = layout.regions_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var region = _iterator__ex2g4s_1.next_20eer_k$();
                var this_1 = region.loops_1;
                var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
                var _iterator__ex2g4s_2 = this_1.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_2.next_20eer_k$();
                    var destination_2 = ArrayList_init_$Create$_0(item_0.length);
                    var inductionVariable_0 = 0;
                    var last_0 = item_0.length;
                    while (inductionVariable_0 < last_0) {
                        var item_1 = item_0[inductionVariable_0];
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var tmp$ret$17 = points.get_c1px32_k$(item_1);
                        destination_2.add_utx5q5_k$(tmp$ret$17);
                    }
                    destination_1.add_utx5q5_k$(destination_2);
                }
                var regionLoops = destination_1;
                var tmp0 = region.loops_1;
                var destination_3 = ArrayList_init_$Create$();
                var _iterator__ex2g4s_3 = tmp0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                    var element_1 = _iterator__ex2g4s_3.next_20eer_k$();
                    var list_0 = toList(element_1);
                    addAll(destination_3, list_0);
                }
                var regionIds = destination_3;
                var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(regionIds, 10));
                var _iterator__ex2g4s_4 = regionIds.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                    var item_2 = _iterator__ex2g4s_4.next_20eer_k$();
                    var tmp$ret$23 = suppressBoundaryDiagonals && item_2 < boundaryCount;
                    destination_4.add_utx5q5_k$(tmp$ret$23);
                }
                var chordFree = toBooleanArray(destination_4);
                var candidates = region.candidates_1;
                var tmp_0 = candidates;
                var tmp$ret$24;
                $l$block: {
                    var inductionVariable_1 = 0;
                    var last_1 = chordFree.length;
                    while (inductionVariable_1 < last_1) {
                        var element_2 = chordFree[inductionVariable_1];
                        inductionVariable_1 = inductionVariable_1 + 1 | 0;
                        if (element_2) {
                            tmp$ret$24 = true;
                            break $l$block;
                        }
                    }
                    tmp$ret$24 = false;
                }
                var tmp0_elvis_lhs = triangulateDomain($this, regionLoops, tmp_0, region.spacing_1, tmp$ret$24, chordFree, fill.unit_1);
                var tmp_1;
                if (tmp0_elvis_lhs == null) {
                    return structuredFill$fallback(loops, layout, fill, suppressBoundaryDiagonals);
                }
                else {
                    tmp_1 = tmp0_elvis_lhs;
                }
                var local = tmp_1;
                var inductionVariable_2 = 0;
                if (inductionVariable_2 < 3)
                    $l$loop_0: do {
                        var pass = inductionVariable_2;
                        inductionVariable_2 = inductionVariable_2 + 1 | 0;
                        var tmp_2 = local;
                        var tmp_3 = region.spacing_1 * 0.8660254037844386;
                        var seeds = fanSeeds($this, tmp_2, maxFan, tmp_3, contourSpacing, AdaptiveMeshGenerator$structuredFill$lambda(regionIds, boundaryCount));
                        if (seeds.isEmpty_y1axqb_k$())
                            break $l$loop_0;
                        candidates = plus(candidates, seeds);
                        var tmp_4 = candidates;
                        var tmp$ret$26;
                        $l$block_0: {
                            var inductionVariable_3 = 0;
                            var last_2 = chordFree.length;
                            while (inductionVariable_3 < last_2) {
                                var element_3 = chordFree[inductionVariable_3];
                                inductionVariable_3 = inductionVariable_3 + 1 | 0;
                                if (element_3) {
                                    tmp$ret$26 = true;
                                    break $l$block_0;
                                }
                            }
                            tmp$ret$26 = false;
                        }
                        var tmp1_elvis_lhs = triangulateDomain($this, regionLoops, tmp_4, region.spacing_1, tmp$ret$26, chordFree, fill.unit_1);
                        var tmp_5;
                        if (tmp1_elvis_lhs == null) {
                            break $l$loop_0;
                        }
                        else {
                            tmp_5 = tmp1_elvis_lhs;
                        }
                        local = tmp_5;
                    } while (inductionVariable_2 < 3);
                var map = new Int32Array(local.points_1.get_size_woubt6_k$());
                var k = 0;
                var _iterator__ex2g4s_5 = region.loops_1.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                    var ids = _iterator__ex2g4s_5.next_20eer_k$();
                    var inductionVariable_4 = 0;
                    var last_3 = ids.length;
                    while (inductionVariable_4 < last_3) {
                        var id = ids[inductionVariable_4];
                        inductionVariable_4 = inductionVariable_4 + 1 | 0;
                        var _unary__edvuaz = k;
                        k = _unary__edvuaz + 1 | 0;
                        map[_unary__edvuaz] = id;
                    }
                }
                var inductionVariable_5 = k;
                var last_4 = local.points_1.get_size_woubt6_k$();
                if (inductionVariable_5 < last_4)
                    do {
                        var i = inductionVariable_5;
                        inductionVariable_5 = inductionVariable_5 + 1 | 0;
                        var element_4 = local.points_1.get_c1px32_k$(i);
                        points.add_utx5q5_k$(element_4);
                        map[i] = get_lastIndex(points);
                    } while (inductionVariable_5 < last_4);
                var this_2 = local.triangles_1;
                var destination_5 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
                var _iterator__ex2g4s_6 = this_2.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                    var item_3 = _iterator__ex2g4s_6.next_20eer_k$();
                    var tmp$ret$31 = new Triangle(map[item_3.a_1], map[item_3.b_1], map[item_3.c_1]);
                    destination_5.add_utx5q5_k$(tmp$ret$31);
                }
                addAll(triangles, destination_5);
            }
            var tmp$ret$33;
            $l$block_2: {
                var tmp_6;
                if (isInterface(triangles, Collection)) {
                    tmp_6 = triangles.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_6 = false;
                }
                if (tmp_6) {
                    tmp$ret$33 = false;
                    break $l$block_2;
                }
                var _iterator__ex2g4s_7 = triangles.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                    var element_5 = _iterator__ex2g4s_7.next_20eer_k$();
                    var x_0 = cross(points.get_c1px32_k$(element_5.a_1), points.get_c1px32_k$(element_5.b_1), points.get_c1px32_k$(element_5.c_1));
                    if (Math.abs(x_0) <= 1.0E-8) {
                        tmp$ret$33 = true;
                        break $l$block_2;
                    }
                }
                tmp$ret$33 = false;
            }
            if (tmp$ret$33)
                return structuredFill$fallback(loops, layout, fill, suppressBoundaryDiagonals);
            var cursor = 0;
            var protectedEdges = HashSet_init_$Create$();
            var _iterator__ex2g4s_8 = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                var loop = _iterator__ex2g4s_8.next_20eer_k$();
                var inductionVariable_6 = 0;
                var last_5 = loop.get_size_woubt6_k$() - 1 | 0;
                if (inductionVariable_6 <= last_5)
                    do {
                        var i_0 = inductionVariable_6;
                        inductionVariable_6 = inductionVariable_6 + 1 | 0;
                        var element_6 = edgeOf(cursor + i_0 | 0, cursor + ((i_0 + 1 | 0) % loop.get_size_woubt6_k$() | 0) | 0);
                        protectedEdges.add_utx5q5_k$(element_6);
                    } while (inductionVariable_6 <= last_5);
                cursor = cursor + loop.get_size_woubt6_k$() | 0;
            }
            var destination_6 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_9 = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_9.hasNext_bitz1p_k$()) {
                var element_7 = _iterator__ex2g4s_9.next_20eer_k$();
                var list_1 = triangleEdges(element_7);
                addAll(destination_6, list_1);
            }
            var tmp$ret$40 = new AdaptiveMeshGenerator$structuredFill$$inlined$groupingBy$1(destination_6);
            var uses = eachCount(tmp$ret$40);
            var tmp_7;
            var tmp$ret$41;
            $l$block_4: {
                if (uses.isEmpty_y1axqb_k$()) {
                    tmp$ret$41 = false;
                    break $l$block_4;
                }
                var _iterator__ex2g4s_10 = uses.get_entries_p20ztl_k$().iterator_jk1svi_k$();
                while (_iterator__ex2g4s_10.hasNext_bitz1p_k$()) {
                    var element_8 = _iterator__ex2g4s_10.next_20eer_k$();
                    var edge = element_8.get_key_18j28a_k$();
                    var count = element_8.get_value_j01efc_k$();
                    if (!(count === (protectedEdges.contains_aljjnj_k$(edge) ? 1 : 2))) {
                        tmp$ret$41 = true;
                        break $l$block_4;
                    }
                }
                tmp$ret$41 = false;
            }
            if (tmp$ret$41) {
                tmp_7 = true;
            }
            else {
                var tmp$ret$46;
                $l$block_6: {
                    var tmp_8;
                    if (isInterface(protectedEdges, Collection)) {
                        tmp_8 = protectedEdges.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_8 = false;
                    }
                    if (tmp_8) {
                        tmp$ret$46 = false;
                        break $l$block_6;
                    }
                    var _iterator__ex2g4s_11 = protectedEdges.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_11.hasNext_bitz1p_k$()) {
                        var element_9 = _iterator__ex2g4s_11.next_20eer_k$();
                        if (!(isInterface(uses, KtMap) ? uses : THROW_CCE()).containsKey_aw81wo_k$(element_9)) {
                            tmp$ret$46 = true;
                            break $l$block_6;
                        }
                    }
                    tmp$ret$46 = false;
                }
                tmp_7 = tmp$ret$46;
            }
            if (tmp_7)
                return structuredFill$fallback(loops, layout, fill, suppressBoundaryDiagonals);
            if (!(((points.get_size_woubt6_k$() - uses.get_size_woubt6_k$() | 0) + triangles.get_size_woubt6_k$() | 0) === (2 - loops.get_size_woubt6_k$() | 0)))
                return structuredFill$fallback(loops, layout, fill, suppressBoundaryDiagonals);
            return new LocalMesh(points, triangles);
        }
        function fanSeeds($this, mesh, maxFan, rowDepth, minDepth, isContour) {
            var neighbors = HashMap_init_$Create$();
            var _iterator__ex2g4s = mesh.triangles_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var t = _iterator__ex2g4s.next_20eer_k$();
                var indexedObject = new Int32Array([t.a_1, t.b_1, t.c_1]);
                var inductionVariable = 0;
                var last = indexedObject.length;
                while (inductionVariable < last) {
                    var v = indexedObject[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    var value = neighbors.get_wei43m_k$(v);
                    var tmp;
                    if (value == null) {
                        var answer = LinkedHashSet_init_$Create$();
                        neighbors.put_4fpzoq_k$(v, answer);
                        tmp = answer;
                    }
                    else {
                        tmp = value;
                    }
                    var tmp0 = tmp;
                    var elements = listOf_0([t.a_1, t.b_1, t.c_1]);
                    addAll(tmp0, elements);
                }
            }
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = neighbors.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$10;
                $l$block_1: {
                    var v_0 = element.get_key_18j28a_k$();
                    var around = element.get_value_j01efc_k$();
                    if (isContour(v_0)) {
                        tmp$ret$10 = null;
                        break $l$block_1;
                    }
                    var destination_0 = ArrayList_init_$Create$();
                    var _iterator__ex2g4s_1 = around.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                        var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                        if (isContour(element_0)) {
                            destination_0.add_utx5q5_k$(element_0);
                        }
                    }
                    var contour = destination_0;
                    if (contour.get_size_woubt6_k$() <= maxFan) {
                        tmp$ret$10 = null;
                        break $l$block_1;
                    }
                    var sum = 0;
                    var _iterator__ex2g4s_2 = contour.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                        var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
                        var tmp_0 = sum;
                        sum = tmp_0 + mesh.points_1.get_c1px32_k$(element_1).x_1;
                    }
                    var tmp_1 = sum / contour.get_size_woubt6_k$();
                    var sum_0 = 0;
                    var _iterator__ex2g4s_3 = contour.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                        var element_2 = _iterator__ex2g4s_3.next_20eer_k$();
                        var tmp_2 = sum_0;
                        sum_0 = tmp_2 + mesh.points_1.get_c1px32_k$(element_2).y_1;
                    }
                    var tmp$ret$17 = sum_0;
                    var center = new Point(tmp_1, tmp$ret$17 / contour.get_size_woubt6_k$());
                    var reach = distance(center, mesh.points_1.get_c1px32_k$(v_0));
                    var b = reach * 0.5;
                    var depth = Math.min(rowDepth, b);
                    if (depth < minDepth) {
                        tmp$ret$10 = null;
                        break $l$block_1;
                    }
                    tmp$ret$10 = lerp(center, mesh.points_1.get_c1px32_k$(v_0), depth / reach);
                }
                var tmp0_safe_receiver = tmp$ret$10;
                if (tmp0_safe_receiver == null)
                    null;
                else {
                    destination.add_utx5q5_k$(tmp0_safe_receiver);
                }
            }
            return destination;
        }
        function bridgeHoles($this, loops) {
            var points = flatten(loops);
            var offset = 0;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(loops, 10));
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var size = item.get_size_woubt6_k$();
                var list = ArrayList_init_$Create$_0(size);
                var inductionVariable = 0;
                if (inductionVariable < size)
                    do {
                        var index = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var tmp$ret$7 = offset + index | 0;
                        list.add_utx5q5_k$(tmp$ret$7);
                    } while (inductionVariable < size);
                offset = offset + item.get_size_woubt6_k$() | 0;
                destination.add_utx5q5_k$(list);
            }
            var ids = destination;
            var path = toMutableList(first(ids));
            var this_0 = drop(ids, 1);
            var tmp = AdaptiveMeshGenerator$bridgeHoles$lambda(points);
            var tmp$ret$11 = new sam$kotlin_Comparator$0(tmp);
            var _iterator__ex2g4s_0 = sortedWith(this_0, tmp$ret$11).iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var hole = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$12;
                $l$block: {
                    var iterator = hole.iterator_jk1svi_k$();
                    if (!iterator.hasNext_bitz1p_k$())
                        throw NoSuchElementException_init_$Create$();
                    var maxElem = iterator.next_20eer_k$();
                    if (!iterator.hasNext_bitz1p_k$()) {
                        tmp$ret$12 = maxElem;
                        break $l$block;
                    }
                    var it = maxElem;
                    var maxValue = points.get_c1px32_k$(it).x_1;
                    do {
                        var e = iterator.next_20eer_k$();
                        var v = points.get_c1px32_k$(e).x_1;
                        if (compareTo(maxValue, v) < 0) {
                            maxElem = e;
                            maxValue = v;
                        }
                    } while (iterator.hasNext_bitz1p_k$());
                    tmp$ret$12 = maxElem;
                }
                var h = tmp$ret$12;
                var a = points.get_c1px32_k$(h);
                var this_1 = distinct(path);
                var tmp_0 = AdaptiveMeshGenerator$bridgeHoles$lambda_0(a, points);
                var tmp$ret$16 = new sam$kotlin_Comparator$0(tmp_0);
                var tmp0 = sortedWith(this_1, tmp$ret$16);
                var tmp$ret$17;
                $l$block_4: {
                    var _iterator__ex2g4s_1 = tmp0.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s_1.next_20eer_k$();
                        var b = points.get_c1px32_k$(element);
                        var tmp_1;
                        if (inDomain(lerp(a, b, 0.5), loops)) {
                            var tmp0_0 = plus(ids, listOf(path));
                            var tmp$ret$19;
                            $l$block_3: {
                                var tmp_2;
                                if (isInterface(tmp0_0, Collection)) {
                                    tmp_2 = tmp0_0.isEmpty_y1axqb_k$();
                                }
                                else {
                                    tmp_2 = false;
                                }
                                if (tmp_2) {
                                    tmp$ret$19 = true;
                                    break $l$block_3;
                                }
                                var _iterator__ex2g4s_2 = tmp0_0.iterator_jk1svi_k$();
                                while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                                    var element_0 = _iterator__ex2g4s_2.next_20eer_k$();
                                    var tmp0_1 = get_indices(element_0);
                                    var tmp$ret$21;
                                    $l$block_2: {
                                        var tmp_3;
                                        if (isInterface(tmp0_1, Collection)) {
                                            tmp_3 = tmp0_1.isEmpty_y1axqb_k$();
                                        }
                                        else {
                                            tmp_3 = false;
                                        }
                                        if (tmp_3) {
                                            tmp$ret$21 = true;
                                            break $l$block_2;
                                        }
                                        var inductionVariable_0 = tmp0_1.first_1;
                                        var last = tmp0_1.last_1;
                                        if (inductionVariable_0 <= last)
                                            do {
                                                var element_1 = inductionVariable_0;
                                                inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                                var i = element_1;
                                                var p = element_0.get_c1px32_k$(i);
                                                var q = element_0.get_c1px32_k$((i + 1 | 0) % element_0.get_size_woubt6_k$() | 0);
                                                if (!(!segmentsProperlyIntersect(a, b, points.get_c1px32_k$(p), points.get_c1px32_k$(q)) && (p === h || p === element || !pointOnSegment(points.get_c1px32_k$(p), a, b)) && (q === h || q === element || !pointOnSegment(points.get_c1px32_k$(q), a, b)))) {
                                                    tmp$ret$21 = false;
                                                    break $l$block_2;
                                                }
                                            } while (!(element_1 === last));
                                        tmp$ret$21 = true;
                                    }
                                    if (!tmp$ret$21) {
                                        tmp$ret$19 = false;
                                        break $l$block_3;
                                    }
                                }
                                tmp$ret$19 = true;
                            }
                            tmp_1 = tmp$ret$19;
                        }
                        else {
                            tmp_1 = false;
                        }
                        if (tmp_1) {
                            tmp$ret$17 = element;
                            break $l$block_4;
                        }
                    }
                    tmp$ret$17 = null;
                }
                var tmp0_elvis_lhs = tmp$ret$17;
                var tmp_4;
                if (tmp0_elvis_lhs == null) {
                    return null;
                }
                else {
                    tmp_4 = tmp0_elvis_lhs;
                }
                var visible = tmp_4;
                var at = path.indexOf_si1fv9_k$(visible);
                var start = hole.indexOf_si1fv9_k$(h);
                var size_0 = hole.get_size_woubt6_k$();
                var list_0 = ArrayList_init_$Create$_0(size_0);
                var inductionVariable_1 = 0;
                if (inductionVariable_1 < size_0)
                    do {
                        var index_0 = inductionVariable_1;
                        inductionVariable_1 = inductionVariable_1 + 1 | 0;
                        var tmp$ret$27 = hole.get_c1px32_k$((start + index_0 | 0) % hole.get_size_woubt6_k$() | 0);
                        list_0.add_utx5q5_k$(tmp$ret$27);
                    } while (inductionVariable_1 < size_0);
                var walk = plus(list_0, listOf_0([h, visible]));
                path.addAll_h0epyi_k$(at + 1 | 0, walk);
            }
            return path;
        }
        function buildBezierBoundary($this, source, spacing, unit) {
            var size = source.length / 2 | 0;
            var list = ArrayList_init_$Create$_0(size);
            var inductionVariable = 0;
            if (inductionVariable < size)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp$ret$4 = new Point(source[imul(index, 2)], source[imul(index, 2) + 1 | 0]);
                    list.add_utx5q5_k$(tmp$ret$4);
                } while (inductionVariable < size);
            var controls = list;
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < 2)
                do {
                    var index_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    controls = filterControls(AdaptiveMeshGenerator_instance, controls);
                } while (inductionVariable_0 < 2);
            var indexedObject = new Float64Array([1.0, 0.55, 0.25, 0.0]);
            var inductionVariable_1 = 0;
            var last = indexedObject.length;
            while (inductionVariable_1 < last) {
                var handleStrength = indexedObject[inductionVariable_1];
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var sampled = samplePeriodicBezier($this, controls, spacing, handleStrength, unit);
                var tmp0 = get_indices(sampled);
                var tmp$ret$8;
                $l$block_0: {
                    var tmp;
                    if (isInterface(tmp0, Collection)) {
                        tmp = tmp0.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp = false;
                    }
                    if (tmp) {
                        tmp$ret$8 = false;
                        break $l$block_0;
                    }
                    var inductionVariable_2 = tmp0.first_1;
                    var last_0 = tmp0.last_1;
                    if (inductionVariable_2 <= last_0)
                        do {
                            var element = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var index_1 = element;
                            if (distance(sampled.get_c1px32_k$(index_1), sampled.get_c1px32_k$((index_1 + 1 | 0) % sampled.get_size_woubt6_k$() | 0)) < 0.075) {
                                tmp$ret$8 = true;
                                break $l$block_0;
                            }
                        } while (!(element === last_0));
                    tmp$ret$8 = false;
                }
                var hasCollapsedEdge = tmp$ret$8;
                if (sampled.get_size_woubt6_k$() >= 6 && !hasCollapsedEdge && !hasSelfIntersection(sampled))
                    return sampled;
            }
            return EdgeBandBuilder_instance.interleave_sjs30i_k$(sourcePoints($this, source));
        }
        function filterControls($this, source) {
            if (source.get_size_woubt6_k$() < 3)
                return source;
            var size = source.get_size_woubt6_k$();
            var list = ArrayList_init_$Create$_0(size);
            var inductionVariable = 0;
            if (inductionVariable < size)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var previous = source.get_c1px32_k$(((index - 1 | 0) + source.get_size_woubt6_k$() | 0) % source.get_size_woubt6_k$() | 0);
                    var current = source.get_c1px32_k$(index);
                    var next = source.get_c1px32_k$((index + 1 | 0) % source.get_size_woubt6_k$() | 0);
                    var incomingX = current.x_1 - previous.x_1;
                    var incomingY = current.y_1 - previous.y_1;
                    var outgoingX = next.x_1 - current.x_1;
                    var outgoingY = next.y_1 - current.y_1;
                    var tmp$ret$5 = hypot(incomingX, incomingY);
                    var incomingLength = coerceAtLeast_0(tmp$ret$5, 1.0E-8);
                    var tmp$ret$6 = hypot(outgoingX, outgoingY);
                    var outgoingLength = coerceAtLeast_0(tmp$ret$6, 1.0E-8);
                    var cosine = coerceIn_1((incomingX * outgoingX + incomingY * outgoingY) / (incomingLength * outgoingLength), -1.0, 1.0);
                    var turnFraction = Math.acos(cosine) / 3.141592653589793;
                    var targetX = (previous.x_1 + current.x_1 * 2.0 + next.x_1) * 0.25;
                    var targetY = (previous.y_1 + current.y_1 * 2.0 + next.y_1) * 0.25;
                    var deltaX = targetX - current.x_1;
                    var deltaY = targetY - current.y_1;
                    var deltaLength = hypot(deltaX, deltaY);
                    var maximumMove = 0.55 * (1.0 - turnFraction * 0.62);
                    var tmp;
                    if (deltaLength > maximumMove && deltaLength > 1.0E-8) {
                        tmp = maximumMove / deltaLength;
                    }
                    else {
                        tmp = 1.0;
                    }
                    var scale = tmp;
                    var tmp$ret$4 = new Point(current.x_1 + deltaX * scale, current.y_1 + deltaY * scale);
                    list.add_utx5q5_k$(tmp$ret$4);
                } while (inductionVariable < size);
            return list;
        }
        function samplePeriodicBezier($this, controls, spacing, handleStrength, unit) {
            if (controls.get_size_woubt6_k$() < 3)
                return emptyList();
            var size = controls.get_size_woubt6_k$();
            var list = ArrayList_init_$Create$_0(size);
            var inductionVariable = 0;
            if (inductionVariable < size)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var previous = controls.get_c1px32_k$(((index - 1 | 0) + controls.get_size_woubt6_k$() | 0) % controls.get_size_woubt6_k$() | 0);
                    var next = controls.get_c1px32_k$((index + 1 | 0) % controls.get_size_woubt6_k$() | 0);
                    var tmp0 = next.x_1 - previous.x_1;
                    var y = next.y_1 - previous.y_1;
                    var tmp$ret$5 = hypot(tmp0, y);
                    var length = coerceAtLeast_0(tmp$ret$5, 1.0E-8);
                    var tmp$ret$4 = new Point((next.x_1 - previous.x_1) / length, (next.y_1 - previous.y_1) / length);
                    list.add_utx5q5_k$(tmp$ret$4);
                } while (inductionVariable < size);
            var tangents = list;
            var tmp = 0;
            var tmp_0 = controls.get_size_woubt6_k$();
            var tmp_1 = new Float64Array(tmp_0);
            while (tmp < tmp_0) {
                var tmp_2 = tmp;
                var previous_0 = controls.get_c1px32_k$(((tmp_2 - 1 | 0) + controls.get_size_woubt6_k$() | 0) % controls.get_size_woubt6_k$() | 0);
                var current = controls.get_c1px32_k$(tmp_2);
                var next_0 = controls.get_c1px32_k$((tmp_2 + 1 | 0) % controls.get_size_woubt6_k$() | 0);
                var incomingX = current.x_1 - previous_0.x_1;
                var incomingY = current.y_1 - previous_0.y_1;
                var outgoingX = next_0.x_1 - current.x_1;
                var outgoingY = next_0.y_1 - current.y_1;
                var tmp$ret$7 = hypot(incomingX, incomingY);
                var incomingLength = coerceAtLeast_0(tmp$ret$7, 1.0E-8);
                var tmp$ret$8 = hypot(outgoingX, outgoingY);
                var outgoingLength = coerceAtLeast_0(tmp$ret$8, 1.0E-8);
                var cosine = coerceIn_1((incomingX * outgoingX + incomingY * outgoingY) / (incomingLength * outgoingLength), -1.0, 1.0);
                var turn = Math.acos(cosine);
                var turnFraction = turn / 3.141592653589793;
                tmp_1[tmp_2] = Math.min(incomingLength, outgoingLength) * 0.24 * (1.0 - turnFraction * 0.8) * handleStrength;
                tmp = tmp + 1 | 0;
            }
            var handles = tmp_1;
            var tmp0_0 = 10.0 * unit;
            var tmp0_1 = 3.5 * unit;
            var b = spacing * 0.14;
            var b_0 = Math.max(tmp0_1, b);
            var structuralSupport = Math.min(tmp0_0, b_0);
            var tmp_3 = 0;
            var tmp_4 = controls.get_size_woubt6_k$();
            var tmp_5 = new Float64Array(tmp_4);
            while (tmp_3 < tmp_4) {
                var tmp_6 = tmp_3;
                tmp_5[tmp_6] = supportedTurn(AdaptiveMeshGenerator_instance, controls, tmp_6, structuralSupport);
                tmp_3 = tmp_3 + 1 | 0;
            }
            var structuralTurns = tmp_5;
            var tmp_7 = 0;
            var tmp_8 = controls.get_size_woubt6_k$();
            var tmp_9 = booleanArray(tmp_8);
            while (tmp_7 < tmp_8) {
                var tmp_10 = tmp_7;
                tmp_9[tmp_10] = structuralTurns[tmp_10] >= 1.2;
                tmp_7 = tmp_7 + 1 | 0;
            }
            var corner = tmp_9;
            var size_0 = controls.get_size_woubt6_k$();
            var list_0 = ArrayList_init_$Create$_0(size_0);
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < size_0)
                do {
                    var index_0 = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var next_1 = (index_0 + 1 | 0) % controls.get_size_woubt6_k$() | 0;
                    var tmp0_2 = controls.get_c1px32_k$(next_1).x_1 - controls.get_c1px32_k$(index_0).x_1;
                    var y_0 = controls.get_c1px32_k$(next_1).y_1 - controls.get_c1px32_k$(index_0).y_1;
                    var chord = hypot(tmp0_2, y_0);
                    var tmp0_3 = handles[index_0];
                    var b_1 = chord / 3.0;
                    var firstHandle = Math.min(tmp0_3, b_1);
                    var tmp0_4 = handles[next_1];
                    var b_2 = chord / 3.0;
                    var secondHandle = Math.min(tmp0_4, b_2);
                    var outgoing = corner[index_0] ? samplePeriodicBezier$direction(controls.get_c1px32_k$(index_0), controls.get_c1px32_k$(next_1)) : tangents.get_c1px32_k$(index_0);
                    var incoming = corner[next_1] ? samplePeriodicBezier$direction(controls.get_c1px32_k$(index_0), controls.get_c1px32_k$(next_1)) : tangents.get_c1px32_k$(next_1);
                    var tmp$ret$19 = new Cubic(controls.get_c1px32_k$(index_0), new Point(controls.get_c1px32_k$(index_0).x_1 + outgoing.x_1 * firstHandle, controls.get_c1px32_k$(index_0).y_1 + outgoing.y_1 * firstHandle), new Point(controls.get_c1px32_k$(next_1).x_1 - incoming.x_1 * secondHandle, controls.get_c1px32_k$(next_1).y_1 - incoming.y_1 * secondHandle), controls.get_c1px32_k$(next_1));
                    list_0.add_utx5q5_k$(tmp$ret$19);
                } while (inductionVariable_0 < size_0);
            var cubics = list_0;
            var dense = ArrayList_init_$Create$();
            var denseControlIndices = new Int32Array(cubics.get_size_woubt6_k$());
            var iterator = cubics.iterator_jk1svi_k$();
            var index_1 = 0;
            while (iterator.hasNext_bitz1p_k$()) {
                var cubicIndex = index_1;
                index_1 = index_1 + 1 | 0;
                var cubic = iterator.next_20eer_k$();
                denseControlIndices[cubicIndex] = dense.get_size_woubt6_k$();
                var controlLength = distance(cubic.p0__1, cubic.c1__1) + distance(cubic.c1__1, cubic.c2__1) + distance(cubic.c2__1, cubic.p1__1);
                var tmp0_5 = 1.25 * unit;
                var tmp0_6 = 3.0 * unit;
                var b_3 = spacing * 0.08;
                var b_4 = Math.min(tmp0_6, b_3);
                var measurementStep = Math.max(tmp0_5, b_4);
                var x = controlLength / measurementStep;
                var tmp$ret$26 = Math.ceil(x);
                var subdivisions = coerceIn(numberToInt(tmp$ret$26), 6, 128);
                var inductionVariable_1 = 0;
                if (inductionVariable_1 < subdivisions)
                    do {
                        var step = inductionVariable_1;
                        inductionVariable_1 = inductionVariable_1 + 1 | 0;
                        var element = evaluate($this, cubic, step / subdivisions);
                        dense.add_utx5q5_k$(element);
                    } while (inductionVariable_1 < subdivisions);
            }
            if (dense.get_size_woubt6_k$() < 3)
                return emptyList();
            var tmp_11 = 0;
            var tmp_12 = dense.get_size_woubt6_k$();
            var tmp_13 = new Float64Array(tmp_12);
            while (tmp_11 < tmp_12) {
                var tmp_14 = tmp_11;
                var previous_1 = dense.get_c1px32_k$(((tmp_14 - 1 | 0) + dense.get_size_woubt6_k$() | 0) % dense.get_size_woubt6_k$() | 0);
                var current_0 = dense.get_c1px32_k$(tmp_14);
                var next_2 = dense.get_c1px32_k$((tmp_14 + 1 | 0) % dense.get_size_woubt6_k$() | 0);
                var incomingX_0 = current_0.x_1 - previous_1.x_1;
                var incomingY_0 = current_0.y_1 - previous_1.y_1;
                var outgoingX_0 = next_2.x_1 - current_0.x_1;
                var outgoingY_0 = next_2.y_1 - current_0.y_1;
                var tmp$ret$29 = hypot(incomingX_0, incomingY_0);
                var incomingLength_0 = coerceAtLeast_0(tmp$ret$29, 1.0E-8);
                var tmp$ret$30 = hypot(outgoingX_0, outgoingY_0);
                var outgoingLength_0 = coerceAtLeast_0(tmp$ret$30, 1.0E-8);
                var cosine_0 = coerceIn_1((incomingX_0 * outgoingX_0 + incomingY_0 * outgoingY_0) / (incomingLength_0 * outgoingLength_0), -1.0, 1.0);
                var turn_0 = Math.acos(cosine_0);
                var localLength = (incomingLength_0 + outgoingLength_0) * 0.5;
                var curvaturePerPixel = turn_0 / localLength;
                var tmp_15;
                if (curvaturePerPixel <= 1.0E-7) {
                    tmp_15 = spacing;
                }
                else {
                    var x_0 = 8.0 * 0.85 * unit / curvaturePerPixel;
                    tmp_15 = Math.sqrt(x_0);
                }
                var curvatureSpacing = tmp_15;
                var tmp0_7 = 3.5 * unit;
                var b_5 = spacing / 12.0;
                var minimumLocalSpacing = Math.max(tmp0_7, b_5);
                var targetSpacing = coerceIn_1(curvatureSpacing, minimumLocalSpacing, spacing);
                tmp_13[tmp_14] = coerceIn_1(spacing / targetSpacing, 1.0, 12.0);
                tmp_11 = tmp_11 + 1 | 0;
            }
            var localDensity = tmp_13;
            var cumulative = new Float64Array(dense.get_size_woubt6_k$() + 1 | 0);
            var inductionVariable_2 = 0;
            var last = dense.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_2 <= last)
                do {
                    var index_2 = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    var next_3 = (index_2 + 1 | 0) % dense.get_size_woubt6_k$() | 0;
                    var density = (localDensity[index_2] + localDensity[next_3]) * 0.5;
                    cumulative[index_2 + 1 | 0] = cumulative[index_2] + distance(dense.get_c1px32_k$(index_2), dense.get_c1px32_k$(next_3)) * density;
                } while (inductionVariable_2 <= last);
            var mandatory = sortedSetOf([0]);
            var inductionVariable_3 = 0;
            var last_0 = controls.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_3 <= last_0)
                do {
                    var index_3 = inductionVariable_3;
                    inductionVariable_3 = inductionVariable_3 + 1 | 0;
                    if (structuralTurns[index_3] >= 0.7) {
                        mandatory.plusAssign_b6hx6c_k$(denseControlIndices[index_3]);
                    }
                } while (inductionVariable_3 <= last_0);
            return resampleMetricArcs($this, dense, cumulative, mandatory.toList_edfyo7_k$(), spacing);
        }
        function supportedTurn($this, points, index, support) {
            var before = index;
            var beforeDistance = 0.0;
            var steps = 0;
            while (beforeDistance < support && steps < (points.get_size_woubt6_k$() - 1 | 0)) {
                var previous = ((before - 1 | 0) + points.get_size_woubt6_k$() | 0) % points.get_size_woubt6_k$() | 0;
                beforeDistance = beforeDistance + distance(points.get_c1px32_k$(before), points.get_c1px32_k$(previous));
                before = previous;
                steps = steps + 1 | 0;
            }
            var after = index;
            var afterDistance = 0.0;
            steps = 0;
            while (afterDistance < support && steps < (points.get_size_woubt6_k$() - 1 | 0)) {
                var next = (after + 1 | 0) % points.get_size_woubt6_k$() | 0;
                afterDistance = afterDistance + distance(points.get_c1px32_k$(after), points.get_c1px32_k$(next));
                after = next;
                steps = steps + 1 | 0;
            }
            var current = points.get_c1px32_k$(index);
            var incomingX = current.x_1 - points.get_c1px32_k$(before).x_1;
            var incomingY = current.y_1 - points.get_c1px32_k$(before).y_1;
            var outgoingX = points.get_c1px32_k$(after).x_1 - current.x_1;
            var outgoingY = points.get_c1px32_k$(after).y_1 - current.y_1;
            var tmp$ret$0 = hypot(incomingX, incomingY);
            var incomingLength = coerceAtLeast_0(tmp$ret$0, 1.0E-8);
            var tmp$ret$1 = hypot(outgoingX, outgoingY);
            var outgoingLength = coerceAtLeast_0(tmp$ret$1, 1.0E-8);
            var cosine = coerceIn_1((incomingX * outgoingX + incomingY * outgoingY) / (incomingLength * outgoingLength), -1.0, 1.0);
            return Math.acos(cosine);
        }
        function resampleMetricArcs($this, dense, cumulative, mandatoryIndices, spacing) {
            var totalMetric = last_0(cumulative);
            if (totalMetric <= 1.0E-8)
                return emptyList();
            var result = ArrayList_init_$Create$();
            var stations = 0;
            var inductionVariable = 0;
            var last = mandatoryIndices.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var anchorPosition = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var startIndex = mandatoryIndices.get_c1px32_k$(anchorPosition);
                    var endIndex = mandatoryIndices.get_c1px32_k$((anchorPosition + 1 | 0) % mandatoryIndices.get_size_woubt6_k$() | 0);
                    var startMetric = cumulative[startIndex];
                    var endMetric = endIndex > startIndex ? cumulative[endIndex] : totalMetric + cumulative[endIndex];
                    var arcMetric = coerceAtLeast_0(endMetric - startMetric, 1.0E-8);
                    var x = arcMetric / spacing;
                    var tmp$ret$1 = Math.ceil(x);
                    var intervals = coerceAtLeast(numberToInt(tmp$ret$1), mandatoryIndices.get_size_woubt6_k$() === 1 ? 3 : 1);
                    stations = stations + intervals | 0;
                    var inductionVariable_0 = 0;
                    var last_1 = imul(intervals, 2);
                    if (inductionVariable_0 < last_1)
                        do {
                            var half = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var target = startMetric + arcMetric * half / imul(intervals, 2);
                            var element = pointAtMetric($this, dense, cumulative, target);
                            result.add_utx5q5_k$(element);
                        } while (inductionVariable_0 < last_1);
                } while (inductionVariable <= last);
            if (stations > 480 && mandatoryIndices.get_size_woubt6_k$() < 480) {
                var b = stations / 480;
                var tmp$ret$3 = Math.max(1.1, b);
                return resampleMetricArcs($this, dense, cumulative, mandatoryIndices, spacing * tmp$ret$3);
            }
            return result;
        }
        function pointAtMetric($this, dense, cumulative, rawTarget) {
            var total = last_0(cumulative);
            var target = (rawTarget % total + total) % total;
            var low = 0;
            var high = dense.get_size_woubt6_k$() - 1 | 0;
            while (low < high) {
                var middle = ((low + high | 0) + 1 | 0) >>> 1 | 0;
                if (cumulative[middle] <= target)
                    low = middle;
                else
                    high = middle - 1 | 0;
            }
            var next = (low + 1 | 0) % dense.get_size_woubt6_k$() | 0;
            var metric = coerceAtLeast_0(cumulative[low + 1 | 0] - cumulative[low], 1.0E-8);
            return lerp(dense.get_c1px32_k$(low), dense.get_c1px32_k$(next), (target - cumulative[low]) / metric);
        }
        function triangulateDomain($this, loops, interiorCandidates, spacing, suppressBoundaryDiagonals, chordFreeVertices, unit) {
            chordFreeVertices = chordFreeVertices === VOID ? null : chordFreeVertices;
            unit = unit === VOID ? 1.0 : unit;
            if (!validDomain(loops))
                return null;
            var points = toMutableList(flatten(loops));
            var tmp0_elvis_lhs = bridgeHoles($this, loops);
            var tmp;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp = tmp0_elvis_lhs;
            }
            var path = tmp;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(path, 10));
            var _iterator__ex2g4s = path.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = points.get_c1px32_k$(item);
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var tmp1_safe_receiver = earClip($this, destination);
            var tmp_0;
            if (tmp1_safe_receiver == null) {
                tmp_0 = null;
            }
            else {
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(tmp1_safe_receiver, 10));
                var _iterator__ex2g4s_0 = tmp1_safe_receiver.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                    var tmp$ret$5 = new Triangle(path.get_c1px32_k$(item_0.a_1), path.get_c1px32_k$(item_0.b_1), path.get_c1px32_k$(item_0.c_1));
                    destination_0.add_utx5q5_k$(tmp$ret$5);
                }
                tmp_0 = destination_0;
            }
            var tmp2_safe_receiver = tmp_0;
            var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : toMutableList(tmp2_safe_receiver);
            var tmp_1;
            if (tmp3_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_1 = tmp3_elvis_lhs;
            }
            var triangles = tmp_1;
            var offset = 0;
            var protectedEdges = LinkedHashSet_init_$Create$();
            var _iterator__ex2g4s_1 = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var loop = _iterator__ex2g4s_1.next_20eer_k$();
                var inductionVariable = 0;
                var last = loop.get_size_woubt6_k$() - 1 | 0;
                if (inductionVariable <= last)
                    do {
                        var i = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var element = edgeOf(offset + i | 0, offset + ((i + 1 | 0) % loop.get_size_woubt6_k$() | 0) | 0);
                        protectedEdges.add_utx5q5_k$(element);
                    } while (inductionVariable <= last);
                offset = offset + loop.get_size_woubt6_k$() | 0;
            }
            var _iterator__ex2g4s_2 = interiorCandidates.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var candidate = _iterator__ex2g4s_2.next_20eer_k$();
                var tmp_2;
                if (inDomain(candidate, loops)) {
                    var tmp$ret$8;
                    $l$block_0: {
                        var tmp_3;
                        if (isInterface(loops, Collection)) {
                            tmp_3 = loops.isEmpty_y1axqb_k$();
                        }
                        else {
                            tmp_3 = false;
                        }
                        if (tmp_3) {
                            tmp$ret$8 = true;
                            break $l$block_0;
                        }
                        var _iterator__ex2g4s_3 = loops.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                            var element_0 = _iterator__ex2g4s_3.next_20eer_k$();
                            if (!(distanceSquaredToLoop(candidate, element_0) > unit * unit)) {
                                tmp$ret$8 = false;
                                break $l$block_0;
                            }
                        }
                        tmp$ret$8 = true;
                    }
                    tmp_2 = tmp$ret$8;
                }
                else {
                    tmp_2 = false;
                }
                if (tmp_2) {
                    insertInteriorPoint($this, candidate, points, triangles);
                }
            }
            var sum = 0;
            var _iterator__ex2g4s_4 = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_4.next_20eer_k$();
                var tmp_4 = sum;
                sum = tmp_4 + element_1.get_size_woubt6_k$() | 0;
            }
            var boundaryVertexCount = sum;
            var chordFree = AdaptiveMeshGenerator$triangulateDomain$lambda(boundaryVertexCount, chordFreeVertices);
            relaxToConstrainedDelaunay($this, points, triangles, protectedEdges, chordFree, suppressBoundaryDiagonals);
            var refinementBudget = 512;
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < 4)
                $l$loop_0: do {
                    var pass = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    if (refinementBudget <= 0)
                        break $l$loop_0;
                    var inserted = splitOverlongInternalEdges($this, points, triangles, protectedEdges, spacing, refinementBudget);
                    if (inserted === 0)
                        break $l$loop_0;
                    refinementBudget = refinementBudget - inserted | 0;
                    relaxToConstrainedDelaunay($this, points, triangles, protectedEdges, chordFree, suppressBoundaryDiagonals);
                } while (inductionVariable_0 < 4);
            if (suppressBoundaryDiagonals && !splitBoundaryDiagonals($this, points, triangles, protectedEdges, chordFree))
                return null;
            var tmp$ret$12;
            $l$block_2: {
                var tmp_5;
                if (isInterface(triangles, Collection)) {
                    tmp_5 = triangles.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_5 = false;
                }
                if (tmp_5) {
                    tmp$ret$12 = false;
                    break $l$block_2;
                }
                var _iterator__ex2g4s_5 = triangles.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                    var element_2 = _iterator__ex2g4s_5.next_20eer_k$();
                    var x = cross(points.get_c1px32_k$(element_2.a_1), points.get_c1px32_k$(element_2.b_1), points.get_c1px32_k$(element_2.c_1));
                    if (Math.abs(x) <= 1.0E-8) {
                        tmp$ret$12 = true;
                        break $l$block_2;
                    }
                }
                tmp$ret$12 = false;
            }
            if (tmp$ret$12)
                return null;
            var destination_1 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_6 = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                var element_3 = _iterator__ex2g4s_6.next_20eer_k$();
                var list = triangleEdges(element_3);
                addAll(destination_1, list);
            }
            var tmp$ret$18 = new AdaptiveMeshGenerator$triangulateDomain$$inlined$groupingBy$1(destination_1);
            var uses = eachCount(tmp$ret$18);
            var tmp_6;
            var result = LinkedHashMap_init_$Create$_0();
            var _iterator__ex2g4s_7 = uses.get_entries_p20ztl_k$().iterator_jk1svi_k$();
            while (_iterator__ex2g4s_7.hasNext_bitz1p_k$()) {
                var entry = _iterator__ex2g4s_7.next_20eer_k$();
                if (entry.get_value_j01efc_k$() === 1) {
                    result.put_4fpzoq_k$(entry.get_key_18j28a_k$(), entry.get_value_j01efc_k$());
                }
            }
            if (!equals(result.get_keys_wop4xp_k$(), protectedEdges)) {
                tmp_6 = true;
            }
            else {
                var tmp0 = uses.get_values_ksazhn_k$();
                var tmp$ret$22;
                $l$block_4: {
                    var tmp_7;
                    if (isInterface(tmp0, Collection)) {
                        tmp_7 = tmp0.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_7 = false;
                    }
                    if (tmp_7) {
                        tmp$ret$22 = false;
                        break $l$block_4;
                    }
                    var _iterator__ex2g4s_8 = tmp0.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_8.hasNext_bitz1p_k$()) {
                        var element_4 = _iterator__ex2g4s_8.next_20eer_k$();
                        if (!(1 <= element_4 ? element_4 <= 2 : false)) {
                            tmp$ret$22 = true;
                            break $l$block_4;
                        }
                    }
                    tmp$ret$22 = false;
                }
                tmp_6 = tmp$ret$22;
            }
            if (tmp_6)
                return null;
            if (!(((points.get_size_woubt6_k$() - uses.get_size_woubt6_k$() | 0) + triangles.get_size_woubt6_k$() | 0) === (2 - loops.get_size_woubt6_k$() | 0)))
                return null;
            return new LocalMesh(points, triangles);
        }
        function splitOverlongInternalEdges($this, points, triangles, protectedEdges, spacing, budget) {
            if (budget <= 0)
                return 0;
            var maximumLengthSquared = spacing * spacing * 1.72 * 1.72;
            var inserted = 0;
            $l$loop_1: while (inserted < budget) {
                var tmp = asSequence(triangles);
                var tmp_0 = flatMap(tmp, AdaptiveMeshGenerator$splitOverlongInternalEdges$lambda);
                var edges = distinct_0(filter(tmp_0, AdaptiveMeshGenerator$splitOverlongInternalEdges$lambda_0(protectedEdges)));
                var tmp$ret$0;
                $l$block_0: {
                    var iterator = edges.iterator_jk1svi_k$();
                    if (!iterator.hasNext_bitz1p_k$()) {
                        tmp$ret$0 = null;
                        break $l$block_0;
                    }
                    var maxElem = iterator.next_20eer_k$();
                    if (!iterator.hasNext_bitz1p_k$()) {
                        tmp$ret$0 = maxElem;
                        break $l$block_0;
                    }
                    var edge = maxElem;
                    var maxValue = distanceSquared(points.get_c1px32_k$(edge.low_1), points.get_c1px32_k$(edge.high_1));
                    do {
                        var e = iterator.next_20eer_k$();
                        var v = distanceSquared(points.get_c1px32_k$(e.low_1), points.get_c1px32_k$(e.high_1));
                        if (compareTo(maxValue, v) < 0) {
                            maxElem = e;
                            maxValue = v;
                        }
                    } while (iterator.hasNext_bitz1p_k$());
                    tmp$ret$0 = maxElem;
                }
                var tmp0_elvis_lhs = tmp$ret$0;
                var tmp_1;
                if (tmp0_elvis_lhs == null) {
                    break $l$loop_1;
                }
                else {
                    tmp_1 = tmp0_elvis_lhs;
                }
                var longest = tmp_1;
                var lengthSquared = distanceSquared(points.get_c1px32_k$(longest.low_1), points.get_c1px32_k$(longest.high_1));
                if (lengthSquared <= maximumLengthSquared)
                    break $l$loop_1;
                var midpoint = lerp(points.get_c1px32_k$(longest.low_1), points.get_c1px32_k$(longest.high_1), 0.5);
                if (!insertInteriorPoint($this, midpoint, points, triangles))
                    break $l$loop_1;
                inserted = inserted + 1 | 0;
            }
            return inserted;
        }
        function splitBoundaryDiagonals($this, points, triangles, protectedEdges, chordFree) {
            while (true) {
                var tmp = asSequence(triangles);
                var tmp0 = flatMap(tmp, AdaptiveMeshGenerator$splitBoundaryDiagonals$lambda);
                var tmp$ret$0;
                $l$block: {
                    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (chordFree(element.low_1) && chordFree(element.high_1) && !protectedEdges.contains_aljjnj_k$(element)) {
                            tmp$ret$0 = element;
                            break $l$block;
                        }
                    }
                    tmp$ret$0 = null;
                }
                var tmp0_elvis_lhs = tmp$ret$0;
                var tmp_0;
                if (tmp0_elvis_lhs == null) {
                    return true;
                }
                else {
                    tmp_0 = tmp0_elvis_lhs;
                }
                var diagonal = tmp_0;
                if (!splitEdge($this, diagonal, points, triangles))
                    return false;
            }
        }
        function splitEdge($this, edge, points, triangles) {
            var candidate = snap(lerp(points.get_c1px32_k$(edge.low_1), points.get_c1px32_k$(edge.high_1), 0.5));
            var tmp$ret$0;
            $l$block_0: {
                var tmp;
                if (isInterface(points, Collection)) {
                    tmp = points.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = false;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = points.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    if (distanceSquared(element, candidate) < 1.0E-8) {
                        tmp$ret$0 = true;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = false;
            }
            if (tmp$ret$0)
                return false;
            var tmp0 = get_indices(triangles);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element_0 = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var it = element_0;
                    if (triangleEdges(triangles.get_c1px32_k$(it)).contains_aljjnj_k$(edge)) {
                        destination.add_utx5q5_k$(element_0);
                    }
                } while (!(element_0 === last));
            var adjacent = destination;
            if (adjacent.isEmpty_y1axqb_k$())
                return false;
            var pointIndex = points.get_size_woubt6_k$();
            var destination_0 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = adjacent.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_0.next_20eer_k$();
                var opposite = oppositeVertex(triangles.get_c1px32_k$(element_1), edge);
                var list = listOf_0([new Triangle(edge.low_1, pointIndex, opposite), new Triangle(pointIndex, edge.high_1, opposite)]);
                addAll(destination_0, list);
            }
            var replacements = destination_0;
            points.add_utx5q5_k$(candidate);
            var tmp$ret$9;
            $l$block_2: {
                var tmp_0;
                if (isInterface(replacements, Collection)) {
                    tmp_0 = replacements.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_0 = false;
                }
                if (tmp_0) {
                    tmp$ret$9 = false;
                    break $l$block_2;
                }
                var _iterator__ex2g4s_1 = replacements.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                    var element_2 = _iterator__ex2g4s_1.next_20eer_k$();
                    var x = cross(points.get_c1px32_k$(element_2.a_1), points.get_c1px32_k$(element_2.b_1), points.get_c1px32_k$(element_2.c_1));
                    if (Math.abs(x) < 1.0E-5) {
                        tmp$ret$9 = true;
                        break $l$block_2;
                    }
                }
                tmp$ret$9 = false;
            }
            if (tmp$ret$9) {
                points.removeAt_6niowx_k$(pointIndex);
                return false;
            }
            var _iterator__ex2g4s_2 = asReversed(adjacent).iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var index = _iterator__ex2g4s_2.next_20eer_k$();
                triangles.removeAt_6niowx_k$(index);
            }
            addAll(triangles, replacements);
            return true;
        }
        function earClip($this, boundary) {
            if (boundary.get_size_woubt6_k$() < 3)
                return null;
            var orientation = signedAreaTwice(boundary) >= 0.0 ? 1.0 : -1.0;
            var remaining = toMutableList_0(get_indices(boundary));
            var triangles = ArrayList_init_$Create$();
            var guard = imul(boundary.get_size_woubt6_k$(), boundary.get_size_woubt6_k$());
            var cursor = 0;
            $l$loop: while (true) {
                var tmp;
                if (remaining.get_size_woubt6_k$() > 3) {
                    var _unary__edvuaz = guard;
                    guard = _unary__edvuaz - 1 | 0;
                    tmp = _unary__edvuaz > 0;
                }
                else {
                    tmp = false;
                }
                if (!tmp) {
                    break $l$loop;
                }
                var clipped = false;
                var inductionVariable = 0;
                var last = remaining.get_size_woubt6_k$() - 1 | 0;
                if (inductionVariable <= last)
                    $l$loop_3: do {
                        var step = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var position = (cursor + step | 0) % remaining.get_size_woubt6_k$() | 0;
                        var previous = remaining.get_c1px32_k$(((position - 1 | 0) + remaining.get_size_woubt6_k$() | 0) % remaining.get_size_woubt6_k$() | 0);
                        var current = remaining.get_c1px32_k$(position);
                        var next = remaining.get_c1px32_k$((position + 1 | 0) % remaining.get_size_woubt6_k$() | 0);
                        if (cross(boundary.get_c1px32_k$(previous), boundary.get_c1px32_k$(current), boundary.get_c1px32_k$(next)) * orientation <= 1.0E-8)
                            continue $l$loop_3;
                        var containsVertex = false;
                        var _iterator__ex2g4s = remaining.iterator_jk1svi_k$();
                        $l$loop_2: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                            var candidate = _iterator__ex2g4s.next_20eer_k$();
                            if (boundary.get_c1px32_k$(candidate).equals(boundary.get_c1px32_k$(previous)) || boundary.get_c1px32_k$(candidate).equals(boundary.get_c1px32_k$(current)) || boundary.get_c1px32_k$(candidate).equals(boundary.get_c1px32_k$(next)))
                                continue $l$loop_2;
                            if (pointInTriangleInclusive(boundary.get_c1px32_k$(candidate), boundary.get_c1px32_k$(previous), boundary.get_c1px32_k$(current), boundary.get_c1px32_k$(next))) {
                                containsVertex = true;
                                break $l$loop_2;
                            }
                        }
                        if (containsVertex)
                            continue $l$loop_3;
                        var element = new Triangle(previous, current, next);
                        triangles.add_utx5q5_k$(element);
                        remaining.removeAt_6niowx_k$(position);
                        cursor = ((position - 1 | 0) + remaining.get_size_woubt6_k$() | 0) % remaining.get_size_woubt6_k$() | 0;
                        clipped = true;
                        break $l$loop_3;
                    } while (inductionVariable <= last);
                if (!clipped)
                    return null;
            }
            var tmp_0;
            if (remaining.get_size_woubt6_k$() === 3) {
                var x = cross(boundary.get_c1px32_k$(remaining.get_c1px32_k$(0)), boundary.get_c1px32_k$(remaining.get_c1px32_k$(1)), boundary.get_c1px32_k$(remaining.get_c1px32_k$(2)));
                tmp_0 = Math.abs(x) > 1.0E-8;
            }
            else {
                tmp_0 = false;
            }
            if (tmp_0) {
                var element_0 = new Triangle(remaining.get_c1px32_k$(0), remaining.get_c1px32_k$(1), remaining.get_c1px32_k$(2));
                triangles.add_utx5q5_k$(element_0);
            }
            var tmp_1;
            if (!triangles.isEmpty_y1axqb_k$()) {
                tmp_1 = triangles;
            }
            else {
                tmp_1 = null;
            }
            return tmp_1;
        }
        function insertInteriorPoint($this, rawCandidate, points, triangles) {
            var candidate = snap(rawCandidate);
            var tmp$ret$0;
            $l$block_0: {
                var tmp;
                if (isInterface(points, Collection)) {
                    tmp = points.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = false;
                    break $l$block_0;
                }
                var _iterator__ex2g4s = points.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s.next_20eer_k$();
                    if (distanceSquared(element, candidate) < 1.0E-8) {
                        tmp$ret$0 = true;
                        break $l$block_0;
                    }
                }
                tmp$ret$0 = false;
            }
            if (tmp$ret$0)
                return false;
            var tmp$ret$2;
            $l$block_1: {
                var index = 0;
                var _iterator__ex2g4s_0 = triangles.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s_0.next_20eer_k$();
                    if (pointInTriangleInclusive(candidate, points.get_c1px32_k$(item.a_1), points.get_c1px32_k$(item.b_1), points.get_c1px32_k$(item.c_1))) {
                        tmp$ret$2 = index;
                        break $l$block_1;
                    }
                    index = index + 1 | 0;
                }
                tmp$ret$2 = -1;
            }
            var containingIndex = tmp$ret$2;
            if (containingIndex < 0)
                return false;
            var containing = triangles.get_c1px32_k$(containingIndex);
            var containingEdges = triangleEdges(containing);
            var tmp$ret$4;
            $l$block_2: {
                var _iterator__ex2g4s_1 = containingEdges.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                    var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                    if (pointOnSegment(candidate, points.get_c1px32_k$(element_0.low_1), points.get_c1px32_k$(element_0.high_1))) {
                        tmp$ret$4 = element_0;
                        break $l$block_2;
                    }
                }
                tmp$ret$4 = null;
            }
            var onEdge = tmp$ret$4;
            var pointIndex = points.get_size_woubt6_k$();
            if (onEdge == null) {
                var tmp$ret$6;
                $l$block_4: {
                    var tmp_0;
                    if (isInterface(containingEdges, Collection)) {
                        tmp_0 = containingEdges.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (tmp_0) {
                        tmp$ret$6 = false;
                        break $l$block_4;
                    }
                    var _iterator__ex2g4s_2 = containingEdges.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                        var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
                        var x = cross(points.get_c1px32_k$(element_1.low_1), points.get_c1px32_k$(element_1.high_1), candidate);
                        if (Math.abs(x) < 1.0E-5) {
                            tmp$ret$6 = true;
                            break $l$block_4;
                        }
                    }
                    tmp$ret$6 = false;
                }
                if (tmp$ret$6)
                    return false;
                points.add_utx5q5_k$(candidate);
                triangles.removeAt_6niowx_k$(containingIndex);
                var element_2 = new Triangle(containing.a_1, containing.b_1, pointIndex);
                triangles.add_utx5q5_k$(element_2);
                var element_3 = new Triangle(containing.b_1, containing.c_1, pointIndex);
                triangles.add_utx5q5_k$(element_3);
                var element_4 = new Triangle(containing.c_1, containing.a_1, pointIndex);
                triangles.add_utx5q5_k$(element_4);
                return true;
            }
            var tmp0 = get_indices(triangles);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element_5 = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var index_0 = element_5;
                    if (triangleEdges(triangles.get_c1px32_k$(index_0)).contains_aljjnj_k$(onEdge)) {
                        destination.add_utx5q5_k$(element_5);
                    }
                } while (!(element_5 === last));
            var adjacentIndices = destination;
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(adjacentIndices, 10));
            var _iterator__ex2g4s_3 = adjacentIndices.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp$ret$18 = triangles.get_c1px32_k$(item_0);
                destination_0.add_utx5q5_k$(tmp$ret$18);
            }
            var adjacentTriangles = destination_0;
            var tmp$ret$19;
            $l$block_6: {
                var tmp_1;
                if (isInterface(adjacentTriangles, Collection)) {
                    tmp_1 = adjacentTriangles.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_1 = false;
                }
                if (tmp_1) {
                    tmp$ret$19 = false;
                    break $l$block_6;
                }
                var _iterator__ex2g4s_4 = adjacentTriangles.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                    var element_6 = _iterator__ex2g4s_4.next_20eer_k$();
                    var opposite = points.get_c1px32_k$(oppositeVertex(element_6, onEdge));
                    var tmp_2;
                    var x_0 = cross(points.get_c1px32_k$(onEdge.low_1), candidate, opposite);
                    if (Math.abs(x_0) < 1.0E-5) {
                        tmp_2 = true;
                    }
                    else {
                        var x_1 = cross(candidate, points.get_c1px32_k$(onEdge.high_1), opposite);
                        tmp_2 = Math.abs(x_1) < 1.0E-5;
                    }
                    if (tmp_2) {
                        tmp$ret$19 = true;
                        break $l$block_6;
                    }
                }
                tmp$ret$19 = false;
            }
            if (tmp$ret$19)
                return false;
            points.add_utx5q5_k$(candidate);
            var _iterator__ex2g4s_5 = asReversed(adjacentIndices).iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var index_1 = _iterator__ex2g4s_5.next_20eer_k$();
                triangles.removeAt_6niowx_k$(index_1);
            }
            var _iterator__ex2g4s_6 = adjacentTriangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                var triangle = _iterator__ex2g4s_6.next_20eer_k$();
                var opposite_0 = oppositeVertex(triangle, onEdge);
                var element_7 = new Triangle(onEdge.low_1, pointIndex, opposite_0);
                triangles.add_utx5q5_k$(element_7);
                var element_8 = new Triangle(pointIndex, onEdge.high_1, opposite_0);
                triangles.add_utx5q5_k$(element_8);
            }
            return true;
        }
        function relaxToConstrainedDelaunay($this, points, triangles, protectedEdges, chordFree, suppressBoundaryDiagonals) {
            var tmp;
            if (chordFree === VOID) {
                tmp = AdaptiveMeshGenerator$relaxToConstrainedDelaunay$lambda;
            }
            else {
                tmp = chordFree;
            }
            chordFree = tmp;
            suppressBoundaryDiagonals = suppressBoundaryDiagonals === VOID ? false : suppressBoundaryDiagonals;
            var maximumPasses = coerceIn(imul(triangles.get_size_woubt6_k$(), 2), 32, 512);
            var protectedKeys = new EdgeIndex(protectedEdges.get_size_woubt6_k$());
            var _iterator__ex2g4s = protectedEdges.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var edge = _iterator__ex2g4s.next_20eer_k$();
                protectedKeys.add_47dnct_k$(edgeKey($this, edge.low_1, edge.high_1));
            }
            var inductionVariable = 0;
            if (inductionVariable < maximumPasses)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var count = triangles.get_size_woubt6_k$();
                    var adjacency = new EdgeIndex(imul(count, 3));
                    var lows = new Int32Array(imul(count, 3));
                    var highs = new Int32Array(imul(count, 3));
                    var firstUse = new Int32Array(imul(count, 3));
                    var secondUse = new Int32Array(imul(count, 3));
                    var uses = new Int32Array(imul(count, 3));
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < count)
                        do {
                            var index_0 = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var t = triangles.get_c1px32_k$(index_0);
                            var inductionVariable_1 = 0;
                            if (inductionVariable_1 < 3)
                                do {
                                    var side = inductionVariable_1;
                                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                    var u;
                                    switch (side) {
                                        case 0:
                                            u = t.a_1;
                                            break;
                                        case 1:
                                            u = t.b_1;
                                            break;
                                        default:
                                            u = t.c_1;
                                            break;
                                    }
                                    var v;
                                    switch (side) {
                                        case 0:
                                            v = t.b_1;
                                            break;
                                        case 1:
                                            v = t.c_1;
                                            break;
                                        default:
                                            v = t.a_1;
                                            break;
                                    }
                                    var tmp0 = u;
                                    var b = v;
                                    var low = Math.min(tmp0, b);
                                    var tmp0_0 = u;
                                    var b_0 = v;
                                    var high = Math.max(tmp0_0, b_0);
                                    var edge_0 = adjacency.add_47dnct_k$(edgeKey(AdaptiveMeshGenerator_instance, low, high));
                                    if (uses[edge_0] === 0) {
                                        lows[edge_0] = low;
                                        highs[edge_0] = high;
                                        firstUse[edge_0] = index_0;
                                    }
                                    else if (uses[edge_0] === 1) {
                                        secondUse[edge_0] = index_0;
                                    }
                                    uses[edge_0] = uses[edge_0] + 1 | 0;
                                } while (inductionVariable_1 < 3);
                        } while (inductionVariable_0 < count);
                    var touched = booleanArray(count);
                    var flips = 0;
                    var inductionVariable_2 = 0;
                    var last = adjacency.size_1;
                    if (inductionVariable_2 < last)
                        $l$loop_5: do {
                            var e = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            if (!(uses[e] === 2) || protectedKeys.contains_f9h079_k$(edgeKey(AdaptiveMeshGenerator_instance, lows[e], highs[e])))
                                continue $l$loop_5;
                            var edge_1 = new Edge(lows[e], highs[e]);
                            var firstIndex = firstUse[e];
                            var secondIndex = secondUse[e];
                            if (touched[firstIndex] || touched[secondIndex])
                                continue $l$loop_5;
                            var firstOpposite = oppositeVertex(triangles.get_c1px32_k$(firstIndex), edge_1);
                            var secondOpposite = oppositeVertex(triangles.get_c1px32_k$(secondIndex), edge_1);
                            if (firstOpposite === secondOpposite)
                                continue $l$loop_5;
                            var tmp_0 = AdaptiveMeshGenerator_instance;
                            var tmp_1 = Math.min(firstOpposite, secondOpposite);
                            var tmp$ret$5 = Math.max(firstOpposite, secondOpposite);
                            var replacementKey = edgeKey(tmp_0, tmp_1, tmp$ret$5);
                            if (protectedKeys.contains_f9h079_k$(replacementKey) || adjacency.contains_f9h079_k$(replacementKey))
                                continue $l$loop_5;
                            var tmp_2;
                            var tmp_3;
                            if (suppressBoundaryDiagonals) {
                                tmp_3 = chordFree(Math.min(firstOpposite, secondOpposite));
                            }
                            else {
                                tmp_3 = false;
                            }
                            if (tmp_3) {
                                tmp_2 = chordFree(Math.max(firstOpposite, secondOpposite));
                            }
                            else {
                                tmp_2 = false;
                            }
                            if (tmp_2)
                                continue $l$loop_5;
                            if (!convexForFlip(AdaptiveMeshGenerator_instance, edge_1, firstOpposite, secondOpposite, points))
                                continue $l$loop_5;
                            var removesBoundaryChord = suppressBoundaryDiagonals && chordFree(edge_1.low_1) && chordFree(edge_1.high_1);
                            if (!removesBoundaryChord && !strictlyInCircumcircle(AdaptiveMeshGenerator_instance, points.get_c1px32_k$(secondOpposite), edge_1.low_1, edge_1.high_1, firstOpposite, points))
                                continue $l$loop_5;
                            triangles.set_82063s_k$(firstIndex, new Triangle(firstOpposite, secondOpposite, edge_1.low_1));
                            triangles.set_82063s_k$(secondIndex, new Triangle(secondOpposite, firstOpposite, edge_1.high_1));
                            touched[firstIndex] = true;
                            touched[secondIndex] = true;
                            flips = flips + 1 | 0;
                        } while (inductionVariable_2 < last);
                    if (flips === 0)
                        return Unit_instance;
                } while (inductionVariable < maximumPasses);
        }
        function edgeKey($this, low, high) {
            return bitwiseOr(shiftLeft(fromInt(low), 32), bitwiseAnd(fromInt(high), new Long(-1, 0)));
        }
        function EdgeIndex(expected) {
            this.keys_1 = longArray(capacityFor(this, expected));
            var tmp = this;
            var tmp_0 = 0;
            var tmp_1 = this.keys_1.length;
            var tmp_2 = new Int32Array(tmp_1);
            while (tmp_0 < tmp_1) {
                tmp_2[tmp_0] = -1;
                tmp_0 = tmp_0 + 1 | 0;
            }
            tmp.ids_1 = tmp_2;
            this.size_1 = 0;
        }
        protoOf(EdgeIndex).add_47dnct_k$ = function (key) {
            if (imul(this.size_1 + 1 | 0, 2) > this.keys_1.length) {
                grow(this);
            }
            var i = slot(this, key, this.keys_1, this.ids_1);
            if (this.ids_1[i] >= 0)
                return this.ids_1[i];
            this.keys_1[i] = key;
            this.ids_1[i] = this.size_1;
            var _unary__edvuaz = this.size_1;
            this.size_1 = _unary__edvuaz + 1 | 0;
            return _unary__edvuaz;
        };
        protoOf(EdgeIndex).contains_f9h079_k$ = function (key) {
            return this.ids_1[slot(this, key, this.keys_1, this.ids_1)] >= 0;
        };
        function convexForFlip($this, edge, first, second, points) {
            var side1 = cross(points.get_c1px32_k$(edge.low_1), points.get_c1px32_k$(edge.high_1), points.get_c1px32_k$(first));
            var side2 = cross(points.get_c1px32_k$(edge.low_1), points.get_c1px32_k$(edge.high_1), points.get_c1px32_k$(second));
            var other1 = cross(points.get_c1px32_k$(first), points.get_c1px32_k$(second), points.get_c1px32_k$(edge.low_1));
            var other2 = cross(points.get_c1px32_k$(first), points.get_c1px32_k$(second), points.get_c1px32_k$(edge.high_1));
            return side1 * side2 < -1.0E-8 && other1 * other2 < -1.0E-8;
        }
        function strictlyInCircumcircle($this, point, aIndex, bIndex, cIndex, points) {
            var a = points.get_c1px32_k$(aIndex);
            var b = points.get_c1px32_k$(bIndex);
            var c = points.get_c1px32_k$(cIndex);
            var denominator = 2.0 * (a.x_1 * (b.y_1 - c.y_1) + b.x_1 * (c.y_1 - a.y_1) + c.x_1 * (a.y_1 - b.y_1));
            if (Math.abs(denominator) < 1.0E-8)
                return false;
            var aa = a.x_1 * a.x_1 + a.y_1 * a.y_1;
            var bb = b.x_1 * b.x_1 + b.y_1 * b.y_1;
            var cc = c.x_1 * c.x_1 + c.y_1 * c.y_1;
            var centerX = (aa * (b.y_1 - c.y_1) + bb * (c.y_1 - a.y_1) + cc * (a.y_1 - b.y_1)) / denominator;
            var centerY = (aa * (c.x_1 - b.x_1) + bb * (a.x_1 - c.x_1) + cc * (b.x_1 - a.x_1)) / denominator;
            var radiusSquared = distanceSquared(new Point(centerX, centerY), a);
            var pointSquared = distanceSquared(new Point(centerX, centerY), point);
            var b_0 = radiusSquared * 1.0E-10;
            return pointSquared < radiusSquared - Math.max(1.0E-7, b_0);
        }
        function sampleInterior($this, mask, spacing) {
            var points = ArrayList_init_$Create$();
            var rowStep = spacing * 0.8660254037844386;
            var row = 0;
            var tmp0 = mask.height_1 * 0.5;
            var b = rowStep * 0.5;
            var y = Math.min(tmp0, b);
            while (y < mask.height_1) {
                var x = spacing * 0.5 + ((row & 1) === 0 ? 0.0 : spacing * 0.5);
                while (x < mask.width_1) {
                    var x_0 = x;
                    var tmp$ret$2 = Math.floor(x_0);
                    var tmp = numberToInt(tmp$ret$2);
                    var x_1 = y;
                    var tmp$ret$3 = Math.floor(x_1);
                    if (mask.isSolid_2dxgyn_k$(tmp, numberToInt(tmp$ret$3))) {
                        var element = new Point(x, y);
                        points.add_utx5q5_k$(element);
                    }
                    x = x + spacing;
                }
                row = row + 1 | 0;
                y = y + rowStep;
            }
            return points;
        }
        function FillCandidate(point, radius, priority) {
            this.point_1 = point;
            this.radius_1 = radius;
            this.priority_1 = priority;
        }
        protoOf(FillCandidate).toString = function () {
            return 'FillCandidate(point=' + this.point_1.toString() + ', radius=' + this.radius_1 + ', priority=' + this.priority_1 + ')';
        };
        protoOf(FillCandidate).hashCode = function () {
            var result = this.point_1.hashCode();
            result = imul(result, 31) + getNumberHashCode(this.radius_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.priority_1) | 0;
            return result;
        };
        protoOf(FillCandidate).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof FillCandidate))
                return false;
            if (!this.point_1.equals(other.point_1))
                return false;
            if (!equals(this.radius_1, other.radius_1))
                return false;
            if (!equals(this.priority_1, other.priority_1))
                return false;
            return true;
        };
        function fillRatio($this, value) {
            var tmp;
            if (isFinite(value)) {
                tmp = value;
            }
            else {
                tmp = null;
            }
            var tmp0_elvis_lhs = tmp;
            return coerceIn_2(tmp0_elvis_lhs == null ? 2.0 : tmp0_elvis_lhs, MeshFillRanges_getInstance().edgeRatio_1);
        }
        function fillGradation($this, value) {
            var tmp;
            if (isFinite(value)) {
                tmp = value;
            }
            else {
                tmp = null;
            }
            var tmp0_elvis_lhs = tmp;
            return coerceIn_2(tmp0_elvis_lhs == null ? 1.0 : tmp0_elvis_lhs, MeshFillRanges_getInstance().gradation_1);
        }
        function fillNoise($this, x, y, salt) {
            var value = (imul(x, 521288629) + imul(y, 1597334677) | 0) + imul(salt, 73244475) | 0;
            value = imul(value ^ (value >>> 16 | 0), 73244475);
            value = imul(value ^ (value >>> 16 | 0), 73244475);
            return toNumber(bitwiseAnd(fromInt(value ^ (value >>> 16 | 0)), new Long(-1, 0))) / 4.294967296E9;
        }
        function sampleGradedPoisson($this, loops, parameters, interiorSpacing, unit) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var this_0 = get_indices(element);
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                var inductionVariable = this_0.first_1;
                var last = this_0.last_1;
                if (inductionVariable <= last)
                    do {
                        var item = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = item;
                        var tmp$ret$5 = distance(element.get_c1px32_k$(it), element.get_c1px32_k$((it + 1 | 0) % element.get_size_woubt6_k$() | 0));
                        destination_0.add_utx5q5_k$(tmp$ret$5);
                    } while (!(item === last));
                var list = destination_0;
                addAll(destination, list);
            }
            var segments = sorted(destination);
            var contourSpacing = coerceAtLeast_0(segments.get_c1px32_k$(segments.get_size_woubt6_k$() / 2 | 0), 2.0 * unit);
            var tmp = contourSpacing * fillRatio($this, parameters.edgeRatio_1);
            var tmp_0 = 4.0 * unit;
            var a = 4.0 * unit;
            var tmp$ret$6 = Math.max(a, interiorSpacing);
            var minimum = coerceIn_1(tmp, tmp_0, tmp$ret$6);
            var gradation = fillGradation($this, parameters.gradation_1);
            var this_1 = parameters.jitter_1;
            var tmp_1;
            if (isFinite(this_1)) {
                tmp_1 = this_1;
            }
            else {
                tmp_1 = null;
            }
            var tmp0_elvis_lhs = tmp_1;
            var jitter = coerceIn_2(tmp0_elvis_lhs == null ? 0.45 : tmp0_elvis_lhs, MeshFillRanges_getInstance().jitter_1);
            var rimDepth = minimum * 0.8660254037844386;
            var index = new SegmentIndex(loops, minimum);
            var all = flatten(loops);
            var step = minimum * 0.72;
            var candidates = ArrayList_init_$Create$();
            var iterator = all.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue = iterator.next_20eer_k$().y_1;
            while (iterator.hasNext_bitz1p_k$()) {
                var v = iterator.next_20eer_k$().y_1;
                var a_0 = minValue;
                minValue = Math.min(a_0, v);
            }
            var x = minValue / step;
            var tmp$ret$14 = Math.floor(x);
            var inductionVariable_0 = numberToInt(tmp$ret$14);
            var iterator_0 = all.iterator_jk1svi_k$();
            if (!iterator_0.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue = iterator_0.next_20eer_k$().y_1;
            while (iterator_0.hasNext_bitz1p_k$()) {
                var v_0 = iterator_0.next_20eer_k$().y_1;
                var a_1 = maxValue;
                maxValue = Math.max(a_1, v_0);
            }
            var x_0 = maxValue / step;
            var tmp$ret$19 = Math.ceil(x_0);
            var last_0 = numberToInt(tmp$ret$19);
            if (inductionVariable_0 <= last_0)
                do {
                    var row = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var iterator_1 = all.iterator_jk1svi_k$();
                    if (!iterator_1.hasNext_bitz1p_k$())
                        throw NoSuchElementException_init_$Create$();
                    var minValue_0 = iterator_1.next_20eer_k$().x_1;
                    while (iterator_1.hasNext_bitz1p_k$()) {
                        var v_1 = iterator_1.next_20eer_k$().x_1;
                        var a_2 = minValue_0;
                        minValue_0 = Math.min(a_2, v_1);
                    }
                    var x_1 = minValue_0 / step;
                    var tmp$ret$24 = Math.floor(x_1);
                    var inductionVariable_1 = numberToInt(tmp$ret$24);
                    var iterator_2 = all.iterator_jk1svi_k$();
                    if (!iterator_2.hasNext_bitz1p_k$())
                        throw NoSuchElementException_init_$Create$();
                    var maxValue_0 = iterator_2.next_20eer_k$().x_1;
                    while (iterator_2.hasNext_bitz1p_k$()) {
                        var v_2 = iterator_2.next_20eer_k$().x_1;
                        var a_3 = maxValue_0;
                        maxValue_0 = Math.max(a_3, v_2);
                    }
                    var x_2 = maxValue_0 / step;
                    var tmp$ret$29 = Math.ceil(x_2);
                    var last_1 = numberToInt(tmp$ret$29);
                    if (inductionVariable_1 <= last_1)
                        $l$loop_0: do {
                            var column = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var x_3 = (column + 0.5 + (fillNoise($this, column, row, 1) - 0.5) * jitter) * step;
                            var y = (row + 0.5 + (fillNoise($this, column, row, 2) - 0.5) * jitter) * step;
                            var point = new Point(x_3, y);
                            if (!inDomain(point, loops))
                                continue $l$loop_0;
                            var depth = index.distance_enor6e_k$(point);
                            if (depth < rimDepth * 0.8)
                                continue $l$loop_0;
                            var b = depth - rimDepth;
                            var tmp_2 = minimum + gradation * Math.max(0.0, b);
                            var tmp$ret$31 = Math.max(minimum, interiorSpacing);
                            var radius = coerceIn_1(tmp_2, minimum, tmp$ret$31);
                            var element_0 = new FillCandidate(point, radius, fillNoise($this, column, row, 3));
                            candidates.add_utx5q5_k$(element_0);
                        } while (!(column === last_1));
                } while (!(row === last_0));
            var cellSize = minimum / 1.4142135623730951;
            var x_4 = Math.max(minimum, interiorSpacing) / cellSize;
            var tmp$ret$34 = Math.ceil(x_4);
            var reach = numberToInt(tmp$ret$34) + 1 | 0;
            var accepted = ArrayList_init_$Create$();
            var cells = HashMap_init_$Create$();
            var tmp_3 = AdaptiveMeshGenerator$sampleGradedPoisson$lambda;
            var this_2 = new sam$kotlin_Comparator$0_0(tmp_3);
            var tmp_4 = AdaptiveMeshGenerator$sampleGradedPoisson$lambda_0(this_2);
            var tmp$ret$37 = new sam$kotlin_Comparator$0_0(tmp_4);
            var _iterator__ex2g4s_0 = sortedWith(candidates, tmp$ret$37).iterator_jk1svi_k$();
            $l$loop_2: while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var candidate = _iterator__ex2g4s_0.next_20eer_k$();
                if (accepted.get_size_woubt6_k$() >= 1200)
                    break $l$loop_2;
                var x_5 = candidate.point_1.x_1 / cellSize;
                var tmp$ret$38 = Math.floor(x_5);
                var cellX = numberToInt(tmp$ret$38);
                var x_6 = candidate.point_1.y_1 / cellSize;
                var tmp$ret$39 = Math.floor(x_6);
                var cellY = numberToInt(tmp$ret$39);
                var clear = true;
                var inductionVariable_2 = -reach | 0;
                if (inductionVariable_2 <= reach)
                    do {
                        var dy = inductionVariable_2;
                        inductionVariable_2 = inductionVariable_2 + 1 | 0;
                        var inductionVariable_3 = -reach | 0;
                        if (inductionVariable_3 <= reach)
                            do {
                                var dx = inductionVariable_3;
                                inductionVariable_3 = inductionVariable_3 + 1 | 0;
                                var tmp0_elvis_lhs_0 = cells.get_wei43m_k$(sampleGradedPoisson$key(cellX + dx | 0, cellY + dy | 0));
                                var _iterator__ex2g4s_1 = (tmp0_elvis_lhs_0 == null ? emptyList() : tmp0_elvis_lhs_0).iterator_jk1svi_k$();
                                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                                    var index_0 = _iterator__ex2g4s_1.next_20eer_k$();
                                    var other = accepted.get_c1px32_k$(index_0);
                                    var separation = (candidate.radius_1 + other.radius_1) * 0.5;
                                    if (distanceSquared(candidate.point_1, other.point_1) < separation * separation)
                                        clear = false;
                                }
                            } while (!(dx === reach));
                    } while (!(dy === reach));
                if (!clear)
                    continue $l$loop_2;
                var key = sampleGradedPoisson$key(cellX, cellY);
                var value = cells.get_wei43m_k$(key);
                var tmp_5;
                if (value == null) {
                    var answer = ArrayList_init_$Create$();
                    cells.put_4fpzoq_k$(key, answer);
                    tmp_5 = answer;
                }
                else {
                    tmp_5 = value;
                }
                var tmp0 = tmp_5;
                var element_1 = accepted.get_size_woubt6_k$();
                tmp0.add_utx5q5_k$(element_1);
                accepted.add_utx5q5_k$(candidate);
            }
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(accepted, 10));
            var _iterator__ex2g4s_2 = accepted.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_2.next_20eer_k$();
                var tmp$ret$48 = item_0.point_1;
                destination_1.add_utx5q5_k$(tmp$ret$48);
            }
            return destination_1;
        }
        function evaluate($this, cubic, t) {
            var oneMinus = 1.0 - t;
            var w0 = oneMinus * oneMinus * oneMinus;
            var w1 = 3.0 * oneMinus * oneMinus * t;
            var w2 = 3.0 * oneMinus * t * t;
            var w3 = t * t * t;
            return new Point(cubic.p0__1.x_1 * w0 + cubic.c1__1.x_1 * w1 + cubic.c2__1.x_1 * w2 + cubic.p1__1.x_1 * w3, cubic.p0__1.y_1 * w0 + cubic.c1__1.y_1 * w1 + cubic.c2__1.y_1 * w2 + cubic.p1__1.y_1 * w3);
        }
        function contourArea($this, points) {
            var areaTwice = 0.0;
            var count = points.length / 2 | 0;
            var inductionVariable = 0;
            if (inductionVariable < count)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var next = (index + 1 | 0) % count | 0;
                    areaTwice = areaTwice + (points[imul(index, 2)] * points[imul(next, 2) + 1 | 0] - points[imul(next, 2)] * points[imul(index, 2) + 1 | 0]);
                } while (inductionVariable < count);
            var x = areaTwice;
            return Math.abs(x) * 0.5;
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
        function working$lattice(p) {
            var tmp = fillRatio(AdaptiveMeshGenerator_instance, p.edgeRatio_1);
            var tmp_0 = fillGradation(AdaptiveMeshGenerator_instance, p.gradation_1);
            var tmp_1 = Math_instance;
            var this_0 = p.angle_1;
            var tmp_2;
            if (isFinite(this_0)) {
                tmp_2 = this_0;
            }
            else {
                tmp_2 = null;
            }
            var tmp0_elvis_lhs = tmp_2;
            return new Options(tmp, tmp_0, tmp_1.toRadians_sjqwz3_k$(coerceIn_2(tmp0_elvis_lhs == null ? 0.0 : tmp0_elvis_lhs, MeshFillRanges_getInstance().angle_1)));
        }
        function working$isolated(neighborDomains, completed, mesh, allowBoundaryContact) {
            allowBoundaryContact = allowBoundaryContact === VOID ? false : allowBoundaryContact;
            var this_0 = mesh.boundaries_1;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var destination_0 = ArrayList_init_$Create$_0(item.length);
                var inductionVariable = 0;
                var last = item.length;
                while (inductionVariable < last) {
                    var item_0 = item[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp$ret$5 = mesh.mesh_1.points_1.get_c1px32_k$(item_0);
                    destination_0.add_utx5q5_k$(tmp$ret$5);
                }
                destination.add_utx5q5_k$(destination_0);
            }
            var borders = destination;
            var tmp;
            var tmp$ret$6;
            $l$block_0: {
                var tmp_0;
                if (isInterface(neighborDomains, Collection)) {
                    tmp_0 = neighborDomains.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_0 = false;
                }
                if (tmp_0) {
                    tmp$ret$6 = true;
                    break $l$block_0;
                }
                var _iterator__ex2g4s_0 = neighborDomains.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                    var element = _iterator__ex2g4s_0.next_20eer_k$();
                    if (domainsOverlap(AdaptiveMeshGenerator_instance, borders, element.raw_1, allowBoundaryContact) || domainsOverlap(AdaptiveMeshGenerator_instance, borders, element.guides_1, allowBoundaryContact)) {
                        tmp$ret$6 = false;
                        break $l$block_0;
                    }
                }
                tmp$ret$6 = true;
            }
            if (tmp$ret$6) {
                var tmp$ret$8;
                $l$block_2: {
                    var tmp_1;
                    if (isInterface(completed, Collection)) {
                        tmp_1 = completed.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_1 = false;
                    }
                    if (tmp_1) {
                        tmp$ret$8 = true;
                        break $l$block_2;
                    }
                    var _iterator__ex2g4s_1 = completed.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                        var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                        var tmp_2 = AdaptiveMeshGenerator_instance;
                        var this_1 = element_0.boundaries_1;
                        var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
                        var _iterator__ex2g4s_2 = this_1.iterator_jk1svi_k$();
                        while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                            var item_1 = _iterator__ex2g4s_2.next_20eer_k$();
                            var destination_2 = ArrayList_init_$Create$_0(item_1.length);
                            var inductionVariable_0 = 0;
                            var last_0 = item_1.length;
                            while (inductionVariable_0 < last_0) {
                                var item_2 = item_1[inductionVariable_0];
                                inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                var tmp$ret$15 = element_0.mesh_1.points_1.get_c1px32_k$(item_2);
                                destination_2.add_utx5q5_k$(tmp$ret$15);
                            }
                            destination_1.add_utx5q5_k$(destination_2);
                        }
                        if (domainsOverlap(tmp_2, borders, destination_1, allowBoundaryContact)) {
                            tmp$ret$8 = false;
                            break $l$block_2;
                        }
                    }
                    tmp$ret$8 = true;
                }
                tmp = tmp$ret$8;
            }
            else {
                tmp = false;
            }
            return tmp;
        }
        function working$shifted(offset, loops) {
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(loops, 10));
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp = 0;
                var tmp_0 = item.length;
                var tmp_1 = new Int32Array(tmp_0);
                while (tmp < tmp_0) {
                    var tmp_2 = tmp;
                    tmp_1[tmp_2] = item[tmp_2] + offset | 0;
                    tmp = tmp + 1 | 0;
                }
                destination.add_utx5q5_k$(tmp_1);
            }
            return destination;
        }
        function domainsOverlap$inside(p, domain) {
            var tmp;
            if (inDomain(p, domain)) {
                var tmp$ret$0;
                $l$block_0: {
                    var tmp_0;
                    if (isInterface(domain, Collection)) {
                        tmp_0 = domain.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (tmp_0) {
                        tmp$ret$0 = true;
                        break $l$block_0;
                    }
                    var _iterator__ex2g4s = domain.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (!(distanceSquaredToLoop(p, element) > 1.0E-12)) {
                            tmp$ret$0 = false;
                            break $l$block_0;
                        }
                    }
                    tmp$ret$0 = true;
                }
                tmp = tmp$ret$0;
            }
            else {
                tmp = false;
            }
            return tmp;
        }
        function buildRibbon$section(projected, x) {
            var hits = ArrayList_init_$Create$();
            var inductionVariable = 0;
            var last_0 = projected.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last_0)
                $l$loop: do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var a = projected.get_c1px32_k$(i);
                    var b = projected.get_c1px32_k$((i + 1 | 0) % projected.get_size_woubt6_k$() | 0);
                    var tmp;
                    var tmp0 = a.x_1;
                    var b_0 = b.x_1;
                    if (x < Math.min(tmp0, b_0) - 1.0E-7) {
                        tmp = true;
                    }
                    else {
                        var tmp0_0 = a.x_1;
                        var b_1 = b.x_1;
                        tmp = x > Math.max(tmp0_0, b_1) + 1.0E-7;
                    }
                    if (tmp)
                        continue $l$loop;
                    var x_0 = a.x_1 - b.x_1;
                    if (Math.abs(x_0) < 1.0E-8) {
                        var element = a.y_1;
                        hits.add_utx5q5_k$(element);
                        var element_0 = b.y_1;
                        hits.add_utx5q5_k$(element_0);
                    }
                    else {
                        var element_1 = a.y_1 + coerceIn_1((x - a.x_1) / (b.x_1 - a.x_1), 0.0, 1.0) * (b.y_1 - a.y_1);
                        hits.add_utx5q5_k$(element_1);
                    }
                } while (inductionVariable <= last_0);
            var unique = ArrayList_init_$Create$();
            var _iterator__ex2g4s = sorted(hits).iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var y = _iterator__ex2g4s.next_20eer_k$();
                if (unique.isEmpty_y1axqb_k$() || y - last(unique) > 1.0E-6) {
                    unique.add_utx5q5_k$(y);
                }
            }
            return unique;
        }
        function AdaptiveMeshGenerator$buildRibbon$lambda($contourCount) {
            return function (it) {
                return it < $contourCount;
            };
        }
        function AdaptiveMeshGenerator$buildEdgeBands$$inlined$groupingBy$1($this) {
            this.$this_1 = $this;
        }
        protoOf(AdaptiveMeshGenerator$buildEdgeBands$$inlined$groupingBy$1).sourceIterator_2zqxcn_k$ = function () {
            return this.$this_1.iterator_jk1svi_k$();
        };
        protoOf(AdaptiveMeshGenerator$buildEdgeBands$$inlined$groupingBy$1).keyOf_qdhuon_k$ = function (element) {
            return element;
        };
        protoOf(AdaptiveMeshGenerator$buildEdgeBands$$inlined$groupingBy$1).keyOf_d1fr09_k$ = function (element) {
            return this.keyOf_qdhuon_k$(element);
        };
        function structuredFill$fallback($loops, layout, $fill, $suppressBoundaryDiagonals) {
            var tmp = AdaptiveMeshGenerator_instance;
            var tmp0_elvis_lhs = layout == null ? null : layout.interior_1;
            var tmp$ret$0 = tmp0_elvis_lhs == null ? emptyList() : tmp0_elvis_lhs;
            var tmp1_elvis_lhs = triangulateDomain(tmp, $loops, tmp$ret$0, $fill.spacing_1, $suppressBoundaryDiagonals, VOID, $fill.unit_1);
            return tmp1_elvis_lhs == null ? triangulateDomain(AdaptiveMeshGenerator_instance, $loops, emptyList(), $fill.spacing_1, $suppressBoundaryDiagonals, VOID, $fill.unit_1) : tmp1_elvis_lhs;
        }
        function AdaptiveMeshGenerator$structuredFill$lambda($regionIds, $boundaryCount) {
            return function (it) {
                return it < $regionIds.get_size_woubt6_k$() && $regionIds.get_c1px32_k$(it) < $boundaryCount;
            };
        }
        function AdaptiveMeshGenerator$structuredFill$$inlined$groupingBy$1($this) {
            this.$this_1 = $this;
        }
        protoOf(AdaptiveMeshGenerator$structuredFill$$inlined$groupingBy$1).sourceIterator_2zqxcn_k$ = function () {
            return this.$this_1.iterator_jk1svi_k$();
        };
        protoOf(AdaptiveMeshGenerator$structuredFill$$inlined$groupingBy$1).keyOf_qdhuon_k$ = function (element) {
            return element;
        };
        protoOf(AdaptiveMeshGenerator$structuredFill$$inlined$groupingBy$1).keyOf_d1fr09_k$ = function (element) {
            return this.keyOf_qdhuon_k$(element);
        };
        function AdaptiveMeshGenerator$bridgeHoles$lambda($points) {
            return function (a, b) {
                var iterator = b.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$();
                var it = iterator.next_20eer_k$();
                var maxValue = $points.get_c1px32_k$(it).x_1;
                while (iterator.hasNext_bitz1p_k$()) {
                    var it_0 = iterator.next_20eer_k$();
                    var v = $points.get_c1px32_k$(it_0).x_1;
                    var a_0 = maxValue;
                    maxValue = Math.max(a_0, v);
                }
                var tmp = maxValue;
                var iterator_0 = a.iterator_jk1svi_k$();
                if (!iterator_0.hasNext_bitz1p_k$())
                    throw NoSuchElementException_init_$Create$();
                var it_1 = iterator_0.next_20eer_k$();
                var maxValue_0 = $points.get_c1px32_k$(it_1).x_1;
                while (iterator_0.hasNext_bitz1p_k$()) {
                    var it_2 = iterator_0.next_20eer_k$();
                    var v_0 = $points.get_c1px32_k$(it_2).x_1;
                    var a_1 = maxValue_0;
                    maxValue_0 = Math.max(a_1, v_0);
                }
                var tmp$ret$6 = maxValue_0;
                return compareValues(tmp, tmp$ret$6);
            };
        }
        function AdaptiveMeshGenerator$bridgeHoles$lambda_0($a, $points) {
            return function (a, b) {
                var tmp = distanceSquared($a, $points.get_c1px32_k$(a));
                var tmp$ret$2 = distanceSquared($a, $points.get_c1px32_k$(b));
                return compareValues(tmp, tmp$ret$2);
            };
        }
        function samplePeriodicBezier$direction(from, to) {
            var tmp0 = to.x_1 - from.x_1;
            var y = to.y_1 - from.y_1;
            var tmp$ret$0 = hypot(tmp0, y);
            var length = coerceAtLeast_0(tmp$ret$0, 1.0E-8);
            return new Point((to.x_1 - from.x_1) / length, (to.y_1 - from.y_1) / length);
        }
        function AdaptiveMeshGenerator$triangulateDomain$lambda($boundaryVertexCount, $chordFreeVertices) {
            return function (it) {
                return it < $boundaryVertexCount && ($chordFreeVertices == null || $chordFreeVertices[it]);
            };
        }
        function AdaptiveMeshGenerator$triangulateDomain$$inlined$groupingBy$1($this) {
            this.$this_1 = $this;
        }
        protoOf(AdaptiveMeshGenerator$triangulateDomain$$inlined$groupingBy$1).sourceIterator_2zqxcn_k$ = function () {
            return this.$this_1.iterator_jk1svi_k$();
        };
        protoOf(AdaptiveMeshGenerator$triangulateDomain$$inlined$groupingBy$1).keyOf_qdhuon_k$ = function (element) {
            return element;
        };
        protoOf(AdaptiveMeshGenerator$triangulateDomain$$inlined$groupingBy$1).keyOf_d1fr09_k$ = function (element) {
            return this.keyOf_qdhuon_k$(element);
        };
        function AdaptiveMeshGenerator$splitOverlongInternalEdges$lambda(triangle) {
            return asSequence(triangleEdges(triangle));
        }
        function AdaptiveMeshGenerator$splitOverlongInternalEdges$lambda_0($protectedEdges) {
            return function (edge) {
                return !$protectedEdges.contains_aljjnj_k$(edge);
            };
        }
        function AdaptiveMeshGenerator$splitBoundaryDiagonals$lambda(it) {
            return asSequence(triangleEdges(it));
        }
        function AdaptiveMeshGenerator$relaxToConstrainedDelaunay$lambda(it) {
            return false;
        }
        function sampleGradedPoisson$key(x, y) {
            return bitwiseXor(shiftLeft(fromInt(x), 32), bitwiseAnd(fromInt(y), new Long(-1, 0)));
        }
        function AdaptiveMeshGenerator$sampleGradedPoisson$lambda(a, b) {
            var tmp = a.radius_1;
            var tmp$ret$2 = b.radius_1;
            return compareValues(tmp, tmp$ret$2);
        }
        function AdaptiveMeshGenerator$sampleGradedPoisson$lambda_0($this) {
            return function (a, b) {
                var previousCompare = $this.compare(a, b);
                var tmp;
                if (!(previousCompare === 0)) {
                    tmp = previousCompare;
                }
                else {
                    var tmp_0 = a.priority_1;
                    var tmp$ret$2 = b.priority_1;
                    tmp = compareValues(tmp_0, tmp$ret$2);
                }
                return tmp;
            };
        }
        function AdaptiveMeshGenerator() {
            this.FILTER_PASSES_1 = 2;
            this.FILTER_MAX_OFFSET_1 = 0.55;
            this.CURVE_CHORD_ERROR_1 = 0.85;
            this.MAX_CONTOUR_FAN_1 = 4;
            this.POISSON_RIM_TOLERANCE_1 = 0.8;
            this.SQRT3_2__1 = 0.8660254037844386;
            this.FAN_REPAIR_PASSES_1 = 3;
            this.CORNER_TURN_1 = 1.2;
            this.MAX_CURVE_DENSITY_1 = 12.0;
            this.MAX_BOUNDARY_POINTS_PER_LOOP_1 = 480;
            this.MAX_QUALITY_REFINEMENT_POINTS_1 = 512;
            this.MAX_INTERIOR_SAMPLES_1 = 1200;
            this.MAX_INTERNAL_EDGE_FACTOR_1 = 1.72;
        }
        protoOf(AdaptiveMeshGenerator).generate_3vrhsf_k$ = function (width, height, rgba, alphaThreshold, spacing, interiorSpacing, outerMargin, edgeMode, edgeWidth, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unitScale, detail, wrap) {
            var tmp;
            var tmp_0;
            var tmp_1;
            var tmp_2;
            var tmp_3;
            var tmp_4;
            if (width <= 0 || height <= 0) {
                tmp_4 = true;
            }
            else {
                var this_0 = fromInt(width);
                var this_1 = multiply(this_0, fromInt(height));
                var tmp$ret$3 = multiply(this_1, fromInt(4));
                tmp_4 = compare(tmp$ret$3, fromInt(rgba.length)) > 0;
            }
            if (tmp_4) {
                tmp_3 = true;
            }
            else {
                tmp_3 = !isFinite(spacing);
            }
            if (tmp_3) {
                tmp_2 = true;
            }
            else {
                tmp_2 = !isFinite(interiorSpacing);
            }
            if (tmp_2) {
                tmp_1 = true;
            }
            else {
                tmp_1 = !isFinite(outerMargin);
            }
            if (tmp_1) {
                tmp_0 = true;
            }
            else {
                tmp_0 = !isFinite(edgeWidth);
            }
            if (tmp_0) {
                tmp = true;
            }
            else {
                tmp = edgeWidth < 0.0;
            }
            if (tmp)
                return null;
            var traceDetail = isFinite(detail) && detail > 1.0 ? detail : 1.0;
            var tmp0_safe_receiver = MeshResolution_instance.reduce_harxjw_k$(width, height, rgba, traceDetail > 1.0 ? unitScale / traceDetail : unitScale);
            if (tmp0_safe_receiver == null)
                null;
            else {
                var unit = unitScale / tmp0_safe_receiver.scale_1;
                var tmp0_safe_receiver_0 = working(AdaptiveMeshGenerator_instance, tmp0_safe_receiver.width_1, tmp0_safe_receiver.height_1, tmp0_safe_receiver.rgba_1, alphaThreshold, spacing * unit, interiorSpacing * unit, outerMargin * unit, edgeMode, edgeWidth * unit, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unit, MeshWrap_getInstance().radius_skxq5c_k$(wrap, unit));
                return tmp0_safe_receiver_0 == null ? null : scaledBy(AdaptiveMeshGenerator_instance, tmp0_safe_receiver_0, tmp0_safe_receiver.scale_1);
            }
            var tmp_5;
            if (traceDetail > 1.0) {
                tmp_5 = Math.max(1.0, unitScale);
            }
            else {
                tmp_5 = 1.0;
            }
            var unit_0 = tmp_5;
            return working(this, width, height, rgba, alphaThreshold, spacing * unit_0, interiorSpacing * unit_0, outerMargin * unit_0, edgeMode, edgeWidth * unit_0, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unit_0, MeshWrap_getInstance().radius_skxq5c_k$(wrap, unit_0));
        };
        protoOf(AdaptiveMeshGenerator).generate$default_jgojso_k$ = function (width, height, rgba, alphaThreshold, spacing, interiorSpacing, outerMargin, edgeMode, edgeWidth, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unitScale, detail, wrap, $super) {
            interiorSpacing = interiorSpacing === VOID ? spacing * 1.35 : interiorSpacing;
            var tmp;
            if (outerMargin === VOID) {
                var b = spacing * 0.1;
                var b_0 = Math.max(0.8, b);
                tmp = Math.min(2.75, b_0);
            }
            else {
                tmp = outerMargin;
            }
            outerMargin = tmp;
            edgeMode = edgeMode === VOID ? MeshEdgeMode_SINGLE_getInstance() : edgeMode;
            edgeWidth = edgeWidth === VOID ? 10.0 : edgeWidth;
            fillAlgorithm = fillAlgorithm === VOID ? MeshFillAlgorithm_GRADED_POISSON_getInstance() : fillAlgorithm;
            suppressBoundaryDiagonals = suppressBoundaryDiagonals === VOID ? false : suppressBoundaryDiagonals;
            fillParameters = fillParameters === VOID ? new MeshFillParameters() : fillParameters;
            unitScale = unitScale === VOID ? 1.0 : unitScale;
            detail = detail === VOID ? 1.0 : detail;
            wrap = wrap === VOID ? 0.0 : wrap;
            return $super === VOID ? this.generate_3vrhsf_k$(width, height, rgba, alphaThreshold, spacing, interiorSpacing, outerMargin, edgeMode, edgeWidth, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unitScale, detail, wrap) : $super.generate_3vrhsf_k$.call(this, width, height, rgba, alphaThreshold, spacing, interiorSpacing, outerMargin, edgeMode, edgeWidth, fillAlgorithm, suppressBoundaryDiagonals, fillParameters, unitScale, detail, wrap);
        };
        var AdaptiveMeshGenerator_instance;
        function AdaptiveMeshGenerator_getInstance() {
            return AdaptiveMeshGenerator_instance;
        }
        function Result_0(rgba, hardThreshold, opaquePixels) {
            this.rgba_1 = rgba;
            this.hardThreshold_1 = hardThreshold;
            this.opaquePixels_1 = opaquePixels;
        }
        protoOf(Result_0).toString = function () {
            return 'Result(rgba=' + toString(this.rgba_1) + ', hardThreshold=' + this.hardThreshold_1 + ', opaquePixels=' + this.opaquePixels_1 + ')';
        };
        protoOf(Result_0).hashCode = function () {
            var result = hashCode(this.rgba_1);
            result = imul(result, 31) + this.hardThreshold_1 | 0;
            result = imul(result, 31) + this.opaquePixels_1 | 0;
            return result;
        };
        protoOf(Result_0).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Result_0))
                return false;
            if (!equals(this.rgba_1, other.rgba_1))
                return false;
            if (!(this.hardThreshold_1 === other.hardThreshold_1))
                return false;
            if (!(this.opaquePixels_1 === other.opaquePixels_1))
                return false;
            return true;
        };
        function process$sourceAlpha($rgba, $width, x, y) {
            return $rgba[imul(imul(y, $width) + x | 0, 4) + 3 | 0] & 255;
        }
        function AlphaEdgePreprocessor() {
        }
        protoOf(AlphaEdgePreprocessor).process_qf7m5l_k$ = function (width, height, rgba, minimumThreshold) {
            if (width <= 0 || height <= 0)
                return null;
            var pixelCount = imul(width, height);
            var horizontal = new Int8Array(pixelCount);
            var blurred = new Int8Array(pixelCount);
            var inductionVariable = 0;
            if (inductionVariable < height)
                do {
                    var y = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < width)
                        do {
                            var x = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var b = x - 1 | 0;
                            var tmp$ret$0 = Math.max(0, b);
                            var left = process$sourceAlpha(rgba, width, tmp$ret$0, y);
                            var center = process$sourceAlpha(rgba, width, x, y);
                            var right = process$sourceAlpha(rgba, width, coerceAtMost(x + 1 | 0, width - 1 | 0), y);
                            horizontal[imul(y, width) + x | 0] = toByte((((left + imul(center, 2) | 0) + right | 0) + 2 | 0) / 4 | 0);
                        } while (inductionVariable_0 < width);
                } while (inductionVariable < height);
            var histogram = new Int32Array(256);
            var nonzero = 0;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < height)
                do {
                    var y_0 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var b_0 = y_0 - 1 | 0;
                    var top = Math.max(0, b_0);
                    var bottom = coerceAtMost(y_0 + 1 | 0, height - 1 | 0);
                    var inductionVariable_2 = 0;
                    if (inductionVariable_2 < width)
                        do {
                            var x_0 = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var value = ((((horizontal[imul(top, width) + x_0 | 0] & 255) + imul(horizontal[imul(y_0, width) + x_0 | 0] & 255, 2) | 0) + (horizontal[imul(bottom, width) + x_0 | 0] & 255) | 0) + 2 | 0) / 4 | 0;
                            blurred[imul(y_0, width) + x_0 | 0] = toByte(value);
                            if (value > 0) {
                                histogram[value] = histogram[value] + 1 | 0;
                                nonzero = nonzero + 1 | 0;
                            }
                        } while (inductionVariable_2 < width);
                } while (inductionVariable_1 < height);
            if (nonzero === 0)
                return null;
            var x_1 = nonzero * 0.95;
            var tmp$ret$2 = Math.ceil(x_1);
            var percentileRank = coerceAtLeast(numberToInt(tmp$ret$2), 1);
            var cumulative = 0;
            var percentile95 = 255;
            var inductionVariable_3 = 1;
            if (inductionVariable_3 <= 255)
                $l$loop: do {
                    var alpha = inductionVariable_3;
                    inductionVariable_3 = inductionVariable_3 + 1 | 0;
                    cumulative = cumulative + histogram[alpha] | 0;
                    if (cumulative >= percentileRank) {
                        percentile95 = alpha;
                        break $l$loop;
                    }
                } while (inductionVariable_3 <= 255);
            var tmp0 = coerceIn(minimumThreshold, 1, 255);
            var b_1 = numberToInt(percentile95 * 0.45 + 0.5);
            var hardThreshold = Math.max(tmp0, b_1);
            var binaryRgba = new Int8Array(imul(pixelCount, 4));
            var opaquePixels = 0;
            var inductionVariable_4 = 0;
            if (inductionVariable_4 < pixelCount)
                do {
                    var index = inductionVariable_4;
                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                    if ((blurred[index] & 255) >= hardThreshold) {
                        binaryRgba[imul(index, 4) + 3 | 0] = -1;
                        opaquePixels = opaquePixels + 1 | 0;
                    }
                } while (inductionVariable_4 < pixelCount);
            if (opaquePixels === 0)
                return null;
            return new Result_0(binaryRgba, hardThreshold, opaquePixels);
        };
        var AlphaEdgePreprocessor_instance;
        function AlphaEdgePreprocessor_getInstance() {
            return AlphaEdgePreprocessor_instance;
        }
        function ReducedAlpha(width, height, rgba, scale) {
            this.width_1 = width;
            this.height_1 = height;
            this.rgba_1 = rgba;
            this.scale_1 = scale;
        }
        function reduce$spans(factor, working, source) {
            var this_0 = new Int32Array(imul(working + 1 | 0, 2));
            var inductionVariable = 0;
            if (inductionVariable < working)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var x = i * factor;
                    var tmp$ret$2 = Math.floor(x);
                    var first = coerceIn(numberToInt(tmp$ret$2), 0, source - 1 | 0);
                    var x_0 = (i + 1 | 0) * factor;
                    var tmp$ret$3 = Math.ceil(x_0);
                    var end = coerceIn(numberToInt(tmp$ret$3), first + 1 | 0, source);
                    this_0[imul(i, 2)] = first;
                    this_0[imul(i, 2) + 1 | 0] = end;
                } while (inductionVariable < working);
            return this_0;
        }
        function MeshResolution() {
            this.REFERENCE_SIDE_1 = 2048;
            this.MIN_REDUCTION_1 = 1.05;
            this.MAX_DETAIL_1 = 4.0;
            this.MAX_WORKING_PIXELS_1 = 1048576;
        }
        protoOf(MeshResolution).reduce_harxjw_k$ = function (width, height, rgba, scale) {
            if (!isFinite(scale) || scale < 1.05 || width <= 0 || height <= 0)
                return null;
            var factor = scale;
            var x = width / factor;
            var tmp$ret$0 = Math.ceil(x);
            var b = numberToInt(tmp$ret$0);
            var reducedWidth = Math.max(1, b);
            var x_0 = height / factor;
            var tmp$ret$2 = Math.ceil(x_0);
            var b_0 = numberToInt(tmp$ret$2);
            var reducedHeight = Math.max(1, b_0);
            var columns = reduce$spans(factor, reducedWidth, width);
            var rows = reduce$spans(factor, reducedHeight, height);
            var horizontal = new Int8Array(imul(reducedWidth, height));
            var inductionVariable = 0;
            if (inductionVariable < height)
                do {
                    var y = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var row = imul(y, width);
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < reducedWidth)
                        do {
                            var x_1 = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var peak = 0;
                            var inductionVariable_1 = columns[imul(x_1, 2)];
                            var last = columns[imul(x_1, 2) + 1 | 0];
                            if (inductionVariable_1 < last)
                                $l$loop: do {
                                    var sx = inductionVariable_1;
                                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                    var alpha = rgba[imul(row + sx | 0, 4) + 3 | 0] & 255;
                                    if (alpha > peak) {
                                        peak = alpha;
                                        if (peak === 255)
                                            break $l$loop;
                                    }
                                } while (inductionVariable_1 < last);
                            horizontal[imul(y, reducedWidth) + x_1 | 0] = toByte(peak);
                        } while (inductionVariable_0 < reducedWidth);
                } while (inductionVariable < height);
            var reduced = new Int8Array(imul(imul(reducedWidth, reducedHeight), 4));
            var inductionVariable_2 = 0;
            if (inductionVariable_2 < reducedHeight)
                do {
                    var y_0 = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    var first = rows[imul(y_0, 2)];
                    var end = rows[imul(y_0, 2) + 1 | 0];
                    var inductionVariable_3 = 0;
                    if (inductionVariable_3 < reducedWidth)
                        do {
                            var x_2 = inductionVariable_3;
                            inductionVariable_3 = inductionVariable_3 + 1 | 0;
                            var peak_0 = 0;
                            var inductionVariable_4 = first;
                            if (inductionVariable_4 < end)
                                $l$loop_0: do {
                                    var sy = inductionVariable_4;
                                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                                    var alpha_0 = horizontal[imul(sy, reducedWidth) + x_2 | 0] & 255;
                                    if (alpha_0 > peak_0) {
                                        peak_0 = alpha_0;
                                        if (peak_0 === 255)
                                            break $l$loop_0;
                                    }
                                } while (inductionVariable_4 < end);
                            reduced[imul(imul(y_0, reducedWidth) + x_2 | 0, 4) + 3 | 0] = toByte(peak_0);
                        } while (inductionVariable_3 < reducedWidth);
                } while (inductionVariable_2 < reducedHeight);
            return new ReducedAlpha(reducedWidth, reducedHeight, reduced, factor);
        };
        var MeshResolution_instance;
        function MeshResolution_getInstance() {
            return MeshResolution_instance;
        }
        function intersection($this, f, p, q) {
            return (f[q] + q * q - (f[p] + p * p)) / (2.0 * (q - p | 0));
        }
        function MeshWrap() {
            MeshWrap_instance = this;
            this.range_1 = rangeTo(0.0, 64.0);
            this.INF_1 = 536870911;
        }
        protoOf(MeshWrap).radius_skxq5c_k$ = function (wrap, unit) {
            return !isFinite(wrap) || wrap <= 0.0 ? 0.0 : coerceAtMost_0(wrap, this.range_1.get_endInclusive_r07xpi_k$()) * unit / 2.0;
        };
        protoOf(MeshWrap).close_kdh6em_k$ = function (width, height, rgba, radius) {
            if (!(radius >= 0.5) || width <= 0 || height <= 0)
                return false;
            var tmp$ret$0 = Math.ceil(radius);
            var pad = numberToInt(tmp$ret$0) + 1 | 0;
            var w = width + imul(pad, 2) | 0;
            var h = height + imul(pad, 2) | 0;
            var mask = booleanArray(imul(w, h));
            var any = false;
            var inductionVariable = 0;
            if (inductionVariable < height)
                do {
                    var y = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var row = imul(y + pad | 0, w) + pad | 0;
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < width)
                        do {
                            var x = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            if (!(rgba[imul(imul(y, width) + x | 0, 4) + 3 | 0] === 0)) {
                                mask[row + x | 0] = true;
                                any = true;
                            }
                        } while (inductionVariable_0 < width);
                } while (inductionVariable < height);
            if (!any)
                return false;
            var limit = radius * radius;
            var toMask = this.squaredDistance_tnqrzu_k$(w, h, mask);
            var tmp = 0;
            var tmp_0 = imul(w, h);
            var tmp_1 = booleanArray(tmp_0);
            while (tmp < tmp_0) {
                var tmp_2 = tmp;
                tmp_1[tmp_2] = toMask[tmp_2] > limit;
                tmp = tmp + 1 | 0;
            }
            var outside = tmp_1;
            var toOutside = this.squaredDistance_tnqrzu_k$(w, h, outside);
            var changed = false;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < height)
                do {
                    var y_0 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var row_0 = imul(y_0 + pad | 0, w) + pad | 0;
                    var inductionVariable_2 = 0;
                    if (inductionVariable_2 < width)
                        do {
                            var x_0 = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var offset = imul(imul(y_0, width) + x_0 | 0, 4) + 3 | 0;
                            if (rgba[offset] === 0 && toOutside[row_0 + x_0 | 0] > limit) {
                                rgba[offset] = -1;
                                changed = true;
                            }
                        } while (inductionVariable_2 < width);
                } while (inductionVariable_1 < height);
            return changed;
        };
        protoOf(MeshWrap).squaredDistance_tnqrzu_k$ = function (width, height, feature) {
            var out = new Int32Array(imul(width, height));
            var inductionVariable = 0;
            if (inductionVariable < width)
                do {
                    var x = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var last = -1;
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < height)
                        do {
                            var y = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var i = imul(y, width) + x | 0;
                            if (feature[i])
                                last = y;
                            out[i] = last < 0 ? 536870911 : y - last | 0;
                        } while (inductionVariable_0 < height);
                    last = -1;
                    var inductionVariable_1 = height - 1 | 0;
                    if (0 <= inductionVariable_1)
                        do {
                            var y_0 = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + -1 | 0;
                            var i_0 = imul(y_0, width) + x | 0;
                            if (feature[i_0])
                                last = y_0;
                            if (last >= 0 && (last - y_0 | 0) < out[i_0]) {
                                out[i_0] = last - y_0 | 0;
                            }
                        } while (0 <= inductionVariable_1);
                    var inductionVariable_2 = 0;
                    if (inductionVariable_2 < height)
                        do {
                            var y_1 = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var i_1 = imul(y_1, width) + x | 0;
                            var d = out[i_1];
                            out[i_1] = d >= 536870911 ? 536870911 : imul(d, d);
                        } while (inductionVariable_2 < height);
                } while (inductionVariable < width);
            var f = new Int32Array(width);
            var v = new Int32Array(width);
            var z = new Float64Array(width + 1 | 0);
            var inductionVariable_3 = 0;
            if (inductionVariable_3 < height)
                $l$loop_2: do {
                    var y_2 = inductionVariable_3;
                    inductionVariable_3 = inductionVariable_3 + 1 | 0;
                    var row = imul(y_2, width);
                    var inductionVariable_4 = 0;
                    if (inductionVariable_4 < width)
                        do {
                            var x_0 = inductionVariable_4;
                            inductionVariable_4 = inductionVariable_4 + 1 | 0;
                            f[x_0] = out[row + x_0 | 0];
                        } while (inductionVariable_4 < width);
                    var k = -1;
                    var inductionVariable_5 = 0;
                    if (inductionVariable_5 < width)
                        $l$loop_0: do {
                            var q = inductionVariable_5;
                            inductionVariable_5 = inductionVariable_5 + 1 | 0;
                            if (f[q] >= 536870911)
                                continue $l$loop_0;
                            if (k < 0) {
                                k = 0;
                                v[0] = q;
                                z[0] = -Infinity;
                                z[1] = Infinity;
                                continue $l$loop_0;
                            }
                            var s = intersection(this, f, v[k], q);
                            $l$loop_1: while (s <= z[k]) {
                                k = k - 1 | 0;
                                if (k < 0)
                                    break $l$loop_1;
                                s = intersection(this, f, v[k], q);
                            }
                            if (k < 0) {
                                k = 0;
                                v[0] = q;
                                z[0] = -Infinity;
                            }
                            else {
                                k = k + 1 | 0;
                                v[k] = q;
                                z[k] = s;
                            }
                            z[k + 1 | 0] = Infinity;
                        } while (inductionVariable_5 < width);
                    if (k < 0)
                        continue $l$loop_2;
                    var j = 0;
                    var inductionVariable_6 = 0;
                    if (inductionVariable_6 < width)
                        do {
                            var q_0 = inductionVariable_6;
                            inductionVariable_6 = inductionVariable_6 + 1 | 0;
                            while (z[j + 1 | 0] < q_0) {
                                j = j + 1 | 0;
                            }
                            var dx = q_0 - v[j] | 0;
                            var tmp = row + q_0 | 0;
                            var b = imul(dx, dx) + f[v[j]] | 0;
                            var tmp$ret$0 = Math.max(0, b);
                            out[tmp] = coerceAtMost(tmp$ret$0, 536870911);
                        } while (inductionVariable_6 < width);
                } while (inductionVariable_3 < height);
            return out;
        };
        var MeshWrap_instance;
        function MeshWrap_getInstance() {
            if (MeshWrap_instance == null)
                new MeshWrap();
            return MeshWrap_instance;
        }
        var MeshFillAlgorithm_GRADED_POISSON_instance;
        var MeshFillAlgorithm_ADAPTIVE_QUADTREE_instance;
        var MeshFillAlgorithm_SIMPLE_TRIANGLES_instance;
        var MeshFillAlgorithm_TRIANGLE_FRACTAL_instance;
        var MeshFillAlgorithm_CONTOUR_PAVING_instance;
        function values() {
            return [MeshFillAlgorithm_GRADED_POISSON_getInstance(), MeshFillAlgorithm_ADAPTIVE_QUADTREE_getInstance(), MeshFillAlgorithm_SIMPLE_TRIANGLES_getInstance(), MeshFillAlgorithm_TRIANGLE_FRACTAL_getInstance(), MeshFillAlgorithm_CONTOUR_PAVING_getInstance()];
        }
        function get_entries() {
            if ($ENTRIES == null)
                $ENTRIES = enumEntries(values());
            return $ENTRIES;
        }
        var MeshFillAlgorithm_entriesInitialized;
        function MeshFillAlgorithm_initEntries() {
            if (MeshFillAlgorithm_entriesInitialized)
                return Unit_instance;
            MeshFillAlgorithm_entriesInitialized = true;
            MeshFillAlgorithm_GRADED_POISSON_instance = new MeshFillAlgorithm('GRADED_POISSON', 0);
            MeshFillAlgorithm_ADAPTIVE_QUADTREE_instance = new MeshFillAlgorithm('ADAPTIVE_QUADTREE', 1);
            MeshFillAlgorithm_SIMPLE_TRIANGLES_instance = new MeshFillAlgorithm('SIMPLE_TRIANGLES', 2);
            MeshFillAlgorithm_TRIANGLE_FRACTAL_instance = new MeshFillAlgorithm('TRIANGLE_FRACTAL', 3);
            MeshFillAlgorithm_CONTOUR_PAVING_instance = new MeshFillAlgorithm('CONTOUR_PAVING', 4);
        }
        var $ENTRIES;
        function MeshFillAlgorithm(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        var MeshEdgeMode_SINGLE_instance;
        var MeshEdgeMode_DOUBLE_instance;
        var MeshEdgeMode_TRIPLE_instance;
        function values_0() {
            return [MeshEdgeMode_SINGLE_getInstance(), MeshEdgeMode_DOUBLE_getInstance(), MeshEdgeMode_TRIPLE_getInstance()];
        }
        function get_entries_0() {
            if ($ENTRIES_0 == null)
                $ENTRIES_0 = enumEntries(values_0());
            return $ENTRIES_0;
        }
        var MeshEdgeMode_entriesInitialized;
        function MeshEdgeMode_initEntries() {
            if (MeshEdgeMode_entriesInitialized)
                return Unit_instance;
            MeshEdgeMode_entriesInitialized = true;
            MeshEdgeMode_SINGLE_instance = new MeshEdgeMode('SINGLE', 0);
            MeshEdgeMode_DOUBLE_instance = new MeshEdgeMode('DOUBLE', 1);
            MeshEdgeMode_TRIPLE_instance = new MeshEdgeMode('TRIPLE', 2);
        }
        var $ENTRIES_0;
        function MeshEdgeMode(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        function Companion() {
        }
        var Companion_instance;
        function Companion_getInstance() {
            return Companion_instance;
        }
        function PoissonFillParameters(edgeRatio, gradation, jitter) {
            edgeRatio = edgeRatio === VOID ? 2.0 : edgeRatio;
            gradation = gradation === VOID ? 1.0 : gradation;
            jitter = jitter === VOID ? 0.45 : jitter;
            this.edgeRatio_1 = edgeRatio;
            this.gradation_1 = gradation;
            this.jitter_1 = jitter;
        }
        protoOf(PoissonFillParameters).toString = function () {
            return 'PoissonFillParameters(edgeRatio=' + this.edgeRatio_1 + ', gradation=' + this.gradation_1 + ', jitter=' + this.jitter_1 + ')';
        };
        protoOf(PoissonFillParameters).hashCode = function () {
            var result = getNumberHashCode(this.edgeRatio_1);
            result = imul(result, 31) + getNumberHashCode(this.gradation_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.jitter_1) | 0;
            return result;
        };
        protoOf(PoissonFillParameters).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof PoissonFillParameters))
                return false;
            if (!equals(this.edgeRatio_1, other.edgeRatio_1))
                return false;
            if (!equals(this.gradation_1, other.gradation_1))
                return false;
            if (!equals(this.jitter_1, other.jitter_1))
                return false;
            return true;
        };
        function Companion_0() {
        }
        var Companion_instance_0;
        function Companion_getInstance_0() {
            return Companion_instance_0;
        }
        function LatticeFillParameters(edgeRatio, gradation, angle) {
            edgeRatio = edgeRatio === VOID ? 2.0 : edgeRatio;
            gradation = gradation === VOID ? 1.0 : gradation;
            angle = angle === VOID ? 0.0 : angle;
            this.edgeRatio_1 = edgeRatio;
            this.gradation_1 = gradation;
            this.angle_1 = angle;
        }
        protoOf(LatticeFillParameters).toString = function () {
            return 'LatticeFillParameters(edgeRatio=' + this.edgeRatio_1 + ', gradation=' + this.gradation_1 + ', angle=' + this.angle_1 + ')';
        };
        protoOf(LatticeFillParameters).hashCode = function () {
            var result = getNumberHashCode(this.edgeRatio_1);
            result = imul(result, 31) + getNumberHashCode(this.gradation_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.angle_1) | 0;
            return result;
        };
        protoOf(LatticeFillParameters).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof LatticeFillParameters))
                return false;
            if (!equals(this.edgeRatio_1, other.edgeRatio_1))
                return false;
            if (!equals(this.gradation_1, other.gradation_1))
                return false;
            if (!equals(this.angle_1, other.angle_1))
                return false;
            return true;
        };
        function Companion_1() {
        }
        var Companion_instance_1;
        function Companion_getInstance_1() {
            return Companion_instance_1;
        }
        function PavingFillParameters(edgeRatio, gradation, maxRows) {
            edgeRatio = edgeRatio === VOID ? 2.0 : edgeRatio;
            gradation = gradation === VOID ? 1.0 : gradation;
            maxRows = maxRows === VOID ? 12 : maxRows;
            this.edgeRatio_1 = edgeRatio;
            this.gradation_1 = gradation;
            this.maxRows_1 = maxRows;
        }
        protoOf(PavingFillParameters).toString = function () {
            return 'PavingFillParameters(edgeRatio=' + this.edgeRatio_1 + ', gradation=' + this.gradation_1 + ', maxRows=' + this.maxRows_1 + ')';
        };
        protoOf(PavingFillParameters).hashCode = function () {
            var result = getNumberHashCode(this.edgeRatio_1);
            result = imul(result, 31) + getNumberHashCode(this.gradation_1) | 0;
            result = imul(result, 31) + this.maxRows_1 | 0;
            return result;
        };
        protoOf(PavingFillParameters).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof PavingFillParameters))
                return false;
            if (!equals(this.edgeRatio_1, other.edgeRatio_1))
                return false;
            if (!equals(this.gradation_1, other.gradation_1))
                return false;
            if (!(this.maxRows_1 === other.maxRows_1))
                return false;
            return true;
        };
        function MeshFillRanges() {
            MeshFillRanges_instance = this;
            this.edgeRatio_1 = rangeTo(1.0, 4.0);
            this.gradation_1 = rangeTo(0.25, 4.0);
            this.jitter_1 = rangeTo(0.0, 1.0);
            this.angle_1 = rangeTo(0.0, 90.0);
            this.maxRows_1 = numberRangeToNumber(0, 24);
        }
        var MeshFillRanges_instance;
        function MeshFillRanges_getInstance() {
            if (MeshFillRanges_instance == null)
                new MeshFillRanges();
            return MeshFillRanges_instance;
        }
        function Companion_2() {
        }
        var Companion_instance_2;
        function Companion_getInstance_2() {
            return Companion_instance_2;
        }
        function MeshFillParameters(poisson, quadtree, fractal, paving) {
            poisson = poisson === VOID ? new PoissonFillParameters() : poisson;
            quadtree = quadtree === VOID ? new LatticeFillParameters() : quadtree;
            fractal = fractal === VOID ? new LatticeFillParameters(VOID, 2.0) : fractal;
            paving = paving === VOID ? new PavingFillParameters() : paving;
            this.poisson_1 = poisson;
            this.quadtree_1 = quadtree;
            this.fractal_1 = fractal;
            this.paving_1 = paving;
        }
        protoOf(MeshFillParameters).toString = function () {
            return 'MeshFillParameters(poisson=' + this.poisson_1.toString() + ', quadtree=' + this.quadtree_1.toString() + ', fractal=' + this.fractal_1.toString() + ', paving=' + this.paving_1.toString() + ')';
        };
        protoOf(MeshFillParameters).hashCode = function () {
            var result = this.poisson_1.hashCode();
            result = imul(result, 31) + this.quadtree_1.hashCode() | 0;
            result = imul(result, 31) + this.fractal_1.hashCode() | 0;
            result = imul(result, 31) + this.paving_1.hashCode() | 0;
            return result;
        };
        protoOf(MeshFillParameters).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof MeshFillParameters))
                return false;
            if (!this.poisson_1.equals(other.poisson_1))
                return false;
            if (!this.quadtree_1.equals(other.quadtree_1))
                return false;
            if (!this.fractal_1.equals(other.fractal_1))
                return false;
            if (!this.paving_1.equals(other.paving_1))
                return false;
            return true;
        };
        function MeshFillAlgorithm_GRADED_POISSON_getInstance() {
            MeshFillAlgorithm_initEntries();
            return MeshFillAlgorithm_GRADED_POISSON_instance;
        }
        function MeshFillAlgorithm_ADAPTIVE_QUADTREE_getInstance() {
            MeshFillAlgorithm_initEntries();
            return MeshFillAlgorithm_ADAPTIVE_QUADTREE_instance;
        }
        function MeshFillAlgorithm_SIMPLE_TRIANGLES_getInstance() {
            MeshFillAlgorithm_initEntries();
            return MeshFillAlgorithm_SIMPLE_TRIANGLES_instance;
        }
        function MeshFillAlgorithm_TRIANGLE_FRACTAL_getInstance() {
            MeshFillAlgorithm_initEntries();
            return MeshFillAlgorithm_TRIANGLE_FRACTAL_instance;
        }
        function MeshFillAlgorithm_CONTOUR_PAVING_getInstance() {
            MeshFillAlgorithm_initEntries();
            return MeshFillAlgorithm_CONTOUR_PAVING_instance;
        }
        function MeshEdgeMode_SINGLE_getInstance() {
            MeshEdgeMode_initEntries();
            return MeshEdgeMode_SINGLE_instance;
        }
        function MeshEdgeMode_DOUBLE_getInstance() {
            MeshEdgeMode_initEntries();
            return MeshEdgeMode_DOUBLE_instance;
        }
        function MeshEdgeMode_TRIPLE_getInstance() {
            MeshEdgeMode_initEntries();
            return MeshEdgeMode_TRIPLE_instance;
        }
        function smoothNormalsIn($this, nx, ny, region) {
            var count = nx.length;
            var sx = nx.slice();
            var sy = ny.slice();
            var inductionVariable = 0;
            if (inductionVariable < count)
                $l$loop: do {
                    var k = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    if (!region[k])
                        continue $l$loop;
                    var a = ((k - 1 | 0) + count | 0) % count | 0;
                    var b = (k + 1 | 0) % count | 0;
                    var x = nx[a] + nx[k] * 2 + nx[b];
                    var y = ny[a] + ny[k] * 2 + ny[b];
                    var length = hypot(x, y);
                    if (length > 1.0E-9) {
                        sx[k] = x / length;
                        sy[k] = y / length;
                    }
                } while (inductionVariable < count);
            var endIndex = sx.length;
            var tmp = sx;
            arrayCopy(tmp, nx, 0, 0, endIndex);
            var endIndex_0 = sy.length;
            var tmp_0 = sy;
            arrayCopy(tmp_0, ny, 0, 0, endIndex_0);
        }
        function badSamples($this, rows, staggered, ratio) {
            var points = flatten(rows);
            var cursor = { _v: 0 };
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(rows, 10));
            var _iterator__ex2g4s = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp = 0;
                var tmp_0 = item.get_size_woubt6_k$();
                var tmp_1 = new Int32Array(tmp_0);
                while (tmp < tmp_0) {
                    var tmp_2 = tmp;
                    tmp_1[tmp_2] = cursor._v + tmp_2 | 0;
                    tmp = tmp + 1 | 0;
                }
                cursor._v = cursor._v + item.get_size_woubt6_k$() | 0;
                destination.add_utx5q5_k$(tmp_1);
            }
            var ids = destination;
            var sampleOf = new Int32Array(points.get_size_woubt6_k$());
            var inductionVariable = 0;
            var last = rows.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var r = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 0;
                    var last_0 = ids.get_c1px32_k$(r).length - 1 | 0;
                    if (inductionVariable_0 <= last_0)
                        do {
                            var i = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            sampleOf[ids.get_c1px32_k$(r)[i]] = imul(i, 2) + (staggered[r] ? 1 : 0) | 0;
                        } while (inductionVariable_0 <= last_0);
                } while (inductionVariable <= last);
            var folded = LinkedHashSet_init_$Create$();
            var _iterator__ex2g4s_0 = $this.stripTriangles_rmzodi_k$(ids, staggered).iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var t = _iterator__ex2g4s_0.next_20eer_k$();
                var a = points.get_c1px32_k$(t.a_1);
                var b = points.get_c1px32_k$(t.b_1);
                var c = points.get_c1px32_k$(t.c_1);
                var tmp0 = distanceSquared(a, b);
                var tmp0_0 = distanceSquared(b, c);
                var b_0 = distanceSquared(c, a);
                var b_1 = Math.max(tmp0_0, b_0);
                var longest = Math.max(tmp0, b_1);
                var tmp_3 = cross(a, b, c);
                var b_2 = longest * ratio;
                if (tmp_3 <= Math.max(1.0E-8, b_2)) {
                    var element = sampleOf[t.a_1];
                    folded.add_utx5q5_k$(element);
                    var element_0 = sampleOf[t.b_1];
                    folded.add_utx5q5_k$(element_0);
                    var element_1 = sampleOf[t.c_1];
                    folded.add_utx5q5_k$(element_1);
                }
            }
            return folded;
        }
        function build$around(count, samples) {
            var this_0 = booleanArray(count);
            var _iterator__ex2g4s = samples.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var k = _iterator__ex2g4s.next_20eer_k$();
                var inductionVariable = -3;
                if (inductionVariable <= 3)
                    do {
                        var d = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        this_0[(((k + d | 0) % count | 0) + count | 0) % count | 0] = true;
                    } while (inductionVariable <= 3);
            }
            return this_0;
        }
        function EdgeBandBuilder() {
            this.THICKNESS_SHARE_1 = 0.45;
            this.WIDTH_SLOPE_1 = 0.4;
            this.FOLD_ITERATIONS_1 = 16;
            this.FOLD_REACH_1 = 3;
            this.FOLD_SHRINK_1 = 0.75;
            this.SLIVER_RATIO_1 = 0.2;
            this.FOLD_RATIO_1 = 1.0E-4;
            this.MIN_OUTWARD_1 = 2.0;
            this.MIN_OUTWARD_SHARE_1 = 0.3;
            this.NARROW_SCALE_1 = 0.35;
            this.NARROW_FRACTION_1 = 0.3;
        }
        protoOf(EdgeBandBuilder).interleave_sjs30i_k$ = function (stations) {
            var tmp0 = get_indices(stations);
            var destination = ArrayList_init_$Create$();
            var inductionVariable = tmp0.first_1;
            var last = tmp0.last_1;
            if (inductionVariable <= last)
                do {
                    var element = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var i = element;
                    var list = listOf_0([stations.get_c1px32_k$(i), snap(lerp(stations.get_c1px32_k$(i), stations.get_c1px32_k$((i + 1 | 0) % stations.get_size_woubt6_k$() | 0), 0.5))]);
                    addAll(destination, list);
                } while (!(element === last));
            return destination;
        };
        protoOf(EdgeBandBuilder).orientInterleaved_y4fxqo_k$ = function (loop, positive) {
            if (signedAreaTwice(loop) > 0 === positive) {
                var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(loop, 10));
                var _iterator__ex2g4s = loop.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s.next_20eer_k$();
                    var tmp$ret$2 = snap(item);
                    destination.add_utx5q5_k$(tmp$ret$2);
                }
                return destination;
            }
            var reversed = reversed_0(loop);
            var this_0 = plus_0(drop(reversed, 1), first(reversed));
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s_0 = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$5 = snap(item_0);
                destination_0.add_utx5q5_k$(tmp$ret$5);
            }
            return destination_0;
        };
        protoOf(EdgeBandBuilder).stations_q0n09y_k$ = function (loop) {
            var destination = ArrayList_init_$Create$();
            var index = 0;
            var _iterator__ex2g4s = loop.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var _unary__edvuaz = index;
                index = _unary__edvuaz + 1 | 0;
                if ((checkIndexOverflow(_unary__edvuaz) % 2 | 0) === 0) {
                    destination.add_utx5q5_k$(item);
                }
            }
            return destination;
        };
        protoOf(EdgeBandBuilder).rowOffsets_c7y14t_k$ = function (mode, width) {
            var tmp;
            switch (mode.ordinal_1) {
                case 0:
                    tmp = new Float64Array([0.0]);
                    break;
                case 1:
                    tmp = new Float64Array([-width * 0.5, width * 0.5]);
                    break;
                case 2:
                    tmp = new Float64Array([-width, 0.0, width]);
                    break;
                default:
                    noWhenBranchMatchedException();
                    break;
            }
            return tmp;
        };
        protoOf(EdgeBandBuilder).rowStaggered_et5rm9_k$ = function (mode) {
            var tmp;
            switch (mode.ordinal_1) {
                case 0:
                    tmp = booleanArrayOf([false]);
                    break;
                case 1:
                    tmp = booleanArrayOf([false, true]);
                    break;
                case 2:
                    tmp = booleanArrayOf([false, true, false]);
                    break;
                default:
                    noWhenBranchMatchedException();
                    break;
            }
            return tmp;
        };
        protoOf(EdgeBandBuilder).build_hz8kn9_k$ = function (loops, mode, width, neighbors) {
            var tmp;
            if (mode.equals(MeshEdgeMode_SINGLE_getInstance()) || width <= 0.001) {
                tmp = true;
            }
            else {
                var tmp$ret$0;
                $l$block_0: {
                    var tmp_0;
                    if (isInterface(loops, Collection)) {
                        tmp_0 = loops.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (tmp_0) {
                        tmp$ret$0 = false;
                        break $l$block_0;
                    }
                    var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (element.get_size_woubt6_k$() < 6 || !((element.get_size_woubt6_k$() % 2 | 0) === 0)) {
                            tmp$ret$0 = true;
                            break $l$block_0;
                        }
                    }
                    tmp$ret$0 = false;
                }
                tmp = tmp$ret$0;
            }
            if (tmp)
                return null;
            var offsets = this.rowOffsets_c7y14t_k$(mode, width);
            var staggered = this.rowStaggered_et5rm9_k$(mode);
            var outward = -first_0(offsets);
            var inward = last_0(offsets);
            var ownIndex = new SegmentIndex(loops, width);
            var neighborIndex = neighbors.isEmpty_y1axqb_k$() ? null : new SegmentIndex(neighbors, width);
            var result = ArrayList_init_$Create$();
            var _iterator__ex2g4s_0 = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var loop = _iterator__ex2g4s_0.next_20eer_k$();
                var count = loop.get_size_woubt6_k$();
                var _destruct__k2r9zo = this.smoothedNormals$default_5qrp5l_k$(loop);
                var nx = _destruct__k2r9zo.component1_7eebsc_k$();
                var ny = _destruct__k2r9zo.component2_7eebsb_k$();
                var tmp_1 = 0;
                var tmp_2 = new Float64Array(count);
                while (tmp_1 < count) {
                    var tmp_3 = tmp_1;
                    tmp_2[tmp_3] = distance(loop.get_c1px32_k$(tmp_3), loop.get_c1px32_k$((tmp_3 + 1 | 0) % count | 0));
                    tmp_1 = tmp_1 + 1 | 0;
                }
                var arcs = tmp_2;
                var roomIn = new Float64Array(count);
                var roomOut = new Float64Array(count);
                var stationSpacing = sorted_0(arcs).get_c1px32_k$(count / 2 | 0) * 2;
                var b = 0.3 * stationSpacing;
                var b_0 = Math.max(2.0, b);
                var minOutward = Math.min(outward, b_0);
                var tmp_4 = 0;
                var tmp_5 = new Float64Array(count);
                while (tmp_4 < count) {
                    tmp_5[tmp_4] = 1.0;
                    tmp_4 = tmp_4 + 1 | 0;
                }
                var shrink = tmp_5;
                var scale = new Float64Array(count);
                var rows = null;
                var unfolded = null;
                var reach = (outward + inward) / 0.45 * 1.01 + 1.0E-6;
                var inductionVariable = 0;
                if (inductionVariable <= 16)
                    $l$loop: do {
                        var attempt = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var inductionVariable_0 = 0;
                        if (inductionVariable_0 < count)
                            do {
                                var k = inductionVariable_0;
                                inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                var p = loop.get_c1px32_k$(k);
                                roomIn[k] = 0.45 * ownIndex.rayDistance_wtp2i6_k$(p, nx[k], ny[k], reach);
                                var out = 0.45 * ownIndex.rayDistance_wtp2i6_k$(p, -nx[k], -ny[k], reach);
                                if (!(neighborIndex == null)) {
                                    var tmp0 = out;
                                    var b_1 = 0.45 * neighborIndex.rayDistance_wtp2i6_k$(p, -nx[k], -ny[k], reach);
                                    out = Math.min(tmp0, b_1);
                                }
                                roomOut[k] = out;
                            } while (inductionVariable_0 < count);
                        var tmp_6 = 0;
                        var tmp_7 = new Float64Array(count);
                        while (tmp_6 < count) {
                            var tmp_8 = tmp_6;
                            var b_2 = roomOut[tmp_8];
                            var a = Math.min(outward, b_2);
                            tmp_7[tmp_8] = Math.max(a, minOutward) * shrink[tmp_8];
                            tmp_6 = tmp_6 + 1 | 0;
                        }
                        var out_0 = tmp_7;
                        this.minSmooth_pw27yc_k$(out_0, arcs, 0.4);
                        var tmp_9 = 0;
                        var tmp_10 = new Float64Array(count);
                        while (tmp_9 < count) {
                            var tmp_11 = tmp_9;
                            var b_3 = out_0[tmp_11] - roomOut[tmp_11];
                            tmp_10[tmp_11] = Math.max(0.0, b_3);
                            tmp_9 = tmp_9 + 1 | 0;
                        }
                        var shift = tmp_10;
                        var required = shift.slice();
                        this.maxSmooth_lfr7y_k$(shift, arcs, 0.4);
                        var inductionVariable_1 = 0;
                        if (inductionVariable_1 < count)
                            do {
                                var k_0 = inductionVariable_1;
                                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                var tmp0_0 = required[k_0];
                                var tmp0_1 = shift[k_0];
                                var b_4 = roomIn[k_0] - inward;
                                var b_5 = Math.max(0.0, b_4);
                                var b_6 = Math.min(tmp0_1, b_5);
                                shift[k_0] = Math.max(tmp0_0, b_6);
                            } while (inductionVariable_1 < count);
                        var tmp_12 = 0;
                        var tmp_13 = new Float64Array(count);
                        while (tmp_12 < count) {
                            var tmp_14 = tmp_12;
                            var b_7 = (roomIn[tmp_14] - shift[tmp_14]) / inward;
                            var tmp$ret$19 = Math.min(1.0, b_7);
                            tmp_13[tmp_14] = coerceAtLeast_0(tmp$ret$19, 0.0) * shrink[tmp_14];
                            tmp_12 = tmp_12 + 1 | 0;
                        }
                        scale = tmp_13;
                        this.minSmooth_pw27yc_k$(scale, arcs, 0.4 / inward);
                        var this_0 = get_indices_1(offsets);
                        var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                        var inductionVariable_2 = this_0.first_1;
                        var last = this_0.last_1;
                        if (inductionVariable_2 <= last)
                            do {
                                var item = inductionVariable_2;
                                inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                var r = item;
                                var parity = staggered[r] ? 1 : 0;
                                var size = count / 2 | 0;
                                var list = ArrayList_init_$Create$_0(size);
                                var inductionVariable_3 = 0;
                                if (inductionVariable_3 < size)
                                    do {
                                        var index = inductionVariable_3;
                                        inductionVariable_3 = inductionVariable_3 + 1 | 0;
                                        var k_1 = imul(index, 2) + parity | 0;
                                        var offset = offsets[r] < 0 ? offsets[r] / outward * out_0[k_1] : offsets[r] * scale[k_1];
                                        var amount = shift[k_1] + offset;
                                        var tmp$ret$27 = snap(new Point(loop.get_c1px32_k$(k_1).x_1 + nx[k_1] * amount, loop.get_c1px32_k$(k_1).y_1 + ny[k_1] * amount));
                                        list.add_utx5q5_k$(tmp$ret$27);
                                    } while (inductionVariable_3 < size);
                                destination.add_utx5q5_k$(list);
                            } while (!(item === last));
                        var candidate = destination;
                        var folded = badSamples(this, candidate, staggered, 0.2);
                        if (folded.isEmpty_y1axqb_k$()) {
                            rows = candidate;
                            break $l$loop;
                        }
                        var inverted = badSamples(this, candidate, staggered, 1.0E-4);
                        if (inverted.isEmpty_y1axqb_k$())
                            unfolded = candidate;
                        var region = build$around(count, folded);
                        var inductionVariable_4 = 0;
                        if (inductionVariable_4 < 2)
                            do {
                                var index_0 = inductionVariable_4;
                                inductionVariable_4 = inductionVariable_4 + 1 | 0;
                                smoothNormalsIn(EdgeBandBuilder_instance, nx, ny, region);
                            } while (inductionVariable_4 < 2);
                        var tmp_15;
                        if ((attempt % 2 | 0) === 1) {
                            tmp_15 = !inverted.isEmpty_y1axqb_k$();
                        }
                        else {
                            tmp_15 = false;
                        }
                        if (tmp_15) {
                            var narrow = build$around(count, inverted);
                            var inductionVariable_5 = 0;
                            if (inductionVariable_5 < count)
                                do {
                                    var k_2 = inductionVariable_5;
                                    inductionVariable_5 = inductionVariable_5 + 1 | 0;
                                    if (narrow[k_2]) {
                                        shrink[k_2] = shrink[k_2] * 0.75;
                                    }
                                } while (inductionVariable_5 < count);
                        }
                    } while (inductionVariable <= 16);
                var tmp0_elvis_lhs = rows;
                rows = tmp0_elvis_lhs == null ? unfolded : tmp0_elvis_lhs;
                if (rows == null)
                    return null;
                var count_0 = 0;
                var indexedObject = scale;
                var inductionVariable_6 = 0;
                var last_1 = indexedObject.length;
                while (inductionVariable_6 < last_1) {
                    var element_0 = indexedObject[inductionVariable_6];
                    inductionVariable_6 = inductionVariable_6 + 1 | 0;
                    if (element_0 < 0.35) {
                        count_0 = count_0 + 1 | 0;
                    }
                }
                if (count_0 > count * 0.3)
                    return null;
                var element_1 = rows;
                result.add_utx5q5_k$(element_1);
            }
            var inductionVariable_7 = 0;
            var last_2 = offsets.length - 1 | 0;
            if (inductionVariable_7 <= last_2)
                do {
                    var r_0 = inductionVariable_7;
                    inductionVariable_7 = inductionVariable_7 + 1 | 0;
                    var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(result, 10));
                    var _iterator__ex2g4s_1 = result.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                        var item_0 = _iterator__ex2g4s_1.next_20eer_k$();
                        var tmp$ret$36 = item_0.get_c1px32_k$(r_0);
                        destination_0.add_utx5q5_k$(tmp$ret$36);
                    }
                    if (!validDomain(destination_0))
                        return null;
                } while (inductionVariable_7 <= last_2);
            return result;
        };
        protoOf(EdgeBandBuilder).stripTriangles_rmzodi_k$ = function (rows, staggered) {
            var triangles = ArrayList_init_$Create$();
            var inductionVariable = 0;
            var last = get_lastIndex(rows);
            if (inductionVariable < last)
                do {
                    var r = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var n = rows.get_c1px32_k$(r + 1 | 0).length;
                    var tmp = 0;
                    var tmp_0 = new Int32Array(n);
                    while (tmp < n) {
                        var tmp_1 = tmp;
                        tmp_0[tmp_1] = staggered[r] ? ((tmp_1 - 1 | 0) + n | 0) % n | 0 : tmp_1;
                        tmp = tmp + 1 | 0;
                    }
                    var anchors = tmp_0;
                    var elements = this.zipRows_5apa29_k$(rows.get_c1px32_k$(r), rows.get_c1px32_k$(r + 1 | 0), anchors);
                    addAll(triangles, elements);
                } while (inductionVariable < last);
            return triangles;
        };
        protoOf(EdgeBandBuilder).zipRows_5apa29_k$ = function (outer, inner, anchors) {
            var n = outer.length;
            var m = inner.length;
            var triangles = ArrayList_init_$Create$();
            var inductionVariable = 0;
            if (inductionVariable < m)
                do {
                    var j = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var start = anchors[j];
                    var span = (((anchors[(j + 1 | 0) % m | 0] - start | 0) % n | 0) + n | 0) % n | 0;
                    if (span === 0)
                        span = n;
                    var split = start + ((span + 1 | 0) / 2 | 0) | 0;
                    var inductionVariable_0 = start;
                    var last = start + span | 0;
                    if (inductionVariable_0 < last)
                        do {
                            var t = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var apex = t < split ? inner[j] : inner[(j + 1 | 0) % m | 0];
                            var element = new Triangle(outer[t % n | 0], outer[(t + 1 | 0) % n | 0], apex);
                            triangles.add_utx5q5_k$(element);
                        } while (inductionVariable_0 < last);
                    var element_0 = new Triangle(outer[split % n | 0], inner[(j + 1 | 0) % m | 0], inner[j]);
                    triangles.add_utx5q5_k$(element_0);
                } while (inductionVariable < m);
            return triangles;
        };
        protoOf(EdgeBandBuilder).smoothedNormals_3j97ky_k$ = function (loop, passes) {
            var count = loop.get_size_woubt6_k$();
            var tx = { _v: new Float64Array(count) };
            var ty = { _v: new Float64Array(count) };
            var inductionVariable = 0;
            if (inductionVariable < count)
                do {
                    var k = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var previous = loop.get_c1px32_k$(((k - 1 | 0) + count | 0) % count | 0);
                    var next = loop.get_c1px32_k$((k + 1 | 0) % count | 0);
                    var tmp0 = next.x_1 - previous.x_1;
                    var y = next.y_1 - previous.y_1;
                    var tmp$ret$0 = hypot(tmp0, y);
                    var length = coerceAtLeast_0(tmp$ret$0, 1.0E-8);
                    tx._v[k] = (next.x_1 - previous.x_1) / length;
                    ty._v[k] = (next.y_1 - previous.y_1) / length;
                } while (inductionVariable < count);
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < passes)
                do {
                    var index = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var sx = new Float64Array(count);
                    var sy = new Float64Array(count);
                    var inductionVariable_1 = 0;
                    if (inductionVariable_1 < count)
                        do {
                            var k_0 = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var a = ((k_0 - 1 | 0) + count | 0) % count | 0;
                            var b = (k_0 + 1 | 0) % count | 0;
                            var x = tx._v[a] + tx._v[k_0] * 2 + tx._v[b];
                            var y_0 = ty._v[a] + ty._v[k_0] * 2 + ty._v[b];
                            var length_0 = hypot(x, y_0);
                            if (length_0 < 1.0E-9) {
                                sx[k_0] = tx._v[k_0];
                                sy[k_0] = ty._v[k_0];
                            }
                            else {
                                sx[k_0] = x / length_0;
                                sy[k_0] = y_0 / length_0;
                            }
                        } while (inductionVariable_1 < count);
                    tx._v = sx;
                    ty._v = sy;
                } while (inductionVariable_0 < passes);
            var tmp = 0;
            var tmp_0 = new Float64Array(count);
            while (tmp < count) {
                var tmp_1 = tmp;
                tmp_0[tmp_1] = -ty._v[tmp_1];
                tmp = tmp + 1 | 0;
            }
            var tmp_2 = 0;
            var tmp_3 = new Float64Array(count);
            while (tmp_2 < count) {
                var tmp_4 = tmp_2;
                tmp_3[tmp_4] = tx._v[tmp_4];
                tmp_2 = tmp_2 + 1 | 0;
            }
            return to(tmp_0, tmp_3);
        };
        protoOf(EdgeBandBuilder).smoothedNormals$default_5qrp5l_k$ = function (loop, passes, $super) {
            passes = passes === VOID ? 2 : passes;
            return $super === VOID ? this.smoothedNormals_3j97ky_k$(loop, passes) : $super.smoothedNormals_3j97ky_k$.call(this, loop, passes);
        };
        protoOf(EdgeBandBuilder).minSmooth_pw27yc_k$ = function (values, arcs, slope) {
            var count = values.length;
            var inductionVariable = 0;
            if (inductionVariable < 2)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 1;
                    if (inductionVariable_0 <= count)
                        do {
                            var k = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var i = k % count | 0;
                            var previous = k - 1 | 0;
                            var tmp0 = values[i];
                            var b = values[previous] + slope * arcs[previous];
                            values[i] = Math.min(tmp0, b);
                        } while (!(k === count));
                    var inductionVariable_1 = count - 1 | 0;
                    if (0 <= inductionVariable_1)
                        do {
                            var k_0 = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + -1 | 0;
                            var next = (k_0 + 1 | 0) % count | 0;
                            var tmp0_0 = values[k_0];
                            var b_0 = values[next] + slope * arcs[k_0];
                            values[k_0] = Math.min(tmp0_0, b_0);
                        } while (0 <= inductionVariable_1);
                } while (inductionVariable < 2);
        };
        protoOf(EdgeBandBuilder).maxSmooth_lfr7y_k$ = function (values, arcs, slope) {
            var count = values.length;
            var inductionVariable = 0;
            if (inductionVariable < 2)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 1;
                    if (inductionVariable_0 <= count)
                        do {
                            var k = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var i = k % count | 0;
                            var previous = k - 1 | 0;
                            var tmp0 = values[i];
                            var b = values[previous] - slope * arcs[previous];
                            values[i] = Math.max(tmp0, b);
                        } while (!(k === count));
                    var inductionVariable_1 = count - 1 | 0;
                    if (0 <= inductionVariable_1)
                        do {
                            var k_0 = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + -1 | 0;
                            var next = (k_0 + 1 | 0) % count | 0;
                            var tmp0_0 = values[k_0];
                            var b_0 = values[next] - slope * arcs[k_0];
                            values[k_0] = Math.max(tmp0_0, b_0);
                        } while (0 <= inductionVariable_1);
                } while (inductionVariable < 2);
        };
        var EdgeBandBuilder_instance;
        function EdgeBandBuilder_getInstance() {
            return EdgeBandBuilder_instance;
        }
        function Point(x, y) {
            this.x_1 = x;
            this.y_1 = y;
        }
        protoOf(Point).toString = function () {
            return 'Point(x=' + this.x_1 + ', y=' + this.y_1 + ')';
        };
        protoOf(Point).hashCode = function () {
            var result = getNumberHashCode(this.x_1);
            result = imul(result, 31) + getNumberHashCode(this.y_1) | 0;
            return result;
        };
        protoOf(Point).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Point))
                return false;
            if (!equals(this.x_1, other.x_1))
                return false;
            if (!equals(this.y_1, other.y_1))
                return false;
            return true;
        };
        function Triangle(a, b, c) {
            this.a_1 = a;
            this.b_1 = b;
            this.c_1 = c;
        }
        protoOf(Triangle).toString = function () {
            return 'Triangle(a=' + this.a_1 + ', b=' + this.b_1 + ', c=' + this.c_1 + ')';
        };
        protoOf(Triangle).hashCode = function () {
            var result = this.a_1;
            result = imul(result, 31) + this.b_1 | 0;
            result = imul(result, 31) + this.c_1 | 0;
            return result;
        };
        protoOf(Triangle).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Triangle))
                return false;
            if (!(this.a_1 === other.a_1))
                return false;
            if (!(this.b_1 === other.b_1))
                return false;
            if (!(this.c_1 === other.c_1))
                return false;
            return true;
        };
        function Edge(low, high) {
            this.low_1 = low;
            this.high_1 = high;
        }
        protoOf(Edge).toString = function () {
            return 'Edge(low=' + this.low_1 + ', high=' + this.high_1 + ')';
        };
        protoOf(Edge).hashCode = function () {
            var result = this.low_1;
            result = imul(result, 31) + this.high_1 | 0;
            return result;
        };
        protoOf(Edge).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof Edge))
                return false;
            if (!(this.low_1 === other.low_1))
                return false;
            if (!(this.high_1 === other.high_1))
                return false;
            return true;
        };
        function LocalMesh(points, triangles) {
            this.points_1 = points;
            this.triangles_1 = triangles;
        }
        protoOf(LocalMesh).toString = function () {
            return 'LocalMesh(points=' + toString(this.points_1) + ', triangles=' + toString(this.triangles_1) + ')';
        };
        protoOf(LocalMesh).hashCode = function () {
            var result = hashCode(this.points_1);
            result = imul(result, 31) + hashCode(this.triangles_1) | 0;
            return result;
        };
        protoOf(LocalMesh).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof LocalMesh))
                return false;
            if (!equals(this.points_1, other.points_1))
                return false;
            if (!equals(this.triangles_1, other.triangles_1))
                return false;
            return true;
        };
        function snap(point) {
            return new Point(point.x_1, point.y_1);
        }
        function orient(loop, positive) {
            var this_0 = signedAreaTwice(loop) > 0 === positive ? loop : reversed_0(loop);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp$ret$2 = snap(item);
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            return destination;
        }
        function inDomain(point, loops) {
            var tmp;
            if (pointInPolygon(point, first(loops))) {
                var tmp0 = drop(loops, 1);
                var tmp$ret$0;
                $l$block_0: {
                    var tmp_0;
                    if (isInterface(tmp0, Collection)) {
                        tmp_0 = tmp0.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (tmp_0) {
                        tmp$ret$0 = true;
                        break $l$block_0;
                    }
                    var _iterator__ex2g4s = tmp0.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (pointInPolygon(point, element)) {
                            tmp$ret$0 = false;
                            break $l$block_0;
                        }
                    }
                    tmp$ret$0 = true;
                }
                tmp = tmp$ret$0;
            }
            else {
                tmp = false;
            }
            return tmp;
        }
        function loopsTouch(a, b) {
            if (a.isEmpty_y1axqb_k$() || b.isEmpty_y1axqb_k$())
                return false;
            var grid = new SegmentGrid(b);
            var tmp0 = get_indices(a);
            var tmp$ret$0;
            $l$block_1: {
                var tmp;
                if (isInterface(tmp0, Collection)) {
                    tmp = tmp0.isEmpty_y1axqb_k$();
                }
                else {
                    tmp = false;
                }
                if (tmp) {
                    tmp$ret$0 = false;
                    break $l$block_1;
                }
                var inductionVariable = tmp0.first_1;
                var last = tmp0.last_1;
                if (inductionVariable <= last)
                    do {
                        var element = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var i = element;
                        var p = a.get_c1px32_k$(i);
                        var q = a.get_c1px32_k$((i + 1 | 0) % a.get_size_woubt6_k$() | 0);
                        var tmp0_0 = p.x_1;
                        var b_0 = q.x_1;
                        var tmp2 = Math.min(tmp0_0, b_0);
                        var tmp0_1 = p.y_1;
                        var b_1 = q.y_1;
                        var tmp4 = Math.min(tmp0_1, b_1);
                        var tmp0_2 = p.x_1;
                        var b_2 = q.x_1;
                        var tmp6 = Math.max(tmp0_2, b_2);
                        var tmp0_3 = p.y_1;
                        var b_3 = q.y_1;
                        var tmp8 = Math.max(tmp0_3, b_3);
                        var tmp$ret$7;
                        $l$block_0: {
                            var x0 = grid.columnOf_s8nawp_k$(tmp2 - 1.0E-5);
                            var x1 = grid.columnOf_s8nawp_k$(tmp6 + 1.0E-5);
                            var y0 = grid.rowOf_3xk8eb_k$(tmp4 - 1.0E-5);
                            var y1 = grid.rowOf_3xk8eb_k$(tmp8 + 1.0E-5);
                            var inductionVariable_0 = y0;
                            if (inductionVariable_0 <= y1)
                                do {
                                    var y = inductionVariable_0;
                                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                    var inductionVariable_1 = x0;
                                    if (inductionVariable_1 <= x1)
                                        do {
                                            var x = inductionVariable_1;
                                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                            var indexedObject = grid.bucket_1dg40o_k$(imul(y, grid.get_columnCount_s7j9ue_k$()) + x | 0);
                                            var inductionVariable_2 = 0;
                                            var last_0 = indexedObject.length;
                                            while (inductionVariable_2 < last_0) {
                                                var s = indexedObject[inductionVariable_2];
                                                inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                                var r = b.get_c1px32_k$(s);
                                                var s_0 = b.get_c1px32_k$((s + 1 | 0) % b.get_size_woubt6_k$() | 0);
                                                if (segmentsProperlyIntersect(p, q, r, s_0) || pointOnSegment(p, r, s_0) || pointOnSegment(q, r, s_0) || pointOnSegment(r, p, q) || pointOnSegment(s_0, p, q)) {
                                                    tmp$ret$7 = true;
                                                    break $l$block_0;
                                                }
                                            }
                                        } while (!(x === x1));
                                } while (!(y === y1));
                            tmp$ret$7 = false;
                        }
                        if (tmp$ret$7) {
                            tmp$ret$0 = true;
                            break $l$block_1;
                        }
                    } while (!(element === last));
                tmp$ret$0 = false;
            }
            return tmp$ret$0;
        }
        function column($this, x) {
            var x_0 = (x - $this.minX_1) / $this.cell_1;
            var tmp$ret$0 = Math.floor(x_0);
            return coerceIn(numberToInt(tmp$ret$0), 0, $this.columns_1 - 1 | 0);
        }
        function row($this, y) {
            var x = (y - $this.minY_1) / $this.cell_1;
            var tmp$ret$0 = Math.floor(x);
            return coerceIn(numberToInt(tmp$ret$0), 0, $this.rows_1 - 1 | 0);
        }
        function Companion_3() {
            this.SLACK_1 = 1.0E-5;
        }
        var Companion_instance_3;
        function Companion_getInstance_3() {
            return Companion_instance_3;
        }
        function SegmentGrid(loop) {
            this.loop_1 = loop;
            var lowX = Infinity;
            var lowY = Infinity;
            var highX = -Infinity;
            var highY = -Infinity;
            var length = 0.0;
            var inductionVariable = 0;
            var last = this.loop_1.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var p = this.loop_1.get_c1px32_k$(i);
                    var tmp0 = lowX;
                    var b = p.x_1;
                    lowX = Math.min(tmp0, b);
                    var tmp0_0 = lowY;
                    var b_0 = p.y_1;
                    lowY = Math.min(tmp0_0, b_0);
                    var tmp0_1 = highX;
                    var b_1 = p.x_1;
                    highX = Math.max(tmp0_1, b_1);
                    var tmp0_2 = highY;
                    var b_2 = p.y_1;
                    highY = Math.max(tmp0_2, b_2);
                    length = length + distance(p, this.loop_1.get_c1px32_k$((i + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0));
                } while (inductionVariable <= last);
            this.minX_1 = lowX - 1.0E-5;
            this.minY_1 = lowY - 1.0E-5;
            var tmp0_3 = highX - lowX;
            var b_3 = highY - lowY;
            var extent = Math.max(tmp0_3, b_3) + 1.0E-5 * 2;
            var tmp = this;
            var tmp0_4 = length / coerceAtLeast(this.loop_1.get_size_woubt6_k$(), 1) * 2.0;
            var b_4 = extent / 64.0;
            var tmp$ret$5 = Math.max(tmp0_4, b_4);
            tmp.cell_1 = coerceAtLeast_0(tmp$ret$5, 0.001);
            var tmp_0 = this;
            var x = (highX + 1.0E-5 - this.minX_1) / this.cell_1;
            var tmp$ret$6 = Math.floor(x);
            tmp_0.columns_1 = coerceIn(numberToInt(tmp$ret$6) + 1 | 0, 1, 65);
            var tmp_1 = this;
            var x_0 = (highY + 1.0E-5 - this.minY_1) / this.cell_1;
            var tmp$ret$7 = Math.floor(x_0);
            tmp_1.rows_1 = coerceIn(numberToInt(tmp$ret$7) + 1 | 0, 1, 65);
            var counts = new Int32Array(imul(this.columns_1, this.rows_1));
            var inductionVariable_0 = 0;
            var last_0 = this.loop_1.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_0 <= last_0)
                do {
                    var s = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var a = this.loop_1.get_c1px32_k$(s);
                    var b_5 = this.loop_1.get_c1px32_k$((s + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0);
                    var tmp0_5 = a.x_1;
                    var b_6 = b_5.x_1;
                    var tmp$ret$9 = Math.min(tmp0_5, b_6);
                    var x0 = column(this, tmp$ret$9 - 1.0E-5);
                    var tmp0_6 = a.x_1;
                    var b_7 = b_5.x_1;
                    var tmp$ret$10 = Math.max(tmp0_6, b_7);
                    var x1 = column(this, tmp$ret$10 + 1.0E-5);
                    var tmp0_7 = a.y_1;
                    var b_8 = b_5.y_1;
                    var tmp$ret$11 = Math.min(tmp0_7, b_8);
                    var y0 = row(this, tmp$ret$11 - 1.0E-5);
                    var tmp0_8 = a.y_1;
                    var b_9 = b_5.y_1;
                    var tmp$ret$12 = Math.max(tmp0_8, b_9);
                    var y1 = row(this, tmp$ret$12 + 1.0E-5);
                    var inductionVariable_1 = y0;
                    if (inductionVariable_1 <= y1)
                        do {
                            var y = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var inductionVariable_2 = x0;
                            if (inductionVariable_2 <= x1)
                                do {
                                    var x_1 = inductionVariable_2;
                                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                    var _index_0__fvwizt = imul(y, this.columns_1) + x_1 | 0;
                                    counts[_index_0__fvwizt] = counts[_index_0__fvwizt] + 1 | 0;
                                } while (!(x_1 === x1));
                        } while (!(y === y1));
                } while (inductionVariable_0 <= last_0);
            var tmp_2 = 0;
            var tmp_3 = counts.length;
            var tmp_4 = Array(tmp_3);
            while (tmp_2 < tmp_3) {
                var tmp_5 = tmp_2;
                tmp_4[tmp_5] = new Int32Array(counts[tmp_5]);
                tmp_2 = tmp_2 + 1 | 0;
            }
            var lists = tmp_4;
            var fill = new Int32Array(counts.length);
            var inductionVariable_3 = 0;
            var last_1 = this.loop_1.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_3 <= last_1)
                do {
                    var s_0 = inductionVariable_3;
                    inductionVariable_3 = inductionVariable_3 + 1 | 0;
                    var a_0 = this.loop_1.get_c1px32_k$(s_0);
                    var b_10 = this.loop_1.get_c1px32_k$((s_0 + 1 | 0) % this.loop_1.get_size_woubt6_k$() | 0);
                    var tmp0_9 = a_0.x_1;
                    var b_11 = b_10.x_1;
                    var tmp$ret$17 = Math.min(tmp0_9, b_11);
                    var x0_0 = column(this, tmp$ret$17 - 1.0E-5);
                    var tmp0_10 = a_0.x_1;
                    var b_12 = b_10.x_1;
                    var tmp$ret$18 = Math.max(tmp0_10, b_12);
                    var x1_0 = column(this, tmp$ret$18 + 1.0E-5);
                    var tmp0_11 = a_0.y_1;
                    var b_13 = b_10.y_1;
                    var tmp$ret$19 = Math.min(tmp0_11, b_13);
                    var y0_0 = row(this, tmp$ret$19 - 1.0E-5);
                    var tmp0_12 = a_0.y_1;
                    var b_14 = b_10.y_1;
                    var tmp$ret$20 = Math.max(tmp0_12, b_14);
                    var y1_0 = row(this, tmp$ret$20 + 1.0E-5);
                    var inductionVariable_4 = y0_0;
                    if (inductionVariable_4 <= y1_0)
                        do {
                            var y_0 = inductionVariable_4;
                            inductionVariable_4 = inductionVariable_4 + 1 | 0;
                            var inductionVariable_5 = x0_0;
                            if (inductionVariable_5 <= x1_0)
                                do {
                                    var x_2 = inductionVariable_5;
                                    inductionVariable_5 = inductionVariable_5 + 1 | 0;
                                    var c = imul(y_0, this.columns_1) + x_2 | 0;
                                    var tmp_6 = lists[c];
                                    var _unary__edvuaz = fill[c];
                                    fill[c] = _unary__edvuaz + 1 | 0;
                                    tmp_6[_unary__edvuaz] = s_0;
                                } while (!(x_2 === x1_0));
                        } while (!(y_0 === y1_0));
                } while (inductionVariable_3 <= last_1);
            this.buckets_1 = lists;
        }
        protoOf(SegmentGrid).get_columnCount_s7j9ue_k$ = function () {
            return this.columns_1;
        };
        protoOf(SegmentGrid).columnOf_s8nawp_k$ = function (x) {
            return column(this, x);
        };
        protoOf(SegmentGrid).rowOf_3xk8eb_k$ = function (y) {
            return row(this, y);
        };
        protoOf(SegmentGrid).bucket_1dg40o_k$ = function (index) {
            return this.buckets_1[index];
        };
        function validDomain(loops) {
            var tmp;
            if (loops.isEmpty_y1axqb_k$()) {
                tmp = true;
            }
            else {
                var tmp$ret$0;
                $l$block_0: {
                    var tmp_0;
                    if (isInterface(loops, Collection)) {
                        tmp_0 = loops.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (tmp_0) {
                        tmp$ret$0 = false;
                        break $l$block_0;
                    }
                    var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        var tmp_1;
                        var tmp_2;
                        if (element.get_size_woubt6_k$() < 3) {
                            tmp_2 = true;
                        }
                        else {
                            var x = signedAreaTwice(element);
                            tmp_2 = Math.abs(x) < 1.0E-6;
                        }
                        if (tmp_2) {
                            tmp_1 = true;
                        }
                        else {
                            tmp_1 = hasSelfIntersection(element);
                        }
                        if (tmp_1) {
                            tmp$ret$0 = true;
                            break $l$block_0;
                        }
                    }
                    tmp$ret$0 = false;
                }
                tmp = tmp$ret$0;
            }
            if (tmp)
                return false;
            var inductionVariable = 0;
            var last = loops.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var i = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < i)
                        do {
                            var j = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            if (loopsTouch(loops.get_c1px32_k$(i), loops.get_c1px32_k$(j)))
                                return false;
                            if (j === 0 && !pointInPolygon(loops.get_c1px32_k$(i).get_c1px32_k$(0), loops.get_c1px32_k$(0)))
                                return false;
                            if (j > 0 && (pointInPolygon(loops.get_c1px32_k$(i).get_c1px32_k$(0), loops.get_c1px32_k$(j)) || pointInPolygon(loops.get_c1px32_k$(j).get_c1px32_k$(0), loops.get_c1px32_k$(i))))
                                return false;
                        } while (inductionVariable_0 < i);
                } while (inductionVariable <= last);
            return true;
        }
        function pointInPolygon(point, polygon) {
            var inside = false;
            var previous = last(polygon);
            var _iterator__ex2g4s = polygon.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var current = _iterator__ex2g4s.next_20eer_k$();
                if (!(current.y_1 > point.y_1 === previous.y_1 > point.y_1)) {
                    var crossingX = (previous.x_1 - current.x_1) * (point.y_1 - current.y_1) / (previous.y_1 - current.y_1) + current.x_1;
                    if (point.x_1 < crossingX)
                        inside = !inside;
                }
                previous = current;
            }
            return inside;
        }
        function pointInTriangleInclusive(point, a, b, c) {
            var ab = cross(a, b, point);
            var bc = cross(b, c, point);
            var ca = cross(c, a, point);
            var hasNegative = ab < -1.0E-8 || bc < -1.0E-8 || ca < -1.0E-8;
            var hasPositive = ab > 1.0E-8 || bc > 1.0E-8 || ca > 1.0E-8;
            return !(hasNegative && hasPositive);
        }
        function pointOnSegment(point, a, b) {
            var length = coerceAtLeast_0(distance(a, b), 1.0E-8);
            var x = cross(a, b, point);
            if (Math.abs(x) / length > 1.0E-7)
                return false;
            var tmp;
            var tmp_0;
            var tmp_1;
            var tmp0 = a.x_1;
            var b_0 = b.x_1;
            var tmp$ret$1 = Math.min(tmp0, b_0);
            if (point.x_1 >= tmp$ret$1 - 1.0E-7) {
                var tmp0_0 = a.x_1;
                var b_1 = b.x_1;
                var tmp$ret$2 = Math.max(tmp0_0, b_1);
                tmp_1 = point.x_1 <= tmp$ret$2 + 1.0E-7;
            }
            else {
                tmp_1 = false;
            }
            if (tmp_1) {
                var tmp0_1 = a.y_1;
                var b_2 = b.y_1;
                var tmp$ret$3 = Math.min(tmp0_1, b_2);
                tmp_0 = point.y_1 >= tmp$ret$3 - 1.0E-7;
            }
            else {
                tmp_0 = false;
            }
            if (tmp_0) {
                var tmp0_2 = a.y_1;
                var b_3 = b.y_1;
                var tmp$ret$4 = Math.max(tmp0_2, b_3);
                tmp = point.y_1 <= tmp$ret$4 + 1.0E-7;
            }
            else {
                tmp = false;
            }
            return tmp;
        }
        function distanceSquaredToSegment(point, a, b) {
            var dx = b.x_1 - a.x_1;
            var dy = b.y_1 - a.y_1;
            var lengthSquared = dx * dx + dy * dy;
            var tmp;
            if (lengthSquared <= 1.0E-8) {
                tmp = 0.0;
            }
            else {
                tmp = ((point.x_1 - a.x_1) * dx + (point.y_1 - a.y_1) * dy) / lengthSquared;
            }
            var t = coerceIn_1(tmp, 0.0, 1.0);
            var px = a.x_1 + dx * t - point.x_1;
            var py = a.y_1 + dy * t - point.y_1;
            return px * px + py * py;
        }
        function distanceSquaredToLoop(point, loop) {
            var best = Infinity;
            var inductionVariable = 0;
            var last = loop.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp0 = best;
                    var b = distanceSquaredToSegment(point, loop.get_c1px32_k$(index), loop.get_c1px32_k$((index + 1 | 0) % loop.get_size_woubt6_k$() | 0));
                    best = Math.min(tmp0, b);
                } while (inductionVariable <= last);
            return best;
        }
        function hasSelfIntersection(loop) {
            if (loop.get_size_woubt6_k$() < 4)
                return false;
            var grid = new SegmentGrid(loop);
            var inductionVariable = 0;
            var last = loop.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var first = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var firstNext = (first + 1 | 0) % loop.get_size_woubt6_k$() | 0;
                    var tmp2 = loop.get_c1px32_k$(first);
                    var q = loop.get_c1px32_k$(firstNext);
                    var tmp0 = tmp2.x_1;
                    var b = q.x_1;
                    var tmp2_0 = Math.min(tmp0, b);
                    var tmp0_0 = tmp2.y_1;
                    var b_0 = q.y_1;
                    var tmp4 = Math.min(tmp0_0, b_0);
                    var tmp0_1 = tmp2.x_1;
                    var b_1 = q.x_1;
                    var tmp6 = Math.max(tmp0_1, b_1);
                    var tmp0_2 = tmp2.y_1;
                    var b_2 = q.y_1;
                    var tmp8 = Math.max(tmp0_2, b_2);
                    var tmp$ret$5;
                    $l$block_2: {
                        var x0 = grid.columnOf_s8nawp_k$(tmp2_0 - 1.0E-5);
                        var x1 = grid.columnOf_s8nawp_k$(tmp6 + 1.0E-5);
                        var y0 = grid.rowOf_3xk8eb_k$(tmp4 - 1.0E-5);
                        var y1 = grid.rowOf_3xk8eb_k$(tmp8 + 1.0E-5);
                        var inductionVariable_0 = y0;
                        if (inductionVariable_0 <= y1)
                            do {
                                var y = inductionVariable_0;
                                inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                var inductionVariable_1 = x0;
                                if (inductionVariable_1 <= x1)
                                    do {
                                        var x = inductionVariable_1;
                                        inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                        var indexedObject = grid.bucket_1dg40o_k$(imul(y, grid.get_columnCount_s7j9ue_k$()) + x | 0);
                                        var inductionVariable_2 = 0;
                                        var last_0 = indexedObject.length;
                                        while (inductionVariable_2 < last_0) {
                                            var s = indexedObject[inductionVariable_2];
                                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                            var tmp$ret$6;
                                            $l$block_1: {
                                                if (s <= first) {
                                                    tmp$ret$6 = false;
                                                    break $l$block_1;
                                                }
                                                var secondNext = (s + 1 | 0) % loop.get_size_woubt6_k$() | 0;
                                                if (firstNext === s || secondNext === first) {
                                                    tmp$ret$6 = false;
                                                    break $l$block_1;
                                                }
                                                if (first === 0 && secondNext === 0) {
                                                    tmp$ret$6 = false;
                                                    break $l$block_1;
                                                }
                                                tmp$ret$6 = segmentsProperlyIntersect(loop.get_c1px32_k$(first), loop.get_c1px32_k$(firstNext), loop.get_c1px32_k$(s), loop.get_c1px32_k$(secondNext));
                                            }
                                            if (tmp$ret$6) {
                                                tmp$ret$5 = true;
                                                break $l$block_2;
                                            }
                                        }
                                    } while (!(x === x1));
                            } while (!(y === y1));
                        tmp$ret$5 = false;
                    }
                    if (tmp$ret$5)
                        return true;
                } while (inductionVariable <= last);
            return false;
        }
        function segmentsProperlyIntersect(a, b, c, d) {
            var abC = cross(a, b, c);
            var abD = cross(a, b, d);
            var cdA = cross(c, d, a);
            var cdB = cross(c, d, b);
            return abC * abD < -1.0E-8 && cdA * cdB < -1.0E-8;
        }
        function raySegmentDistance(origin, dx, dy, a, b) {
            var ex = b.x_1 - a.x_1;
            var ey = b.y_1 - a.y_1;
            var denominator = dx * ey - dy * ex;
            if (Math.abs(denominator) < 1.0E-12)
                return Infinity;
            var wx = a.x_1 - origin.x_1;
            var wy = a.y_1 - origin.y_1;
            var t = (wx * ey - wy * ex) / denominator;
            var u = (wx * dy - wy * dx) / denominator;
            return t > 1.0E-6 && u >= -1.0E-9 && u <= 1 + 1.0E-9 ? t : Infinity;
        }
        function lerp(a, b, t) {
            return new Point(a.x_1 + (b.x_1 - a.x_1) * t, a.y_1 + (b.y_1 - a.y_1) * t);
        }
        function signedAreaTwice(points) {
            var area = 0.0;
            var inductionVariable = 0;
            var last = points.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable <= last)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var next = (index + 1 | 0) % points.get_size_woubt6_k$() | 0;
                    area = area + (points.get_c1px32_k$(index).x_1 * points.get_c1px32_k$(next).y_1 - points.get_c1px32_k$(next).x_1 * points.get_c1px32_k$(index).y_1);
                } while (inductionVariable <= last);
            return area;
        }
        function triangleEdges(triangle) {
            return listOf_0([edgeOf(triangle.a_1, triangle.b_1), edgeOf(triangle.b_1, triangle.c_1), edgeOf(triangle.c_1, triangle.a_1)]);
        }
        function oppositeVertex(triangle, edge) {
            return !(triangle.a_1 === edge.low_1) && !(triangle.a_1 === edge.high_1) ? triangle.a_1 : !(triangle.b_1 === edge.low_1) && !(triangle.b_1 === edge.high_1) ? triangle.b_1 : triangle.c_1;
        }
        function edgeOf(a, b) {
            var tmp = Math.min(a, b);
            var tmp$ret$1 = Math.max(a, b);
            return new Edge(tmp, tmp$ret$1);
        }
        function distance(a, b) {
            var tmp0 = a.x_1 - b.x_1;
            var y = a.y_1 - b.y_1;
            return hypot(tmp0, y);
        }
        function distanceSquared(a, b) {
            var dx = a.x_1 - b.x_1;
            var dy = a.y_1 - b.y_1;
            return dx * dx + dy * dy;
        }
        function cross(a, b, c) {
            return (b.x_1 - a.x_1) * (c.y_1 - a.y_1) - (b.y_1 - a.y_1) * (c.x_1 - a.x_1);
        }
        function minimumAngle(a, b, c) {
            var ab = distance(a, b);
            var bc = distance(b, c);
            var ca = distance(c, a);
            var tmp0 = minimumAngle$angle(bc, ab, ca);
            var tmp0_0 = minimumAngle$angle(ca, ab, bc);
            var b_0 = minimumAngle$angle(ab, bc, ca);
            var b_1 = Math.min(tmp0_0, b_0);
            return Math.min(tmp0, b_1);
        }
        function column_0($this, x) {
            var x_0 = (x - $this.minX_1) / $this.cell_1;
            var tmp$ret$0 = Math.floor(x_0);
            return coerceIn(numberToInt(tmp$ret$0), 0, $this.columns_1 - 1 | 0);
        }
        function row_0($this, y) {
            var x = (y - $this.minY_1) / $this.cell_1;
            var tmp$ret$0 = Math.floor(x);
            return coerceIn(numberToInt(tmp$ret$0), 0, $this.rows_1 - 1 | 0);
        }
        function rayDistance$test(this$0, $origin, best, $dx, $dy, s) {
            var a = this$0.starts_1.get_c1px32_k$(s);
            var b = this$0.ends_1.get_c1px32_k$(s);
            if (distanceSquaredToSegment($origin, a, b) < 1.0E-10)
                return Unit_instance;
            var tmp0 = best._v;
            var b_0 = raySegmentDistance($origin, $dx, $dy, a, b);
            best._v = Math.min(tmp0, b_0);
        }
        function SegmentIndex(loops, cellHint) {
            var tmp = this;
            tmp.starts_1 = ArrayList_init_$Create$();
            var tmp_0 = this;
            tmp_0.ends_1 = ArrayList_init_$Create$();
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var loop = _iterator__ex2g4s.next_20eer_k$();
                var inductionVariable = 0;
                var last = loop.get_size_woubt6_k$() - 1 | 0;
                if (inductionVariable <= last)
                    do {
                        var i = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var tmp0 = this.starts_1;
                        var element = loop.get_c1px32_k$(i);
                        tmp0.add_utx5q5_k$(element);
                        var tmp0_0 = this.ends_1;
                        var element_0 = loop.get_c1px32_k$((i + 1 | 0) % loop.get_size_woubt6_k$() | 0);
                        tmp0_0.add_utx5q5_k$(element_0);
                    } while (inductionVariable <= last);
            }
            var all = flatten(loops);
            var tmp_1 = this;
            var tmp$ret$4;
            $l$block: {
                var iterator = all.iterator_jk1svi_k$();
                if (!iterator.hasNext_bitz1p_k$()) {
                    tmp$ret$4 = null;
                    break $l$block;
                }
                var minValue = iterator.next_20eer_k$().x_1;
                while (iterator.hasNext_bitz1p_k$()) {
                    var v = iterator.next_20eer_k$().x_1;
                    var a = minValue;
                    minValue = Math.min(a, v);
                }
                tmp$ret$4 = minValue;
            }
            var tmp0_elvis_lhs = tmp$ret$4;
            tmp_1.minX_1 = tmp0_elvis_lhs == null ? 0.0 : tmp0_elvis_lhs;
            var tmp_2 = this;
            var tmp$ret$8;
            $l$block_0: {
                var iterator_0 = all.iterator_jk1svi_k$();
                if (!iterator_0.hasNext_bitz1p_k$()) {
                    tmp$ret$8 = null;
                    break $l$block_0;
                }
                var minValue_0 = iterator_0.next_20eer_k$().y_1;
                while (iterator_0.hasNext_bitz1p_k$()) {
                    var v_0 = iterator_0.next_20eer_k$().y_1;
                    var a_0 = minValue_0;
                    minValue_0 = Math.min(a_0, v_0);
                }
                tmp$ret$8 = minValue_0;
            }
            var tmp1_elvis_lhs = tmp$ret$8;
            tmp_2.minY_1 = tmp1_elvis_lhs == null ? 0.0 : tmp1_elvis_lhs;
            var tmp$ret$12;
            $l$block_1: {
                var iterator_1 = all.iterator_jk1svi_k$();
                if (!iterator_1.hasNext_bitz1p_k$()) {
                    tmp$ret$12 = null;
                    break $l$block_1;
                }
                var maxValue = iterator_1.next_20eer_k$().x_1;
                while (iterator_1.hasNext_bitz1p_k$()) {
                    var v_1 = iterator_1.next_20eer_k$().x_1;
                    var a_1 = maxValue;
                    maxValue = Math.max(a_1, v_1);
                }
                tmp$ret$12 = maxValue;
            }
            var tmp2_elvis_lhs = tmp$ret$12;
            var maxX = tmp2_elvis_lhs == null ? 1.0 : tmp2_elvis_lhs;
            var tmp$ret$16;
            $l$block_2: {
                var iterator_2 = all.iterator_jk1svi_k$();
                if (!iterator_2.hasNext_bitz1p_k$()) {
                    tmp$ret$16 = null;
                    break $l$block_2;
                }
                var maxValue_0 = iterator_2.next_20eer_k$().y_1;
                while (iterator_2.hasNext_bitz1p_k$()) {
                    var v_2 = iterator_2.next_20eer_k$().y_1;
                    var a_2 = maxValue_0;
                    maxValue_0 = Math.max(a_2, v_2);
                }
                tmp$ret$16 = maxValue_0;
            }
            var tmp3_elvis_lhs = tmp$ret$16;
            var maxY = tmp3_elvis_lhs == null ? 1.0 : tmp3_elvis_lhs;
            var tmp0_1 = maxX - this.minX_1;
            var b = maxY - this.minY_1;
            var tmp$ret$20 = Math.max(tmp0_1, b);
            var extent = coerceAtLeast_0(tmp$ret$20, 1.0);
            var tmp_3 = this;
            var b_0 = extent / 256.0;
            var tmp$ret$21 = Math.max(cellHint, b_0);
            tmp_3.cell_1 = coerceAtLeast_0(tmp$ret$21, 1.0);
            var tmp_4 = this;
            var x = (maxX - this.minX_1) / this.cell_1;
            var tmp$ret$22 = Math.ceil(x);
            tmp_4.columns_1 = coerceAtLeast(numberToInt(tmp$ret$22) + 1 | 0, 1);
            var tmp_5 = this;
            var x_0 = (maxY - this.minY_1) / this.cell_1;
            var tmp$ret$23 = Math.ceil(x_0);
            tmp_5.rows_1 = coerceAtLeast(numberToInt(tmp$ret$23) + 1 | 0, 1);
            var tmp_6 = 0;
            var tmp_7 = imul(this.columns_1, this.rows_1);
            var tmp_8 = Array(tmp_7);
            while (tmp_6 < tmp_7) {
                tmp_8[tmp_6] = ArrayList_init_$Create$();
                tmp_6 = tmp_6 + 1 | 0;
            }
            var lists = tmp_8;
            var inductionVariable_0 = 0;
            var last_0 = this.starts_1.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_0 <= last_0)
                do {
                    var s = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var a_3 = this.starts_1.get_c1px32_k$(s);
                    var b_1 = this.ends_1.get_c1px32_k$(s);
                    var tmp0_2 = a_3.x_1;
                    var b_2 = b_1.x_1;
                    var tmp$ret$27 = Math.min(tmp0_2, b_2);
                    var x0 = column_0(this, tmp$ret$27);
                    var tmp0_3 = a_3.x_1;
                    var b_3 = b_1.x_1;
                    var tmp$ret$28 = Math.max(tmp0_3, b_3);
                    var x1 = column_0(this, tmp$ret$28);
                    var tmp0_4 = a_3.y_1;
                    var b_4 = b_1.y_1;
                    var tmp$ret$29 = Math.min(tmp0_4, b_4);
                    var y0 = row_0(this, tmp$ret$29);
                    var tmp0_5 = a_3.y_1;
                    var b_5 = b_1.y_1;
                    var tmp$ret$30 = Math.max(tmp0_5, b_5);
                    var y1 = row_0(this, tmp$ret$30);
                    var inductionVariable_1 = y0;
                    if (inductionVariable_1 <= y1)
                        do {
                            var y = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var inductionVariable_2 = x0;
                            if (inductionVariable_2 <= x1)
                                do {
                                    var x_1 = inductionVariable_2;
                                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                    lists[imul(y, this.columns_1) + x_1 | 0].add_utx5q5_k$(s);
                                } while (!(x_1 === x1));
                        } while (!(y === y1));
                } while (inductionVariable_0 <= last_0);
            var tmp_9 = this;
            var tmp_10 = 0;
            var tmp_11 = lists.length;
            var tmp_12 = Array(tmp_11);
            while (tmp_10 < tmp_11) {
                var tmp_13 = tmp_10;
                tmp_12[tmp_13] = toIntArray(lists[tmp_13]);
                tmp_10 = tmp_10 + 1 | 0;
            }
            tmp_9.buckets_1 = tmp_12;
        }
        protoOf(SegmentIndex).distance_enor6e_k$ = function (point) {
            if (this.starts_1.isEmpty_y1axqb_k$())
                return Infinity;
            var cx = column_0(this, point.x_1);
            var cy = row_0(this, point.y_1);
            var tmp0 = this.minX_1 - point.x_1;
            var b = point.x_1 - (this.minX_1 + this.columns_1 * this.cell_1);
            var tmp0_0 = Math.max(tmp0, b);
            var tmp0_1 = this.minY_1 - point.y_1;
            var b_0 = point.y_1 - (this.minY_1 + this.rows_1 * this.cell_1);
            var b_1 = Math.max(tmp0_1, b_0);
            var tmp$ret$2 = Math.max(tmp0_0, b_1);
            var outside = coerceAtLeast_0(tmp$ret$2, 0.0);
            var best = Infinity;
            var tmp0_2 = this.columns_1;
            var b_2 = this.rows_1;
            var maxRing = Math.max(tmp0_2, b_2);
            var inductionVariable = 0;
            if (inductionVariable <= maxRing)
                $l$loop: do {
                    var ring = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp;
                    if (best < Infinity) {
                        var x = best;
                        tmp = Math.sqrt(x) <= outside + coerceAtLeast(ring - 1 | 0, 0) * this.cell_1;
                    }
                    else {
                        tmp = false;
                    }
                    if (tmp)
                        break $l$loop;
                    var inductionVariable_0 = cy - ring | 0;
                    var last = cy + ring | 0;
                    if (inductionVariable_0 <= last)
                        $l$loop_0: do {
                            var y = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            if (y < 0 || y >= this.rows_1)
                                continue $l$loop_0;
                            var edgeRow = y === (cy - ring | 0) || y === (cy + ring | 0);
                            var x_0 = cx - ring | 0;
                            while (x_0 <= (cx + ring | 0)) {
                                if (0 <= x_0 ? x_0 < this.columns_1 : false) {
                                    var indexedObject = this.buckets_1[imul(y, this.columns_1) + x_0 | 0];
                                    var inductionVariable_1 = 0;
                                    var last_0 = indexedObject.length;
                                    while (inductionVariable_1 < last_0) {
                                        var s = indexedObject[inductionVariable_1];
                                        inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                        var tmp0_3 = best;
                                        var b_3 = distanceSquaredToSegment(point, this.starts_1.get_c1px32_k$(s), this.ends_1.get_c1px32_k$(s));
                                        best = Math.min(tmp0_3, b_3);
                                    }
                                }
                                x_0 = x_0 + (edgeRow || ring === 0 ? 1 : imul(2, ring)) | 0;
                            }
                        } while (!(y === last));
                } while (!(ring === maxRing));
            var x_1 = best;
            return Math.sqrt(x_1);
        };
        protoOf(SegmentIndex).rayDistance_wtp2i6_k$ = function (origin, dx, dy, limit) {
            var best = { _v: Infinity };
            if (!isFinite_0(limit)) {
                var inductionVariable = 0;
                var last = this.starts_1.get_size_woubt6_k$() - 1 | 0;
                if (inductionVariable <= last)
                    do {
                        var s = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        rayDistance$test(this, origin, best, dx, dy, s);
                    } while (inductionVariable <= last);
                return best._v;
            }
            if (this.starts_1.isEmpty_y1axqb_k$() || origin.x_1 + limit < this.minX_1 || origin.y_1 + limit < this.minY_1 || origin.x_1 - limit > this.minX_1 + this.columns_1 * this.cell_1 || origin.y_1 - limit > this.minY_1 + this.rows_1 * this.cell_1)
                return best._v;
            var x0 = column_0(this, origin.x_1 - limit);
            var x1 = column_0(this, origin.x_1 + limit);
            var y0 = row_0(this, origin.y_1 - limit);
            var y1 = row_0(this, origin.y_1 + limit);
            var inductionVariable_0 = y0;
            if (inductionVariable_0 <= y1)
                do {
                    var y = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var inductionVariable_1 = x0;
                    if (inductionVariable_1 <= x1)
                        do {
                            var x = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var indexedObject = this.buckets_1[imul(y, this.columns_1) + x | 0];
                            var inductionVariable_2 = 0;
                            var last_0 = indexedObject.length;
                            while (inductionVariable_2 < last_0) {
                                var s_0 = indexedObject[inductionVariable_2];
                                inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                rayDistance$test(this, origin, best, dx, dy, s_0);
                            }
                        } while (!(x === x1));
                } while (!(y === y1));
            return best._v;
        };
        function minimumAngle$angle(opposite, s1, s2) {
            if (s1 <= 1.0E-8 || s2 <= 1.0E-8)
                return 0.0;
            var x = coerceIn_1((s1 * s1 + s2 * s2 - opposite * opposite) / (2 * s1 * s2), -1.0, 1.0);
            return Math.acos(x);
        }
        var Kind_QUADTREE_instance;
        var Kind_TRIANGLE_FRACTAL_instance;
        var Kind_CONTOUR_PAVING_instance;
        var Kind_entriesInitialized;
        function Kind_initEntries() {
            if (Kind_entriesInitialized)
                return Unit_instance;
            Kind_entriesInitialized = true;
            Kind_QUADTREE_instance = new Kind('QUADTREE', 0);
            Kind_TRIANGLE_FRACTAL_instance = new Kind('TRIANGLE_FRACTAL', 1);
            Kind_CONTOUR_PAVING_instance = new Kind('CONTOUR_PAVING', 2);
        }
        function Kind(name, ordinal) {
            Enum.call(this, name, ordinal);
        }
        function Region(loops, candidates, spacing) {
            this.loops_1 = loops;
            this.candidates_1 = candidates;
            this.spacing_1 = spacing;
        }
        function Layout(points, triangles, regions, interior) {
            this.points_1 = points;
            this.triangles_1 = triangles;
            this.regions_1 = regions;
            this.interior_1 = interior;
        }
        function Options(edgeRatio, gradation, angle, maxRows) {
            angle = angle === VOID ? 0.0 : angle;
            maxRows = maxRows === VOID ? 24 : maxRows;
            this.edgeRatio_1 = edgeRatio;
            this.gradation_1 = gradation;
            this.angle_1 = angle;
            this.maxRows_1 = maxRows;
        }
        function SizingField(loops, fine, first, coarse, gradation) {
            this.loops_1 = loops;
            this.fine_1 = fine;
            this.first_1 = first;
            this.coarse_1 = coarse;
            this.gradation_1 = gradation;
            this.index_1 = new SegmentIndex(this.loops_1, this.fine_1);
        }
        protoOf(SizingField).distance_enor6e_k$ = function (p) {
            return this.index_1.distance_enor6e_k$(p);
        };
        protoOf(SizingField).inside_xxxi33_k$ = function (p) {
            return inDomain(p, this.loops_1);
        };
        protoOf(SizingField).target_nopobv_k$ = function (depth) {
            return coerceIn_1(this.first_1 + this.gradation_1 * depth, this.first_1, this.coarse_1);
        };
        function sizingField($this, loops, coarseSpacing, options) {
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                var this_0 = get_indices(element);
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                var inductionVariable = this_0.first_1;
                var last = this_0.last_1;
                if (inductionVariable <= last)
                    do {
                        var item = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var it = item;
                        var tmp$ret$5 = distance(element.get_c1px32_k$(it), element.get_c1px32_k$((it + 1 | 0) % element.get_size_woubt6_k$() | 0));
                        destination_0.add_utx5q5_k$(tmp$ret$5);
                    } while (!(item === last));
                var list = destination_0;
                addAll(destination, list);
            }
            var segments = sorted(destination);
            var fine = coerceAtLeast_0(segments.get_c1px32_k$(segments.get_size_woubt6_k$() / 2 | 0), 2.0);
            var coarse = Math.max(coarseSpacing, fine);
            return new SizingField(loops, fine, coerceIn_1(fine * options.edgeRatio_1, fine, coarse), coarse, options.gradation_1);
        }
        function orientedLayout($this, kind, loops, coarseSpacing, options) {
            var field = sizingField($this, loops, coarseSpacing, options);
            var tmp;
            switch (kind.ordinal_1) {
                case 0:
                    tmp = coreLayout($this, field, quadtreeTriangles($this, field));
                    break;
                case 1:
                    tmp = coreLayout($this, field, fractalTriangles($this, field));
                    break;
                case 2:
                    tmp = pavingLayout($this, field, options);
                    break;
                default:
                    noWhenBranchMatchedException();
                    break;
            }
            return tmp;
        }
        function LatticeTriangle(a, b, c, size) {
            this.a_1 = a;
            this.b_1 = b;
            this.c_1 = c;
            this.size_1 = size;
        }
        function key($this, x, y) {
            return bitwiseOr(shiftLeft(fromInt(x), 32), bitwiseAnd(fromInt(y), new Long(-1, 0)));
        }
        function keyX($this, key) {
            return convertToInt(shiftRight(key, 32));
        }
        function keyY($this, key) {
            return convertToInt(key);
        }
        function bounds($this, loops) {
            var all = flatten(loops);
            var iterator = all.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue = iterator.next_20eer_k$().x_1;
            while (iterator.hasNext_bitz1p_k$()) {
                var v = iterator.next_20eer_k$().x_1;
                var a = minValue;
                minValue = Math.min(a, v);
            }
            var tmp = minValue;
            var iterator_0 = all.iterator_jk1svi_k$();
            if (!iterator_0.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue_0 = iterator_0.next_20eer_k$().y_1;
            while (iterator_0.hasNext_bitz1p_k$()) {
                var v_0 = iterator_0.next_20eer_k$().y_1;
                var a_0 = minValue_0;
                minValue_0 = Math.min(a_0, v_0);
            }
            var tmp_0 = minValue_0;
            var iterator_1 = all.iterator_jk1svi_k$();
            if (!iterator_1.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue = iterator_1.next_20eer_k$().x_1;
            while (iterator_1.hasNext_bitz1p_k$()) {
                var v_1 = iterator_1.next_20eer_k$().x_1;
                var a_1 = maxValue;
                maxValue = Math.max(a_1, v_1);
            }
            var tmp_1 = maxValue;
            var iterator_2 = all.iterator_jk1svi_k$();
            if (!iterator_2.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue_0 = iterator_2.next_20eer_k$().y_1;
            while (iterator_2.hasNext_bitz1p_k$()) {
                var v_2 = iterator_2.next_20eer_k$().y_1;
                var a_2 = maxValue_0;
                maxValue_0 = Math.max(a_2, v_2);
            }
            var tmp$ret$12 = maxValue_0;
            return new Float64Array([tmp, tmp_0, tmp_1, tmp$ret$12]);
        }
        function needsRefinement($this, field, a, b, c, size, finest) {
            if (size <= finest * 1.0001)
                return false;
            var center = new Point((a.x_1 + b.x_1 + c.x_1) / 3, (a.y_1 + b.y_1 + c.y_1) / 3);
            var tmp0 = distance(center, a);
            var tmp0_0 = distance(center, b);
            var b_0 = distance(center, c);
            var b_1 = Math.max(tmp0_0, b_0);
            var radius = Math.max(tmp0, b_1);
            var d = field.distance_enor6e_k$(center);
            var inside = field.inside_xxxi33_k$(center);
            if (!inside && d > radius)
                return false;
            var tmp;
            if (inside) {
                var b_2 = d - radius * 0.5;
                tmp = Math.max(0.0, b_2);
            }
            else {
                tmp = 0.0;
            }
            var clearance = tmp;
            return size > field.target_nopobv_k$(clearance) * 1.0001;
        }
        function RightTriangle(apex, left, right) {
            this.apex_1 = apex;
            this.left_1 = left;
            this.right_1 = right;
            this.leaf_1 = true;
        }
        function LatticeEdge(low, high) {
            this.low_1 = low;
            this.high_1 = high;
        }
        protoOf(LatticeEdge).toString = function () {
            return 'LatticeEdge(low=' + this.low_1.toString() + ', high=' + this.high_1.toString() + ')';
        };
        protoOf(LatticeEdge).hashCode = function () {
            var result = this.low_1.hashCode();
            result = imul(result, 31) + this.high_1.hashCode() | 0;
            return result;
        };
        protoOf(LatticeEdge).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof LatticeEdge))
                return false;
            if (!equalsLong(this.low_1, other.low_1))
                return false;
            if (!equalsLong(this.high_1, other.high_1))
                return false;
            return true;
        };
        function latticeEdge($this, a, b) {
            return compare(a, b) < 0 ? new LatticeEdge(a, b) : new LatticeEdge(b, a);
        }
        function quadtreeTriangles($this, field) {
            var box = bounds($this, field.loops_1);
            var minX = box[0];
            var minY = box[1];
            var maxX = box[2];
            var maxY = box[3];
            var x = field.coarse_1 / field.first_1;
            var tmp = Math.log(x);
            var x_0 = tmp / Math.log(2.0);
            var tmp$ret$2 = Math.floor(x_0);
            var b = numberToInt(tmp$ret$2);
            var tmp$ret$3 = Math.max(0, b);
            var levels = coerceAtMost(tmp$ret$3, 10);
            var rootUnits = 1 << (levels + 1 | 0);
            var unit = field.coarse_1 / rootUnits;
            var x_1 = (maxX - minX) / field.coarse_1;
            var tmp$ret$4 = Math.ceil(x_1);
            var b_0 = numberToInt(tmp$ret$4);
            var columns = Math.max(1, b_0);
            var x_2 = (maxY - minY) / field.coarse_1;
            var tmp$ret$6 = Math.ceil(x_2);
            var b_1 = numberToInt(tmp$ret$6);
            var rows = Math.max(1, b_1);
            var originX = minX - (columns * field.coarse_1 - (maxX - minX)) * 0.5;
            var originY = minY - (rows * field.coarse_1 - (maxY - minY)) * 0.5;
            var world = StructuredMeshFill$quadtreeTriangles$lambda(originX, unit, originY);
            var byEdge = HashMap_init_$Create$();
            var all = ArrayList_init_$Create$();
            var queue = ArrayDeque_init_$Create$();
            var inductionVariable = 0;
            if (inductionVariable < rows)
                do {
                    var j = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < columns)
                        do {
                            var i = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var x0 = imul(i, rootUnits);
                            var y0 = imul(j, rootUnits);
                            var a = key($this, x0, y0);
                            var b_2 = key($this, x0 + rootUnits | 0, y0);
                            var c = key($this, x0 + rootUnits | 0, y0 + rootUnits | 0);
                            var d = key($this, x0, y0 + rootUnits | 0);
                            if (((i + j | 0) % 2 | 0) === 0) {
                                quadtreeTriangles$add(all, queue, byEdge, new RightTriangle(b_2, a, c));
                                quadtreeTriangles$add(all, queue, byEdge, new RightTriangle(d, c, a));
                            }
                            else {
                                quadtreeTriangles$add(all, queue, byEdge, new RightTriangle(a, d, b_2));
                                quadtreeTriangles$add(all, queue, byEdge, new RightTriangle(c, b_2, d));
                            }
                        } while (inductionVariable_0 < columns);
                } while (inductionVariable < rows);
            $l$loop_0: while (true) {
                if (!!queue.isEmpty_y1axqb_k$()) {
                    break $l$loop_0;
                }
                var t = queue.removeFirst_58pi0k_k$();
                if (!t.leaf_1)
                    continue $l$loop_0;
                var a_0 = world(t.apex_1);
                if (needsRefinement($this, field, a_0, world(t.left_1), world(t.right_1), distance(a_0, world(t.left_1)), field.first_1)) {
                    quadtreeTriangles$split(all, byEdge, queue, t);
                }
            }
            var destination = ArrayList_init_$Create$();
            var _iterator__ex2g4s = all.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var element = _iterator__ex2g4s.next_20eer_k$();
                if (element.leaf_1) {
                    destination.add_utx5q5_k$(element);
                }
            }
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination, 10));
            var _iterator__ex2g4s_0 = destination.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$15 = new LatticeTriangle(item.apex_1, item.left_1, item.right_1, distance(world(item.apex_1), world(item.left_1)));
                destination_0.add_utx5q5_k$(tmp$ret$15);
            }
            var leaves = destination_0;
            return to(leaves, world);
        }
        function EquilateralTriangle(a, b, c, size) {
            this.a_1 = a;
            this.b_1 = b;
            this.c_1 = c;
            this.size_1 = size;
        }
        function fractalTriangles($this, field) {
            var box = bounds($this, field.loops_1);
            var x = field.coarse_1 / field.first_1;
            var tmp = Math.log(x);
            var tmp$ret$1 = Math.log(2.0);
            var b = numberToInt(round(tmp / tmp$ret$1));
            var tmp$ret$2 = Math.max(0, b);
            var levels = coerceAtMost(tmp$ret$2, 10);
            var rootSize = 1 << levels;
            var unit = field.coarse_1 / rootSize;
            var rowHeight = field.coarse_1 * 0.8660254037844386;
            var x_0 = (box[3] - box[1]) / rowHeight;
            var tmp$ret$3 = Math.ceil(x_0);
            var b_0 = numberToInt(tmp$ret$3);
            var rows = Math.max(1, b_0);
            var originY = box[1] - (rows * rowHeight - (box[3] - box[1])) * 0.5;
            var originX = box[0];
            var world = StructuredMeshFill$fractalTriangles$lambda(originX, unit, originY);
            var vertices = HashSet_init_$Create$();
            var leaves = LinkedHashSet_init_$Create$();
            var queue = ArrayDeque_init_$Create$();
            var width = box[2] - box[0];
            var inductionVariable = -1;
            if (inductionVariable <= rows)
                do {
                    var j = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var q = imul(j, rootSize);
                    var x_1 = (-q | 0) * 0.5 / rootSize;
                    var tmp$ret$5 = Math.floor(x_1);
                    var from = numberToInt(tmp$ret$5) - 1 | 0;
                    var x_2 = (width / unit - q * 0.5) / rootSize;
                    var tmp$ret$6 = Math.ceil(x_2);
                    var to_0 = numberToInt(tmp$ret$6) + 1 | 0;
                    var inductionVariable_0 = from;
                    if (inductionVariable_0 <= to_0)
                        do {
                            var i = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var p = imul(i, rootSize);
                            fractalTriangles$add(leaves, queue, vertices, new EquilateralTriangle(key($this, p, q), key($this, p + rootSize | 0, q), key($this, p, q + rootSize | 0), rootSize));
                            fractalTriangles$add(leaves, queue, vertices, new EquilateralTriangle(key($this, p + rootSize | 0, q), key($this, p + rootSize | 0, q + rootSize | 0), key($this, p, q + rootSize | 0), rootSize));
                        } while (!(i === to_0));
                } while (!(j === rows));
            $l$loop_0: while (true) {
                var tmp_0;
                if (!queue.isEmpty_y1axqb_k$()) {
                    tmp_0 = leaves.get_size_woubt6_k$() < 24000;
                }
                else {
                    tmp_0 = false;
                }
                if (!tmp_0) {
                    break $l$loop_0;
                }
                var t = queue.removeFirst_58pi0k_k$();
                if (!leaves.contains_aljjnj_k$(t) || t.size_1 < 2)
                    continue $l$loop_0;
                if (needsRefinement($this, field, world(t.a_1), world(t.b_1), world(t.c_1), t.size_1 * unit, field.first_1 * 1.4142135623730951)) {
                    fractalTriangles$refine(leaves, queue, vertices, t);
                }
            }
            queue.clear_j9egeb_k$();
            do {
                var changed = false;
                var _iterator__ex2g4s = toList_0(leaves).iterator_jk1svi_k$();
                $l$loop_1: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var t_0 = _iterator__ex2g4s.next_20eer_k$();
                    if (!leaves.contains_aljjnj_k$(t_0) || t_0.size_1 < 2 || leaves.get_size_woubt6_k$() >= 24000)
                        continue $l$loop_1;
                    var hanging = 0;
                    var deep = false;
                    var _iterator__ex2g4s_0 = fractalTriangles$edges(t_0).iterator_jk1svi_k$();
                    $l$loop_2: while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                        var _destruct__k2r9zo = _iterator__ex2g4s_0.next_20eer_k$();
                        var p_0 = _destruct__k2r9zo.component1_7eebsc_k$();
                        var q_0 = _destruct__k2r9zo.component2_7eebsb_k$();
                        if (!vertices.contains_aljjnj_k$(fractalTriangles$mid(p_0, q_0)))
                            continue $l$loop_2;
                        hanging = hanging + 1 | 0;
                        if ((t_0.size_1 % 4 | 0) === 0) {
                            var dx = (keyX($this, q_0) - keyX($this, p_0) | 0) / 4 | 0;
                            var dy = (keyY($this, q_0) - keyY($this, p_0) | 0) / 4 | 0;
                            if (vertices.contains_aljjnj_k$(key($this, keyX($this, p_0) + dx | 0, keyY($this, p_0) + dy | 0)) || vertices.contains_aljjnj_k$(key($this, keyX($this, p_0) + imul(dx, 3) | 0, keyY($this, p_0) + imul(dy, 3) | 0)))
                                deep = true;
                        }
                    }
                    if (deep || hanging === 3) {
                        fractalTriangles$refine(leaves, queue, vertices, t_0);
                        changed = true;
                    }
                }
            } while (changed);
            var output = ArrayList_init_$Create$();
            var _iterator__ex2g4s_1 = leaves.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var t_1 = _iterator__ex2g4s_1.next_20eer_k$();
                var s = t_1.size_1 * unit;
                var corners = listOf_0([t_1.a_1, t_1.b_1, t_1.c_1]);
                var tmp_1;
                if (t_1.size_1 < 2) {
                    var list = ArrayList_init_$Create$_0(3);
                    var inductionVariable_1 = 0;
                    if (inductionVariable_1 < 3)
                        do {
                            var index = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            list.add_utx5q5_k$(false);
                        } while (inductionVariable_1 < 3);
                    tmp_1 = list;
                }
                else {
                    var list_0 = ArrayList_init_$Create$_0(3);
                    var inductionVariable_2 = 0;
                    if (inductionVariable_2 < 3)
                        do {
                            var index_0 = inductionVariable_2;
                            inductionVariable_2 = inductionVariable_2 + 1 | 0;
                            var tmp$ret$18 = vertices.contains_aljjnj_k$(fractalTriangles$mid(corners.get_c1px32_k$(index_0), corners.get_c1px32_k$((index_0 + 1 | 0) % 3 | 0)));
                            list_0.add_utx5q5_k$(tmp$ret$18);
                        } while (inductionVariable_2 < 3);
                    tmp_1 = list_0;
                }
                var hanging_0 = tmp_1;
                var tmp$ret$19;
                $l$block: {
                    var tmp_2;
                    if (isInterface(hanging_0, Collection)) {
                        tmp_2 = hanging_0.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_2 = false;
                    }
                    if (tmp_2) {
                        tmp$ret$19 = 0;
                        break $l$block;
                    }
                    var count = 0;
                    var _iterator__ex2g4s_2 = hanging_0.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s_2.next_20eer_k$();
                        if (element) {
                            count = count + 1 | 0;
                            checkCountOverflow(count);
                        }
                    }
                    tmp$ret$19 = count;
                }
                switch (tmp$ret$19) {
                    case 0:
                        var element_0 = new LatticeTriangle(t_1.a_1, t_1.b_1, t_1.c_1, s);
                        output.add_utx5q5_k$(element_0);
                        break;
                    case 1:
                        var i_0 = hanging_0.indexOf_si1fv9_k$(true);
                        var p_1 = corners.get_c1px32_k$(i_0);
                        var q_1 = corners.get_c1px32_k$((i_0 + 1 | 0) % 3 | 0);
                        var o = corners.get_c1px32_k$((i_0 + 2 | 0) % 3 | 0);
                        var m = fractalTriangles$mid(p_1, q_1);
                        var element_1 = new LatticeTriangle(p_1, m, o, s * 0.5);
                        output.add_utx5q5_k$(element_1);
                        var element_2 = new LatticeTriangle(m, q_1, o, s * 0.5);
                        output.add_utx5q5_k$(element_2);
                        break;
                    default:
                        var free = hanging_0.indexOf_si1fv9_k$(false);
                        var b_1 = corners.get_c1px32_k$(free);
                        var c = corners.get_c1px32_k$((free + 1 | 0) % 3 | 0);
                        var a = corners.get_c1px32_k$((free + 2 | 0) % 3 | 0);
                        var ma = fractalTriangles$mid(c, a);
                        var mb = fractalTriangles$mid(a, b_1);
                        var element_3 = new LatticeTriangle(a, mb, ma, s * 0.5);
                        output.add_utx5q5_k$(element_3);
                        var element_4 = new LatticeTriangle(mb, b_1, c, s * 0.5);
                        output.add_utx5q5_k$(element_4);
                        var element_5 = new LatticeTriangle(mb, c, ma, s * 0.5);
                        output.add_utx5q5_k$(element_5);
                        break;
                }
            }
            return to(output, world);
        }
        function coreLayout($this, field, lattice) {
            var candidates = lattice.component1_7eebsc_k$();
            var world = lattice.component2_7eebsb_k$();
            var positions = HashMap_init_$Create$();
            var clearance = HashMap_init_$Create$();
            var vertexIds = HashMap_init_$Create$();
            var corePoints = ArrayList_init_$Create$();
            var kept = ArrayList_init_$Create$();
            var _iterator__ex2g4s = candidates.iterator_jk1svi_k$();
            $l$loop_0: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var t = _iterator__ex2g4s.next_20eer_k$();
                var limit = 0.6 * t.size_1;
                if (coreLayout$vertexDepth(clearance, positions, world, field, t.a_1) < limit || coreLayout$vertexDepth(clearance, positions, world, field, t.b_1) < limit || coreLayout$vertexDepth(clearance, positions, world, field, t.c_1) < limit)
                    continue $l$loop_0;
                var a = coreLayout$point(positions, world, t.a_1);
                var b = coreLayout$point(positions, world, t.b_1);
                var c = coreLayout$point(positions, world, t.c_1);
                var probes = listOf_0([lerp(a, b, 0.5), lerp(b, c, 0.5), lerp(c, a, 0.5), new Point((a.x_1 + b.x_1 + c.x_1) / 3, (a.y_1 + b.y_1 + c.y_1) / 3)]);
                var tmp$ret$2;
                $l$block_0: {
                    var tmp;
                    if (isInterface(probes, Collection)) {
                        tmp = probes.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp = false;
                    }
                    if (tmp) {
                        tmp$ret$2 = false;
                        break $l$block_0;
                    }
                    var _iterator__ex2g4s_0 = probes.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s_0.next_20eer_k$();
                        if (coreLayout$depth(field, element) < limit * 0.5) {
                            tmp$ret$2 = true;
                            break $l$block_0;
                        }
                    }
                    tmp$ret$2 = false;
                }
                if (tmp$ret$2)
                    continue $l$loop_0;
                var this_0 = listOf_0([t.a_1, t.b_1, t.c_1]);
                var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
                var _iterator__ex2g4s_1 = this_0.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s_1.next_20eer_k$();
                    var value = vertexIds.get_wei43m_k$(item);
                    var tmp_0;
                    if (value == null) {
                        var element_0 = coreLayout$point(positions, world, item);
                        corePoints.add_utx5q5_k$(element_0);
                        var answer = get_lastIndex(corePoints);
                        vertexIds.put_4fpzoq_k$(item, answer);
                        tmp_0 = answer;
                    }
                    else {
                        tmp_0 = value;
                    }
                    var tmp$ret$6 = tmp_0;
                    destination.add_utx5q5_k$(tmp$ret$6);
                }
                var ids = destination;
                var tmp_1;
                if (cross(a, b, c) > 0) {
                    tmp_1 = new Int32Array([ids.get_c1px32_k$(0), ids.get_c1px32_k$(1), ids.get_c1px32_k$(2)]);
                }
                else {
                    tmp_1 = new Int32Array([ids.get_c1px32_k$(0), ids.get_c1px32_k$(2), ids.get_c1px32_k$(1)]);
                }
                var element_1 = tmp_1;
                kept.add_utx5q5_k$(element_1);
            }
            var domainPoints = flatten(field.loops_1);
            var cursor = { _v: 0 };
            var this_1 = field.loops_1;
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var _iterator__ex2g4s_2 = this_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_2.next_20eer_k$();
                var tmp_2 = 0;
                var tmp_3 = item_0.get_size_woubt6_k$();
                var tmp_4 = new Int32Array(tmp_3);
                while (tmp_2 < tmp_3) {
                    var tmp_5 = tmp_2;
                    tmp_4[tmp_5] = cursor._v + tmp_5 | 0;
                    tmp_2 = tmp_2 + 1 | 0;
                }
                cursor._v = cursor._v + item_0.get_size_woubt6_k$() | 0;
                destination_0.add_utx5q5_k$(tmp_4);
            }
            var domainIds = destination_0;
            var cleaned = cleanCore($this, kept);
            if (cleaned.isEmpty_y1axqb_k$()) {
                return new Layout(domainPoints, emptyList(), listOf(new Region(domainIds, emptyList(), field.fine_1)), corePoints);
            }
            var remap = HashMap_init_$Create$();
            var points = toMutableList(domainPoints);
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(cleaned, 10));
            var _iterator__ex2g4s_3 = cleaned.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp$ret$21 = new Triangle(coreLayout$global(remap, points, corePoints, item_1[0]), coreLayout$global(remap, points, corePoints, item_1[1]), coreLayout$global(remap, points, corePoints, item_1[2]));
                destination_1.add_utx5q5_k$(tmp$ret$21);
            }
            var triangles = destination_1;
            var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(triangles, 10));
            var _iterator__ex2g4s_4 = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s_4.next_20eer_k$();
                var tmp$ret$24 = new Int32Array([item_2.a_1, item_2.b_1, item_2.c_1]);
                destination_2.add_utx5q5_k$(tmp$ret$24);
            }
            var tmp0_elvis_lhs = traceBoundary($this, destination_2);
            var tmp_6;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_6 = tmp0_elvis_lhs;
            }
            var coreLoops = tmp_6;
            conformRim($this, points, triangles, coreLoops, field);
            var tmp1_elvis_lhs = gapRegions($this, points, domainIds, coreLoops);
            var tmp_7;
            if (tmp1_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_7 = tmp1_elvis_lhs;
            }
            var regions = tmp_7;
            var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(regions, 10));
            var _iterator__ex2g4s_5 = regions.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var item_3 = _iterator__ex2g4s_5.next_20eer_k$();
                var tmp_8 = StructuredMeshFill_instance;
                var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(item_3, 10));
                var _iterator__ex2g4s_6 = item_3.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_6.hasNext_bitz1p_k$()) {
                    var item_4 = _iterator__ex2g4s_6.next_20eer_k$();
                    var destination_5 = ArrayList_init_$Create$_0(item_4.length);
                    var inductionVariable = 0;
                    var last = item_4.length;
                    while (inductionVariable < last) {
                        var item_5 = item_4[inductionVariable];
                        inductionVariable = inductionVariable + 1 | 0;
                        var tmp$ret$34 = points.get_c1px32_k$(item_5);
                        destination_5.add_utx5q5_k$(tmp$ret$34);
                    }
                    destination_4.add_utx5q5_k$(destination_5);
                }
                var tmp$ret$28 = new Region(item_3, tmp_8.hexLattice_4y830_k$(destination_4, field.first_1, 1.0), field.first_1);
                destination_3.add_utx5q5_k$(tmp$ret$28);
            }
            return new Layout(points, triangles, destination_3, corePoints);
        }
        function cleanCore($this, input) {
            var triangles = input;
            var inductionVariable = 0;
            if (inductionVariable < 64)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var directed = HashSet_init_$Create$();
                    var _iterator__ex2g4s = triangles.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var t = _iterator__ex2g4s.next_20eer_k$();
                        var inductionVariable_0 = 0;
                        if (inductionVariable_0 <= 2)
                            do {
                                var s = inductionVariable_0;
                                inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                var element = pair(StructuredMeshFill_instance, t[s], t[(s + 1 | 0) % 3 | 0]);
                                directed.add_utx5q5_k$(element);
                            } while (inductionVariable_0 <= 2);
                    }
                    var outgoing = HashMap_init_$Create$();
                    var boundaryCount = new Int32Array(triangles.get_size_woubt6_k$());
                    var iterator = triangles.iterator_jk1svi_k$();
                    var index_0 = 0;
                    while (iterator.hasNext_bitz1p_k$()) {
                        var index_1 = index_0;
                        index_0 = index_0 + 1 | 0;
                        var t_0 = iterator.next_20eer_k$();
                        var inductionVariable_1 = 0;
                        if (inductionVariable_1 <= 2)
                            do {
                                var s_0 = inductionVariable_1;
                                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                var a = t_0[s_0];
                                var b = t_0[(s_0 + 1 | 0) % 3 | 0];
                                if (!directed.contains_aljjnj_k$(pair(StructuredMeshFill_instance, b, a))) {
                                    boundaryCount[index_1] = boundaryCount[index_1] + 1 | 0;
                                    var tmp0_elvis_lhs = outgoing.get_wei43m_k$(a);
                                    var value = (tmp0_elvis_lhs == null ? 0 : tmp0_elvis_lhs) + 1 | 0;
                                    outgoing.put_4fpzoq_k$(a, value);
                                }
                            } while (inductionVariable_1 <= 2);
                    }
                    var result = LinkedHashMap_init_$Create$_0();
                    var _iterator__ex2g4s_0 = outgoing.get_entries_p20ztl_k$().iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                        var entry = _iterator__ex2g4s_0.next_20eer_k$();
                        if (entry.get_value_j01efc_k$() > 1) {
                            result.put_4fpzoq_k$(entry.get_key_18j28a_k$(), entry.get_value_j01efc_k$());
                        }
                    }
                    var pinches = result.get_keys_wop4xp_k$();
                    var tmp0 = triangles;
                    var destination = ArrayList_init_$Create$();
                    var index_2 = 0;
                    var _iterator__ex2g4s_1 = tmp0.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                        var item = _iterator__ex2g4s_1.next_20eer_k$();
                        var _unary__edvuaz = index_2;
                        index_2 = _unary__edvuaz + 1 | 0;
                        var index_3 = checkIndexOverflow(_unary__edvuaz);
                        var tmp;
                        if (boundaryCount[index_3] < 3) {
                            var tmp_0;
                            if (boundaryCount[index_3] > 0) {
                                var tmp$ret$12;
                                $l$block: {
                                    var inductionVariable_2 = 0;
                                    var last = item.length;
                                    while (inductionVariable_2 < last) {
                                        var element_0 = item[inductionVariable_2];
                                        inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                        if (pinches.contains_aljjnj_k$(element_0)) {
                                            tmp$ret$12 = true;
                                            break $l$block;
                                        }
                                    }
                                    tmp$ret$12 = false;
                                }
                                tmp_0 = tmp$ret$12;
                            }
                            else {
                                tmp_0 = false;
                            }
                            tmp = !tmp_0;
                        }
                        else {
                            tmp = false;
                        }
                        if (tmp) {
                            destination.add_utx5q5_k$(item);
                        }
                    }
                    var survivors = destination;
                    if (survivors.get_size_woubt6_k$() === triangles.get_size_woubt6_k$())
                        return triangles;
                    triangles = survivors;
                } while (inductionVariable < 64);
            return triangles;
        }
        function pair($this, a, b) {
            return bitwiseOr(shiftLeft(fromInt(a), 32), bitwiseAnd(fromInt(b), new Long(-1, 0)));
        }
        function conformRim($this, points, triangles, rims, field) {
            var incident = HashMap_init_$Create$();
            var _iterator__ex2g4s = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var t = _iterator__ex2g4s.next_20eer_k$();
                var indexedObject = new Int32Array([t.a_1, t.b_1, t.c_1]);
                var inductionVariable = 0;
                var last = indexedObject.length;
                while (inductionVariable < last) {
                    var v = indexedObject[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    var value = incident.get_wei43m_k$(v);
                    var tmp;
                    if (value == null) {
                        var answer = ArrayList_init_$Create$();
                        incident.put_4fpzoq_k$(v, answer);
                        tmp = answer;
                    }
                    else {
                        tmp = value;
                    }
                    tmp.add_utx5q5_k$(t);
                }
            }
            var inductionVariable_0 = 0;
            if (inductionVariable_0 < 2)
                do {
                    var index = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var _iterator__ex2g4s_0 = rims.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                        var rim = _iterator__ex2g4s_0.next_20eer_k$();
                        var inductionVariable_1 = 0;
                        var last_0 = rim.length;
                        $l$loop: while (inductionVariable_1 < last_0) {
                            var i = inductionVariable_1;
                            var v_0 = rim[inductionVariable_1];
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var p = points.get_c1px32_k$(v_0);
                            var depth = field.distance_enor6e_k$(p);
                            var target = 0.8660254037844386 * 0.5 * (distance(p, points.get_c1px32_k$(rim[(i + 1 | 0) % rim.length | 0])) + distance(p, points.get_c1px32_k$(rim[((i - 1 | 0) + rim.length | 0) % rim.length | 0])));
                            var gx = field.distance_enor6e_k$(new Point(p.x_1 + 0.5, p.y_1)) - field.distance_enor6e_k$(new Point(p.x_1 - 0.5, p.y_1));
                            var gy = field.distance_enor6e_k$(new Point(p.x_1, p.y_1 + 0.5)) - field.distance_enor6e_k$(new Point(p.x_1, p.y_1 - 0.5));
                            var norm = hypot(gx, gy);
                            if (norm < 1.0E-6)
                                continue $l$loop;
                            var iterator = getValue(incident, v_0).iterator_jk1svi_k$();
                            if (!iterator.hasNext_bitz1p_k$())
                                throw NoSuchElementException_init_$Create$();
                            var t_0 = iterator.next_20eer_k$();
                            var tmp0 = listOf_0([t_0.a_1, t_0.b_1, t_0.c_1]);
                            var destination = ArrayList_init_$Create$();
                            var _iterator__ex2g4s_1 = tmp0.iterator_jk1svi_k$();
                            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                                var element = _iterator__ex2g4s_1.next_20eer_k$();
                                if (!(element === v_0)) {
                                    destination.add_utx5q5_k$(element);
                                }
                            }
                            var iterator_0 = destination.iterator_jk1svi_k$();
                            if (!iterator_0.hasNext_bitz1p_k$())
                                throw NoSuchElementException_init_$Create$();
                            var it = iterator_0.next_20eer_k$();
                            var minValue = distance(points.get_c1px32_k$(it), p);
                            while (iterator_0.hasNext_bitz1p_k$()) {
                                var it_0 = iterator_0.next_20eer_k$();
                                var v_1 = distance(points.get_c1px32_k$(it_0), p);
                                var a = minValue;
                                minValue = Math.min(a, v_1);
                            }
                            var minValue_0 = minValue;
                            while (iterator.hasNext_bitz1p_k$()) {
                                var t_1 = iterator.next_20eer_k$();
                                var tmp0_0 = listOf_0([t_1.a_1, t_1.b_1, t_1.c_1]);
                                var destination_0 = ArrayList_init_$Create$();
                                var _iterator__ex2g4s_2 = tmp0_0.iterator_jk1svi_k$();
                                while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                                    var element_0 = _iterator__ex2g4s_2.next_20eer_k$();
                                    if (!(element_0 === v_0)) {
                                        destination_0.add_utx5q5_k$(element_0);
                                    }
                                }
                                var iterator_1 = destination_0.iterator_jk1svi_k$();
                                if (!iterator_1.hasNext_bitz1p_k$())
                                    throw NoSuchElementException_init_$Create$();
                                var it_1 = iterator_1.next_20eer_k$();
                                var minValue_1 = distance(points.get_c1px32_k$(it_1), p);
                                while (iterator_1.hasNext_bitz1p_k$()) {
                                    var it_2 = iterator_1.next_20eer_k$();
                                    var v_2 = distance(points.get_c1px32_k$(it_2), p);
                                    var a_0 = minValue_1;
                                    minValue_1 = Math.min(a_0, v_2);
                                }
                                var v_3 = minValue_1;
                                var a_1 = minValue_0;
                                minValue_0 = Math.min(a_1, v_3);
                            }
                            var shortest = minValue_0;
                            var reach = 0.4 * shortest;
                            var step = coerceIn_1(target - depth, -reach, reach);
                            var inductionVariable_2 = 0;
                            if (inductionVariable_2 < 4)
                                $l$loop_1: do {
                                    var attempt = inductionVariable_2;
                                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                                    var x = step;
                                    if (Math.abs(x) < 0.25)
                                        break $l$loop_1;
                                    var moved = snap(new Point(p.x_1 + gx / norm * step, p.y_1 + gy / norm * step));
                                    if (conformRim$acceptable(field, incident, points, v_0, moved, target)) {
                                        points.set_82063s_k$(v_0, moved);
                                        break $l$loop_1;
                                    }
                                    step = step * 0.5;
                                } while (inductionVariable_2 < 4);
                        }
                    }
                } while (inductionVariable_0 < 2);
        }
        function traceBoundary($this, triangles) {
            var directed = HashSet_init_$Create$();
            var _iterator__ex2g4s = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var t = _iterator__ex2g4s.next_20eer_k$();
                var inductionVariable = 0;
                if (inductionVariable <= 2)
                    do {
                        var s = inductionVariable;
                        inductionVariable = inductionVariable + 1 | 0;
                        var element = pair($this, t[s], t[(s + 1 | 0) % 3 | 0]);
                        directed.add_utx5q5_k$(element);
                    } while (inductionVariable <= 2);
            }
            var next = HashMap_init_$Create$();
            var _iterator__ex2g4s_0 = triangles.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var t_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var inductionVariable_0 = 0;
                if (inductionVariable_0 <= 2)
                    do {
                        var s_0 = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var a = t_0[s_0];
                        var b = t_0[(s_0 + 1 | 0) % 3 | 0];
                        if (!directed.contains_aljjnj_k$(pair($this, b, a))) {
                            if (!(next.put_4fpzoq_k$(a, b) == null))
                                return null;
                        }
                    } while (inductionVariable_0 <= 2);
            }
            var loops = ArrayList_init_$Create$();
            var visited = HashSet_init_$Create$();
            var _iterator__ex2g4s_1 = next.get_keys_wop4xp_k$().iterator_jk1svi_k$();
            $l$loop: while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var start = _iterator__ex2g4s_1.next_20eer_k$();
                if (visited.contains_aljjnj_k$(start))
                    continue $l$loop;
                var loop = ArrayList_init_$Create$();
                var v = start;
                while (!visited.contains_aljjnj_k$(v)) {
                    var element_0 = v;
                    visited.add_utx5q5_k$(element_0);
                    var element_1 = v;
                    loop.add_utx5q5_k$(element_1);
                    var tmp0_elvis_lhs = next.get_wei43m_k$(v);
                    var tmp;
                    if (tmp0_elvis_lhs == null) {
                        return null;
                    }
                    else {
                        tmp = tmp0_elvis_lhs;
                    }
                    v = tmp;
                }
                if (!(v === start) || loop.get_size_woubt6_k$() < 3)
                    return null;
                var element_2 = toIntArray(loop);
                loops.add_utx5q5_k$(element_2);
            }
            return loops;
        }
        function gapRegions($this, points, domain, core) {
            var loops = plus(domain, core);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(loops, 10));
            var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var destination_0 = ArrayList_init_$Create$_0(item.length);
                var inductionVariable = 0;
                var last = item.length;
                while (inductionVariable < last) {
                    var item_0 = item[inductionVariable];
                    inductionVariable = inductionVariable + 1 | 0;
                    var tmp$ret$5 = points.get_c1px32_k$(item_0);
                    destination_0.add_utx5q5_k$(tmp$ret$5);
                }
                destination.add_utx5q5_k$(destination_0);
            }
            var polygons = destination;
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(polygons, 10));
            var _iterator__ex2g4s_0 = polygons.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_0.next_20eer_k$();
                var tmp$ret$8 = signedAreaTwice(item_1);
                destination_1.add_utx5q5_k$(tmp$ret$8);
            }
            var areas = destination_1;
            var tmp = 0;
            var tmp_0 = loops.get_size_woubt6_k$();
            var tmp_1 = new Int32Array(tmp_0);
            while (tmp < tmp_0) {
                tmp_1[tmp] = -1;
                tmp = tmp + 1 | 0;
            }
            var parents = tmp_1;
            var inductionVariable_0 = 0;
            var last_0 = loops.get_size_woubt6_k$() - 1 | 0;
            if (inductionVariable_0 <= last_0)
                do {
                    var i = inductionVariable_0;
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var best = -1;
                    var inductionVariable_1 = 0;
                    var last_1 = loops.get_size_woubt6_k$() - 1 | 0;
                    if (inductionVariable_1 <= last_1)
                        $l$loop_0: do {
                            var j = inductionVariable_1;
                            inductionVariable_1 = inductionVariable_1 + 1 | 0;
                            var tmp_2;
                            if (i === j) {
                                tmp_2 = true;
                            }
                            else {
                                var x = areas.get_c1px32_k$(j);
                                var tmp_3 = Math.abs(x);
                                var x_0 = areas.get_c1px32_k$(i);
                                tmp_2 = tmp_3 <= Math.abs(x_0);
                            }
                            if (tmp_2)
                                continue $l$loop_0;
                            if (!pointInPolygon(polygons.get_c1px32_k$(i).get_c1px32_k$(0), polygons.get_c1px32_k$(j)))
                                continue $l$loop_0;
                            var tmp_4;
                            if (best < 0) {
                                tmp_4 = true;
                            }
                            else {
                                var x_1 = areas.get_c1px32_k$(j);
                                var tmp_5 = Math.abs(x_1);
                                var x_2 = areas.get_c1px32_k$(best);
                                tmp_4 = tmp_5 < Math.abs(x_2);
                            }
                            if (tmp_4)
                                best = j;
                        } while (inductionVariable_1 <= last_1);
                    parents[i] = best;
                } while (inductionVariable_0 <= last_0);
            var tmp0 = get_indices(loops);
            var tmp$ret$14;
            $l$block_0: {
                var tmp_6;
                if (isInterface(tmp0, Collection)) {
                    tmp_6 = tmp0.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_6 = false;
                }
                if (tmp_6) {
                    tmp$ret$14 = false;
                    break $l$block_0;
                }
                var inductionVariable_2 = tmp0.first_1;
                var last_2 = tmp0.last_1;
                if (inductionVariable_2 <= last_2)
                    do {
                        var element = inductionVariable_2;
                        inductionVariable_2 = inductionVariable_2 + 1 | 0;
                        var it = element;
                        if (!gapRegions$bindsFace(domain, areas, it) && (parents[it] < 0 || !gapRegions$bindsFace(domain, areas, parents[it]))) {
                            tmp$ret$14 = true;
                            break $l$block_0;
                        }
                    } while (!(element === last_2));
                tmp$ret$14 = false;
            }
            if (tmp$ret$14)
                return null;
            var tmp0_0 = get_indices(loops);
            var tmp$ret$16;
            $l$block_2: {
                var tmp_7;
                if (isInterface(tmp0_0, Collection)) {
                    tmp_7 = tmp0_0.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_7 = false;
                }
                if (tmp_7) {
                    tmp$ret$16 = false;
                    break $l$block_2;
                }
                var inductionVariable_3 = tmp0_0.first_1;
                var last_3 = tmp0_0.last_1;
                if (inductionVariable_3 <= last_3)
                    do {
                        var element_0 = inductionVariable_3;
                        inductionVariable_3 = inductionVariable_3 + 1 | 0;
                        var it_0 = element_0;
                        if (it_0 > 0 && gapRegions$bindsFace(domain, areas, it_0) && (parents[it_0] < 0 || gapRegions$bindsFace(domain, areas, parents[it_0]))) {
                            tmp$ret$16 = true;
                            break $l$block_2;
                        }
                    } while (!(element_0 === last_3));
                tmp$ret$16 = false;
            }
            if (tmp$ret$16)
                return null;
            var tmp0_1 = get_indices(loops);
            var destination_2 = ArrayList_init_$Create$();
            var inductionVariable_4 = tmp0_1.first_1;
            var last_4 = tmp0_1.last_1;
            if (inductionVariable_4 <= last_4)
                do {
                    var element_1 = inductionVariable_4;
                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                    var p0 = element_1;
                    if (gapRegions$bindsFace(domain, areas, p0)) {
                        destination_2.add_utx5q5_k$(element_1);
                    }
                } while (!(element_1 === last_4));
            var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_2, 10));
            var _iterator__ex2g4s_1 = destination_2.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s_1.next_20eer_k$();
                var tmp_8 = listOf(gapRegions$oriented(areas, loops, item_2, true));
                var tmp0_2 = get_indices(loops);
                var destination_4 = ArrayList_init_$Create$();
                var inductionVariable_5 = tmp0_2.first_1;
                var last_5 = tmp0_2.last_1;
                if (inductionVariable_5 <= last_5)
                    do {
                        var element_2 = inductionVariable_5;
                        inductionVariable_5 = inductionVariable_5 + 1 | 0;
                        if (parents[element_2] === item_2) {
                            destination_4.add_utx5q5_k$(element_2);
                        }
                    } while (!(element_2 === last_5));
                var destination_5 = ArrayList_init_$Create$_0(collectionSizeOrDefault(destination_4, 10));
                var _iterator__ex2g4s_2 = destination_4.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                    var item_3 = _iterator__ex2g4s_2.next_20eer_k$();
                    var tmp$ret$29 = gapRegions$oriented(areas, loops, item_3, false);
                    destination_5.add_utx5q5_k$(tmp$ret$29);
                }
                var tmp$ret$23 = plus(tmp_8, destination_5);
                destination_3.add_utx5q5_k$(tmp$ret$23);
            }
            return destination_3;
        }
        function pavingLayout($this, field, options) {
            var points = toMutableList(flatten(field.loops_1));
            var cursor = { _v: 0 };
            var this_0 = field.loops_1;
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s.next_20eer_k$();
                var tmp = 0;
                var tmp_0 = item.get_size_woubt6_k$();
                var tmp_1 = new Int32Array(tmp_0);
                while (tmp < tmp_0) {
                    var tmp_2 = tmp;
                    tmp_1[tmp_2] = cursor._v + tmp_2 | 0;
                    tmp = tmp + 1 | 0;
                }
                cursor._v = cursor._v + item.get_size_woubt6_k$() | 0;
                destination.add_utx5q5_k$(tmp_1);
            }
            var rows = toMutableList(destination);
            var depths = new Float64Array(rows.get_size_woubt6_k$());
            var tmp_3 = 0;
            var tmp_4 = rows.get_size_woubt6_k$();
            var tmp_5 = booleanArray(tmp_4);
            while (tmp_3 < tmp_4) {
                tmp_5[tmp_3] = true;
                tmp_3 = tmp_3 + 1 | 0;
            }
            var active = tmp_5;
            var triangles = ArrayList_init_$Create$();
            var times = coerceIn(options.maxRows_1, 0, 24);
            var inductionVariable = 0;
            if (inductionVariable < times)
                do {
                    var index = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    $l$block_0: {
                        var tmp$ret$10;
                        $l$block: {
                            var inductionVariable_0 = 0;
                            var last = active.length;
                            while (inductionVariable_0 < last) {
                                var element = active[inductionVariable_0];
                                inductionVariable_0 = inductionVariable_0 + 1 | 0;
                                if (element) {
                                    tmp$ret$10 = false;
                                    break $l$block;
                                }
                            }
                            tmp$ret$10 = true;
                        }
                        if (tmp$ret$10) {
                            break $l$block_0;
                        }
                        var inductionVariable_1 = 0;
                        var last_0 = rows.get_size_woubt6_k$() - 1 | 0;
                        if (inductionVariable_1 <= last_0)
                            $l$loop_0: do {
                                var i = inductionVariable_1;
                                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                                if (!active[i])
                                    continue $l$loop_0;
                                var row = rows.get_c1px32_k$(i);
                                var next = advanceRow(StructuredMeshFill_instance, field, points, rows, i, depths[i]);
                                if (next == null) {
                                    active[i] = false;
                                    continue $l$loop_0;
                                }
                                var positions = next.component1_7eebsc_k$();
                                var anchors = next.component2_7eebsb_k$();
                                var step = next.component3_7eebsa_k$();
                                var tmp_6 = 0;
                                var tmp_7 = positions.get_size_woubt6_k$();
                                var tmp_8 = new Int32Array(tmp_7);
                                while (tmp_6 < tmp_7) {
                                    var tmp_9 = tmp_6;
                                    tmp_8[tmp_9] = points.get_size_woubt6_k$() + tmp_9 | 0;
                                    tmp_6 = tmp_6 + 1 | 0;
                                }
                                var ids = tmp_8;
                                addAll(points, positions);
                                var elements = EdgeBandBuilder_instance.zipRows_5apa29_k$(row, ids, anchors);
                                addAll(triangles, elements);
                                rows.set_82063s_k$(i, ids);
                                depths[i] = depths[i] + step;
                            } while (inductionVariable_1 <= last_0);
                    }
                } while (inductionVariable < times);
            var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(rows, 10));
            var _iterator__ex2g4s_0 = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item_0 = _iterator__ex2g4s_0.next_20eer_k$();
                var destination_1 = ArrayList_init_$Create$_0(item_0.length);
                var inductionVariable_2 = 0;
                var last_1 = item_0.length;
                while (inductionVariable_2 < last_1) {
                    var item_1 = item_0[inductionVariable_2];
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    var tmp$ret$20 = points.get_c1px32_k$(item_1);
                    destination_1.add_utx5q5_k$(tmp$ret$20);
                }
                destination_0.add_utx5q5_k$(destination_1);
            }
            var free = destination_0;
            if (!validDomain(free))
                return null;
            var sum = 0;
            var _iterator__ex2g4s_1 = field.loops_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                var element_0 = _iterator__ex2g4s_1.next_20eer_k$();
                var tmp_10 = sum;
                sum = tmp_10 + element_0.get_size_woubt6_k$() | 0;
            }
            var tmp$ret$21 = sum;
            var paved = drop(points, tmp$ret$21);
            var centerField = sizingField($this, free, field.coarse_1, options);
            var center = coreLayout($this, centerField, fractalTriangles($this, centerField));
            if (center == null) {
                var candidates = $this.hexLattice$default_75mfjf_k$(free, centerField.coarse_1);
                return new Layout(points, triangles, listOf(new Region(toList_0(rows), candidates, centerField.first_1)), plus(paved, candidates));
            }
            var destination_2 = ArrayList_init_$Create$();
            var _iterator__ex2g4s_2 = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var element_1 = _iterator__ex2g4s_2.next_20eer_k$();
                var list = toList(element_1);
                addAll(destination_2, list);
            }
            var rowIds = destination_2;
            var shift = points.get_size_woubt6_k$() - rowIds.get_size_woubt6_k$() | 0;
            var elements_0 = drop(center.points_1, rowIds.get_size_woubt6_k$());
            addAll(points, elements_0);
            var this_1 = center.triangles_1;
            var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var _iterator__ex2g4s_3 = this_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s_3.next_20eer_k$();
                var tmp$ret$29 = new Triangle(pavingLayout$global(rowIds, shift, item_2.a_1), pavingLayout$global(rowIds, shift, item_2.b_1), pavingLayout$global(rowIds, shift, item_2.c_1));
                destination_3.add_utx5q5_k$(tmp$ret$29);
            }
            addAll(triangles, destination_3);
            var this_2 = center.regions_1;
            var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
            var _iterator__ex2g4s_4 = this_2.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                var item_3 = _iterator__ex2g4s_4.next_20eer_k$();
                var this_3 = item_3.loops_1;
                var destination_5 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_3, 10));
                var _iterator__ex2g4s_5 = this_3.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                    var item_4 = _iterator__ex2g4s_5.next_20eer_k$();
                    var tmp_11 = 0;
                    var tmp_12 = item_4.length;
                    var tmp_13 = new Int32Array(tmp_12);
                    while (tmp_11 < tmp_12) {
                        var tmp_14 = tmp_11;
                        tmp_13[tmp_14] = pavingLayout$global(rowIds, shift, item_4[tmp_14]);
                        tmp_11 = tmp_11 + 1 | 0;
                    }
                    destination_5.add_utx5q5_k$(tmp_13);
                }
                var tmp$ret$33 = new Region(destination_5, item_3.candidates_1, item_3.spacing_1);
                destination_4.add_utx5q5_k$(tmp$ret$33);
            }
            var regions = destination_4;
            return new Layout(points, triangles, regions, plus(paved, center.interior_1));
        }
        function RowStep(positions, anchors, step) {
            this.positions_1 = positions;
            this.anchors_1 = anchors;
            this.step_1 = step;
        }
        protoOf(RowStep).component1_7eebsc_k$ = function () {
            return this.positions_1;
        };
        protoOf(RowStep).component2_7eebsb_k$ = function () {
            return this.anchors_1;
        };
        protoOf(RowStep).component3_7eebsa_k$ = function () {
            return this.step_1;
        };
        protoOf(RowStep).toString = function () {
            return 'RowStep(positions=' + toString(this.positions_1) + ', anchors=' + toString(this.anchors_1) + ', step=' + this.step_1 + ')';
        };
        protoOf(RowStep).hashCode = function () {
            var result = hashCode(this.positions_1);
            result = imul(result, 31) + hashCode(this.anchors_1) | 0;
            result = imul(result, 31) + getNumberHashCode(this.step_1) | 0;
            return result;
        };
        protoOf(RowStep).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof RowStep))
                return false;
            if (!equals(this.positions_1, other.positions_1))
                return false;
            if (!equals(this.anchors_1, other.anchors_1))
                return false;
            if (!equals(this.step_1, other.step_1))
                return false;
            return true;
        };
        function advanceRow($this, field, points, rows, index, depth) {
            var this_0 = rows.get_c1px32_k$(index);
            var destination = ArrayList_init_$Create$_0(this_0.length);
            var inductionVariable = 0;
            var last = this_0.length;
            while (inductionVariable < last) {
                var item = this_0[inductionVariable];
                inductionVariable = inductionVariable + 1 | 0;
                var tmp$ret$2 = points.get_c1px32_k$(item);
                destination.add_utx5q5_k$(tmp$ret$2);
            }
            var row = destination;
            var n = row.get_size_woubt6_k$();
            if (n < 6)
                return null;
            var tmp = 0;
            var tmp_0 = new Float64Array(n);
            while (tmp < n) {
                var tmp_1 = tmp;
                tmp_0[tmp_1] = distance(row.get_c1px32_k$(tmp_1), row.get_c1px32_k$((tmp_1 + 1 | 0) % n | 0));
                tmp = tmp + 1 | 0;
            }
            var segments = tmp_0;
            var spacing = average_0(segments);
            var target = field.target_nopobv_k$(depth);
            var coarsen = n >= 12 && target >= spacing * 1.41 && spacing * 2 <= field.coarse_1 * 1.41;
            if (!coarsen && target >= field.coarse_1 * 0.95)
                return null;
            var reach = coarsen ? 2 * 0.8660254037844386 : 0.8660254037844386;
            var tmp_2 = EdgeBandBuilder_instance;
            var x = 2 * reach * reach;
            var tmp$ret$4 = Math.ceil(x);
            var b = numberToInt(tmp$ret$4);
            var tmp$ret$5 = Math.max(2, b);
            var _destruct__k2r9zo = tmp_2.smoothedNormals_3j97ky_k$(row, tmp$ret$5);
            var nx = _destruct__k2r9zo.component1_7eebsc_k$();
            var ny = _destruct__k2r9zo.component2_7eebsb_k$();
            var anchors;
            var bases;
            var normals;
            var nominal;
            if (coarsen) {
                var m = n / 2 | 0;
                var tmp_3 = 0;
                var tmp_4 = new Int32Array(m);
                while (tmp_3 < m) {
                    var tmp_5 = tmp_3;
                    tmp_4[tmp_5] = (imul(2, tmp_5) + 1 | 0) % n | 0;
                    tmp_3 = tmp_3 + 1 | 0;
                }
                anchors = tmp_4;
                var this_1 = anchors;
                var destination_0 = ArrayList_init_$Create$_0(this_1.length);
                var inductionVariable_0 = 0;
                var last_0 = this_1.length;
                while (inductionVariable_0 < last_0) {
                    var item_0 = this_1[inductionVariable_0];
                    inductionVariable_0 = inductionVariable_0 + 1 | 0;
                    var tmp$ret$9 = row.get_c1px32_k$(item_0);
                    destination_0.add_utx5q5_k$(tmp$ret$9);
                }
                bases = destination_0;
                var this_2 = anchors;
                var destination_1 = ArrayList_init_$Create$_0(this_2.length);
                var inductionVariable_1 = 0;
                var last_1 = this_2.length;
                while (inductionVariable_1 < last_1) {
                    var item_1 = this_2[inductionVariable_1];
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    var tmp$ret$12 = to(nx[item_1], ny[item_1]);
                    destination_1.add_utx5q5_k$(tmp$ret$12);
                }
                normals = destination_1;
                var tmp_6 = 0;
                var tmp_7 = new Float64Array(m);
                while (tmp_6 < m) {
                    var tmp_8 = tmp_6;
                    var a = anchors[tmp_8];
                    var local = (segments[((a - 1 | 0) + n | 0) % n | 0] + segments[a]) * 0.5;
                    tmp_7[tmp_8] = 2 * 0.8660254037844386 * (local + spacing) * 0.5;
                    tmp_6 = tmp_6 + 1 | 0;
                }
                nominal = tmp_7;
            }
            else {
                var tmp_9 = 0;
                var tmp_10 = new Int32Array(n);
                while (tmp_9 < n) {
                    var tmp_11 = tmp_9;
                    tmp_10[tmp_11] = tmp_11;
                    tmp_9 = tmp_9 + 1 | 0;
                }
                anchors = tmp_10;
                var list = ArrayList_init_$Create$_0(n);
                var inductionVariable_2 = 0;
                if (inductionVariable_2 < n)
                    do {
                        var index_0 = inductionVariable_2;
                        inductionVariable_2 = inductionVariable_2 + 1 | 0;
                        var tmp$ret$19 = lerp(row.get_c1px32_k$(index_0), row.get_c1px32_k$((index_0 + 1 | 0) % n | 0), 0.5);
                        list.add_utx5q5_k$(tmp$ret$19);
                    } while (inductionVariable_2 < n);
                bases = list;
                var list_0 = ArrayList_init_$Create$_0(n);
                var inductionVariable_3 = 0;
                if (inductionVariable_3 < n)
                    do {
                        var index_1 = inductionVariable_3;
                        inductionVariable_3 = inductionVariable_3 + 1 | 0;
                        var x_0 = nx[index_1] + nx[(index_1 + 1 | 0) % n | 0];
                        var y = ny[index_1] + ny[(index_1 + 1 | 0) % n | 0];
                        var tmp$ret$25 = hypot(x_0, y);
                        var length = coerceAtLeast_0(tmp$ret$25, 1.0E-9);
                        var tmp$ret$24 = to(x_0 / length, y / length);
                        list_0.add_utx5q5_k$(tmp$ret$24);
                    } while (inductionVariable_3 < n);
                normals = list_0;
                var tmp_12 = 0;
                var tmp_13 = new Float64Array(n);
                while (tmp_12 < n) {
                    var tmp_14 = tmp_12;
                    tmp_13[tmp_14] = 0.8660254037844386 * (segments[tmp_14] + spacing) * 0.5;
                    tmp_12 = tmp_12 + 1 | 0;
                }
                nominal = tmp_13;
            }
            var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(rows, 10));
            var _iterator__ex2g4s = rows.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s.next_20eer_k$();
                var destination_3 = ArrayList_init_$Create$_0(item_2.length);
                var inductionVariable_4 = 0;
                var last_2 = item_2.length;
                while (inductionVariable_4 < last_2) {
                    var item_3 = item_2[inductionVariable_4];
                    inductionVariable_4 = inductionVariable_4 + 1 | 0;
                    var tmp$ret$32 = points.get_c1px32_k$(item_3);
                    destination_3.add_utx5q5_k$(tmp$ret$32);
                }
                destination_2.add_utx5q5_k$(destination_3);
            }
            var boundary = new SegmentIndex(destination_2, spacing);
            var m_0 = bases.get_size_woubt6_k$();
            var tmp_15 = 0;
            var tmp_16 = new Float64Array(m_0);
            while (tmp_15 < m_0) {
                var tmp_17 = tmp_15;
                var tmp0 = nominal[tmp_17];
                var b_0 = 0.45 * boundary.rayDistance_wtp2i6_k$(bases.get_c1px32_k$(tmp_17), normals.get_c1px32_k$(tmp_17).first_1, normals.get_c1px32_k$(tmp_17).second_1, nominal[tmp_17] / 0.45 * 1.01 + 1.0E-6);
                tmp_16[tmp_17] = Math.min(tmp0, b_0);
                tmp_15 = tmp_15 + 1 | 0;
            }
            var amounts = tmp_16;
            var tmp_18 = 0;
            var tmp_19 = new Float64Array(m_0);
            while (tmp_18 < m_0) {
                var tmp_20 = tmp_18;
                tmp_19[tmp_20] = distance(bases.get_c1px32_k$(tmp_20), bases.get_c1px32_k$((tmp_20 + 1 | 0) % m_0 | 0));
                tmp_18 = tmp_18 + 1 | 0;
            }
            var arcs = tmp_19;
            EdgeBandBuilder_instance.minSmooth_pw27yc_k$(amounts, arcs, 0.4);
            var tmp0_0 = until(0, m_0);
            var tmp$ret$36;
            $l$block_0: {
                var tmp_21;
                if (isInterface(tmp0_0, Collection)) {
                    tmp_21 = tmp0_0.isEmpty_y1axqb_k$();
                }
                else {
                    tmp_21 = false;
                }
                if (tmp_21) {
                    tmp$ret$36 = false;
                    break $l$block_0;
                }
                var inductionVariable_5 = tmp0_0.first_1;
                var last_3 = tmp0_0.last_1;
                if (inductionVariable_5 <= last_3)
                    do {
                        var element = inductionVariable_5;
                        inductionVariable_5 = inductionVariable_5 + 1 | 0;
                        var it = element;
                        if (amounts[it] < nominal[it] * 0.6) {
                            tmp$ret$36 = true;
                            break $l$block_0;
                        }
                    } while (!(element === last_3));
                tmp$ret$36 = false;
            }
            if (tmp$ret$36)
                return null;
            var list_1 = ArrayList_init_$Create$_0(m_0);
            var inductionVariable_6 = 0;
            if (inductionVariable_6 < m_0)
                do {
                    var index_2 = inductionVariable_6;
                    inductionVariable_6 = inductionVariable_6 + 1 | 0;
                    var tmp$ret$42 = snap(new Point(bases.get_c1px32_k$(index_2).x_1 + normals.get_c1px32_k$(index_2).first_1 * amounts[index_2], bases.get_c1px32_k$(index_2).y_1 + normals.get_c1px32_k$(index_2).second_1 * amounts[index_2]));
                    list_1.add_utx5q5_k$(tmp$ret$42);
                } while (inductionVariable_6 < m_0);
            var positions = list_1;
            var tmp_22;
            if (hasSelfIntersection(positions)) {
                tmp_22 = true;
            }
            else {
                var x_1 = signedAreaTwice(positions);
                tmp_22 = Math.abs(x_1) < 1.0E-6;
            }
            if (tmp_22)
                return null;
            var iterator = rows.iterator_jk1svi_k$();
            var index_3 = 0;
            while (iterator.hasNext_bitz1p_k$()) {
                var other = index_3;
                index_3 = index_3 + 1 | 0;
                var ids = iterator.next_20eer_k$();
                var tmp_23;
                if (!(other === index)) {
                    var destination_4 = ArrayList_init_$Create$_0(ids.length);
                    var inductionVariable_7 = 0;
                    var last_4 = ids.length;
                    while (inductionVariable_7 < last_4) {
                        var item_4 = ids[inductionVariable_7];
                        inductionVariable_7 = inductionVariable_7 + 1 | 0;
                        var tmp$ret$46 = points.get_c1px32_k$(item_4);
                        destination_4.add_utx5q5_k$(tmp$ret$46);
                    }
                    tmp_23 = loopsTouch(positions, destination_4);
                }
                else {
                    tmp_23 = false;
                }
                if (tmp_23)
                    return null;
            }
            var local_0 = plus(row, positions);
            var tmp_24 = 0;
            var tmp_25 = new Int32Array(n);
            while (tmp_24 < n) {
                var tmp_26 = tmp_24;
                tmp_25[tmp_26] = tmp_26;
                tmp_24 = tmp_24 + 1 | 0;
            }
            var outerIds = tmp_25;
            var tmp_27 = 0;
            var tmp_28 = new Int32Array(m_0);
            while (tmp_27 < m_0) {
                var tmp_29 = tmp_27;
                tmp_28[tmp_29] = n + tmp_29 | 0;
                tmp_27 = tmp_27 + 1 | 0;
            }
            var innerIds = tmp_28;
            var _iterator__ex2g4s_0 = EdgeBandBuilder_instance.zipRows_5apa29_k$(outerIds, innerIds, anchors).iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var t = _iterator__ex2g4s_0.next_20eer_k$();
                var a_0 = local_0.get_c1px32_k$(t.a_1);
                var b_1 = local_0.get_c1px32_k$(t.b_1);
                var c = local_0.get_c1px32_k$(t.c_1);
                var tmp0_1 = distanceSquared(a_0, b_1);
                var tmp0_2 = distanceSquared(b_1, c);
                var b_2 = distanceSquared(c, a_0);
                var b_3 = Math.max(tmp0_2, b_2);
                var longest = Math.max(tmp0_1, b_3);
                if (cross(a_0, b_1, c) <= longest * 0.08)
                    return null;
            }
            return new RowStep(positions, anchors, average_0(amounts));
        }
        function layout$rotate(pivot, p, angle) {
            var c = Math.cos(angle);
            var s = Math.sin(angle);
            var dx = p.x_1 - pivot.x_1;
            var dy = p.y_1 - pivot.y_1;
            return new Point(pivot.x_1 + dx * c - dy * s, pivot.y_1 + dx * s + dy * c);
        }
        function layout$back($options, pivot, p) {
            return snap(layout$rotate(pivot, p, $options.angle_1));
        }
        function StructuredMeshFill$quadtreeTriangles$lambda($originX, $unit, $originY) {
            return function (k) {
                return new Point($originX + keyX(StructuredMeshFill_instance, k) * $unit, $originY + keyY(StructuredMeshFill_instance, k) * $unit);
            };
        }
        function quadtreeTriangles$add(all, queue, byEdge, t) {
            all.add_utx5q5_k$(t);
            queue.add_utx5q5_k$(t);
            var _iterator__ex2g4s = listOf_0([latticeEdge(StructuredMeshFill_instance, t.apex_1, t.left_1), latticeEdge(StructuredMeshFill_instance, t.apex_1, t.right_1), latticeEdge(StructuredMeshFill_instance, t.left_1, t.right_1)]).iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var e = _iterator__ex2g4s.next_20eer_k$();
                var value = byEdge.get_wei43m_k$(e);
                var tmp;
                if (value == null) {
                    var answer = ArrayList_init_$Create$();
                    byEdge.put_4fpzoq_k$(e, answer);
                    tmp = answer;
                }
                else {
                    tmp = value;
                }
                tmp.add_utx5q5_k$(t);
            }
        }
        function quadtreeTriangles$remove(byEdge, t) {
            t.leaf_1 = false;
            var _iterator__ex2g4s = listOf_0([latticeEdge(StructuredMeshFill_instance, t.apex_1, t.left_1), latticeEdge(StructuredMeshFill_instance, t.apex_1, t.right_1), latticeEdge(StructuredMeshFill_instance, t.left_1, t.right_1)]).iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                var e = _iterator__ex2g4s.next_20eer_k$();
                var tmp0_safe_receiver = byEdge.get_wei43m_k$(e);
                if (tmp0_safe_receiver == null)
                    null;
                else
                    tmp0_safe_receiver.remove_cedx0m_k$(t);
            }
        }
        function quadtreeTriangles$splittable(t) {
            return ((keyX(StructuredMeshFill_instance, t.left_1) + keyX(StructuredMeshFill_instance, t.right_1) | 0) % 2 | 0) === 0 && ((keyY(StructuredMeshFill_instance, t.left_1) + keyY(StructuredMeshFill_instance, t.right_1) | 0) % 2 | 0) === 0;
        }
        function quadtreeTriangles$partner(byEdge, t) {
            var tmp0_safe_receiver = byEdge.get_wei43m_k$(latticeEdge(StructuredMeshFill_instance, t.left_1, t.right_1));
            var tmp;
            if (tmp0_safe_receiver == null) {
                tmp = null;
            }
            else {
                var tmp$ret$0;
                $l$block: {
                    var _iterator__ex2g4s = tmp0_safe_receiver.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (!(element === t) && element.leaf_1) {
                            tmp$ret$0 = element;
                            break $l$block;
                        }
                    }
                    tmp$ret$0 = null;
                }
                tmp = tmp$ret$0;
            }
            return tmp;
        }
        function quadtreeTriangles$sameHypotenuse(a, b) {
            return latticeEdge(StructuredMeshFill_instance, a.left_1, a.right_1).equals(latticeEdge(StructuredMeshFill_instance, b.left_1, b.right_1));
        }
        function quadtreeTriangles$bisect(byEdge, all, queue, t) {
            var m = key(StructuredMeshFill_instance, (keyX(StructuredMeshFill_instance, t.left_1) + keyX(StructuredMeshFill_instance, t.right_1) | 0) / 2 | 0, (keyY(StructuredMeshFill_instance, t.left_1) + keyY(StructuredMeshFill_instance, t.right_1) | 0) / 2 | 0);
            quadtreeTriangles$remove(byEdge, t);
            quadtreeTriangles$add(all, queue, byEdge, new RightTriangle(m, t.left_1, t.apex_1));
            quadtreeTriangles$add(all, queue, byEdge, new RightTriangle(m, t.apex_1, t.right_1));
        }
        function quadtreeTriangles$split(all, byEdge, queue, t, depth) {
            depth = depth === VOID ? 0 : depth;
            if (!t.leaf_1)
                return true;
            if (!quadtreeTriangles$splittable(t) || depth > 64 || all.get_size_woubt6_k$() > 24000)
                return false;
            var other = quadtreeTriangles$partner(byEdge, t);
            if (!(other == null) && !quadtreeTriangles$sameHypotenuse(t, other)) {
                if (!quadtreeTriangles$split(all, byEdge, queue, other, depth + 1 | 0))
                    return false;
                other = quadtreeTriangles$partner(byEdge, t);
                if (!(other == null) && !quadtreeTriangles$sameHypotenuse(t, other))
                    return false;
            }
            quadtreeTriangles$bisect(byEdge, all, queue, t);
            if (!(other == null)) {
                quadtreeTriangles$bisect(byEdge, all, queue, other);
            }
            return true;
        }
        function StructuredMeshFill$fractalTriangles$lambda($originX, $unit, $originY) {
            return function (k) {
                var p = keyX(StructuredMeshFill_instance, k);
                var q = keyY(StructuredMeshFill_instance, k);
                return new Point($originX + (p + q * 0.5) * $unit, $originY + q * 0.8660254037844386 * $unit);
            };
        }
        function fractalTriangles$add(leaves, queue, vertices, t) {
            leaves.add_utx5q5_k$(t);
            queue.add_utx5q5_k$(t);
            var element = t.a_1;
            vertices.add_utx5q5_k$(element);
            var element_0 = t.b_1;
            vertices.add_utx5q5_k$(element_0);
            var element_1 = t.c_1;
            vertices.add_utx5q5_k$(element_1);
        }
        function fractalTriangles$mid(a, b) {
            return key(StructuredMeshFill_instance, (keyX(StructuredMeshFill_instance, a) + keyX(StructuredMeshFill_instance, b) | 0) / 2 | 0, (keyY(StructuredMeshFill_instance, a) + keyY(StructuredMeshFill_instance, b) | 0) / 2 | 0);
        }
        function fractalTriangles$refine(leaves, queue, vertices, t) {
            leaves.remove_cedx0m_k$(t);
            var ab = fractalTriangles$mid(t.a_1, t.b_1);
            var bc = fractalTriangles$mid(t.b_1, t.c_1);
            var ca = fractalTriangles$mid(t.c_1, t.a_1);
            var s = t.size_1 / 2 | 0;
            fractalTriangles$add(leaves, queue, vertices, new EquilateralTriangle(t.a_1, ab, ca, s));
            fractalTriangles$add(leaves, queue, vertices, new EquilateralTriangle(ab, t.b_1, bc, s));
            fractalTriangles$add(leaves, queue, vertices, new EquilateralTriangle(ca, bc, t.c_1, s));
            fractalTriangles$add(leaves, queue, vertices, new EquilateralTriangle(bc, ca, ab, s));
        }
        function fractalTriangles$edges(t) {
            return listOf_0([to(t.a_1, t.b_1), to(t.b_1, t.c_1), to(t.c_1, t.a_1)]);
        }
        function coreLayout$point(positions, world, k) {
            var value = positions.get_wei43m_k$(k);
            var tmp;
            if (value == null) {
                var answer = snap(world(k));
                positions.put_4fpzoq_k$(k, answer);
                tmp = answer;
            }
            else {
                tmp = value;
            }
            return tmp;
        }
        function coreLayout$depth($field, p) {
            return $field.inside_xxxi33_k$(p) ? $field.distance_enor6e_k$(p) : -1.0;
        }
        function coreLayout$vertexDepth(clearance, positions, world, $field, k) {
            var value = clearance.get_wei43m_k$(k);
            var tmp;
            if (value == null) {
                var answer = coreLayout$depth($field, coreLayout$point(positions, world, k));
                clearance.put_4fpzoq_k$(k, answer);
                tmp = answer;
            }
            else {
                tmp = value;
            }
            return tmp;
        }
        function coreLayout$global(remap, points, corePoints, id) {
            var value = remap.get_wei43m_k$(id);
            var tmp;
            if (value == null) {
                var element = corePoints.get_c1px32_k$(id);
                points.add_utx5q5_k$(element);
                var answer = get_lastIndex(points);
                remap.put_4fpzoq_k$(id, answer);
                tmp = answer;
            }
            else {
                tmp = value;
            }
            return tmp;
        }
        function conformRim$corners($points, t, v, p) {
            return new Triple(t.a_1 === v ? p : $points.get_c1px32_k$(t.a_1), t.b_1 === v ? p : $points.get_c1px32_k$(t.b_1), t.c_1 === v ? p : $points.get_c1px32_k$(t.c_1));
        }
        function conformRim$acceptable($field, incident, $points, v, p, target) {
            if (!$field.inside_xxxi33_k$(p) || $field.distance_enor6e_k$(p) < 0.5 * target)
                return false;
            var tmp0 = getValue(incident, v);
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
                    var _destruct__k2r9zo = conformRim$corners($points, element, v, p);
                    var a = _destruct__k2r9zo.component1_7eebsc_k$();
                    var b = _destruct__k2r9zo.component2_7eebsb_k$();
                    var c = _destruct__k2r9zo.component3_7eebsa_k$();
                    var _destruct__k2r9zo_0 = conformRim$corners($points, element, v, $points.get_c1px32_k$(v));
                    var a0 = _destruct__k2r9zo_0.component1_7eebsc_k$();
                    var b0 = _destruct__k2r9zo_0.component2_7eebsb_k$();
                    var c0 = _destruct__k2r9zo_0.component3_7eebsa_k$();
                    var tmp_0;
                    if (cross(a, b, c) > 1.0E-8) {
                        var tmp_1 = minimumAngle(a, b, c);
                        var b_0 = minimumAngle(a0, b0, c0);
                        tmp_0 = tmp_1 >= Math.min(0.35, b_0);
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
        function gapRegions$oriented(areas, loops, index, positive) {
            return areas.get_c1px32_k$(index) > 0 === positive ? loops.get_c1px32_k$(index) : reversedArray(loops.get_c1px32_k$(index));
        }
        function gapRegions$bindsFace($domain, areas, i) {
            return i === 0 || (i >= $domain.get_size_woubt6_k$() && areas.get_c1px32_k$(i) < 0);
        }
        function pavingLayout$global(rowIds, shift, local) {
            return local < rowIds.get_size_woubt6_k$() ? rowIds.get_c1px32_k$(local) : local + shift | 0;
        }
        function Kind_QUADTREE_getInstance() {
            Kind_initEntries();
            return Kind_QUADTREE_instance;
        }
        function Kind_TRIANGLE_FRACTAL_getInstance() {
            Kind_initEntries();
            return Kind_TRIANGLE_FRACTAL_instance;
        }
        function Kind_CONTOUR_PAVING_getInstance() {
            Kind_initEntries();
            return Kind_CONTOUR_PAVING_instance;
        }
        function StructuredMeshFill() {
            this.CLEARANCE_1 = 0.6;
            this.RIM_REACH_1 = 0.4;
            this.RIM_PASSES_1 = 2;
            this.RIM_MIN_ANGLE_1 = 0.35;
            this.GAP_CLEARANCE_1 = 1.0;
            this.SQRT3_2__1 = 0.8660254037844386;
            this.SQRT2__1 = 1.4142135623730951;
            this.MAX_CORE_TRIANGLES_1 = 24000;
            this.MAX_ROWS_1 = 24;
        }
        protoOf(StructuredMeshFill).layout_wrt6m0_k$ = function (kind, loops, coarseSpacing, options) {
            var tmp;
            if (loops.isEmpty_y1axqb_k$()) {
                tmp = true;
            }
            else {
                var tmp$ret$0;
                $l$block_0: {
                    var tmp_0;
                    if (isInterface(loops, Collection)) {
                        tmp_0 = loops.isEmpty_y1axqb_k$();
                    }
                    else {
                        tmp_0 = false;
                    }
                    if (tmp_0) {
                        tmp$ret$0 = false;
                        break $l$block_0;
                    }
                    var _iterator__ex2g4s = loops.iterator_jk1svi_k$();
                    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                        var element = _iterator__ex2g4s.next_20eer_k$();
                        if (element.get_size_woubt6_k$() < 3) {
                            tmp$ret$0 = true;
                            break $l$block_0;
                        }
                    }
                    tmp$ret$0 = false;
                }
                tmp = tmp$ret$0;
            }
            if (tmp)
                return null;
            var tmp_1;
            if (kind.equals(Kind_CONTOUR_PAVING_getInstance())) {
                tmp_1 = true;
            }
            else {
                var x = options.angle_1;
                tmp_1 = Math.abs(x) < 1.0E-9;
            }
            if (tmp_1)
                return orientedLayout(this, kind, loops, coarseSpacing, options);
            var all = flatten(loops);
            var iterator = all.iterator_jk1svi_k$();
            if (!iterator.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue = iterator.next_20eer_k$().x_1;
            while (iterator.hasNext_bitz1p_k$()) {
                var v = iterator.next_20eer_k$().x_1;
                var a = minValue;
                minValue = Math.min(a, v);
            }
            var tmp_2 = minValue;
            var iterator_0 = all.iterator_jk1svi_k$();
            if (!iterator_0.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue = iterator_0.next_20eer_k$().x_1;
            while (iterator_0.hasNext_bitz1p_k$()) {
                var v_0 = iterator_0.next_20eer_k$().x_1;
                var a_0 = maxValue;
                maxValue = Math.max(a_0, v_0);
            }
            var tmp_3 = (tmp_2 + maxValue) * 0.5;
            var iterator_1 = all.iterator_jk1svi_k$();
            if (!iterator_1.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var minValue_0 = iterator_1.next_20eer_k$().y_1;
            while (iterator_1.hasNext_bitz1p_k$()) {
                var v_1 = iterator_1.next_20eer_k$().y_1;
                var a_1 = minValue_0;
                minValue_0 = Math.min(a_1, v_1);
            }
            var tmp_4 = minValue_0;
            var iterator_2 = all.iterator_jk1svi_k$();
            if (!iterator_2.hasNext_bitz1p_k$())
                throw NoSuchElementException_init_$Create$();
            var maxValue_0 = iterator_2.next_20eer_k$().y_1;
            while (iterator_2.hasNext_bitz1p_k$()) {
                var v_2 = iterator_2.next_20eer_k$().y_1;
                var a_2 = maxValue_0;
                maxValue_0 = Math.max(a_2, v_2);
            }
            var tmp$ret$15 = maxValue_0;
            var pivot = new Point(tmp_3, (tmp_4 + tmp$ret$15) * 0.5);
            var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(loops, 10));
            var _iterator__ex2g4s_0 = loops.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
                var item = _iterator__ex2g4s_0.next_20eer_k$();
                var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(item, 10));
                var _iterator__ex2g4s_1 = item.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_1.hasNext_bitz1p_k$()) {
                    var item_0 = _iterator__ex2g4s_1.next_20eer_k$();
                    var tmp$ret$24 = layout$rotate(pivot, item_0, -options.angle_1);
                    destination_0.add_utx5q5_k$(tmp$ret$24);
                }
                destination.add_utx5q5_k$(destination_0);
            }
            var tmp0_elvis_lhs = orientedLayout(this, kind, destination, coarseSpacing, options);
            var tmp_5;
            if (tmp0_elvis_lhs == null) {
                return null;
            }
            else {
                tmp_5 = tmp0_elvis_lhs;
            }
            var local = tmp_5;
            var domainCount = all.get_size_woubt6_k$();
            var this_0 = drop(local.points_1, domainCount);
            var destination_1 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
            var _iterator__ex2g4s_2 = this_0.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_2.hasNext_bitz1p_k$()) {
                var item_1 = _iterator__ex2g4s_2.next_20eer_k$();
                var tmp$ret$27 = layout$back(options, pivot, item_1);
                destination_1.add_utx5q5_k$(tmp$ret$27);
            }
            var tmp_6 = plus(all, destination_1);
            var this_1 = local.regions_1;
            var destination_2 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_1, 10));
            var _iterator__ex2g4s_3 = this_1.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_3.hasNext_bitz1p_k$()) {
                var item_2 = _iterator__ex2g4s_3.next_20eer_k$();
                var this_2 = item_2.candidates_1;
                var destination_3 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_2, 10));
                var _iterator__ex2g4s_4 = this_2.iterator_jk1svi_k$();
                while (_iterator__ex2g4s_4.hasNext_bitz1p_k$()) {
                    var item_3 = _iterator__ex2g4s_4.next_20eer_k$();
                    var tmp$ret$33 = layout$back(options, pivot, item_3);
                    destination_3.add_utx5q5_k$(tmp$ret$33);
                }
                var tmp$ret$30 = new Region(item_2.loops_1, destination_3, item_2.spacing_1);
                destination_2.add_utx5q5_k$(tmp$ret$30);
            }
            var tmp_7 = destination_2;
            var this_3 = local.interior_1;
            var destination_4 = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_3, 10));
            var _iterator__ex2g4s_5 = this_3.iterator_jk1svi_k$();
            while (_iterator__ex2g4s_5.hasNext_bitz1p_k$()) {
                var item_4 = _iterator__ex2g4s_5.next_20eer_k$();
                var tmp$ret$36 = layout$back(options, pivot, item_4);
                destination_4.add_utx5q5_k$(tmp$ret$36);
            }
            return new Layout(tmp_6, local.triangles_1, tmp_7, destination_4);
        };
        protoOf(StructuredMeshFill).hexLattice_4y830_k$ = function (loops, spacing, clearance) {
            if (spacing <= 0)
                return emptyList();
            var box = bounds(this, loops);
            var index = new SegmentIndex(loops, spacing);
            var rowStep = spacing * 0.8660254037844386;
            var points = ArrayList_init_$Create$();
            var x = (box[3] - box[1]) / rowStep;
            var tmp$ret$1 = Math.floor(x);
            var rowCount = numberToInt(tmp$ret$1);
            var originY = box[1] + (box[3] - box[1] - rowCount * rowStep) * 0.5;
            var inductionVariable = 0;
            if (inductionVariable <= rowCount)
                do {
                    var row = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var y = originY + row * rowStep;
                    var x_0 = box[0] + ((row % 2 | 0) === 0 ? 0.0 : spacing * 0.5);
                    while (x_0 <= box[2]) {
                        var p = new Point(x_0, y);
                        if (inDomain(p, loops) && index.distance_enor6e_k$(p) >= clearance * spacing) {
                            points.add_utx5q5_k$(p);
                        }
                        x_0 = x_0 + spacing;
                    }
                } while (!(row === rowCount));
            return points;
        };
        protoOf(StructuredMeshFill).hexLattice$default_75mfjf_k$ = function (loops, spacing, clearance, $super) {
            clearance = clearance === VOID ? 0.6 : clearance;
            return $super === VOID ? this.hexLattice_4y830_k$(loops, spacing, clearance) : $super.hexLattice_4y830_k$.call(this, loops, spacing, clearance);
        };
        var StructuredMeshFill_instance;
        function StructuredMeshFill_getInstance() {
            return StructuredMeshFill_instance;
        }
        function AlphaAnalysis(opaqueBounds, opaquePixelCount, contours) {
            this.opaqueBounds_1 = opaqueBounds;
            this.opaquePixelCount_1 = opaquePixelCount;
            this.contours_1 = contours;
        }
        function AlphaContour(points, isHole) {
            this.points_1 = points;
            this.isHole_1 = isHole;
        }
        function analyzeAlpha(width, height, rgba, alphaThreshold, contourEpsilon) {
            alphaThreshold = alphaThreshold === VOID ? 1 : alphaThreshold;
            contourEpsilon = contourEpsilon === VOID ? 1.0 : contourEpsilon;
            if (width <= 0 || height <= 0)
                return null;
            if (!equalsLong(fromInt(rgba.length), multiply(multiply(fromInt(width), fromInt(height)), new Long(4, 0)))) {
                var message = 'rgba size ' + rgba.length + ' does not match ' + width + ' x ' + height + ' x 4';
                throw IllegalArgumentException_init_$Create$(toString(message));
            }
            if (!(1 <= alphaThreshold ? alphaThreshold <= 255 : false)) {
                var message_0 = 'alphaThreshold must be in 1..255 (0 marks everything opaque, 256 nothing): ' + alphaThreshold;
                throw IllegalArgumentException_init_$Create$(toString(message_0));
            }
            var safeContourEpsilon = coerceAtLeast_1(contourEpsilon, 0.0);
            var pixelCount = imul(width, height);
            var maskWords = longArray((pixelCount + 63 | 0) >>> 6 | 0);
            var opaquePixelCount = 0;
            var minRow = 2147483647;
            var maxRow = -1;
            var minColumn = 2147483647;
            var maxColumn = -1;
            var pixelIndex = 0;
            var inductionVariable = 0;
            if (inductionVariable < height)
                do {
                    var rowIndex = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = 0;
                    if (inductionVariable_0 < width)
                        do {
                            var columnIndex = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            var alpha = rgba[imul(pixelIndex, 4) + 3 | 0] & 255;
                            if (alpha >= alphaThreshold) {
                                opaquePixelCount = opaquePixelCount + 1 | 0;
                                maskWords[pixelIndex >>> 6 | 0] = bitwiseOr(maskWords[pixelIndex >>> 6 | 0], shiftLeft(new Long(1, 0), pixelIndex & 63));
                                if (rowIndex < minRow) {
                                    minRow = rowIndex;
                                }
                                if (rowIndex > maxRow) {
                                    maxRow = rowIndex;
                                }
                                if (columnIndex < minColumn) {
                                    minColumn = columnIndex;
                                }
                                if (columnIndex > maxColumn) {
                                    maxColumn = columnIndex;
                                }
                            }
                            pixelIndex = pixelIndex + 1 | 0;
                        } while (inductionVariable_0 < width);
                } while (inductionVariable < height);
            if (opaquePixelCount === 0) {
                return null;
            }
            var opaqueBounds = new LayerBounds(minColumn, minRow, (maxColumn - minColumn | 0) + 1 | 0, (maxRow - minRow | 0) + 1 | 0);
            var mask = new AlphaMask(width, height, maskWords);
            var exactContours = traceAlphaContours(mask, opaqueBounds);
            var tmp;
            if (safeContourEpsilon > 0.0) {
                var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(exactContours, 10));
                var _iterator__ex2g4s = exactContours.iterator_jk1svi_k$();
                while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
                    var item = _iterator__ex2g4s.next_20eer_k$();
                    var simplifiedPoints = simplifyClosedRing(item.points_1, safeContourEpsilon);
                    var tmp_0;
                    if (simplifiedPoints === item.points_1) {
                        tmp_0 = item;
                    }
                    else {
                        tmp_0 = new AlphaContour(simplifiedPoints, item.isHole_1);
                    }
                    var tmp$ret$6 = tmp_0;
                    destination.add_utx5q5_k$(tmp$ret$6);
                }
                tmp = destination;
            }
            else {
                tmp = exactContours;
            }
            var contours = tmp;
            return new AlphaAnalysis(opaqueBounds, opaquePixelCount, contours);
        }
        function AlphaMask(width, height, words) {
            this.width_1 = width;
            this.height_1 = height;
            this.words_1 = words;
        }
        protoOf(AlphaMask).isOpaque_3y60tn_k$ = function (columnIndex, rowIndex) {
            if (columnIndex < 0 || columnIndex >= this.width_1 || rowIndex < 0 || rowIndex >= this.height_1) {
                return false;
            }
            var pixelIndex = imul(rowIndex, this.width_1) + columnIndex | 0;
            return !equalsLong(bitwiseAnd(this.words_1[pixelIndex >>> 6 | 0], shiftLeft(new Long(1, 0), pixelIndex & 63)), new Long(0, 0));
        };
        function Companion_4() {
            this.INITIAL_CAPACITY_1 = 32;
        }
        var Companion_instance_4;
        function Companion_getInstance_4() {
            return Companion_instance_4;
        }
        function ContourPointBuffer() {
            this.storage_1 = new Int32Array(32);
            this.size_1 = 0;
        }
        protoOf(ContourPointBuffer).add_6jazo1_k$ = function (x, y) {
            if ((this.size_1 + 2 | 0) > this.storage_1.length) {
                this.storage_1 = copyOf(this.storage_1, imul(this.storage_1.length, 2));
            }
            this.storage_1[this.size_1] = x;
            this.storage_1[this.size_1 + 1 | 0] = y;
            this.size_1 = this.size_1 + 2 | 0;
        };
        protoOf(ContourPointBuffer).toArray_jjyjqa_k$ = function () {
            return copyOf(this.storage_1, this.size_1);
        };
        function signedAreaTwice_0(points) {
            var doubledArea = new Long(0, 0);
            var pointCount = points.length / 2 | 0;
            var inductionVariable = 0;
            if (inductionVariable < pointCount)
                do {
                    var pointIndex = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var nextIndex = (pointIndex + 1 | 0) === pointCount ? 0 : pointIndex + 1 | 0;
                    var x = fromInt(points[imul(pointIndex, 2)]);
                    var y = fromInt(points[imul(pointIndex, 2) + 1 | 0]);
                    var nextX = fromInt(points[imul(nextIndex, 2)]);
                    var nextY = fromInt(points[imul(nextIndex, 2) + 1 | 0]);
                    doubledArea = add(doubledArea, subtract(multiply(x, nextY), multiply(nextX, y)));
                } while (inductionVariable < pointCount);
            return doubledArea;
        }
        function traceAlphaContours(mask, opaqueBounds) {
            var contours = ArrayList_init_$Create$();
            var northEdgeVisited = longArray((imul(mask.width_1, mask.height_1) + 63 | 0) >>> 6 | 0);
            var inductionVariable = opaqueBounds.top_1;
            var last = opaqueBounds.top_1 + opaqueBounds.height_1 | 0;
            if (inductionVariable < last)
                do {
                    var rowIndex = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var inductionVariable_0 = opaqueBounds.left_1;
                    var last_0 = opaqueBounds.left_1 + opaqueBounds.width_1 | 0;
                    if (inductionVariable_0 < last_0)
                        $l$loop_1: do {
                            var columnIndex = inductionVariable_0;
                            inductionVariable_0 = inductionVariable_0 + 1 | 0;
                            if (!mask.isOpaque_3y60tn_k$(columnIndex, rowIndex)) {
                                continue $l$loop_1;
                            }
                            if (mask.isOpaque_3y60tn_k$(columnIndex, rowIndex - 1 | 0)) {
                                continue $l$loop_1;
                            }
                            var edgeIndex = imul(rowIndex, mask.width_1) + columnIndex | 0;
                            if (!equalsLong(bitwiseAnd(northEdgeVisited[edgeIndex >>> 6 | 0], shiftLeft(new Long(1, 0), edgeIndex & 63)), new Long(0, 0))) {
                                continue $l$loop_1;
                            }
                            contours.add_utx5q5_k$(traceLoop(mask, northEdgeVisited, columnIndex, rowIndex));
                        } while (inductionVariable_0 < last_0);
                } while (inductionVariable < last);
            return contours;
        }
        function traceLoop(mask, northEdgeVisited, startColumn, startRow) {
            var points = new ContourPointBuffer();
            var cornerX = startColumn;
            var cornerY = startRow;
            var headingX = 1;
            var headingY = 0;
            points.add_6jazo1_k$(cornerX, cornerY);
            $l$loop: while (true) {
                if (headingX === 1) {
                    var edgeIndex = imul(cornerY, mask.width_1) + cornerX | 0;
                    northEdgeVisited[edgeIndex >>> 6 | 0] = bitwiseOr(northEdgeVisited[edgeIndex >>> 6 | 0], shiftLeft(new Long(1, 0), edgeIndex & 63));
                }
                cornerX = cornerX + headingX | 0;
                cornerY = cornerY + headingY | 0;
                var leftOpaque = mask.isOpaque_3y60tn_k$(cornerX + (((headingX + headingY | 0) - 1 | 0) / 2 | 0) | 0, cornerY + (((headingY - headingX | 0) - 1 | 0) / 2 | 0) | 0);
                var rightOpaque = mask.isOpaque_3y60tn_k$(cornerX + (((headingX - headingY | 0) - 1 | 0) / 2 | 0) | 0, cornerY + (((headingY + headingX | 0) - 1 | 0) / 2 | 0) | 0);
                var newHeadingX;
                var newHeadingY;
                if (leftOpaque && rightOpaque) {
                    newHeadingX = headingY;
                    newHeadingY = -headingX | 0;
                }
                else if (rightOpaque) {
                    newHeadingX = headingX;
                    newHeadingY = headingY;
                }
                else {
                    newHeadingX = -headingY | 0;
                    newHeadingY = headingX;
                }
                if (cornerX === startColumn && cornerY === startRow && newHeadingX === 1 && newHeadingY === 0) {
                    break $l$loop;
                }
                if (!(newHeadingX === headingX) || !(newHeadingY === headingY)) {
                    points.add_6jazo1_k$(cornerX, cornerY);
                }
                headingX = newHeadingX;
                headingY = newHeadingY;
            }
            var ring = points.toArray_jjyjqa_k$();
            return new AlphaContour(ring, compare(signedAreaTwice_0(ring), new Long(0, 0)) < 0);
        }
        function Companion_5() {
            this.INITIAL_CAPACITY_1 = 64;
        }
        var Companion_instance_5;
        function Companion_getInstance_5() {
            return Companion_instance_5;
        }
        function IntStack() {
            this.storage_1 = new Int32Array(64);
            this.size_1 = 0;
        }
        protoOf(IntStack).push_w5xqdu_k$ = function (value) {
            if (this.size_1 === this.storage_1.length) {
                this.storage_1 = copyOf(this.storage_1, imul(this.storage_1.length, 2));
            }
            this.storage_1[this.size_1] = value;
            this.size_1 = this.size_1 + 1 | 0;
        };
        protoOf(IntStack).pop_2dsh_k$ = function () {
            this.size_1 = this.size_1 - 1 | 0;
            return this.storage_1[this.size_1];
        };
        protoOf(IntStack).isNotEmpty_cjxbwk_k$ = function () {
            return this.size_1 > 0;
        };
        function simplifyClosedRing(points, epsilon) {
            var pointCount = points.length / 2 | 0;
            if (pointCount < 4) {
                return points;
            }
            var anchorB = 0;
            var anchorBSquaredDistance = new Long(-1, -1);
            var inductionVariable = 1;
            if (inductionVariable < pointCount)
                do {
                    var pointIndex = inductionVariable;
                    inductionVariable = inductionVariable + 1 | 0;
                    var deltaX = fromInt(points[imul(pointIndex, 2)] - points[0] | 0);
                    var deltaY = fromInt(points[imul(pointIndex, 2) + 1 | 0] - points[1] | 0);
                    var squaredDistance = add(multiply(deltaX, deltaX), multiply(deltaY, deltaY));
                    if (compare(squaredDistance, anchorBSquaredDistance) > 0) {
                        anchorBSquaredDistance = squaredDistance;
                        anchorB = pointIndex;
                    }
                } while (inductionVariable < pointCount);
            var keep = booleanArray(pointCount);
            keep[0] = true;
            keep[anchorB] = true;
            var epsilonSquared = epsilon * epsilon;
            var rangeStack = new IntStack();
            rangeStack.push_w5xqdu_k$(0);
            rangeStack.push_w5xqdu_k$(anchorB);
            rangeStack.push_w5xqdu_k$(anchorB);
            rangeStack.push_w5xqdu_k$(pointCount);
            $l$loop: while (rangeStack.isNotEmpty_cjxbwk_k$()) {
                var lastVirtual = rangeStack.pop_2dsh_k$();
                var firstVirtual = rangeStack.pop_2dsh_k$();
                if ((lastVirtual - firstVirtual | 0) < 2) {
                    continue $l$loop;
                }
                var segmentStartIndex = imul(firstVirtual % pointCount | 0, 2);
                var segmentEndIndex = imul(lastVirtual % pointCount | 0, 2);
                var farthestVirtual = -1;
                var farthestSquaredDistance = -1.0;
                var inductionVariable_0 = firstVirtual + 1 | 0;
                if (inductionVariable_0 < lastVirtual)
                    do {
                        var interiorVirtual = inductionVariable_0;
                        inductionVariable_0 = inductionVariable_0 + 1 | 0;
                        var interiorIndex = imul(interiorVirtual % pointCount | 0, 2);
                        var squaredDistance_0 = squaredDistanceToSegment(points[interiorIndex], points[interiorIndex + 1 | 0], points[segmentStartIndex], points[segmentStartIndex + 1 | 0], points[segmentEndIndex], points[segmentEndIndex + 1 | 0]);
                        if (squaredDistance_0 > farthestSquaredDistance) {
                            farthestSquaredDistance = squaredDistance_0;
                            farthestVirtual = interiorVirtual;
                        }
                    } while (inductionVariable_0 < lastVirtual);
                if (farthestSquaredDistance > epsilonSquared) {
                    keep[farthestVirtual % pointCount | 0] = true;
                    rangeStack.push_w5xqdu_k$(firstVirtual);
                    rangeStack.push_w5xqdu_k$(farthestVirtual);
                    rangeStack.push_w5xqdu_k$(farthestVirtual);
                    rangeStack.push_w5xqdu_k$(lastVirtual);
                }
            }
            var keptCount = 0;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < pointCount)
                do {
                    var pointIndex_0 = inductionVariable_1;
                    inductionVariable_1 = inductionVariable_1 + 1 | 0;
                    if (keep[pointIndex_0]) {
                        keptCount = keptCount + 1 | 0;
                    }
                } while (inductionVariable_1 < pointCount);
            if (keptCount < 3) {
                return points;
            }
            if (keptCount === pointCount) {
                return points;
            }
            var simplified = new Int32Array(imul(keptCount, 2));
            var writeIndex = 0;
            var inductionVariable_2 = 0;
            if (inductionVariable_2 < pointCount)
                do {
                    var pointIndex_1 = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    if (keep[pointIndex_1]) {
                        simplified[writeIndex] = points[imul(pointIndex_1, 2)];
                        simplified[writeIndex + 1 | 0] = points[imul(pointIndex_1, 2) + 1 | 0];
                        writeIndex = writeIndex + 2 | 0;
                    }
                } while (inductionVariable_2 < pointCount);
            return simplified;
        }
        function squaredDistanceToSegment(pointX, pointY, segmentStartX, segmentStartY, segmentEndX, segmentEndY) {
            var segmentDeltaX = fromInt(segmentEndX - segmentStartX | 0);
            var segmentDeltaY = fromInt(segmentEndY - segmentStartY | 0);
            var toPointX = fromInt(pointX - segmentStartX | 0);
            var toPointY = fromInt(pointY - segmentStartY | 0);
            var segmentLengthSquared = add(multiply(segmentDeltaX, segmentDeltaX), multiply(segmentDeltaY, segmentDeltaY));
            if (equalsLong(segmentLengthSquared, new Long(0, 0))) {
                return toNumber(add(multiply(toPointX, toPointX), multiply(toPointY, toPointY)));
            }
            var projection = add(multiply(toPointX, segmentDeltaX), multiply(toPointY, segmentDeltaY));
            if (compare(projection, new Long(0, 0)) <= 0) {
                return toNumber(add(multiply(toPointX, toPointX), multiply(toPointY, toPointY)));
            }
            if (compare(projection, segmentLengthSquared) >= 0) {
                var fromEndX = fromInt(pointX - segmentEndX | 0);
                var fromEndY = fromInt(pointY - segmentEndY | 0);
                return toNumber(add(multiply(fromEndX, fromEndX), multiply(fromEndY, fromEndY)));
            }
            var cross = subtract(multiply(toPointX, segmentDeltaY), multiply(toPointY, segmentDeltaX));
            return toNumber(cross) * toNumber(cross) / toNumber(segmentLengthSquared);
        }
        function LayerBounds(left, top, width, height) {
            this.left_1 = left;
            this.top_1 = top;
            this.width_1 = width;
            this.height_1 = height;
        }
        protoOf(LayerBounds).toString = function () {
            return 'LayerBounds(left=' + this.left_1 + ', top=' + this.top_1 + ', width=' + this.width_1 + ', height=' + this.height_1 + ')';
        };
        protoOf(LayerBounds).hashCode = function () {
            var result = this.left_1;
            result = imul(result, 31) + this.top_1 | 0;
            result = imul(result, 31) + this.width_1 | 0;
            result = imul(result, 31) + this.height_1 | 0;
            return result;
        };
        protoOf(LayerBounds).equals = function (other) {
            if (this === other)
                return true;
            if (!(other instanceof LayerBounds))
                return false;
            if (!(this.left_1 === other.left_1))
                return false;
            if (!(this.top_1 === other.top_1))
                return false;
            if (!(this.width_1 === other.width_1))
                return false;
            if (!(this.height_1 === other.height_1))
                return false;
            return true;
        };
        Math_instance = new Math_0();
        AdaptiveMeshGenerator_instance = new AdaptiveMeshGenerator();
        AlphaEdgePreprocessor_instance = new AlphaEdgePreprocessor();
        MeshResolution_instance = new MeshResolution();
        Companion_instance = new Companion();
        Companion_instance_0 = new Companion_0();
        Companion_instance_1 = new Companion_1();
        Companion_instance_2 = new Companion_2();
        EdgeBandBuilder_instance = new EdgeBandBuilder();
        Companion_instance_3 = new Companion_3();
        StructuredMeshFill_instance = new StructuredMeshFill();
        Companion_instance_4 = new Companion_4();
        Companion_instance_5 = new Companion_5();
        function $jsExportAll$(_) {
            _.adaptiveMeshOracle = adaptiveMeshOracle;
        }
        $jsExportAll$(_);
        mainWrapper();
        return _;
    }));
    return globalThis['umamo-reference'];
}).call({});
export const adaptiveMeshOracle = runtime.adaptiveMeshOracle;
