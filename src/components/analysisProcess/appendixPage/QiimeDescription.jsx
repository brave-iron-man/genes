import React from "react";
import { message } from "antd";
import { storageFn } from "../../../utils/utils";
import { history } from "../../../App";

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}

const QiimeDescription = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">QIIME2文件格式说明</div>
          <div className="content-body-details">
            <div className="article-container-title">QZA数据文件</div>
            <p className="article-container">
              由QIIME2
              产生的数据类型，叫做QIIME2的对象(artifacts)，它可以是序列数据，表格数据、树文件、样本信息，参数信息等等。Artifact一词在此处的意思是被多步处理的事物。QIIME2制定了统一的分析数据对象文件格式，即QZA,以.qza扩展名命名。QZA的本质其实是一种文件压缩包，我们可以简单得将QZA文件理解为是qiime
              zipped artifacts。
            </p>
            <p className="article-container">
              同时，QZA除了包含数据外，也包含了之前的分析过程，使用的方法命令，使用的数据等信息等，以最大程度得实现分析步骤的可追溯、可重复。如需更全面得学习相关概念，可前往QIIME2官网：
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://docs.QIIME2.org/2019.7/concepts/#data-files-qiime-2-artifacts "
              >
                https://docs.QIIME2.org/2019.7/concepts/#data-files-qiime-2-artifacts
              </a>
              。
            </p>
            <p className="article-container">
              如果要查看这一文件，一种最熟悉的方法是使用解压缩软件对其进行解压(可以直接修改后缀.qza为.zip)；当然也可以调用“qiime
              tools export”脚本进行提取。
            </p>
          </div>
          <div className="content-body-details">
            <div className="article-container-title">QZV数据文件</div>
            <p className="article-container">
              除了数据文件，QIIME2还为图表结果文件制定了统一的文件格式，即QZV，以.qzv扩展名命名。我们可以简单得将QZV文件理解为是qiime
              zipped
              visual。它与QZA文件唯一的区别就在于它是分析的终点，即无法再使用QZV文件作为输入文件继续分析。此类文件的文件类型包括统计表格，图片，交互式网页以及它们的组合的可视化呈现。如需更全面得学习相关概念，请前往QIIME2官网：
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://docs.QIIME2.org/2019.7/concepts/#data-files-visualizations"
              >
                https://docs.QIIME2.org/2019.7/concepts/#data-files-visualizations
              </a>
              。
            </p>
            <p className="article-container">
              QZV文件可通过将该文件拖动到网页
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://view.qiime2.org/"
              >
                https://view.qiime2.org/
              </a>
              的相应区域中实现展示。同样地，QZV也可以使用解压缩软件对其进行解压，也可以调用“qiime
              tools export”脚本进行提取。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default QiimeDescription;
