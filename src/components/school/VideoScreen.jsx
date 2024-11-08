import React, { Component } from "react";
import { message, Spin, Tabs } from "antd";
import LeftFloatBox from "./../common/LeftFloatBox";
import {
  SingleVideo,
  SubjectVideo,
  ScreenComponent,
  VideoNodataComponent,
  VideoSearchComponent,
} from "../common/VideosComponent";
import api from "../../fetch/cloudClass";
import { IconFont } from "../common/IconFontComponent";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import "../../style/videoScreen";

const tabItems = [
  {
    key: "1",
    title: "全部视频",
    icon: "icon-all_videos",
  },
  {
    key: "2",
    title: "专题视频",
    icon: "icon-video_topics",
  },
];

// 筛选事件
const changeChecked = (arr, type, index) => {
  if (
    !arr ||
    Object.prototype.toString.call(arr) !== "[object Array]" ||
    !arr.length
  )
    return;

  arr.map((item, i) => {
    arr[i].checked = false;
  });
  arr[index].checked = true;
  return { [type]: arr };
};

// 筛选字段
const screenParamsFn = (
  videoType,
  page,
  searchValue,
  product,
  courseTypeArr,
  course
) => {
  let params = {};
  let proIndex = product?.findIndex((item, i) => item.checked === true);
  let couIndex = course?.findIndex((item, i) => item.checked === true);
  let secIndex = courseTypeArr?.findIndex((item, i) => item.checked === true);
  params.page = page;
  params.order_regulation = "desc";

  if (secIndex >= 0) {
    params.order_fileds =
      videoType === "single"
        ? courseTypeArr[secIndex].type
        : courseTypeArr[secIndex].rank;
  }
  if (proIndex > 0 && videoType === "subject") {
    params.product_type = product[proIndex].value;
  }
  if (couIndex > 0 && videoType === "single") {
    params.class_type = course[couIndex].value;
  }
  if (searchValue) {
    params.video_name = searchValue;
  }
  return params;
};

export default class VideoScreen extends Component {
  state = {
    productTitle: "产品类型",
    productArr: [
      {
        value: "全部",
        checked: true,
      },
      {
        value: "微生物群落多样性组成谱分析",
        checked: false,
      },
      {
        value: "真核有参转录组分析",
        checked: false,
      },
    ],
    courseTitle: "课程类型",
    courseArr: [
      {
        value: "全部",
        checked: true,
      },
      {
        value: "云端实战",
        checked: false,
      },
      {
        value: "分析解读",
        checked: false,
      },
      {
        value: "案例解析",
        checked: false,
      },
      {
        value: "QIIME2",
        checked: false,
      },
    ],
    courseType: "排序类型",
    courseTypeArr: [
      {
        value: "最新",
        checked: true,
        type: "launch_time",
        rank: "create_time",
      },
      {
        value: "最热",
        checked: false,
        type: "page_view",
        rank: "click",
      },
    ],
    videoList: [],
    page: 1,
    pageSize: 16,
    total: 0,
    emptyBool: false,
    searchValue: "",
    activeKey: "1",
  };

  componentDidMount() {
    this.productList();
    this.videoListFn({
      page: 1,
      order_fileds: "launch_time",
      order_regulation: "desc",
    });
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  // 产品列表
  productList = () => {
    handleFetchGet(api.product_list)
      .then((res) => {
        let arr = [
          {
            value: "全部",
            checked: true,
          },
        ];
        if (res.data.code === 2000) {
          res.data.product_list.forEach((item) => {
            arr.push({
              value: item,
              checked: false,
            });
          });
          this.setState({
            productArr: arr,
          });
        }
      })
      .catch((err) => {});
  };

  // 视频列表
  videoListFn = (params) => {
    handleFetchPostJson(`${api.video_list}`, { ...params })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            total: data.count,
            videoList: data.video_list,
            emptyBool: data.video_list.length ? false : true,
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {});
  };

