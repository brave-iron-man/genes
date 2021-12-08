import React, { Component } from "react";
import $ from "jquery";
import { Input, Icon, Tooltip, Carousel } from "antd";
import { connect } from "react-redux";
import {
  ScreenComponent,
  SecondScreenComponent
} from "../common/VideosComponent";
import { SelectOwnComponent } from "../common/analysisCommon/FormComponent";
import { IconFont } from "../common/IconFontComponent";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import { history } from "../../App";
import "../../style/chartOverview";
import { tsv } from "d3";

const productArr = [
  {
    name: "全部",
    value: "全部"
  },
  {
    name: "通用",
    value: "通用"
  },
  {
    name: "微生物",
    value: "微生物"
  },
  {
    name: "转录组",
    value: "转录组"
  }
];

const interactArr = [
  {
    name: "全部",
    value: "全部"
  },
  {
    name: "静态图",
    value: "静态图"
  },
  {
    name: "交互图",
    value: "交互图"
  },
  {
    name: "静态表",
    value: "静态表"
  }
];
class ChartOverview extends Component {
  state = {
    bannerList: [],
    show: false,
    update: false,
    searchValue: "",
    productValue: "全部",
    interactValue: "全部",
    funClassValue: "全部",
    hotRecenValue: "count",
    funClassArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "比例图",
        checked: false
      },
      {
        value: "分布图",
        checked: false
      },
      {
        value: "关系图",
        checked: false
      },
      {
        value: "交集图",
        checked: false
      },
      {
        value: "聚类图",
        checked: false
      },
      {
        value: "密度图",
        checked: false
      },
      {
        value: "统计类",
        checked: false
      },
      {
        value: "注释类",
        checked: false
      }
    ],
    hotRecentArr: [
      {
        checked: true,
        type: "count",
        icon: "icon-hot",
        title: "最热图表",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active"
      },
      {
        type: "ctime",
        checked: false,
        title: "最近更新",
        icon: "icon-time",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active"
      }
    ]
  };
  timer = null;

  componentDidMount() {
    const { dashboard } = this.props.args;
    dashboard(`func=&mode=&product=&order=count`);
    dashboard(`func=&mode=&product=&order=ctime`, "time");
    this.getImageList();
  }

  getImageList = () => {
    handleFetchGet("banner/carmap/?type=plot").then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            bannerList: res.data.banner_list
          },
          () => {
            let _this = this;
            $(".top-carousel .slick-dots li").mouseenter(function () {
              _this.carousel.goTo($(this).index());
            });
          }
        );
      }
    });
  };

  // 去图表
  goChart = val => {
    history.push({
      pathname: "/chart/" + val.plot_en_name
    });
  };

  // 搜索
  plotChangeFn = e => {
    let { funClassArr, hotRecenValue } = this.state;
    const { dashboard } = this.props.args;
    let value = e.target.value;
    this.setState({
      searchValue: value
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (value) {
        funClassArr.forEach((item, index) => {
          funClassArr[index].checked = false;
        });
        funClassArr[0].checked = true;

        this.setState({
          funClassArr,
          productValue: "全部",
          interactValue: "全部",
          funClassValue: "全部"
        });
        dashboard(`name=${value}&order=${hotRecenValue}`, "search", value);
      } else {
        dashboard(`func=&mode=&product=&order=${hotRecenValue}`);
      }
    }, 1000);
  };

  // 功能类别
  funClassFn = (type, index, checked, value) => {
    const { dashboard } = this.props.args;
    let {
      funClassArr,
      productValue,
      interactValue,
      funClassValue,
      hotRecenValue
    } = this.state;
    funClassArr.forEach((item, i) => {
      funClassArr[i].checked = false;
    });
    funClassArr[index].checked = !checked;
    funClassValue = value;
    this.setState({
      funClassArr,
      funClassValue,
      searchValue: ""
    });
    dashboard(
      `func${funClassValue === "全部" ? "=" : "=" + funClassValue}&mode${
        interactValue === "全部" ? "=" : "=" + interactValue
      }&product${
        productValue === "全部" ? "=" : "=" + productValue
      }&order=${hotRecenValue}`
    );
  };

  // 产品类型、交互方式
  selectChange = (value, name) => {
    const { dashboard } = this.props.args;
    let { funClassValue, hotRecenValue } = this.state;
    this.setState(
      {
        [name]: value,
        searchValue: ""
      },
      () => {
        dashboard(
          `func${funClassValue === "全部" ? "=" : "=" + funClassValue}&mode${
            this.state.interactValue === "全部"
              ? "="
              : "=" + this.state.interactValue
          }&product${
            this.state.productValue === "全部"
              ? "="
              : "=" + this.state.productValue
          }&order=${hotRecenValue}`
        );
      }
    );
  };

  // 最热、最近
  hotRecentFn = (index, checked, type) => {
    const { dashboard } = this.props.args;
    let {
      searchValue,
      hotRecentArr,
      productValue,
      interactValue,
      funClassValue,
      hotRecenValue
    } = this.state;

    hotRecenValue = type;
    hotRecentArr.forEach((item, i) => {
      hotRecentArr[i].checked = false;
    });
    hotRecentArr[index].checked = true;
    this.setState({
      hotRecentArr,
      hotRecenValue
    });
    if (searchValue) {
      dashboard(`name=${searchValue}&order=${hotRecenValue}`);
    } else {
      dashboard(
        `func${funClassValue === "全部" ? "=" : "=" + funClassValue}&mode${
          interactValue === "全部" ? "=" : "=" + interactValue
        }&product${
          productValue === "全部" ? "=" : "=" + productValue
        }&order=${hotRecenValue}`
      );
    }
  };

  toDetailChart = value => {
    history.push({
      pathname: "/chart/" + value
    });
  };

  carouselLeft = type => {
    this.carousel[type]();
  };

  render() {
    const {
      searchValue,
      funClassArr,
      hotRecentArr,
      productValue,
      interactValue,
      funClassValue,
      hotRecenValue,
      bannerList
    } = this.state;
    const { data, thumbsUp, showPopup, dataVisible } = this.props.args;
    let new_count = 0,
      new_arr = [];
    !!data.length &&
      data.forEach((item, index) => {
        if (item.is_new) {
          new_arr.push(index);
        }
      });
    new_count = new_arr.length;
    return (
      <div className="chart-overview">
        {bannerList.length > 0 ? (
          <div className="top-carousel">
            <div
              className="top-carousel-left"
              onClick={() => this.carouselLeft("prev")}
            >
              <Icon type="left" className="tc-left-icon" />
            </div>
            <div
              className="top-carousel-right"
              onClick={() => this.carouselLeft("next")}
            >
              <Icon type="right" className="tc-right-icon" />
            </div>
            <Carousel
              autoplay
              pauseOnDotsHover={true}
              ref={el => (this.carousel = el)}
            >
              {bannerList.map(item => {
                return (
                  <div
                    key={item.id}
                    onClick={() => this.toDetailChart(item.link)}
                  >
                    <img src={item.banner_link} />
                  </div>
                );
              })}
            </Carousel>
          </div>
        ) : null}

        {/* title */}
        <div className="title title-margin">
          <span className="title-left">全部图表展示</span>
          <div className="title-right">
            <Input
              value={searchValue}
              placeholder="搜索你想要的图表"
              onChange={this.plotChangeFn}
              className="title-right-input"
              allowClear={true}
            />
            <Icon type="search" className="title-right-icon" />
          </div>
        </div>
        <div className="chart-overview-condition">
          <ScreenComponent
            type="funArr"
            title="功能类别"
            arr={funClassArr}
            fn={this.funClassFn}
          />
          <div className="chart-overview-product">
            <SelectOwnComponent
              labelName="产品类型："
              selectArr={productArr}
              selectValue={productValue}
              selectChange={value => this.selectChange(value, "productValue")}
              labelNameStyle={{
                fontSize: 14
              }}
            />
            <SelectOwnComponent
              labelName="呈现方式："
              selectArr={interactArr}
              selectValue={interactValue}
              selectChange={value => this.selectChange(value, "interactValue")}
              labelNameStyle={{
                fontSize: 14
              }}
              selectBoxStyle={{
                marginLeft: 40
              }}
            />
          </div>
        </div>
        <SecondScreenComponent
          arr={hotRecentArr}
          fn={this.hotRecentFn}
          new_count={new_count}
        />
        {/* 图表列表 */}
        <ul className="list clear">
          {!!data.length &&
            data.map(val => (
              <li
                className="fl"
                key={val.plot_en_name}
                onClick={() => this.goChart(val)}
              >
                <div className="flex" style={{ position: "relative" }}>
                  {val.is_new && hotRecenValue === "ctime" ? (
                    <div
                      style={{
                        position: "absolute",
                        top: "-10px",
                        right: "-1px"
                      }}
                    >
                      <img src={require("../../image/new_plot_img.png")} />
                    </div>
                  ) : null}
                  <div className="left">
                    <div className={`left-item ${val.plot_en_name}`}></div>
                  </div>
                  <div className="right">
                    <div className="right-item1">{val.plot_name}</div>
                    <div className="right-item2">{val.plot_instro}</div>
                    <div className="right-item3">
                      <Tooltip title="使用次数" placement="bottom">
                        <div
                          className={`right-item3-use${
                            val.plot_count ? " right-item3-use-active" : ""
                          }`}
                        >
                          <IconFont
                            icon="icon-statistics"
                            iconClass="ri-use-icon"
                          />
                          <span className="ri-use-txt">{val.plot_count}</span>
                        </div>
                      </Tooltip>
                      <Tooltip title="点赞人数" placement="bottom">
                        <div
                          className={`right-item3-thumbs${
                            val.favor_state ? " right-item3-thumbs-active" : ""
                          }`}
                          onClick={e => {
                            let search;
                            e.stopPropagation();
                            if (!storageFn("token")) {
                              showPopup(1);
                              return;
                            }
                            if (searchValue) {
                              search = `name=${searchValue}&order=${hotRecenValue}`;
                            } else {
                              search = `func${
                                funClassValue === "全部"
                                  ? "="
                                  : "=" + funClassValue
                              }&mode${
                                interactValue === "全部"
                                  ? "="
                                  : "=" + interactValue
                              }&product${
                                productValue === "全部"
                                  ? "="
                                  : "=" + productValue
                              }&order=${hotRecenValue}`;
                            }
                            thumbsUp(
                              {
                                tool: val.plot_name
                              },
                              search
                            );
                          }}
                        >
                          <IconFont
                            icon="icon-like"
                            iconClass="ri-thumbs-icon"
                          />
                          <span className="ri-thumbs-txt">
                            {val.favor_count}
                          </span>
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              </li>
            ))}
        </ul>
        <div className={`chart-overview-nodata${dataVisible ? " hide" : ""}`}>
          <div className="co-nodata-inner">
            <img
              src={require("../../image/plot_nodata.png")}
              alt="plot_nodata.png"
              className="cod-inner-img"
            />
            <div className="cod-innner-txt">没有搜索到相关图表</div>
          </div>
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    data: state.menuData.data || []
  };
};

export default connect(mapStateToProps)(ChartOverview);
