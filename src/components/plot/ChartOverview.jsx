import React, { Component } from "react";
import { Input, Icon, Carousel, Menu, Dropdown } from "antd";
import {
  NodataComponent,
  ScreenComponent,
  ChartListComponent,
  SecondScreenComponent,
} from "../common/VideosComponent";
import { ChartOverDropdown } from "../common/plotCommon/PlotComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { debounceOther } from "../../utils/tableMethods";
import { storageFn } from "../../utils/utils";

import { handleFetchGet, handleFetchPut } from "../../request/request";
import { history } from "../../App";
import $ from "jquery";
import api from "./../../fetch/fetch";
import "../../style/chartOverview";

// 小工具路由前缀
const routePrefix = "/chart/";

class ChartOverview extends Component {
  state = {
    data: [],
    bannerList: [],
    selectChart: "all",
    searchValue: "",
    productValue: "全部",
    funClassValue: "全部",
    hotRecenValue: "count",
    recentArr: [],
    dropdownVisible: false,

    toolTypeArr: [
      {
        value: "全部",
        checked: true,
      },
      {
        value: "热图",
        checked: false,
      },
      {
        value: "降维分析",
        checked: false,
      },
      {
        value: "箱线图",
        checked: false,
      },
      {
        value: "关系图",
        checked: false,
      },
      {
        value: "韦恩图",
        checked: false,
      },
      {
        value: "密度图",
        checked: false,
      },
      {
        value: "富集分析",
        checked: false,
      },
      {
        value: "柱状图",
        checked: false,
      },
      {
        value: "散点图",
        checked: false,
      },
      {
        value: "面积图",
        checked: false,
      },
      {
        value: "饼状图",
        checked: false,
      },
      {
        value: "折线图",
        checked: false,
      },
      {
        value: "树状图",
        checked: false,
      },
      {
        value: "桑基图",
        checked: false,
      },
      {
        value: "词云图",
        checked: false,
      },
      {
        value: "注释类",
        checked: false,
      },
      {
        value: "Circos图",
        checked: false,
      },
      {
        value: "差异分析",
        checked: false,
      },
    ],
    productArr: [
      {
        value: "全部",
        checked: true,
      },
      {
        value: "通用",
        checked: false,
      },
      {
        value: "微生物",
        checked: false,
      },
      {
        value: "转录组",
        checked: false,
      },
    ],
    hotRecentArr: [
      {
        checked: true,
        type: "count",
        icon: "icon-hot",
        title: "最热图表",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active",
      },
      {
        type: "ctime",
        checked: false,
        title: "最近更新",
        icon: "icon-time",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active",
      },
    ],
  };

  componentDidMount() {
    const { dropdownVisible } = this.state;
    this.getChart("tool_type=&product=&order=count");
    this.getImageList();

    if (storageFn("token")) {
      this.recentUseList();
    }
  }

  getChart = (params) => {
    handleFetchGet(`${api.dashboard}?${params}`).then((res) => {
      if (res.status == 200) {
        this.setState({
          data: res.data,
        });
      }
    });
  };

