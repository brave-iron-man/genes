import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const MapStatIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="比对分析"
        secondTitle="比对分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>比对结果统计</span>
          </div>
          <div className="introduce-content">
            <div>
              使用TopHat2的升级版HISAT2（http://ccb.jhu.edu/software/hisat2/index.shtml)
              软件将过滤后的 Reads
              比对到参考基因组上。HISAT2使用改进的BWT算法具有更快的速度并且资源占用较少。
              HISAT2比对时，对于非链特异性文库使用默认参数，链特异性文库需要指定文库类型（即first
              使用--rna-strandness RF，second
              使用--rna-strandnessFR）。若参考基因组选择合适，且相关实验不存在污染，测序序列的
              Mapping 比例一般会高于70%。Mapping比例较低时的原因可能是：
            </div>
            <div>
              1）参考基因组组装不好，或者所测物种与参考基因组的亲缘关系较远；
            </div>
            <div>
              2）样品的特殊前处理或者相对于参考基因组此样品本身的变异太大，导致
              Mapping Rate 相对较低。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MapStatIntroduce;
