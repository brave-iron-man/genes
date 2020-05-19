import React, { useState } from "react";
import { Tabs } from "antd";
import HomeNav from "../../components/home/HomeNav";
import { IconFont } from "../common/IconFontComponent";
import { handleFetchPost, handleFetchGet } from "../../request/request";
import "../../style/courseDetails";
const { TabPane } = Tabs;
const CourseDetails = () => {
  return (
    <div className="course-details">
      <HomeNav class="class-home" isClassroom={true} />
      <div className="course-details-wrap">
        <div className="cd-wrap-header">
          <img
            src={require("../../image/analysis_statistics.png")}
            alt="图片"
            className="cdw-header-img"
          />
          <div className="cdw-header-introduce">
            <div className="cdwh-introduce-title">图表绘制入门</div>
            <div className="cdwh-introduce-content">
              <span className="cdwhi-content-item1">主要内容：</span>
              <span className="cdwhi-content-item2">
                根据数据推荐合适的图表，以及图表的配色
              </span>
            </div>
            <div className="cdwh-introduce-lesson">
              <span className="cdwhi-lesson-item1">35课时</span>
              <span className="cdwhi-lesson-item2">100人学习过</span>
            </div>
            <div className="cdwh-introduce-price">
              <span className="cdwhi-price-item1">价格：</span>
              <span className="cdwhi-price-item2">限时免费</span>
            </div>
            <div className="cdwh-introduce-btn">免费学习</div>
          </div>
        </div>
        <div className="cd-wrap-content">
          <div className="cdw-content-left">
            <Tabs defaultActiveKey="1" className="cdwc-left-module">
              <TabPane
                tab={<span style={{ fontSize: 16 }}>课程详情</span>}
                key="1"
              >
                <ul className="cdwc-left-ul">
                  <li className="cdwcl-ul-li">
                    <div className="cdwclu-li-title">课程介绍</div>
                    <p className="cdwclu-li-p">
                      Hadoop是一个由Apache基金会所开发的分布式系统基础架构，可以让开发者在不了解分布式底层细节的情况下，开发分布式程序，充分利用集群的威力进行高速运算和存储。
                    </p>
                  </li>
                </ul>
              </TabPane>
              <TabPane
                tab={<span style={{ fontSize: 16 }}>课程大纲</span>}
                key="2"
              >
                <div className="cdwc-left-wrap">
                  <div className="cdwcl-wrap-title">
                    <span className="cdwclw-title-item1">第一章节</span>
                    <span className="cdwclw-title-item2">图表绘制</span>
                  </div>
                  <ul className="cdwcl-wrap-ul">
                    <li className="cdwclw-ul-li">
                      <div className="cdwclwu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            // color: "#666",
                            marginRight: 5
                          }}
                          className="cdwclwul-title-item1"
                        />
                        <span className="cdwclwul-title-item2">课时1:</span>
                        <span className="cdwclwul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="cdwclwu-li-time">12:32</div>
                    </li>
                  </ul>
                  <div className="cdwcl-wrap-title">
                    <span className="cdwclw-title-item1">第一章节</span>
                    <span className="cdwclw-title-item2">图表绘制</span>
                  </div>
                  <ul className="cdwcl-wrap-ul">
                    <li className="cdwclw-ul-li">
                      <div className="cdwclwu-li-title">
                        <IconFont
                          icon="icon-video1"
                          style={{
                            fontSize: 16,
                            // color: "#666",
                            marginRight: 5
                          }}
                          className="cdwclwul-title-item1"
                        />
                        <span className="cdwclwul-title-item2">课时1:</span>
                        <span className="cdwclwul-title-item3">
                          如何快速绘制图表？
                        </span>
                      </div>
                      <div className="cdwclwu-li-time">12:32</div>
                    </li>
                  </ul>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="cdw-content-right">
            <div className="cdwc-right-title">相关推荐</div>
            <ul className="cdwc-right-ul">
              <li className="cdwcr-ul-li"></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CourseDetails;