  getImageList = () => {
    handleFetchGet("banner/carmap/?type=plot").then((res) => {
      if (res.data.code === 2000) {
        this.setState(
          {
            bannerList: res.data.banner_list,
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

  // 最近使用
  recentUseList = () => {
    handleFetchGet(api.plotapply).then(({ data }) => {
      this.setState({
        recentArr: data.code === 2000 ? data.data_list : [],
      });
    });
  };

  defaultStatusFn = (arr) => {
    arr.forEach((item, index) => {
      arr[index].checked = false;
    });
    arr[0].checked = true;
    return arr;
  };

  getData = debounceOther((args) => {
    let { toolTypeArr, productArr, hotRecenValue } = this.state;
    if (args[0] !== "") {
      this.getChart(`name=${args[0]}&order=${hotRecenValue}`);
    } else {
      this.setState({
        productValue: "全部",
        funClassValue: "全部",
        productArr: this.defaultStatusFn(productArr),
        toolTypeArr: this.defaultStatusFn(toolTypeArr),
      });
      this.getChart(`tool_type=&product=&order=${hotRecenValue}`);
    }
  });

  // 搜索
  plotChangeFn = (e) => {
    this.setState({
      searchValue: e.target.value,
    });
    this.getData(e.target.value);
  };

  searchFn = (e) => {
    this.setState({
      searchValue: e.target.value,
    });
    this.getData(e.target.value);
  };

  // 功能类别
  funClassFn = (type, index, checked, value) => {
    let { hotRecenValue } = this.state;
    this.state[type].forEach((item, i) => {
      this.state[type][i].checked = false;
    });
    this.state[type][index].checked = !checked;
    this.setState(
      {
        searchValue: "",
        [type]: this.state[type],
        [type === "toolTypeArr" ? "funClassValue" : "productValue"]: value,
      },
      () => {
        this.getChart(
          `tool_type${
            this.state.funClassValue === "全部"
              ? "="
              : "=" + this.state.funClassValue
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
    let {
      searchValue,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecenValue,
    } = this.state;
    hotRecenValue = type;
    hotRecentArr.forEach((item, i) => {
      hotRecentArr[i].checked = false;
    });
    hotRecentArr[index].checked = true;
    this.setState({
      hotRecentArr,
      hotRecenValue,
    });
    if (searchValue !== "") {
      this.getChart(`name=${searchValue}&order=${hotRecenValue}`);
    } else {
      this.getChart(
        `tool_type${
          funClassValue === "全部" ? "=" : "=" + funClassValue
        }&product${
          productValue === "全部" ? "=" : "=" + productValue
        }&order=${hotRecenValue}`
      );
    }
  };

  // 去图表
  goChart = (value) => {
    history.push({
      pathname: routePrefix + value,
    });
  };

  carouselLeft = (type) => {
    this.carousel[type]();
  };

  selectChartFn = (value, name) => {
    const { searchValue, productValue, funClassValue, hotRecenValue } =
      this.state;
    this.setState({
      [name]: value,
    });
    if (value === "recent") {
      this.recentUseList();
    } else {
      if (searchValue) {
        this.getChart(`name=${searchValue}&order=${hotRecenValue}`);
      } else {
        this.getChart(
          `tool_type${
            funClassValue === "全部" ? "=" : "=" + funClassValue
          }&product${
            productValue === "全部" ? "=" : "=" + productValue
          }&order=${hotRecenValue}`
        );
      }
    }
  };

  // 点赞
  thumbsUpFn = (params, search) => {
    handleFetchPut(`${api.thumbs_up}?${search}`, params).then((res) => {
      this.setState({
        data: res.status === 200 ? res.data : [],
      });
    });
  };

  // 最近使用组件
  menuBox = () => {
    let { recentArr } = this.state;
    return <ChartOverDropdown menuArr={recentArr} routeChange={this.goChart} />;
  };

  render() {
    const {
      recentArr,
      searchValue,
      toolTypeArr,
      productArr,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecenValue,
      bannerList,
      selectChart,
      data,
      dropdownVisible,
    } = this.state;
    const { showPopup } = this.props.args;
    let new_count = 0,
      new_arr = [];
    data.forEach((item, index) => {
      if (item.is_new) {
        new_arr.push(index);
      }
    });
    new_count = new_arr.length;

    // const menu = (
    //   <Menu>
    // <div className="chartOverview-menu-title">最近使用图表</div>

    // <div className="chartOverview-menu-list-box">
    // {recentArr.map((item) => (
    //   <Menu.Item key={item.icon_tag} onClick={() => {}}>
    //     <div className="chartOverview-menu-list">{item.plot_name}</div>
    //   </Menu.Item>
    // ))}
    //     </div>
    //   </Menu>
    // );

    // const menu = (
    //   <div className="dropdown-box">
    //     <div className="chartOverview-menu-title">最近使用图表</div>
    //     <div className="chartOverview-menu-list-box">
    //       {recentArr.map((item) => (
    //         <div className="chartOverview-menu-list" key={item.icon_tag}>
    //           {item.plot_name}
    //         </div>
    //       ))}
    //     </div>
    //   </div>
    // );

    // const menu = <ChartOverDropdown menuArr={recentArr} />;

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
              ref={(el) => (this.carousel = el)}
            >
              {bannerList.map((item) => {
                return (
                  <div key={item.id} onClick={() => this.goChart(item.link)}>
                    <img src={item.banner_link} />
                  </div>
                );
              })}
            </Carousel>
          </div>
        ) : null}

        <div className="title title-margin">
          {/* <div className="title-left">
            <div
              className={`title-left-all ${
                selectChart === "all" ? " title-left-active" : ""
              }`}
              onClick={() => this.selectChartFn("all", "selectChart")}
            >
              全部图表
            </div>
            <div
              className={`title-left-recent ${
                selectChart === "recent" ? " title-left-active" : ""
              }`}
              onClick={() => this.selectChartFn("recent", "selectChart")}
            >
              最近使用
            </div>
          </div> */}

          {/* <div
            className={`title-right ${selectChart === "all" ? "" : " hide"}`}
          > */}
          {/* <Input
              value={searchValue}
              placeholder="曼哈顿图"
              onChange={this.plotChangeFn}
              className="title-right-input"
              allowClear={true}
            />
            <Icon type="search" className="title-right-icon" /> */}

          {/* <IconFontSymbol
              icon="icon-time"
              // className="chartOver-input-icon-time"
              style={{ fontSize: 17, marginLeft: 10 }}
            />
            <Input
              value={searchValue}
              placeholder="曼哈顿图"
              onChange={this.plotChangeFn}
              className="title-right-input"
              allowClear={true}
            />
            <button
              className="title-right-input-button"
              onClick={this.searchFn}
            >
              搜索
            </button>
          </div> */}
        </div>

        {selectChart === "recent" ? (
          <div className="chart-overview-recent">
            {recentArr.length > 0 ? (
              <ChartListComponent
                data={recentArr}
                showPopup={showPopup}
                goChart={this.goChart}
              />
            ) : (
              <NodataComponent
                txt="暂无使用记录"
                visible={true}
                icon="icon-record_empty"
                iconStyle={{ fontSize: 200 }}
              />
            )}
          </div>
        ) : (
          <div className="chart-overview-container">
            <div className="chart-overview-condition">
              <ScreenComponent
                title="图表类型"
                type="toolTypeArr"
                arr={toolTypeArr}
                fn={this.funClassFn}
              />
              <ScreenComponent
                title="产品类型"
                type="productArr"
                arr={productArr}
                fn={this.funClassFn}
                liStyle={{ marginBottom: 0 }}
              />
            </div>
            <div className="chart-overview-new-search">
              <SecondScreenComponent
                arr={hotRecentArr}
                fn={this.hotRecentFn}
                new_count={new_count}
                screenUlBoxStyle={{ marginTop: 5 }}
              />
              <Dropdown
                overlay={this.menuBox}
                // placement="topCenter"
                disabled={!recentArr.length}
              >
                <div className="title-right">
                  <IconFontSymbol
                    icon="icon-time"
                    // className="chartOver-input-icon-time"
                    style={{ fontSize: 17, marginLeft: 10, cursor: "pointer" }}
                  />
                  <Input
                    value={searchValue}
                    placeholder="曼哈顿图"
                    onChange={this.plotChangeFn}
                    className="title-right-input"
                    allowClear={true}
                  />
                  <button
                    className="title-right-input-button"
                    onClick={this.searchFn}
                  >
                    搜索
                  </button>
                </div>
              </Dropdown>
            </div>
            {data.length > 0 ? (
              <ChartListComponent
                data={data}
                thumbsUp={this.thumbsUpFn}
                showPopup={showPopup}
                goChart={this.goChart}
                countIconStatus={true}
                searchValue={searchValue}
                productValue={productValue}
                funClassValue={funClassValue}
                hotRecenValue={hotRecenValue}
              />
            ) : (
              <NodataComponent
                type="img"
                img={require("../../image/plot_nodata.png")}
                visible={true}
                boxStyle={{ height: "calc(100% - 268px)" }}
              />
            )}
          </div>
        )}
      </div>
    );
  }
}

export default ChartOverview;
