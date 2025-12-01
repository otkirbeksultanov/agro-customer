$(window).on('load', function() {
  $(function () {

    "use strict";

    //======MENU FIX JS=======
    var $menu = $('.main_menu');
    if ($menu.length === 0) return;

    var navoff = $menu.offset().top;
    $(window).scroll(function () {
      var scrolling = $(this).scrollTop();

      if (scrolling > navoff) {
        $('.main_menu').addClass('menu_fix');
      } else {
        $('.main_menu').removeClass('menu_fix');
      }
    });


    //======HESDER FIX JS=======
    $(window).scroll(function () {
      var scrolling = $(this).scrollTop();
      if (scrolling > navoff) {
        $('header').addClass('header_fix');
      } else {
        $('header').removeClass('header_fix');
      }
    });


    //=====CATEGORY MENU======
    $('.menu_category_bar').on('click', function () {
      $('.toggle_menu').toggleClass('show_category');
    });

    $('.menu_category_bar').on('click', function () {
      $('.menu_category_bar').toggleClass('ratate_arrow');
    });


    //======Product filter tab js==========
    $('.product_tabs').pwstabs({
      effect: 'slidedown',
      defaultTab: 1,
    });


    //===venobox js===
    $('.venobox').venobox();


    //=======Simply Countdown======
    var d = new Date(),
      countUpDate = new Date();
    d.setDate(d.getDate() + 365);
    simplyCountdown('.simply-countdown-one', {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      enableUtc: true
    });


    //=====TESTIMONIAL SLIDER======
    $('.testi_slider').slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: true,
      arrows: false,

      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 1,
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
          }
        }
      ]
    });


    //======countUp js=========
    $('.counter').countUp();


    //======slider ranger======
    jQuery(function () {
      jQuery("#slider_range").flatslider({
        min: 0, max: 1000,
        step: 5,
        values: [0, 1000],
        range: true,
        einheit: '$'
      });
    });

    //======STICKY SIDEBAR=======
    $("#sticky_sidebar").stickit({
      top: 70,
    })


    //======PRODUCT ZOOMAR=======
    if ($("#exzoom").length > 0) {
      $("#exzoom").exzoom({
        autoPlay: true,
        "navItemNum": 4,
        "autoPlayTimeout": 2000
      });
    }


    //=====RELATED SLIDER======
    $('.related_slider').slick({
      slidesToShow: 4,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: false,
      arrows: true,
      nextArrow: '<i class="far fa-angle-right nextArrow"></i>',
      prevArrow: '<i class="far fa-angle-left prevArrow"></i>',

      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 3,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
            arrows: false,
          }
        }
      ]
    });


    //=====percircle js=====
    $("[id$='circle']").percircle();


    //=====RELATED TEAM======
    $('.related__team_slider').slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: false,
      arrows: true,
      nextArrow: '<i class="far fa-angle-right nextArrow"></i>',
      prevArrow: '<i class="far fa-angle-left prevArrow"></i>',

      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 3,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
            arrows: false,
          }
        }
      ]
    });


    //=====BEST SELL SLIDER======
    $('.best_sell_slider').slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: false,
      arrows: true,
      nextArrow: '<i class="far fa-angle-right nextArrow"></i>',
      prevArrow: '<i class="far fa-angle-left prevArrow"></i>',

      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 1,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 2,
            arrows: false
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
            arrows: false
          }
        }
      ]
    });


    //=====BEST SELL SLIDER======
    $('.testi_slider_2').slick({
      slidesToShow: 2,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: false,
      arrows: true,
      nextArrow: '<i class="far fa-angle-right nextArrow"></i>',
      prevArrow: '<i class="far fa-angle-left prevArrow"></i>',

      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 1,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 1,
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
          }
        }
      ]
    });


    //=====INSTA SLIDER======
    $('.insta_slider').slick({
      slidesToShow: 6,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 2000,
      dots: false,
      arrows: false,

      responsive: [
        {
          breakpoint: 1400,
          settings: {
            slidesToShow: 5,
          }
        },
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 5,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 4,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 3,
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 2,
          }
        }
      ]
    });

    //=====CATEGOTY 2 SLIDER======
    $('.team_2_slider').slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: false,
      arrows: true,
      nextArrow: '<i class="far fa-angle-right nextArrow"></i>',
      prevArrow: '<i class="far fa-angle-left prevArrow"></i>',

      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 2,
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
          }
        }
      ]
    });


    //=====TESTIMONIAL 3 SLIDER======
    $('.testi_3_slider').slick({
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      dots: true,
      arrows: false,
    });


    //=====WOW JS======
    new WOW().init();


    //=====COMMON BUTTON ANIMATION=====
    $('.common_btn')
      .on('mouseenter', function (e) {
        var parentOffset = $(this).offset(),
          relX = e.pageX - parentOffset.left,
          relY = e.pageY - parentOffset.top;
        $(this).find('span').css({ top: relY, left: relX })
      })
      .on('mouseout', function (e) {
        var parentOffset = $(this).offset(),
          relX = e.pageX - parentOffset.left,
          relY = e.pageY - parentOffset.top;
        $(this).find('span').css({ top: relY, left: relX })
      });


    //=====MOBILE MENU TOGGLER=====
    const mobile_menu = document.querySelectorAll(".mobile_dropdown");
    mobile_menu.forEach((dropdown) => {
      const innerMenu = dropdown.querySelector(".inner_menu");
      dropdown.addEventListener("click", () => {
        if (innerMenu.style.maxHeight) {
          innerMenu.style.maxHeight = null;
          dropdown.classList.remove("active");
        } else {
          mobile_menu.forEach((item) => {
            const menu = item.querySelector(".inner_menu");
            if (menu !== innerMenu) {
              menu.style.maxHeight = null;
              item.classList.remove("active");
            }
          });
          innerMenu.style.maxHeight = innerMenu.scrollHeight + "px";
          dropdown.classList.add("active");
        }
      });
    });

  });
})
