$(document).click(function(e) {		
	if (!$(e.target).closest('#navbar > li.dropdown > a.dropdown-toggle').length) {
		if($('#main-navbar').find('.dropdown').hasClass('open'))
			$('#main-navbar').find('.dropdown').removeClass('open');
    }
});
var Navbar = function(container) {
    var that = this;
    
    this.dom = {};
    this.dom.container = container;
    
    /**
     * @name: init
     * @description: Initialize elements
     */
    this.init = function() {
        this.dom.dropdown = {};
        this.dom.dropdown.elem = this.dom.container.find('.dropdown');
        this.dom.dropdown.toggle = this.dom.container.find('#navbar > li.dropdown > a.dropdown-toggle');
        
        /** icons in header-nav */
        this.dom.toggleNavbar = this.dom.container.find('.toggle-navbar');
        
        /** navbar */
        this.dom.navbar = {};
        this.dom.navbar.all = this.dom.container.find('.navbar');
        this.dom.navbar.elem = this.dom.container.find('#navbar');
        
		$('.dropdown-menu').on('click', 'li', function() {
			that.dom.dropdown.elem.removeClass('open');
		});
		
        /**
         * Listen to click on dropdown-toggle item on navbar
         */
        this.dom.dropdown.toggle.on('click', function(e) {
            e.preventDefault();
            
            var $parent = $(this).parent();
            
            if($parent.hasClass('open')) {
                $parent.removeClass('open');
            }
            else {
                /** Hide all dropdown-menus */
                that.dom.dropdown.elem.removeClass('open');
                
                $parent.addClass('open');
            }
        });
        /**
         * Listen to click event on burger-icon
         */
        this.dom.toggleNavbar.on('click', function(e) {
            e.preventDefault();
            var w = $(window).width();
            if (w <= 800) {
            	that.showNavbar('navbar');
            }
        });
        /**
         * @name: showNavbar
         * @param:
         * @description: display the targetted element
         */
        this.showNavbar = function() {
            if(that.dom.navbar.elem.hasClass('open')) {
                that.dom.navbar.elem.removeClass('open');
                that.dom.toggleNavbar.removeClass('open');
                $('.content-container').show();
                $('.page-footer').show();
                $('body').removeClass('change_body_background');
            }
            else {
                that.hideNavbar();
                that.dom.navbar.elem.addClass('open');
                that.dom.toggleNavbar.addClass('open');
                $('.content-container').hide();
                $('.page-footer').hide();
                $('body').addClass('change_body_background');
            }
        };
        /**
         * @name: hideNavbar
         * @param: -
         * @description: hide all navbars
         */
        this.hideNavbar = function() {
            that.dom.navbar.all.removeClass('open');
            /** close burger-icon */
            that.dom.toggleNavbar.removeClass('open');
            $('.content-container').show();
            $('.page-footer').show();
            $('body').removeClass('change_body_background');
        };
    };
};

var navbar = new Navbar($('#main-navbar'));
navbar.init();