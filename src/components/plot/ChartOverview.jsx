import React, { Component } from "react";
import { Input, Dropdown } from "antd";
import {
  NodataComponent,
  ScreenComponent,
  ChartListComponent,
  SecondScreenComponent
} from "@component/common/VideosComponent";
import {
  ChartOverDropdown,
  CloudBannerCarousel
} from "@component/common/plotCommon/PlotComponent";
import { IconFontSymbol } from "@component/common/IconFontComponent";
import { handleFetchGet, handleFetchPut } from "../../request/request";
import {
  toolTypeArr,
  productArr,
  hotRecentArr,
  couldBannerList,
  marginBottom0,
  heightCalc268,
  marginTop5,
  nodataImg
} from "@util/commonData";
import { debounceOther } from "@util/tableMethods";
import { storageFn } from "@util/utils";
import { history } from "../../App";
import bannerApi from "@api/common";
import api from "@api/fetch";
import "@style/chartOverview";

let timer = null;
let bottomDistance = 80;
// 小工具路由前缀
const routePrefix = "/chart/";

class ChartOverview extends Component {
  state = {
    carouselIndex: 0,
    total: 0,
    toolLst: [],
    bannerList: couldBannerList,
    recentUseArr: [],

    searchValue: "",
    inputCarouselList: [],
    inputfocus: false,

    productValue: "全部",
    funClassValue: "全部",
    hotRecentValue: "count",

    toolTypeArr,
    productArr,
    hotRecentArr,

    page: 1,
    pageSize: 20,
    scrollState: true,
    currentScrollTop: 0
  };

  inputRef = React.createRef(null);
  carouselRef = React.createRef(null);

  componentDidMount() {
    this.getChart(this.getParams());
    this.getImageList();
    if (storageFn("token")) {
      this.recentUseList();
    }
    window.addEventListener("scroll", this.scrollChange);
  }

  componentWillUnmount() {
    clearInterval(timer);
    window.removeEventListener("scroll", this.scrollChange);
  }

  // 获取小工具数据
  getChart = (params, type) => {
    handleFetchGet(`${api.dashboard}?${params}`).then(({ data }) => {
      if (data.code == 2000) {
        let toolLst = [];
        let inputCarouselList = [];
        if (type === "pagination") {
          toolLst = this.state.toolLst;
          toolLst.push(...data.res);
        } else {
          toolLst = data.res;
        }
        data.new_plots.forEach((item) => {
          inputCarouselList.push(item.plot_name);
        });
        this.setState(
          {
            toolLst,
            inputCarouselList,
            scrollState: true,
            total: data.allNum
          },
          () => {
            this.inputCarouselChange();
          }
        );
      }
    });
  };

  // 获取banner
  getImageList = () => {
    handleFetchGet(`${bannerApi.banner}?type=plot`).then(({ data }) => {
      if (data.code === 2000) {
        this.setState({
          bannerList: data.banner_list
        });
        // this.preloadBanner(res.data.banner_list);
      }
    });
  };

  // 最近使用
  recentUseList = () => {
    handleFetchGet(api.plotapply).then(({ data }) => {
      this.setState({
        recentUseArr: data.code === 2000 ? data.data_list : []
      });
    });
  };

  // 点赞
  thumbsUpFn = (params, search, item, index) => {
    let { toolLst } = this.state;
    handleFetchPut(`${api.thumbs_up}?${search}`, params).then((res) => {
      if (res.data.code === 2000) {
        let favor_state = item.favor_state;
        let favor_count = favor_state
          ? item.favor_count - 1
          : item.favor_count + 1;
        toolLst[index].favor_state = !favor_state;
        toolLst[index].favor_count = favor_count;
        this.setState({
          toolLst
        });
      }
    });
  };

  // 滚动事件
  scrollChange = () => {
    let { page, total, toolLst, scrollState, currentScrollTop } = this.state;
    let scrollTop = document.documentElement.scrollTop;
    let clientHeight = document.documentElement.clientHeight;
    let scrollHeight = document.documentElement.scrollHeight;

    if (
      total &&
      scrollState &&
      total > toolLst.length &&
      currentScrollTop < scrollTop &&
      scrollHeight - scrollTop - clientHeight < bottomDistance
    ) {
      page += 1;
      this.setState(
        {
          page,
          scrollState: false,
          currentScrollTop: scrollTop
        },
        () => {
          this.getChart(this.getParams(), "pagination");
        }
      );
    }
  };