  // 专题视频列表
  subjectsFn = (params) => {
    handleFetchPostJson(api.subjects, params)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            total: data.count,
            videoList: data.subject_list,
            emptyBool: data.subject_list.length ? false : true,
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {});
  };

  // 搜索
  searchChange = (e) => {
    let params = {};
    let value = e.target.value;
    if (value.length > 16) return;
    let { productArr, courseTypeArr, courseArr, activeKey } = this.state;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (activeKey === "1") {
        params = screenParamsFn(
          "single",
          1,
          value,
          productArr,
          courseTypeArr,
          courseArr
        );
        this.videoListFn(params);
      } else {
        params = screenParamsFn("subject", 1, value, productArr, courseTypeArr);
        this.subjectsFn(params);
      }
    }, 500);
    this.setState({
      page: 1,
      searchValue: value,
    });
  };

  // 筛选条件事件
  screenFn = (type, index) => {
    let { courseTypeArr, searchValue, activeKey, productArr, courseArr } =
      this.state;
    this.state[type][index].checked = true;
    this.setState({
      page: 1,
      ...changeChecked(this.state[type], type, index),
    });
    if (activeKey === "1") {
      this.videoListFn(
        screenParamsFn(
          "single",
          1,
          searchValue,
          productArr,
          courseTypeArr,
          courseArr
        )
      );
    } else {
      this.subjectsFn(
        screenParamsFn("subject", 1, searchValue, productArr, courseTypeArr)
      );
    }
  };

  // 分页
  paginationChange = (page, pageSize) => {
    let { searchValue, courseTypeArr, productArr, courseArr, activeKey } =
      this.state;
    this.setState({
      page,
    });
    if (activeKey === "1") {
      this.videoListFn(
        screenParamsFn(
          "single",
          page,
          searchValue,
          productArr,
          courseTypeArr,
          courseArr
        )
      );
    } else {
      this.subjectsFn(
        screenParamsFn("subject", page, searchValue, productArr, courseTypeArr)
      );
    }
  };

  // 累加专题点击量
  clicksFn = (name) => {
    handleFetchPostJson(api.clicks, {
      special_name: name,
    })
      .then((res) => {})
      .catch((err) => {});
  };

  tabChange = (key) => {
    const { productArr, courseArr, courseTypeArr } = this.state;
    const resetProductArr = productArr.map((item, index) => {
      item.checked = index === 0 ? true : false;
      return item;
    });
    const resetCourseArr = courseArr.map((item, index) => {
      item.checked = index === 0 ? true : false;
      return item;
    });
    const resetCourseTypeArr = courseTypeArr.map((item, index) => {
      item.checked = index === 0 ? true : false;
      return item;
    });
    if (key === "1") {
      this.videoListFn({
        page: 1,
        order_fileds: "launch_time",
        order_regulation: "desc",
      });
    } else {
      this.subjectsFn({
        page: 1,
        order_fileds: "create_time",
        order_regulation: "desc",
      });
    }
    this.setState(
      {
        videoList: [],
        productArr: resetProductArr,
        courseArr: resetCourseArr,
        resetCourseTypeArr: resetCourseTypeArr,
      },
      () => {
        setTimeout(() => {
          this.setState({
            activeKey: key,
          });
        }, 400);
      }
    );
  };

  render() {
    let {
      productTitle,
      productArr,
      courseTitle,
      courseArr,
      courseType,
      courseTypeArr,
      videoList,
      pageSize,
      total,
      emptyBool,
      searchValue,
      activeKey,
    } = this.state;
    return (
      <div className="video-screen-container">
        {/* 搜索 */}
        <VideoSearchComponent
          title="全部视频类型"
          dynamicBool={false}
          inputValue={searchValue}
          placeholder="搜索你想要的视频"
          searchChange={this.searchChange}
        />
        {/* 内容区 */}
        <div className="vs-container-main">
          <Tabs
            activeKey={activeKey}
            onChange={this.tabChange}
            destroyInactiveTabPane={true}
          >
            {tabItems.map((item) => {
              return (
                <Tabs.TabPane
                  key={item.key}
                  tab={
                    <div className="tabBox">
                      <IconFont
                        icon={item.icon}
                        iconClass={
                          activeKey === item.key
                            ? "tab-title-activeIcon"
                            : "tab-title-icon"
                        }
                      />
                      <span
                        className={
                          activeKey === item.key ? "activeTabTitle" : "tabTitle"
                        }
                      >
                        {item.title}
                      </span>
                    </div>
                  }
                >
                  <>
                    <div className="vsc-main-top">
                      <ScreenComponent
                        title={productTitle}
                        arr={productArr}
                        type="productArr"
                        fn={this.screenFn}
                      />
                      {activeKey === "1" && (
                        <ScreenComponent
                          title={courseTitle}
                          arr={courseArr}
                          type="courseArr"
                          fn={this.screenFn}
                        />
                      )}
                      <ScreenComponent
                        title={courseType}
                        arr={courseTypeArr}
                        type="courseTypeArr"
                        fn={this.screenFn}
                      />
                    </div>
                    <div className="vsc-main-bottom">
                      <div className="vscm-bottom-content">
                        <div
                          className={`vscm-bottom-content-data ${
                            emptyBool ? " hide" : ""
                          }`}
                        >
                          {activeKey === "1" ? (
                            <SingleVideo
                              arr={videoList}
                              pageSize={pageSize}
                              total={total}
                              paginationBool={videoList.length ? true : false}
                              paginationChange={this.paginationChange}
                            />
                          ) : (
                            <SubjectVideo
                              arr={videoList}
                              pageSize={pageSize}
                              total={total}
                              clicksFn={this.clicksFn}
                              paginationBool={videoList.length ? true : false}
                              paginationChange={this.paginationChange}
                            />
                          )}
                        </div>
                        {/* 加载 */}
                        <div
                          className={`vscm-bottom-content-spin ${
                            videoList.length || (!videoList.length && emptyBool)
                              ? " hide"
                              : ""
                          }`}
                        >
                          <Spin tip="Loading..." />
                        </div>
                        {/* 暂无数据 */}
                        <div
                          className={`vscm-bottom-content-nodata ${
                            emptyBool ? "" : " hide"
                          }`}
                        >
                          <VideoNodataComponent />
                        </div>
                      </div>
                    </div>
                  </>
                </Tabs.TabPane>
              );
            })}
          </Tabs>
        </div>
        <LeftFloatBox boxStyle={{ bottom: 150, right: 18 }} />
      </div>
    );
  }
}
