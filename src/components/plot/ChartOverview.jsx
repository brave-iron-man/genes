import React, { Component } from "react";
import { Input, Icon, Carousel, Dropdown } from "antd";
import $ from "jquery";
import {
  NodataComponent,
  ScreenComponent,
  ChartListComponent,
  SecondScreenComponent,
} from "@component/common/VideosComponent";
import { ChartOverDropdown } from "@component/common/plotCommon/PlotComponent";
import { IconFontSymbol } from "@component/common/IconFontComponent";
import { handleFetchGet, handleFetchPut } from "../../request/request";
import { toolTypeArr, productArr, hotRecentArr } from "@util/arraySet";
import { debounceOther } from "@util/tableMethods";
import { pageSize20 } from "@util/jsonSet";
import { storageFn } from "@util/utils";
import { history } from "../../App";
import bannerApi from "@api/common";
import api from "@api/fetch";
import "@style/chartOverview";

// 小工具路由前缀
const routePrefix = "/chart/";

class ChartOverview extends Component {
  state = {
    data: [],
    bannerList: [],
    recentUseArr: [],

    searchValue: "",
    productValue: "全部",
    funClassValue: "全部",
    hotRecentValue: "count",

    toolTypeArr,
    productArr,
    hotRecentArr,

    ...pageSize20,
  };

  componentDidMount() {
    const { page, pageSize } = this.state;
    this.getChart(`order=count&page=${page}&page_size=${pageSize}`);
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

  // 获取banner
  getImageList = () => {
    handleFetchGet(`${bannerApi.banner}?type=plot`).then((res) => {
      if (res.data.code === 2000) {
        this.setState({
          bannerList: res.data.banner_list,
        });
      }
    });
  };

  // 最近使用
  recentUseList = () => {
    handleFetchGet(api.plotapply).then(({ data }) => {
      this.setState({
        recentUseArr: data.code === 2000 ? data.data_list : [],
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
    let { toolTypeArr, productArr, hotRecentValue } = this.state;
    if (args[0] !== "") {
      this.getChart(`name=${args[0]}&order=${hotRecentValue}`);
    } else {
      this.setState({
        productValue: "全部",
        funClassValue: "全部",
        productArr: this.defaultStatusFn(productArr),
        toolTypeArr: this.defaultStatusFn(toolTypeArr),
      });
      this.getChart(`tool_type=&product=&order=${hotRecentValue}`);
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
    console.log(type, index, checked, value);
    let { hotRecentValue } = this.state;
    this.state[type].forEach((item, i) => {
      this.state[type][i].checked = false;
    });
    this.state[type][index].checked = !checked;
    this.setState(
      {
        ...pageSize20,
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
          }&order=${hotRecentValue}`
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
      hotRecentValue,
    } = this.state;
    console.log(index, checked, type);
    hotRecentValue = type;
    hotRecentArr.forEach((item, i) => {
      hotRecentArr[i].checked = false;
    });
    hotRecentArr[index].checked = true;
    this.setState({
      hotRecentArr,
      hotRecentValue,
      ...pageSize20,
    });
    if (searchValue !== "") {
      this.getChart(`name=${searchValue}&order=${hotRecentValue}`);
    } else {
      this.getChart(
        `tool_type${
          funClassValue === "全部" ? "=" : "=" + funClassValue
        }&product${
          productValue === "全部" ? "=" : "=" + productValue
        }&order=${hotRecentValue}`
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
    let { recentUseArr } = this.state;
    return (
      <ChartOverDropdown menuArr={recentUseArr} routeChange={this.goChart} />
    );
  };

  render() {
    const {
      data,
      recentUseArr,
      searchValue,
      toolTypeArr,
      productArr,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecentValue,
      bannerList,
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
              disabled={!recentUseArr.length}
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
              hotRecentValue={hotRecentValue}
            />
          ) : (
            <NodataComponent
              type="img"
              img={require("../../image/plot_nodata.png")}
              visible={true}
              boxStyle={{ height: "calc(100% - 268px)" }}
            />
          )}
          <div className="chart-overview-container">
            <SecondScreenComponent
              arr={hotRecentArr}
              fn={this.hotRecentFn}
              new_count={new_count}
            />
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
                hotRecentValue={hotRecentValue}
              />
            ) : (
              <NodataComponent
                type="img"
                visible={true}
                img={require("../../image/plot_nodata.png")}
                boxStyle={{ height: "calc(100% - 268px)" }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default ChartOverview;