  // banner预加载
  preloadBanner = (arr) => {
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
      let img = new Image();
      img.src = arr[i].banner_link;
      img.onload = () => {
        ++count;
        if (count === arr.length - 1) {
          this.setState({
            bannerList: arr
          });
        }
      };
    }
  };

  // 获取图表/产品/最热/最近参数
  getParams = () => {
    const {
      page,
      pageSize,
      funClassValue,
      productValue,
      hotRecentValue,
      searchValue
    } = this.state;
    let search = `page=${page}&page_size=${pageSize}&order=${hotRecentValue}`;
    if (funClassValue !== "全部") {
      search += `&tool_type=${funClassValue}`;
    }
    if (productValue !== "全部") {
      search += `&product=${productValue}`;
    }

    if (searchValue) {
      search += `&name=${searchValue}`;
    }
    return search;
  };

  // 功能类别
  funClassFn = (type, index, value, checked) => {
    console.log(type, index, checked, value);
    this.state[type].forEach((item, i) => {
      this.state[type][i].checked = index === i;
    });
    const key = type === "toolTypeArr" ? "funClassValue" : "productValue";

    this.setState(
      {
        page: 1,
        searchValue: "",
        [key]: value,
        currentScrollTop: 0,
        [type]: this.state[type]
      },
      () => {
        this.getChart(this.getParams());
      }
    );
  };

  // 最热、最近
  hotRecentFn = (index, type) => {
    let { hotRecentArr, hotRecentValue } = this.state;
    hotRecentValue = type;
    hotRecentArr.forEach((item, i) => {
      hotRecentArr[i].checked = index === i;
    });
    this.setState(
      {
        page: 1,
        hotRecentArr,
        hotRecentValue,
        currentScrollTop: 0
      },
      () => {
        this.getChart(this.getParams());
      }
    );
  };

  // 还原图表/产品类型初始状态
  toolTypeState = (arr) => {
    arr.forEach((item, index) => {
      arr[index].checked = !index;
    });
    return arr;
  };

  // 搜索防抖事件
  searchDebounce = debounceOther((args) => {
    let { toolTypeArr, productArr } = this.state;

    this.setState({
      page: 1,
      currentScrollTop: 0,
      productValue: "全部",
      funClassValue: "全部",
      productArr: this.toolTypeState(productArr),
      toolTypeArr: this.toolTypeState(toolTypeArr)
    });
    this.getChart(this.getParams());
  });

  // input搜索
  searchChange = (e) => {
    if (e.type === "blur") {
      this.inputCarouselChange();
    } else {
      clearInterval(timer);
      if (e.type === "change" || e.type === "click") {
        let searchValue = e.target.value;
        this.setState({
          searchValue
        });
        this.searchDebounce(searchValue);
        // 清空时无法判断是一次性清空还是回退键清空，故把这两种清空归为一类都重新聚焦
        if (!searchValue) {
          this.inputRef.current.input.focus();
        }
      }
    }
  };

  // button搜索
  searchBtnFn = debounceOther(() => {
    clearInterval(timer);
    let { inputCarouselList, carouselIndex, searchValue } = this.state;
    let value = searchValue || inputCarouselList[carouselIndex];
    if (!searchValue) {
      this.setState({
        searchValue: value
      });
    }
    this.searchDebounce(value);
  });

  // 去图表
  goChart = (value) => {
    history.push({
      pathname: routePrefix + value
    });
  };

  // banner手动切换轮播
  carouselChange = (type) => {
    this.carouselRef.current[type]();
  };

  // 最近使用组件
  menuBox = () => {
    let { recentUseArr } = this.state;
    return (
      <ChartOverDropdown menuArr={recentUseArr} routeChange={this.goChart} />
    );
  };

  // input 轮播
  inputCarouselChange = () => {
    let { inputCarouselList, carouselIndex } = this.state;
    clearInterval(timer);
    timer = setInterval(() => {
      if (carouselIndex >= inputCarouselList.length - 1) {
        carouselIndex = 0;
      } else {
        ++carouselIndex;
      }
      this.setState({
        carouselIndex
      });
    }, 3000);
  };

  render() {
    const {
      carouselIndex,
      toolLst,
      recentUseArr,
      searchValue,
      toolTypeArr,
      productArr,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecentValue,
      bannerList,
      inputCarouselList
    } = this.state;
    const { showPopup } = this.props.args;

    return (
      <div className="chart-overview">
        <CloudBannerCarousel
          bannerList={bannerList}
          ref={this.carouselRef}
          routeChange={this.goChart}
          carouselChange={this.carouselChange}
        />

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
              liStyle={marginBottom0}
            />
          </div>
          <div className="chart-overview-new-search">
            <SecondScreenComponent
              arr={hotRecentArr}
              fn={this.hotRecentFn}
              screenUlBoxStyle={marginTop5}
              new_count={inputCarouselList.length}
            />
            <Dropdown overlay={this.menuBox} disabled={!recentUseArr.length}>
              <div className="title-right">
                <IconFontSymbol
                  icon="icon-time"
                  style={{ fontSize: 17, marginLeft: 10, cursor: "pointer" }}
                />
                <Input
                  className="title-right-input"
                  allowClear={true}
                  value={searchValue}
                  ref={this.inputRef}
                  placeholder={inputCarouselList[carouselIndex]}
                  onChange={this.searchChange}
                  onBlur={this.searchChange}
                  onFocus={this.searchChange}
                />
                <button
                  className="title-right-input-button"
                  onClick={this.searchBtnFn}
                >
                  搜索
                </button>
              </div>
            </Dropdown>
          </div>
          {toolLst.length > 0 ? (
            <ChartListComponent
              data={toolLst}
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
              boxStyle={heightCalc268}
              img={nodataImg}
            />
          )}
        </div>
      </div>
    );
  }
}

export default ChartOverview;
