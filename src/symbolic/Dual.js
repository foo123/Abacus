// Abacus.Dual represents a dual number with numeric or symbolic parts
// duals can be nested as parts of other duals
Dual = Abacus.Dual = Class(Numeric, {

    constructor: function Dual(real, dual) {
        var self = this;
        if (!is_instance(self, Dual)) return new Dual(real, dual);

        if (null == real) real = Rational.Zero();
        if (null == dual) dual = Rational.Zero();


        self.re = real;
        self.du = dual;

        def(self, 'num', {
            get: function() {
                return self;
            },
            set: NOP,
            enumerable: true,
            configurable: false
        });
        def(self, 'den', {
            get: function() {
                return Dual.One();
            },
            set: NOP,
            enumerable: true,
            configurable: false
        });
    }

    ,__static__: {
         Symbol: '\\varepsilon'

        ,hasInverse: function() {
            return true;
        }

        ,Zero: function() {
            return new Dual(Rational.Zero(), Rational.Zero());
        }
        ,One: function() {
            return new Dual(Rational.One(), Rational.Zero());
        }
        ,MinusOne: function() {
            return new Dual(Rational.MinusOne(), Rational.Zero());
        }
        ,Eps: function() {
            return new Dual(Rational.Zero(), Rational.One());
        }
        ,MinusEps: function() {
            return new Dual(Rational.Zero(), Rational.MinusOne());
        }
    }

    ,re: null
    ,du: null
    ,_n: null
    ,_i: null
    ,_c: null
    ,_str: null
    ,_tex: null

    ,dispose: function() {
        var self = this;
        if (self._n && (self === self._n._n))
        {
            self._n._n = null;
        }
        if (self._i && (self === self._i._i))
        {
            self._i._i = null;
        }
        if (self._c && (self === self._c._c))
        {
            self._c._c = null;
        }
        self.re = null;
        self.du = null;
        self._n = null;
        self._i = null;
        self._c = null;
        self._str = null;
        self._tex = null;
        return self;
    }

    ,isReal: function() {
        return equ(this.du, 0);
    }
    ,isEps: function() {
        return equ(this.re, 0) && !equ(this.du, 0);
    }

    ,equ: function(other) {
        var self = this;
        return is_instance(other, Dual) ? equ(self.re, other.re) && equ(self.du, other.du) : equ(self.re, other) && equ(self.du, 0);
    }
    ,gt: function(other) {
        var self = this;
        return is_instance(other, Dual) ? gt(self.re, other.re) : gt(self.re, other);
    }
    ,gte: function(other) {
        var self = this;
        return is_instance(other, Dual) ? gte(self.re, other.re) : gte(self.re, other);
    }
    ,lt: function(other) {
        var self = this;
        return is_instance(other, Dual) ? lt(self.re, other.re) : lt(self.re, other);
    }
    ,lte: function(other) {
        var self = this;
        return is_instance(other, Dual) ? lte(self.re, other.re) : lte(self.re, other);
    }

    ,real: function() {
        return this.re;
    }
    ,dual: function() {
        return this.du;
    }
    ,neg: function() {
        var self = this;
        if (null == self._n)
        {
            self._n = Dual(neg$(self.re), neg$(self.du));
            self._n._n = self;
        }
        return self._n;
    }
    ,conj: function() {
        var self = this;
        if (null == self._c)
        {
            self._c = Dual(self.re, neg$(self.du));
            self._c._c = self;
        }
        return self._c;
    }
    ,rev: function() {
        var self = this;
        return Dual(self.du, self.re);
    }
    ,inv: function() {
        var self = this;
        if (null == self._i)
        {
            if (equ(self.re, 0)) throw new Error('Division by zero in inverse in Abacus.Dual!');
            self._i = Dual(div$(Rational.One(), self.re), neg$(div$(self.du, mul$(self.re, self.re))));
            self._i._i = self;
        }
        return self._i;
    }

    ,add: function(other) {
        var self = this;
        if (is_instance(other, Dual)) return Dual(add$(self.re, other.re), add$(self.du, other.du));
        return Dual(add$(self.re, other), self.du);
    }
    ,sub: function(other) {
        var self = this;
        if (is_instance(other, Dual)) return Dual(sub$(self.re, other.re), sub$(self.du, other.du));
        return Dual(sub$(self.re, other), self.du);
    }
    ,mul: function(other) {
        var self = this;
        if (is_instance(other, Dual)) return Dual(mul$(self.re, other.re), add$(mul$(self.du, other.re), mul$(self.re, other.du)));
        return Dual(mul$(self.re, other), mul$(self.du, other));
    }
    ,div: function(other) {
        var self = this;
        if (is_instance(other, Dual))
        {
            if (other.isEps() && equ(self.re, 0)) return Dual(div$(self.du, other.du), Rational.Zero());
            else if (equ(other.re, 0)) throw new Error('Division by zero in div in Abacus.Dual!');
            return Dual(div$(self.re, other.re), div$(sub$(mul$(self.du, other.re), mul$(self.re, other.du)), mul$(other.re, other.re)));
        }
        if (equ(other, 0)) throw new Error('Division by zero in div in Abacus.Dual!');
        return Dual(div$(self.re, other), div$(self.du, other));
    }
    ,divides: function(other) {
        return !equ(this.re, 0) || (!equ(this.du, 0) && is_instance(other, Dual) && equ(other.re, 0));
    }

    ,tuple: function() {
        return [this.re, this.du];
    }
    ,valueOf: function() {
        return this.re.valueOf();
    }
    ,toExpr: function(level) {
        var self = this;
        if (null == level)
        {
            level = is_instance(self.re, Dual) || is_instance(self.du, Dual) ? 0 : null;
        }
        return Expr('+', [is_instance(self.re, Dual) ? self.re.toExpr(level+1) : to_expr(self.re), Expr('*', [is_instance(self.du, Dual) ? self.du.toExpr(level+1) : to_expr(self.du), Expr('', Dual.Symbol/*+(null != level ? '_'+String(level) : '')*/)])]);
    }
    ,toString: function() {
        var self = this;
        if (null == self._str) self._str = self.toExpr().toString();
        return self._str;
    }
    ,toTex: function() {
        var self = this;
        if (null == self._tex) self._tex = self.toExpr().toTex();
        return self._tex;
    }
    ,toDec: function() {
        return this.toString();
    }
});
